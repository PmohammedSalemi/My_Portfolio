"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { ChevronDown, Download, FileImage, FileText, FileType2, Info, Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

const CvExportView = dynamic(
  () => import("@/components/export/ExportTemplates").then((m) => m.CvExportView),
  { ssr: false }
);
const PortfolioExportView = dynamic(
  () => import("@/components/export/ExportTemplates").then((m) => m.PortfolioExportView),
  { ssr: false }
);

const FORMATS = [
  { id: "pdf", label: "PDF", descAr: "مستند جاهز للطباعة", descEn: "Print-ready document", Icon: FileText },
  { id: "docx", label: "DOCX", descAr: "ملف Word قابل للتعديل", descEn: "Editable Word file", Icon: FileType2 },
  { id: "png", label: "PNG", descAr: "صور A4 عالية الدقة", descEn: "High-res A4 images", Icon: FileImage },
];

const PNG_NOTICE_AR =
  "ملاحظة: سيتم تحميل المحتوى في أكثر من صورة، كل صورة بمقاس A4 ومرقمة بالترتيب";
const PNG_NOTICE_EN =
  "Note: This will download as multiple A4 images, numbered in order";

export default function ExportDropdown({
  type = "cv", // "cv" | "portfolio"
  buttonLabel,
  variant = "gold", // "gold" | "blue"
  fullWidthMobile = false,
}) {
  const { data, lang: siteLang, showToast } = useApp();
  const isSiteAr = siteLang === "ar";

  const [open, setOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState(siteLang === "en" ? "en" : "ar");
  const [pngConfirmOpen, setPngConfirmOpen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState(null); // null | "pdf" | "docx" | "png"
  const [renderTarget, setRenderTarget] = useState(null); // { lang, format, exportData }
  const [mounted, setMounted] = useState(false);

  const rootRef = useRef(null);
  const exportHostRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSelectedLang(siteLang === "en" ? "en" : "ar");
  }, [siteLang]);

  useEffect(() => {
    if (!open) {
      setPngConfirmOpen(false);
      return;
    }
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

  // Run html2canvas/jsPDF once the hidden template has mounted & committed
  useEffect(() => {
    if (!renderTarget || !exportHostRef.current) return;
    let cancelled = false;

    const run = async () => {
      try {
        const { exportRenderedContainer } = await import("@/lib/clientExport");
        const result = await exportRenderedContainer({
          container: exportHostRef.current,
          type,
          lang: renderTarget.lang,
          format: renderTarget.format,
          data: renderTarget.exportData || data,
        });
        if (!cancelled) {
          const docName =
            type === "portfolio"
              ? isSiteAr ? "البورتفوليو" : "Portfolio"
              : isSiteAr ? "السيرة الذاتية" : "CV";
          const langLabel =
            renderTarget.lang === "ar" ? (isSiteAr ? "بالعربي" : "Arabic") : "English";

          if (renderTarget.format === "png") {
            const count = result?.pageCount || 1;
            showToast(
              isSiteAr
                ? `تم تحميل ${docName} (${langLabel} • ${count} صور A4 مرقمة) بنجاح ✓`
                : `${docName} (${langLabel} • ${count} A4 PNG images) downloaded ✓`,
              "success"
            );
          } else {
            showToast(
              isSiteAr
                ? `تم تحميل ${docName} (${langLabel} • ${renderTarget.format.toUpperCase()}) بنجاح ✓`
                : `${docName} (${langLabel} • ${renderTarget.format.toUpperCase()}) downloaded ✓`,
              "success"
            );
          }
          setPngConfirmOpen(false);
          setOpen(false);
        }
      } catch (err) {
        console.error("Export failed:", err);
        if (!cancelled) {
          showToast(
            isSiteAr ? "تعذر إنشاء الملف. يرجى المحاولة مجدداً." : "Export failed. Please try again.",
            "error"
          );
        }
      } finally {
        if (!cancelled) {
          setExportingFormat(null);
          setRenderTarget(null);
        }
      }
    };

    const timer = window.setTimeout(run, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [renderTarget, type, data, isSiteAr, showToast]);

  const startExport = async (format) => {
    if (exportingFormat) return;
    setExportingFormat(format);

    // Pull the latest live portfolio data from /api/content so Tools I Master
    // and all page edits are always synced automatically on download.
    let latestData = data;
    try {
      const liveRes = await fetch("/api/content", { cache: "no-store" });
      if (liveRes.ok) {
        const liveJson = await liveRes.json();
        if (liveJson && typeof liveJson === "object" && liveJson.personalInfo) {
          latestData = liveJson;
        }
      }
    } catch {
      // Offline / transient fallback: keep current page data
    }

    if (format === "docx") {
      try {
        const { downloadDocxFile } = await import("@/lib/clientExport");
        await downloadDocxFile({ type, lang: selectedLang, data: latestData });
        const docName =
          type === "portfolio"
            ? isSiteAr ? "البورتفوليو" : "Portfolio"
            : isSiteAr ? "السيرة الذاتية" : "CV";
        const langLabel = selectedLang === "ar" ? (isSiteAr ? "بالعربي" : "Arabic") : "English";
        showToast(
          isSiteAr
            ? `تم تحميل ${docName} (${langLabel} • DOCX) بنجاح ✓`
            : `${docName} (${langLabel} • DOCX) downloaded ✓`,
          "success"
        );
        setOpen(false);
      } catch (err) {
        console.error("DOCX download error:", err);
        showToast(
          isSiteAr ? "تعذر تحميل ملف Word." : "Failed to download DOCX file.",
          "error"
        );
      } finally {
        setExportingFormat(null);
      }
      return;
    }

    // PDF / PNG: mount hidden off-screen template then paginate & capture
    setRenderTarget({ lang: selectedLang, format, exportData: latestData });
  };

  const handleSelectFormat = (format) => {
    if (exportingFormat) return;
    if (format === "png") {
      // Show clear A4 multi-image note before starting PNG download
      setPngConfirmOpen(true);
      return;
    }
    // Never show the PNG note for PDF or DOCX
    setPngConfirmOpen(false);
    startExport(format);
  };

  const buttonClasses =
    variant === "gold"
      ? `inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich via-gold to-gold-soft px-5 py-3 text-sm font-bold text-navy-950 shadow-glow-gold transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105 ${fullWidthMobile ? "w-full sm:w-auto" : ""}`
      : `inline-flex items-center justify-center gap-2 rounded-xl border border-gold/55 bg-navy-900/90 px-5 py-3 text-sm font-bold text-gold shadow-glow-blue transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy-800 hover:border-gold dark:bg-navy-900/95 ${fullWidthMobile ? "w-full sm:w-auto" : ""}`;

  return (
    <div ref={rootRef} className={`relative ${fullWidthMobile ? "block w-full sm:inline-block sm:w-auto" : "inline-block"}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={buttonClasses}
      >
        {exportingFormat ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <Download className="h-4 w-4 shrink-0" />
        )}
        <span className="truncate">{buttonLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          dir={isSiteAr ? "rtl" : "ltr"}
          role="menu"
          className="glass-panel-strong absolute start-0 top-full z-50 mt-2.5 w-full max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-gold/40 bg-white/95 p-3 shadow-2xl animate-zoom-in dark:bg-navy-950/95 sm:w-72"
        >
          {/* Step 1: Choose Language */}
          <p className="mb-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {isSiteAr ? "1. اختر اللغة:" : "1. Choose language:"}
          </p>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-400/20 bg-slate-100 p-1 dark:bg-navy-900">
            <button
              type="button"
              disabled={Boolean(exportingFormat)}
              onClick={() => setSelectedLang("ar")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                selectedLang === "ar"
                  ? "bg-gold text-navy-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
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
                  ? "bg-gold text-navy-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              English
            </button>
          </div>

          {/* Step 2: Choose Format */}
          <p className="mb-2 mt-3.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {isSiteAr ? "2. اختر صيغة التحميل:" : "2. Choose format:"}
          </p>
          <div className="space-y-1.5">
            {FORMATS.map(({ id, label, descAr, descEn, Icon }) => {
              const busy = exportingFormat === id;
              const isPngSelected = id === "png" && pngConfirmOpen;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={Boolean(exportingFormat)}
                  onClick={() => handleSelectFormat(id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-start transition disabled:opacity-60 ${
                    isPngSelected
                      ? "border-gold bg-gold/15 dark:border-gold dark:bg-gold/15"
                      : "border-slate-400/15 bg-white/80 hover:border-gold/60 hover:bg-gold/10 dark:bg-navy-900/90 dark:hover:border-gold/60 dark:hover:bg-gold/10"
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-electric/15 text-electric-deep dark:bg-gold/15 dark:text-gold">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span dir="ltr" className="font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                        {label}
                      </span>
                      {busy ? (
                        <span className="text-[10px] font-semibold text-amber-600 dark:text-gold">
                          {isSiteAr ? "جاري التجهيز..." : "Generating..."}
                        </span>
                      ) : null}
                    </div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                      {isSiteAr ? descAr : descEn}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* PNG-only multi-page A4 confirmation notice */}
          {pngConfirmOpen ? (
            <div
              role="note"
              data-png-notice="true"
              className="mt-3 rounded-xl border border-amber-500/45 bg-amber-50/95 p-3 dark:border-gold/45 dark:bg-amber-950/35"
            >
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-gold" />
                <p className="text-[11px] font-semibold leading-relaxed text-amber-900 dark:text-amber-100">
                  {isSiteAr ? PNG_NOTICE_AR : PNG_NOTICE_EN}
                </p>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  disabled={Boolean(exportingFormat)}
                  onClick={() => startExport("png")}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-gold-rich to-gold px-3 py-1.5 text-[11px] font-bold text-navy-950 transition hover:brightness-105 disabled:opacity-60"
                >
                  {exportingFormat === "png" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {exportingFormat === "png"
                      ? isSiteAr
                        ? "جاري التجهيز..."
                        : "Generating..."
                      : isSiteAr
                        ? "بدء التحميل"
                        : "Start Download"}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(exportingFormat)}
                  onClick={() => setPngConfirmOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 dark:border-white/15 dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  {isSiteAr ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Hidden off-screen render portal for pixel-perfect Arabic RTL & English LTR PDF/PNG */}
      {mounted && renderTarget
        ? createPortal(
            <div
              aria-hidden="true"
              style={{
                position: "fixed",
                left: "-12000px",
                top: "0px",
                zIndex: -1,
                pointerEvents: "none",
                backgroundColor: "#ffffff",
              }}
            >
              <div ref={exportHostRef}>
                {type === "portfolio" ? (
                  <PortfolioExportView
                    data={renderTarget.exportData || data}
                    lang={renderTarget.lang}
                  />
                ) : (
                  <CvExportView
                    data={renderTarget.exportData || data}
                    lang={renderTarget.lang}
                  />
                )}
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
