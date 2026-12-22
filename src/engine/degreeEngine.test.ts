import { TARGET_RANGE } from './ear';
import { fakePorts } from './fakes';
import { createDegreeEngine, type DegreeEngine } from './degreeEngine';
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
