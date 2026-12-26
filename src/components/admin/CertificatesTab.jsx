"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  formatCertificateDate,
  formatCertificateType,
  getCertificateDescription,
  getCertificateIssuer,
  getCertificateTitle,
  isCourseLikeType,
  isValidImageSrc,
  sortCertificates,
  validateCertificateInput,
} from "@/lib/certificates";

const inputCls =
  "w-full rounded-xl border border-slate-500/30 bg-navy-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition focus:border-gold focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold text-slate-300";

const SERVER_ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const SERVER_MAX_BYTES = 5 * 1024 * 1024;
const COMPRESS_MAX_DIM = 1600;

function isLikelyImageFile(file) {
  if (!file) return false;
  if (typeof file.type === "string" && file.type.startsWith("image/")) return true;
  return /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i.test(file.name || "");
}

function loadHtmlImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("IMAGE_DECODE_FAILED"));
    };
    img.src = objectUrl;
  });
}

async function compressCertificateImage(file) {
  const mime = (file.type || "").toLowerCase();
  if (SERVER_ALLOWED_TYPES.has(mime) && file.size <= 1.2 * 1024 * 1024) {
    return file;
  }

  let img;
  try {
    img = await loadHtmlImage(file);
  } catch {
    throw new Error("IMAGE_DECODE_FAILED");
  }

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) throw new Error("IMAGE_DECODE_FAILED");

  const scale = Math.min(1, COMPRESS_MAX_DIM / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;

  ctx.fillStyle = "#0b1224";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let blob = null;
  for (const q of [0.85, 0.72, 0.58]) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", q));
    if (blob && blob.size <= SERVER_MAX_BYTES) break;
  }
  if (!blob) throw new Error("COMPRESS_FAILED");

  const baseName = (file.name || "certificate").replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
}

function makeEmptyForm(nextOrder = 1) {
  return {
    id: "",
    titleAr: "",
    titleEn: "",
    type: "",
    issuerAr: "",
    issuerEn: "",
    date: "",
    credentialId: "",
    verificationUrl: "",
    image: "",
    descriptionAr: "",
    descriptionEn: "",
    skillsInput: "",
    displayOrder: nextOrder,
    featured: false,
    published: true,
    color: "blue",
  };
}

function certToForm(cert, lang = "ar") {
  const titleAr = typeof cert?.title === "string" ? cert.title : cert?.title?.ar || "";
  const titleEn = typeof cert?.title === "string" ? cert.title : cert?.title?.en || "";
  const issuerAr = typeof cert?.issuer === "string" ? cert.issuer : cert?.issuer?.ar || "";
  const issuerEn = typeof cert?.issuer === "string" ? cert.issuer : cert?.issuer?.en || "";
  const descAr =
    typeof cert?.description === "string" ? cert.description : cert?.description?.ar || "";
  const descEn =
    typeof cert?.description === "string" ? cert.description : cert?.description?.en || "";

  return {
    id: cert?.id || "",
    titleAr,
    titleEn,
    type: formatCertificateType(cert?.type, lang),
    issuerAr,
    issuerEn,
    date: /^\d{4}-\d{2}$/.test(String(cert?.date || "")) ? cert.date : "",
    legacyYear: /^\d{4}$/.test(String(cert?.date || "")) ? cert.date : "",
    credentialId: cert?.credentialId || "",
    verificationUrl: cert?.verificationUrl || "",
    image: cert?.image || "",
    descriptionAr: descAr,
    descriptionEn: descEn,
    skillsInput: Array.isArray(cert?.skills) ? cert.skills.join(", ") : "",
    displayOrder: Number.isFinite(Number(cert?.displayOrder)) ? Number(cert.displayOrder) : 1,
    featured: Boolean(cert?.featured),
    published: cert?.published === false ? false : true,
    color: ["blue", "cyan", "gold"].includes(cert?.color) ? cert.color : "blue",
  };
}

