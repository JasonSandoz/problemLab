import { createHash, randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import type { StoragePort } from "../../../src/platform/ports/storage";

const uploadTtlSeconds = 15 * 60;
const partBytes = 5 * 1024 * 1024;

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
      sha256: sha256Bytes(bytes),
    });
    expectFifteenMinutes(presigned.url);
    const put = await fetch(presigned.url, {
      method: "PUT",
      body: bytes,
      headers: checksumHeader(bytes),
    });
    expect(put.ok).toBe(true);
    const stat = await storage.stat(object);
    expect(stat.size).toBe(bytes.byteLength);
    expect(Buffer.from(stat.sha256).toString("hex")).toBe(sha256Hex(bytes));
  });

  test("presigned PUT rejects a body that does not match the signed SHA-256", async () => {
    const storage = load();
    const bytes = new TextEncoder().encode("declared-body");
    const object = { bucket, key: `raw/${randomUUID()}` };
    const presigned = await storage.presignPut({
      object,
      expiresInSeconds: uploadTtlSeconds,
      sha256: sha256Bytes(bytes),
    });
    expectFifteenMinutes(presigned.url);
    const wrong = new TextEncoder().encode("different-body");
    const put = await fetch(presigned.url, {
      method: "PUT",
      body: wrong,
      headers: checksumHeader(bytes),
    });
    expect(put.ok).toBe(false);
  });

  test("presigned GET defaults Content-Disposition to attachment and copy keeps the bytes", async () => {
    const storage = load();
    const bytes = new TextEncoder().encode("clean-copy");
    const source = { bucket, key: `raw/${randomUUID()}` };
    const destination = { bucket, key: `clean/${randomUUID()}` };
    const upload = await storage.presignPut({
      object: source,
      expiresInSeconds: uploadTtlSeconds,
      sha256: sha256Bytes(bytes),
    });
    expectFifteenMinutes(upload.url);
    const put = await fetch(upload.url, {
      method: "PUT",
      body: bytes,
      headers: checksumHeader(bytes),
    });
    expect(put.ok).toBe(true);
    await storage.copy({ from: source, to: destination });
    const stat = await storage.stat(destination);
    expect(stat.size).toBe(bytes.byteLength);
    expect(Buffer.from(stat.sha256).toString("hex")).toBe(sha256Hex(bytes));
    const download = await storage.presignGet({
      object: destination,
      expiresInSeconds: uploadTtlSeconds,
    });
    expectFifteenMinutes(download.url);
    const response = await fetch(download.url);
    expect(response.ok).toBe(true);
    expect(response.headers.get("content-disposition")).toBe("attachment");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  test("multipart upload of two 5 MB parts completes and stats the whole object", async () => {
    const storage = load();
    const first = Buffer.alloc(partBytes, 1);
    const second = Buffer.alloc(partBytes, 2);
    const object = { bucket, key: `raw/${randomUUID()}` };
    const presigned = await storage.presignMultipart({
      object,
      expiresInSeconds: uploadTtlSeconds,
      partSha256: [sha256Bytes(first), sha256Bytes(second)],
    });
    expect(presigned.uploadId.length).toBeGreaterThan(0);
    expect(presigned.parts).toHaveLength(2);
    const uploaded: { partNumber: number; etag: string }[] = [];
    for (const [index, part] of [first, second].entries()) {
      const request = presigned.parts[index];
      if (request === undefined) {
        throw new Error("multipart part URL is missing");
      }
      expectFifteenMinutes(request.url);
      const put = await fetch(request.url, {
        method: "PUT",
        body: part,
        headers: checksumHeader(part),
      });
      expect(put.ok).toBe(true);
      const etag = put.headers.get("etag");
      expect(etag).toBeTruthy();
      uploaded.push({ partNumber: index + 1, etag: etag ?? "" });
    }
    await storage.completeMultipart({
      object,
      uploadId: presigned.uploadId,
      parts: uploaded,
    });
    const stat = await storage.stat(object);
    expect(stat.size).toBe(partBytes * 2);
    expect(Buffer.from(stat.sha256).toString("hex")).toBe(
      createHash("sha256").update(first).update(second).digest("hex"),
    );
  });

  test("abortMultipart drops an unfinished upload", async () => {
    const storage = load();
    const object = { bucket, key: `raw/${randomUUID()}` };
    const part = new Uint8Array([1]);
    const presigned = await storage.presignMultipart({
      object,
      expiresInSeconds: uploadTtlSeconds,
      partSha256: [sha256Bytes(part)],
    });
    expectFifteenMinutes(presigned.parts[0]?.url ?? "");
    await storage.abortMultipart({
      object,
      uploadId: presigned.uploadId,
    });
    await expect(
      storage.completeMultipart({
        object,
        uploadId: presigned.uploadId,
        parts: [{ partNumber: 1, etag: '"missing"' }],
      }),
    ).rejects.toThrow();
  });
}

function expectFifteenMinutes(url: string): void {
  expect(new URL(url).searchParams.get("X-Amz-Expires")).toBe("900");
}

function checksumHeader(bytes: Uint8Array): {
  "x-amz-checksum-sha256": string;
} {
  return { "x-amz-checksum-sha256": sha256Base64(bytes) };
}

function sha256Bytes(bytes: Uint8Array): Uint8Array {
  return new Uint8Array(createHash("sha256").update(bytes).digest());
}

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function sha256Base64(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("base64");
}
