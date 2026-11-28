/**
 * Malware scan result (ARCHITECTURE §3, §6.5, ADR-113).
 * The vendor callback is HTTP. The adapter re-reads the object's
 * scan-status tag before the app marks it clean.
 */

export type ScanStatus = "clean" | "quarantined";

export interface ScannerPort {
  readStatus(object: { bucket: string; key: string }): Promise<ScanStatus>;
}
