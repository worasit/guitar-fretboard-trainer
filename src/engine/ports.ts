import type { EarLevel } from './ear';
import type { Attempt } from './practice';

/**
 * The Practice Engine's ports. Each is injected at construction so the
 * engine stays pure TypeScript: production passes native/SQLite/system
 * adapters, tests pass the fakes in `./fakes`.
 */

/** One pitch reading from the guitar input. */
export type PitchEvent = {
  readonly hz: number;
  readonly midi: number;
  readonly cents: number;
  readonly confidence: number;
  readonly rms: number;
  /** Clock time of the reading, in ms. */
  readonly at: number;
};

export interface PitchSource {
  /** Starts delivering pitch events to `listener`; returns an unsubscribe. */
  subscribe(listener: (event: PitchEvent) => void): () => void;
}

export type Sound =
  | { readonly kind: 'note'; readonly midi: number }
  /** Notes struck together, lowest first. */
  | { readonly kind: 'chord'; readonly midis: readonly number[] };

export interface Player {
  /** Resolves when the sound has finished playing. */
  play(sound: Sound): Promise<void>;
}

/** The guitarist's app-wide settings. */
export type Settings = {
  /** Every Prompt uses the Tap Input Method. */
  readonly silentMode: boolean;
};

export const DEFAULT_SETTINGS: Settings = { silentMode: false };

/** A Stage the guitarist has Cleared, and when; never taken back (ADR 0003). */
export type StageClear = (
  | { readonly track: 'fretboard'; readonly level: number }
  | { readonly track: 'ear'; readonly level: EarLevel }
) & {
  readonly stage: number;
  readonly at: number;
};

export interface Store {
  recordAttempt(attempt: Attempt): void;
  attempts(): readonly Attempt[];
  /** Records a Clear; a Stage already Cleared keeps its first one. */
  clearStage(clear: StageClear): void;
  /** Every Stage Cleared, in the order it was Cleared. */
  cleared(): readonly StageClear[];
  settings(): Settings;
  saveSettings(settings: Settings): void;
}

export interface Clock {
  /** Current time in ms. */
  now(): number;
  /** Runs `callback` after `ms`; returns a cancel function. */
  setTimeout(callback: () => void, ms: number): () => void;
}

export type Ports = {
  readonly pitchSource: PitchSource;
  readonly player: Player;
  readonly store: Store;
  readonly clock: Clock;
};
