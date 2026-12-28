import fs from "fs/promises";
import path from "path";
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { getLocalizedText, getToolName } from "./toolIcons";
import { PUBLIC_DIR } from "./dataStore";

const FONT_AR = "Segoe UI";
const FONT_EN = "Segoe UI";
const NAVY = "060D1F";
const BLUE = "1D4ED8";
const GOLD = "B45309";
const GOLD_LIGHT = "FEF3C7";
const SLATE_BG = "F1F5F9";
const BORDER_GRAY = "CBD5E1";
const TEXT_DARK = "0F172A";
const TEXT_MUTED = "475569";

function createLabels(lang) {
  if (lang === "ar") {
    return {
      summary: "النبذة المهنية",
      portfolioSummary: "مقدمة ملف الأعمال",
      education: "المؤهل العلمي",
      highlights: "أبرز الإنجازات والملخص",
      skills: "المهارات التقنية والتجارية",
      tools: "الأدوات التي أتقنها",
      experience: "الخبرات المهنية وإنجازاتها",
      achievements: "أبرز الإنجازات:",
      projects: "أبرز المشاريع",
      technologies: "التقنيات:",
      projectHighlights: "أبرز المزايا:",
      links: "الروابط:",
      certificates: "الشهادات والدورات",
      testimonials: "آراء العملاء والشركاء",
      languages: "اللغات",
      contact: "بيانات التواصل",
      location: "الموقع",
      email: "البريد الإلكتروني",
      phone: "واتساب",
      portfolioTitle: "ملف الأعمال (البورتفوليو)",
      cvTitle: "السيرة الذاتية",
      liveLink: "معاينة",
      codeLink: "الكود",
      issuedBy: "الجهة المانحة:",
      rating: "التقييم:",
    };
  }
  return {
    summary: "Professional Summary",
    portfolioSummary: "Portfolio Introduction",
    education: "Education",
    highlights: "Key Highlights",
    skills: "Technical & Business Skills",
    tools: "Tools I Master",
    experience: "Experience & Achievements",
    achievements: "Key Achievements:",
    projects: "Selected Projects",
    technologies: "Technologies:",
    projectHighlights: "Highlights:",
    links: "Links:",
    certificates: "Certificates & Courses",
    testimonials: "Client & Partner Testimonials",
    languages: "Languages",
    contact: "Contact Information",
    location: "Location",
    email: "Email",
    phone: "WhatsApp",
    portfolioTitle: "Portfolio",
    cvTitle: "Curriculum Vitae",
    liveLink: "Live",
    codeLink: "Code",
    issuedBy: "Issued by:",
    rating: "Rating:",
  };
}

function getRunFont(isAr) {
  return isAr ? { ascii: FONT_EN, hAnsi: FONT_EN, cs: FONT_AR, eastAsia: FONT_AR } : FONT_EN;
}

function makeTextRun(text, opts = {}, isAr = false) {
  return new TextRun({
    text: String(text ?? ""),
    font: getRunFont(isAr),
    rightToLeft: isAr && !opts.forceLtr,
    ...opts,
  });
}

function makeParagraph(children, opts = {}, isAr = false) {
  const align = opts.alignment || (isAr ? AlignmentType.RIGHT : AlignmentType.LEFT);
  return new Paragraph({
    bidirectional: isAr,
    alignment: align,
    ...opts,
    children: Array.isArray(children) ? children : [children],
  });
}

function sectionHeading(title, isAr) {
  return makeParagraph(
    [
      makeTextRun(
        title,
        {
          bold: true,
          size: 26, // 13pt
          color: NAVY,
        },
        isAr
      ),
    ],
    {
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 260, after: 120 },
      border: {
        bottom: {
          color: GOLD,
          space: 4,
          style: BorderStyle.SINGLE,
          size: 12,
        },
      },
      keepNext: true,
    },
    isAr
  );
}

