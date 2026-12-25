import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/adminAuth";
import { readPortfolioData, writePortfolioData } from "@/lib/dataStore";
import {
  MAX_IMAGE_BYTES,
  detectImageFormatFromBuffer,
  isAllowedExtensionAndMime,
  storeImageBuffer,
} from "@/lib/imageStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ERROR_MESSAGES_AR = {
  UNAUTHORIZED: "انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مجدداً.",
  NO_FILE: "لم يتم إرفاق أي ملف صورة للرفع.",
  INVALID_TYPE:
    "صيغة الملف غير مدعومة أو الملف ليس صورة حقيقية. الصيغ المسموحة: JPG و JPEG و PNG و WebP.",
  FILE_TOO_LARGE: "حجم الصورة أكبر من الحد المسموح به (5MB).",
  STORAGE_NOT_CONFIGURED:
    "خدمة التخزين السحابي (Vercel Blob) غير مُفعّلة على الخادم. اربط Blob Store (BLOB_STORE_ID) أو أضف المتغير BLOB_READ_WRITE_TOKEN في إعدادات Vercel وأعد النشر.",
  STORAGE_FAILED:
    "فشل حفظ الصورة في خدمة التخزين. يرجى المحاولة لاحقاً أو مراجعة سجلات الخادم.",
};

export async function POST(request) {
  const authenticated = await isAuthenticatedRequest();
  if (!authenticated) {
    return NextResponse.json(
      { ok: false, error: "UNAUTHORIZED", message: ERROR_MESSAGES_AR.UNAUTHORIZED },
      { status: 401 }
    );
  }

  let target = "upload";
  let fileName = "";
  let fileType = "";
  let fileSize = 0;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    target = String(formData.get("target") || "upload");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { ok: false, error: "NO_FILE", message: ERROR_MESSAGES_AR.NO_FILE },
        { status: 400 }
      );
    }

    fileName = file.name || "";
    fileType = file.type || "";
    fileSize = Number(file.size || 0);

    if (fileSize === 0) {
      return NextResponse.json(
        { ok: false, error: "NO_FILE", message: ERROR_MESSAGES_AR.NO_FILE },
        { status: 400 }
      );
    }

    if (fileSize > MAX_IMAGE_BYTES) {
      console.warn("[upload] Rejected oversized image:", { target, fileName, fileType, fileSize });
      return NextResponse.json(
        {
          ok: false,
          error: "FILE_TOO_LARGE",
          message: ERROR_MESSAGES_AR.FILE_TOO_LARGE,
          maxBytes: MAX_IMAGE_BYTES,
        },
        { status: 400 }
      );
    }

    if (!isAllowedExtensionAndMime(fileName, fileType)) {
      console.warn("[upload] Rejected unsupported extension/MIME:", {
        target,
        fileName,
        fileType,
        fileSize,
      });
      return NextResponse.json(
        { ok: false, error: "INVALID_TYPE", message: ERROR_MESSAGES_AR.INVALID_TYPE },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Validate actual binary signature (magic bytes), not just file extension or browser MIME
    const detected = detectImageFormatFromBuffer(buffer);
    if (!detected) {
      console.warn("[upload] Rejected invalid image magic bytes:", {
        target,
        fileName,
        fileType,
        fileSize,
      });
      return NextResponse.json(
        { ok: false, error: "INVALID_TYPE", message: ERROR_MESSAGES_AR.INVALID_TYPE },
        { status: 400 }
      );
    }

    const stored = await storeImageBuffer({ buffer, target, detected });

    if (target === "profile") {
      try {
        const current = await readPortfolioData();
        current.siteConfig = {
          ...current.siteConfig,
          profileImage: stored.url,
        };
        await writePortfolioData(current);
      } catch (persistErr) {
        console.error("[upload] Profile uploaded but updating data.json failed:", {
          provider: stored.provider,
          code: persistErr?.code,
          message: persistErr?.message,
        });
      }
    }

    return NextResponse.json({
      ok: true,
      url: stored.url,
      file: stored.file,
      provider: stored.provider,
      mime: detected.mime,
      size: fileSize,
    });
  } catch (err) {
    console.error("[upload] Storage/upload failure:", {
      target,
      fileName,
      fileType,
      fileSize,
      code: err?.code,
      name: err?.name,
      message: err?.message,
      stack: err?.stack,
    });

    if (err?.code === "STORAGE_NOT_CONFIGURED") {
      return NextResponse.json(
        {
          ok: false,
          error: "STORAGE_NOT_CONFIGURED",
          message: ERROR_MESSAGES_AR.STORAGE_NOT_CONFIGURED,
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: "STORAGE_FAILED",
        message: ERROR_MESSAGES_AR.STORAGE_FAILED,
        detail: err?.code || err?.name || "UPLOAD_FAILED",
      },
      { status: 500 }
    );
  }
}
