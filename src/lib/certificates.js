/**
 * Shared helpers for Certificate & Course normalization, validation,
 * sorting, and bilingual formatting.
 */

const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const ENGLISH_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function isValidHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidImageSrc(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return isValidHttpUrl(trimmed);
}

function toBilingual(val) {
  if (typeof val === "string") {
    const t = val.trim();
    return { ar: t, en: t };
  }
  const ar = typeof val?.ar === "string" ? val.ar.trim() : "";
  const en = typeof val?.en === "string" ? val.en.trim() : "";
  return {
    ar: ar || en,
    en: en || ar,
  };
}

export function getCertificateTitle(cert, lang = "ar") {
  if (!cert) return "";
  if (typeof cert.title === "string") return cert.title;
  return cert.title?.[lang] || cert.title?.ar || cert.title?.en || "";
}

export function getCertificateIssuer(cert, lang = "ar") {
  if (!cert) return "";
  if (typeof cert.issuer === "string") return cert.issuer;
  return cert.issuer?.[lang] || cert.issuer?.ar || cert.issuer?.en || "";
}

export function getCertificateDescription(cert, lang = "ar") {
  if (!cert) return "";
  if (typeof cert.description === "string") return cert.description;
  return cert.description?.[lang] || cert.description?.ar || cert.description?.en || "";
}

export function normalizeDateValue(rawDate) {
  const str = String(rawDate || "").trim();
  if (/^\d{4}-\d{2}$/.test(str)) return str;
  if (/^\d{4}$/.test(str)) return str;
  return str;
}

export function dateSortScore(rawDate) {
  const str = String(rawDate || "").trim();
  const ym = str.match(/^(\d{4})-(\d{2})/);
  if (ym) {
    return Number(ym[1]) * 100 + Number(ym[2]);
  }
  const y = str.match(/^(\d{4})/);
  if (y) {
    return Number(y[1]) * 100;
  }
  return 0;
}

export function formatCertificateDate(rawDate, lang = "ar") {
  const str = String(rawDate || "").trim();
  const ym = str.match(/^(\d{4})-(\d{2})$/);
  if (ym) {
    const year = ym[1];
    const monthIndex = Number(ym[2]) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      const monthName = lang === "ar" ? ARABIC_MONTHS[monthIndex] : ENGLISH_MONTHS[monthIndex];
      return `${monthName} ${year}`;
    }
  }
  return str;
}

export function isCourseLikeType(rawType) {
  const val = String(rawType || "").trim().toLowerCase();
  return val === "course" || val.includes("دورة") || val.includes("course");
}

export function formatCertificateType(rawType, lang = "ar") {
  const trimmed = String(rawType || "").trim();
  if (!trimmed) return lang === "ar" ? "شهادة" : "Certificate";
  const lower = trimmed.toLowerCase();
  if (lower === "certificate") return lang === "ar" ? "شهادة" : "Certificate";
  if (lower === "course") return lang === "ar" ? "دورة" : "Course";
  return trimmed;
}

export function normalizeCertificate(cert, index = 0) {
  const rawType = typeof cert?.type === "string" ? cert.type.trim() : "";
  const type = rawType || "certificate";
  const courseLike = isCourseLikeType(type);

  const rawColor = String(cert?.color || "").toLowerCase();
  const color = ["blue", "cyan", "gold"].includes(rawColor)
    ? rawColor
    : courseLike
      ? "cyan"
      : "blue";

  const rawSkills = Array.isArray(cert?.skills)
    ? cert.skills
    : typeof cert?.skills === "string"
      ? cert.skills.split(",")
      : [];
  const skills = rawSkills
    .map((s) => String(s || "").trim())
    .filter(Boolean);

  const parsedOrder = Number(cert?.displayOrder);
  const displayOrder = Number.isFinite(parsedOrder) ? Math.trunc(parsedOrder) : index + 1;

  const published = cert?.published === false ? false : true;
  const featured = Boolean(cert?.featured);

  const rawBadge = typeof cert?.badge === "string" ? cert.badge.trim() : "";
  const badge = rawBadge || (courseLike ? "COURSE" : "CERT");

  return {
    id: String(cert?.id || `cert-${Date.now()}-${index}`).trim(),
    title: toBilingual(cert?.title),
    type,
    issuer: toBilingual(cert?.issuer),
    date: normalizeDateValue(cert?.date),
    credentialId: typeof cert?.credentialId === "string" ? cert.credentialId.trim() : "",
    verificationUrl: typeof cert?.verificationUrl === "string" ? cert.verificationUrl.trim() : "",
    image: typeof cert?.image === "string" ? cert.image.trim() : "",
    description: toBilingual(cert?.description),
    skills,
    displayOrder,
    featured,
    published,
    badge,
    color,
  };
}

