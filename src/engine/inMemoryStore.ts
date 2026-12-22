import { DEFAULT_SETTINGS, type Settings, type StageClear, type Store } from './ports';
import type { Attempt } from './practice';

/** A Store that keeps Attempts, Cleared Stages and Settings in memory only; lost when the app closes. */
export class InMemoryStore implements Store {
  private recorded: Attempt[] = [];
  private clears: StageClear[] = [];
  private saved: Settings = DEFAULT_SETTINGS;

  recordAttempt(attempt: Attempt) {
    this.recorded.push(attempt);
  }

  attempts() {
    return this.recorded;
  }

  clearStage(clear: StageClear) {
    const { track, level, stage } = clear;
    if (this.clears.some((c) => c.track === track && c.level === level && c.stage === stage)) return;
    this.clears.push(clear);
  }

  cleared() {
    return this.clears;
  }

  settings() {
    return this.saved;
  }

  saveSettings(settings: Settings) {
    this.saved = settings;
  }
}
