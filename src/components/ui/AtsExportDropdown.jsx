"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { FileCheck2, Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

const CvExportView = dynamic(
  () => import("@/components/export/ExportTemplates").then((m) => m.CvExportView),
  { ssr: false }
);

export default function AtsExportDropdown({ buttonLabel, fullWidthMobile = false }) {
  const { data, lang: siteLang, showToast } = useApp();
  const isSiteAr = siteLang === "ar";
  const selectedLang = siteLang === "en" ? "en" : "ar";

  const [exporting, setExporting] = useState(false);
  const [renderTarget, setRenderTarget] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [exportHost, setExportHost] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!renderTarget || !exportHost) return;
    let cancelled = false;

    const run = async () => {
      try {
        const { exportRenderedContainer } = await import("@/lib/clientExport");
        await exportRenderedContainer({
          container: exportHost,
          type: "cv",
          lang: renderTarget.lang,
          format: "pdf",
          data: renderTarget.exportData || data,
        });

        if (!cancelled) {
          const langLabel =
            renderTarget.lang === "ar" ? (isSiteAr ? "بالعربي" : "Arabic") : "English";
          showToast(
            isSiteAr
              ? `تم تحميل السيرة الذاتية (${langLabel} • PDF) بنجاح ✓`
              : `CV (${langLabel} • PDF) downloaded ✓`,
            "success"
          );
        }
      } catch (err) {
        console.error("CV PDF download error:", err);
        if (!cancelled) {
          showToast(
            isSiteAr ? "تعذر إنشاء ملف PDF. يرجى المحاولة مجدداً." : "Failed to generate the PDF.",
            "error"
          );
        }
      } finally {
        if (!cancelled) {
          setExporting(false);
          setRenderTarget(null);
          setExportHost(null);
        }
      }
    };

    const timer = window.setTimeout(run, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [renderTarget, exportHost, data, isSiteAr, showToast]);

  const startCvPdfExport = async () => {
    if (exporting) return;
    setExporting(true);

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
      // Keep the page data when the live content request is unavailable.
    }

    setRenderTarget({ lang: selectedLang, exportData: latestData });
  };

  return (
    <>
      <button
        type="button"
        onClick={startCvPdfExport}
        disabled={exporting}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-accent/45 bg-accent/10 px-5 py-3 text-sm font-bold text-accent backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent/20 disabled:opacity-60 ${fullWidthMobile ? "w-full sm:w-auto" : ""}`}
      >
        {exporting ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <FileCheck2 className="h-4 w-4 shrink-0" />
        )}
        <span className="truncate">
          {buttonLabel || (isSiteAr ? "تحميل سيفي ATS PDF" : "Download ATS PDF")}
        </span>
      </button>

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
              <div ref={setExportHost}>
                <CvExportView
                  data={renderTarget.exportData || data}
                  lang={renderTarget.lang}
                />
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