export default function CertificatesTab({
  draft,
  onCertificatesChange,
  lang,
  flash,
  onUnauthorized,
}) {
  const isAr = lang === "ar";
  const fileRef = useRef(null);

  const certificates = useMemo(
    () => sortCertificates(draft?.certificates || []),
    [draft?.certificates]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => makeEmptyForm(1));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !deleting) setDeleteTarget(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [deleteTarget, deleting]);

  const typeFilterOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const cert of certificates) {
      const label = formatCertificateType(cert.type, lang);
      const key = label.toLowerCase();
      if (label && !seen.has(key)) {
        seen.add(key);
        list.push({ id: key, label });
      }
    }
    return list;
  }, [certificates, lang]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return certificates.filter((cert) => {
      const typeLabel = formatCertificateType(cert.type, lang).toLowerCase();
      if (typeFilter !== "all" && typeLabel !== typeFilter) {
        return false;
      }
      if (!q) return true;
      const tAr = (typeof cert.title === "string" ? cert.title : cert.title?.ar || "").toLowerCase();
      const tEn = (typeof cert.title === "string" ? cert.title : cert.title?.en || "").toLowerCase();
      const iAr = (typeof cert.issuer === "string" ? cert.issuer : cert.issuer?.ar || "").toLowerCase();
      const iEn = (typeof cert.issuer === "string" ? cert.issuer : cert.issuer?.en || "").toLowerCase();
      return (
        tAr.includes(q) ||
        tEn.includes(q) ||
        iAr.includes(q) ||
        iEn.includes(q) ||
        typeLabel.includes(q)
      );
    });
  }, [certificates, searchQuery, typeFilter, lang]);

  const parsedSkills = useMemo(
    () =>
      form.skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [form.skillsInput]
  );

  const openCreateForm = () => {
    const maxOrder = certificates.reduce(
      (max, c) => Math.max(max, Number.isFinite(Number(c.displayOrder)) ? Number(c.displayOrder) : 0),
      0
    );
    setForm(makeEmptyForm(maxOrder + 1));
    setFieldErrors({});
    setUploadError("");
    setIsEditing(false);
    setFormOpen(true);
  };

  const openEditForm = (cert) => {
    setForm(certToForm(cert, lang));
    setFieldErrors({});
    setUploadError("");
    setIsEditing(true);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (submitting || uploadingImage) return;
    setFormOpen(false);
    setFieldErrors({});
    setUploadError("");
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError("");
    if (!isLikelyImageFile(file)) {
      const msg = isAr
        ? "يرجى اختيار ملف صورة فقط (JPG, PNG, WebP)."
        : "Please select an image file only.";
      setUploadError(msg);
      flash(msg, "err");
      return;
    }

    setUploadingImage(true);
    try {
      const prepared = await compressCertificateImage(file);
      if (prepared.size > SERVER_MAX_BYTES) {
        const msg = isAr
          ? "حجم الصورة كبير جداً (الحد الأقصى 5 ميجا)."
          : "Image is too large (max 5 MB).";
        setUploadError(msg);
        flash(msg, "err");
        return;
      }

      const fd = new FormData();
      fd.append("file", prepared);
      fd.append("target", "certificate");

      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok || !json.url) {
        const msg =
          json?.message ||
          (json?.error === "INVALID_TYPE"
            ? isAr
              ? "صيغة الملف غير مدعومة (المدعوم: JPG, JPEG, PNG, WebP)."
              : "Unsupported file type (allowed: JPG, JPEG, PNG, WebP)."
            : json?.error === "FILE_TOO_LARGE"
              ? isAr
                ? "حجم الصورة أكبر من الحد المسموح به (5MB)."
                : "Image exceeds the 5 MB limit."
              : json?.error === "STORAGE_NOT_CONFIGURED"
                ? isAr
                  ? "خدمة التخزين السحابي (Vercel Blob) غير مُفعّلة. أضف BLOB_READ_WRITE_TOKEN في Vercel."
                  : "Vercel Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN)."
                : isAr
                  ? "فشل حفظ الصورة في خدمة التخزين. يرجى المحاولة لاحقاً."
                  : "Failed to store image. Please try again later.");
        setUploadError(msg);
        flash(msg, "err");
        return;
      }

      setForm((prev) => ({ ...prev, image: json.url }));
      setFieldErrors((prev) => ({ ...prev, image: "" }));
      flash(isAr ? "تم رفع صورة الشهادة بنجاح ✓" : "Certificate image uploaded ✓", "ok");
    } catch {
      const msg = isAr
        ? "تعذر معالجة الصورة المختارة."
        : "Could not process selected image.";
      setUploadError(msg);
      flash(msg, "err");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploadingImage) {
      flash(
        isAr ? "انتظر حتى يكتمل رفع الصورة أولاً." : "Please wait for image upload to finish.",
        "err"
      );
      return;
    }

    const effectiveDate = form.date || form.legacyYear || "";
    const typedType = form.type.trim();
    const payload = {
      title: {
        ar: form.titleAr.trim() || form.titleEn.trim(),
        en: form.titleEn.trim() || form.titleAr.trim(),
      },
      type: typedType || (isAr ? "شهادة" : "Certificate"),
      issuer: {
        ar: form.issuerAr.trim() || form.issuerEn.trim(),
        en: form.issuerEn.trim() || form.issuerAr.trim(),
      },
      date: effectiveDate,
      credentialId: form.credentialId.trim(),
      verificationUrl: form.verificationUrl.trim(),
      image: form.image.trim(),
      description: {
        ar: form.descriptionAr.trim() || form.descriptionEn.trim(),
        en: form.descriptionEn.trim() || form.descriptionAr.trim(),
      },
      skills: parsedSkills,
      displayOrder: form.displayOrder === "" ? 1 : Number(form.displayOrder),
      featured: Boolean(form.featured),
      published: Boolean(form.published),
      color: form.color,
      badge: isCourseLikeType(typedType) ? "COURSE" : "CERT",
    };

    const validation = validateCertificateInput(payload, isAr ? "ar" : "en");
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      flash(validation.message, "err");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const url = isEditing
        ? `/api/admin/certificates/${encodeURIComponent(form.id)}`
        : "/api/admin/certificates";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificate: payload }),
      });

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        if (json.errors) setFieldErrors(json.errors);
        flash(
          json.error ||
            (isAr ? "حدث خطأ أثناء حفظ الشهادة." : "Failed to save certificate."),
          "err"
        );
        return;
      }

      onCertificatesChange(json.certificates, json.etag);
      setFormOpen(false);
      flash(
        isEditing
          ? isAr
            ? "تم تحديث بيانات الشهادة وحفظها مباشرة ✓"
            : "Certificate updated successfully ✓"
          : isAr
            ? "تمت إضافة الشهادة وحفظها مباشرة ✓"
            : "Certificate added successfully ✓",
        "ok"
      );
    } catch {
      flash(
        isAr ? "تعذر الاتصال بالخادم. حاول مرة أخرى." : "Network error. Please try again.",
        "err"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublished = async (cert) => {
    if (togglingId) return;
    setTogglingId(cert.id);
    try {
      const nextPublished = cert.published === false ? true : false;
      const res = await fetch(`/api/admin/certificates/${encodeURIComponent(cert.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificate: { ...cert, published: nextPublished },
        }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        flash(json.error || (isAr ? "تعذر تغيير حالة النشر." : "Failed to update status."), "err");
        return;
      }
      onCertificatesChange(json.certificates, json.etag);
      flash(
        nextPublished
          ? isAr
            ? "تم نشر الشهادة على الموقع ✓"
            : "Certificate published ✓"
          : isAr
            ? "تم تحويل الشهادة إلى مسودة (مخفية من الموقع)"
            : "Certificate moved to draft (hidden from site)",
        "ok"
      );
    } catch {
      flash(isAr ? "تعذر الاتصال بالخادم." : "Network error.", "err");
    } finally {
      setTogglingId("");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget?.id || deleting) return;
    setDeleting(true);
    try {
      const targetId = deleteTarget.id;
      const res = await fetch(`/api/admin/certificates/${encodeURIComponent(targetId)}`, {
        method: "DELETE",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (res.status === 401) {
        setDeleteTarget(null);
        onUnauthorized?.();
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        console.error("[CertificatesTab] Delete failed:", res.status, json);
        flash(json.error || (isAr ? "تعذر حذف الشهادة." : "Failed to delete certificate."), "err");
        return;
      }
      onCertificatesChange(json.certificates, json.etag);
      const removedTitle = getCertificateTitle(deleteTarget, lang);
      if (isEditing && form.id === targetId) {
        setFormOpen(false);
        setIsEditing(false);
      }
      setDeleteTarget(null);
      flash(
        isAr
          ? `تم حذف «${removedTitle}» بنجاح ✓`
          : `Deleted "${removedTitle}" ✓`,
        "ok"
      );
    } catch (err) {
      console.error("[CertificatesTab] Delete network error:", err);
      flash(isAr ? "تعذر الاتصال بالخادم." : "Network error.", "err");
    } finally {
      setDeleting(false);
    }
  };

  const publishedCount = certificates.filter((c) => c.published !== false).length;
  const draftCount = certificates.length - publishedCount;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <Award className="h-5 w-5 text-gold" />
            <span>{isAr ? "إدارة الشهادات والدورات" : "Manage Certificates & Courses"}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isAr
              ? `الإجمالي: ${certificates.length} • منشورة: ${publishedCount} • مسودة: ${draftCount} — تُحفظ التغييرات فوراً وتظهر على الموقع العام مباشرة.`
              : `Total: ${certificates.length} • Published: ${publishedCount} • Drafts: ${draftCount} — Changes save immediately.`}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-4 py-2.5 text-xs font-bold text-navy-950 shadow-glow-gold transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          <span>{isAr ? "إضافة شهادة" : "Add Certificate"}</span>
        </button>
      </div>

      {/* Add / Edit Form */}
      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="glass-panel-strong space-y-5 rounded-2xl border-gold/40 p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-500/20 pb-3">
            <h3 className="font-display text-lg font-bold text-gold">
              {isEditing
                ? isAr
                  ? "تعديل الشهادة / الدورة"
                  : "Edit Certificate / Course"
                : isAr
                  ? "إضافة شهادة / دورة جديدة"
                  : "Add New Certificate / Course"}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label={isAr ? "إغلاق النموذج" : "Close form"}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-500/30 text-slate-300 transition hover:border-gold hover:text-gold"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Title AR (Required) */}
            <div>
              <label className={labelCls}>
                {isAr ? "العنوان (عربي) *" : "Title (Arabic) *"}
              </label>
              <input
                className={`${inputCls} ${fieldErrors.title ? "border-red-500/70" : ""}`}
                placeholder={isAr ? "مثال: تحليل البيانات الاحترافي من Google" : "Arabic title"}
                value={form.titleAr}
                onChange={(e) => {
                  setForm((p) => ({ ...p, titleAr: e.target.value }));
                  if (fieldErrors.title) setFieldErrors((er) => ({ ...er, title: "" }));
                }}
              />
              {fieldErrors.title ? (
                <p role="alert" className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-red-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.title}</span>
                </p>
              ) : null}
            </div>

            {/* Title EN */}
            <div>
              <label className={labelCls}>
                {isAr ? "العنوان (إنجليزي - اختياري)" : "Title (English - optional)"}
              </label>
              <input
                dir="ltr"
                className={inputCls}
                placeholder="e.g. Google Data Analytics Certificate"
                value={form.titleEn}
                onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))}
              />
            </div>

            {/* Type (Free-text input typed by user) */}
            <div>
              <label className={labelCls}>
                {isAr ? "النوع (اكتبه بحرية)" : "Type (write freely)"}
              </label>
              <input
                type="text"
                dir="auto"
                maxLength={60}
                className={`${inputCls} ${fieldErrors.type ? "border-red-500/70" : ""}`}
                placeholder={
                  isAr
                    ? "مثال: شهادة، دورة، ورشة عمل، دبلوم..."
                    : "e.g. Certificate, Course, Workshop, Diploma..."
                }
                value={form.type}
                onChange={(e) => {
                  setForm((p) => ({ ...p, type: e.target.value }));
                  if (fieldErrors.type) setFieldErrors((er) => ({ ...er, type: "" }));
                }}
              />
              {fieldErrors.type ? (
                <p role="alert" className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-red-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.type}</span>
                </p>
              ) : null}
            </div>

            {/* Date (Month & Year) */}
            <div>
              <label className={labelCls}>
                {isAr ? "تاريخ الحصول (شهر وسنة)" : "Issue Date (Month & Year)"}
              </label>
              <input
                type="month"
                dir="ltr"
                className={`${inputCls} ${fieldErrors.date ? "border-red-500/70" : ""}`}
                value={form.date}
                onChange={(e) => {
                  setForm((p) => ({ ...p, date: e.target.value, legacyYear: "" }));
                  if (fieldErrors.date) setFieldErrors((er) => ({ ...er, date: "" }));
                }}
              />
              {form.legacyYear && !form.date ? (
                <p className="mt-1 text-[11px] text-slate-400">
                  {isAr
                    ? `السنة المحفوظة حالياً: ${form.legacyYear} (يمكنك اختيار الشهر الآن)`
                    : `Current saved year: ${form.legacyYear}`}
                </p>
              ) : null}
              {fieldErrors.date ? (
                <p role="alert" className="mt-1 text-[11px] font-semibold text-red-300">
                  {fieldErrors.date}
                </p>
              ) : null}
            </div>

            {/* Issuer AR */}
            <div>
              <label className={labelCls}>
                {isAr ? "الجهة المانحة (عربي)" : "Issuing Organization (Arabic)"}
              </label>
              <input
                className={inputCls}
                placeholder={isAr ? "مثال: Google / Coursera / جامعة ذمار" : "e.g. Google / Coursera"}
                value={form.issuerAr}
                onChange={(e) => setForm((p) => ({ ...p, issuerAr: e.target.value }))}
              />
            </div>

            {/* Issuer EN */}
            <div>
              <label className={labelCls}>
                {isAr ? "الجهة المانحة (إنجليزي - اختياري)" : "Issuing Organization (English)"}
              </label>
              <input
                dir="ltr"
                className={inputCls}
                placeholder="e.g. Google / Coursera"
                value={form.issuerEn}
                onChange={(e) => setForm((p) => ({ ...p, issuerEn: e.target.value }))}
              />
            </div>

            {/* Credential ID */}
            <div>
              <label className={labelCls}>
                {isAr ? "رقم الاعتماد Credential ID (اختياري)" : "Credential ID (optional)"}
              </label>
              <input
                dir="ltr"
                className={inputCls}
                placeholder="e.g. ABC-123456"
                value={form.credentialId}
                onChange={(e) => setForm((p) => ({ ...p, credentialId: e.target.value }))}
              />
            </div>

            {/* Verification URL */}
            <div>
              <label className={labelCls}>
                {isAr ? "رابط التحقق من الشهادة (اختياري)" : "Verification URL (optional)"}
              </label>
              <input
                dir="ltr"
                type="url"
                className={`${inputCls} ${fieldErrors.verificationUrl ? "border-red-500/70" : ""}`}
                placeholder="https://www.coursera.org/verify/..."
                value={form.verificationUrl}
                onChange={(e) => {
                  setForm((p) => ({ ...p, verificationUrl: e.target.value }));
                  if (fieldErrors.verificationUrl) {
                    setFieldErrors((er) => ({ ...er, verificationUrl: "" }));
                  }
                }}
              />
              {fieldErrors.verificationUrl ? (
                <p role="alert" className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-red-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.verificationUrl}</span>
                </p>
              ) : null}
            </div>

            {/* Image Upload / URL + Live Preview */}
            <div className="sm:col-span-2">
              <label className={labelCls}>
                {isAr ? "صورة الشهادة (ارفع صورة أو أدخل رابطاً)" : "Certificate Image (Upload or URL)"}
              </label>
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-500/25 bg-navy-950/60 p-3.5 sm:flex-row sm:items-start">
                {/* Preview thumbnail */}
                <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-navy-900 sm:h-28 sm:w-44">
                  {form.image && isValidImageSrc(form.image) ? (
                    <>
                      <img
                        src={form.image}
                        alt={form.titleAr || "preview"}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, image: "" }))}
                        aria-label={isAr ? "إزالة الصورة" : "Remove image"}
                        className="absolute end-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-navy-950/85 text-white transition hover:bg-red-500"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-500">
                      <Award className="h-7 w-7" />
                      <span className="text-[10px]">
                        {isAr ? "معاينة الصورة" : "Image Preview"}
                      </span>
                    </div>
                  )}
                  {uploadingImage ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-navy-950/80 text-gold">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : null}
                </div>

                {/* Controls */}
                <div className="min-w-0 flex-1 space-y-2.5">
                  <input
                    dir="ltr"
                    className={`${inputCls} ${fieldErrors.image ? "border-red-500/70" : ""}`}
                    placeholder="https://... or /api/media/uploads/..."
                    value={form.image}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, image: e.target.value }));
                      if (fieldErrors.image) setFieldErrors((er) => ({ ...er, image: "" }));
                    }}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-gold/45 bg-gold/15 px-4 py-2 text-xs font-bold text-gold transition hover:bg-gold hover:text-navy-950 disabled:opacity-60"
                    >
                      {uploadingImage ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>
                        {uploadingImage
                          ? isAr
                            ? "جاري الرفع..."
                            : "Uploading..."
                          : isAr
                            ? "رفع صورة من الجهاز / الجوال"
                            : "Upload Image"}
                      </span>
                    </button>
                    <span className="text-[11px] text-slate-400">
                      JPG / PNG / WebP
                    </span>
                  </div>
                  {uploadError || fieldErrors.image ? (
                    <p role="alert" className="flex items-center gap-1 text-[11px] font-semibold text-red-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{uploadError || fieldErrors.image}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Description AR */}
            <div>
              <label className={labelCls}>
                {isAr ? "وصف مختصر (عربي - اختياري)" : "Short Description (Arabic - optional)"}
              </label>
              <textarea
                rows={2}
                className={inputCls}
                placeholder={isAr ? "نبذة سريعة عمّا تعلمته أو أنجزته..." : "Optional short summary"}
                value={form.descriptionAr}
                onChange={(e) => setForm((p) => ({ ...p, descriptionAr: e.target.value }))}
              />
            </div>

            {/* Description EN */}
            <div>
              <label className={labelCls}>
                {isAr ? "وصف مختصر (إنجليزي - اختياري)" : "Short Description (English - optional)"}
              </label>
              <textarea
                rows={2}
                dir="ltr"
                className={inputCls}
                placeholder="Optional short summary..."
                value={form.descriptionEn}
                onChange={(e) => setForm((p) => ({ ...p, descriptionEn: e.target.value }))}
              />
            </div>

            {/* Skills / Tags */}
            <div>
              <label className={labelCls}>
                {isAr ? "المهارات المرتبطة Tags (افصل بفاصلة)" : "Related Skills / Tags (comma-separated)"}
              </label>
              <input
                dir="auto"
                className={inputCls}
                placeholder={isAr ? "Python, Power BI, SQL, Data Analysis" : "Python, SQL, React"}
                value={form.skillsInput}
                onChange={(e) => setForm((p) => ({ ...p, skillsInput: e.target.value }))}
              />
              {parsedSkills.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsedSkills.map((tag, i) => (
                    <span
                      key={`${tag}-${i}`}
                      className="rounded-md border border-electric/35 bg-electric/15 px-2 py-0.5 font-mono text-[11px] font-medium text-electric-bright"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Display Order & Color */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>
                  {isAr ? "ترتيب العرض (رقم)" : "Display Order"}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  className={`${inputCls} ${fieldErrors.displayOrder ? "border-red-500/70" : ""}`}
                  value={form.displayOrder}
                  onChange={(e) => setForm((p) => ({ ...p, displayOrder: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelCls}>{isAr ? "لون البطاقة" : "Accent Color"}</label>
                <select
                  className={inputCls}
                  value={form.color}
                  onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                >
                  <option value="blue">Blue</option>
                  <option value="cyan">Cyan</option>
                  <option value="gold">Gold</option>
                </select>
              </div>
            </div>

            {/* Featured & Published toggles */}
            <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-500/25 bg-navy-950/60 p-3.5 transition hover:border-gold/50">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="h-4 w-4 accent-[#F5C451]"
                />
                <div className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Star className="h-3.5 w-3.5 text-gold" />
                    <span>{isAr ? "شهادة مميزة (Featured)" : "Featured"}</span>
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    {isAr ? "تظهر بعلامة مميزة ذهبية في البطاقة." : "Highlighted with a gold Featured badge."}
                  </span>
                </div>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-500/25 bg-navy-950/60 p-3.5 transition hover:border-emerald-400/50">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                  className="h-4 w-4 accent-emerald-500"
                />
                <div className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                    {form.published ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span>
                      {form.published
                        ? isAr
                          ? "منشورة على الموقع"
                          : "Published"
                        : isAr
                          ? "مسودة (مخفية)"
                          : "Draft (Hidden)"}
                    </span>
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    {isAr
                      ? "عند إلغاء التفعيل تُحفظ كمسودة ولا تظهر للزوار."
                      : "Uncheck to hide from the public portfolio."}
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-slate-500/20 pt-4 sm:flex-row">
            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-6 py-2.5 text-xs font-bold text-navy-950 shadow-glow-gold transition hover:brightness-105 disabled:opacity-60 sm:w-auto"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>
                {submitting
                  ? isAr
                    ? "جاري الحفظ..."
                    : "Saving..."
                  : isEditing
                    ? isAr
                      ? "حفظ التعديلات"
                      : "Save Changes"
                    : isAr
                      ? "حفظ وإضافة الشهادة"
                      : "Save Certificate"}
              </span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={closeForm}
              className="w-full rounded-xl border border-slate-500/35 px-5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5 sm:w-auto"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            {isEditing && form.id ? (
              <button
                type="button"
                disabled={submitting || deleting}
                onClick={() => {
                  const found = certificates.find((c) => c.id === form.id);
                  setDeleteTarget(
                    found || {
                      id: form.id,
                      title: { ar: form.titleAr, en: form.titleEn },
                    }
                  );
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/15 px-5 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500 hover:text-white disabled:opacity-60 sm:ms-auto sm:w-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isAr ? "حذف الشهادة" : "Delete Certificate"}</span>
              </button>
            ) : null}
          </div>
        </form>
      ) : null}

      {/* Search & Filter Toolbar */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? "ابحث بعنوان الشهادة أو الجهة..." : "Search by title or issuer..."}
            className={`${inputCls} ps-9`}
          />
        </div>
        <div className="flex flex-wrap gap-1.5 sm:shrink-0">
          {[
            { id: "all", label: isAr ? "الكل" : "All" },
            ...typeFilterOptions,
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTypeFilter(opt.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                typeFilter === opt.id
                  ? "border-gold bg-gold text-navy-950"
                  : "border-slate-500/30 bg-navy-950/60 text-slate-300 hover:border-gold/50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Certificates List */}
      {filtered.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center gap-2 rounded-2xl px-4 py-12 text-center">
          <Award className="h-8 w-8 text-slate-500" />
          <p className="text-sm font-semibold text-slate-300">
            {isAr
              ? "لا توجد شهادات أو دورات مطابقة لبحثك."
              : "No matching certificates or courses found."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cert) => {
            const title = getCertificateTitle(cert, lang);
            const issuer = getCertificateIssuer(cert, lang);
            const desc = getCertificateDescription(cert, lang);
            const formattedDate = formatCertificateDate(cert.date, lang);
            const isPublished = cert.published !== false;
            const isCourse = isCourseLikeType(cert.type);
            const typeLabel = formatCertificateType(cert.type, lang);

            return (
              <div
                key={cert.id}
                className={`glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-start sm:justify-between ${
                  cert.featured ? "border-gold/45" : ""
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {/* Thumbnail */}
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-navy-900">
                    {cert.image ? (
                      <img
                        src={cert.image}
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-500">
                        <Award className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          isCourse
                            ? "bg-electric-cyan/15 text-electric-cyan"
                            : "bg-electric/20 text-electric-bright"
                        }`}
                      >
                        {typeLabel}
                      </span>

                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          isPublished
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-600/40 text-slate-300"
                        }`}
                      >
                        {isPublished
                          ? isAr
                            ? "منشورة"
                            : "Published"
                          : isAr
                            ? "مسودة"
                            : "Draft"}
                      </span>

                      {cert.featured ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-gold/20 px-2 py-0.5 text-[10px] font-bold text-gold">
                          <Star className="h-3 w-3 fill-gold" />
                          <span>{isAr ? "مميزة" : "Featured"}</span>
                        </span>
                      ) : null}

                      <span className="rounded-md border border-slate-500/25 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        #{cert.displayOrder ?? 1}
                      </span>
                    </div>

                    <h3 className="mt-1.5 break-words font-display text-sm font-bold text-white sm:text-base">
                      {title}
                    </h3>

                    <p className="mt-0.5 break-words text-xs text-slate-400">
                      <span className="text-electric-bright">{issuer}</span>
                      {issuer && formattedDate ? " • " : ""}
                      <span className="font-mono">{formattedDate}</span>
                    </p>

                    {desc ? (
                      <p className="mt-1.5 line-clamp-2 break-words text-xs text-slate-300">
                        {desc}
                      </p>
                    ) : null}

                    {Array.isArray(cert.skills) && cert.skills.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {cert.skills.map((tag, i) => (
                          <span
                            key={`${cert.id}-sk-${i}`}
                            className="rounded border border-slate-500/25 bg-navy-950/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                  {cert.verificationUrl ? (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={isAr ? "فتح رابط التحقق" : "Open verification link"}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-500/25 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 transition hover:border-gold hover:text-gold"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span className="sm:hidden">{isAr ? "التحقق" : "Verify"}</span>
                    </a>
                  ) : null}

                  <button
                    type="button"
                    disabled={togglingId === cert.id}
                    onClick={() => handleTogglePublished(cert)}
                    title={
                      isPublished
                        ? isAr
                          ? "إخفاء كمسودة"
                          : "Move to draft"
                        : isAr
                          ? "نشر على الموقع"
                          : "Publish"
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-500/25 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300 disabled:opacity-50"
                  >
                    {togglingId === cert.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isPublished ? (
                      <Eye className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span className="sm:hidden">
                      {isPublished ? (isAr ? "منشورة" : "Live") : isAr ? "مسودة" : "Draft"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(cert)}
                    className="inline-flex items-center gap-1 rounded-lg bg-electric/20 px-2.5 py-1.5 text-[11px] font-bold text-electric-bright transition hover:bg-electric hover:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{isAr ? "تعديل" : "Edit"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cert)}
                    className="inline-flex min-h-[34px] touch-manipulation items-center gap-1 rounded-lg bg-red-500/15 px-3 py-1.5 text-[11px] font-bold text-red-300 transition hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isAr ? "حذف" : "Delete"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal (portaled above everything) */}
      {mounted && deleteTarget
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
              role="dialog"
              aria-modal="true"
              onClick={() => !deleting && setDeleteTarget(null)}
            >
              <div
                className="glass-panel-strong w-full max-w-md rounded-2xl border border-red-500/40 p-6 shadow-2xl animate-zoom-in"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                    <Trash2 className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-bold text-white">
                      {isAr ? "تأكيد حذف الشهادة" : "Confirm Delete"}
                    </h3>
                    <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-300">
                      {isAr ? (
                        <>
                          هل أنت متأكد من حذف{" "}
                          <span className="font-bold text-gold">
                            «{getCertificateTitle(deleteTarget, lang)}»
                          </span>{" "}
                          نهائياً من الموقع ولوحة التحكم؟
                        </>
                      ) : (
                        <>
                          Are you sure you want to permanently delete{" "}
                          <span className="font-bold text-gold">
                            &ldquo;{getCertificateTitle(deleteTarget, lang)}&rdquo;
                          </span>
                          ?
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setDeleteTarget(null)}
                    className="w-full rounded-xl border border-slate-500/35 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5 sm:w-auto sm:py-2"
                  >
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={confirmDelete}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-red-500 disabled:opacity-60 sm:w-auto sm:py-2"
                  >
                    {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    <span>
                      {deleting
                        ? isAr
                          ? "جاري الحذف..."
                          : "Deleting..."
                        : isAr
                          ? "نعم، احذف نهائياً"
                          : "Yes, Delete"}
                    </span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
