import type { Store } from './ports';
import type { Attempt } from './practice';
import { type Settings, settingsFrom } from './settings';

/** A Store that keeps Attempts in memory only; lost when the app closes. */
export class InMemoryStore implements Store {
  private recorded: Attempt[] = [];
  private stored: Partial<Settings> = {};

  recordAttempt(attempt: Attempt) {
    this.recorded.push(attempt);
  }

  attempts() {
    return this.recorded;
  }

  settings() {
    return settingsFrom(this.stored);
  }

  updateSettings(changes: Partial<Settings>) {
    for (const [key, value] of Object.entries(changes)) {
      if (value !== undefined) this.stored = { ...this.stored, [key]: value };
    }
  }
}
