"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  FileCheck2,
  FileText,
  FileType2,
  Loader2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getAtsFilename } from "@/lib/atsFilename";

const ATS_FORMATS = [
  {
    id: "pdf",
    label: "PDF",
    descAr: "نص حقيقي قابل للتحديد والنسخ والبحث",
    descEn: "Real selectable & searchable text PDF",
    Icon: FileText,
  },
  {
    id: "docx",
    label: "DOCX",
    descAr: "ملف Word نظيف عمود واحد لـ ATS",
    descEn: "Clean single-column ATS Word file",
    Icon: FileType2,
  },
];

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Independent ATS CV export dropdown.
 * Downloads TRUE text-based PDF or single-column DOCX from /api/export?type=ats.
 * Never uses html2canvas or image conversion. Only offers PDF and DOCX.
 */
export default function AtsExportDropdown({ buttonLabel, fullWidthMobile = false }) {
  const { data, lang: siteLang, showToast } = useApp();
  const isSiteAr = siteLang === "ar";

  const [open, setOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState(siteLang === "en" ? "en" : "ar");
  const [exportingFormat, setExportingFormat] = useState(null);

  const rootRef = useRef(null);

  useEffect(() => {
    setSelectedLang(siteLang === "en" ? "en" : "ar");
  }, [siteLang]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const startAtsExport = async (format) => {
    if (exportingFormat) return;
    setExportingFormat(format);

    try {
      const res = await fetch(
        `/api/export?type=ats&lang=${encodeURIComponent(selectedLang)}&format=${encodeURIComponent(format)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        throw new Error(`ATS export failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/i);
      const filename = match?.[1] || getAtsFilename(selectedLang, format, data);

      triggerBlobDownload(blob, filename);

      const langLabel =
        selectedLang === "ar" ? (isSiteAr ? "بالعربي" : "Arabic") : "English";
      showToast(
        isSiteAr
          ? `تم تحميل سيرة ATS (${langLabel} • ${format.toUpperCase()}) بنجاح ✓`
          : `ATS CV (${langLabel} • ${format.toUpperCase()}) downloaded ✓`,
        "success"
      );
      setOpen(false);
    } catch (err) {
      console.error("ATS download error:", err);
      showToast(
        isSiteAr
          ? "تعذر إنشاء نسخة ATS. يرجى المحاولة مجدداً."
          : "Failed to generate ATS CV. Please try again.",
        "error"
      );
    } finally {
      setExportingFormat(null);
    }
  };

  const label =
    buttonLabel || (isSiteAr ? "تحميل سيفي ATS" : "Download ATS CV");

  return (
    <div ref={rootRef} className={`relative ${fullWidthMobile ? "block w-full sm:inline-block sm:w-auto" : "inline-block"}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-accent/45 bg-accent/10 px-5 py-3 text-sm font-bold text-accent backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent/20 dark:text-accent ${fullWidthMobile ? "w-full sm:w-auto" : ""}`}
      >
        {exportingFormat ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <FileCheck2 className="h-4 w-4 shrink-0" />
        )}
        <span className="truncate">{label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          dir={isSiteAr ? "rtl" : "ltr"}
          role="menu"
          className="glass-panel-strong absolute start-0 top-full z-50 mt-2.5 w-full max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-accent/40 bg-white/95 p-3 shadow-2xl animate-zoom-in dark:bg-page/95 sm:w-72"
        >
          <p className="mb-2.5 text-[11px] leading-relaxed text-soft dark:text-soft">
            {isSiteAr
              ? "نسخة ATS متوافقة مع أنظمة التوظيف: عمود واحد، نص قابل للنسخ والبحث، بدون صور أو جداول أو نسب."
              : "ATS-ready resume: single column, selectable/searchable text, no photos, tables, or percentages."}
          </p>

          {/* Step 1: Language */}
          <p className="mb-2 text-[11px] font-bold text-soft dark:text-soft">
            {isSiteAr ? "1. اختر اللغة:" : "1. Choose language:"}
          </p>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-soft/20 bg-soft p-1 dark:bg-page">
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => setSelectedLang("ar")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                selectedLang === "ar"
                  ? "bg-accent text-ink shadow-sm"
                  : "text-soft hover:text-soft dark:text-soft dark:hover:text-ink"
              }`}
            >
              عربي (RTL)
            </button>
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => setSelectedLang("en")}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition ${
                selectedLang === "en"
                  ? "bg-accent text-ink shadow-sm"
                  : "text-soft hover:text-soft dark:text-soft dark:hover:text-ink"
              }`}
            >
              English
            </button>
          </div>

          {/* Step 2: Format (PDF and DOCX only) */}
          <p className="mb-2 mt-3.5 text-[11px] font-bold text-soft dark:text-soft">
            {isSiteAr ? "2. اختر صيغة التحميل:" : "2. Choose format:"}
          </p>
          <div className="space-y-1.5">
            {ATS_FORMATS.map(({ id, label: fmtLabel, descAr, descEn, Icon }) => {
              const busy = exportingFormat === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={Boolean(exportingFormat)}
                  onClick={() => startAtsExport(id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-soft/15 bg-white/80 px-3 py-2 text-start transition hover:border-accent/60 hover:bg-accent/10 disabled:opacity-60 dark:bg-page/90 dark:hover:border-accent/60 dark:hover:bg-accent/10"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent dark:text-accent">
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-extrabold text-soft dark:text-ink"
                      >
                        {fmtLabel}
                      </span>
                      {busy ? (
                        <span className="text-[10px] font-semibold text-accent dark:text-accent">
                          {isSiteAr ? "جاري التجهيز..." : "Generating..."}
                        </span>
                      ) : null}
                    </div>
                    <span className="block text-[10px] text-soft dark:text-soft">
                      {isSiteAr ? descAr : descEn}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
