import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put, del } from "@vercel/blob";
import { PUBLIC_DIR, UPLOADS_DIR } from "./dataStore";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_MIMES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

/**
 * Verifies the real file signature (magic bytes) so renamed non-image files
 * are rejected even if their extension or Content-Type claims to be an image.
 */
export function detectImageFormatFromBuffer(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: ".jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: "image/png", ext: ".png" };
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: ".webp" };
  }

  return null;
}

export function isAllowedExtensionAndMime(fileName = "", fileType = "") {
  const ext = path.extname(String(fileName || "")).toLowerCase();
  const mime = String(fileType || "").toLowerCase().trim();

  // Reject explicitly non-image MIME types (e.g., application/pdf, text/plain)
  if (mime && !ALLOWED_MIMES.has(mime)) {
    return false;
  }

  // If extension is present, ensure it is one of jpg/jpeg/png/webp
  if (ext && !ALLOWED_EXTENSIONS.has(ext)) {
    return false;
  }

  return true;
}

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
 * Stores an image buffer in Vercel Blob (via BLOB_READ_WRITE_TOKEN or OIDC via BLOB_STORE_ID)
 * or falls back to local public/uploads/ strictly during local development.
 */
export async function storeImageBuffer({ buffer, target = "upload", detected }) {
  const safeTarget = String(target || "upload")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "") || "upload";
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${detected.ext}`;

  if (isBlobConfigured()) {
    const pathname =
      safeTarget === "profile"
        ? `portfolio/profile-${fileName}`
        : `portfolio/${safeTarget}/${fileName}`;

    const putOptions = {
      access: "public",
      contentType: detected.mime,
      addRandomSuffix: false,
    };

    // Pass explicit token when provided (local dev / token auth); omit to let @vercel/blob use OIDC automatically
    const token = getBlobToken();
    if (token) {
      putOptions.token = token;
    }

    const blob = await put(pathname, buffer, putOptions);

    return {
      provider: "vercel-blob",
      url: blob.url,
      file: blob.pathname,
    };
  }

  // On Vercel without either BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN, local filesystem is read-only (EROFS)
  if (isVercelEnvironment()) {
    const err = new Error(
      "Neither BLOB_STORE_ID nor BLOB_READ_WRITE_TOKEN is configured in Vercel Environment Variables."
    );
    err.code = "STORAGE_NOT_CONFIGURED";
    throw err;
  }

  // Local development fallback (persistent local disk)
  if (safeTarget === "profile") {
    const profilePath = path.join(PUBLIC_DIR, "profile.jpg");
    await fs.writeFile(profilePath, buffer);
    const version = Date.now();
    return {
      provider: "local",
      url: `/api/media/profile.jpg?v=${version}`,
      file: "public/profile.jpg",
    };
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const destPath = path.join(UPLOADS_DIR, fileName);
  await fs.writeFile(destPath, buffer);
  return {
    provider: "local",
    url: `/api/media/uploads/${fileName}`,
    file: `public/uploads/${fileName}`,
  };
}

function isVercelBlobUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.hostname.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}

function isUrlReferencedInData(url, data, ignoreCertificateId = "") {
  if (!url || !data) return false;
  if (data.siteConfig?.profileImage === url) return true;

  for (const cert of Array.isArray(data.certificates) ? data.certificates : []) {
    if (ignoreCertificateId && cert?.id === ignoreCertificateId) continue;
    if (cert?.image === url) return true;
  }
  for (const proj of Array.isArray(data.projects) ? data.projects : []) {
    if (proj?.image === url) return true;
    if (Array.isArray(proj?.images) && proj.images.includes(url)) return true;
  }
  for (const tool of Array.isArray(data.masteredTools) ? data.masteredTools : []) {
    if (tool?.imageUrl === url) return true;
  }
  for (const item of Array.isArray(data.testimonials) ? data.testimonials : []) {
    if (item?.photo === url) return true;
  }
  return false;
}

/**
 * Safely deletes an unreferenced uploaded image from Vercel Blob or local disk.
 * Never throws so deleting/updating a record won't fail due to missing old assets.
 */
export async function deleteOrphanedImageIfUnused(url, dataAfterChange, ignoreCertificateId = "") {
  if (!url || typeof url !== "string") return { deleted: false, reason: "EMPTY" };
  if (isUrlReferencedInData(url, dataAfterChange, ignoreCertificateId)) {
    return { deleted: false, reason: "STILL_REFERENCED" };
  }

  try {
    if (isVercelBlobUrl(url)) {
      if (!isBlobConfigured()) {
        return { deleted: false, reason: "BLOB_NOT_CONFIGURED" };
      }
      const token = getBlobToken();
      if (token) {
        await del(url, { token });
      } else {
        await del(url);
      }
      return { deleted: true, provider: "vercel-blob" };
    }

    if (url.startsWith("/api/media/uploads/") && !isVercelEnvironment()) {
      const cleanName = path.basename(url.split("?")[0]);
      if (!cleanName || cleanName.includes("..")) {
        return { deleted: false, reason: "INVALID_PATH" };
      }
      const targetPath = path.join(UPLOADS_DIR, cleanName);
      await fs.unlink(targetPath);
      return { deleted: true, provider: "local" };
    }

    return { deleted: false, reason: "EXTERNAL_OR_MANAGED_ELSEWHERE" };
  } catch (err) {
    if (err?.code === "ENOENT") {
      return { deleted: false, reason: "NOT_FOUND" };
    }
    console.error("[imageStorage] Failed to delete orphaned image:", {
      url,
      code: err?.code,
      message: err?.message,
    });
    return { deleted: false, reason: err?.message || "DELETE_FAILED" };
  }
}
