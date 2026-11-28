import { createHash } from "node:crypto";
import {
  CopyObjectCommand,
  CreateMultipartUploadCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import "server-only";
import type { Env } from "../../config/env-schema";
import type {
  PresignedRequest,
  StorageObject,
  StoragePort,
} from "../../ports/storage";

export type MinioStorageConfig = Pick<
  Env,
  "S3_ENDPOINT" | "S3_REGION" | "S3_ACCESS_KEY_ID" | "S3_SECRET_ACCESS_KEY"
>;

/**
 * MinIO implementation of StoragePort (ARCHITECTURE §6.5).
 * `S3_ENDPOINT` selects this adapter. CloudFront signing is IMP-006.d.
 * `stat` hashes the stored bytes. The port has no checksum input, so the
 * object does not carry an S3 checksum header.
 */
export function createMinioStorage(env: MinioStorageConfig): StoragePort {
  if (env.S3_ENDPOINT === undefined) {
    throw new Error("S3_ENDPOINT is required for the MinIO adapter");
  }
  const endpoint = env.S3_ENDPOINT;
  const client = new S3Client({
    region: env.S3_REGION,
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  });

  function signed(seconds: number, url: string): PresignedRequest {
    return {
      url,
      expiresAt: new Date(Date.now() + seconds * 1000),
    };
  }

  return {
    async presignPut({ object, expiresInSeconds }) {
      const url = await getSignedUrl(
        client,
        new PutObjectCommand({ Bucket: object.bucket, Key: object.key }),
        { expiresIn: expiresInSeconds },
      );
      return signed(expiresInSeconds, url);
    },

    async presignMultipart({ object, partCount, expiresInSeconds }) {
      if (!Number.isInteger(partCount) || partCount < 1) {
        throw new Error("partCount must be a positive integer");
      }
      const created = await client.send(
        new CreateMultipartUploadCommand({
          Bucket: object.bucket,
          Key: object.key,
        }),
      );
      const uploadId = created.UploadId;
      if (uploadId === undefined) {
        throw new Error("multipart upload did not return an id");
      }
      const parts: PresignedRequest[] = [];
      for (let partNumber = 1; partNumber <= partCount; partNumber += 1) {
        const url = await getSignedUrl(
          client,
          new UploadPartCommand({
            Bucket: object.bucket,
            Key: object.key,
            UploadId: uploadId,
            PartNumber: partNumber,
          }),
          { expiresIn: expiresInSeconds },
        );
        parts.push(signed(expiresInSeconds, url));
      }
      return { uploadId, parts };
    },

    async stat(object) {
      const response = await client.send(
        new GetObjectCommand({ Bucket: object.bucket, Key: object.key }),
      );
      if (response.Body === undefined) {
        throw new Error("stored object has no body");
      }
      const bytes = await response.Body.transformToByteArray();
      const sha256 = createHash("sha256").update(bytes).digest();
      return { size: bytes.length, sha256: new Uint8Array(sha256) };
    },

    async copy({ from, to }) {
      await client.send(
        new CopyObjectCommand({
          Bucket: to.bucket,
          Key: to.key,
          CopySource: copySource(from),
        }),
      );
    },

    async presignGet({ object, expiresInSeconds }) {
      const url = await getSignedUrl(
        client,
        new GetObjectCommand({ Bucket: object.bucket, Key: object.key }),
        { expiresIn: expiresInSeconds },
      );
      return signed(expiresInSeconds, url);
    },
  };
}

function copySource(object: StorageObject): string {
  const key = object.key.split("/").map(encodeURIComponent).join("/");
  return `${object.bucket}/${key}`;
}
