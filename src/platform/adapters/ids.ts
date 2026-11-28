import { createIds } from "../db/ids";
import type { Clock } from "../ports/clock";
import type { Ids } from "../ports/ids";

/** Ids port backed by the IMP-004 UUIDv7 and TypeID functions. */
export function idsFor(clock: Clock): Ids {
  return createIds(() => clock.now().getTime());
}
