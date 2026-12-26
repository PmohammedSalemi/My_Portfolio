import { NextResponse } from "next/server";
import { formatDataStoreError, readPortfolioData } from "@/lib/dataStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public read-only endpoint returning live portfolio data (Blob or local data.json) */
export async function GET() {
  try {
    const data = await readPortfolioData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    const mapped = formatDataStoreError(err, "تعذر قراءة بيانات الموقع.");
    return NextResponse.json(
      { ok: false, error: mapped.message, code: mapped.code },
      { status: mapped.status, headers: { "Cache-Control": "no-store" } }
    );
  }
}
