import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { PUBLIC_DIR } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

const MIME_MAP = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

/**
 * Safely serves runtime-updated images from public/profile.jpg and public/uploads/*
 * so updates appear instantly even under `next start` production mode.
 */
export async function GET(request, context) {
  const { path: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length === 0) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  // Only permit profile.jpg or uploads/<filename>
  const rel = segments.join("/");
  const isProfile = rel === "profile.jpg";
  const isUpload = segments.length === 2 && segments[0] === "uploads";
  if (!isProfile && !isUpload) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const filename = segments[segments.length - 1];
  if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const ext = path.extname(filename).toLowerCase();
  const mime = MIME_MAP[ext];
  if (!mime) {
    return NextResponse.json({ error: "UNSUPPORTED_TYPE" }, { status: 400 });
  }

  const fullPath = isProfile
    ? path.join(PUBLIC_DIR, "profile.jpg")
    : path.join(PUBLIC_DIR, "uploads", filename);

  const hasVersionParam = new URL(request.url).searchParams.has("v");
  const cacheHeader =
    isUpload || hasVersionParam
      ? "public, max-age=31536000, immutable"
      : "public, max-age=86400, stale-while-revalidate=604800";

  try {
    const fileBuf = await fs.readFile(fullPath);
    return new NextResponse(fileBuf, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Cache-Control": cacheHeader,
      },
    });
  } catch {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
}
