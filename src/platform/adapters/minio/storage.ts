import { createHash } from "node:crypto";
import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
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

const CHECKSUM_HEADER = "x-amz-checksum-sha256";
const SIGNED_CHECKSUM = new Set([CHECKSUM_HEADER]);

export type MinioStorageConfig = Pick<
  Env,
  "S3_ENDPOINT" | "S3_REGION" | "S3_ACCESS_KEY_ID" | "S3_SECRET_ACCESS_KEY"
>;

/**
 * MinIO implementation of StoragePort (ARCHITECTURE §6.5).
 * `S3_ENDPOINT` selects this adapter. CloudFront signing is IMP-006.d.
 * Presigned uploads sign `x-amz-checksum-sha256`. `stat` still returns the
 * size and SHA-256 of the stored bytes.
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
    async presignPut({ object, expiresInSeconds, sha256 }) {
      const url = await getSignedUrl(
        client,
        new PutObjectCommand({
          Bucket: object.bucket,
          Key: object.key,
          ChecksumSHA256: checksumBase64(sha256),
        }),
        {
          expiresIn: expiresInSeconds,
          unhoistableHeaders: SIGNED_CHECKSUM,
        },
      );
      return signed(expiresInSeconds, url);
    },

    async presignMultipart({ object, partSha256, expiresInSeconds }) {
      if (partSha256.length < 1) {
        throw new Error("multipart upload needs at least one part");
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
      for (let index = 0; index < partSha256.length; index += 1) {
        const sha256 = partSha256[index];
        if (sha256 === undefined) {
          throw new Error("multipart part checksum is missing");
        }
        const url = await getSignedUrl(
          client,
          new UploadPartCommand({
            Bucket: object.bucket,
            Key: object.key,
            UploadId: uploadId,
            PartNumber: index + 1,
            ChecksumSHA256: checksumBase64(sha256),
          }),
          {
            expiresIn: expiresInSeconds,
            unhoistableHeaders: SIGNED_CHECKSUM,
          },
        );
        parts.push(signed(expiresInSeconds, url));
      }
      return { uploadId, parts };
    },

    async completeMultipart({ object, uploadId, parts }) {
      await client.send(
        new CompleteMultipartUploadCommand({
          Bucket: object.bucket,
          Key: object.key,
          UploadId: uploadId,
          MultipartUpload: {
            Parts: parts.map((part) => ({
              PartNumber: part.partNumber,
              ETag: part.etag,
            })),
          },
        }),
      );
    },

    async abortMultipart({ object, uploadId }) {
      await client.send(
        new AbortMultipartUploadCommand({
          Bucket: object.bucket,
          Key: object.key,
          UploadId: uploadId,
        }),
      );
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

    async presignGet({ object, expiresInSeconds, disposition = "attachment" }) {
      const url = await getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: object.bucket,
          Key: object.key,
          ResponseContentDisposition: disposition,
        }),
        { expiresIn: expiresInSeconds },
      );
      return signed(expiresInSeconds, url);
    },
  };
}

function checksumBase64(sha256: Uint8Array): string {
  if (sha256.byteLength !== 32) {
    throw new Error("SHA-256 must be 32 bytes");
  }
  return Buffer.from(sha256).toString("base64");
}

function copySource(object: StorageObject): string {
  const key = object.key.split("/").map(encodeURIComponent).join("/");
  return `${object.bucket}/${key}`;
}
