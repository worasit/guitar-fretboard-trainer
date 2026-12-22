import { STRAT } from '../instrument/guitarProfile';
import { fakePorts } from './fakes';
import { createPracticeEngine, FEEDBACK_MS, type PracticeEngine } from './practiceEngine';
import type { Attempt, Direction } from './practice';
import { noteOnChart } from './stage1Chart';

const DAY = 24 * 60 * 60 * 1000;

/** Level 1 Item ids, written out: 6 strings × frets `from`–`to` (Stage 1 by default). */
const itemIds = (direction: Direction, from = 0, to = 12) =>
  [1, 2, 3, 4, 5, 6].flatMap((s) =>
    Array.from({ length: to - from + 1 }, (_, f) => `fretboard/L1/${direction}/s${s}f${from + f}`),
  );

const correct = (itemId: string, at: number): Attempt => ({
  itemId,
  at,
  correct: true,
  responseMs: 1_000,
  inputMethod: 'tap',
});

/** Each Item answered correctly on day 0 and again on day 1: past the spaced gate. */
const spaced = (ids: string[]) => ids.flatMap((id) => [correct(id, 0), correct(id, DAY)]);

/** A Name engine on day 2 of a Store seeded with `attempts`. */
const setup = (attempts: Attempt[]) => {
  const ports = fakePorts();
  attempts.forEach((a) => ports.store.recordAttempt(a));
  ports.clock.advance(2 * DAY);
  const engine = createPracticeEngine({ profile: STRAT, ports });
  return { engine, ...ports };
};

const currentPrompt = (engine: PracticeEngine) => {
  const { prompt } = engine.getState();
  if (!prompt) throw new Error('expected a Prompt');
  return prompt;
};

describe('Practice Engine — Stages', () => {
  it('starts on Level 1 Stage 1, frets 0–12', () => {
    const { engine } = setup([]);

    engine.start();

    expect(engine.getState().stage).toEqual({ level: 1, stage: 1, frets: { from: 0, to: 12 } });
  });

  it('once Stage 1 is mastered, prompts Stage 2: fret 13 to the profile’s last fret', () => {
    const { engine, clock } = setup(spaced([...itemIds('name'), ...itemIds('find')]));
    engine.start();

    expect(engine.getState().stage).toEqual({ level: 1, stage: 2, frets: { from: 13, to: 22 } });
    for (let i = 0; i < 30; i++) {
      const { fret } = currentPrompt(engine).item.position;
      expect(fret).toBeGreaterThanOrEqual(13);
      expect(fret).toBeLessThanOrEqual(22);
      engine.answerTap('C');
      clock.advance(FEEDBACK_MS.wrong);
    }
  });

  it('says so the moment an Attempt masters Stage 1, then moves on to Stage 2', () => {
    // 140 of 156 Items are past the spaced gate, one short of 90%. One more Name
    // Item was answered on day 0 only, so it is due today and asked first.
    const names = itemIds('name');
    const last = names.pop()!;
    const { engine, clock } = setup([
      ...spaced([...itemIds('find'), ...names.slice(0, 62)]),
      correct(last, 0),
    ]);
    engine.start();
    const prompt = currentPrompt(engine);
    expect(prompt.item.id).toBe(last);
    expect(engine.getState().stage.stage).toBe(1);

    engine.answerTap(noteOnChart(prompt.item.position));

    expect(engine.getState().masteredStage).toEqual({ level: 1, stage: 1, frets: { from: 0, to: 12 } });
    // The news stays up for 3 s, longer than a plain correct answer.
    clock.advance(2_999);
    expect(currentPrompt(engine)).toBe(prompt);
    clock.advance(1);
    expect(engine.getState().masteredStage).toBeNull();
    expect(engine.getState().stage.stage).toBe(2);
    expect(currentPrompt(engine).item.position.fret).toBeGreaterThanOrEqual(13);
  });

  it('says so when the last Stage is mastered too, and stays on it', () => {
    // Stage 2 on the Strat is frets 13–22: 120 Items, so 90% is 108. 107 are past the gate.
    const names = itemIds('name', 13, 22);
    const last = names.pop()!;
    const { engine, clock } = setup([
      ...spaced([...itemIds('name'), ...itemIds('find')]),
      ...spaced([...itemIds('find', 13, 22), ...names.slice(0, 47)]),
      correct(last, 0),
    ]);
    engine.start();
    const prompt = currentPrompt(engine);
    expect(prompt.item.id).toBe(last);

    expect(last).toBe('fretboard/L1/name/s6f22');

    engine.answerTap('D'); // Low E, 22 frets up.

    const stage2 = { level: 1, stage: 2, frets: { from: 13, to: 22 } };
    expect(engine.getState().masteredStage).toEqual(stage2);
    clock.advance(FEEDBACK_MS.mastered);
    expect(engine.getState().masteredStage).toBeNull();
    expect(engine.getState().stage).toEqual(stage2);
  });
});