async function resolveImageBuffer(src) {
  if (!src || typeof src !== "string") return null;
  try {
    // Strip query string (e.g. /api/media/profile.jpg?v=123)
    const clean = src.split("?")[0];
    if (clean.startsWith("/api/media/profile.jpg") || clean === "/profile.jpg") {
      const buf = await fs.readFile(path.join(PUBLIC_DIR, "profile.jpg"));
      return { data: buf, type: "jpg" };
    }
    if (clean.startsWith("/api/media/uploads/")) {
      const filename = clean.replace("/api/media/uploads/", "");
      if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
        return null;
      }
      const ext = path.extname(filename).toLowerCase();
      if (![".png", ".jpg", ".jpeg"].includes(ext)) return null;
      const buf = await fs.readFile(path.join(PUBLIC_DIR, "uploads", filename));
      return { data: buf, type: ext === ".png" ? "png" : "jpg" };
    }
  } catch {
    return null;
  }
  return null;
}

function detectImageType(buf) {
  if (!buf || buf.length < 4) return "jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  return "jpg";
}

function buildHeaderTable({ name, title, subtitle, docBadge, photo, contactLines, isAr }) {
  const textChildren = [
    makeParagraph(
      [makeTextRun(docBadge, { bold: true, size: 18, color: GOLD }, isAr)],
      { spacing: { after: 60 } },
      isAr
    ),
    makeParagraph(
      [makeTextRun(name, { bold: true, size: 38, color: "FFFFFF" }, isAr)],
      { spacing: { after: 60 } },
      isAr
    ),
    makeParagraph(
      [makeTextRun(title, { bold: true, size: 22, color: "93C5FD" }, isAr)],
      { spacing: { after: 80 } },
      isAr
    ),
    subtitle
      ? makeParagraph(
          [makeTextRun(subtitle, { size: 19, color: "E2E8F0" }, isAr)],
          { spacing: { after: 80 } },
          isAr
        )
      : null,
    ...contactLines.map((line) =>
      makeParagraph(
        [
          makeTextRun(line.label ? `${line.label}: ` : "", { bold: true, size: 17, color: "FDE68A" }, isAr),
          makeTextRun(line.value, { size: 17, color: "F8FAFC", forceLtr: line.forceLtr }, isAr),
        ],
        { spacing: { after: 30 } },
        isAr
      )
    ),
  ].filter(Boolean);

  const cellBase = {
    shading: { fill: NAVY, type: ShadingType.CLEAR, color: "auto" },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.SINGLE, size: 24, color: "D99B1E" },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
    },
    margins: { top: 220, bottom: 220, left: 260, right: 260 },
    verticalAlign: "center",
  };

  if (photo?.data) {
    const imgType = detectImageType(photo.data);
    const imgCell = new TableCell({
      ...cellBase,
      width: { size: 22, type: WidthType.PERCENTAGE },
      children: [
        makeParagraph(
          [
            new ImageRun({
              type: imgType,
              data: photo.data,
              transformation: { width: 92, height: 92 },
            }),
          ],
          { alignment: AlignmentType.CENTER },
          false
        ),
      ],
    });
    const textCell = new TableCell({
      ...cellBase,
      width: { size: 78, type: WidthType.PERCENTAGE },
      children: textChildren,
    });
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      visuallyRightToLeft: isAr,
      rows: [
        new TableRow({
          children: [textCell, imgCell],
        }),
      ],
    });
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    visuallyRightToLeft: isAr,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            ...cellBase,
            width: { size: 100, type: WidthType.PERCENTAGE },
            children: textChildren,
          }),
        ],
      }),
    ],
  });
}

function buildTwoColSkillGrid(skillCategories, lang, isAr) {
  const rows = [];
  for (let i = 0; i < skillCategories.length; i += 2) {
    const pair = skillCategories.slice(i, i + 2);
    const cells = pair.map((cat) => {
      const catTitle = getLocalizedText(cat.title, lang);
      const skillLines = (cat.skills || []).map((sk) => {
        const label = getLocalizedText(sk.name, lang);
        return makeParagraph(
          [
            makeTextRun("• ", { bold: true, color: GOLD, size: 18 }, isAr),
            makeTextRun(`${label} `, { size: 18, color: TEXT_DARK }, isAr),
            makeTextRun(`(${sk.level}%)`, { bold: true, size: 17, color: BLUE, forceLtr: true }, isAr),
          ],
          { spacing: { after: 35 } },
          isAr
        );
      });
      return new TableCell({
        width: { size: 50, type: WidthType.PERCENTAGE },
        shading: { fill: SLATE_BG, type: ShadingType.CLEAR, color: "auto" },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 4, color: "FFFFFF" },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "FFFFFF" },
          left: { style: BorderStyle.SINGLE, size: 6, color: "FFFFFF" },
          right: { style: BorderStyle.SINGLE, size: 6, color: "FFFFFF" },
        },
        margins: { top: 110, bottom: 110, left: 150, right: 150 },
        children: [
          makeParagraph(
            [makeTextRun(catTitle, { bold: true, size: 20, color: BLUE }, isAr)],
            { spacing: { after: 60 } },
            isAr
          ),
          ...skillLines,
        ],
      });
    });

    if (cells.length === 1) {
      cells.push(
        new TableCell({
          width: { size: 50, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE },
          },
          children: [new Paragraph("")],
        })
      );
    }

    rows.push(new TableRow({ children: cells }));
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    visuallyRightToLeft: isAr,
    rows,
  });
}

