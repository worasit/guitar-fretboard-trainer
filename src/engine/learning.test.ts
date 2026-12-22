import { drawItem, pickItem, stageMastery, strength } from './learning';
import type { Attempt, Direction, Item } from './practice';

/** Local time on a December 2026 day, so calendar-day rules hold in any timezone. */
const on = (day: number, hour = 10) => new Date(2026, 11, day, hour).getTime();

const attempt = (overrides: Partial<Attempt> = {}): Attempt => ({
  itemId: 'fretboard/L1/name/s6f5',
  at: on(1),
  correct: true,
  responseMs: 1_000,
  inputMethod: 'tap',
  ...overrides,
});

describe('Strength', () => {
  it('is 0 for an Item never attempted', () => {
    expect(strength([])).toBe(0);
  });

  it('is full for fast correct answers, half for a correct answer at 4 s, and 0 for a miss', () => {
    expect(strength([attempt({ responseMs: 1_500 })])).toBe(1);
    expect(strength([attempt({ responseMs: 4_000 })])).toBe(0.5);
    expect(strength([attempt({ correct: false })])).toBe(0);
  });

  it('averages only the last 5 Attempts', () => {
    const old = [1, 2, 3].map((d) => attempt({ at: on(d), correct: false }));
    const recent = [4, 5, 6, 7, 8].map((d) => attempt({ at: on(d) }));

    expect(strength([...old, ...recent])).toBe(1);
    expect(strength([...recent, attempt({ at: on(9), correct: false })])).toBe(0.8);
  });

  it('reads Attempts in time order, whatever order they come in', () => {
    const recent = [1, 2, 3, 4].map((d) => attempt({ at: on(d) }));
    const miss = attempt({ at: on(9), correct: false });
    expect(strength([miss, ...recent])).toBe(strength([...recent, miss]));
  });

  it('weighs Tap and Play Attempts equally', () => {
    const tapped = [attempt({ responseMs: 3_000 }), attempt({ at: on(2), correct: false })];
    const played = tapped.map((a) => ({ ...a, inputMethod: 'play' as const }));

    expect(strength(played)).toBe(strength(tapped));
  });
});

const item = (direction: Direction, fret: number): Item => ({
  id: `fretboard/L1/${direction}/s1f${fret}`,
  position: { string: 1, fret },
  direction,
});

/** A small hand-made Stage: 5 Name and 5 Find Items, so 90% is 9 Items. */
const STAGE: Item[] = [0, 1, 2, 3, 4].flatMap((fret) => [item('name', fret), item('find', fret)]);

/** Each Item answered on `days`, correctly and in 1 s unless overridden per Item. */
const answered = (items: Item[], days: number[], overrides: Partial<Attempt> = {}) =>
  items.flatMap(({ id }) => days.map((d) => attempt({ itemId: id, at: on(d), ...overrides })));

describe('Mastery', () => {
  it('is not reached by one massed session: every Item correct, but all on its first day', () => {
    const result = stageMastery(STAGE, answered(STAGE, [1, 1, 1]));

    expect(result).toEqual({ mastered: false, counted: 0, total: 10 });
  });

  it('is reached once every Item is also correct on a later calendar day', () => {
    // 23:00 then 00:30 the next night is a later calendar day, though under 2 hours apart.
    const attempts = [
      ...answered(STAGE, [1], { at: on(1, 23) }),
      ...answered(STAGE, [2], { at: on(2, 0) + 30 * 60_000 }),
    ];

    expect(stageMastery(STAGE, attempts)).toEqual({ mastered: true, counted: 10, total: 10 });
  });

  it('needs at least 90% of the Stage\'s Items to count', () => {
    const spaced = (items: Item[]) => answered(items, [1, 2]);

    expect(stageMastery(STAGE, spaced(STAGE.slice(0, 9)))).toMatchObject({ mastered: true, counted: 9 });
    expect(stageMastery(STAGE, spaced(STAGE.slice(0, 8)))).toMatchObject({ mastered: false, counted: 8 });
  });

  it('does not count an Item whose latest Attempt is wrong', () => {
    const [missed, ...rest] = STAGE;
    const attempts = [
      ...answered(STAGE, [1, 2]),
      attempt({ itemId: missed.id, at: on(3), correct: false }),
      ...answered(rest.slice(0, 1), [3], { correct: false }),
    ];

    expect(stageMastery(STAGE, attempts)).toMatchObject({ mastered: false, counted: 8 });
  });

  it('needs the median response under 2 s for each Drill × Input Method, not pooled', () => {
    const names = STAGE.filter((i) => i.direction === 'name');
    const finds = STAGE.filter((i) => i.direction === 'find');
    const fastNames = answered(names, [1, 2], { responseMs: 1_000 });

    // Pooled, five at 1 s and five at 2.5 s would have a median of 1.75 s.
    const slowFinds = answered(finds, [1, 2], { responseMs: 2_500 });
    expect(stageMastery(STAGE, [...fastNames, ...slowFinds]).mastered).toBe(false);

    const quickFinds = answered(finds, [1, 2], { responseMs: 1_900 });
    expect(stageMastery(STAGE, [...fastNames, ...quickFinds]).mastered).toBe(true);

    // Played Finds are judged on their own; exactly 2 s is not under 2 s.
    const playedFinds = answered(finds, [1, 2], { responseMs: 2_000, inputMethod: 'play' });
    expect(stageMastery(STAGE, [...fastNames, ...playedFinds]).mastered).toBe(false);
  });
});

