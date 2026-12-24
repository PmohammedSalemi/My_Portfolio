import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import { PUBLIC_DIR, UPLOADS_DIR, readPortfolioData, writePortfolioData } from "@/lib/dataStore";

const ALLOWED_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request) {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const target = String(formData.get("target") || "upload");

    if (!file || typeof file === "string") {
      return NextResponse.json({ ok: false, error: "NO_FILE" }, { status: 400 });
    }

    const ext = ALLOWED_TYPES.get(file.type);
    if (!ext) {
      return NextResponse.json({ ok: false, error: "INVALID_TYPE" }, { status: 400 });
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ ok: false, error: "FILE_TOO_LARGE" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (target === "profile") {
      // Save directly to public/profile.jpg so manual replacement & admin upload share one file
      const profilePath = path.join(PUBLIC_DIR, "profile.jpg");
      await fs.writeFile(profilePath, buffer);

      const version = Date.now();
      const publicUrl = `/api/media/profile.jpg?v=${version}`;

      // Update data.json automatically so live site reflects new photo immediately
      const current = await readPortfolioData();
      current.siteConfig = {
        ...current.siteConfig,
        profileImage: publicUrl,
      };
      await writePortfolioData(current);

      return NextResponse.json({ ok: true, url: publicUrl, file: "public/profile.jpg" });
    }

    // Project / general image upload
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const destPath = path.join(UPLOADS_DIR, safeName);
    await fs.writeFile(destPath, buffer);

    return NextResponse.json({
      ok: true,
      url: `/api/media/uploads/${safeName}`,
      file: `public/uploads/${safeName}`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "UPLOAD_FAILED" },
      { status: 500 }
    );
  }
}