function buildExperienceBlock(experiences, labels, lang, isAr) {
  const nodes = [];
  for (const exp of experiences || []) {
    const role = getLocalizedText(exp.role, lang);
    const company = getLocalizedText(exp.company, lang);
    const date = getLocalizedText(exp.date, lang);
    const desc = getLocalizedText(exp.description, lang);
    const achs = Array.isArray(exp.achievements?.[lang]) ? exp.achievements[lang] : [];

    nodes.push(
      makeParagraph(
        [
          makeTextRun(role, { bold: true, size: 21, color: TEXT_DARK }, isAr),
          makeTextRun("   |   ", { color: BORDER_GRAY, size: 18 }, isAr),
          makeTextRun(date, { bold: true, size: 18, color: GOLD, forceLtr: true }, isAr),
        ],
        {
          spacing: { before: 140, after: 30 },
          border: isAr
            ? { right: { color: "D99B1E", size: 18, space: 6, style: BorderStyle.SINGLE } }
            : { left: { color: "D99B1E", size: 18, space: 6, style: BorderStyle.SINGLE } },
          indent: isAr ? { right: 80 } : { left: 80 },
          keepNext: true,
        },
        isAr
      )
    );
    if (company) {
      nodes.push(
        makeParagraph(
          [makeTextRun(company, { bold: true, size: 18, color: BLUE }, isAr)],
          { spacing: { after: 50 }, indent: isAr ? { right: 120 } : { left: 120 } },
          isAr
        )
      );
    }
    if (desc) {
      nodes.push(
        makeParagraph(
          [makeTextRun(desc, { size: 18, color: TEXT_MUTED }, isAr)],
          { spacing: { after: 60 }, indent: isAr ? { right: 120 } : { left: 120 } },
          isAr
        )
      );
    }
    if (achs.length > 0) {
      nodes.push(
        makeParagraph(
          [makeTextRun(labels.achievements, { bold: true, size: 17, color: NAVY }, isAr)],
          { spacing: { after: 30 }, indent: isAr ? { right: 120 } : { left: 120 } },
          isAr
        )
      );
      for (const a of achs) {
        const clean = String(a).replace(/^[-•]\s*/, "").trim();
        if (!clean) continue;
        nodes.push(
          makeParagraph(
            [
              makeTextRun("▪ ", { color: "059669", bold: true, size: 17 }, isAr),
              makeTextRun(clean, { size: 17, color: TEXT_DARK }, isAr),
            ],
            { spacing: { after: 25 }, indent: isAr ? { right: 200 } : { left: 200 } },
            isAr
          )
        );
      }
    }
  }
  return nodes;
}

