import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import { readPortfolioData, writePortfolioData } from "@/lib/dataStore";
import {
  normalizeCertificate,
  sortCertificates,
  validateCertificateInput,
} from "@/lib/certificates";
import { deleteOrphanedImageIfUnused } from "@/lib/imageStorage";

export const dynamic = "force-dynamic";

export async function PUT(request, context) {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const params = await context.params;
    const targetId = decodeURIComponent(String(params?.id || "")).trim();
    if (!targetId) {
      return NextResponse.json({ ok: false, error: "معرّف الشهادة غير صالح." }, { status: 400 });
    }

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
    const idx = currentList.findIndex((item) => item?.id === targetId);
    if (idx === -1) {
      return NextResponse.json(
        { ok: false, error: "لم يتم العثور على الشهادة المطلوبة." },
        { status: 404 }
      );
    }

    const existing = currentList[idx];
    const previousImage = existing?.image || "";
    const updatedCert = normalizeCertificate(
      {
        ...existing,
        ...payload,
        id: targetId,
      },
      idx
    );

    const nextList = [...currentList];
    nextList[idx] = updatedCert;
    data.certificates = sortCertificates(nextList);
    await writePortfolioData(data);

    // Clean up replaced image if nothing else references it
    if (previousImage && previousImage !== updatedCert.image) {
      await deleteOrphanedImageIfUnused(previousImage, data);
    }

    return NextResponse.json({
      ok: true,
      certificate: updatedCert,
      certificates: data.certificates,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || "UPDATE_FAILED" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const params = await context.params;
    const targetId = decodeURIComponent(String(params?.id || "")).trim();
    if (!targetId) {
      return NextResponse.json({ ok: false, error: "معرّف الشهادة غير صالح." }, { status: 400 });
    }

    const data = await readPortfolioData();
    const currentList = Array.isArray(data.certificates) ? data.certificates : [];
    const targetCert = currentList.find((item) => item?.id === targetId);
    if (!targetCert) {
      return NextResponse.json(
        { ok: false, error: "لم يتم العثور على الشهادة المطلوبة." },
        { status: 404 }
      );
    }

    data.certificates = sortCertificates(currentList.filter((item) => item?.id !== targetId));
    await writePortfolioData(data);

    // Clean up deleted certificate's image if no other record uses it
    if (targetCert.image) {
      await deleteOrphanedImageIfUnused(targetCert.image, data);
    }

    return NextResponse.json({
      ok: true,
      certificates: data.certificates,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err?.message || "DELETE_FAILED" },
      { status: 500 }
    );
  }
}
