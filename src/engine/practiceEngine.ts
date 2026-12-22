import { type GuitarProfile, type Position, samePosition } from '../instrument/guitarProfile';
import {
  fretboardProgress,
  type Stage,
  stageItems,
  stagePositions,
  stagesToClear,
} from './curriculum';
import { pickItem } from './learning';
import type { Ports } from './ports';
import type { Attempt, Direction, Item, Prompt } from './practice';
import { midiAt } from './fretboard';
import { parseNote, type PitchClass, pitchClassOf } from './theory';

export type NameFeedback = {
  readonly direction: 'name';
  readonly correct: boolean;
  /** The note the guitarist tapped, as they spelled it, and its pitch class. */
  readonly answer: string;
  readonly tapped: PitchClass;
  /** The correct note at the prompted Position. */
  readonly expected: PitchClass;
  readonly responseMs: number;
};

export type FindFeedback = {
  readonly direction: 'find';
  readonly correct: boolean;
  /** The Position tapped, or `null` when the Prompt timed out. */
  readonly tapped: Position | null;
  /** Every Stage Position on the prompted string with the prompted note: lit when found, marked when revealed. */
  readonly positions: readonly Position[];
  readonly responseMs: number;
};

export type Feedback = NameFeedback | FindFeedback;

export type EngineState = {
  /**
   * The Stage Prompts come from: the first one on the Track not yet Cleared.
   * It moves on with the next Prompt, so feedback is always shown on the Stage it was asked in.
   */
  readonly stage: Stage;
  /** The furthest Stage the last Attempt just Cleared, until the next Prompt. */
  readonly clearedStage: Stage | null;
  readonly prompt: Prompt | null;
  readonly feedback: Feedback | null;
};

type EngineOptions = {
  profile: GuitarProfile;
  ports: Ports;
  /** Name-this-fret (`name`, the default) or Find-on-string (`find`). */
  drill?: Direction;
};

/** How long right/wrong feedback, or news of a Cleared Stage, stays up before the next Prompt. */
export const FEEDBACK_MS = { correct: 700, wrong: 1800, cleared: 3000 } as const;

/** An unanswered Find Prompt counts as a miss after this long. */
export const FIND_TIMEOUT_MS = 8000;

export function createPracticeEngine({ profile, ports, drill = 'name' }: EngineOptions) {
  const { clock, store } = ports;
  // The history is read once; the engine appends each Attempt it records.
  const attempts = [...store.attempts()];
  // Clears are written as soon as they are earned; on start this also seeds a Store
  // that predates them from the Mastery it already holds (ADR 0003).
  const cleared = [...store.cleared()];
  const clearEarnedStages = () => {
    const clearing = stagesToClear(profile, attempts, cleared);
    for (const { level, stage } of clearing) {
      const clear = { track: 'fretboard', level, stage, at: clock.now() } as const;
      store.clearStage(clear);
      cleared.push(clear);
    }
    return clearing;
  };
  clearEarnedStages();
  const progress = fretboardProgress(profile, attempts, cleared);
  let nextStage = progress.stage;
  // The current Stage's Positions and Items, rebuilt only when the Stage moves on.
  let positions = stagePositions(profile, progress.stage);
  let items = stageItems(profile, progress.stage);
  let state: EngineState = {
    stage: progress.stage,
    clearedStage: null,
    prompt: null,
    feedback: null,
  };
  const listeners = new Set<() => void>();
  let cancelPending: (() => void) | undefined;
  let cancelTimeout: (() => void) | undefined;

  const setState = (next: EngineState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  // The Scheduler picks from the Stage's Items for this Drill, never repeating the
  // last Position — and for Find, never the last string, so strings interleave.
  const pickNextItem = () => {
    const last = state.prompt?.item.position;
    const repeats = (p: Position) =>
      last !== undefined && (drill === 'find' ? p.string === last.string : samePosition(p, last));
    const candidates = items.filter((item) => item.direction === drill && !repeats(item.position));
    return pickItem(candidates, attempts, clock.now());
  };

  /**
   * Records an Attempt; when it Clears a Stage, says so, once ever, naming the
   * furthest Stage it Cleared. The next Prompt comes from wherever the Track now stands.
   */
  const record = (attempt: Attempt) => {
    store.recordAttempt(attempt);
    attempts.push(attempt);
    const clearing = clearEarnedStages();
    if (clearing.length > 0) state = { ...state, clearedStage: clearing.at(-1)! };
    nextStage = fretboardProgress(profile, attempts, cleared).stage;
  };

  const scheduleNextPrompt = (correct: boolean) => {
    const ms = state.clearedStage ? 'cleared' : correct ? 'correct' : 'wrong';
    cancelPending = clock.setTimeout(showNextPrompt, FEEDBACK_MS[ms]);
  };

  const showNextPrompt = () => {
    if (nextStage.stage !== state.stage.stage) {
      positions = stagePositions(profile, nextStage);
      items = stageItems(profile, nextStage);
      state = { ...state, stage: nextStage };
    }
    const item = pickNextItem();
    // Name-this-fret is always answered on screen; Find is played unless Silent Mode is on.
    const inputMethod = drill === 'name' || store.settings().silentMode ? 'tap' : 'play';
    setState({
      ...state,
      clearedStage: null,
      prompt: { item, inputMethod, shownAt: clock.now() },
      feedback: null,
    });
    if (drill === 'find') cancelTimeout = clock.setTimeout(() => judgeFind(null), FIND_TIMEOUT_MS);
  };

  const answerTap = (answer: string) => {
    const { prompt, feedback } = state;
    if (!prompt || feedback) return;
    const expected = pitchClassOf(midiAt(profile, prompt.item.position));
    const tapped = parseNote(answer).pitchClass;
    const correct = tapped === expected;
    const responseMs = clock.now() - prompt.shownAt;
    record({
      itemId: prompt.item.id,
      at: clock.now(),
      correct,
      responseMs,
      inputMethod: 'tap',
    });
    setState({
      ...state,
      feedback: { direction: 'name', correct, answer, tapped, expected, responseMs },
    });
    scheduleNextPrompt(correct);
  };

  /** The Stage Positions on the prompted string that sound the prompted note. */
  const findablePositions = ({ position }: Item) => {
    const note = pitchClassOf(midiAt(profile, position));
    return positions.filter(
      (p) => p.string === position.string && pitchClassOf(midiAt(profile, p)) === note,
    );
  };

  const judgeFind = (tapped: Position | null) => {
    const { prompt, feedback } = state;
    if (!prompt || feedback) return;
    cancelTimeout?.();
    const positions = findablePositions(prompt.item);
    const correct = tapped !== null && positions.some((p) => samePosition(p, tapped));
    const responseMs = clock.now() - prompt.shownAt;
    record({
      itemId: prompt.item.id,
      at: clock.now(),
      correct,
      responseMs,
      inputMethod: prompt.inputMethod,
    });
    setState({ ...state, feedback: { direction: 'find', correct, tapped, positions, responseMs } });
    scheduleNextPrompt(correct);
  };

  return {
    getState: () => state,
    /** Calls `listener` after every state change; returns an unsubscribe. */
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start: showNextPrompt,
    answerTap,
    answerTapPosition(position: Position) {
      if (state.prompt?.inputMethod === 'tap') judgeFind(position);
    },
    dispose() {
      cancelPending?.();
      cancelTimeout?.();
      listeners.clear();
    },
  };
}

export type PracticeEngine = ReturnType<typeof createPracticeEngine>;
