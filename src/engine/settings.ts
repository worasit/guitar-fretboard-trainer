/** Which string is drawn on top: high E (tab style) or low E (player's view). */
export type StringOrder = 'highOnTop' | 'lowOnTop';

/** The app-wide settings the guitarist chooses (see SPEC). */
export type Settings = {
  /** Every Prompt uses the Tap Input Method. */
  readonly silentMode: boolean;
  readonly stringOrder: StringOrder;
  readonly guitarProfile: 'strat22' | 'boden24';
};

export const DEFAULT_SETTINGS: Settings = {
  silentMode: false,
  stringOrder: 'highOnTop',
  guitarProfile: 'strat22',
};

const ACCEPTS: { [K in keyof Settings]: (value: unknown) => boolean } = {
  silentMode: (value) => typeof value === 'boolean',
  stringOrder: (value) => value === 'highOnTop' || value === 'lowOnTop',
  guitarProfile: (value) => value === 'strat22' || value === 'boden24',
};

/**
 * Settings from stored values over the defaults. A value this version doesn't
 * recognise (from an older or newer app) falls back to its default.
 */
export const settingsFrom = (stored: Readonly<Record<string, unknown>>): Settings => {
  const settings: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(ACCEPTS) as (keyof Settings)[]) {
    if (ACCEPTS[key](stored[key])) settings[key] = stored[key];
  }
  return settings as Settings;
};
