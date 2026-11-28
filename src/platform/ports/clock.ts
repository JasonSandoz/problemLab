/** Injected time (TESTING_STRATEGY: tests advance a clock; domain code does not call Date.now). */
export interface Clock {
  now(): Date;
}
