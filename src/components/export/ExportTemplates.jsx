"use client";

import React from "react";
import { getLocalizedText, getToolName, isPureLatinText } from "@/lib/toolIcons";
import { normalizeExportImageSrc } from "@/lib/portfolioDefaults";

export const A4_WIDTH = 794; // exact A4 width at 96 DPI
export const A4_HEIGHT = 1123; // exact A4 height at 96 DPI (2480 x 3508 at 300 DPI)

function getLabels(lang) {
  if (lang === "ar") {
    return {
      cvBadge: "السيرة الذاتية",
      portfolioBadge: "ملف الأعمال (البورتفوليو)",
      summary: "النبذة المهنية",
      portfolioIntro: "النبذة ومقدمة ملف الأعمال",
      education: "المؤهل العلمي",
      highlights: "أبرز الإنجازات والملخص",
      skills: "المهارات التقنية والتجارية",
      tools: "الأدوات التي أتقنها",
      experience: "الخبرات المهنية وإنجازاتها",
      achievements: "أبرز الإنجازات",
      projects: "المشاريع والأعمال المختارة",
      tech: "التقنيات",
      projectHighlights: "أبرز المزايا",
      certificates: "الشهادات والدورات",
      testimonials: "آراء العملاء والشركاء",
      languages: "اللغات",
      contact: "بيانات التواصل",
      location: "الموقع",
      email: "البريد الإلكتروني",
      whatsapp: "واتساب",
      page: "صفحة",
      of: "من",
      live: "معاينة",
      code: "الكود",
      yearsExp: "سنوات خبرة",
      projectsStat: "مشروعاً",
      skillsStat: "مهارة",
      toolsStat: "أداة",
      certsStat: "شهادات",
    };
  }
  return {
    cvBadge: "CURRICULUM VITAE",
    portfolioBadge: "PORTFOLIO",
    summary: "Professional Summary",
    portfolioIntro: "About & Portfolio Overview",
    education: "Education",
    highlights: "Key Highlights",
    skills: "Technical & Business Skills",
    tools: "Tools I Master",
    experience: "Experience & Achievements",
    achievements: "Key Achievements",
    projects: "Selected Projects",
    tech: "Technologies",
    projectHighlights: "Key Highlights",
    certificates: "Certificates & Courses",
    testimonials: "Client & Partner Testimonials",
    languages: "Languages",
    contact: "Contact Information",
    location: "Location",
    email: "Email",
    whatsapp: "WhatsApp",
    page: "Page",
    of: "of",
    live: "Live",
    code: "Code",
    yearsExp: "Years Exp.",
    projectsStat: "Projects",
    skillsStat: "Skills",
    toolsStat: "Tools",
    certsStat: "Certificates",
  };
}

function getFallbackFontFamily(lang) {
  return lang === "ar"
    ? '"IBM Plex Sans Arabic", "Cairo", "Segoe UI", Tahoma, Arial, sans-serif'
    : '"Inter", "Space Grotesk", "Segoe UI", Arial, sans-serif';
}

function chunkPairs(arr) {
  const rows = [];
  for (let i = 0; i < arr.length; i += 2) {
    rows.push(arr.slice(i, i + 2));
  }
  return rows;
}

function TwoColRow({ items, renderItem, gap = 12, isAr }) {
  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        display: "table",
        width: "100%",
        tableLayout: "fixed",
        borderCollapse: "collapse",
      }}
    >
      <div style={{ display: "table-row" }}>
        <div style={{ display: "table-cell", width: "50%", verticalAlign: "top" }}>
          {renderItem(items[0], 0)}
        </div>
        <div style={{ display: "table-cell", width: `${gap}px` }} />
        <div style={{ display: "table-cell", width: "50%", verticalAlign: "top" }}>
          {items[1] ? renderItem(items[1], 1) : null}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ title, isAr, compact = false }) {
  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        display: "table",
        width: "100%",
        borderBottom: "2px solid #d99b1e",
        paddingBottom: "6px",
        marginTop: compact ? "10px" : "14px",
        marginBottom: compact ? "8px" : "10px",
      }}
    >
      <div style={{ display: "table-row" }}>
        <div
          style={{
            display: "table-cell",
            width: "16px",
            verticalAlign: "middle",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "18px",
              borderRadius: "2px",
              backgroundColor: "#1d4ed8",
              display: "block",
            }}
          />
        </div>
        <h2
          style={{
            display: "table-cell",
            verticalAlign: "middle",
            margin: 0,
            fontSize: compact ? "15.5px" : "17px",
            fontWeight: 800,
            color: "#060d1f",
            letterSpacing: "0px",
            lineHeight: 1.4,
            textAlign: isAr ? "right" : "left",
          }}
        >
          {title}
        </h2>
      </div>
    </div>
  );
}

