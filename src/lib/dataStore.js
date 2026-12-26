import fs from "fs/promises";
import path from "path";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import {
  BlobNotFoundError,
  BlobPreconditionFailedError,
  get,
  head,
  put,
} from "@vercel/blob";
import { normalizePortfolioData } from "./portfolioDefaults";
import {
  buildBlobAuthOptions,
  isBlobConfigured,
  isVercelEnvironment,
} from "./blobConfig";

export const DATA_JSON_PATH = path.join(process.cwd(), "src", "data", "data.json");
export const PUBLIC_DIR = path.join(process.cwd(), "public");
export const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
export const DATA_BLOB_PATHNAME = "portfolio/portfolio-data.json";
export const PORTFOLIO_CACHE_TAG = "portfolio-data";

const MAX_CONFLICT_RETRIES = 5;

const REQUIRED_KEYS = [
  "siteConfig",
  "personalInfo",
  "skillCategories",
  "masteredTools",
  "experiences",
  "projects",
  "certificates",
  "ambitions",
  "services",
  "testimonials",
  "blogPosts",
];

// In-process async mutex queue for serializing concurrent local file writes
let localWriteChain = Promise.resolve();

function createStoreError(code, message, status = 500, cause = null) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  if (cause) err.cause = cause;
  return err;
}

function containsBase64Image(value) {
  if (!value) return false;
  if (typeof value === "string") {
    return value.trimStart().startsWith("data:image/");
  }
  if (Array.isArray(value)) {
    return value.some(containsBase64Image);
  }
  if (typeof value === "object") {
    return Object.values(value).some(containsBase64Image);
  }
  return false;
}

function validatePortfolioPayload(nextData) {
  if (!nextData || typeof nextData !== "object" || Array.isArray(nextData)) {
    throw createStoreError(
      "INVALID_PAYLOAD",
      "صيغة بيانات الموقع غير صالحة.",
      400
    );
  }
  for (const key of REQUIRED_KEYS) {
    if (!(key in nextData)) {
      throw createStoreError(
        "MISSING_SECTION",
        `بيانات القسم المطلوب (${key}) مفقودة.`,
        400
      );
    }
  }
  if (containsBase64Image(nextData)) {
    throw createStoreError(
      "BASE64_NOT_ALLOWED",
      "يُمنع حفظ الصور بصيغة Base64 داخل بيانات الموقع. يرجى رفع الصورة عبر نظام الرفع.",
      400
    );
  }
}

async function readLocalSeedRaw() {
  return fs.readFile(DATA_JSON_PATH, "utf8");
}

function isPreconditionError(err) {
  if (!err) return false;
  if (err instanceof BlobPreconditionFailedError) return true;
  if (err?.name === "BlobPreconditionFailedError") return true;
  if (err?.status === 412) return true;
  const msg = String(err?.message || "").toLowerCase();
  return msg.includes("precondition") || msg.includes("already exists") || msg.includes("etag");
}

function isNotFoundError(err) {
  if (!err) return false;
  if (err instanceof BlobNotFoundError) return true;
  if (err?.name === "BlobNotFoundError") return true;
  if (err?.status === 404) return true;
  const msg = String(err?.message || "").toLowerCase();
  return msg.includes("not found") || msg.includes("does not exist");
}

function safeRevalidatePortfolioPaths() {
  try {
    revalidateTag(PORTFOLIO_CACHE_TAG);
    revalidatePath("/");
    revalidatePath("/admin");
  } catch {
    // Ignore when called outside a Next.js request context (e.g. standalone scripts)
  }
}

async function readTextFromStream(stream) {
  const reader = new Response(stream);
  return reader.text();
}

