import { createHash, randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import type { StoragePort } from "../../../src/platform/ports/storage";

const uploadTtlSeconds = 15 * 60;

/**
 * StoragePort contract (ARCHITECTURE §6.5). IMP-006.b runs it against MinIO.
 * IMP-006.d runs the same function against real S3. Do not copy these cases.
 */
export function registerStorageContract(
  load: () => StoragePort,
  bucket: string,
): void {
  test("presigned PUT round-trips size and SHA-256", async () => {
    const storage = load();
    const bytes = new TextEncoder().encode("problem-lab-artifact");
    const object = { bucket, key: `raw/${randomUUID()}` };
    const presigned = await storage.presignPut({
      object,
      expiresInSeconds: uploadTtlSeconds,
    });
    expect(presigned.url.length).toBeGreaterThan(0);
    expect(presigned.expiresAt.getTime()).toBeGreaterThan(Date.now());
    const put = await fetch(presigned.url, { method: "PUT", body: bytes });
    expect(put.ok).toBe(true);
    const stat = await storage.stat(object);
    expect(stat.size).toBe(bytes.byteLength);
    expect(Buffer.from(stat.sha256).toString("hex")).toBe(sha256(bytes));
  });

  test("presigned GET and copy return the stored bytes", async () => {
    const storage = load();
    const bytes = new TextEncoder().encode("clean-copy");
    const source = { bucket, key: `raw/${randomUUID()}` };
    const destination = { bucket, key: `clean/${randomUUID()}` };
    const upload = await storage.presignPut({
      object: source,
      expiresInSeconds: uploadTtlSeconds,
    });
    const put = await fetch(upload.url, { method: "PUT", body: bytes });
    expect(put.ok).toBe(true);
    await storage.copy({ from: source, to: destination });
    const stat = await storage.stat(destination);
    expect(stat.size).toBe(bytes.byteLength);
    expect(Buffer.from(stat.sha256).toString("hex")).toBe(sha256(bytes));
    const download = await storage.presignGet({
      object: destination,
      expiresInSeconds: uploadTtlSeconds,
    });
    const response = await fetch(download.url);
    expect(response.ok).toBe(true);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  test("multipart presign returns one URL per part", async () => {
    const storage = load();
    const object = { bucket, key: `raw/${randomUUID()}` };
    const presigned = await storage.presignMultipart({
      object,
      partCount: 2,
      expiresInSeconds: uploadTtlSeconds,
    });
    expect(presigned.uploadId.length).toBeGreaterThan(0);
    expect(presigned.parts).toHaveLength(2);
    for (const part of presigned.parts) {
      expect(part.url.length).toBeGreaterThan(0);
      expect(part.expiresAt.getTime()).toBeGreaterThan(Date.now());
    }
  });
}

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}
