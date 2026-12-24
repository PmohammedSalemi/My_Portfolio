import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import { readPortfolioData, writePortfolioData } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const data = await readPortfolioData();
  return NextResponse.json(
    { ok: true, data },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request) {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const nextData = body?.data ?? body;
    const saved = await writePortfolioData(nextData);
    return NextResponse.json({ ok: true, data: saved, updatedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message || "SAVE_FAILED" },
      { status: 400 }
    );
  }
}
