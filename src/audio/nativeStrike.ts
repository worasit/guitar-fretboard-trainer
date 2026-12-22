import { Asset } from 'expo-asset';

import NoteSampler from '../../modules/note-sampler';
import { GUITAR_SAMPLES } from './guitarSamples';
import type { Strike } from './sampledPlayer';

const loadSamples = async () => {
  const files = await Promise.all(
    Object.entries(GUITAR_SAMPLES).map(async ([midi, sample]) => {
      const { localUri } = await Asset.fromModule(sample).downloadAsync();
      if (!localUri) throw new Error(`Guitar sample for MIDI ${midi} has no local file`);
      return [midi, localUri] as const;
    }),
  );
  await NoteSampler.load(Object.fromEntries(files));
};

/** Strikes the guitar samples on the native sampler, loading them ahead of the first Prompt. */
export function nativeStrike(): Strike {
  let loading: Promise<void> | null = null;
  const loaded = () =>
    (loading ??= loadSamples().catch((error) => {
      loading = null; // so the next strike tries again
      throw error;
    }));

  loaded().catch((error) => console.warn('Could not preload the guitar samples', error));

  return async (midis, ringMs) => {
    await loaded();
    NoteSampler.strike(midis, ringMs);
  };
}
