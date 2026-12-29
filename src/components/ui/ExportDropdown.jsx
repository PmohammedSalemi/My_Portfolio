"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { Download, Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

const CvExportView = dynamic(
  () => import("@/components/export/ExportTemplates").then((m) => m.CvExportView),
  { ssr: false }
);
const PortfolioExportView = dynamic(
  () => import("@/components/export/ExportTemplates").then((m) => m.PortfolioExportView),
  { ssr: false }
);

export default function ExportDropdown({
  type = "cv",
  buttonLabel,
  variant = "gold",
  fullWidthMobile = false,
}) {
  const { data, lang: siteLang, showToast } = useApp();
  const isSiteAr = siteLang === "ar";
  const [exporting, setExporting] = useState(false);
  const [selectedLang, setSelectedLang] = useState(siteLang === "en" ? "en" : "ar");
  const [renderTarget, setRenderTarget] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [exportHost, setExportHost] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSelectedLang(siteLang === "en" ? "en" : "ar");
  }, [siteLang]);

  useEffect(() => {
    if (!renderTarget || !exportHost) return;
    let cancelled = false;

    const run = async () => {
      try {
        const { exportRenderedContainer } = await import("@/lib/clientExport");
        await exportRenderedContainer({
          container: exportHost,
          type,
          lang: renderTarget.lang,
          format: "pdf",
          data: renderTarget.exportData || data,
        });

        if (!cancelled) {
          const docName =
            type === "portfolio"
              ? isSiteAr ? "البورتفوليو" : "Portfolio"
              : isSiteAr ? "السيرة الذاتية" : "CV";
          const langLabel = renderTarget.lang === "ar"
            ? isSiteAr ? "بالعربي" : "Arabic"
            : "English";
          showToast(
            isSiteAr
              ? `تم تحميل ${docName} (${langLabel} • PDF) بنجاح ✓`
              : `${docName} (${langLabel} • PDF) downloaded ✓`,
            "success"
          );
        }
      } catch (err) {
        console.error("PDF download error:", err);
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
  }, [renderTarget, exportHost, type, data, isSiteAr, showToast]);

  const startPdfExport = async () => {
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

  useEffect(() => {
    if (type !== "portfolio") return;
    const onOpenPortfolioExport = () => {
      startPdfExport();
    };
    window.addEventListener("open-portfolio-export", onOpenPortfolioExport);
    return () => window.removeEventListener("open-portfolio-export", onOpenPortfolioExport);
  });

  const buttonClasses = variant === "gold"
    ? `inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-onaccent shadow-glow-accent transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60 ${fullWidthMobile ? "w-full sm:w-auto" : ""}`
    : `inline-flex items-center justify-center gap-2 rounded-xl border border-accent/55 bg-page/90 px-5 py-3 text-sm font-bold text-accent shadow-glow-accent transition-all duration-300 hover:-translate-y-0.5 hover:bg-page hover:border-accent disabled:opacity-60 ${fullWidthMobile ? "w-full sm:w-auto" : ""}`;

  return (
    <>
      <button
        type="button"
        onClick={startPdfExport}
        disabled={exporting}
        className={buttonClasses}
      >
        {exporting ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <Download className="h-4 w-4 shrink-0" />
        )}
        <span className="truncate">{buttonLabel}</span>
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
                backgroundColor: "#F5F2EE",
              }}
            >
              <div ref={setExportHost}>
                {type === "portfolio" ? (
                  <PortfolioExportView data={renderTarget.exportData || data} lang={renderTarget.lang} />
                ) : (
                  <CvExportView data={renderTarget.exportData || data} lang={renderTarget.lang} />
                )}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
