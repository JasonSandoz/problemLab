import { CreateBucketCommand, S3Client } from "@aws-sdk/client-s3";
import { beforeAll } from "vitest";
import { createMinioStorage } from "../../src/platform/adapters/minio/storage";
import type { StoragePort } from "../../src/platform/ports/storage";
import { registerStorageContract } from "../contract/ports/storage-contract";

const endpoint = required("S3_ENDPOINT");
const region = required("S3_REGION");
const accessKeyId = required("S3_ACCESS_KEY_ID");
const secretAccessKey = required("S3_SECRET_ACCESS_KEY");
const bucket = required("S3_BUCKET_ARTIFACTS");

let storage: StoragePort;

beforeAll(async () => {
  const client = new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });
  try {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name !== "BucketAlreadyOwnedByYou" && name !== "BucketAlreadyExists") {
      throw error;
    }
  }
  client.destroy();
  storage = createMinioStorage({
    S3_ENDPOINT: endpoint,
    S3_REGION: region,
    S3_ACCESS_KEY_ID: accessKeyId,
    S3_SECRET_ACCESS_KEY: secretAccessKey,
  });
});

registerStorageContract(() => storage, bucket);

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.length === 0) {
    throw new Error(`${name} is required`);
  }
  return value;
}