describe('Scheduler', () => {
  const [a, b, c] = STAGE;
  const first = () => 0;

  it('asks an overdue Item before a weaker one never seen', () => {
    // Correct once on day 1, so due on day 2; it is now day 3.
    const attempts = answered([a], [1]);

    expect(pickItem([b, a], attempts, on(3), first)).toBe(a);
  });

  it('asks the most overdue Item first', () => {
    // a: one correct on day 1, due day 2. b: two in a row, due day 1 + 3 = day 4. Now day 5.
    const attempts = [...answered([a], [1]), ...answered([b], [1, 1])];

    expect(pickItem([b, a], attempts, on(5), first)).toBe(a);
  });

  it('brings a missed Item back straight away, before new ones', () => {
    const attempts = answered([a], [1], { correct: false });

    expect(pickItem([b, a], attempts, on(1, 11), first)).toBe(a);
  });

  it('holds back an Item answered correctly today until its review day', () => {
    const attempts = answered([a], [1, 1]);

    expect(pickItem([a, b], attempts, on(1, 11), first)).toBe(b);
    expect(pickItem([a, c], attempts, on(4, 9), first)).toBe(a);
  });

  it('otherwise asks the weakest Item: a slow correct answer before a fast one', () => {
    const attempts = [...answered([a], [1], { responseMs: 4_000 }), ...answered([b], [1])];

    expect(pickItem([b, a], attempts, on(1, 11), first)).toBe(a);
  });

  it('breaks ties at random', () => {
    expect(pickItem([a, b], [], on(1), () => 0)).toBe(a);
    expect(pickItem([a, b], [], on(1), () => 0.99)).toBe(b);
  });
});

describe('Ear Track Scheduler', () => {
  const [one, three, five] = ['1', '3', '5'].map((d) => ({ id: `ear/L7A/major/d${d}` }));
  const degrees = [one, three, five];
  const now = on(1, 12);

  /** How many of 1,000 evenly spread random numbers draw each Degree. */
  const shares = (attempts: readonly Attempt[], at = now) => {
    const counts = new Map(degrees.map((d) => [d.id, 0]));
    for (let i = 0; i < 1_000; i++) {
      const { id } = drawItem(degrees, attempts, at, () => (i + 0.5) / 1_000);
      counts.set(id, counts.get(id)! + 1);
    }
    return degrees.map((d) => counts.get(d.id)!);
  };

  const fast = (item: { id: string }) => attempt({ itemId: item.id });

  it('draws evenly while no Degree has been attempted', () => {
    expect(shares([])).toEqual([333, 334, 333]);
  });

  it('draws a missed Degree twice as often as one known well', () => {
    const missed = attempt({ itemId: five.id, correct: false });

    expect(shares([fast(one), fast(three), missed])).toEqual([250, 250, 500]);
  });

  it('leans towards a slow Degree in proportion to its Strength', () => {
    const slow = attempt({ itemId: five.id, responseMs: 4_000 }); // Strength 0.5, so weight 1.5

    expect(shares([fast(one), fast(three), slow])).toEqual([286, 285, 429]);
  });

  it('draws a well-known Degree twice as often once its review day comes', () => {
    const reviewed = [one, three].flatMap((d) => [fast(d), attempt({ itemId: d.id, at: on(2) })]);

    expect(shares([...reviewed, fast(five)], on(3))).toEqual([250, 250, 500]);
  });
});

describe('Mastery of an empty Stage', () => {
  it('is never reached: there is nothing to master', () => {
    expect(stageMastery([], [])).toEqual({ mastered: false, counted: 0, total: 0 });
  });
});
