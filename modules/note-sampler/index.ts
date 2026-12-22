import { requireNativeModule } from 'expo';

type NoteSampler = {
  /** Decodes sample files into memory, keyed by MIDI note number. */
  load(samples: Record<string, string>): Promise<void>;
  /**
   * Sounds the notes on the same audio frame, cutting whatever was sounding.
   * `ringMs` fades the sound out by that time; `null` lets it ring to its end.
   */
  strike(midis: readonly number[], ringMs: number | null): void;
};

export default requireNativeModule<NoteSampler>('NoteSampler');
