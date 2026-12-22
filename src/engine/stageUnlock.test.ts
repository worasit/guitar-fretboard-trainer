import { type GuitarProfile, STRAT } from '../instrument/guitarProfile';
import { fretboardProgress, level1Stages } from './curriculum';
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

/** One high-E string, 14 frets: Stage 2 is frets 13 (F) and 14 (F♯), so it needs all 4 of its Items. */
const UKE: GuitarProfile = { ...STRAT, name: 'One string', tuning: ['E4'], fretCount: 14 };
const ukeIds = (direction: Direction, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, f) => `fretboard/L1/${direction}/s1f${from + f}`);
const ukeNote = (fret: number) => (fret === 13 ? 'F' : fret === 14 ? 'F♯' : noteOnChart({ string: 1, fret }));
const ukeStage1 = spaced([...ukeIds('name', 0, 12), ...ukeIds('find', 0, 12)]);
const ukeStage2 = spaced([...ukeIds('name', 13, 14), ...ukeIds('find', 13, 14)]);

const setupOn = (profile: GuitarProfile, attempts: Attempt[]) => {
  const ports = fakePorts();
  attempts.forEach((a) => ports.store.recordAttempt(a));
  ports.clock.advance(2 * DAY);
  const engine = createPracticeEngine({ profile, ports });
  return { engine, ...ports };
};

describe('Practice Engine — Stage news', () => {
  it('keeps the mastered Stage on screen until the next Prompt, so the feedback still matches it', () => {
    const names = itemIds('name');
    const last = names.pop()!;
    const { engine } = setup([...spaced([...itemIds('find'), ...names.slice(0, 62)]), correct(last, 0)]);
    engine.start();
    const prompt = currentPrompt(engine);

    engine.answerTap(noteOnChart(prompt.item.position));

    expect(engine.getState().masteredStage?.stage).toBe(1);
    expect(engine.getState().stage.stage).toBe(1);
  });

  it('does not say so again when the last Stage slips below Mastery and comes back', () => {
    const { engine, clock, store } = setupOn(UKE, [...ukeStage1, ...ukeStage2]);
    expect(fretboardProgress(UKE, store.attempts())).toMatchObject({ mastered: true });
    engine.start();

    // Miss one, answer the other, then get the missed one right: Mastery is back.
    const missed = currentPrompt(engine).item.position.fret;
    engine.answerTap(ukeNote(missed) === 'F' ? 'G' : 'F');
    expect(fretboardProgress(UKE, store.attempts()).mastered).toBe(false);
    clock.advance(FEEDBACK_MS.wrong);
    engine.answerTap(ukeNote(currentPrompt(engine).item.position.fret));
    clock.advance(FEEDBACK_MS.correct);
    expect(currentPrompt(engine).item.position.fret).toBe(missed);
    engine.answerTap(ukeNote(missed));

    expect(fretboardProgress(UKE, store.attempts()).mastered).toBe(true);
    expect(engine.getState().masteredStage).toBeNull();
  });

  it('says nothing when an earlier Stage slips below Mastery, and goes back to it', () => {
    const { engine, clock, store } = setupOn(UKE, ukeStage1);
    engine.start();
    expect(engine.getState().stage.stage).toBe(2);

    // History changes under the engine: three Stage 1 Items now end on a miss.
    ukeIds('name', 0, 2).forEach((itemId) =>
      store.recordAttempt({ itemId, at: clock.now(), correct: false, responseMs: 1_000, inputMethod: 'tap' }),
    );
    engine.answerTap(ukeNote(currentPrompt(engine).item.position.fret));

    expect(engine.getState().masteredStage).toBeNull();
    clock.advance(FEEDBACK_MS.correct);
    expect(engine.getState().stage.stage).toBe(1);
  });
});

describe('Level 1 Stages on a short neck', () => {
  it('has only Stage 1 when the neck ends at fret 12 or before', () => {
    expect(level1Stages({ ...STRAT, fretCount: 12 })).toEqual([{ level: 1, stage: 1, frets: { from: 0, to: 12 } }]);
    expect(level1Stages({ ...STRAT, fretCount: 10 })).toEqual([{ level: 1, stage: 1, frets: { from: 0, to: 10 } }]);
  });

  it('keeps prompting Stage 1 once it is mastered, instead of an empty Stage 2', () => {
    const short = { ...UKE, fretCount: 12 };
    const { engine, clock } = setupOn(short, ukeStage1);
    engine.start();

    expect(engine.getState().stage).toEqual({ level: 1, stage: 1, frets: { from: 0, to: 12 } });
    engine.answerTap(ukeNote(currentPrompt(engine).item.position.fret));
    clock.advance(FEEDBACK_MS.correct);
    expect(currentPrompt(engine).item.position.fret).toBeLessThanOrEqual(12);
  });
});
