import { cadenceTonicMidi, DEGREES_STAGE_1, type EarItem, type EarStage, earStageItems, targetMidi } from './ear';
import { drawItem, stageMastery } from './learning';
import type { Ports } from './ports';
import { FEEDBACK_MS } from './practiceEngine';
import { type Degree, cadence, majorKeyName, PITCH_CLASSES, pitchClassOf } from './theory';

/** One Degree Prompt: a key set up by its Cadence, then one note to name by Degree. */
export type DegreePrompt = {
  readonly item: EarItem;
  readonly stage: EarStage;
  /** The Cadence's tonic; its pitch class is the key. */
  readonly tonicMidi: number;
  readonly targetMidi: number;
  readonly inputMethod: 'tap';
  /** Clock time the Prompt last finished playing, or `null` until it has been heard once. */
  readonly shownAt: number | null;
};

export type DegreeFeedback = {
  readonly correct: boolean;
  /** The Degree tapped, and the Degree the note was. */
  readonly answer: Degree;
  readonly expected: Degree;
  /** The key's name, so the Degree can be revealed in it ("3 in G"). */
  readonly key: string;
  readonly responseMs: number;
};

export type DegreeEngineState = {
  readonly prompt: DegreePrompt | null;
  /** Whether the Prompt is sounding; answers wait for it to finish. */
  readonly playing: boolean;
  /** Whether the last playing failed, so the guitarist may not have heard the Prompt. */
  readonly playbackFailed: boolean;
  readonly feedback: DegreeFeedback | null;
};

type DegreeEngineOptions = {
  ports: Ports;
  /** Picks Items, keys and octaves; injectable so tests can pin them. */
  random?: () => number;
};

export function createDegreeEngine({ ports, random = Math.random }: DegreeEngineOptions) {
  const { clock, player, store } = ports;
  const stage = DEGREES_STAGE_1;
  const items = earStageItems(stage);
  // The history is read once; the engine appends each Attempt it records.
  const attempts = [...store.attempts()];
  // The Clear is written as soon as it is earned; on start this also seeds a Store
  // that predates Ear Clears from the Mastery it already holds (ADR 0003).
  let cleared = store.cleared().some((c) => c.track === 'ear' && c.level === stage.level && c.stage === stage.stage);
  const clearIfEarned = () => {
    if (cleared || !stageMastery(items, attempts).mastered) return;
    store.clearStage({ track: 'ear', level: stage.level, stage: stage.stage, at: clock.now() });
    cleared = true;
  };
  clearIfEarned();
  let state: DegreeEngineState = { prompt: null, playing: false, playbackFailed: false, feedback: null };
  const listeners = new Set<() => void>();
  let cancelPending: (() => void) | undefined;
  // Bumped whenever playback should stop: a newer playing, or dispose.
  let playback = 0;

  const setState = (next: DegreeEngineState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  /**
   * Plays the Prompt's Cadence then its note, and starts timing the answer when it ends.
   * Resolves `false` if a newer playing cut it short; a failure is left in the state.
   */
  const play = async (prompt: DegreePrompt) => {
    const id = ++playback;
    setState({ ...state, playing: true, playbackFailed: false });
    try {
      for (const midis of cadence(prompt.tonicMidi)) {
        await player.play({ kind: 'chord', midis });
        if (id !== playback) return false;
      }
      await player.play({ kind: 'note', midi: prompt.targetMidi });
    } catch (error) {
      if (id !== playback) return false;
      console.warn('Could not play the Prompt', error);
      setState({ ...state, playing: false, playbackFailed: true });
      return true;
    }
    if (id !== playback) return false;
    setState({ ...state, playing: false, prompt: { ...prompt, shownAt: clock.now() } });
    return true;
  };

  // The same Item may come up twice running, so the last Degree gives nothing away;
  // the key changes every Prompt, so no two Cadences in a row sound alike.
  const showNextPrompt = async () => {
    const last = state.prompt;
    const item = drawItem(items, attempts, clock.now(), random);
    const keys = PITCH_CLASSES.filter((pc) => last === null || pc !== pitchClassOf(last.tonicMidi));
    const tonicMidi = cadenceTonicMidi(keys[Math.floor(random() * keys.length)]);
    const prompt: DegreePrompt = {
      item,
      stage,
      tonicMidi,
      targetMidi: targetMidi(tonicMidi, item.degree, random),
      inputMethod: 'tap',
      shownAt: null,
    };
    setState({ prompt, playing: false, playbackFailed: false, feedback: null });
    await play(prompt);
  };

  const answerDegree = async (answer: Degree) => {
    const { prompt, playing, feedback } = state;
    if (!prompt || prompt.shownAt === null || playing || feedback) return;
    const expected = prompt.item.degree;
    const correct = answer === expected;
    const responseMs = clock.now() - prompt.shownAt;
    const attempt = { itemId: prompt.item.id, at: clock.now(), correct, responseMs, inputMethod: 'tap' } as const;
    store.recordAttempt(attempt);
    attempts.push(attempt);
    clearIfEarned();
    const key = majorKeyName(pitchClassOf(prompt.tonicMidi));
    setState({ ...state, feedback: { correct, answer, expected, key, responseMs } });
    // A wrong answer hears the Prompt again, now knowing what it was, before moving on.
    if (!correct && !(await play(prompt))) return;
    cancelPending = clock.setTimeout(showNextPrompt, FEEDBACK_MS[correct ? 'correct' : 'wrong']);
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
    start: () => void showNextPrompt(),
    answerDegree: (answer: Degree) => void answerDegree(answer),
    /** Plays the current Prompt again; the answer is then timed from the end of this playing. */
    replay() {
      if (state.prompt && !state.playing) void play(state.prompt);
    },
    dispose() {
      playback++;
      cancelPending?.();
      listeners.clear();
    },
  };
}

export type DegreeEngine = ReturnType<typeof createDegreeEngine>;
