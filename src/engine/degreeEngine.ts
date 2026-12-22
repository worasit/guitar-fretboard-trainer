import { cadenceTonicMidi, DEGREES_STAGE_1, type EarItem, type EarStage, earStageItems, targetMidi } from './ear';
import { pickItem } from './learning';
import type { Ports } from './ports';
import { FEEDBACK_MS } from './practiceEngine';
import { type Degree, cadence, majorKeyName, type PitchClass, pitchClassOf } from './theory';

/** One Degree Prompt: a key set up by its Cadence, then one note to name by Degree. */
export type DegreePrompt = {
  readonly item: EarItem;
  readonly stage: EarStage;
  /** The Cadence's tonic; its pitch class is the key. */
  readonly tonicMidi: number;
  readonly targetMidi: number;
  readonly inputMethod: 'tap';
  /** Clock time the target note finished playing, or `null` while the first playing lasts. */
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
  readonly feedback: DegreeFeedback | null;
};

type DegreeEngineOptions = {
  ports: Ports;
  /** Picks keys and octaves; injectable so tests can pin them. */
  random?: () => number;
};

const KEYS: readonly PitchClass[] = Array.from({ length: 12 }, (_, pc) => pc);

export function createDegreeEngine({ ports, random = Math.random }: DegreeEngineOptions) {
  const { clock, player, store } = ports;
  const stage = DEGREES_STAGE_1;
  const items = earStageItems(stage);
  // The history is read once; the engine appends each Attempt it records.
  const attempts = [...store.attempts()];
  let state: DegreeEngineState = { prompt: null, playing: false, feedback: null };
  const listeners = new Set<() => void>();
  let cancelPending: (() => void) | undefined;
  // Bumped whenever playback should stop: a newer playing, or dispose.
  let playback = 0;

  const setState = (next: DegreeEngineState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  /** Plays the Prompt's Cadence then its note; resolves `false` if a newer playing cut it short. */
  const play = async (prompt: DegreePrompt) => {
    const id = ++playback;
    setState({ ...state, playing: true });
    for (const midis of cadence(prompt.tonicMidi)) {
      await player.play({ kind: 'chord', midis });
      if (id !== playback) return false;
    }
    await player.play({ kind: 'note', midi: prompt.targetMidi });
    if (id !== playback) return false;
    setState({ ...state, playing: false });
    return true;
  };

  // The Scheduler picks among the Stage's Items, never the last one twice running;
  // the key changes every Prompt, so no two Cadences in a row sound alike.
  const showNextPrompt = async () => {
    const last = state.prompt;
    const item = pickItem(
      items.filter((i) => i !== last?.item),
      attempts,
      clock.now(),
      random,
    );
    const keys = KEYS.filter((pc) => last === null || pc !== pitchClassOf(last.tonicMidi));
    const tonicMidi = cadenceTonicMidi(keys[Math.floor(random() * keys.length)]);
    const prompt: DegreePrompt = {
      item,
      stage,
      tonicMidi,
      targetMidi: targetMidi(tonicMidi, item.degree, random),
      inputMethod: 'tap',
      shownAt: null,
    };
    setState({ prompt, playing: false, feedback: null });
    if (await play(prompt)) {
      setState({ ...state, prompt: { ...prompt, shownAt: clock.now() } });
    }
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
    /** Plays the current Prompt again; answering stays open. */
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
