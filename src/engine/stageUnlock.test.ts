import { type GuitarProfile, STRAT } from '../instrument/guitarProfile';
import { fretboardProgress, level1Stages } from './curriculum';
import { fakePorts } from './fakes';
import { createPracticeEngine, FEEDBACK_MS, type PracticeEngine } from './practiceEngine';
import type { Attempt, Direction, Prompt } from './practice';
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

/** A Name engine on day 2 of a Store seeded with `attempts` and the Level 1 Stages in `cleared`. */
const setup = (attempts: Attempt[], cleared: number[] = []) => {
  const ports = fakePorts();
  attempts.forEach((a) => ports.store.recordAttempt(a));
  cleared.forEach((stage) => ports.store.clearStage({ track: 'fretboard', level: 1, stage, at: DAY }));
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
    // Item was answered on day 0 only, so it is due today and asked first. The rest
    // were first answered today: not yet counted, and not due, so after the Clear
    // they rank behind Stage 2's untried Items.
    const names = itemIds('name');
    const last = names.pop()!;
    const { engine, clock } = setup([
      ...spaced([...itemIds('find'), ...names.slice(0, 62)]),
      correct(last, 0),
      ...names.slice(62).map((id) => correct(id, 2 * DAY - 1)),
    ]);
    engine.start();
    const prompt = currentPrompt(engine);
    expect(prompt.item.id).toBe(last);
    expect(engine.getState().stage.stage).toBe(1);

    engine.answerTap(noteOnChart(prompt.item.position));

    expect(engine.getState().clearedStage).toEqual({ level: 1, stage: 1, frets: { from: 0, to: 12 } });
    // The news stays up for 3 s, longer than a plain correct answer.
    clock.advance(2_999);
    expect(currentPrompt(engine)).toBe(prompt);
    clock.advance(1);
    expect(engine.getState().clearedStage).toBeNull();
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
    expect(engine.getState().clearedStage).toEqual(stage2);
    clock.advance(FEEDBACK_MS.cleared);
    expect(engine.getState().clearedStage).toBeNull();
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

const wrong = (itemId: string, at: number): Attempt => ({ ...correct(itemId, at), correct: false });

type Clock = ReturnType<typeof fakePorts>['clock'];

/** Answers the uke's Prompts correctly until one meets `done` (at most 100); returns its fret. */
const answerUntil = (engine: PracticeEngine, clock: Clock, done: (prompt: Prompt) => boolean) => {
  for (let i = 0; i < 100 && !done(currentPrompt(engine)); i++) {
    engine.answerTap(ukeNote(currentPrompt(engine).item.position.fret));
    clock.advance(FEEDBACK_MS.correct);
  }
  expect(done(currentPrompt(engine))).toBe(true);
  return currentPrompt(engine).item.position.fret;
};

/** Answers Stage 1 reviews on the uke until a Stage 2 Prompt comes up; returns its fret. */
const untilStage2 = (engine: PracticeEngine, clock: Clock) =>
  answerUntil(engine, clock, (prompt) => prompt.stage.stage === 2);

/** A Find engine by Tap on day 2, on Stage 2 (Stage 1 Cleared), with these Attempts. */
const setupFind = (attempts: Attempt[]) => {
  const ports = fakePorts();
  ports.store.saveSettings({ silentMode: true });
  attempts.forEach((a) => ports.store.recordAttempt(a));
  ports.store.clearStage({ track: 'fretboard', level: 1, stage: 1, at: DAY });
  ports.clock.advance(2 * DAY);
  const engine = createPracticeEngine({ profile: STRAT, ports, drill: 'find' });
  return { engine, ...ports };
};

describe('Practice Engine — Unlocks ratchet', () => {
  it('stays on Stage 2 once Stage 1 is Cleared, even after Stage 1 slips below Mastery', () => {
    // Free Practice then missed 20 Stage 1 Name Items: 136 of 156 count, under 90%.
    const names = itemIds('name');
    const { engine } = setup(
      [...spaced([...itemIds('find'), ...names]), ...names.slice(0, 20).map((id) => wrong(id, DAY + 1))],
      [1],
    );

    engine.start();

    expect(engine.getState().stage).toEqual({ level: 1, stage: 2, frets: { from: 13, to: 22 } });
  });

  it('Clears a Stage that already has Mastery when it starts, dated then: the seed for older Stores', () => {
    const { engine, store } = setup(spaced([...itemIds('name'), ...itemIds('find')]));

    engine.start();

    expect(store.cleared()).toEqual([{ track: 'fretboard', level: 1, stage: 1, at: 2 * DAY }]);
  });

  it('Clears Stage 2 in the same Attempt as Stage 1 when Free Practice already brought it to Mastery', () => {
    // Stage 2 is at Mastery from Free Practice; Stage 1 is one Name Item short, and that Item is due.
    const names = itemIds('name');
    const last = names.pop()!;
    const { engine, store } = setup([
      ...spaced([...itemIds('name', 13, 22), ...itemIds('find', 13, 22)]),
      ...spaced([...itemIds('find'), ...names.slice(0, 62)]),
      correct(last, 0),
    ]);
    engine.start();
    expect(engine.getState().stage.stage).toBe(1);

    engine.answerTap(noteOnChart(currentPrompt(engine).item.position));

    expect(store.cleared().map((c) => c.stage)).toEqual([1, 2]);
    expect(engine.getState().clearedStage).toEqual({ level: 1, stage: 2, frets: { from: 13, to: 22 } });
  });
});

describe('Practice Engine — every Unlocked Stage', () => {
  it('asks a due Stage 1 Item while the guitarist is on Stage 2, and the Prompt carries Stage 1', () => {
    // Stage 1 is Cleared; one of its Items was missed yesterday, so it is due at once.
    const { engine } = setup([wrong('fretboard/L1/name/s3f5', DAY)], [1]);

    engine.start();

    expect(engine.getState().stage.stage).toBe(2);
    expect(currentPrompt(engine).item.id).toBe('fretboard/L1/name/s3f5');
    expect(currentPrompt(engine).stage).toEqual({ level: 1, stage: 1, frets: { from: 0, to: 12 } });
  });

  it('judges a Stage 1 Find Prompt on Stage 1’s Positions while the guitarist is on Stage 2', () => {
    // C on string 3 (G) is fret 5 in Stage 1 and fret 17 in Stage 2.
    const { engine } = setupFind([wrong('fretboard/L1/find/s3f5', DAY)]);
    engine.start();
    expect(currentPrompt(engine).item.id).toBe('fretboard/L1/find/s3f5');

    engine.answerTapPosition({ string: 3, fret: 5 });

    expect(engine.getState().feedback).toMatchObject({ correct: true, positions: [{ string: 3, fret: 5 }] });
  });

  it('marks the same note in Stage 2 wrong for a Stage 1 Prompt, and reveals it in Stage 1', () => {
    const { engine } = setupFind([wrong('fretboard/L1/find/s3f5', DAY)]);
    engine.start();

    engine.answerTapPosition({ string: 3, fret: 17 });

    expect(engine.getState().feedback).toMatchObject({ correct: false, positions: [{ string: 3, fret: 5 }] });
  });

  it('still never asks Find on the same string twice running, across Stages', () => {
    // Both are due: the Stage 1 Item more overdue, then a Stage 2 Item on the same string.
    const { engine, clock } = setupFind([
      wrong('fretboard/L1/find/s3f5', DAY - 1),
      wrong('fretboard/L1/find/s3f17', DAY),
    ]);
    engine.start();
    expect(currentPrompt(engine).item.id).toBe('fretboard/L1/find/s3f5');

    engine.answerTapPosition({ string: 3, fret: 5 });
    clock.advance(FEEDBACK_MS.correct);

    expect(currentPrompt(engine).item.position.string).not.toBe(3);
  });
});

describe('Practice Engine — Stage news', () => {
  it('keeps the Cleared Stage on screen until the next Prompt, so the feedback still matches it', () => {
    const names = itemIds('name');
    const last = names.pop()!;
    const { engine } = setup([...spaced([...itemIds('find'), ...names.slice(0, 62)]), correct(last, 0)]);
    engine.start();
    const prompt = currentPrompt(engine);

    engine.answerTap(noteOnChart(prompt.item.position));

    expect(engine.getState().clearedStage?.stage).toBe(1);
    expect(engine.getState().stage.stage).toBe(1);
  });

  it('does not say so again when the last Stage slips below Mastery and comes back', () => {
    const { engine, clock, store } = setupOn(UKE, [...ukeStage1, ...ukeStage2]);
    expect(fretboardProgress(UKE, store.attempts(), store.cleared())).toMatchObject({ mastered: true });
    engine.start();

    // Miss a Stage 2 Item, answer another, then get the missed one right: Mastery is back.
    const missed = untilStage2(engine, clock);
    engine.answerTap(ukeNote(missed) === 'F' ? 'G' : 'F');
    expect(fretboardProgress(UKE, store.attempts(), store.cleared()).mastered).toBe(false);
    clock.advance(FEEDBACK_MS.wrong);
    engine.answerTap(ukeNote(currentPrompt(engine).item.position.fret));
    clock.advance(FEEDBACK_MS.correct);
    expect(currentPrompt(engine).item.position.fret).toBe(missed);
    engine.answerTap(ukeNote(missed));

    expect(fretboardProgress(UKE, store.attempts(), store.cleared()).mastered).toBe(true);
    expect(engine.getState().clearedStage).toBeNull();
  });

  it('does not say so again after a restart either: the news is once ever', () => {
    const { engine, clock, store, player, pitchSource } = setupOn(UKE, [...ukeStage1, ...ukeStage2]);
    engine.start();
    const missed = untilStage2(engine, clock);
    engine.answerTap(ukeNote(missed) === 'F' ? 'G' : 'F');
    engine.dispose();

    // The app restarts with Mastery lost, then the miss is put right.
    const restarted = createPracticeEngine({ profile: UKE, ports: { clock, store, player, pitchSource } });
    restarted.start();
    answerUntil(restarted, clock, (prompt) => prompt.item.position.fret === missed);
    restarted.answerTap(ukeNote(missed));

    expect(fretboardProgress(UKE, store.attempts(), store.cleared()).mastered).toBe(true);
    expect(restarted.getState().clearedStage).toBeNull();
  });
});

describe('Practice Engine — reading the Store', () => {
  it('reads the Attempt history once, then keeps it in memory', () => {
    const { engine, clock, store } = setup([]);
    const read = jest.spyOn(store, 'attempts');
    engine.start();
    for (let i = 0; i < 5; i++) {
      engine.answerTap(noteOnChart(currentPrompt(engine).item.position));
      clock.advance(FEEDBACK_MS.correct);
    }

    expect(read).not.toHaveBeenCalled();
    expect(store.attempts()).toHaveLength(5);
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