export function sortCertificates(list) {
  return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    const orderA = Number.isFinite(Number(a?.displayOrder)) ? Number(a.displayOrder) : 9999;
    const orderB = Number.isFinite(Number(b?.displayOrder)) ? Number(b.displayOrder) : 9999;
    if (orderA !== orderB) return orderA - orderB;

    const dateDiff = dateSortScore(b?.date) - dateSortScore(a?.date);
    if (dateDiff !== 0) return dateDiff;

    if (Boolean(b?.featured) !== Boolean(a?.featured)) {
      return b?.featured ? 1 : -1;
    }
    return 0;
  });
}

export function getPublishedCertificates(list) {
  return sortCertificates(
    (Array.isArray(list) ? list : []).filter((item) => item && item.published !== false)
  );
}

/**
 * Validates certificate create/update payload.
 * Returns { valid: boolean, errors: Record<string, string>, message: string }.
 */
export function validateCertificateInput(input, lang = "ar") {
  const isAr = lang === "ar";
  const errors = {};

  const titleAr = typeof input?.title === "string"
    ? input.title.trim()
    : typeof input?.title?.ar === "string"
      ? input.title.ar.trim()
      : "";
  const titleEn = typeof input?.title?.en === "string" ? input.title.en.trim() : "";

  if (!titleAr && !titleEn) {
    errors.title = isAr
      ? "عنوان الشهادة أو الدورة مطلوب."
      : "Certificate/course title is required.";
  }

  const rawType = typeof input?.type === "string" ? input.type.trim() : "";
  if (rawType.length > 60) {
    errors.type = isAr
      ? "نوع الشهادة طويل جداً (الحد الأقصى 60 حرفاً)."
      : "Type text is too long (max 60 characters).";
  }

  const verificationUrl =
    typeof input?.verificationUrl === "string" ? input.verificationUrl.trim() : "";
  if (verificationUrl && !isValidHttpUrl(verificationUrl)) {
    errors.verificationUrl = isAr
      ? "رابط التحقق غير صالح. يجب أن يبدأ بـ https:// أو http://"
      : "Invalid verification URL. Must start with https:// or http://";
  }

  const image = typeof input?.image === "string" ? input.image.trim() : "";
  if (image && !isValidImageSrc(image)) {
    errors.image = isAr
      ? "رابط الصورة غير صالح. ارفع صورة أو أدخل رابطاً يبدأ بـ https://"
      : "Invalid image URL. Upload an image or enter a valid https:// URL.";
  }

  if (
    input?.displayOrder !== undefined &&
    input?.displayOrder !== "" &&
    !Number.isFinite(Number(input.displayOrder))
  ) {
    errors.displayOrder = isAr
      ? "ترتيب العرض يجب أن يكون رقماً صحيحاً."
      : "Display order must be a valid number.";
  }

  const dateVal = String(input?.date || "").trim();
  if (dateVal && !/^\d{4}(-\d{2})?$/.test(dateVal)) {
    errors.date = isAr
      ? "صيغة التاريخ غير صالحة. استخدم الشهر والسنة (YYYY-MM)."
      : "Invalid date format. Use month and year (YYYY-MM).";
  }

  const firstError = Object.values(errors)[0] || "";
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstError,
  };
}
