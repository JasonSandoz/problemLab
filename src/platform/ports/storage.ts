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

export interface CompletedPart {
  partNumber: number;
  etag: string;
}

export interface StoragePort {
  /** Signs `x-amz-checksum-sha256` with the client's declared SHA-256. */
  presignPut(input: {
    object: StorageObject;
    expiresInSeconds: number;
    sha256: Uint8Array;
  }): Promise<PresignedRequest>;

  /** One presigned part URL per declared SHA-256, in part-number order. */
  presignMultipart(input: {
    object: StorageObject;
    expiresInSeconds: number;
    partSha256: readonly Uint8Array[];
  }): Promise<{ uploadId: string; parts: PresignedRequest[] }>;

  /** Finalize a multipart upload after the client calls complete (ARCHITECTURE §6.5). */
  completeMultipart(input: {
    object: StorageObject;
    uploadId: string;
    parts: readonly CompletedPart[];
  }): Promise<void>;

  abortMultipart(input: {
    object: StorageObject;
    uploadId: string;
  }): Promise<void>;

  /** Size and SHA-256 used when a client calls complete (ARCHITECTURE §6.5). */
  stat(object: StorageObject): Promise<StoredObjectStat>;

  /** Copy `raw/` to `clean/` or `quarantine/` (ARCHITECTURE §6.5, §9). */
  copy(input: { from: StorageObject; to: StorageObject }): Promise<void>;

  /**
   * `disposition` defaults to `attachment` and is sent as
   * `ResponseContentDisposition` (ARCHITECTURE §6.5).
   */
  presignGet(input: {
    object: StorageObject;
    expiresInSeconds: number;
    disposition?: string;
  }): Promise<PresignedRequest>;
}
