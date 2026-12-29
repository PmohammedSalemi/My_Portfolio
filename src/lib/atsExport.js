import { execFile } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { promisify } from "util";
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { getLocalizedText, getToolName } from "./toolIcons";
export { getAtsFilename } from "./atsFilename";

const execFileAsync = promisify(execFile);

const FONT_PDF_AR = '"Segoe UI", "Arial", "Tahoma", sans-serif';
const FONT_PDF_EN = '"Calibri", "Arial", "Segoe UI", sans-serif';
const FONT_DOCX = "Arial";

const TEXT_DARK = "111827";
const TEXT_MUTED = "374151";
const BORDER_COLOR = "9CA3AF";
const ACCENT_DARK = "0F172A";

function isPlaceholderUrl(url) {
  if (!url || typeof url !== "string") return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return /YOUR_[A-Z_]+/i.test(trimmed);
}

function cleanText(value) {
  return String(value ?? "")
    .replace(/\u2011/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function stripPercentages(text) {
  return String(text ?? "")
    .replace(/\s*(?:بنسبة|بمعدل)\s*\d{1,3}(?:\.\d+)?\s*%/g, "")
    .replace(/\s*[•·\-—–|()]*\s*\d{1,3}(?:\.\d+)?\s*%\s*\)?/g, "")
    .replace(/\s*\(\s*\)/g, "")
    .replace(/\s*[•·\-—–]\s*$/g, "")
    .replace(/,([^\s\d])/g, ", $1")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizePhoneInternational(raw) {
  const digits = String(raw ?? "").replace(/[^\d+]/g, "");
  if (!digits) return "";
  return digits.startsWith("+") ? digits : `+${digits}`;
}

function extractTechKeywords(techList) {
  const items = [];
  for (const entry of Array.isArray(techList) ? techList : []) {
    const parts = String(entry || "")
      .split(/\s*(?:,|•|\|| - )\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 42);
    items.push(...parts);
  }
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

function cleanSkillKeyword(raw) {
  return cleanText(raw)
    .replace(/\(\s*\d{1,3}\s*%\s*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const ATS_EXCLUDED_SKILLS = new Set(["lovable", "bolt"]);

function normalizeExperienceDate(rawDate, lang) {
  const isAr = lang === "ar";
  const presentLabel = isAr ? "حتى الآن" : "Present";
  const cleaned = cleanText(rawDate)
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s*-\s*/g, " - ")
    .trim();

  if (!cleaned) return "";

  // Single start year only (e.g. "2024") -> ongoing role
  if (/^\d{4}$/.test(cleaned)) {
    return `${cleaned} - ${presentLabel}`;
  }

  // Already has Present / Current / حتى الآن / الآن
  const rangeMatch = cleaned.match(/^(\d{4})\s*-\s*(present|current|now|حتى الآن|الآن|حالياً)$/i);
  if (rangeMatch) {
    return `${rangeMatch[1]} - ${presentLabel}`;
  }

  // Standard year range (e.g. "2024-2025" -> "2024 - 2025")
  const twoYearMatch = cleaned.match(/^(\d{4})\s*-\s*(\d{4})$/);
  if (twoYearMatch) {
    return `${twoYearMatch[1]} - ${twoYearMatch[2]}`;
  }

  return cleaned;
}

function formatEducationForAts(rawEducation, lang) {
  const isAr = lang === "ar";
  const raw = cleanText(rawEducation);
  if (!raw) return { text: "", gpa: "" };

  const pctMatch = raw.match(/(\d{1,3}(?:\.\d+)?)\s*%/);
  const gpa = pctMatch ? `${pctMatch[1]}%` : "";

  // Check if this is the Dhamar University B.Sc. CS record from Admin
  if (/ذمار|dhamar/i.test(raw) && /حاسب|computer\s+science/i.test(raw)) {
    if (isAr) {
      return {
        text: "بكالوريوس علوم الحاسب - جامعة ذمار، تقدير جيد جداً",
        gpa,
      };
    }
    return {
      text: "Bachelor of Computer Science - Dhamar University, Very Good",
      gpa,
    };
  }

  // For any other custom education text edited in Admin, separate trailing GPA cleanly
  const textWithoutPct = raw
    .replace(/\(\s*\d{1,3}(?:\.\d+)?\s*%\s*\)/g, "")
    .replace(/\d{1,3}(?:\.\d+)?\s*%/g, "")
    .replace(/\s*[•·\-—–]\s*$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return { text: textWithoutPct, gpa };
}

function buildCommaSeparatedSkills(data, lang) {
  const rawNames = [];

  for (const cat of Array.isArray(data?.skillCategories) ? data.skillCategories : []) {
    for (const skill of Array.isArray(cat?.skills) ? cat.skills : []) {
      const name = cleanSkillKeyword(getLocalizedText(skill?.name, lang));
      if (name) rawNames.push(name);
    }
  }

  for (const tool of Array.isArray(data?.masteredTools) ? data.masteredTools : []) {
    const name = cleanSkillKeyword(getToolName(tool, lang));
    if (name) rawNames.push(name);
  }

  // Exclude Lovable and Bolt from ATS version ONLY (kept everywhere else)
  const filteredNames = rawNames.filter(
    (name) => !ATS_EXCLUDED_SKILLS.has(name.toLowerCase().trim())
  );

  // Deduplicate case-insensitively while preserving readable order
  const seen = new Set();
  const unique = [];
  for (const name of filteredNames) {
    const norm = name
      .toLowerCase()
      .replace(/\.js$/i, "js")
      .replace(/\s+/g, " ");
    if (!seen.has(norm)) {
      seen.add(norm);
      unique.push(name);
    }
  }

  // Also strip obvious duplicate ".js" / bare name pairs like "React" after "React.js"
  // or short tool names already contained inside an existing skill phrase (e.g. "Tailwind" / "Tailwind CSS")
  const result = [];
  const baseSeen = new Set();
  for (const item of unique) {
    const base = item
      .toLowerCase()
      .replace(/^adobe\s+/i, "")
      .replace(/^microsoft\s+/i, "")
      .replace(/^google\s+/i, "")
      .replace(/\.js$/i, "")
      .replace(/[^\p{L}\p{N}]+/gu, "");
    if (!base || baseSeen.has(base)) continue;

    // Skip single-token Latin tool duplicate if already present as a full word inside an earlier item
    const isSingleLatin = /^[a-z0-9#+.-]+$/i.test(item.trim());
    if (isSingleLatin && item.trim().length >= 3) {
      const escaped = item.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const wordRe = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
      if (result.some((existing) => wordRe.test(existing))) continue;
    }

    baseSeen.add(base);
    result.push(item);
  }

  return result;
}

function getAtsLabels(lang) {
  if (lang === "ar") {
    return {
      summary: "الملخص المهني",
      skills: "المهارات التقنية",
      experience: "الخبرات المهنية",
      education: "المؤهل العلمي",
      certifications: "الشهادات والدورات",
      languages: "اللغات",
      projects: "المشاريع",
      phone: "الجوال",
      email: "البريد الإلكتروني",
      linkedin: "LinkedIn",
      github: "GitHub",
      techUsed: "التقنيات",
    };
  }
  return {
    summary: "Professional Summary",
    skills: "Technical Skills",
    experience: "Work Experience",
    education: "Education",
    certifications: "Certifications",
    languages: "Languages",
    projects: "Projects",
    phone: "Phone",
    email: "Email",
    linkedin: "LinkedIn",
    github: "GitHub",
    techUsed: "Technologies",
  };
}

/**
 * Builds a single normalized plain-text ATS model from Admin/data.json.
 * Zero photos, zero icons, zero tables, zero progress bars, zero percentages.
 */
export function buildAtsResumeData(data, lang = "en") {
  const isAr = lang === "ar";
  const cv = data?.cv || {};
  const info = data?.personalInfo || {};
  const socials = info.socials || {};
  const labels = getAtsLabels(lang);

  const fullName = cleanText(getLocalizedText(cv.fullName, lang) || getLocalizedText(info.name, lang));
  const jobTitle = cleanText(getLocalizedText(cv.jobTitle, lang) || getLocalizedText(info.jobTitle, lang))
    .replace(/\s*\|\s*/g, " | ");
  const location = cleanText(getLocalizedText(info.location, lang));
  const phone = normalizePhoneInternational(info.whatsappDisplay || info.whatsappNumber || "");
  const email = cleanText(info.email || "");

  const linkedinSocial = socials.linkedin;
  const linkedinUrl =
    linkedinSocial && !linkedinSocial.isPlaceholder && !isPlaceholderUrl(linkedinSocial.url)
      ? cleanText(linkedinSocial.url)
      : "";

  const githubSocial = socials.github;
  const githubUrl =
    githubSocial && !githubSocial.isPlaceholder && !isPlaceholderUrl(githubSocial.url)
      ? cleanText(githubSocial.url)
      : "";

  const rawPortfolioUrl = cleanText(
    info.websiteUrl ||
      info.portfolioUrl ||
      socials.website?.url ||
      socials.portfolio?.url ||
      "https://mohammed-alsalmi.vercel.app"
  );
  const portfolioUrl = !isPlaceholderUrl(rawPortfolioUrl) ? rawPortfolioUrl : "";

  const summary = stripPercentages(getLocalizedText(cv.summary, lang));
  const education = formatEducationForAts(getLocalizedText(cv.education, lang), lang);

  const skills = buildCommaSeparatedSkills(data, lang);

  // Sort current/ongoing roles first, then newest end-year first.
  const extractSortYear = (dateStr) => {
    if (/(present|current|now|حتى الآن|الآن|حالياً)/i.test(String(dateStr || ""))) {
      return 9999;
    }
    const years = String(dateStr || "").match(/\d{4}/g);
    if (!years) return 0;
    return Math.max(...years.map(Number));
  };

  const experiences = (Array.isArray(data?.experiences) ? data.experiences : [])
    .map((exp, idx) => {
      const normalizedDate = normalizeExperienceDate(getLocalizedText(exp.date, lang), lang);
      return {
        idx,
        role: cleanText(getLocalizedText(exp.role, lang)),
        company: cleanText(getLocalizedText(exp.company, lang)),
        date: normalizedDate,
        description: stripPercentages(getLocalizedText(exp.description, lang)),
        achievements: (Array.isArray(exp.achievements?.[lang]) ? exp.achievements[lang] : [])
          .map((a) => stripPercentages(String(a).replace(/^[-•▪▸*]\s*/, "")))
          .filter(Boolean)
          .slice(0, 3),
        sortYear: extractSortYear(normalizedDate),
      };
    })
    .filter((e) => e.role)
    .sort((a, b) => b.sortYear - a.sortYear || b.idx - a.idx);

  const certifications = (Array.isArray(data?.certificates) ? data.certificates : [])
    .map((c) => ({
      title: cleanText(getLocalizedText(c.title, lang)),
      issuer: cleanText(getLocalizedText(c.issuer, lang)),
      date: cleanText(c.date),
    }))
    .filter((c) => c.title);

  const languages = (Array.isArray(cv.languages) ? cv.languages : [])
    .map((l) => ({
      name: cleanText(getLocalizedText(l.name, lang)),
      level: cleanText(getLocalizedText(l.level, lang)),
    }))
    .filter((l) => l.name);

  const projLimit = Math.max(1, Math.min(6, Number(cv.selectedProjectsCount) || 6));
  const projects = (Array.isArray(data?.projects) ? data.projects : [])
    .slice(0, projLimit)
    .map((p) => {
      const shortDesc = stripPercentages(getLocalizedText(p.shortDesc, lang));
      const techs = extractTechKeywords(p.technologies).slice(0, 6);
      const liveUrl = p.liveUrl && !isPlaceholderUrl(p.liveUrl) ? cleanText(p.liveUrl) : "";
      return {
        title: cleanText(getLocalizedText(p.title, lang)),
        description: shortDesc,
        techs,
        liveUrl,
      };
    })
    .filter((p) => p.title);

  return {
    lang,
    isAr,
    labels,
    fullName,
    jobTitle,
    location,
    phone,
    email,
    linkedinUrl,
    githubUrl,
    summary,
    skills,
    experiences,
    education,
    certifications,
    languages,
    projects,
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates clean, semantic, single-column HTML strictly for ATS PDF printing via Chromium.
 * NO images, NO icons, NO SVGs, NO tables, NO progress bars, NO percentages.
 */
export function buildAtsHtml(model) {
  const {
    isAr,
    lang,
    labels,
    fullName,
    jobTitle,
    location,
    phone,
    email,
    linkedinUrl,
    githubUrl,
    portfolioUrl,
    summary,
    skills,
    experiences,
    education,
    certifications,
    languages,
    projects,
  } = model;

  const dir = isAr ? "rtl" : "ltr";
  const fontFamily = isAr ? FONT_PDF_AR : FONT_PDF_EN;
  const effectiveFontFamily = isAr
    ? `"IBM Plex Sans Arabic", ${fontFamily}`
    : fontFamily;
  const separator = isAr ? "، " : ", ";

  const stripUrlProtocol = (u) =>
    String(u || "")
      .trim()
      .replace(/^https?:\/\/(www\.)?/i, "")
      .replace(/\/+$/, "");

  const ensureHttpsUrl = (u) => {
    const val = String(u || "").trim();
    if (!val) return "";
    return /^https?:\/\//i.test(val) ? val : `https://${val}`;
  };

  const phoneHref = phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : "";
  const linkedinHref = ensureHttpsUrl(linkedinUrl);
  const githubHref = ensureHttpsUrl(githubUrl);
  const portfolioHref = ensureHttpsUrl(portfolioUrl);

  const experienceHtml = experiences
    .map((exp) => {
      const bullets = exp.achievements.length
        ? `<ul class="bullets">${exp.achievements
            .map((item) => `<li>${escapeHtml(item)}</li>`)
            .join("")}</ul>`
        : "";
      const meta = [
        exp.company,
        exp.date
          ? `<bdi${isAr && exp.date.includes("حتى الآن") ? ' dir="rtl"' : ' dir="ltr"'}>${escapeHtml(exp.date)}</bdi>`
          : "",
      ]
        .filter(Boolean)
        .join(" | ");
      return `
        <article class="entry">
          <p class="entry-title">${escapeHtml(exp.role)}</p>
          ${meta ? `<p class="entry-meta">${meta}</p>` : ""}
          ${exp.description ? `<p class="entry-desc">${escapeHtml(exp.description)}</p>` : ""}
          ${bullets}
        </article>`;
    })
    .join("\n");

  const certificationsHtml = certifications
    .map((cert) => {
      const parts = [
        `<strong>${escapeHtml(cert.title)}</strong>`,
        cert.issuer ? escapeHtml(cert.issuer) : "",
        cert.date ? `<bdi dir="ltr">${escapeHtml(cert.date)}</bdi>` : "",
      ].filter(Boolean);
      return `<li>${parts.join(" — ")}</li>`;
    })
    .join("\n");

  const languagesText = languages
    .map((l) => (l.level ? `${escapeHtml(l.name)} (${escapeHtml(l.level)})` : escapeHtml(l.name)))
    .join(separator);

  const projectsHtml = projects
    .map((proj) => {
      const techLine = proj.techs.length
        ? `<p class="entry-tech"><strong>${escapeHtml(labels.techUsed)}:</strong> <bdi dir="ltr">${escapeHtml(proj.techs.join(", "))}</bdi></p>`
        : "";
      return `
        <article class="entry entry-compact">
          <p class="entry-title">${escapeHtml(proj.title)}</p>
          ${proj.description ? `<p class="entry-desc">${escapeHtml(proj.description)}</p>` : ""}
          ${techLine}
        </article>`;
    })
    .join("\n");

  const skillsText = skills
    .map((s) => {
      const isLatinOnly = /^[a-z0-9\s&/+#().-]+$/i.test(s);
      return `<bdi${isLatinOnly ? ' dir="ltr"' : ""}>${escapeHtml(s)}</bdi>`;
    })
    .join(isAr ? "، " : ", ");

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(fullName)}</title>
  ${
    isAr
      ? '<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin /><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" rel="stylesheet" />'
      : ""
  }
  <style>
    @page {
      size: A4 portrait;
      margin: 11mm 13mm 11mm 13mm;
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #111827;
      font-family: ${effectiveFontFamily};
      font-size: ${isAr ? "8.8pt" : "8.9pt"};
      line-height: ${isAr ? "1.38" : "1.34"};
      direction: ${dir};
      text-align: ${isAr ? "right" : "left"};
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media screen {
      body {
        max-width: 210mm;
        margin: 0 auto;
        padding: 11mm 13mm;
      }
    }
    @media print {
      body {
        max-width: none;
        margin: 0;
        padding: 0;
      }
    }
    header {
      margin-bottom: 9pt;
      padding-bottom: 7pt;
      border-bottom: 1.5pt solid #111827;
    }
    h1 {
      margin: 0 0 4pt 0;
      font-size: ${isAr ? "17pt" : "18pt"};
      font-weight: 700;
      color: #111827;
      line-height: 1.18;
    }
    .ats-header-grid-3 {
      display: table;
      width: 100%;
      table-layout: fixed;
      margin-top: 2pt;
      font-size: 8.6pt;
      color: #111827;
      line-height: 1.4;
    }
    .ats-header-grid-3 > div {
      display: table-cell;
      vertical-align: middle;
    }
    .ats-header-grid-2 {
      display: table;
      width: 100%;
      table-layout: fixed;
      margin-top: 2pt;
      font-size: 8.6pt;
      color: #111827;
      line-height: 1.4;
    }
    .ats-header-grid-2 > div {
      display: table-cell;
      vertical-align: middle;
    }
    .ats-header-row {
      margin-top: 2pt;
      font-size: 8.6pt;
      color: #111827;
      line-height: 1.4;
    }
    .ats-link {
      color: #111827;
      text-decoration: underline;
    }
    .ats-loc {
      font-weight: 700;
      color: #111827;
    }
    .ltr-inline {
      unicode-bidi: isolate;
      direction: ltr;
      display: inline-block;
    }
    bdi {
      unicode-bidi: isolate;
    }
    section {
      margin-top: 8.5pt;
    }
    h2 {
      margin: 0 0 4pt 0;
      padding-bottom: 2pt;
      border-bottom: 0.75pt solid #374151;
      font-size: ${isAr ? "10.2pt" : "10.2pt"};
      font-weight: 700;
      color: #111827;
      text-transform: ${isAr ? "none" : "uppercase"};
      letter-spacing: ${isAr ? "0" : "0.4pt"};
      break-after: avoid;
      page-break-after: avoid;
    }
    p {
      margin: 0;
    }
    .summary {
      font-size: 8.7pt;
      color: #111827;
      line-height: ${isAr ? "1.42" : "1.36"};
    }
    .skills-text {
      font-size: 8.5pt;
      color: #111827;
      line-height: ${isAr ? "1.45" : "1.4"};
    }
    .entry {
      margin-bottom: 6pt;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .entry-compact {
      margin-bottom: 4.5pt;
    }
    .entry:last-child {
      margin-bottom: 0;
    }
    .entry-title {
      font-size: 9pt;
      font-weight: 700;
      color: #111827;
      margin-bottom: 1pt;
    }
    .entry-meta {
      font-size: 8.2pt;
      font-weight: 600;
      color: #374151;
      margin-bottom: 1.5pt;
    }
    .entry-desc {
      font-size: 8.4pt;
      color: #111827;
      margin-bottom: 1.5pt;
    }
    .entry-tech {
      font-size: 8.1pt;
      color: #374151;
    }
    ul.bullets {
      margin: 1pt 0 0 0;
      padding-${isAr ? "right" : "left"}: 13pt;
      padding-${isAr ? "left" : "right"}: 0;
    }
    ul.bullets li {
      margin-bottom: 1pt;
      font-size: 8.3pt;
      color: #111827;
    }
    ul.simple-list {
      margin: 0;
      padding-${isAr ? "right" : "left"}: 13pt;
      padding-${isAr ? "left" : "right"}: 0;
    }
    ul.simple-list li {
      margin-bottom: 2pt;
      font-size: 8.5pt;
      color: #111827;
    }
    .inline-text {
      font-size: 8.6pt;
      color: #111827;
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(fullName)}</h1>
    ${
      location || phone || email
        ? `<div class="ats-header-grid-3">
      <div class="ats-loc" style="text-align: ${isAr ? "right" : "left"};">${escapeHtml(location)}</div>
      <div style="text-align: center;">${
        phone
          ? `<a class="ats-link" href="${escapeHtml(phoneHref)}"><bdi dir="ltr">${escapeHtml(phone)}</bdi></a>`
          : ""
      }</div>
      <div style="text-align: ${isAr ? "left" : "right"};">${
        email
          ? `<a class="ats-link" href="mailto:${escapeHtml(email)}"><bdi dir="ltr">${escapeHtml(email)}</bdi></a>`
          : ""
      }</div>
    </div>`
        : ""
    }
    ${
      linkedinUrl
        ? `<div class="ats-header-row">
      <bdi dir="ltr" class="ltr-inline">LinkedIn: <a class="ats-link" href="${escapeHtml(linkedinHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(stripUrlProtocol(linkedinUrl))}</a></bdi>
    </div>`
        : ""
    }
    ${
      githubUrl || portfolioUrl
        ? `<div class="ats-header-grid-2">
      <div style="text-align: ${isAr ? "right" : "left"};">${
        githubUrl
          ? `<bdi dir="ltr" class="ltr-inline">GitHub: <a class="ats-link" href="${escapeHtml(githubHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(stripUrlProtocol(githubUrl))}</a></bdi>`
          : ""
      }</div>
      <div style="text-align: ${isAr ? "left" : "right"};">${
        portfolioUrl
          ? `<bdi dir="ltr" class="ltr-inline">Portfolio: <a class="ats-link" href="${escapeHtml(portfolioHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(stripUrlProtocol(portfolioUrl))}</a></bdi>`
          : ""
      }</div>
    </div>`
        : ""
    }
  </header>

  ${
    summary
      ? `<section>
    <h2>${escapeHtml(labels.summary)}</h2>
    <p class="summary">${escapeHtml(summary)}</p>
  </section>`
      : ""
  }

  ${
    skills.length
      ? `<section>
    <h2>${escapeHtml(labels.skills)}</h2>
    <p class="skills-text">${skillsText}</p>
  </section>`
      : ""
  }

  ${
    experiences.length
      ? `<section>
    <h2>${escapeHtml(labels.experience)}</h2>
    ${experienceHtml}
  </section>`
      : ""
  }

  ${
    education?.text
      ? `<section>
    <h2>${escapeHtml(labels.education)}</h2>
    <p class="inline-text">${escapeHtml(education.text)}${
      education.gpa ? ` (<bdi dir="ltr">${escapeHtml(education.gpa)}</bdi>)` : ""
    }</p>
  </section>`
      : ""
  }

  ${
    certifications.length
      ? `<section>
    <h2>${escapeHtml(labels.certifications)}</h2>
    <ul class="simple-list">
      ${certificationsHtml}
    </ul>
  </section>`
      : ""
  }

  ${
    languages.length
      ? `<section>
    <h2>${escapeHtml(labels.languages)}</h2>
    <p class="inline-text">${languagesText}</p>
  </section>`
      : ""
  }

  ${
    projects.length
      ? `<section>
    <h2>${escapeHtml(labels.projects)}</h2>
    ${projectsHtml}
  </section>`
      : ""
  }
</body>
</html>`;
}

async function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    // Windows
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    // macOS
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    // Linux
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // keep checking
    }
  }
  return null;
}

/**
 * Generates clean, printable single-column ATS HTML (true selectable/searchable text)
 * used as a zero-binary vector PDF fallback on serverless hosts like Vercel.
 */
export function buildAtsPrintableHtml(data, lang = "en") {
  const model = buildAtsResumeData(data, lang);
  return buildAtsHtml(model);
}

/**
 * Generates a TRUE text-based, selectable, copyable, searchable PDF using headless Chromium.
 * ZERO html2canvas, ZERO images, pure vector text layer with proper Arabic RTL shaping & ToUnicode CMap.
 */
export async function generateAtsPdfBuffer(data, lang = "en") {
  const browserPath = await findBrowserExecutable();
  if (!browserPath) {
    const err = new Error(
      "Headless browser (Chrome/Edge/Chromium) is not available on this server environment."
    );
    err.code = "ATS_PDF_BROWSER_UNAVAILABLE";
    err.status = 503;
    throw err;
  }

  const model = buildAtsResumeData(data, lang);
  const html = buildAtsHtml(model);

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "ats-cv-"));
  const htmlPath = path.join(tmpDir, "resume.html");
  const pdfPath = path.join(tmpDir, "resume.pdf");
  const profileDir = path.join(tmpDir, "profile");

  try {
    await fs.writeFile(htmlPath, html, "utf8");
    const fileUrl = `file:///${htmlPath.replace(/\\/g, "/").replace(/^\/+/, "")}`;

    const args = [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-extensions",
      "--no-first-run",
      "--no-default-browser-check",
      `--user-data-dir=${profileDir}`,
      "--no-pdf-header-footer",
      `--print-to-pdf=${pdfPath}`,
      fileUrl,
    ];

    await execFileAsync(browserPath, args, {
      timeout: 30000,
      windowsHide: true,
    });

    const buffer = await fs.readFile(pdfPath);
    if (!buffer || buffer.length < 100) {
      throw new Error("Generated ATS PDF is empty");
    }
    return buffer;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

function makeDocxRun(text, opts = {}, isAr = false) {
  return new TextRun({
    text: String(text ?? ""),
    font: isAr
      ? { ascii: FONT_DOCX, hAnsi: FONT_DOCX, cs: FONT_DOCX, eastAsia: FONT_DOCX }
      : FONT_DOCX,
    rightToLeft: isAr && !opts.forceLtr,
    ...opts,
  });
}

function makeDocxPara(children, opts = {}, isAr = false) {
  return new Paragraph({
    bidirectional: isAr,
    alignment: opts.alignment || (isAr ? AlignmentType.RIGHT : AlignmentType.LEFT),
    ...opts,
    children: Array.isArray(children) ? children : [children],
  });
}

function makeDocxHeading(text, isAr) {
  return makeDocxPara(
    [
      makeDocxRun(
        isAr ? text : text.toUpperCase(),
        { bold: true, size: 20, color: ACCENT_DARK },
        isAr
      ),
    ],
    {
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 150, after: 65 },
      border: {
        bottom: {
          color: BORDER_COLOR,
          space: 2,
          style: BorderStyle.SINGLE,
          size: 6,
        },
      },
      keepNext: true,
    },
    isAr
  );
}

/**
 * Generates a pure single-column ATS DOCX document.
 * ZERO tables, ZERO images, ZERO icons, ZERO progress bars, ZERO percentages.
 */
export async function generateAtsDocxBuffer(data, lang = "en") {
  const model = buildAtsResumeData(data, lang);
  const {
    isAr,
    labels,
    fullName,
    jobTitle,
    location,
    phone,
    email,
    linkedinUrl,
    githubUrl,
    summary,
    skills,
    experiences,
    education,
    certifications,
    languages,
    projects,
  } = model;

  const children = [];

  // Name
  children.push(
    makeDocxPara(
      [makeDocxRun(fullName, { bold: true, size: 32, color: ACCENT_DARK }, isAr)],
      { heading: HeadingLevel.HEADING_1, spacing: { after: 35 } },
      isAr
    )
  );

  // Job title
  if (jobTitle) {
    children.push(
      makeDocxPara(
        [makeDocxRun(jobTitle, { bold: true, size: 19, color: TEXT_MUTED }, isAr)],
        { spacing: { after: 45 } },
        isAr
      )
    );
  }

  // Contact line 1: City/Country | Phone | Email
  const line1Runs = [];
  if (location) line1Runs.push(makeDocxRun(location, { size: 16.5, color: TEXT_MUTED }, isAr));
  if (phone) {
    if (line1Runs.length) line1Runs.push(makeDocxRun("  |  ", { size: 16.5, color: BORDER_COLOR }, isAr));
    line1Runs.push(makeDocxRun(`${labels.phone}: `, { size: 16.5, color: TEXT_MUTED }, isAr));
    line1Runs.push(makeDocxRun(phone, { size: 16.5, color: TEXT_MUTED, forceLtr: true }, isAr));
  }
  if (email) {
    if (line1Runs.length) line1Runs.push(makeDocxRun("  |  ", { size: 16.5, color: BORDER_COLOR }, isAr));
    line1Runs.push(makeDocxRun(`${labels.email}: `, { size: 16.5, color: TEXT_MUTED }, isAr));
    line1Runs.push(makeDocxRun(email, { size: 16.5, color: TEXT_MUTED, forceLtr: true }, isAr));
  }
  if (line1Runs.length) {
    children.push(
      makeDocxPara(line1Runs, { spacing: { after: 20 } }, isAr)
    );
  }

  // Contact line 2: LinkedIn | GitHub (full written URLs)
  const line2Runs = [];
  if (linkedinUrl) {
    line2Runs.push(makeDocxRun(`${labels.linkedin}: `, { size: 16.5, color: TEXT_MUTED }, isAr));
    line2Runs.push(makeDocxRun(linkedinUrl, { size: 16.5, color: TEXT_MUTED, forceLtr: true }, isAr));
  }
  if (githubUrl) {
    if (line2Runs.length) line2Runs.push(makeDocxRun("  |  ", { size: 16.5, color: BORDER_COLOR }, isAr));
    line2Runs.push(makeDocxRun(`${labels.github}: `, { size: 16.5, color: TEXT_MUTED }, isAr));
    line2Runs.push(makeDocxRun(githubUrl, { size: 16.5, color: TEXT_MUTED, forceLtr: true }, isAr));
  }
  children.push(
    makeDocxPara(
      line2Runs.length ? line2Runs : [makeDocxRun("", { size: 8 }, isAr)],
      {
        spacing: { after: 80 },
        border: {
          bottom: { color: ACCENT_DARK, space: 5, style: BorderStyle.SINGLE, size: 12 },
        },
      },
      isAr
    )
  );

  // Professional Summary
  if (summary) {
    children.push(makeDocxHeading(labels.summary, isAr));
    children.push(
      makeDocxPara(
        [makeDocxRun(summary, { size: 17.5, color: TEXT_DARK }, isAr)],
        { spacing: { after: 55, line: 255 } },
        isAr
      )
    );
  }

  // Technical Skills (comma-separated keywords)
  if (skills.length) {
    children.push(makeDocxHeading(labels.skills, isAr));
    const sep = isAr ? "، " : ", ";
    children.push(
      makeDocxPara(
        [makeDocxRun(skills.join(sep), { size: 17, color: TEXT_DARK }, isAr)],
        { spacing: { after: 55, line: 255 } },
        isAr
      )
    );
  }

  // Work Experience
  if (experiences.length) {
    children.push(makeDocxHeading(labels.experience, isAr));
    for (const exp of experiences) {
      children.push(
        makeDocxPara(
          [makeDocxRun(exp.role, { bold: true, size: 18, color: TEXT_DARK }, isAr)],
          { spacing: { before: 70, after: 18 }, keepNext: true },
          isAr
        )
      );
      const metaRuns = [];
      if (exp.company) metaRuns.push(makeDocxRun(exp.company, { bold: true, size: 16.5, color: TEXT_MUTED }, isAr));
      if (exp.date) {
        if (metaRuns.length) metaRuns.push(makeDocxRun("  |  ", { size: 16.5, color: BORDER_COLOR }, isAr));
        const dateIsRtl = isAr && exp.date.includes("حتى الآن");
        metaRuns.push(makeDocxRun(exp.date, { bold: true, size: 16.5, color: TEXT_MUTED, forceLtr: !dateIsRtl }, isAr));
      }
      if (metaRuns.length) {
        children.push(makeDocxPara(metaRuns, { spacing: { after: 22 }, keepNext: true }, isAr));
      }
      if (exp.description) {
        children.push(
          makeDocxPara(
            [makeDocxRun(exp.description, { size: 16.5, color: TEXT_DARK }, isAr)],
            { spacing: { after: 24, line: 240 } },
            isAr
          )
        );
      }
      for (const ach of exp.achievements) {
        children.push(
          makeDocxPara(
            [
              makeDocxRun("- ", { size: 16.5, color: TEXT_MUTED }, isAr),
              makeDocxRun(ach, { size: 16.5, color: TEXT_DARK }, isAr),
            ],
            {
              spacing: { after: 18, line: 235 },
              indent: isAr ? { right: 200 } : { left: 200 },
            },
            isAr
          )
        );
      }
    }
  }

  // Education
  if (education?.text) {
    children.push(makeDocxHeading(labels.education, isAr));
    const eduRuns = [makeDocxRun(education.text, { size: 17.5, color: TEXT_DARK }, isAr)];
    if (education.gpa) {
      eduRuns.push(makeDocxRun(" (", { size: 17.5, color: TEXT_DARK }, isAr));
      eduRuns.push(makeDocxRun(education.gpa, { size: 17.5, color: TEXT_DARK, forceLtr: true }, isAr));
      eduRuns.push(makeDocxRun(")", { size: 17.5, color: TEXT_DARK }, isAr));
    }
    children.push(
      makeDocxPara(
        eduRuns,
        { spacing: { after: 55, line: 250 } },
        isAr
      )
    );
  }

  // Certifications
  if (certifications.length) {
    children.push(makeDocxHeading(labels.certifications, isAr));
    for (const cert of certifications) {
      const runs = [
        makeDocxRun("- ", { size: 17, color: TEXT_MUTED }, isAr),
        makeDocxRun(cert.title, { bold: true, size: 17, color: TEXT_DARK }, isAr),
      ];
      if (cert.issuer) runs.push(makeDocxRun(` - ${cert.issuer}`, { size: 16.5, color: TEXT_MUTED }, isAr));
      if (cert.date) runs.push(makeDocxRun(` (${cert.date})`, { size: 16.5, color: TEXT_MUTED, forceLtr: true }, isAr));
      children.push(makeDocxPara(runs, { spacing: { after: 28, line: 240 } }, isAr));
    }
  }

  // Languages
  if (languages.length) {
    children.push(makeDocxHeading(labels.languages, isAr));
    const sep = isAr ? "، " : ", ";
    const langText = languages
      .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
      .join(sep);
    children.push(
      makeDocxPara(
        [makeDocxRun(langText, { size: 17.5, color: TEXT_DARK }, isAr)],
        { spacing: { after: 55 } },
        isAr
      )
    );
  }

  // Projects
  if (projects.length) {
    children.push(makeDocxHeading(labels.projects, isAr));
    for (const proj of projects) {
      children.push(
        makeDocxPara(
          [makeDocxRun(proj.title, { bold: true, size: 17.5, color: TEXT_DARK }, isAr)],
          { spacing: { before: 60, after: 18 }, keepNext: true },
          isAr
        )
      );
      if (proj.description) {
        children.push(
          makeDocxPara(
            [makeDocxRun(proj.description, { size: 16.5, color: TEXT_DARK }, isAr)],
            { spacing: { after: 18, line: 235 } },
            isAr
          )
        );
      }
      if (proj.techs.length) {
        children.push(
          makeDocxPara(
            [
              makeDocxRun(`${labels.techUsed}: `, { bold: true, size: 16, color: TEXT_MUTED }, isAr),
              makeDocxRun(proj.techs.join(", "), { size: 16, color: TEXT_MUTED, forceLtr: true }, isAr),
            ],
            { spacing: { after: 24 } },
            isAr
          )
        );
      }
    }
  }

  const doc = new Document({
    creator: fullName,
    title: fullName,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips
              height: 16838, // A4 height in twips
            },
            margin: {
              top: 560,
              bottom: 560,
              left: 680,
              right: 680,
            },
          },
          bidi: isAr,
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
