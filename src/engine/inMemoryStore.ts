import { DEFAULT_SETTINGS, type Settings, type Store } from './ports';
import type { Attempt } from './practice';

/** A Store that keeps Attempts and Settings in memory only; lost when the app closes. */
export class InMemoryStore implements Store {
  private recorded: Attempt[] = [];
  private saved: Settings = DEFAULT_SETTINGS;

  recordAttempt(attempt: Attempt) {
    this.recorded.push(attempt);
  }

  attempts() {
    return this.recorded;
  }

  settings() {
    return this.saved;
  }

  saveSettings(settings: Settings) {
    this.saved = settings;
  }
}
