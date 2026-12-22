import { TARGET_RANGE } from './ear';
import { fakePorts } from './fakes';
import { createDegreeEngine, type DegreeEngine } from './degreeEngine';
import type { Attempt } from './practice';
import { FEEDBACK_MS } from './practiceEngine';
import { cadence, degreeSemitones, majorKeyName, pitchClassOf } from './theory';

const setup = ({ random }: { random?: () => number } = {}) => {
  const ports = fakePorts();
  const engine = createDegreeEngine({ ports, random });
  return { engine, ...ports };
};

/** Lets the fake Player's already-resolved playback run to the end. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

const currentPrompt = (engine: DegreeEngine) => {
  const { prompt } = engine.getState();
  if (!prompt) throw new Error('expected a Prompt');
  return prompt;
};

const WRONG: Record<string, string> = { '1': '3', '3': '5', '5': '1' };

describe('Degree Engine — 7A Degrees by Tap', () => {
  it('plays an I–IV–V–I Cadence in a major key, then the target note', async () => {
    const { engine, player } = setup();

    engine.start();
    await settle();

    const { tonicMidi, targetMidi } = currentPrompt(engine);
    expect(player.played).toEqual([
      ...cadence(tonicMidi).map((midis) => ({ kind: 'chord', midis })),
      { kind: 'note', midi: targetMidi },
    ]);
  });

  it('asks for Degree 1, 3 or 5 of the key, sounded somewhere on the guitar', async () => {
    const { engine, clock } = setup();
    engine.start();

    for (let i = 0; i < 30; i++) {
      await settle();
      const { item, tonicMidi, targetMidi } = currentPrompt(engine);
      expect(['1', '3', '5']).toContain(item.degree);
      expect(item.keyQuality).toBe('major');
      expect(pitchClassOf(targetMidi)).toBe(pitchClassOf(tonicMidi + degreeSemitones(item.degree)));
      expect(targetMidi).toBeGreaterThanOrEqual(TARGET_RANGE.low);
      expect(targetMidi).toBeLessThanOrEqual(TARGET_RANGE.high);
      engine.answerDegree(item.degree);
      clock.advance(FEEDBACK_MS.correct);
    }
  });

  it('never sounds the target at a pitch of the Cadence’s last chord', async () => {
    const { engine, clock } = setup();
    engine.start();

    for (let i = 0; i < 30; i++) {
      await settle();
      const { item, tonicMidi, targetMidi } = currentPrompt(engine);
      expect(cadence(tonicMidi).at(-1)).not.toContain(targetMidi);
      engine.answerDegree(item.degree);
      clock.advance(FEEDBACK_MS.correct);
    }
  });

  it('varies the key from one Prompt to the next', async () => {
    const { engine, clock } = setup();
    engine.start();
    const keys: number[] = [];

    for (let i = 0; i < 20; i++) {
      await settle();
      const prompt = currentPrompt(engine);
      keys.push(pitchClassOf(prompt.tonicMidi));
      engine.answerDegree(prompt.item.degree);
      clock.advance(FEEDBACK_MS.correct);
    }

    keys.slice(1).forEach((key, i) => expect(key).not.toBe(keys[i]));
  });

  it('waits for the Prompt to finish playing before taking an answer', async () => {
    const { engine, store } = setup();
    engine.start();

    expect(engine.getState().playing).toBe(true);
    engine.answerDegree(currentPrompt(engine).item.degree);
    expect(store.attempts()).toHaveLength(0);

    await settle();
    expect(engine.getState().playing).toBe(false);
  });

  it('reveals the Degree in its key and records a Tap Attempt for Degree × Key Quality', async () => {
    const { engine, clock, store } = setup();
    engine.start();
    await settle();
    const { item, tonicMidi } = currentPrompt(engine);

    clock.advance(1_200);
    engine.answerDegree(item.degree);

    expect(engine.getState().feedback).toEqual({
      correct: true,
      answer: item.degree,
      expected: item.degree,
      key: majorKeyName(pitchClassOf(tonicMidi)),
      responseMs: 1_200,
    });
    expect(store.attempts()).toEqual([
      { itemId: `ear/L7A/major/d${item.degree}`, at: 1_200, correct: true, responseMs: 1_200, inputMethod: 'tap' },
    ]);
  });

  it('brings up the next Prompt after a correct answer', async () => {
    const { engine, clock } = setup();
    engine.start();
    await settle();
    const first = currentPrompt(engine);

    engine.answerDegree(first.item.degree);
    clock.advance(FEEDBACK_MS.correct);

    expect(currentPrompt(engine)).not.toBe(first);
    expect(engine.getState().feedback).toBeNull();
  });

  it('replays the Prompt after a wrong answer, then moves on', async () => {
    const { engine, clock, player, store } = setup();
    engine.start();
    await settle();
    const first = currentPrompt(engine);
    const playedBefore = player.played.length;

    engine.answerDegree(WRONG[first.item.degree]);
    expect(engine.getState().feedback).toMatchObject({ correct: false, expected: first.item.degree });
    expect(store.attempts()[0]).toMatchObject({ correct: false });
    await settle();

    expect(player.played.slice(playedBefore)).toEqual(player.played.slice(0, playedBefore));
    clock.advance(FEEDBACK_MS.wrong);
    expect(currentPrompt(engine).tonicMidi).not.toBe(first.tonicMidi); // the key always changes
  });

  it('replays the same Prompt on request, without moving on', async () => {
    const { engine, player } = setup();
    engine.start();
    await settle();
    const prompt = currentPrompt(engine);
    const once = [...player.played];

    engine.replay();
    await settle();

    expect(player.played).toEqual([...once, ...once]);
    const { item, tonicMidi, targetMidi } = prompt;
    expect(currentPrompt(engine)).toMatchObject({ item, tonicMidi, targetMidi });
  });

  it('times the answer from the end of the latest playing, not the first', async () => {
    const { engine, clock, store } = setup();
    engine.start();
    await settle();

    clock.advance(5_000);
    engine.replay();
    await settle();
    clock.advance(500);
    engine.answerDegree(currentPrompt(engine).item.degree);

    expect(store.attempts()[0]).toMatchObject({ responseMs: 500 });
  });

  it('says so when the Prompt cannot be played, and Replay tries it again', async () => {
    const { engine, player, store } = setup();
    const play = jest.spyOn(player, 'play').mockRejectedValue(new Error('no audio'));
    engine.start();
    await settle();

    expect(engine.getState()).toMatchObject({ playing: false, playbackFailed: true });
    engine.answerDegree(currentPrompt(engine).item.degree);
    expect(store.attempts()).toHaveLength(0); // nothing was heard, so nothing can be answered

    play.mockRestore();
    engine.replay();
    await settle();
    expect(engine.getState()).toMatchObject({ playing: false, playbackFailed: false });
    engine.answerDegree(currentPrompt(engine).item.degree);
    expect(store.attempts()).toHaveLength(1);
  });

  it('still moves on when the replay after a wrong answer cannot be played', async () => {
    const { engine, clock, player } = setup();
    engine.start();
    await settle();
    const first = currentPrompt(engine);

    jest.spyOn(player, 'play').mockRejectedValue(new Error('no audio'));
    engine.answerDegree(WRONG[first.item.degree]);
    await settle();
    clock.advance(FEEDBACK_MS.wrong);

    expect(currentPrompt(engine).tonicMidi).not.toBe(first.tonicMidi);
  });

  it('may ask the same Degree twice running, in another key', async () => {
    const { engine, clock } = setup({ random: () => 0 });
    engine.start();
    await settle();
    const first = currentPrompt(engine);

    engine.answerDegree(first.item.degree);
    clock.advance(FEEDBACK_MS.correct);

    expect(currentPrompt(engine).item).toBe(first.item);
    expect(currentPrompt(engine).tonicMidi).not.toBe(first.tonicMidi);
  });

  it('schedules every Stage 1 Item', async () => {
    let draws = 0;
    const { engine, clock } = setup({ random: () => (draws++ * 0.618) % 1 }); // spread evenly over [0, 1)
    engine.start();
    const asked = new Set<string>();

    for (let i = 0; i < 12; i++) {
      await settle();
      const { item } = currentPrompt(engine);
      asked.add(item.id);
      engine.answerDegree(item.degree);
      clock.advance(FEEDBACK_MS.correct);
    }

    expect([...asked].sort()).toEqual(['ear/L7A/major/d1', 'ear/L7A/major/d3', 'ear/L7A/major/d5']);
  });
});

describe('Degree Engine — Clearing 7A Stage 1', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const ITEMS = ['ear/L7A/major/d1', 'ear/L7A/major/d3', 'ear/L7A/major/d5'];

  const attempt = (itemId: string, at: number, responseMs = 1_000): Attempt => ({
    itemId,
    at,
    correct: true,
    responseMs,
    inputMethod: 'tap',
  });

  /** An engine on day 2 of a Store holding these Attempts. */
  const onDay2 = (attempts: Attempt[]) => {
    const ports = fakePorts();
    attempts.forEach((a) => ports.store.recordAttempt(a));
    ports.clock.advance(2 * DAY);
    return { engine: createDegreeEngine({ ports }), ports };
  };

  /** Answers Prompts, right or wrong, until every Degree has been asked. */
  const answerEveryDegree = async (
    { engine, ports: { clock } }: ReturnType<typeof onDay2>,
    correct: boolean,
  ) => {
    const asked = new Set<string>();
    while (asked.size < ITEMS.length) {
      await settle();
      const { item } = currentPrompt(engine);
      asked.add(item.id);
      engine.answerDegree(correct ? item.degree : WRONG[item.degree]);
      await settle(); // a wrong answer replays the Prompt first
      clock.advance(FEEDBACK_MS[correct ? 'correct' : 'wrong']);
    }
  };

  it('stores a Clear once, when an answer brings the Stage to Mastery, and keeps it through later misses', async () => {
    // Every Degree was first answered on day 0, so one more correct answer each passes the spaced gate.
    const practice = onDay2(ITEMS.map((id) => attempt(id, 0)));
    const { engine, ports } = practice;
    expect(ports.store.cleared()).toEqual([]);

    engine.start();
    await answerEveryDegree(practice, true);

    const clears = [...ports.store.cleared()];
    expect(clears).toEqual([{ track: 'ear', level: '7A', stage: 1, at: expect.any(Number) }]);
    expect(clears[0].at).toBeGreaterThanOrEqual(2 * DAY);

    await answerEveryDegree(practice, false); // Mastery is lost…
    await answerEveryDegree(practice, true); // …and reached again
    expect(ports.store.cleared()).toEqual(clears);
  });

  it('Clears a Stage that already has Mastery when it starts, dated then: the seed for older Stores', () => {
    const { ports } = onDay2(ITEMS.flatMap((id) => [attempt(id, 0), attempt(id, DAY)]));

    expect(ports.store.cleared()).toEqual([{ track: 'ear', level: '7A', stage: 1, at: 2 * DAY }]);
  });

  it('does not Clear the Stage while the median answer takes 2 s or more', () => {
    const { ports } = onDay2(ITEMS.flatMap((id) => [attempt(id, 0), attempt(id, DAY, 2_000)]));

    expect(ports.store.cleared()).toEqual([]);
  });
});
