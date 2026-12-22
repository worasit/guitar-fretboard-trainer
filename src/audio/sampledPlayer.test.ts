import { FakeClock } from '../engine/fakes';
import { createSampledPlayer, SOUND_MS } from './sampledPlayer';

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

const setup = () => {
  const clock = new FakeClock();
  const strike = jest.fn(async (_midis: readonly number[], _ringMs: number | null) => {});
  return { clock, strike, player: createSampledPlayer({ strike, clock }) };
};

describe('Sampled Player', () => {
  it('lets a note ring and resolves once its time is up', async () => {
    const { clock, strike, player } = setup();
    let done = false;

    void player.play({ kind: 'note', midi: 52 }).then(() => (done = true));
    await flush();
    expect(strike.mock.calls).toEqual([[[52], null]]);

    clock.advance(SOUND_MS.note - 1);
    await flush();
    expect(done).toBe(false);

    clock.advance(1);
    await flush();
    expect(done).toBe(true);
  });

  it('strikes a chord’s notes in one call, ringing for the chord’s time', async () => {
    const { clock, strike, player } = setup();
    let done = false;

    void player.play({ kind: 'chord', midis: [48, 52, 55] }).then(() => (done = true));
    await flush();
    expect(strike.mock.calls).toEqual([[[48, 52, 55], SOUND_MS.chord]]);

    clock.advance(SOUND_MS.chord);
    await flush();
    expect(done).toBe(true);
  });

  it('starts a sound’s time when it is struck, not while the samples load', async () => {
    const { clock, strike, player } = setup();
    let finishLoading = () => {};
    strike.mockReturnValueOnce(new Promise<void>((resolve) => (finishLoading = resolve)));
    let done = false;

    void player.play({ kind: 'note', midi: 52 }).then(() => (done = true));
    clock.advance(SOUND_MS.note);
    finishLoading();
    await flush();
    expect(done).toBe(false);

    clock.advance(SOUND_MS.note);
    await flush();
    expect(done).toBe(true);
  });
});
