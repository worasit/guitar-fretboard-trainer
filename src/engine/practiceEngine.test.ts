import { STRAT } from '../instrument/guitarProfile';
import { type FakeClock, fakePorts } from './fakes';
import { createPracticeEngine, FEEDBACK_MS, type PracticeEngine } from './practiceEngine';
import { spellingsOf } from './theory';

const setup = () => {
  const ports = fakePorts();
  const engine = createPracticeEngine({ profile: STRAT, ports });
  return { engine, ...ports };
};

const currentPrompt = (engine: PracticeEngine) => {
  const { prompt } = engine.getState();
  if (!prompt) throw new Error('expected a Prompt');
  return prompt;
};

/** The Strat in standard tuning, frets 0–12, written out by hand (sharps). */
const STAGE_1_CHART: Record<number, string[]> = {
  1: ['E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E'],
  2: ['B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
  3: ['G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G'],
  4: ['D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D'],
  5: ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A'],
  6: ['E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E'],
};

const noteOnChart = ({ string, fret }: { string: number; fret: number }) =>
  STAGE_1_CHART[string][fret];

const FLAT_OF: Record<string, string> = {
  'C♯': 'D♭',
  'D♯': 'E♭',
  'F♯': 'G♭',
  'G♯': 'A♭',
  'A♯': 'B♭',
};

/** Prompts until one lands on a black-key note, so enharmonics can be tested. */
const promptUntilSharp = (engine: PracticeEngine, clock: FakeClock) => {
  for (;;) {
    const { item } = currentPrompt(engine);
    if (FLAT_OF[noteOnChart(item.position)]) return item;
    engine.answerTap(noteOnChart(item.position));
    clock.advance(FEEDBACK_MS.correct);
  }
};

describe('Practice Engine — Name-this-fret by Tap', () => {
  it('starts with a Name Prompt for a Position in Stage 1 (frets 0–12)', () => {
    const { engine } = setup();

    engine.start();

    const { item } = currentPrompt(engine);
    expect(item.direction).toBe('name');
    expect(item.position.string).toBeGreaterThanOrEqual(1);
    expect(item.position.string).toBeLessThanOrEqual(6);
    expect(item.position.fret).toBeGreaterThanOrEqual(0);
    expect(item.position.fret).toBeLessThanOrEqual(12);
  });

  it('judges the note name at the prompted Position as correct', () => {
    const { engine, clock } = setup();
    engine.start();

    for (let i = 0; i < 40; i++) {
      const { item } = currentPrompt(engine);
      engine.answerTap(noteOnChart(item.position));

      expect(engine.getState().feedback).toMatchObject({ correct: true });
      clock.advance(FEEDBACK_MS.correct);
    }
  });

  it('accepts either enharmonic spelling at Level 1 (F♯ = G♭)', () => {
    const { engine, clock } = setup();
    engine.start();

    for (let i = 0; i < 10; i++) {
      const sharpItem = promptUntilSharp(engine, clock);
      engine.answerTap(FLAT_OF[noteOnChart(sharpItem.position)]);

      expect(engine.getState().feedback).toMatchObject({ correct: true });
      clock.advance(FEEDBACK_MS.correct);
    }
  });

  it('shows the correct note after a wrong answer, then brings up the next Prompt', () => {
    const { engine, clock } = setup();
    engine.start();
    const prompted = currentPrompt(engine);
    const right = noteOnChart(prompted.item.position);
    const wrong = right === 'C' ? 'D' : 'C';

    engine.answerTap(wrong);

    const { prompt, feedback } = engine.getState();
    expect(feedback).toMatchObject({ correct: false, answer: wrong });
    expect(spellingsOf(feedback!.expected)[0]).toBe(right);
    expect(prompt).toBe(prompted);

    clock.advance(FEEDBACK_MS.wrong - 1);
    expect(engine.getState().feedback).not.toBeNull();

    clock.advance(1);
    expect(engine.getState().feedback).toBeNull();
    expect(engine.getState().prompt).not.toBe(prompted);
  });

  it('ignores further taps while feedback is showing', () => {
    const { engine, store } = setup();
    engine.start();
    const right = noteOnChart(currentPrompt(engine).item.position);

    engine.answerTap(right === 'C' ? 'D' : 'C');
    engine.answerTap(right);

    expect(engine.getState().feedback).toMatchObject({ correct: false });
    expect(store.attempts()).toHaveLength(1);
  });

  it('records each answer as an Attempt with its Item, correctness, response time and Tap', () => {
    const { engine, clock, store } = setup();
    engine.start();
    const first = currentPrompt(engine).item;
    clock.advance(1500);
    engine.answerTap(noteOnChart(first.position));
    clock.advance(FEEDBACK_MS.correct);

    const second = currentPrompt(engine).item;
    clock.advance(2400);
    engine.answerTap(noteOnChart(second.position) === 'C' ? 'D' : 'C');

    expect(store.attempts()).toEqual([
      { itemId: first.id, at: 1500, correct: true, responseMs: 1500, inputMethod: 'tap' },
      {
        itemId: second.id,
        at: 1500 + FEEDBACK_MS.correct + 2400,
        correct: false,
        responseMs: 2400,
        inputMethod: 'tap',
      },
    ]);
  });

  it('gives each Position × Direction its own stable Item id', () => {
    const { engine, clock } = setup();
    engine.start();
    const idsByPosition = new Map<string, Set<string>>();

    for (let i = 0; i < 200; i++) {
      const { item } = currentPrompt(engine);
      const key = `${item.position.string}/${item.position.fret}`;
      idsByPosition.set(key, (idsByPosition.get(key) ?? new Set()).add(item.id));
      engine.answerTap(noteOnChart(item.position));
      clock.advance(FEEDBACK_MS.correct);
    }

    const ids = [...idsByPosition.values()];
    expect(ids.every((set) => set.size === 1)).toBe(true);
    expect(new Set(ids.map((set) => [...set][0])).size).toBe(idsByPosition.size);
  });

  it('never prompts the same Position twice in a row, and reaches every Stage 1 Position', () => {
    const { engine, clock } = setup();
    engine.start();
    const seen = new Set<string>();
    let previous = '';

    for (let i = 0; i < 2000; i++) {
      const { position } = currentPrompt(engine).item;
      const key = `${position.string}/${position.fret}`;
      expect(key).not.toBe(previous);
      seen.add(key);
      previous = key;
      engine.answerTap(noteOnChart(position));
      clock.advance(FEEDBACK_MS.correct);
    }

    expect(seen.size).toBe(6 * 13);
  });

  it('notifies subscribers of each new Prompt and feedback, until they unsubscribe', () => {
    const { engine, clock } = setup();
    const seen: string[] = [];
    const unsubscribe = engine.subscribe(() => {
      const { feedback } = engine.getState();
      seen.push(feedback ? `feedback:${feedback.correct}` : 'prompt');
    });

    engine.start();
    engine.answerTap(noteOnChart(currentPrompt(engine).item.position));
    clock.advance(FEEDBACK_MS.correct);
    unsubscribe();
    engine.answerTap(noteOnChart(currentPrompt(engine).item.position));

    expect(seen).toEqual(['prompt', 'feedback:true', 'prompt']);
  });

  it('stops bringing up Prompts once disposed', () => {
    const { engine, clock } = setup();
    engine.start();
    const prompted = currentPrompt(engine);
    engine.answerTap(noteOnChart(prompted.item.position));

    engine.dispose();
    clock.advance(FEEDBACK_MS.wrong);

    expect(engine.getState().prompt).toBe(prompted);
  });
});
