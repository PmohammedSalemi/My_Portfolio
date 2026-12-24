"use client";

import { Plus, Trash2, FileText } from "lucide-react";
import ExportDropdown from "@/components/ui/ExportDropdown";
import AtsExportDropdown from "@/components/ui/AtsExportDropdown";

const inputCls =
  "w-full rounded-xl border border-slate-500/30 bg-navy-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition focus:border-gold focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold text-slate-300";

export default function CvTab({ draft, mutateDraft, lang }) {
  const isAr = lang === "ar";
  const cv = draft.cv || {};

  const updateCv = (fn) => {
    mutateDraft((d) => {
      if (!d.cv) d.cv = {};
      fn(d.cv);
    });
  };

  const highlightsAr = Array.isArray(cv.highlights?.ar) ? cv.highlights.ar.join("\n") : "";
  const highlightsEn = Array.isArray(cv.highlights?.en) ? cv.highlights.en.join("\n") : "";
  const languages = Array.isArray(cv.languages) ? cv.languages : [];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <FileText className="h-5 w-5 text-gold" />
              <span>{isAr ? "بيانات السيرة الذاتية وملف الأعمال" : "CV & Portfolio Export Data"}</span>
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {isAr
                ? "نفس هذه البيانات تُستخدم تلقائياً عند تحميل السيفي أو البورتفوليو بجميع الصيغ (PDF / DOCX / PNG) وبالعربي والإنجليزي."
                : "These exact fields power the downloaded CV and Portfolio files across PDF, DOCX, and PNG in both Arabic and English."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ExportDropdown
              type="cv"
              variant="gold"
              buttonLabel={isAr ? "تجربة تحميل السيفي" : "Test CV Export"}
            />
            <AtsExportDropdown
              buttonLabel={isAr ? "تجربة سيفي ATS" : "Test ATS CV"}
            />
            <ExportDropdown
              type="portfolio"
              variant="blue"
              buttonLabel={isAr ? "تجربة تحميل البورتفوليو" : "Test Portfolio Export"}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>{isAr ? "الاسم في السيفي (عربي)" : "CV Name (Arabic)"}</label>
            <input
              className={inputCls}
              value={cv.fullName?.ar || ""}
              onChange={(e) => updateCv((c) => { c.fullName = { ...c.fullName, ar: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "الاسم في السيفي (إنجليزي)" : "CV Name (English)"}</label>
            <input
              dir="ltr"
              className={inputCls}
              value={cv.fullName?.en || ""}
              onChange={(e) => updateCv((c) => { c.fullName = { ...c.fullName, en: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "المسمى الوظيفي (عربي)" : "Job Title (Arabic)"}</label>
            <input
              className={inputCls}
              value={cv.jobTitle?.ar || ""}
              onChange={(e) => updateCv((c) => { c.jobTitle = { ...c.jobTitle, ar: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "المسمى الوظيفي (إنجليزي)" : "Job Title (English)"}</label>
            <input
              dir="ltr"
              className={inputCls}
              value={cv.jobTitle?.en || ""}
              onChange={(e) => updateCv((c) => { c.jobTitle = { ...c.jobTitle, en: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "المؤهل العلمي / التعليم (عربي)" : "Education (Arabic)"}</label>
            <input
              className={inputCls}
              value={cv.education?.ar || ""}
              onChange={(e) => updateCv((c) => { c.education = { ...c.education, ar: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "المؤهل العلمي / التعليم (إنجليزي)" : "Education (English)"}</label>
            <input
              dir="ltr"
              className={inputCls}
              value={cv.education?.en || ""}
              onChange={(e) => updateCv((c) => { c.education = { ...c.education, en: e.target.value }; })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>{isAr ? "رابط LinkedIn (يظهر نصاً كاملاً في أعلى نسخة ATS)" : "LinkedIn URL (shown as plain text in ATS header)"}</label>
            <input
              dir="ltr"
              placeholder="https://www.linkedin.com/in/your-username"
              className={inputCls}
              value={draft.personalInfo?.socials?.linkedin?.url || ""}
              onChange={(e) =>
                mutateDraft((d) => {
                  const val = e.target.value.trim();
                  if (!d.personalInfo) d.personalInfo = {};
                  if (!d.personalInfo.socials) d.personalInfo.socials = {};
                  d.personalInfo.socials.linkedin = {
                    ...(d.personalInfo.socials.linkedin || {}),
                    url: val,
                    handle: val,
                    isPlaceholder: !val || /YOUR_/i.test(val),
                  };
                })
              }
            />
            <p className="mt-1 text-[11px] text-slate-400">
              {isAr
                ? "مرتبط مباشرةً بحساب LinkedIn في تبويب الملف الشخصي. إذا تركته كقيمة مؤقتة (YOUR_LINKEDIN_USERNAME) فلن يُطبع نصاً وهمياً في السيفي."
                : "Synced with the Profile tab. Placeholder values (YOUR_LINKEDIN_USERNAME) are omitted until you enter your real URL."}
            </p>
          </div>
          <div>
            <label className={labelCls}>{isAr ? "النبذة المهنية للسيفي (عربي)" : "CV Summary (Arabic)"}</label>
            <textarea
              rows={4}
              className={inputCls}
              value={cv.summary?.ar || ""}
              onChange={(e) => updateCv((c) => { c.summary = { ...c.summary, ar: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "النبذة المهنية للسيفي (إنجليزي)" : "CV Summary (English)"}</label>
            <textarea
              rows={4}
              dir="ltr"
              className={inputCls}
              value={cv.summary?.en || ""}
              onChange={(e) => updateCv((c) => { c.summary = { ...c.summary, en: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "مقدمة ملف البورتفوليو (عربي)" : "Portfolio Intro (Arabic)"}</label>
            <textarea
              rows={3}
              className={inputCls}
              value={cv.portfolioSummary?.ar || ""}
              onChange={(e) => updateCv((c) => { c.portfolioSummary = { ...c.portfolioSummary, ar: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "مقدمة ملف البورتفوليو (إنجليزي)" : "Portfolio Intro (English)"}</label>
            <textarea
              rows={3}
              dir="ltr"
              className={inputCls}
              value={cv.portfolioSummary?.en || ""}
              onChange={(e) => updateCv((c) => { c.portfolioSummary = { ...c.portfolioSummary, en: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>
              {isAr ? "أبرز الإنجازات في السيفي — عربي (سطر لكل نقطة)" : "CV Highlights — Arabic (one per line)"}
            </label>
            <textarea
              rows={4}
              className={inputCls}
              value={highlightsAr}
              onChange={(e) =>
                updateCv((c) => {
                  c.highlights = {
                    ...c.highlights,
                    ar: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                  };
                })
              }
            />
          </div>
          <div>
            <label className={labelCls}>
              {isAr ? "أبرز الإنجازات في السيفي — إنجليزي (سطر لكل نقطة)" : "CV Highlights — English (one per line)"}
            </label>
            <textarea
              rows={4}
              dir="ltr"
              className={inputCls}
              value={highlightsEn}
              onChange={(e) =>
                updateCv((c) => {
                  c.highlights = {
                    ...c.highlights,
                    en: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                  };
                })
              }
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "تذييل الملف (عربي)" : "Footer Note (Arabic)"}</label>
            <input
              className={inputCls}
              value={cv.footerNote?.ar || ""}
              onChange={(e) => updateCv((c) => { c.footerNote = { ...c.footerNote, ar: e.target.value }; })}
            />
          </div>
          <div>
            <label className={labelCls}>{isAr ? "تذييل الملف (إنجليزي)" : "Footer Note (English)"}</label>
            <input
              dir="ltr"
              className={inputCls}
              value={cv.footerNote?.en || ""}
              onChange={(e) => updateCv((c) => { c.footerNote = { ...c.footerNote, en: e.target.value }; })}
            />
          </div>
        </div>

        {/* Display Options */}
        <div className="mt-6 border-t border-slate-500/20 pt-5">
          <h3 className="mb-3 text-sm font-bold text-gold">
            {isAr ? "خيارات العرض في السيفي" : "CV Display Options"}
          </h3>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200">
            {[
              ["showProfilePhoto", isAr ? "إظهار الصورة الشخصية" : "Show profile photo"],
              ["showHighlights", isAr ? "إظهار أبرز الإنجازات" : "Show highlights"],
              ["showProjects", isAr ? "إظهار المشاريع المختارة" : "Show projects"],
              ["showCertificates", isAr ? "إظهار الشهادات" : "Show certificates"],
            ].map(([key, label]) => (
              <label key={key} className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cv[key] !== false}
                  onChange={(e) => updateCv((c) => { c[key] = e.target.checked; })}
                  className="h-4 w-4 accent-gold"
                />
                <span>{label}</span>
              </label>
            ))}

            <div className="flex items-center gap-2">
              <span className="text-slate-300">
                {isAr ? "عدد المشاريع في السيفي:" : "Projects in CV:"}
              </span>
              <input
                type="number"
                min={1}
                max={20}
                value={cv.selectedProjectsCount ?? 6}
                onChange={(e) =>
                  updateCv((c) => {
                    c.selectedProjectsCount = Math.max(1, Math.min(20, Number(e.target.value) || 4));
                  })
                }
                className="w-16 rounded-lg border border-slate-500/30 bg-navy-950 px-2 py-1 text-center font-mono text-xs text-gold"
              />
            </div>
          </div>
        </div>

        {/* Languages */}
        <div className="mt-6 border-t border-slate-500/20 pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-gold">
              {isAr ? "اللغات في السيفي" : "Languages"}
            </h3>
            <button
              type="button"
              onClick={() =>
                updateCv((c) => {
                  c.languages = Array.isArray(c.languages) ? c.languages : [];
                  c.languages.push({
                    name: { ar: "", en: "" },
                    level: { ar: "", en: "" },
                  });
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-gold/15 px-3 py-1.5 text-xs font-bold text-gold hover:bg-gold hover:text-navy-950"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isAr ? "إضافة لغة" : "Add Language"}</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {languages.map((item, idx) => (
              <div
                key={idx}
                className="grid items-center gap-2 rounded-xl border border-slate-500/20 bg-navy-950/60 p-3 sm:grid-cols-9"
              >
                <input
                  className={`${inputCls} sm:col-span-2`}
                  placeholder={isAr ? "اللغة (عربي)" : "Language (AR)"}
                  value={item.name?.ar || ""}
                  onChange={(e) =>
                    updateCv((c) => {
                      c.languages[idx].name = { ...c.languages[idx].name, ar: e.target.value };
                    })
                  }
                />
                <input
                  dir="ltr"
                  className={`${inputCls} sm:col-span-2`}
                  placeholder="Language (EN)"
                  value={item.name?.en || ""}
                  onChange={(e) =>
                    updateCv((c) => {
                      c.languages[idx].name = { ...c.languages[idx].name, en: e.target.value };
                    })
                  }
                />
                <input
                  className={`${inputCls} sm:col-span-2`}
                  placeholder={isAr ? "المستوى (عربي)" : "Level (AR)"}
                  value={item.level?.ar || ""}
                  onChange={(e) =>
                    updateCv((c) => {
                      c.languages[idx].level = { ...c.languages[idx].level, ar: e.target.value };
                    })
                  }
                />
                <input
                  dir="ltr"
                  className={`${inputCls} sm:col-span-2`}
                  placeholder="Level (EN)"
                  value={item.level?.en || ""}
                  onChange={(e) =>
                    updateCv((c) => {
                      c.languages[idx].level = { ...c.languages[idx].level, en: e.target.value };
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    updateCv((c) => {
                      c.languages.splice(idx, 1);
                    })
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
