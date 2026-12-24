import { NextResponse } from "next/server";
import { readPortfolioData } from "@/lib/dataStore";
import { generateDocxBuffer } from "@/lib/docxExport";
import {
  generateAtsDocxBuffer,
  generateAtsPdfBuffer,
  getAtsFilename,
} from "@/lib/atsExport";
import { getExportFilename } from "@/lib/portfolioDefaults";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawType = (searchParams.get("type") || "cv").toLowerCase();
  const type =
    rawType === "portfolio" ? "portfolio" : rawType === "ats" ? "ats" : "cv";
  const lang = searchParams.get("lang") === "en" ? "en" : "ar";
  const format = (searchParams.get("format") || (type === "ats" ? "pdf" : "docx")).toLowerCase();

  if (type === "ats") {
    if (format !== "pdf" && format !== "docx") {
      return NextResponse.json(
        { error: "ATS_ONLY_SUPPORTS_PDF_AND_DOCX" },
        { status: 400 }
      );
    }

    try {
      const data = await readPortfolioData();
      const buffer =
        format === "pdf"
          ? await generateAtsPdfBuffer(data, lang)
          : await generateAtsDocxBuffer(data, lang);
      const filename = getAtsFilename(lang, format, data);
      const contentType =
        format === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      console.error("ATS export failed:", err);
      return NextResponse.json(
        { error: err.message || "ATS_EXPORT_FAILED" },
        { status: 500 }
      );
    }
  }

  if (format !== "docx") {
    return NextResponse.json({ error: "UNSUPPORTED_SERVER_FORMAT" }, { status: 400 });
  }

  try {
    const data = await readPortfolioData();
    const buffer = await generateDocxBuffer(data, type, lang);
    const filename = getExportFilename(type, lang, "docx", data);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("DOCX export failed:", err);
    return NextResponse.json(
      { error: err.message || "EXPORT_FAILED" },
      { status: 500 }
    );
  }
}
