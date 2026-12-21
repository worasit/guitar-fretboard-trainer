import type { Store } from './ports';
import type { Attempt } from './practice';

/** A Store that keeps Attempts in memory only; lost when the app closes. */
export class InMemoryStore implements Store {
  private recorded: Attempt[] = [];

  recordAttempt(attempt: Attempt) {
    this.recorded.push(attempt);
  }

  attempts() {
    return this.recorded;
  }
}
