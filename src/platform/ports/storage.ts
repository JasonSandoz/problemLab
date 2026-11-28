/**
 * Object storage (ARCHITECTURE §6.5, ADR-106).
 * Callers enforce the 100 MB single-part and 500 MB multipart limits.
 * Upload URLs expire in 15 minutes; that expiry is passed in.
 */

export interface StorageObject {
  bucket: string;
  key: string;
}

export interface PresignedRequest {
  url: string;
  expiresAt: Date;
}

export interface StoredObjectStat {
  size: number;
  sha256: Uint8Array;
}

export interface StoragePort {
  presignPut(input: {
    object: StorageObject;
    expiresInSeconds: number;
  }): Promise<PresignedRequest>;

  presignMultipart(input: {
    object: StorageObject;
    partCount: number;
    expiresInSeconds: number;
  }): Promise<{ uploadId: string; parts: PresignedRequest[] }>;

  /** Size and SHA-256 used when a client calls complete (ARCHITECTURE §6.5). */
  stat(object: StorageObject): Promise<StoredObjectStat>;

  /** Copy `raw/` to `clean/` or `quarantine/` (ARCHITECTURE §6.5, §9). */
  copy(input: { from: StorageObject; to: StorageObject }): Promise<void>;

  presignGet(input: {
    object: StorageObject;
    expiresInSeconds: number;
  }): Promise<PresignedRequest>;
}
