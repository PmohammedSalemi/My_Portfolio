// One-shot palette swap to the new 4-color scheme.
// Site tokens + inline hex/rgba in sections, admin, export templates.
import { readFileSync, writeFileSync } from "node:fs";
import { globSync } from "node:fs";

const files = globSync("src/**/*.{js,jsx,css}");
let touched = 0;

const map = [
  // hex — old palette -> new palette
  [/#0[Bb]1226/g, "#0A1E5A"],
  [/#D9A94A/g, "#1E63FF"],
  [/#d9a94a/g, "#1E63FF"],
  [/#E9EDF6/g, "#F5F2EE"],
  [/#e9edf6/g, "#F5F2EE"],
  [/#8[Bb]95[Bb]0/g, "#5A6070"],
  [/#8b95b0/g, "#5A6070"],
  // rgba channels
  [/rgba\(\s*11,\s*18,\s*38/g, "rgba(10, 30, 90"],
  [/rgba\(\s*217,\s*169,\s*74/g, "rgba(30, 99, 255"],
  [/rgba\(\s*233,\s*237,\s*246/g, "rgba(245, 242, 238"],
  [/rgba\(\s*139,\s*149,\s*176/g, "rgba(90, 96, 112"],
  // compact rgba
  [/rgba\(\s*11,\s*18,\s*38,/g, "rgba(10, 30, 90,"],
  [/rgba\(\s*217,\s*169,\s*74,/g, "rgba(30, 99, 255,"],
];

for (const file of files) {
  const src = readFileSync(file, "utf8");
  let out = src;
  for (const [re, to] of map) out = out.replace(re, to);
  if (out !== src) {
    writeFileSync(file, out);
    touched++;
    console.log("updated:", file);
  }
}
console.log(`done, ${touched} file(s) changed`);
