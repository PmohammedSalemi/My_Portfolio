import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import {
  formatDataStoreError,
  readPortfolioDataWithMeta,
  writePortfolioData,
} from "@/lib/dataStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const { data, etag, provider } = await readPortfolioDataWithMeta();
    return NextResponse.json(
      { ok: true, data, etag, provider },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const mapped = formatDataStoreError(err, "تعذر قراءة بيانات الموقع.");
    return NextResponse.json(
      { ok: false, error: mapped.message, code: mapped.code },
      { status: mapped.status }
    );
  }
}

export async function PUT(request) {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const nextData = body?.data ?? body;
    const expectedEtag = typeof body?.etag === "string" ? body.etag : undefined;
    const saved = await writePortfolioData(nextData, { expectedEtag });
    const nextEtag = saved?.__etag || "";
    if (saved && "__etag" in saved) {
      delete saved.__etag;
    }
    return NextResponse.json({
      ok: true,
      data: saved,
      etag: nextEtag,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const mapped = formatDataStoreError(err, "تعذر حفظ تغييرات الموقع.");
    return NextResponse.json(
      { ok: false, error: mapped.message, code: mapped.code },
      { status: mapped.status }
    );
  }
}
