import { NextResponse } from "next/server";
import { readPortfolioData } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

/** Public read-only endpoint returning live data from src/data/data.json */
export async function GET() {
  const data = await readPortfolioData();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