function HeaderBanner({ badge, name, title, education, photoSrc, info, lang, isPortfolio = false }) {
  const isAr = lang === "ar";
  const labels = getLabels(lang);

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        background: "linear-gradient(135deg, #060d1f 0%, #0e1c3d 65%, #1d4ed8 100%)",
        color: "#ffffff",
        padding: isPortfolio ? "32px 36px 26px 36px" : "26px 36px 22px 36px",
        borderBottom: "5px solid #f5c451",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "table", width: "100%", borderCollapse: "collapse" }}>
        <div style={{ display: "table-row" }}>
          <div
            style={{
              display: "table-cell",
              verticalAlign: "middle",
              textAlign: isAr ? "right" : "left",
              paddingLeft: isAr && photoSrc ? "24px" : "0px",
              paddingRight: !isAr && photoSrc ? "24px" : "0px",
            }}
          >
            <div
              style={{
                display: "inline-block",
                backgroundColor: "rgba(245, 196, 81, 0.2)",
                border: "1px solid rgba(245, 196, 81, 0.65)",
                color: "#fde68a",
                fontSize: "11px",
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: "999px",
                marginBottom: "10px",
                letterSpacing: "0px",
                lineHeight: 1.35,
              }}
            >
              {badge}
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: isPortfolio ? "29px" : "26px",
                fontWeight: 800,
                color: "#ffffff",
                lineHeight: 1.35,
                letterSpacing: "0px",
              }}
            >
              {name}
            </h1>
            <p
              style={{
                margin: "6px 0 0 0",
                fontSize: isPortfolio ? "14px" : "13px",
                fontWeight: 600,
                color: "#93c5fd",
                lineHeight: 1.5,
              }}
            >
              {title}
            </p>
            {education ? (
              <p
                style={{
                  margin: "6px 0 0 0",
                  fontSize: "11.5px",
                  color: "#e2e8f0",
                  lineHeight: 1.55,
                }}
              >
                {education}
              </p>
            ) : null}

            <div
              style={{
                marginTop: "12px",
                fontSize: "11.5px",
                color: "#f8fafc",
                lineHeight: 1.7,
              }}
            >
              {info?.location?.[lang] ? (
                <span style={{ display: "inline-block", marginLeft: isAr ? "16px" : "0px", marginRight: isAr ? "0px" : "16px" }}>
                  <strong style={{ color: "#fde68a" }}>{labels.location}: </strong>
                  {info.location[lang]}
                </span>
              ) : null}
              {info?.email ? (
                <span style={{ display: "inline-block", marginLeft: isAr ? "16px" : "0px", marginRight: isAr ? "0px" : "16px" }}>
                  <strong style={{ color: "#fde68a" }}>{labels.email}: </strong>
                  <span dir="ltr">{info.email}</span>
                </span>
              ) : null}
              {info?.whatsappDisplay ? (
                <span style={{ display: "inline-block" }}>
                  <strong style={{ color: "#fde68a" }}>{labels.whatsapp}: </strong>
                  <span dir="ltr">{info.whatsappDisplay}</span>
                </span>
              ) : null}
            </div>
          </div>

          {photoSrc ? (
            <div
              style={{
                display: "table-cell",
                width: isPortfolio ? "120px" : "106px",
                verticalAlign: "middle",
              }}
            >
              <div
                style={{
                  width: isPortfolio ? "118px" : "104px",
                  height: isPortfolio ? "118px" : "104px",
                  borderRadius: "18px",
                  border: "3px solid #f5c451",
                  overflow: "hidden",
                  backgroundColor: "#0e1c3d",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
                }}
              >
                <img
                  src={photoSrc}
                  alt={name}
                  crossOrigin="anonymous"
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/**
 * Built with block + CSS table layout so html2canvas NEVER collapses Arabic
 * text lines or overlaps skill labels with progress bars.
 */
function SkillCategoryCard({ cat, lang }) {
  const isAr = lang === "ar";
  const skills = cat.skills || [];

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        backgroundColor: "#f8fafc",
        border: "1px solid #cbd5e1",
        borderRadius: "10px",
        padding: "13px 15px",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      <div
        style={{
          fontSize: "13px",
          fontWeight: 800,
          color: "#1d4ed8",
          marginBottom: "11px",
          lineHeight: 1.45,
          textAlign: isAr ? "right" : "left",
        }}
      >
        {getLocalizedText(cat.title, lang)}
      </div>

      <div>
        {skills.map((sk, idx) => {
          const label = getLocalizedText(sk.name, lang);
          const safeLevel = Math.max(0, Math.min(100, Number(sk.level) || 0));
          const pureLatin = isPureLatinText(label);

          return (
            <div
              key={`${cat.id}-${idx}`}
              style={{
                display: "block",
                marginBottom: idx === skills.length - 1 ? "0px" : "12px",
              }}
            >
              {/* Row 1: skill name on start side, percentage on opposite side */}
              <div
                style={{
                  display: "table",
                  width: "100%",
                  tableLayout: "fixed",
                  borderCollapse: "collapse",
                  marginBottom: "6px",
                }}
              >
                <div style={{ display: "table-row" }}>
                  <div
                    style={{
                      display: "table-cell",
                      verticalAlign: "top",
                      textAlign: isAr ? "right" : "left",
                      fontSize: "11.5px",
                      fontWeight: 600,
                      lineHeight: 1.5,
                      color: "#1e293b",
                      paddingBottom: "3px",
                      paddingLeft: isAr ? "8px" : "0px",
                      paddingRight: isAr ? "0px" : "8px",
                      wordBreak: "break-word",
                      overflowWrap: "break-word",
                    }}
                  >
                    <span dir={pureLatin ? "ltr" : isAr ? "rtl" : "ltr"}>
                      {label}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "table-cell",
                      width: "44px",
                      verticalAlign: "top",
                      textAlign: isAr ? "left" : "right",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      lineHeight: 1.5,
                      color: "#b45309",
                      whiteSpace: "nowrap",
                      paddingBottom: "3px",
                    }}
                  >
                    <span dir="ltr">{safeLevel}%</span>
                  </div>
                </div>
              </div>

              {/* Row 2: full-width progress bar strictly below the text */}
              <div
                style={{
                  display: "block",
                  position: "relative",
                  width: "100%",
                  height: "7px",
                  backgroundColor: "#e2e8f0",
                  borderRadius: "999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "0px",
                    bottom: "0px",
                    right: isAr ? "0px" : "auto",
                    left: isAr ? "auto" : "0px",
                    width: `${safeLevel}%`,
                    background: isAr
                      ? "linear-gradient(270deg, #1d4ed8 0%, #d99b1e 100%)"
                      : "linear-gradient(90deg, #1d4ed8 0%, #d99b1e 100%)",
                    borderRadius: "999px",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExperienceCard({ exp, lang, isAr }) {
  const labels = getLabels(lang);
  const achs = Array.isArray(exp.achievements?.[lang]) ? exp.achievements[lang] : [];
  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        backgroundColor: "#f8fafc",
        borderRadius: "8px",
        padding: "11px 16px",
        border: "1px solid #e2e8f0",
        borderRightWidth: isAr ? "4px" : "1px",
        borderLeftWidth: isAr ? "1px" : "4px",
        borderRightColor: isAr ? "#d99b1e" : "#e2e8f0",
        borderLeftColor: isAr ? "#e2e8f0" : "#d99b1e",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      <div style={{ display: "table", width: "100%", borderCollapse: "collapse" }}>
        <div style={{ display: "table-row" }}>
          <h3
            style={{
              display: "table-cell",
              verticalAlign: "middle",
              margin: 0,
              fontSize: "13px",
              fontWeight: 800,
              color: "#060d1f",
              lineHeight: 1.45,
              textAlign: isAr ? "right" : "left",
            }}
          >
            {getLocalizedText(exp.role, lang)}
          </h3>
          <div
            style={{
              display: "table-cell",
              width: "104px",
              verticalAlign: "middle",
              textAlign: isAr ? "left" : "right",
            }}
          >
            <span
              dir="ltr"
              style={{
                display: "inline-block",
                fontSize: "10.5px",
                fontWeight: 700,
                color: "#b45309",
                backgroundColor: "#fef3c7",
                padding: "3px 9px",
                borderRadius: "999px",
                whiteSpace: "nowrap",
                lineHeight: 1.3,
              }}
            >
              {getLocalizedText(exp.date, lang)}
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          fontSize: "11.5px",
          fontWeight: 700,
          color: "#1d4ed8",
          marginTop: "4px",
          lineHeight: 1.45,
          textAlign: isAr ? "right" : "left",
        }}
      >
        {getLocalizedText(exp.company, lang)}
      </div>

      {getLocalizedText(exp.description, lang) ? (
        <p
          style={{
            margin: "6px 0 0 0",
            fontSize: "11.5px",
            color: "#334155",
            lineHeight: 1.65,
            textAlign: isAr ? "right" : "left",
          }}
        >
          {getLocalizedText(exp.description, lang)}
        </p>
      ) : null}

      {achs.length > 0 ? (
        <div style={{ marginTop: "7px", textAlign: isAr ? "right" : "left" }}>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "#060d1f", marginBottom: "4px", lineHeight: 1.4 }}>
            {labels.achievements}:
          </div>
          {achs.map((a, i) => (
            <div
              key={i}
              style={{
                display: "table",
                width: "100%",
                marginBottom: i === achs.length - 1 ? "0px" : "3px",
              }}
            >
              <div style={{ display: "table-row" }}>
                <span
                  style={{
                    display: "table-cell",
                    width: "14px",
                    verticalAlign: "top",
                    color: "#059669",
                    fontWeight: 800,
                    fontSize: "11px",
                    lineHeight: 1.55,
                  }}
                >
                  •
                </span>
                <span
                  style={{
                    display: "table-cell",
                    verticalAlign: "top",
                    fontSize: "11px",
                    color: "#334155",
                    lineHeight: 1.55,
                    textAlign: isAr ? "right" : "left",
                  }}
                >
                  {String(a).replace(/^[-•]\s*/, "")}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ProjectCard({ project, lang, isPortfolio = false }) {
  const isAr = lang === "ar";
  const labels = getLabels(lang);
  const imgSrc = normalizeExportImageSrc(project.image);
  const highlights = Array.isArray(project.highlights?.[lang]) ? project.highlights[lang] : [];

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        border: "1px solid #cbd5e1",
        borderRadius: "12px",
        padding: isPortfolio ? "13px" : "11px 14px",
        backgroundColor: "#f8fafc",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      <div style={{ display: "table", width: "100%", borderCollapse: "collapse" }}>
        <div style={{ display: "table-row" }}>
          {isPortfolio && imgSrc ? (
            <div
              style={{
                display: "table-cell",
                width: "162px",
                verticalAlign: "top",
                paddingLeft: isAr ? "14px" : "0px",
                paddingRight: isAr ? "0px" : "14px",
              }}
            >
              <div
                style={{
                  width: "148px",
                  height: "108px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#e2e8f0",
                }}
              >
                <img
                  src={imgSrc}
                  alt={getLocalizedText(project.title, lang)}
                  crossOrigin="anonymous"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
            </div>
          ) : null}

          <div style={{ display: "table-cell", verticalAlign: "top" }}>
            <div style={{ display: "table", width: "100%", borderCollapse: "collapse" }}>
              <div style={{ display: "table-row" }}>
                <h3
                  style={{
                    display: "table-cell",
                    verticalAlign: "middle",
                    margin: 0,
                    fontSize: isPortfolio ? "13.5px" : "12.5px",
                    fontWeight: 800,
                    color: "#060d1f",
                    lineHeight: 1.45,
                    textAlign: isAr ? "right" : "left",
                  }}
                >
                  {getLocalizedText(project.title, lang)}
                </h3>
                {project.category ? (
                  <div
                    style={{
                      display: "table-cell",
                      width: "80px",
                      verticalAlign: "middle",
                      textAlign: isAr ? "left" : "right",
                    }}
                  >
                    <span
                      dir="ltr"
                      style={{
                        display: "inline-block",
                        fontSize: "9.5px",
                        fontWeight: 700,
                        color: "#1d4ed8",
                        backgroundColor: "#dbeafe",
                        padding: "2px 8px",
                        borderRadius: "6px",
                        textTransform: "uppercase",
                        whiteSpace: "nowrap",
                        lineHeight: 1.3,
                      }}
                    >
                      {project.category}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            <p
              style={{
                margin: "6px 0 0 0",
                fontSize: isPortfolio ? "11.5px" : "11px",
                color: "#334155",
                lineHeight: 1.6,
                textAlign: isAr ? "right" : "left",
              }}
            >
              {isPortfolio
                ? getLocalizedText(project.fullDesc, lang) || getLocalizedText(project.shortDesc, lang)
                : getLocalizedText(project.shortDesc, lang)}
            </p>

            {isPortfolio && highlights.length > 0 ? (
              <div style={{ marginTop: "7px" }}>
                {chunkPairs(highlights).map((pair, rowIdx) => (
                  <div key={rowIdx} style={{ marginBottom: "3px" }}>
                    <TwoColRow
                      items={pair}
                      isAr={isAr}
                      gap={10}
                      renderItem={(h) => (
                        <div style={{ fontSize: "10.5px", color: "#334155", lineHeight: 1.5, textAlign: isAr ? "right" : "left" }}>
                          <span style={{ color: "#059669", fontWeight: 700 }}>✓ </span>
                          {h}
                        </div>
                      )}
                    />
                  </div>
                ))}
              </div>
            ) : null}

            {(project.technologies || []).length > 0 ? (
              <div
                style={{
                  marginTop: "7px",
                  fontSize: "10.5px",
                  color: "#1d4ed8",
                  fontWeight: 700,
                  lineHeight: 1.5,
                  textAlign: isAr ? "right" : "left",
                }}
              >
                <span>{labels.tech}: </span>
                <span dir="ltr" style={{ color: "#475569", fontWeight: 500 }}>
                  {project.technologies.join(" • ")}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function CertificateCard({ cert, lang, isAr }) {
  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        backgroundColor: "#f8fafc",
        border: "1px solid #cbd5e1",
        borderRadius: "10px",
        padding: "11px 13px",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      <div style={{ display: "table", width: "100%", borderCollapse: "collapse" }}>
        <div style={{ display: "table-row" }}>
          <span
            style={{
              display: "table-cell",
              verticalAlign: "top",
              fontSize: "12px",
              fontWeight: 800,
              color: "#060d1f",
              lineHeight: 1.45,
              textAlign: isAr ? "right" : "left",
            }}
          >
            {getLocalizedText(cert.title, lang)}
          </span>
          <div
            style={{
              display: "table-cell",
              width: "70px",
              verticalAlign: "top",
              textAlign: isAr ? "left" : "right",
            }}
          >
            <span
              dir="ltr"
              style={{
                display: "inline-block",
                backgroundColor: "#fef3c7",
                color: "#b45309",
                fontSize: "10px",
                fontWeight: 700,
                padding: "2px 7px",
                borderRadius: "6px",
                whiteSpace: "nowrap",
              }}
            >
              {cert.badge || cert.date}
            </span>
          </div>
        </div>
      </div>
      <div
        style={{
          fontSize: "11px",
          color: "#475569",
          marginTop: "5px",
          lineHeight: 1.5,
          textAlign: isAr ? "right" : "left",
        }}
      >
        {getLocalizedText(cert.issuer, lang)} • <strong dir="ltr">{cert.date}</strong>
      </div>
    </div>
  );
}

function TestimonialCard({ tm, lang, isAr }) {
  const tmPhoto = normalizeExportImageSrc(tm.photo);
  const rating = tm.rating || 5;
  const stars = "★".repeat(rating) + "☆".repeat(Math.max(0, 5 - rating));

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        backgroundColor: "#fffbeb",
        border: "1px solid #f59e0b",
        borderRadius: "12px",
        padding: "13px 16px",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      <div style={{ display: "table", width: "100%", borderCollapse: "collapse", marginBottom: "8px" }}>
        <div style={{ display: "table-row" }}>
          <div style={{ display: "table-cell", width: "48px", verticalAlign: "middle" }}>
            {tmPhoto ? (
              <img
                src={tmPhoto}
                alt={getLocalizedText(tm.name, lang)}
                crossOrigin="anonymous"
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "999px",
                  objectFit: "cover",
                  border: "2px solid #d99b1e",
                  display: "block",
                }}
              />
            ) : (
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "999px",
                  backgroundColor: "#060d1f",
                  color: "#f5c451",
                  textAlign: "center",
                  lineHeight: "38px",
                  fontWeight: 800,
                  fontSize: "14px",
                }}
              >
                {getLocalizedText(tm.name, lang).slice(0, 1)}
              </div>
            )}
          </div>
          <div style={{ display: "table-cell", verticalAlign: "middle", textAlign: isAr ? "right" : "left" }}>
            <div style={{ fontSize: "12.5px", fontWeight: 800, color: "#060d1f", lineHeight: 1.4 }}>
              {getLocalizedText(tm.name, lang)}
            </div>
            <div style={{ fontSize: "10.5px", color: "#475569", lineHeight: 1.45 }}>
              {getLocalizedText(tm.role, lang)}
            </div>
          </div>
          <div
            style={{
              display: "table-cell",
              width: "90px",
              verticalAlign: "middle",
              textAlign: isAr ? "left" : "right",
            }}
          >
            <span dir="ltr" style={{ color: "#d97706", fontSize: "14px", whiteSpace: "nowrap" }}>
              {stars}
            </span>
          </div>
        </div>
      </div>

      <p
        style={{
          margin: 0,
          fontSize: "11.5px",
          color: "#1e293b",
          lineHeight: 1.7,
          textAlign: isAr ? "right" : "left",
        }}
      >
        “{getLocalizedText(tm.quote, lang)}”
      </p>
    </div>
  );
}

/**
 * Unpaginated stream of atomic blocks measured at runtime by clientExport.js
 * and packed into exact A4 (794 x 1123 CSS px -> 2480 x 3508 px) pages with
 * zero mid-card or mid-text clipping and no orphaned headings.
 */
export function CvExportView({ data, lang }) {
  const isAr = lang === "ar";
  const labels = getLabels(lang);
  const cv = data.cv || {};
  const info = data.personalInfo || {};
  const name = getLocalizedText(cv.fullName, lang) || getLocalizedText(info.name, lang);
  const title = getLocalizedText(cv.jobTitle, lang) || getLocalizedText(info.jobTitle, lang);
  const education = getLocalizedText(cv.education, lang);
  const summary = getLocalizedText(cv.summary, lang);
  const footerNote = getLocalizedText(cv.footerNote, lang) || name;
  const photoSrc = cv.showProfilePhoto !== false ? normalizeExportImageSrc(data.siteConfig?.profileImage) : "";

  const categories = data.skillCategories || [];
  const skillRows = chunkPairs(categories);
  const highlights = Array.isArray(cv.highlights?.[lang]) ? cv.highlights[lang] : [];
  const experiences = data.experiences || [];
  const projects = (data.projects || []).slice(0, Math.max(1, Number(cv.selectedProjectsCount) || 6));
  const certificates = data.certificates || [];
  const certRows = chunkPairs(certificates);
  const languages = cv.languages || [];

  return (
    <div
      data-export-root="true"
      data-export-lang={lang}
      data-export-footer={footerNote}
      dir={isAr ? "rtl" : "ltr"}
      style={{
        width: `${A4_WIDTH}px`,
        backgroundColor: "#ffffff",
        color: "#0f172a",
        fontFamily: getFallbackFontFamily(lang),
        letterSpacing: "0px",
        direction: isAr ? "rtl" : "ltr",
        boxSizing: "border-box",
      }}
    >
      {/* Full-bleed Header Banner */}
      <div data-export-block="true" data-export-full-bleed="true" data-export-gap-after="12">
        <HeaderBanner
          badge={labels.cvBadge}
          name={name}
          title={title}
          education={education}
          photoSrc={photoSrc}
          info={info}
          lang={lang}
        />
      </div>

      {/* Summary */}
      {summary ? (
        <div data-export-block="true" data-export-gap-after="10">
          <SectionTitle title={labels.summary} isAr={isAr} compact />
          <p style={{ margin: 0, fontSize: "12px", lineHeight: 1.75, color: "#1e293b", textAlign: isAr ? "right" : "left" }}>
            {summary}
          </p>
        </div>
      ) : null}

      {/* Highlights */}
      {cv.showHighlights !== false && highlights.length > 0 ? (
        <div data-export-block="true" data-export-gap-after="10">
          <SectionTitle title={labels.highlights} isAr={isAr} compact />
          <div>
            {highlights.map((hl, i) => (
              <div
                key={i}
                style={{
                  display: "table",
                  width: "100%",
                  marginBottom: i === highlights.length - 1 ? "0px" : "5px",
                }}
              >
                <div style={{ display: "table-row" }}>
                  <span
                    style={{
                      display: "table-cell",
                      width: "18px",
                      verticalAlign: "top",
                      color: "#059669",
                      fontWeight: 800,
                      fontSize: "12px",
                      lineHeight: 1.6,
                    }}
                  >
                    ✓
                  </span>
                  <span
                    style={{
                      display: "table-cell",
                      verticalAlign: "top",
                      fontSize: "11.5px",
                      color: "#1e293b",
                      lineHeight: 1.6,
                      textAlign: isAr ? "right" : "left",
                    }}
                  >
                    {hl}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Skills */}
      {skillRows.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.skills} isAr={isAr} compact />
          </div>
          {skillRows.map((row, rowIdx) => (
            <div
              key={`cv-skill-row-${rowIdx}`}
              data-export-block="true"
              data-export-gap-after={rowIdx === skillRows.length - 1 ? "12" : "10"}
            >
              <TwoColRow
                items={row}
                isAr={isAr}
                gap={12}
                renderItem={(cat) => <SkillCategoryCard cat={cat} lang={lang} />}
              />
            </div>
          ))}
        </>
      ) : null}

      {/* Experiences */}
      {experiences.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.experience} isAr={isAr} compact />
          </div>
          {experiences.map((exp, idx) => (
            <div
              key={exp.id}
              data-export-block="true"
              data-export-gap-after={idx === experiences.length - 1 ? "12" : "10"}
            >
              <ExperienceCard exp={exp} lang={lang} isAr={isAr} />
            </div>
          ))}
        </>
      ) : null}

      {/* Selected Projects */}
      {cv.showProjects !== false && projects.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.projects} isAr={isAr} compact />
          </div>
          {projects.map((p, idx) => (
            <div
              key={p.id}
              data-export-block="true"
              data-export-gap-after={idx === projects.length - 1 ? "12" : "9"}
            >
              <ProjectCard project={p} lang={lang} />
            </div>
          ))}
        </>
      ) : null}

      {/* Certificates */}
      {cv.showCertificates !== false && certRows.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.certificates} isAr={isAr} compact />
          </div>
          {certRows.map((row, rowIdx) => (
            <div
              key={`cv-cert-row-${rowIdx}`}
              data-export-block="true"
              data-export-gap-after={rowIdx === certRows.length - 1 ? "12" : "10"}
            >
              <TwoColRow
                items={row}
                isAr={isAr}
                gap={10}
                renderItem={(cert) => <CertificateCard cert={cert} lang={lang} isAr={isAr} />}
              />
            </div>
          ))}
        </>
      ) : null}

      {/* Languages */}
      {languages.length > 0 ? (
        <div data-export-block="true" data-export-gap-after="0">
          <SectionTitle title={labels.languages} isAr={isAr} compact />
          <div style={{ textAlign: isAr ? "right" : "left" }}>
            {languages.map((l, i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  backgroundColor: "#fef3c7",
                  border: "1px solid #f59e0b",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  fontSize: "11.5px",
                  fontWeight: 700,
                  color: "#78350f",
                  lineHeight: 1.4,
                  marginLeft: isAr ? "10px" : "0px",
                  marginRight: isAr ? "0px" : "10px",
                  marginBottom: "6px",
                }}
              >
                {getLocalizedText(l.name, lang)} — {getLocalizedText(l.level, lang)}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ToolMasterCard({ tool, categoryById, lang, isAr }) {
  const label = getToolName(tool, lang);
  const iconSrc =
    tool.iconType === "image" && tool.imageUrl
      ? normalizeExportImageSrc(tool.imageUrl)
      : "";
  const accentColor = tool.color || "#1d4ed8";
  const linkedGroups = (Array.isArray(tool.skillGroupIds) ? tool.skillGroupIds : [])
    .map((id) => categoryById.get(id))
    .filter(Boolean);

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={{
        backgroundColor: "#f8fafc",
        border: "1px solid #cbd5e1",
        borderTop: `3px solid ${accentColor}`,
        borderRadius: "10px",
        padding: "11px 13px",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      {/* Tool header: icon/monogram + name */}
      <div
        style={{
          display: "table",
          width: "100%",
          tableLayout: "fixed",
          borderCollapse: "collapse",
          marginBottom: linkedGroups.length > 0 ? "8px" : "0px",
        }}
      >
        <div style={{ display: "table-row" }}>
          <div
            style={{
              display: "table-cell",
              width: "40px",
              verticalAlign: "middle",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                backgroundColor: "#060d1f",
                border: `1.5px solid ${accentColor}`,
                overflow: "hidden",
                textAlign: "center",
                lineHeight: "29px",
              }}
            >
              {iconSrc ? (
                <img
                  src={iconSrc}
                  alt={label}
                  crossOrigin="anonymous"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    padding: "3px",
                    display: "block",
                    boxSizing: "border-box",
                  }}
                />
              ) : (
                <span
                  dir="ltr"
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    color: accentColor,
                    fontFamily: "monospace",
                  }}
                >
                  {tool.code || String(label).slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
          </div>
          <div
            style={{
              display: "table-cell",
              verticalAlign: "middle",
              textAlign: isAr ? "right" : "left",
              fontSize: "12.5px",
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.35,
              wordBreak: "break-word",
            }}
          >
            <span dir={isPureLatinText(label) ? "ltr" : isAr ? "rtl" : "ltr"}>
              {label}
            </span>
          </div>
        </div>
      </div>

      {/* Linked skill groups loaded dynamically from page structure */}
      {linkedGroups.length > 0 ? (
        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "7px" }}>
          {linkedGroups.map((cat, gIdx) => {
            const groupTitle = getLocalizedText(cat.title, lang);
            const skills = Array.isArray(cat.skills) ? cat.skills : [];
            return (
              <div
                key={`${tool.id || label}-${cat.id}`}
                style={{
                  marginBottom: gIdx === linkedGroups.length - 1 ? "0px" : "7px",
                }}
              >
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 800,
                    color: "#1d4ed8",
                    marginBottom: "3px",
                    lineHeight: 1.35,
                    textAlign: isAr ? "right" : "left",
                  }}
                >
                  {groupTitle}
                </div>
                <div>
                  {skills.map((sk, sIdx) => {
                    const skName = getLocalizedText(sk.name, lang);
                    const safeLevel = Math.max(0, Math.min(100, Number(sk.level) || 0));
                    return (
                      <div
                        key={`${cat.id}-${sIdx}`}
                        style={{
                          display: "table",
                          width: "100%",
                          tableLayout: "fixed",
                          marginBottom: sIdx === skills.length - 1 ? "0px" : "2.5px",
                        }}
                      >
                        <div style={{ display: "table-row" }}>
                          <div
                            style={{
                              display: "table-cell",
                              fontSize: "9.8px",
                              color: "#334155",
                              lineHeight: 1.4,
                              textAlign: isAr ? "right" : "left",
                              wordBreak: "break-word",
                              paddingLeft: isAr ? "6px" : "0px",
                              paddingRight: isAr ? "0px" : "6px",
                            }}
                          >
                            <span dir={isPureLatinText(skName) ? "ltr" : isAr ? "rtl" : "ltr"}>
                              • {skName}
                            </span>
                          </div>
                          <div
                            style={{
                              display: "table-cell",
                              width: "34px",
                              fontSize: "9.5px",
                              fontWeight: 700,
                              color: "#b45309",
                              textAlign: isAr ? "left" : "right",
                              whiteSpace: "nowrap",
                              verticalAlign: "top",
                            }}
                          >
                            <span dir="ltr">{safeLevel}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function PortfolioExportView({ data, lang }) {
  const isAr = lang === "ar";
  const labels = getLabels(lang);
  const cv = data.cv || {};
  const info = data.personalInfo || {};
  const name = getLocalizedText(cv.fullName, lang) || getLocalizedText(info.name, lang);
  const title = getLocalizedText(cv.jobTitle, lang) || getLocalizedText(info.jobTitle, lang);
  const education = getLocalizedText(cv.education, lang);
  const about = getLocalizedText(cv.portfolioSummary, lang) || getLocalizedText(cv.summary, lang);
  const footerNote = getLocalizedText(cv.footerNote, lang) || name;
  const photoSrc = normalizeExportImageSrc(data.siteConfig?.profileImage);

  const categories = data.skillCategories || [];
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const tools = data.masteredTools || [];
  const toolRows = chunkPairs(tools);
  const experiences = data.experiences || [];
  const projects = data.projects || [];
  const certificates = data.certificates || [];
  const certRows = chunkPairs(certificates);
  const testimonials = data.testimonials || [];

  const socials = info.socials || {};
  const activeSocials = Object.entries(socials).filter(
    ([k, v]) => !["email", "whatsapp"].includes(k) && v?.url && !v.isPlaceholder && !v.url.includes("YOUR_")
  );

  const contactItems = [
    { label: labels.location, value: getLocalizedText(info.location, lang), ltr: false },
    { label: labels.email, value: info.email, ltr: true },
    { label: labels.whatsapp, value: info.whatsappDisplay, ltr: true },
    ...activeSocials.map(([key, val]) => ({
      label: key.toUpperCase(),
      value: val.url,
      ltr: true,
    })),
  ];

  return (
    <div
      data-export-root="true"
      data-export-lang={lang}
      data-export-footer={footerNote}
      dir={isAr ? "rtl" : "ltr"}
      style={{
        width: `${A4_WIDTH}px`,
        backgroundColor: "#ffffff",
        color: "#0f172a",
        fontFamily: getFallbackFontFamily(lang),
        letterSpacing: "0px",
        direction: isAr ? "rtl" : "ltr",
        boxSizing: "border-box",
      }}
    >
      {/* Full-bleed Portfolio Cover Banner */}
      <div data-export-block="true" data-export-full-bleed="true" data-export-gap-after="16">
        <HeaderBanner
          badge={labels.portfolioBadge}
          name={name}
          title={title}
          education={education}
          photoSrc={photoSrc}
          info={info}
          lang={lang}
          isPortfolio
        />
      </div>

      {/* KPI Strip */}
      <div data-export-block="true" data-export-gap-after="12">
        <div
          style={{
            display: "table",
            width: "100%",
            tableLayout: "fixed",
            borderCollapse: "collapse",
          }}
        >
          <div style={{ display: "table-row" }}>
            {[
              { val: `${experiences.length}+`, label: labels.yearsExp },
              { val: `${projects.length}`, label: labels.projectsStat },
              { val: `${tools.length}`, label: labels.toolsStat },
              { val: `${certificates.length}`, label: labels.certsStat },
            ].map((st, idx, arr) => (
              <React.Fragment key={st.label}>
                <div
                  style={{
                    display: "table-cell",
                    backgroundColor: "#060d1f",
                    color: "#ffffff",
                    borderRadius: "10px",
                    padding: "11px 8px",
                    textAlign: "center",
                    borderBottom: "3px solid #f5c451",
                    verticalAlign: "middle",
                  }}
                >
                  <div dir="ltr" style={{ fontSize: "21px", fontWeight: 800, color: "#f5c451", lineHeight: 1.2 }}>
                    {st.val}
                  </div>
                  <div style={{ fontSize: "10.5px", color: "#cbd5e1", marginTop: "3px", lineHeight: 1.35 }}>
                    {st.label}
                  </div>
                </div>
                {idx < arr.length - 1 ? <div style={{ display: "table-cell", width: "10px" }} /> : null}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Intro */}
      {about ? (
        <div data-export-block="true" data-export-gap-after="12">
          <SectionTitle title={labels.portfolioIntro} isAr={isAr} />
          <p style={{ margin: 0, fontSize: "12.5px", lineHeight: 1.8, color: "#1e293b", textAlign: isAr ? "right" : "left" }}>
            {about}
          </p>
        </div>
      ) : null}

      {/* Tools I Master (synced automatically from the live page structure; separate Technical & Business Skills section removed) */}
      {toolRows.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.tools} isAr={isAr} />
          </div>
          {toolRows.map((row, rowIdx) => (
            <div
              key={`pf-tool-row-${rowIdx}`}
              data-export-block="true"
              data-export-gap-after={rowIdx === toolRows.length - 1 ? "12" : "10"}
            >
              <TwoColRow
                items={row}
                isAr={isAr}
                gap={10}
                renderItem={(tool) => (
                  <ToolMasterCard
                    tool={tool}
                    categoryById={categoryById}
                    lang={lang}
                    isAr={isAr}
                  />
                )}
              />
            </div>
          ))}
        </>
      ) : null}

      {/* Experiences */}
      {experiences.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.experience} isAr={isAr} />
          </div>
          {experiences.map((exp, idx) => (
            <div
              key={exp.id}
              data-export-block="true"
              data-export-gap-after={idx === experiences.length - 1 ? "12" : "11"}
            >
              <ExperienceCard exp={exp} lang={lang} isAr={isAr} />
            </div>
          ))}
        </>
      ) : null}

      {/* Projects */}
      {projects.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.projects} isAr={isAr} />
          </div>
          {projects.map((p, idx) => (
            <div
              key={p.id}
              data-export-block="true"
              data-export-gap-after={idx === projects.length - 1 ? "12" : "12"}
            >
              <ProjectCard project={p} lang={lang} isPortfolio />
            </div>
          ))}
        </>
      ) : null}

      {/* Certificates */}
      {certRows.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.certificates} isAr={isAr} />
          </div>
          {certRows.map((row, rowIdx) => (
            <div
              key={`pf-cert-row-${rowIdx}`}
              data-export-block="true"
              data-export-gap-after={rowIdx === certRows.length - 1 ? "12" : "10"}
            >
              <TwoColRow
                items={row}
                isAr={isAr}
                gap={10}
                renderItem={(cert) => <CertificateCard cert={cert} lang={lang} isAr={isAr} />}
              />
            </div>
          ))}
        </>
      ) : null}

      {/* Testimonials */}
      {testimonials.length > 0 ? (
        <>
          <div data-export-block="true" data-export-keep-with-next="true" data-export-gap-after="8">
            <SectionTitle title={labels.testimonials} isAr={isAr} />
          </div>
          {testimonials.map((tm, idx) => (
            <div
              key={tm.id}
              data-export-block="true"
              data-export-gap-after={idx === testimonials.length - 1 ? "12" : "10"}
            >
              <TestimonialCard tm={tm} lang={lang} isAr={isAr} />
            </div>
          ))}
        </>
      ) : null}

      {/* Contact */}
      <div data-export-block="true" data-export-gap-after="0">
        <SectionTitle title={labels.contact} isAr={isAr} />
        <div
          style={{
            backgroundColor: "#060d1f",
            color: "#ffffff",
            borderRadius: "14px",
            padding: "18px 22px",
            borderTop: "4px solid #f5c451",
          }}
        >
          {chunkPairs(contactItems).map((pair, rowIdx) => (
            <div key={rowIdx} style={{ marginBottom: rowIdx === chunkPairs(contactItems).length - 1 ? "0px" : "12px" }}>
              <TwoColRow
                items={pair}
                isAr={isAr}
                gap={20}
                renderItem={(item) => (
                  <div style={{ textAlign: isAr ? "right" : "left", fontSize: "12px", lineHeight: 1.55 }}>
                    <div style={{ color: "#fde68a", fontSize: "10.5px", fontWeight: 700 }}>
                      {item.label}
                    </div>
                    <div
                      dir={item.ltr ? "ltr" : isAr ? "rtl" : "ltr"}
                      style={{
                        marginTop: "2px",
                        wordBreak: "break-all",
                        textAlign: isAr ? "right" : "left",
                      }}
                    >
                      {item.value}
                    </div>
                  </div>
                )}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
