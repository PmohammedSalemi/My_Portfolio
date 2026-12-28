import fs from "fs";
import path from "path";

const roots = ["src/components", "src/app", "src/lib"];
const exts = new Set([".js", ".jsx"]);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (exts.has(path.extname(entry.name))) out.push(p);
  }
  return out;
}

const hexMap = {
  // navy family -> #0B1226
  "#060d1f": "#0B1226", "#060D1F": "#0B1226", "#0b1224": "#0B1226",
  "#030712": "#0B1226", "#09132b": "#0B1226", "#09132B": "#0B1226",
  "#0e1c3d": "#0B1226", "#0E1C3D": "#0B1226", "#152852": "#0B1226",
  "#0b1630": "#0B1226", "#0f172a": "#0B1226", "#0F172A": "#0B1226",
  "#111827": "#0B1226", "#1e293b": "#0B1226", "#1E293B": "#0B1226",
  "#0b1630": "#0B1226",
  // blues/cyans/brand colors -> gold
  "#1d4ed8": "#D9A94A", "#1D4ED8": "#D9A94A", "#2563eb": "#D9A94A",
  "#3b82f6": "#D9A94A", "#3B82F6": "#D9A94A", "#60a5fa": "#D9A94A",
  "#60A5FA": "#D9A94A", "#93c5fd": "#D9A94A", "#38bdf8": "#D9A94A",
  "#38BDF8": "#D9A94A", "#22d3ee": "#D9A94A", "#22D3EE": "#D9A94A",
  "#0a66c2": "#D9A94A", "#0A66C2": "#D9A94A", "#f5c451": "#D9A94A",
  "#F5C451": "#D9A94A", "#fde68a": "#D9A94A", "#FDE68A": "#D9A94A",
  "#d99b1e": "#D9A94A", "#D99B1E": "#D9A94A", "#c98a12": "#D9A94A",
  "#eab308": "#D9A94A", "#b45309": "#D9A94A", "#d97706": "#D9A94A",
  "#f59e0b": "#D9A94A", "#059669": "#D9A94A", "#25d366": "#D9A94A",
  "#25D366": "#D9A94A", "#16a34a": "#D9A94A", "#4ade80": "#D9A94A",
  "#ffbd2e": "#D9A94A", "#FFBD2E": "#D9A94A", "#27c93f": "#D9A94A",
  "#27C93F": "#D9A94A", "#ff5f56": "#8B95B0", "#FF5F56": "#8B95B0",
  "#fffc00": "#D9A94A", "#FFFC00": "#D9A94A", "#e1306c": "#D9A94A",
  "#E1306C": "#D9A94A", "#833ab4": "#D9A94A", "#833AB4": "#D9A94A",
  "#f77737": "#D9A94A", "#F77737": "#D9A94A", "#d9b700": "#D9A94A",
  "#78350f": "#8B95B0", "#fef3c7": "#D9A94A", "#fffbeb": "#D9A94A",
  "#dbeafe": "#D9A94A",
  // slates -> #8B95B0
  "#cbd5e1": "#8B95B0", "#e2e8f0": "#8B95B0", "#94a3b8": "#8B95B0",
  "#6b7280": "#8B95B0", "#9ca3af": "#8B95B0", "#374151": "#8B95B0",
  "#1f2937": "#0B1226", "#334155": "#8B95B0", "#475569": "#8B95B0",
  "#5c6a88": "#8B95B0", "#3b4761": "#8B95B0", "#8b95b0": "#8B95B0",
  "#8B95B0": "#8B95B0",
  // lights -> #E9EDF6
  "#f8fafc": "#E9EDF6", "#f5f7fc": "#E9EDF6", "#f1f5f2": "#E9EDF6",
  "#f1f5f9": "#E9EDF6", "#e9edf6": "#E9EDF6", "#E9EDF6": "#E9EDF6",
  "#0b1226": "#0B1226", "#0B1226": "#0B1226", "#d9a94a": "#D9A94A",
  "#D9A94A": "#D9A94A",
};

const rgbaMap = [
  ["rgba(245, 196, 81", "rgba(217, 169, 74"],
  ["rgba(245,196,81", "rgba(217,169,74"],
  ["rgba(96, 165, 250", "rgba(139, 149, 176"],
  ["rgba(96,165,250", "rgba(139,149,176"],
  ["rgba(29, 78, 216", "rgba(11, 18, 38"],
  ["rgba(29,78,216", "rgba(11,18,38"],
  ["rgba(34, 211, 238", "rgba(217, 169, 74"],
  ["rgba(34,211,238", "rgba(217,169,74"],
  ["rgba(37, 99, 235", "rgba(11, 18, 38"],
  ["rgba(37,99,235", "rgba(11,18,38"],
  ["rgba(201, 138, 18", "rgba(217, 169, 74"],
  ["rgba(201,138,18", "rgba(217,169,74"],
  ["rgba(255, 95, 86", "rgba(139, 149, 176"],
  ["rgba(255,95,86", "rgba(139,149,176"],
  ["rgba(255, 189, 46", "rgba(139, 149, 176"],
  ["rgba(255,189,46", "rgba(139,149,176"],
  ["rgba(39, 201, 63", "rgba(139, 149, 176"],
  ["rgba(39,201,63", "rgba(139,149,176"],
  ["rgba(37, 211, 102", "rgba(217, 169, 74"],
  ["rgba(37,211,102", "rgba(217,169,74"],
  ["rgba(10, 102, 194", "rgba(217, 169, 74"],
  ["rgba(10,102,194", "rgba(217,169,74"],
  ["rgba(148, 163, 184", "rgba(139, 149, 176"],
  ["rgba(148,163,184", "rgba(139,149,176"],
  ["rgba(255, 252, 0", "rgba(217, 169, 74"],
  ["rgba(255,252,0", "rgba(217,169,74"],
  ["rgba(244,114,182", "rgba(217,169,74"],
  ["rgba(253,230,138", "rgba(217,169,74"],
  ["rgba(74,222,128", "rgba(217,169,74"],
  ["rgba(226, 232, 240", "rgba(139, 149, 176"],
  ["rgba(226,232,240", "rgba(139,149,176"],
];

for (const file of walk(roots[0]).concat(walk(roots[1]), walk(roots[2]))) {
  let src = fs.readFileSync(file, "utf8");
  const before = src;

  // broken compound tokens from old multi-shade palettes
  src = src.replace(/\baccent-(?:deep|bright|rich|soft|accent)\b/g, "accent");

  // hex + rgba remaps
  for (const [from, to] of Object.entries(hexMap)) {
    src = src.split(from).join(to);
  }
  for (const [from, to] of rgbaMap) {
    src = src.split(from).join(to);
  }

  // leftover single-color gradient class stacks -> solid accent
  for (let i = 0; i < 4; i++) {
    src = src.replace(
      /bg-gradient-to-(?:r|l|t|b|tl|tr|bl|br)\s+((?:(?:from|via|to)-[\w/.-]+\s+)+)/g,
      (m, stops) => {
        const parts = stops.trim().split(/\s+/).map((s) => s.replace(/^(?:from|via|to)-/, ""));
        const uniq = [...new Set(parts)];
        return uniq.length === 1 ? `${uniq[0]} ` : m;
      }
    );
  }

  if (src !== before) {
    fs.writeFileSync(file, src);
    console.log("updated", file);
  }
}
