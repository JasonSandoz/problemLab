import { createHash, createHmac } from "node:crypto";

const endpoint = process.env.S3_ENDPOINT ?? "http://127.0.0.1:9000";
const accessKey = process.env.S3_ACCESS_KEY_ID ?? "problemlab";
const secretKey = process.env.S3_SECRET_ACCESS_KEY ?? "problemlab-secret";
const region = process.env.S3_REGION ?? "us-east-1";
const buckets = [
  process.env.S3_BUCKET_ARTIFACTS ?? "problemlab-artifacts",
  process.env.S3_BUCKET_EXPORTS ?? "problemlab-exports",
];

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key, value) {
  return createHmac("sha256", key).update(value).digest();
}

async function putBucket(name) {
  const url = new URL(`/${name}`, endpoint);
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256("");
  const canonicalHeaders = `host:${url.host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    "PUT",
    url.pathname,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");
  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256(canonicalRequest),
  ].join("\n");
  const signingKey = hmac(
    hmac(hmac(hmac(`AWS4${secretKey}`, dateStamp), region), "s3"),
    "aws4_request",
  );
  const signature = createHmac("sha256", signingKey)
    .update(stringToSign)
    .digest("hex");
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    },
  });
  if (response.status !== 200 && response.status !== 409) {
    throw new Error(`create ${name} failed with status ${response.status}`);
  }
  console.log(`${name} ${response.status}`);
}

for (const bucket of buckets) {
  await putBucket(bucket);
}
