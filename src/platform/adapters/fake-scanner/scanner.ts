import type { Env } from "../../config/env-schema";
import type { ScanStatus, ScannerPort } from "../../ports/scanner";

/**
 * `SCANNER_MODE=fake` (ENVIRONMENT §2).
 * The filename is the last segment of the object key, the only name
 * `ScannerPort` receives. A filename containing `EICAR` is quarantined.
 * Any other mode is the real scanner and is not this adapter.
 */
export function createFakeScanner(mode: Env["SCANNER_MODE"]): ScannerPort {
  if (mode !== "fake") {
    throw new Error("fake scanner requires SCANNER_MODE=fake");
  }
  return {
    async readStatus(object): Promise<ScanStatus> {
      const slash = object.key.lastIndexOf("/");
      const filename = slash === -1 ? object.key : object.key.slice(slash + 1);
      return filename.includes("EICAR") ? "quarantined" : "clean";
    },
  };
}
