import fs from "fs";

const files = [
  "src/components/sections/ProjectsSection.jsx",
  "src/components/sections/HeroSection.jsx",
  "src/components/sections/SkillsSection.jsx",
  "src/components/sections/AmbitionsSection.jsx",
  "src/components/ui/SocialIconButton.jsx",
  "src/components/export/ExportTemplates.jsx",
  "src/lib/atsExport.js",
  "src/lib/clientExport.js",
  "src/app/globals.css",
];

const pairs = [
  // ProjectsSection filter chip: restore bg- + solid accent
  [
    '"border-accent accent text-ink shadow-glow-accent dark:from-accent dark:to-accent dark:text-onaccent dark:shadow-glow-accent"',
    '"border-accent bg-accent text-onaccent shadow-glow-accent"',
  ],
  // Hero aura + portrait ring stray tokens
  ["accent/30 blur-2xl", "bg-accent/30 blur-2xl"],
  ["shadow-[0_0_55px_rgba(217,169,74,0.42)] accent/40 md:animate-float", "shadow-[0_0_55px_rgba(217,169,74,0.42)] md:animate-float"],
  // Skill bars: solid gold fill
  [
    '${isRtl ? "bg-gradient-to-l" : "bg-gradient-to-r"} ${barGradient}',
    "bg-accent",
  ],
  // Ambitions top bar: solid gold
  ["bg-gradient-to-r ${style.bar}", "bg-accent"],
  // Social icon: flat gold active bg, black/navy shadows only, on-accent ink
  [
    'bgActive: "linear-gradient(135deg,#D9A94A,#D9A94A,#D9A94A)",',
    'bgActive: "#D9A94A",',
  ],
  [
    'glow: "0 0 24px rgba(15, 23, 42, 0.9), 0 0 14px rgba(139, 149, 176, 0.45)",',
    'glow: "0 0 24px rgba(0, 0, 0, 0.9), 0 0 14px rgba(139, 149, 176, 0.45)",',
  ],
  [
    'color: hovered || flashed ? "#ffffff" : undefined,',
    'color: hovered || flashed ? (meta.bgActive === "#D9A94A" ? "#0B1226" : "#E9EDF6") : undefined,',
  ],
  // Export header banner: solid navy (was navy->gold gradient)
  [
    'background: "linear-gradient(135deg, #0B1226 0%, #0B1226 65%, #D9A94A 100%)",',
    'background: "#0B1226",',
  ],
  [
    '"linear-gradient(270deg, #D9A94A 0%, #D9A94A 100%)"',
    '"#D9A94A"',
  ],
  [
    '"linear-gradient(90deg, #D9A94A 0%, #D9A94A 100%)"',
    '"#D9A94A"',
  ],
  // Export doc pages + text: palette only
  ['color: "#ffffff"', 'color: "#E9EDF6"'],
  ['backgroundColor: "#ffffff"', 'backgroundColor: "#E9EDF6"'],
  ["background: #ffffff;", "background: #E9EDF6;"],
  ["wrapper.style.backgroundColor = \"#ffffff\";", "wrapper.style.backgroundColor = \"#E9EDF6\";"],
  ["ctx.fillStyle = \"#ffffff\";", "ctx.fillStyle = \"#E9EDF6\";"],
  ["color: #111827;", "color: #0B1226;"],
  // Light surfaces: white -> page (palette off-white in light mode)
  ["hover:bg-white/5", "hover:bg-soft/10"],
  ["hover:bg-white/10", "hover:bg-soft/10"],
  ["bg-white/", "bg-page/"],
  ["bg-white ", "bg-page "],
  // Headings: never slate in light mode
  ["text-soft dark:text-ink", "text-body dark:text-ink"],
];

const all = [...files, "src/components/admin/AdminClient.jsx", "src/components/layout/Footer.jsx", "src/components/layout/Navbar.jsx", "src/components/sections/CertificatesSection.jsx", "src/components/sections/ContactSection.jsx"];

for (const file of [...new Set(all)]) {
  let src = fs.readFileSync(file, "utf8");
  const before = src;
  for (const [from, to] of pairs) src = src.split(from).join(to);
  if (src !== before) {
    fs.writeFileSync(file, src);
    console.log("updated", file);
  }
}
