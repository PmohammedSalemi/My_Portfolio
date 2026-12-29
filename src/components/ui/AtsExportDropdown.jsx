"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FileCheck2, Loader2, Printer, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getAtsFilename } from "@/lib/atsFilename";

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

export default function AtsExportDropdown({ buttonLabel, fullWidthMobile = false }) {
  const { data, lang: siteLang, showToast } = useApp();
  const isSiteAr = siteLang === "ar";
  const [exporting, setExporting] = useState(false);
  const [printPreview, setPrintPreview] = useState(null); // { html, lang, title }
  const [mounted, setMounted] = useState(false);

  const printFrameRef = useRef(null);
  const autoPrintedRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!printPreview) return;
    const onKey = (e) => {
      if (e.key === "Escape") setPrintPreview(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [printPreview]);

  const triggerIframePrint = () => {
    const win = printFrameRef.current?.contentWindow;
    if (!win) return;
    try {
      win.focus();
      win.print();
    } catch (err) {
      console.error("ATS print failed:", err);
      showToast(
        isSiteAr
          ? "تعذر فتح نافذة الطباعة. استخدم زر طباعة المتصفح."
          : "Could not open print dialog.",
        "error"
      );
    }
  };

  const openPrintPreviewFallback = async (targetLang) => {
    const htmlRes = await fetch(
      `/api/export?type=ats&lang=${encodeURIComponent(targetLang)}&format=html`,
      { cache: "no-store" }
    );
    if (!htmlRes.ok) {
      throw new Error(`ATS HTML fallback failed (${htmlRes.status})`);
    }
    const html = await htmlRes.text();
    autoPrintedRef.current = false;
    setPrintPreview({
      html,
      lang: targetLang,
      title: getAtsFilename(targetLang, "pdf", data),
    });
    showToast(
      isSiteAr
        ? "اضغط «حفظ كملف PDF» ثم اختر Save as PDF للحصول على نسخة نصية حقيقية ✓"
        : "Click 'Save as PDF' and select Save as PDF for a real selectable text PDF ✓",
      "info",
      4500
    );
  };

  const startAtsPdfExport = async () => {
    if (exporting) return;
    setExporting(true);
    const selectedLang = siteLang === "en" ? "en" : "ar";

    try {
      const res = await fetch(
        `/api/export?type=ats&lang=${encodeURIComponent(selectedLang)}&format=pdf`,
        { cache: "no-store" }
      );

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        if (res.status === 503 || errBody?.code === "ATS_PDF_BROWSER_UNAVAILABLE") {
          await openPrintPreviewFallback(selectedLang);
          return;
        }
        throw new Error(errBody?.error || `ATS PDF export failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/i);
      const filename = match?.[1] || getAtsFilename(selectedLang, "pdf", data);
      triggerBlobDownload(blob, filename);

      showToast(
        isSiteAr ? "تم تحميل سيرة ATS بصيغة PDF بنجاح ✓" : "ATS PDF downloaded successfully ✓",
        "success"
      );
    } catch (err) {
      console.error("ATS PDF download error:", err);
      showToast(
        isSiteAr ? "تعذر إنشاء سيرة ATS بصيغة PDF." : "Failed to generate the ATS PDF.",
        "error"
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={startAtsPdfExport}
        disabled={exporting}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-accent/45 bg-accent/10 px-5 py-3 text-sm font-bold text-accent backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent/20 disabled:opacity-60 ${fullWidthMobile ? "w-full sm:w-auto" : ""}`}
      >
        {exporting ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <FileCheck2 className="h-4 w-4 shrink-0" />
        )}
        <span className="truncate">{buttonLabel || (isSiteAr ? "تحميل سيفي ATS PDF" : "Download ATS PDF")}</span>
      </button>

      {mounted && printPreview
        ? createPortal(
            <div
              className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-2 backdrop-blur-md sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-label={printPreview.title}
              onClick={() => setPrintPreview(null)}
            >
              <div
                dir={isSiteAr ? "rtl" : "ltr"}
                onClick={(e) => e.stopPropagation()}
                className="flex h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-accent/40 bg-page shadow-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-soft/20 px-4 py-3">
                  <div>
                    <p className="font-display text-sm font-bold text-ink">
                      {isSiteAr
                        ? "نسخة ATS جاهزة للحفظ كملف PDF"
                        : "ATS Resume Ready to Save as PDF"}
                    </p>
                    <p className="text-[11px] text-soft">
                      {isSiteAr
                        ? "نص حقيقي قابل للتحديد والنسخ والبحث — من نافذة الطباعة اختر «حفظ كملف PDF / Save as PDF»"
                        : "Real selectable & searchable text — choose 'Save as PDF' in the print dialog."}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={triggerIframePrint}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-onaccent transition hover:brightness-105"
                    >
                      <Printer className="h-4 w-4" />
                      <span>{isSiteAr ? "حفظ كملف PDF" : "Save as PDF"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintPreview(null)}
                      aria-label={isSiteAr ? "إغلاق" : "Close"}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-soft/25 text-soft transition hover:border-accent hover:text-accent"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <iframe
                  ref={printFrameRef}
                  title={printPreview.title}
                  srcDoc={printPreview.html}
                  onLoad={() => {
                    if (autoPrintedRef.current) return;
                    autoPrintedRef.current = true;
                    if (typeof window !== "undefined" && window.innerWidth >= 768) {
                      window.setTimeout(() => triggerIframePrint(), 250);
                    }
                  }}
                  className="h-full w-full flex-1 bg-white"
                />
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
