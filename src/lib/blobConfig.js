/**
 * Shared Vercel Blob configuration helpers supporting BOTH:
 * - Modern OIDC auth on Vercel (BLOB_STORE_ID + runtime VERCEL_OIDC_TOKEN)
 * - Explicit token auth (BLOB_READ_WRITE_TOKEN, e.g. for local dev)
 */

export function getBlobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  return token || "";
}

export function isBlobConfigured() {
  const hasToken = Boolean(getBlobToken());
  const hasStoreId = Boolean(process.env.BLOB_STORE_ID?.trim());
  return hasToken || hasStoreId;
}

export function isVercelEnvironment() {
  return process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
}

/**
 * Returns auth options object for @vercel/blob calls.
 * When only BLOB_STORE_ID is present (OIDC), returns {} so @vercel/blob
 * automatically resolves VERCEL_OIDC_TOKEN at runtime.
 */
export function buildBlobAuthOptions() {
  const token = getBlobToken();
  return token ? { token } : {};
}
