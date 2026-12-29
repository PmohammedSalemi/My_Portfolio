"use client";

import { useState } from "react";
import { FileCheck2, Loader2 } from "lucide-react";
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

  const startAtsPdfExport = async () => {
    if (exporting) return;
    setExporting(true);
    const selectedLang = siteLang === "en" ? "en" : "ar";

    try {
      const res = await fetch(
        `/api/export?type=ats&lang=${encodeURIComponent(selectedLang)}&format=pdf`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error(`ATS PDF export failed (${res.status})`);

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
  );
}
