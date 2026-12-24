"use client";

import { useEffect } from "react";
import { Printer, X, MapPin, Mail, Phone, Globe } from "lucide-react";
import { useApp } from "@/context/AppContext";

/**
 * Bilingual A4 Resume / CV preview modal with true vector PDF export via print dialog.
 * Supports seamless Arabic RTL shaping and English LTR typography.
 */
export default function CvModal() {
  const { data, cvModalOpen, setCvModalOpen, lang, isRtl, t } = useApp();
  const { personalInfo, skillCategories, experiences, projects, certificates, siteConfig } = data;

  useEffect(() => {
    if (!cvModalOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setCvModalOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [cvModalOpen, setCvModalOpen]);

  if (!cvModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.cvModal.title}
      onClick={() => setCvModalOpen(false)}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-gold/30 bg-white shadow-2xl animate-zoom-in dark:bg-navy-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Action bar (hidden when printing to PDF) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-white/10 dark:bg-navy-950">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.cvModal.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.cvModal.tip}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2 text-xs font-bold text-white shadow-glow-blue transition hover:bg-electric-deep dark:bg-gold dark:text-navy-950 dark:shadow-glow-gold"
            >
              <Printer className="h-4 w-4" />
              <span>{t.cvModal.printButton}</span>
            </button>
            <button
              type="button"
              onClick={() => setCvModalOpen(false)}
              aria-label={t.cvModal.closeButton}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 text-slate-600 transition hover:bg-slate-200 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div
          id="cv-printable-area"
          dir={isRtl ? "rtl" : "ltr"}
          className="overflow-y-auto bg-white p-6 text-slate-900 sm:p-10"
        >
          {/* CV Header */}
          <div className="flex flex-col items-start justify-between gap-5 border-b-2 border-navy-900 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <img
                src={siteConfig.profileImage}
                alt={personalInfo.name[lang]}
                className="h-20 w-20 rounded-2xl border-2 border-amber-500 object-cover"
              />
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#060D1F]">
                  {personalInfo.name[lang]}
                </h1>
                <p className="mt-1 text-sm font-semibold text-[#1D4ED8]">
                  {personalInfo.jobTitle[lang]}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {t.cvModal.educationValue}
                </p>
              </div>
            </div>
            <div className="space-y-1.5 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>{personalInfo.location[lang]}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span dir="ltr">{personalInfo.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span dir="ltr">{personalInfo.whatsappDisplay}</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span dir="ltr">{personalInfo.socials.instagram.handle}</span>
              </div>
            </div>
          </div>

          {/* Summary */}
          <section className="mt-6">
            <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-[#060D1F]">
              {t.cvModal.summaryTitle}
            </h2>
            <p className="text-xs leading-relaxed text-slate-700">
              {t.sections.about.paragraphs[0]} {t.sections.about.paragraphs[2]}
            </p>
          </section>

          {/* Skills */}
          <section className="mt-6">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-[#060D1F]">
              {t.cvModal.skillsTitle}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {skillCategories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className={`rounded-lg border border-slate-200 bg-slate-50 p-3 ${
                    idx === skillCategories.length - 1 && skillCategories.length % 2 === 1
                      ? "sm:col-span-2"
                      : ""
                  }`}
                >
                  <p className="mb-1.5 text-xs font-bold text-[#1D4ED8]">{cat.title[lang]}</p>
                  <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs leading-relaxed text-slate-700">
                    {cat.skills.map((s, sIdx) => {
                      const label = typeof s.name === "string" ? s.name : s.name[lang];
                      const isLatin = /^[\x00-\x7F\s&()+.,/-]+$/.test(label);
                      return (
                        <span key={label} className="inline-flex items-center gap-2">
                          <bdi dir={isLatin ? "ltr" : "auto"}>{label}</bdi>
                          {sIdx < cat.skills.length - 1 ? (
                            <span className="text-slate-300">•</span>
                          ) : null}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section className="mt-6">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-[#060D1F]">
              {t.cvModal.experienceTitle}
            </h2>
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id} className="border-s-2 border-amber-500 ps-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-900">{exp.role[lang]}</h3>
                    <span className="font-mono text-[11px] font-semibold text-[#1D4ED8]">
                      {exp.date[lang]}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-600">{exp.company[lang]}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {exp.description[lang]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Selected Projects + Certs */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <section>
              <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-[#060D1F]">
                {t.cvModal.projectsTitle}
              </h2>
              <ul className="space-y-2 text-xs text-slate-700">
                {projects.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <span className="font-bold text-slate-900">{p.title[lang]}</span> —{" "}
                    <span className="text-[11px] text-slate-500">
                      {p.technologies.join(", ")}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-[#060D1F]">
                {t.cvModal.certsTitle}
              </h2>
              <ul className="space-y-2 text-xs text-slate-700">
                {certificates.map((c) => (
                  <li key={c.id}>
                    <span className="font-bold text-slate-900">{c.title[lang]}</span> (
                    {c.date})
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
