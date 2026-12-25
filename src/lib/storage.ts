import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

export const OBJECT_STORAGE_KEY_PREFIX = "uploads/";
export const POSTGRES_FALLBACK_KEY_PREFIX = "neon/";

export interface ObjectStorageConfig {
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
}

export type StorageBackend = "neon_object_storage" | "neon_postgres";

export function getObjectStorageConfig(
  env: Record<string, string | undefined> = process.env
): ObjectStorageConfig | null {
  const endpoint = env.AWS_ENDPOINT_URL_S3?.trim();
  const region = env.AWS_REGION?.trim();
  const accessKeyId = env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.AWS_SECRET_ACCESS_KEY?.trim();
  const bucket = (
    env.NEON_STORAGE_BUCKET ||
    env.S3_BUCKET ||
    env.AWS_S3_BUCKET ||
    ""
  ).trim();

  if (!endpoint || !region || !accessKeyId || !secretAccessKey || !bucket) {
    return null;
  }

  return {
    endpoint,
    region,
    accessKeyId,
    secretAccessKey,
    bucket,
  };
}

export function isObjectStorageConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return getObjectStorageConfig(env) !== null;
}

export function getActiveStorageBackend(
  env: Record<string, string | undefined> = process.env
): StorageBackend {
  return isObjectStorageConfigured(env)
    ? "neon_object_storage"
    : "neon_postgres";
}

export function buildObjectStorageKey(
  userId: string,
  assetId: string,
  safeFileName: string
): string {
  return `${OBJECT_STORAGE_KEY_PREFIX}${userId}/${assetId}-${safeFileName}`;
}

export function buildPostgresFallbackKey(
  userId: string,
  assetId: string,
  safeFileName: string
): string {
  return `${POSTGRES_FALLBACK_KEY_PREFIX}${userId}/${assetId}-${safeFileName}`;
}

export function isObjectStorageKey(storageKey: string): boolean {
  return storageKey.startsWith(OBJECT_STORAGE_KEY_PREFIX);
}

let cachedClient: S3Client | null = null;
let cachedSignature = "";

function getS3Client(): { client: S3Client; bucket: string } {
  const config = getObjectStorageConfig();
  if (!config) {
    throw new Error(
      "Neon Object Storage belum dikonfigurasi. Isi AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, dan NEON_STORAGE_BUCKET."
    );
  }

  const signature = `${config.endpoint}|${config.region}|${config.accessKeyId}|${config.bucket}`;
  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      // Required for Neon Object Storage S3-compatible API
      forcePathStyle: true,
      requestChecksumCalculation: "WHEN_REQUIRED",
    });
    cachedSignature = signature;
  }

  return { client: cachedClient, bucket: config.bucket };
}

export async function putObjectToStorage(params: {
  key: string;
  body: Buffer | Uint8Array;
  contentType: string;
  cacheControl?: string;
}): Promise<void> {
  const { client, bucket } = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
      CacheControl:
        params.cacheControl ?? "public, max-age=31536000, immutable",
    })
  );
}

export async function getObjectFromStorage(key: string): Promise<{
  bytes: Uint8Array;
  contentType?: string;
  contentLength?: number;
} | null> {
  const { client, bucket } = getS3Client();
  try {
    const response = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    );
    if (!response.Body) return null;
    const bytes = await response.Body.transformToByteArray();
    return {
      bytes,
      contentType: response.ContentType,
      contentLength: response.ContentLength ?? bytes.byteLength,
    };
  } catch (error) {
    const name =
      typeof error === "object" && error && "name" in error
        ? String((error as { name?: unknown }).name)
        : "";
    const status =
      typeof error === "object" &&
      error &&
      "$metadata" in error &&
      typeof (error as { $metadata?: { httpStatusCode?: unknown } }).$metadata
        ?.httpStatusCode === "number"
        ? (error as { $metadata: { httpStatusCode: number } }).$metadata
            .httpStatusCode
        : 0;
    if (name === "NoSuchKey" || name === "NotFound" || status === 404) {
      return null;
    }
    throw error;
  }
}

export async function deleteObjectFromStorage(key: string): Promise<void> {
  const { client, bucket } = getS3Client();
  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    );
  } catch (error) {
    const name =
      typeof error === "object" && error && "name" in error
        ? String((error as { name?: unknown }).name)
        : "";
    if (name === "NoSuchKey" || name === "NotFound") {
      return;
    }
    throw error;
  }
}
