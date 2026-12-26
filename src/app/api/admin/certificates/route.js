import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import {
  formatDataStoreError,
  readPortfolioDataWithMeta,
  updatePortfolioData,
} from "@/lib/dataStore";
import {
  normalizeCertificate,
  sortCertificates,
  validateCertificateInput,
} from "@/lib/certificates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const { data, provider } = await readPortfolioDataWithMeta();
    const certificates = sortCertificates(data.certificates || []);
    return NextResponse.json(
      { ok: true, certificates, provider },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const mapped = formatDataStoreError(err, "تعذر قراءة قائمة الشهادات.");
    return NextResponse.json(
      { ok: false, error: mapped.message, code: mapped.code },
      { status: mapped.status }
    );
  }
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

    const id = `cert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Concurrency-safe read-modify-write (ETag ifMatch on Blob / mutex locally)
    const { data, meta: createdCert, etag } = await updatePortfolioData((current) => {
      const currentList = Array.isArray(current.certificates) ? current.certificates : [];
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

      current.certificates = sortCertificates([...currentList, newCert]);
      return { __withMeta: true, nextData: current, meta: newCert };
    });

    return NextResponse.json(
      {
        ok: true,
        certificate: createdCert,
        certificates: data.certificates,
        etag,
      },
      { status: 201 }
    );
  } catch (err) {
    const mapped = formatDataStoreError(err, "تعذر إضافة الشهادة. يرجى المحاولة مرة أخرى.");
    return NextResponse.json(
      { ok: false, error: mapped.message, code: mapped.code },
      { status: mapped.status }
    );
  }
}
