import { type GuitarProfile, type Position, samePosition } from '../instrument/guitarProfile';
import type { Ports } from './ports';
import type { Direction, Item, Prompt } from './practice';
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
  readonly prompt: Prompt | null;
  readonly feedback: Feedback | null;
};

type EngineOptions = {
  profile: GuitarProfile;
  ports: Ports;
  /** Name-this-fret (`name`, the default) or Find-on-string (`find`). */
  drill?: Direction;
};

/** Level 1, Stage 1: the frets most guitarists use first. */
export const STAGE_1_FRETS = { from: 0, to: 12 };

/** How long right/wrong feedback stays up before the next Prompt. */
export const FEEDBACK_MS = { correct: 700, wrong: 1800 } as const;

/** An unanswered Find Prompt counts as a miss after this long. */
export const FIND_TIMEOUT_MS = 8000;

const level1Item = (direction: Direction, position: Position): Item => ({
  id: `fretboard/L1/${direction}/s${position.string}f${position.fret}`,
  position,
  direction,
});

export function createPracticeEngine({ profile, ports, drill = 'name' }: EngineOptions) {
  const { clock, store } = ports;
  let state: EngineState = { prompt: null, feedback: null };
  const listeners = new Set<() => void>();
  let cancelPending: (() => void) | undefined;
  let cancelTimeout: (() => void) | undefined;

  const setState = (next: EngineState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  const stagePositions: Position[] = profile.tuning.flatMap((_, i) =>
    Array.from({ length: STAGE_1_FRETS.to - STAGE_1_FRETS.from + 1 }, (_, f) => ({
      string: i + 1,
      fret: STAGE_1_FRETS.from + f,
    })),
  );

  // Uniform over Stage 1, never repeating the last Position — and for Find,
  // never the last string, so strings interleave instead of coming in blocks.
  // The Scheduler will replace this with weakness- and due-weighted picking.
  const pickPosition = () => {
    const last = state.prompt?.item.position;
    if (!last) return stagePositions[Math.floor(Math.random() * stagePositions.length)];
    const repeats = (p: Position) =>
      drill === 'find' ? p.string === last.string : samePosition(p, last);
    const candidates = stagePositions.filter((p) => !repeats(p));
    return candidates[Math.floor(Math.random() * candidates.length)];
  };

  const showNextPrompt = () => {
    const position = pickPosition();
    // Name-this-fret is always answered on screen; Find is played unless Silent Mode is on.
    const inputMethod = drill === 'name' || store.settings().silentMode ? 'tap' : 'play';
    setState({
      ...state,
      prompt: { item: level1Item(drill, position), inputMethod, shownAt: clock.now() },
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
    store.recordAttempt({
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
    cancelPending = clock.setTimeout(
      showNextPrompt,
      correct ? FEEDBACK_MS.correct : FEEDBACK_MS.wrong,
    );
  };

  /** The Stage Positions on the prompted string that sound the prompted note. */
  const findablePositions = ({ position }: Item) => {
    const note = pitchClassOf(midiAt(profile, position));
    return stagePositions.filter(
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
    store.recordAttempt({
      itemId: prompt.item.id,
      at: clock.now(),
      correct,
      responseMs,
      inputMethod: prompt.inputMethod,
    });
    setState({ ...state, feedback: { direction: 'find', correct, tapped, positions, responseMs } });
    cancelPending = clock.setTimeout(
      showNextPrompt,
      correct ? FEEDBACK_MS.correct : FEEDBACK_MS.wrong,
    );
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
