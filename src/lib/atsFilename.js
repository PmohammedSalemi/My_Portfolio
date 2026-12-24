/**
 * Pure client/server-safe helper for generating professional ATS CV filenames.
 */
export function getAtsFilename(lang, format, data) {
  const rawName = String(
    data?.cv?.fullName?.en || data?.personalInfo?.name?.en || "Mohammed Abdo Alsalmi"
  )
    .replace(/Al[\s\u2011-]+Salmi/gi, "Alsalmi")
    .trim();

  const slug = rawName
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("-");

  const baseName = slug || "Mohammed-Abdo-Alsalmi";
  const langSuffix = lang === "ar" ? "-AR" : "";
  const safeExt = format === "docx" ? "docx" : "pdf";
  return `${baseName}-CV${langSuffix}.${safeExt}`;
}
