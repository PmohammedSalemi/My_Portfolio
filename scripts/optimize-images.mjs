import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "uploads");
const DATA_PATH = path.join(ROOT, "src", "data", "data.json");
const BACKUP_DIR = path.join(ROOT, ".image-backup");

const LARGE_MAX = 1600;
const THUMB_MAX = 800;
const QUALITY = 78;

async function copyIfMissing(src, dest) {
  await fs.mkdir(path.dirname(dest), { recursive: true });
  try {
    await fs.access(dest);
  } catch {
    await fs.copyFile(src, dest);
  }
}

async function main() {
  const dataRaw = await fs.readFile(DATA_PATH, "utf8");
  const data = JSON.parse(dataRaw);

  // 1. Safe backup of data.json and public/profile.jpg
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  await copyIfMissing(DATA_PATH, path.join(BACKUP_DIR, "data.json.bak"));

  let totalBefore = 0;
  let totalAfter = 0;
  const stats = [];

  // 2. Optimize public/profile.jpg in place (max 800px) with backup
  const profilePath = path.join(PUBLIC_DIR, "profile.jpg");
  try {
    const buf = await fs.readFile(profilePath);
    await copyIfMissing(profilePath, path.join(BACKUP_DIR, "profile.jpg"));
    const before = buf.length;
    const out = await sharp(buf)
      .rotate()
      .resize({ width: THUMB_MAX, height: THUMB_MAX, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toBuffer();
    if (out.length < before) {
      await fs.writeFile(profilePath, out);
      totalBefore += before;
      totalAfter += out.length;
      stats.push({ file: "public/profile.jpg", beforeKB: +(before / 1024).toFixed(1), afterKB: +(out.length / 1024).toFixed(1) });
    } else {
      totalBefore += before;
      totalAfter += before;
    }
  } catch (err) {
    console.warn("Skipping profile.jpg:", err.message);
  }

  // 3. Collect referenced upload filenames from data.json
  const referenced = new Set();
  JSON.stringify(data, (_, v) => {
    if (typeof v === "string" && v.startsWith("/api/media/uploads/")) {
      referenced.add(v.split("?")[0].replace("/api/media/uploads/", ""));
    }
    return v;
  });

  // 4. Optimize each referenced upload (backup original -> overwrite in-place at <=1600px optimized format)
  const replacements = new Map(); // oldUrl -> newUrl
  for (const filename of referenced) {
    const srcPath = path.join(UPLOADS_DIR, filename);
    let buf;
    try {
      buf = await fs.readFile(srcPath);
    } catch {
      continue;
    }

    await copyIfMissing(srcPath, path.join(BACKUP_DIR, "uploads", filename));
    const before = buf.length;
    const meta = await sharp(buf).metadata();
    const isToolIcon = data.masteredTools?.some((t) => (t.imageUrl || "").includes(filename));
    const maxDim = isToolIcon ? 256 : LARGE_MAX;

    // Produce optimized WebP (or keep original if WebP is not smaller)
    const webpBuf = await sharp(buf)
      .rotate()
      .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toBuffer();

    const parsed = path.parse(filename);
    const newFilename = `${parsed.name}.webp`;
    const newPath = path.join(UPLOADS_DIR, newFilename);

    if (webpBuf.length < before * 0.92 || parsed.ext.toLowerCase() !== ".webp") {
      if (webpBuf.length < before) {
        await fs.writeFile(newPath, webpBuf);
        if (newPath !== srcPath) {
          // Keep original safely in .image-backup/uploads/ and point data.json to new .webp
          replacements.set(`/api/media/uploads/${filename}`, `/api/media/uploads/${newFilename}`);
        }
        totalBefore += before;
        totalAfter += webpBuf.length;
        stats.push({
          file: `uploads/${filename} -> ${newFilename}`,
          dims: `${meta.width || "?"}x${meta.height || "?"}`,
          beforeKB: +(before / 1024).toFixed(1),
          afterKB: +(webpBuf.length / 1024).toFixed(1),
          savedPct: `${Math.round(((before - webpBuf.length) / before) * 100)}%`,
        });
        continue;
      }
    }

    totalBefore += before;
    totalAfter += before;
  }

  // 5. Also optimize any large unreferenced PNGs safely? Leave untouched unless referenced (backup-safe).
  // 6. Update data.json references cleanly
  if (replacements.size > 0) {
    let nextRaw = dataRaw;
    for (const [oldUrl, newUrl] of replacements.entries()) {
      nextRaw = nextRaw.split(oldUrl).join(newUrl);
    }
    // Verify valid JSON before saving
    JSON.parse(nextRaw);
    await fs.writeFile(DATA_PATH, nextRaw, "utf8");
  }

  stats.sort((a, b) => b.beforeKB - a.beforeKB);
  console.log("Backup saved to:", BACKUP_DIR);
  console.log(`Updated ${replacements.size} image references in data.json`);
  console.log(`Total referenced images before: ${(totalBefore / 1024).toFixed(1)} KB -> after: ${(totalAfter / 1024).toFixed(1)} KB (saved ${totalBefore > 0 ? Math.round(((totalBefore - totalAfter) / totalBefore) * 100) : 0}%)`);
  console.table(stats.slice(0, 15));
}

main().catch((err) => {
  console.error("Image optimization failed:", err);
  process.exit(1);
});
