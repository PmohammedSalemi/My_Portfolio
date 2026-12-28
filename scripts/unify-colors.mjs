import fs from "fs";
import path from "path";

const roots = ["src/components", "src/app"];
const exts = new Set([".js", ".jsx"]);

const families = {
  navy: "page",
  electric: "accent",
  blue: "accent",
  cyan: "accent",
  sky: "accent",
  indigo: "accent",
  violet: "accent",
  purple: "accent",
  fuchsia: "accent",
  pink: "accent",
  rose: "accent",
  red: "accent",
  orange: "accent",
  amber: "accent",
  yellow: "accent",
  lime: "accent",
  green: "accent",
  emerald: "accent",
  teal: "accent",
  gold: "accent",
  slate: "soft",
  gray: "soft",
  zinc: "soft",
};

const prefixes =
  "bg|text|border|from|via|to|ring|fill|stroke|shadow|decoration|divide|outline|accent|caret|placeholder";

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (exts.has(path.extname(entry.name))) out.push(p);
  }
  return out;
}

const files = roots.flatMap((r) => walk(r));

for (const file of files) {
  let src = fs.readFileSync(file, "utf8");
  const before = src;

  // colored glow shadows -> neutral
  src = src.replace(/\bshadow-(?:glow-blue|glow-gold)\b/g, "shadow-glow-accent");

  // gradient text -> solid accent
  src = src.replace(
    /bg-gradient-to-\w+\s+(?:from-[\w/.-]+\s+)?(?:via-[\w/.-]+\s+)?(?:to-[\w/.-]+\s+)?bg-clip-text\s+text-transparent/g,
    "text-accent"
  );

  // solid same-color gradients after mapping are removed later; first map families
  src = src.replace(
    new RegExp(`\\b(${prefixes})-(${Object.keys(families).join("|")})(?:-\\d{2,3})?(\\/[\\w.]+)?`, "g"),
    (match, prefix, family, alpha) => {
      const token = families[family];
      if (prefix === "text" && family === "navy") return `text-onaccent${alpha ?? ""}`;
      return `${prefix}-${token}${alpha ?? ""}`;
    }
  );

  // text-white -> theme-aware ink (white allowed only in overlays)
  src = src.replace(/\btext-white\b/g, "text-ink");
  src = src.replace(/\bborder-white\b/g, "border-soft");

  // drop single-color gradients: "bg-gradient-to-x from-accent ..." -> "bg-accent"
  for (let i = 0; i < 3; i++) {
    src = src.replace(
      /bg-gradient-to-\w+\s+((?:from|via|to)-[\w/.-]+\s+)+/g,
      (m, stops) => {
        const parts = stops.trim().split(/\s+/);
        const uniq = [...new Set(parts.map((s) => s.replace(/^(from|via|to)-/, "")))];
        if (uniq.length === 1) return uniq[0] + " ";
        return m;
      }
    );
  }

  if (src !== before) {
    fs.writeFileSync(file, src);
    console.log("updated", file);
  }
}