async function resolveToolIconBuffer(src) {
  if (!src || typeof src !== "string") return null;
  const clean = src.split("?")[0];
  try {
    if (clean.startsWith("/api/media/uploads/")) {
      const filename = clean.replace("/api/media/uploads/", "");
      if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
        return null;
      }
      const parsed = path.parse(filename);
      const ext = parsed.ext.toLowerCase();
      // Prefer original PNG/JPG if present (zero extra dependency)
      if (ext === ".png" || ext === ".jpg" || ext === ".jpeg") {
        const buf = await fs.readFile(path.join(PUBLIC_DIR, "uploads", filename));
        return { data: buf, type: detectImageType(buf) };
      }
      for (const fallbackExt of [".png", ".jpg", ".jpeg"]) {
        try {
          const buf = await fs.readFile(
            path.join(PUBLIC_DIR, "uploads", `${parsed.name}${fallbackExt}`)
          );
          return { data: buf, type: detectImageType(buf) };
        } catch {
          // Try next extension
        }
      }
      // Fallback: convert .webp to PNG via sharp if available
      if (ext === ".webp") {
        const raw = await fs.readFile(path.join(PUBLIC_DIR, "uploads", filename));
        const { default: sharp } = await import("sharp");
        const pngBuf = await sharp(raw)
          .resize({ width: 96, height: 96, fit: "contain", background: { r: 6, g: 13, b: 31, alpha: 1 } })
          .png()
          .toBuffer();
        return { data: pngBuf, type: "png" };
      }
      return null;
    }

    if (clean.startsWith("https://")) {
      const parsedUrl = new URL(clean);
      if (!parsedUrl.hostname.endsWith(".blob.vercel-storage.com")) {
        return null;
      }
      const res = await fetch(src);
      if (!res.ok) return null;
      const arrBuf = await res.arrayBuffer();
      const buf = Buffer.from(arrBuf);
      if (buf.length >= 4) {
        if (buf[0] === 0x89 && buf[1] === 0x50) return { data: buf, type: "png" };
        if (buf[0] === 0xff && buf[1] === 0xd8) return { data: buf, type: "jpg" };
      }
      const { default: sharp } = await import("sharp");
      const pngBuf = await sharp(buf)
        .resize({ width: 96, height: 96, fit: "contain", background: { r: 6, g: 13, b: 31, alpha: 1 } })
        .png()
        .toBuffer();
      return { data: pngBuf, type: "png" };
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeDocxHex(color, fallback = "60A5FA") {
  if (!color || typeof color !== "string") return fallback;
  const hex = color.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(hex)) return hex.toUpperCase();
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return hex
      .split("")
      .map((ch) => ch + ch)
      .join("")
      .toUpperCase();
  }
  return fallback;
}

async function buildToolsMasterIconGrid(masteredTools, lang, isAr) {
  const COLS = 6;
  const tools = Array.isArray(masteredTools) ? masteredTools : [];
  const icons = await Promise.all(
    tools.map((t) =>
      t?.iconType === "image" && t?.imageUrl
        ? resolveToolIconBuffer(t.imageUrl)
        : Promise.resolve(null)
    )
  );

  const cellWidthPct = Math.floor((100 / COLS) * 100) / 100;
  const rows = [];

  for (let i = 0; i < tools.length; i += COLS) {
    const cells = [];
    for (let col = 0; col < COLS; col++) {
      const idx = i + col;
      const tool = tools[idx];
      if (!tool) {
        cells.push(
          new TableCell({
            width: { size: cellWidthPct, type: WidthType.PERCENTAGE },
            shading: { fill: "060D1F", type: ShadingType.CLEAR, color: "auto" },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 6, color: "060D1F" },
              bottom: { style: BorderStyle.SINGLE, size: 6, color: "060D1F" },
              left: { style: BorderStyle.SINGLE, size: 6, color: "060D1F" },
              right: { style: BorderStyle.SINGLE, size: 6, color: "060D1F" },
            },
            children: [new Paragraph("")],
          })
        );
        continue;
      }

      const name = getToolName(tool, lang);
      const code = (tool.code || String(name).slice(0, 2)).toUpperCase();
      const accentHex = normalizeDocxHex(tool.color, "60A5FA");
      const icon = icons[idx];

      const iconParagraph = icon
        ? new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 70 },
            children: [
              new ImageRun({
                data: icon.data,
                type: icon.type,
                transformation: { width: 28, height: 28 },
              }),
            ],
          })
        : new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 90 },
            children: [
              new TextRun({
                text: ` ${code} `,
                bold: true,
                size: 20,
                color: accentHex,
                shading: { fill: "060D1F", type: ShadingType.CLEAR, color: "auto" },
                font: "Consolas",
                rightToLeft: false,
              }),
            ],
          });

      const nameParagraph = new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: name,
            bold: true,
            size: 16,
            color: "E2E8F0",
            font: isAr ? getRunFont(true) : FONT_EN,
            rightToLeft: false,
          }),
        ],
      });

      cells.push(
        new TableCell({
          width: { size: cellWidthPct, type: WidthType.PERCENTAGE },
          shading: { fill: "0B1630", type: ShadingType.CLEAR, color: "auto" },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 12, color: "060D1F" },
            bottom: { style: BorderStyle.SINGLE, size: 12, color: "060D1F" },
            left: { style: BorderStyle.SINGLE, size: 12, color: "060D1F" },
            right: { style: BorderStyle.SINGLE, size: 12, color: "060D1F" },
          },
          margins: { top: 90, bottom: 90, left: 60, right: 60 },
          children: [iconParagraph, nameParagraph],
        })
      );
    }
    rows.push(new TableRow({ children: cells }));
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    visuallyRightToLeft: isAr,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: "1E293B" },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: "1E293B" },
      left: { style: BorderStyle.SINGLE, size: 6, color: "1E293B" },
      right: { style: BorderStyle.SINGLE, size: 6, color: "1E293B" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 12, color: "060D1F" },
      insideVertical: { style: BorderStyle.SINGLE, size: 12, color: "060D1F" },
    },
    rows,
  });
}

