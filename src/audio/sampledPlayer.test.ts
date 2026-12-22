import { FakeClock } from '../engine/fakes';
import { createSampledPlayer, SOUND_MS, type Voice } from './sampledPlayer';

/** Voices that log each start and stop as `+midi` / `-midi`. */
const fakeVoices = () => {
  const log: string[] = [];
  const voice = (midi: number): Voice => ({
    start: () => log.push(`+${midi}`),
    stop: () => log.push(`-${midi}`),
  });
  return { log, voice };
};

const setup = () => {
  const clock = new FakeClock();
  const { log, voice } = fakeVoices();
  return { clock, log, player: createSampledPlayer({ voice, clock }) };
};

describe('Sampled Player', () => {
  it('starts a note and resolves once its time is up', async () => {
    const { clock, log, player } = setup();
    let done = false;

    void player.play({ kind: 'note', midi: 52 }).then(() => (done = true));
    expect(log).toEqual(['+52']);

    clock.advance(SOUND_MS.note - 1);
    await Promise.resolve();
    expect(done).toBe(false);

    clock.advance(1);
    await Promise.resolve();
    expect(done).toBe(true);
  });

  it('strikes every note of a chord together, for a chord’s time', async () => {
    const { clock, log, player } = setup();
    let done = false;

    void player.play({ kind: 'chord', midis: [48, 52, 55] }).then(() => (done = true));
    expect(log).toEqual(['+48', '+52', '+55']);

    clock.advance(SOUND_MS.chord);
    await Promise.resolve();
    expect(done).toBe(true);
  });

  it('cuts the sound before it when the next one starts', () => {
    const { log, player } = setup();

    void player.play({ kind: 'chord', midis: [48, 52, 55] });
    void player.play({ kind: 'note', midi: 64 });

    expect(log).toEqual(['+48', '+52', '+55', '-48', '-52', '-55', '+64']);
  });
});
