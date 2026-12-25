import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import { readPortfolioData, writePortfolioData } from "@/lib/dataStore";
import {
  normalizeCertificate,
  sortCertificates,
  validateCertificateInput,
} from "@/lib/certificates";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const data = await readPortfolioData();
  const certificates = sortCertificates(data.certificates || []);
  return NextResponse.json(
    { ok: true, certificates },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const payload = body?.certificate ?? body;
    const validation = validateCertificateInput(payload, "ar");
    if (!validation.valid) {
      return NextResponse.json(
        {
          ok: false,
          error: validation.message,
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const data = await readPortfolioData();
    const currentList = Array.isArray(data.certificates) ? data.certificates : [];

    const id = `cert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextOrder =
      payload?.displayOrder !== undefined && payload?.displayOrder !== ""
        ? Number(payload.displayOrder)
        : currentList.length + 1;

    const newCert = normalizeCertificate(
      {
        ...payload,
        id,
        displayOrder: nextOrder,
      },
      currentList.length
    );

    data.certificates = sortCertificates([...currentList, newCert]);
    await writePortfolioData(data);

    return NextResponse.json(
      {
        ok: true,
        certificate: newCert,
        certificates: data.certificates,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || "CREATE_FAILED" },
      { status: 500 }
    );
  }
}
