import type { Clock } from "../ports/clock";

export function systemClock(): Clock {
  return {
    now() {
      return new Date();
    },
  };
}

export interface ManualClock extends Clock {
  set(now: Date): void;
  advance(milliseconds: number): void;
}

export function manualClock(start: Date): ManualClock {
  let current = start.getTime();
  return {
    now() {
      return new Date(current);
    },
    set(now) {
      current = now.getTime();
    },
    advance(milliseconds) {
      current += milliseconds;
    },
  };
}
