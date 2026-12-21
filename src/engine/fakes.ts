import { InMemoryStore } from './inMemoryStore';
import type { Clock, PitchEvent, PitchSource, Player, Ports, Sound } from './ports';

/** A clock that only moves when told to, firing timers that fall due. */
export class FakeClock implements Clock {
  private time = 0;
  private timers: { at: number; callback: () => void }[] = [];

  now() {
    return this.time;
  }

  setTimeout(callback: () => void, ms: number) {
    const timer = { at: this.time + ms, callback };
    this.timers.push(timer);
    return () => {
      this.timers = this.timers.filter((t) => t !== timer);
    };
  }

  advance(ms: number) {
    const target = this.time + ms;
    for (;;) {
      const due = this.timers.filter((t) => t.at <= target).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      this.timers = this.timers.filter((t) => t !== due);
      this.time = due.at;
      due.callback();
    }
    this.time = target;
  }
}

/** A pitch source driven by the test calling `emit`. */
export class FakePitchSource implements PitchSource {
  private listeners = new Set<(event: PitchEvent) => void>();

  subscribe(listener: (event: PitchEvent) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit(event: PitchEvent) {
    this.listeners.forEach((listener) => listener(event));
  }
}

/** A player that records what it was asked to play and finishes at once. */
export class FakePlayer implements Player {
  readonly played: Sound[] = [];

  async play(sound: Sound) {
    this.played.push(sound);
  }
}

export const fakePorts = () =>
  ({
    pitchSource: new FakePitchSource(),
    player: new FakePlayer(),
    store: new InMemoryStore(),
    clock: new FakeClock(),
  }) satisfies Ports;
