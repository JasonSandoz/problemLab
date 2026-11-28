import { createLocalQueue } from "../src/platform/adapters/local-queue/queue.ts";
import { createCronSimulator } from "../src/platform/adapters/local-queue/cron.ts";
import { systemClock } from "../src/platform/adapters/clock.ts";

const queue = createLocalQueue();
const simulator = createCronSimulator(systemClock(), []);
const intervalMs = 1_000;

console.log("queue:dev listening");

const timer = setInterval(() => {
  void pump();
}, intervalMs);

function stop(): void {
  clearInterval(timer);
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);

async function pump(): Promise<void> {
  await queue.deliver();
  await simulator.tick();
}
