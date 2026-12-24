import fs from "fs/promises";
import path from "path";
import { normalizePortfolioData } from "./portfolioDefaults";

export const DATA_JSON_PATH = path.join(process.cwd(), "src", "data", "data.json");
export const PUBLIC_DIR = path.join(process.cwd(), "public");
export const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

/**
 * Always reads the latest src/data/data.json from disk so admin updates
 * appear immediately on the live portfolio without rebuilding.
 */
export async function readPortfolioData() {
  const raw = await fs.readFile(DATA_JSON_PATH, "utf8");
  return normalizePortfolioData(JSON.parse(raw));
}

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

export async function writePortfolioData(nextData) {
  if (!nextData || typeof nextData !== "object" || Array.isArray(nextData)) {
    throw new Error("Invalid portfolio payload.");
  }
  for (const key of REQUIRED_KEYS) {
    if (!(key in nextData)) {
      throw new Error(`Missing required section key: ${key}`);
    }
  }

  const serialized = JSON.stringify(nextData, null, 2) + "\n";
  // Atomic write via temp file to prevent partial/corrupted JSON
  const tmpPath = `${DATA_JSON_PATH}.tmp`;
  await fs.writeFile(tmpPath, serialized, "utf8");
  await fs.rename(tmpPath, DATA_JSON_PATH);
  return nextData;
}
