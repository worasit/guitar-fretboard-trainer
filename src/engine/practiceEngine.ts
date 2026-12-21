import { type GuitarProfile, type Position, samePosition } from '../instrument/guitarProfile';
import type { Ports } from './ports';
import type { Item, Prompt } from './practice';
import { midiAt } from './fretboard';
import { parseNote, type PitchClass, pitchClassOf } from './theory';

export type Feedback = {
  readonly correct: boolean;
  /** The note the guitarist tapped, as they spelled it, and its pitch class. */
  readonly answer: string;
  readonly tapped: PitchClass;
  /** The correct note at the prompted Position. */
  readonly expected: PitchClass;
  readonly responseMs: number;
};

export type EngineState = {
  readonly prompt: Prompt | null;
  readonly feedback: Feedback | null;
};

type EngineOptions = {
  profile: GuitarProfile;
  ports: Ports;
};

/** Level 1, Stage 1: the frets most guitarists use first. */
const STAGE_1_FRETS = { from: 0, to: 12 };

/** How long right/wrong feedback stays up before the next Prompt. */
export const FEEDBACK_MS = { correct: 700, wrong: 1800 } as const;

const nameItem = (position: Position): Item => ({
  id: `fretboard/L1/name/s${position.string}f${position.fret}`,
  position,
  direction: 'name',
});

export function createPracticeEngine({ profile, ports }: EngineOptions) {
  const { clock, store } = ports;
  let state: EngineState = { prompt: null, feedback: null };
  const listeners = new Set<() => void>();
  let cancelPending: (() => void) | undefined;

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

  // Uniform over Stage 1, never repeating the last Position; the Scheduler
  // will replace this with weakness- and due-weighted picking.
  const pickPosition = () => {
    const last = state.prompt?.item.position;
    const candidates = last ? stagePositions.filter((p) => !samePosition(p, last)) : stagePositions;
    return candidates[Math.floor(Math.random() * candidates.length)];
  };

  const showNextPrompt = () => {
    const position = pickPosition();
    setState({ prompt: { item: nameItem(position), shownAt: clock.now() }, feedback: null });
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
    setState({ prompt, feedback: { correct, answer, tapped, expected, responseMs } });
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
    dispose() {
      cancelPending?.();
      listeners.clear();
    },
  };
}

export type PracticeEngine = ReturnType<typeof createPracticeEngine>;
