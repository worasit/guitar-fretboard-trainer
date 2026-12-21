import { STRAT } from '../instrument/guitarProfile';
import { noteOnChart } from './stage1Chart';
import { fakePorts } from './fakes';
import {
  createPracticeEngine,
  FEEDBACK_MS,
  FIND_TIMEOUT_MS,
  type PracticeEngine,
} from './practiceEngine';

/** A Find-on-string engine with Silent Mode on, so Prompts are answered by Tap. */
const setup = () => {
  const ports = fakePorts();
  ports.store.saveSettings({ silentMode: true });
  const engine = createPracticeEngine({ profile: STRAT, ports, drill: 'find' });
  return { engine, ...ports };
};

const currentPrompt = (engine: PracticeEngine) => {
  const { prompt } = engine.getState();
  if (!prompt) throw new Error('expected a Prompt');
  return prompt;
};

const findFeedback = (engine: PracticeEngine) => {
  const { feedback } = engine.getState();
  if (feedback?.direction !== 'find') throw new Error('expected Find feedback');
  return feedback;
};

describe('Practice Engine — Find-on-string by Tap', () => {
  it('starts with a Find Prompt for a Position in Stage 1 (frets 0–12)', () => {
    const { engine } = setup();

    engine.start();

    const { item } = currentPrompt(engine);
    expect(item.direction).toBe('find');
    expect(item.id).toBe(`fretboard/L1/find/s${item.position.string}f${item.position.fret}`);
    expect(item.position.fret).toBeGreaterThanOrEqual(0);
    expect(item.position.fret).toBeLessThanOrEqual(12);
  });

  it('judges a tap on the prompted Position as correct and lights it up', () => {
    const { engine, clock } = setup();
    engine.start();

    for (let i = 0; i < 40; i++) {
      const { position } = currentPrompt(engine).item;
      engine.answerTapPosition(position);

      const feedback = findFeedback(engine);
      expect(feedback.correct).toBe(true);
      expect(feedback.positions).toContainEqual(position);
      clock.advance(FEEDBACK_MS.correct);
    }
  });

  it('accepts either fret when the note occurs twice on the string, and lights both', () => {
    const { engine, clock } = setup();
    engine.start();
    while (![0, 12].includes(currentPrompt(engine).item.position.fret)) {
      engine.answerTapPosition(currentPrompt(engine).item.position);
      clock.advance(FEEDBACK_MS.correct);
    }
    const { string, fret } = currentPrompt(engine).item.position;

    engine.answerTapPosition({ string, fret: fret === 0 ? 12 : 0 });

    const feedback = findFeedback(engine);
    expect(feedback.correct).toBe(true);
    expect(feedback.positions).toEqual([
      { string, fret: 0 },
      { string, fret: 12 },
    ]);
  });

  it('reveals the correct Position(s) after a wrong tap, then brings up the next Prompt', () => {
    const { engine, clock } = setup();
    engine.start();
    const prompted = currentPrompt(engine);
    const { string, fret } = prompted.item.position;
    const wrong = { string, fret: fret === 5 ? 6 : 5 };

    engine.answerTapPosition(wrong);

    const feedback = findFeedback(engine);
    expect(feedback).toMatchObject({ correct: false, tapped: wrong });
    expect(feedback.positions.map((p) => noteOnChart(p))).toEqual(
      feedback.positions.map(() => noteOnChart(prompted.item.position)),
    );
    expect(feedback.positions).toContainEqual(prompted.item.position);

    clock.advance(FEEDBACK_MS.wrong);
    expect(engine.getState().feedback).toBeNull();
    expect(engine.getState().prompt).not.toBe(prompted);
  });

  it('records each tap as an Attempt on the prompted Find Item, with Tap', () => {
    const { engine, clock, store } = setup();
    engine.start();
    const first = currentPrompt(engine).item;
    clock.advance(1200);
    engine.answerTapPosition(first.position);
    clock.advance(FEEDBACK_MS.correct);

    const second = currentPrompt(engine).item;
    clock.advance(3000);
    engine.answerTapPosition({ ...second.position, fret: second.position.fret === 5 ? 6 : 5 });

    expect(store.attempts()).toEqual([
      { itemId: first.id, at: 1200, correct: true, responseMs: 1200, inputMethod: 'tap' },
      {
        itemId: second.id,
        at: 1200 + FEEDBACK_MS.correct + 3000,
        correct: false,
        responseMs: 3000,
        inputMethod: 'tap',
      },
    ]);
    expect([first.id, second.id].every((id) => id.includes('/find/'))).toBe(true);
  });

  it('counts a Prompt left unanswered for 8 s as a miss, revealing the answer', () => {
    const { engine, clock, store } = setup();
    engine.start();
    const prompted = currentPrompt(engine);

    clock.advance(FIND_TIMEOUT_MS - 1);
    expect(engine.getState().feedback).toBeNull();

    clock.advance(1);
    const feedback = findFeedback(engine);
    expect(feedback).toMatchObject({ correct: false, tapped: null, responseMs: 8000 });
    expect(feedback.positions).toContainEqual(prompted.item.position);
    expect(store.attempts()).toEqual([
      { itemId: prompted.item.id, at: 8000, correct: false, responseMs: 8000, inputMethod: 'tap' },
    ]);

    clock.advance(FEEDBACK_MS.wrong);
    expect(engine.getState().prompt).not.toBe(prompted);
  });

  it('does not time out a Prompt that was answered in time', () => {
    const { engine, clock, store } = setup();
    engine.start();
    engine.answerTapPosition(currentPrompt(engine).item.position);

    clock.advance(FEEDBACK_MS.correct + FIND_TIMEOUT_MS - 1);

    expect(store.attempts()).toHaveLength(1);
  });

  it('interleaves strings: never the same string twice in a row, and reaches every Stage 1 Position', () => {
    const { engine, clock } = setup();
    engine.start();
    const seen = new Set<string>();
    let previousString = 0;

    for (let i = 0; i < 2000; i++) {
      const { position } = currentPrompt(engine).item;
      expect(position.string).not.toBe(previousString);
      seen.add(`${position.string}/${position.fret}`);
      previousString = position.string;
      engine.answerTapPosition(position);
      clock.advance(FEEDBACK_MS.correct);
    }

    expect(seen.size).toBe(6 * 13);
  });

  it('asks for Play while Silent Mode is off, the default, and ignores taps', () => {
    const ports = fakePorts();
    const engine = createPracticeEngine({ profile: STRAT, ports, drill: 'find' });
    engine.start();

    expect(currentPrompt(engine).inputMethod).toBe('play');
    engine.answerTapPosition(currentPrompt(engine).item.position);
    expect(engine.getState().feedback).toBeNull();
    expect(ports.store.attempts()).toHaveLength(0);
  });

  it('reads Silent Mode from the Store for each new Prompt', () => {
    const { engine, clock, store } = setup();
    engine.start();
    expect(currentPrompt(engine).inputMethod).toBe('tap');

    store.saveSettings({ silentMode: false });
    expect(currentPrompt(engine).inputMethod).toBe('tap');
    engine.answerTapPosition(currentPrompt(engine).item.position);
    clock.advance(FEEDBACK_MS.correct);

    expect(currentPrompt(engine).inputMethod).toBe('play');
  });
});