export async function generateDocxBuffer(data, type = "cv", lang = "ar") {
  const isAr = lang === "ar";
  const isPortfolio = type === "portfolio";
  const labels = createLabels(lang);
  const cv = data.cv || {};
  const info = data.personalInfo || {};

  const fullName = getLocalizedText(cv.fullName, lang) || getLocalizedText(info.name, lang);
  const jobTitle = getLocalizedText(cv.jobTitle, lang) || getLocalizedText(info.jobTitle, lang);
  const education = getLocalizedText(cv.education, lang);
  const summary = isPortfolio
    ? getLocalizedText(cv.portfolioSummary, lang) || getLocalizedText(cv.summary, lang)
    : getLocalizedText(cv.summary, lang);

  const photo = cv.showProfilePhoto !== false
    ? await resolveImageBuffer(data.siteConfig?.profileImage || "/profile.jpg")
    : null;

  const contactLines = [
    { label: labels.location, value: getLocalizedText(info.location, lang), forceLtr: false },
    { label: labels.email, value: info.email || "", forceLtr: true },
    { label: labels.phone, value: info.whatsappDisplay || "", forceLtr: true },
  ].filter((l) => l.value);

  const children = [
    buildHeaderTable({
      name: fullName,
      title: jobTitle,
      subtitle: education,
      docBadge: isPortfolio ? labels.portfolioTitle : labels.cvTitle,
      photo,
      contactLines,
      isAr,
    }),
  ];

  // Summary
  if (summary) {
    children.push(sectionHeading(isPortfolio ? labels.portfolioSummary : labels.summary, isAr));
    children.push(
      makeParagraph(
        [makeTextRun(summary, { size: 19, color: TEXT_DARK }, isAr)],
        { spacing: { after: 100, line: 300 } },
        isAr
      )
    );
  }

  // Highlights (CV or Portfolio)
  const highlights = Array.isArray(cv.highlights?.[lang]) ? cv.highlights[lang] : [];
  if (!isPortfolio && cv.showHighlights !== false && highlights.length > 0) {
    children.push(sectionHeading(labels.highlights, isAr));
    for (const hl of highlights) {
      if (!hl?.trim()) continue;
      children.push(
        makeParagraph(
          [
            makeTextRun("✓ ", { bold: true, color: "059669", size: 18 }, isAr),
            makeTextRun(hl.trim(), { size: 18, color: TEXT_DARK }, isAr),
          ],
          { spacing: { after: 45 } },
          isAr
        )
      );
    }
  }

  // Skills (CV only — removed completely from Portfolio export per user request)
  if (!isPortfolio && Array.isArray(data.skillCategories) && data.skillCategories.length > 0) {
    children.push(sectionHeading(labels.skills, isAr));
    children.push(buildTwoColSkillGrid(data.skillCategories, lang, isAr));
  }

  // Tools I Master (Portfolio — 6-col dark icon+name grid matching website design)
  if (isPortfolio && Array.isArray(data.masteredTools) && data.masteredTools.length > 0) {
    children.push(sectionHeading(labels.tools, isAr));
    children.push(await buildToolsMasterIconGrid(data.masteredTools, lang, isAr));
  }

  // Experience & Achievements
  if (Array.isArray(data.experiences) && data.experiences.length > 0) {
    children.push(sectionHeading(labels.experience, isAr));
    children.push(...buildExperienceBlock(data.experiences, labels, lang, isAr));
  }

  // Projects
  const projLimit = isPortfolio
    ? (data.projects || []).length
    : Math.max(1, Number(cv.selectedProjectsCount) || 6);
  const selectedProjects = (data.projects || []).slice(0, projLimit);
  if ((isPortfolio || cv.showProjects !== false) && selectedProjects.length > 0) {
    children.push(sectionHeading(labels.projects, isAr));
    for (const p of selectedProjects) {
      const pTitle = getLocalizedText(p.title, lang);
      const pDesc = isPortfolio
        ? getLocalizedText(p.fullDesc, lang) || getLocalizedText(p.shortDesc, lang)
        : getLocalizedText(p.shortDesc, lang);
      const techs = (p.technologies || []).join(" • ");
      const pHl = Array.isArray(p.highlights?.[lang]) ? p.highlights[lang] : [];

      children.push(
        makeParagraph(
          [
            makeTextRun(pTitle, { bold: true, size: 20, color: NAVY }, isAr),
            makeTextRun(`  [${String(p.category || "").toUpperCase()}]`, { bold: true, size: 16, color: GOLD, forceLtr: true }, isAr),
          ],
          {
            spacing: { before: 120, after: 40 },
            shading: { fill: SLATE_BG, type: ShadingType.CLEAR, color: "auto" },
            keepNext: true,
          },
          isAr
        )
      );
      if (pDesc) {
        children.push(
          makeParagraph(
            [makeTextRun(pDesc.replace(/\n+/g, " "), { size: 18, color: TEXT_MUTED }, isAr)],
            { spacing: { after: 45, line: 270 } },
            isAr
          )
        );
      }
      if (techs) {
        children.push(
          makeParagraph(
            [
              makeTextRun(`${labels.technologies} `, { bold: true, size: 17, color: BLUE }, isAr),
              makeTextRun(techs, { size: 17, color: TEXT_DARK, forceLtr: true }, isAr),
            ],
            { spacing: { after: 35 } },
            isAr
          )
        );
      }
      if (isPortfolio && pHl.length > 0) {
        children.push(
          makeParagraph(
            [makeTextRun(labels.projectHighlights, { bold: true, size: 17, color: NAVY }, isAr)],
            { spacing: { after: 20 } },
            isAr
          )
        );
        for (const h of pHl.slice(0, 6)) {
          children.push(
            makeParagraph(
              [makeTextRun(`• ${h}`, { size: 17, color: TEXT_DARK }, isAr)],
              { spacing: { after: 20 }, indent: isAr ? { right: 160 } : { left: 160 } },
              isAr
            )
          );
        }
      }
      if (isPortfolio && (p.liveUrl || p.githubUrl)) {
        const parts = [];
        parts.push(makeTextRun(`${labels.links} `, { bold: true, size: 16, color: GOLD }, isAr));
        if (p.liveUrl && !p.liveUrl.includes("YOUR_")) {
          parts.push(makeTextRun(`${labels.liveLink}: ${p.liveUrl}   `, { size: 16, color: BLUE, forceLtr: true }, isAr));
        }
        if (p.githubUrl && !p.githubUrl.includes("YOUR_")) {
          parts.push(makeTextRun(`${labels.codeLink}: ${p.githubUrl}`, { size: 16, color: TEXT_MUTED, forceLtr: true }, isAr));
        }
        if (parts.length > 1) {
          children.push(makeParagraph(parts, { spacing: { after: 55 } }, isAr));
        }
      }
    }
  }

  // Certificates
  if ((isPortfolio || cv.showCertificates !== false) && Array.isArray(data.certificates) && data.certificates.length > 0) {
    children.push(sectionHeading(labels.certificates, isAr));
    for (const c of data.certificates) {
      children.push(
        makeParagraph(
          [
            makeTextRun("★ ", { color: GOLD, bold: true, size: 18 }, isAr),
            makeTextRun(getLocalizedText(c.title, lang), { bold: true, size: 19, color: TEXT_DARK }, isAr),
            makeTextRun(` — ${getLocalizedText(c.issuer, lang)}`, { size: 17, color: TEXT_MUTED }, isAr),
            makeTextRun(` (${c.date})`, { bold: true, size: 17, color: BLUE, forceLtr: true }, isAr),
          ],
          { spacing: { after: 55 } },
          isAr
        )
      );
    }
  }

  // Testimonials (Portfolio)
  if (isPortfolio && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
    children.push(sectionHeading(labels.testimonials, isAr));
    for (const tm of data.testimonials) {
      const stars = "★".repeat(tm.rating || 5) + "☆".repeat(Math.max(0, 5 - (tm.rating || 5)));
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          visuallyRightToLeft: isAr,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  shading: { fill: GOLD_LIGHT, type: ShadingType.CLEAR, color: "auto" },
                  borders: {
                    top: { style: BorderStyle.SINGLE, size: 4, color: "F59E0B" },
                    bottom: { style: BorderStyle.SINGLE, size: 4, color: "F59E0B" },
                    left: { style: BorderStyle.SINGLE, size: 4, color: "F59E0B" },
                    right: { style: BorderStyle.SINGLE, size: 4, color: "F59E0B" },
                  },
                  margins: { top: 100, bottom: 100, left: 160, right: 160 },
                  children: [
                    makeParagraph(
                      [makeTextRun(`"${getLocalizedText(tm.quote, lang)}"`, { italics: true, size: 18, color: TEXT_DARK }, isAr)],
                      { spacing: { after: 50 } },
                      isAr
                    ),
                    makeParagraph(
                      [
                        makeTextRun(getLocalizedText(tm.name, lang), { bold: true, size: 18, color: NAVY }, isAr),
                        makeTextRun(` — ${getLocalizedText(tm.role, lang)}  `, { size: 17, color: TEXT_MUTED }, isAr),
                        makeTextRun(stars, { color: "D97706", size: 18, forceLtr: true }, isAr),
                      ],
                      {},
                      isAr
                    ),
                  ],
                }),
              ],
            }),
          ],
        })
      );
      children.push(new Paragraph({ spacing: { after: 60 } }));
    }
  }

  // Languages (CV)
  if (!isPortfolio && Array.isArray(cv.languages) && cv.languages.length > 0) {
    children.push(sectionHeading(labels.languages, isAr));
    children.push(
      makeParagraph(
        cv.languages.flatMap((l, idx) => [
          makeTextRun(getLocalizedText(l.name, lang), { bold: true, size: 18, color: NAVY }, isAr),
          makeTextRun(` (${getLocalizedText(l.level, lang)})`, { size: 18, color: TEXT_MUTED }, isAr),
          ...(idx < cv.languages.length - 1 ? [makeTextRun("   •   ", { color: GOLD, size: 18 }, isAr)] : []),
        ]),
        { spacing: { after: 80 } },
        isAr
      )
    );
  }

  // Contact footer section (Portfolio)
  if (isPortfolio) {
    children.push(sectionHeading(labels.contact, isAr));
    const socials = info.socials || {};
    const socialRows = [
      { label: labels.location, value: getLocalizedText(info.location, lang), forceLtr: false },
      { label: labels.email, value: info.email, forceLtr: true },
      { label: labels.phone, value: info.whatsappDisplay, forceLtr: true },
      ...Object.entries(socials)
        .filter(([k, v]) => !["email", "whatsapp"].includes(k) && v?.url && !v.isPlaceholder && !v.url.includes("YOUR_"))
        .map(([k, v]) => ({ label: k.toUpperCase(), value: v.url, forceLtr: true })),
    ];
    for (const row of socialRows) {
      children.push(
        makeParagraph(
          [
            makeTextRun(`${row.label}: `, { bold: true, size: 18, color: BLUE }, isAr),
            makeTextRun(row.value, { size: 18, color: TEXT_DARK, forceLtr: row.forceLtr }, isAr),
          ],
          { spacing: { after: 40 } },
          isAr
        )
      );
    }
  }

  // Footer note
  const footerNote = getLocalizedText(cv.footerNote, lang);
  if (footerNote) {
    children.push(
      makeParagraph(
        [makeTextRun(footerNote, { size: 15, color: TEXT_MUTED }, isAr)],
        {
          alignment: AlignmentType.CENTER,
          spacing: { before: 220 },
          border: {
            top: { color: BORDER_GRAY, size: 6, space: 6, style: BorderStyle.SINGLE },
          },
        },
        isAr
      )
    );
  }

  const doc = new Document({
    creator: fullName,
    title: `${fullName} - ${isPortfolio ? labels.portfolioTitle : labels.cvTitle}`,
    sections: [
      {
        properties: {
          page: {
            margin: { top: 680, bottom: 680, left: 720, right: 720 },
          },
          bidi: isAr,
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
