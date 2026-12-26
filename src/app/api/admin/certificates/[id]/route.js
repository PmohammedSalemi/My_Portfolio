import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import { formatDataStoreError, updatePortfolioData } from "@/lib/dataStore";
import {
  normalizeCertificate,
  sortCertificates,
  validateCertificateInput,
} from "@/lib/certificates";
import { deleteOrphanedImageIfUnused } from "@/lib/imageStorage";

export const runtime = "nodejs";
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

    // Concurrency-safe read-modify-write (ETag ifMatch on Blob / mutex locally)
    const { data, meta, etag } = await updatePortfolioData((current) => {
      const currentList = Array.isArray(current.certificates) ? current.certificates : [];
      const idx = currentList.findIndex((item) => item?.id === targetId);
      if (idx === -1) {
        const notFoundErr = new Error("لم يتم العثور على الشهادة المطلوبة.");
        notFoundErr.code = "NOT_FOUND";
        notFoundErr.status = 404;
        throw notFoundErr;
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
      current.certificates = sortCertificates(nextList);

      return {
        __withMeta: true,
        nextData: current,
        meta: { updatedCert, previousImage },
      };
    });

    // Clean up replaced image if nothing else references it
    if (meta?.previousImage && meta.previousImage !== meta.updatedCert?.image) {
      await deleteOrphanedImageIfUnused(meta.previousImage, data);
    }

    return NextResponse.json({
      ok: true,
      certificate: meta.updatedCert,
      certificates: data.certificates,
      etag,
    });
  } catch (err) {
    const mapped = formatDataStoreError(err, "تعذر تحديث بيانات الشهادة.");
    return NextResponse.json(
      { ok: false, error: mapped.message, code: mapped.code },
      { status: mapped.status }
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

    // Concurrency-safe read-modify-write (ETag ifMatch on Blob / mutex locally)
    const { data, meta: deletedImage, etag } = await updatePortfolioData((current) => {
      const currentList = Array.isArray(current.certificates) ? current.certificates : [];
      const targetCert = currentList.find((item) => item?.id === targetId);
      if (!targetCert) {
        const notFoundErr = new Error("لم يتم العثور على الشهادة المطلوبة.");
        notFoundErr.code = "NOT_FOUND";
        notFoundErr.status = 404;
        throw notFoundErr;
      }

      current.certificates = sortCertificates(
        currentList.filter((item) => item?.id !== targetId)
      );

      return {
        __withMeta: true,
        nextData: current,
        meta: targetCert.image || "",
      };
    });

    // Clean up deleted certificate's image if no other record uses it
    if (deletedImage) {
      await deleteOrphanedImageIfUnused(deletedImage, data);
    }

    return NextResponse.json({
      ok: true,
      certificates: data.certificates,
      etag,
    });
  } catch (err) {
    const mapped = formatDataStoreError(err, "تعذر حذف الشهادة.");
    return NextResponse.json(
      { ok: false, error: mapped.message, code: mapped.code },
      { status: mapped.status }
    );
  }
}