async function readFromBlobWithMeta() {
  const auth = buildBlobAuthOptions();

  // 1. Query Blob metadata API directly (never CDN-cached) to get the latest URL and ETag
  let meta;
  try {
    meta = await head(DATA_BLOB_PATHNAME, auth);
  } catch (err) {
    if (isNotFoundError(err)) {
      return null;
    }
    throw err;
  }

  if (!meta?.url) {
    return null;
  }

  // 2. Fetch the exact latest revision bypassing both CDN edge cache (unique ?v=etag)
  //    and Next.js fetch cache (cache: "no-store").
  const separator = meta.url.includes("?") ? "&" : "?";
  const cacheBustToken = meta.etag ? encodeURIComponent(meta.etag) : String(Date.now());
  const fetchUrl = `${meta.url}${separator}v=${cacheBustToken}`;

  const response = await fetch(fetchUrl, {
    method: "GET",
    cache: "no-store",
    headers: {
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
    },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    // Fallback to SDK get() in case direct public fetch was blocked/transient
    const fallback = await get(DATA_BLOB_PATHNAME, {
      access: "public",
      useCache: false,
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
      ...auth,
    });
    if (!fallback) return null;
    const rawText = await readTextFromStream(fallback.stream);
    return {
      data: normalizePortfolioData(JSON.parse(rawText)),
      etag: fallback.blob?.etag || meta.etag || "",
      url: fallback.blob?.url || meta.url,
      provider: "vercel-blob",
    };
  }

  const rawText = await response.text();
  const parsed = JSON.parse(rawText);
  return {
    data: normalizePortfolioData(parsed),
    etag: meta.etag || response.headers.get("etag") || "",
    url: meta.url,
    provider: "vercel-blob",
  };
}

async function seedBlobFromLocalJson() {
  const seedRaw = await readLocalSeedRaw();
  const normalized = normalizePortfolioData(JSON.parse(seedRaw));
  validatePortfolioPayload(normalized);
  const serialized = JSON.stringify(normalized, null, 2) + "\n";
  const auth = buildBlobAuthOptions();

  try {
    const blob = await put(DATA_BLOB_PATHNAME, serialized, {
      access: "public",
      contentType: "application/json; charset=utf-8",
      addRandomSuffix: false,
      allowOverwrite: false, // Never overwrite if another concurrent request seeded first
      cacheControlMaxAge: 0,
      ...auth,
    });

    console.info("[dataStore] Auto-seeded portfolio-data.json into Vercel Blob:", {
      pathname: blob.pathname,
      url: blob.url,
    });

    return {
      data: normalized,
      etag: blob.etag || "",
      url: blob.url || "",
      provider: "vercel-blob",
    };
  } catch (err) {
    // Another request likely seeded the blob first — re-read cleanly
    if (isPreconditionError(err)) {
      const existing = await readFromBlobWithMeta();
      if (existing) return existing;
    }
    throw err;
  }
}

/**
 * Reads portfolio data together with its storage metadata (ETag / provider).
 * - Uses Vercel Blob when BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN is configured.
 * - Auto-seeds Blob from src/data/data.json on very first read.
 * - Falls back to local src/data/data.json strictly during local development.
 */
export async function readPortfolioDataWithMeta() {
  if (isBlobConfigured()) {
    try {
      const existing = await readFromBlobWithMeta();
      if (existing) return existing;
      return await seedBlobFromLocalJson();
    } catch (err) {
      console.error("[dataStore] Failed to read portfolio data from Vercel Blob:", {
        pathname: DATA_BLOB_PATHNAME,
        name: err?.name,
        code: err?.code,
        status: err?.status,
        message: err?.message,
        stack: err?.stack,
      });
      throw createStoreError(
        "DATA_READ_FAILED",
        "تعذر قراءة بيانات الموقع من التخزين السحابي (Vercel Blob). يرجى المحاولة لاحقاً أو مراجعة سجلات الخادم.",
        500,
        err
      );
    }
  }

  if (isVercelEnvironment()) {
    throw createStoreError(
      "DATA_STORAGE_NOT_CONFIGURED",
      "التخزين السحابي (Vercel Blob) غير مُفعّل لبيانات الموقع. اربط Blob Store (BLOB_STORE_ID) أو أضف BLOB_READ_WRITE_TOKEN في إعدادات Vercel وأعد النشر.",
      503
    );
  }

  try {
    const raw = await readLocalSeedRaw();
    return {
      data: normalizePortfolioData(JSON.parse(raw)),
      etag: "",
      url: "",
      provider: "local",
    };
  } catch (err) {
    console.error("[dataStore] Failed to read local data.json:", {
      path: DATA_JSON_PATH,
      code: err?.code,
      message: err?.message,
    });
    throw createStoreError(
      "DATA_READ_FAILED",
      "تعذر قراءة ملف بيانات الموقع المحلي.",
      500,
      err
    );
  }
}

/**
 * Always reads the latest portfolio data without stale caching.
 * Use readPortfolioDataCached() for public ISR pages.
 */
export async function readPortfolioData() {
  const { data } = await readPortfolioDataWithMeta();
  return data;
}

/**
 * Cached reader for public pages (ISR every 5 min + instant invalidation
 * via revalidateTag("portfolio-data") / revalidatePath("/") on every admin write).
 */
export const readPortfolioDataCached = unstable_cache(
  async () => readPortfolioData(),
  ["portfolio-data-v1"],
  {
    revalidate: 300,
    tags: [PORTFOLIO_CACHE_TAG],
  }
);

async function writeLocalAtomic(serialized) {
  const uniqueSuffix = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const tmpPath = `${DATA_JSON_PATH}.${uniqueSuffix}.tmp`;
  await fs.writeFile(tmpPath, serialized, "utf8");
  await fs.rename(tmpPath, DATA_JSON_PATH);
}

function runLocalSerialized(task) {
  const next = localWriteChain.then(task, task);
  localWriteChain = next.catch(() => {});
  return next;
}

async function writeToBlob(nextData, { ifMatch } = {}) {
  validatePortfolioPayload(nextData);
  const serialized = JSON.stringify(nextData, null, 2) + "\n";
  const auth = buildBlobAuthOptions();

  const putOptions = {
    access: "public",
    contentType: "application/json; charset=utf-8",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
    ...auth,
  };
  if (ifMatch) {
    putOptions.ifMatch = ifMatch;
  }

  return put(DATA_BLOB_PATHNAME, serialized, putOptions);
}

/**
 * Concurrency-safe read-modify-write helper.
 * - On Vercel Blob: uses optimistic concurrency (ETag + ifMatch) and retries
 *   automatically by re-reading the latest state and re-applying `updater`
 *   if another admin request modified the file concurrently.
 * - Locally: serializes all concurrent writes via an in-process async mutex.
 *
 * `updater(currentData)` may mutate or return a new data object (or return `{ nextData, result }`).
 */
export async function updatePortfolioData(updater) {
  if (typeof updater !== "function") {
    throw createStoreError("INVALID_UPDATER", "دالة تحديث البيانات غير صالحة.", 500);
  }

  if (isBlobConfigured()) {
    for (let attempt = 1; attempt <= MAX_CONFLICT_RETRIES; attempt++) {
      let currentMeta;
      try {
        currentMeta = await readFromBlobWithMeta();
        if (!currentMeta) {
          currentMeta = await seedBlobFromLocalJson();
        }
      } catch (readErr) {
        console.error("[dataStore] Read error during updatePortfolioData:", {
          attempt,
          name: readErr?.name,
          code: readErr?.code,
          message: readErr?.message,
        });
        throw createStoreError(
          "DATA_READ_FAILED",
          "تعذر قراءة أحدث نسخة من بيانات الموقع قبل الحفظ. يرجى المحاولة مجدداً.",
          500,
          readErr
        );
      }

      const workingCopy = structuredClone(currentMeta.data);
      const outcome = await updater(workingCopy);
      // Allow updater to either return nextData directly or { nextData, meta }
      const nextData = outcome?.__withMeta ? outcome.nextData : (outcome ?? workingCopy);
      const extraMeta = outcome?.__withMeta ? outcome.meta : undefined;

      validatePortfolioPayload(nextData);

      try {
        const blob = await writeToBlob(nextData, {
          ifMatch: currentMeta.etag || undefined,
        });
        safeRevalidatePortfolioPaths();
        return {
          data: normalizePortfolioData(nextData),
          meta: extraMeta,
          etag: blob.etag || "",
          provider: "vercel-blob",
        };
      } catch (writeErr) {
        if (isPreconditionError(writeErr) && attempt < MAX_CONFLICT_RETRIES) {
          console.warn("[dataStore] Concurrent write detected (ETag mismatch), retrying:", {
            attempt,
            maxRetries: MAX_CONFLICT_RETRIES,
            pathname: DATA_BLOB_PATHNAME,
          });
          // Small jittered backoff before re-reading and re-applying updater
          await new Promise((r) => setTimeout(r, 40 + Math.floor(Math.random() * 100)));
          continue;
        }

        if (isPreconditionError(writeErr)) {
          console.error("[dataStore] Exceeded max conflict retries:", {
            attempts: attempt,
            pathname: DATA_BLOB_PATHNAME,
          });
          throw createStoreError(
            "DATA_WRITE_CONFLICT",
            "تم تعديل البيانات من جلسة أخرى في نفس اللحظة. يرجى تحديث الصفحة والمحاولة مرة أخرى.",
            409,
            writeErr
          );
        }

        console.error("[dataStore] Failed to write portfolio data to Vercel Blob:", {
          attempt,
          pathname: DATA_BLOB_PATHNAME,
          name: writeErr?.name,
          code: writeErr?.code,
          status: writeErr?.status,
          message: writeErr?.message,
          stack: writeErr?.stack,
        });
        throw createStoreError(
          "DATA_WRITE_FAILED",
          "تعذر حفظ بيانات الموقع في التخزين السحابي (Vercel Blob). يرجى المحاولة لاحقاً أو مراجعة سجلات الخادم.",
          500,
          writeErr
        );
      }
    }
  }

  if (isVercelEnvironment()) {
    throw createStoreError(
      "DATA_STORAGE_NOT_CONFIGURED",
      "التخزين السحابي (Vercel Blob) غير مُفعّل لبيانات الموقع. اربط Blob Store (BLOB_STORE_ID) أو أضف BLOB_READ_WRITE_TOKEN في إعدادات Vercel وأعد النشر.",
      503
    );
  }

  // Local development: serialize writes with in-process mutex + atomic temp rename
  return runLocalSerialized(async () => {
    try {
      const raw = await readLocalSeedRaw();
      const workingCopy = normalizePortfolioData(JSON.parse(raw));
      const outcome = await updater(workingCopy);
      const nextData = outcome?.__withMeta ? outcome.nextData : (outcome ?? workingCopy);
      const extraMeta = outcome?.__withMeta ? outcome.meta : undefined;

      validatePortfolioPayload(nextData);
      const serialized = JSON.stringify(nextData, null, 2) + "\n";
      await writeLocalAtomic(serialized);
      safeRevalidatePortfolioPaths();

      return {
        data: normalizePortfolioData(nextData),
        meta: extraMeta,
        etag: "",
        provider: "local",
      };
    } catch (err) {
      if (err?.status && err?.code) throw err;
      console.error("[dataStore] Failed to write local data.json:", {
        path: DATA_JSON_PATH,
        code: err?.code,
        message: err?.message,
      });
      throw createStoreError(
        "DATA_WRITE_FAILED",
        "تعذر حفظ التغييرات في ملف البيانات المحلي.",
        500,
        err
      );
    }
  });
}

/**
 * Full-document write helper (used by the Admin "Save Changes" button).
 * Uses Blob ETag conditional write when configured, or atomic local rename in dev.
 */
export async function writePortfolioData(nextData, options = {}) {
  validatePortfolioPayload(nextData);

  if (isBlobConfigured()) {
    try {
      let ifMatch = options.expectedEtag || undefined;
      if (!ifMatch && options.useLatestEtag !== false) {
        const current = await readFromBlobWithMeta();
        if (current?.etag) ifMatch = current.etag;
      }

      const blob = await writeToBlob(nextData, { ifMatch });
      safeRevalidatePortfolioPaths();
      return {
        ...normalizePortfolioData(nextData),
        __etag: blob.etag || "",
      };
    } catch (err) {
      if (isPreconditionError(err)) {
        throw createStoreError(
          "DATA_WRITE_CONFLICT",
          "توجد تعديلات أحدث محفوظة من نافذة أو جلسة أخرى. حدّث الصفحة قبل الحفظ لتجنب فقدان أي بيانات.",
          409,
          err
        );
      }
      console.error("[dataStore] Full write to Vercel Blob failed:", {
        pathname: DATA_BLOB_PATHNAME,
        name: err?.name,
        code: err?.code,
        status: err?.status,
        message: err?.message,
        stack: err?.stack,
      });
      throw createStoreError(
        "DATA_WRITE_FAILED",
        "تعذر حفظ بيانات الموقع في التخزين السحابي (Vercel Blob). يرجى المحاولة لاحقاً أو مراجعة سجلات الخادم.",
        500,
        err
      );
    }
  }

  if (isVercelEnvironment()) {
    throw createStoreError(
      "DATA_STORAGE_NOT_CONFIGURED",
      "التخزين السحابي (Vercel Blob) غير مُفعّل لبيانات الموقع. اربط Blob Store (BLOB_STORE_ID) أو أضف BLOB_READ_WRITE_TOKEN في إعدادات Vercel وأعد النشر.",
      503
    );
  }

  return runLocalSerialized(async () => {
    try {
      const serialized = JSON.stringify(nextData, null, 2) + "\n";
      await writeLocalAtomic(serialized);
      safeRevalidatePortfolioPaths();
      return normalizePortfolioData(nextData);
    } catch (err) {
      console.error("[dataStore] Full write to local data.json failed:", {
        path: DATA_JSON_PATH,
        code: err?.code,
        message: err?.message,
      });
      throw createStoreError(
        "DATA_WRITE_FAILED",
        "تعذر حفظ التغييرات في ملف البيانات المحلي.",
        500,
        err
      );
    }
  });
}

/**
 * Helper to translate dataStore errors into clean Arabic API JSON responses
 * without ever leaking raw EROFS / filesystem / stack details to clients.
 */
export function formatDataStoreError(err, fallbackAr = "حدث خطأ أثناء التعامل مع بيانات الموقع.") {
  const status = Number.isInteger(err?.status) ? err.status : 500;
  const code = err?.code || "DATA_ERROR";
  const message =
    err?.status && err?.message && !/EROFS|ENOENT|EACCES/i.test(err.message)
      ? err.message
      : fallbackAr;
  return { status, code, message };
}
