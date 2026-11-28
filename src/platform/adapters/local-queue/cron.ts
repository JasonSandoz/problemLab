import type { Clock } from "../../ports/clock";

const DAY_MS = 86_400_000;

export interface CronSchedule {
  /** Interval used by "every 1 min", "hourly", and "daily". */
  everyMs: number;
  /** UTC time of day for "daily 16:00 UTC". When set, the job runs once per UTC day at or after this time. */
  atUtc?: { hour: number; minute: number };
}

export interface CronJob {
  name: string;
  schedule: CronSchedule;
  run: () => Promise<void>;
}

export interface CronSimulator {
  /** Run each job that is due. A job that throws is not marked done and retries on a later tick. */
  tick(): Promise<readonly string[]>;
}

/**
 * Local cron simulator (ENVIRONMENT §3 `queue:dev`).
 * Schedules follow ARCHITECTURE §7.3. Job handlers are registered by their owner IMPs.
 * The clock is injected so tests advance time instead of sleeping.
 */
export function createCronSimulator(
  clock: Clock,
  jobs: readonly CronJob[],
): CronSimulator {
  const startedAt = clock.now().getTime();
  const lastRun = new Map<string, number>(
    jobs.map((job) => [job.name, seed(job.schedule, startedAt)]),
  );

  return {
    async tick() {
      const now = clock.now().getTime();
      const ran: string[] = [];
      for (const job of jobs) {
        const previous = lastRun.get(job.name) ?? startedAt;
        if (!isDue(job.schedule, previous, now)) {
          continue;
        }
        try {
          await job.run();
        } catch {
          continue;
        }
        lastRun.set(job.name, now);
        ran.push(job.name);
      }
      return ran;
    },
  };
}

function seed(schedule: CronSchedule, now: number): number {
  if (schedule.atUtc === undefined) {
    return now;
  }
  const today = utcAt(now, schedule.atUtc);
  return now >= today ? today : today - DAY_MS;
}

function isDue(schedule: CronSchedule, previous: number, now: number): boolean {
  if (schedule.atUtc !== undefined) {
    const today = utcAt(now, schedule.atUtc);
    return now >= today && previous < today;
  }
  return now - previous >= schedule.everyMs;
}

function utcAt(now: number, at: { hour: number; minute: number }): number {
  const date = new Date(now);
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    at.hour,
    at.minute,
    0,
    0,
  );
}
