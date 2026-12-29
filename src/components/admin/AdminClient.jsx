"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Briefcase,
  Camera,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  ImagePlus,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
  User,
  Wrench,
  X,
  Edit3,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { adminText } from "./adminText";
import CvTab from "./CvTab";
import SkillsTab from "./SkillsTab";
import ToolsTab from "./ToolsTab";
import TestimonialsTab from "./TestimonialsTab";
import CertificatesTab from "./CertificatesTab";
import WorkPrinciplesTab from "./WorkPrinciplesTab";
import ArticlesTab from "./ArticlesTab";

const MAX_PROJECT_IMAGES = 5;
const SERVER_ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const SERVER_MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB (matches /api/admin/upload)
const CLIENT_COMPRESS_MAX_DIM = 1600;
const CLIENT_SKIP_COMPRESS_BYTES = 1.2 * 1024 * 1024; // 1.2 MB

const EMPTY_PROJECT = {
  id: "",
  category: "web",
  image: "",
  images: [],
  title: { ar: "", en: "" },
  shortDesc: { ar: "", en: "" },
  fullDesc: { ar: "", en: "" },
  technologies: [],
  highlights: { ar: [], en: [] },
  role: { ar: "", en: "" },
  date: "",
  status: "",
  designDecision: { ar: "", en: "" },
  constraintProblem: { ar: "", en: "" },
  limitations: { ar: "", en: "" },
  metrics: [],
  testimonial: {
    quote: { ar: "", en: "" },
    clientName: { ar: "", en: "" },
  },
  liveUrl: "",
  githubUrl: "",
};

function createEmptySlots() {
  return Array(MAX_PROJECT_IMAGES).fill("");
}

function projectImagesToSlots(proj) {
  const slots = createEmptySlots();
  const list = [];
  if (Array.isArray(proj?.images)) {
    for (const item of proj.images) {
      if (typeof item === "string" && item.trim()) {
        list.push(item.trim());
      }
    }
  }
  if (list.length === 0 && typeof proj?.image === "string" && proj.image.trim()) {
    list.push(proj.image.trim());
  }
  for (let i = 0; i < Math.min(list.length, MAX_PROJECT_IMAGES); i++) {
    slots[i] = list[i];
  }
  return slots;
}

function isLikelyImageFile(file) {
  if (!file) return false;
  if (typeof file.type === "string" && file.type.startsWith("image/")) return true;
  // Some mobile browsers omit MIME type on certain gallery picks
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

/**
 * Compresses/resizes large phone photos client-side before sending to /api/admin/upload
 * so uploads stay fast, lightweight, and within the 5 MB server limit.
 */
async function compressImageForUpload(file) {
  const mime = (file.type || "").toLowerCase();
  const serverAcceptsMime = SERVER_ALLOWED_IMAGE_TYPES.has(mime);

  // Small already-supported files can upload as-is to preserve crisp original bytes
  if (serverAcceptsMime && file.size <= CLIENT_SKIP_COMPRESS_BYTES) {
    return file;
  }

  let source;
  let width = 0;
  let height = 0;
  let cleanup = () => {};

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
      cleanup = () => {
        if (typeof bitmap.close === "function") bitmap.close();
      };
    } catch {
      const img = await loadHtmlImage(file);
      source = img;
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
    }
  } else {
    const img = await loadHtmlImage(file);
    source = img;
    width = img.naturalWidth || img.width;
    height = img.naturalHeight || img.height;
  }

  try {
    if (!width || !height) {
      throw new Error("IMAGE_DECODE_FAILED");
    }

    const scale = Math.min(1, CLIENT_COMPRESS_MAX_DIM / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("CANVAS_UNAVAILABLE");
    }

    const keepPng = mime === "image/png" && file.size <= 3 * 1024 * 1024;
    const outputType = keepPng ? "image/png" : "image/jpeg";
    const qualityLevels = outputType === "image/png" ? [1] : [0.85, 0.72, 0.58];

    if (outputType === "image/jpeg") {
      ctx.fillStyle = "#0A1E5A";
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(source, 0, 0, targetW, targetH);

    let blob = null;
    for (const q of qualityLevels) {
      blob = await new Promise((resolve) => canvas.toBlob(resolve, outputType, q));
      if (blob && blob.size <= SERVER_MAX_IMAGE_BYTES) break;
    }

    if (!blob) {
      throw new Error("COMPRESS_FAILED");
    }

    // If PNG stayed too large, re-encode as JPEG
    if (outputType === "image/png" && blob.size > SERVER_MAX_IMAGE_BYTES) {
      ctx.fillStyle = "#0A1E5A";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(source, 0, 0, targetW, targetH);
      blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
      if (!blob) throw new Error("COMPRESS_FAILED");
    }

    const finalType = blob.type || outputType;
    const ext = finalType === "image/png" ? ".png" : finalType === "image/webp" ? ".webp" : ".jpg";
    const baseName = (file.name || "project-image").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}${ext}`, { type: finalType });
  } finally {
    cleanup();
  }
}

const EMPTY_EXPERIENCE = {
  id: "",
  date: { ar: "", en: "" },
  role: { ar: "", en: "" },
  company: { ar: "", en: "" },
  description: { ar: "", en: "" },
  achievements: { ar: [], en: [] },
};

const inputCls =
  "w-full rounded-xl border border-soft/30 bg-page/80 px-3.5 py-2.5 text-sm text-ink placeholder:text-soft transition focus:border-accent focus:outline-none";

const labelCls = "mb-1.5 block text-xs font-semibold text-soft";

function LangToggle({ lang, setLang }) {
  return (
    <div
      role="group"
      aria-label="Language Switcher"
      className="flex items-center rounded-xl border border-soft/30 bg-page/90 p-1"
    >
      <button
        type="button"
        onClick={() => setLang("ar")}
        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
          lang === "ar"
            ? "bg-accent text-onaccent"
            : "text-soft hover:text-ink"
        }`}
      >
        عربي
      </button>
      <span className="px-0.5 text-soft">|</span>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition ${
          lang === "en"
            ? "bg-accent text-onaccent"
            : "text-soft hover:text-ink"
        }`}
      >
        EN
      </button>
    </div>
  );
}

export default function AdminClient({ initialAuthenticated }) {
  const { lang, setLang, setData: setGlobalData } = useApp();
  const t = adminText[lang] || adminText.ar;
  const isRtl = lang === "ar";

  const [authenticated, setAuthenticated] = useState(Boolean(initialAuthenticated));
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [draft, setDraft] = useState(null);
  const dataEtagRef = useRef("");
  const [loadingData, setLoadingData] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'ok' | 'err', text: string }
  const [activeTab, setActiveTab] = useState("overview");

  // Photo upload
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const profileFileRef = useRef(null);
  const projectSlotRefs = useRef([]);

  // Project editor modal/inline state
  const [editingProject, setEditingProject] = useState(null);
  const [techInput, setTechInput] = useState("");
  const [hlArInput, setHlArInput] = useState("");
  const [hlEnInput, setHlEnInput] = useState("");
  const [projectImageSlots, setProjectImageSlots] = useState(createEmptySlots);
  const [uploadingSlots, setUploadingSlots] = useState(() => Array(MAX_PROJECT_IMAGES).fill(false));
  const [slotErrors, setSlotErrors] = useState(() => Array(MAX_PROJECT_IMAGES).fill(""));

  // Experience add form
  const [showNewExp, setShowNewExp] = useState(false);
  const [newExp, setNewExp] = useState(EMPTY_EXPERIENCE);
  const [newExpAchAr, setNewExpAchAr] = useState("");
  const [newExpAchEn, setNewExpAchEn] = useState("");

  const flash = useCallback((text, type = "ok") => {
    setNotice({ text, type });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 3600);
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/content", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setDraft(null);
        return;
      }
      const json = await res.json();
      if (json?.data) {
        setDraft(json.data);
        dataEtagRef.current = typeof json.etag === "string" ? json.etag : "";
        setDirty(false);
      }
    } catch {
      flash(t.saveError, "err");
    } finally {
      setLoadingData(false);
    }
  }, [flash, t.saveError]);

  useEffect(() => {
    if (authenticated && !draft) {
      loadAdminData();
    }
  }, [authenticated, draft, loadAdminData]);

  const mutateDraft = (updater) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      updater(next);
      return next;
    });
    setDirty(true);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setLoginError(t.wrongPassword);
        return;
      }
      setPassword("");
      setAuthenticated(true);
      await loadAdminData();
    } catch {
      setLoginError(t.wrongPassword);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setDraft(null);
    setDirty(false);
    flash(t.loggedOut, "ok");
  };

  const handleSaveAll = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: draft,
          etag: dataEtagRef.current || undefined,
        }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        flash(json?.error || t.saveError, "err");
        return;
      }
      setDraft(json.data);
      setGlobalData(json.data);
      dataEtagRef.current = typeof json.etag === "string" ? json.etag : "";
      setDirty(false);
      flash(t.savedOk, "ok");
    } catch {
      flash(t.saveError, "err");
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("target", "profile");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        flash(json?.message || t.photo.uploadError, "err");
        return;
      }
      setDraft((prev) => ({
        ...prev,
        siteConfig: { ...prev.siteConfig, profileImage: json.url },
      }));
      setGlobalData((prev) => ({
        ...prev,
        siteConfig: { ...prev.siteConfig, profileImage: json.url },
      }));
      flash(t.photo.uploadedOk, "ok");
    } catch {
      flash(t.photo.uploadError, "err");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const openNewProject = () => {
    setEditingProject({
      ...structuredClone(EMPTY_PROJECT),
      id: `proj-${Date.now()}`,
    });
    setTechInput("Next.js, Tailwind CSS");
    setHlArInput("");
    setHlEnInput("");
    setProjectImageSlots(createEmptySlots());
    setUploadingSlots(Array(MAX_PROJECT_IMAGES).fill(false));
    setSlotErrors(Array(MAX_PROJECT_IMAGES).fill(""));
  };

  const openEditProject = (proj) => {
    const cloned = structuredClone(proj);
    setEditingProject({
      ...structuredClone(EMPTY_PROJECT),
      ...cloned,
      title: { ar: cloned.title?.ar || "", en: cloned.title?.en || "" },
      shortDesc: { ar: cloned.shortDesc?.ar || "", en: cloned.shortDesc?.en || "" },
      fullDesc: { ar: cloned.fullDesc?.ar || "", en: cloned.fullDesc?.en || "" },
      role: { ar: cloned.role?.ar || "", en: cloned.role?.en || "" },
      date: cloned.date || "",
      status: cloned.status || "",
      designDecision: {
        ar: cloned.designDecision?.ar || "",
        en: cloned.designDecision?.en || "",
      },
      constraintProblem: {
        ar: cloned.constraintProblem?.ar || "",
        en: cloned.constraintProblem?.en || "",
      },
      limitations: {
        ar: cloned.limitations?.ar || "",
        en: cloned.limitations?.en || "",
      },
      metrics: Array.isArray(cloned.metrics)
        ? cloned.metrics.map((m) => ({
            value: m?.value || "",
            label: { ar: m?.label?.ar || "", en: m?.label?.en || "" },
          }))
        : [],
      testimonial: {
        quote: {
          ar: cloned.testimonial?.quote?.ar || "",
          en: cloned.testimonial?.quote?.en || "",
        },
        clientName: {
          ar: cloned.testimonial?.clientName?.ar || "",
          en: cloned.testimonial?.clientName?.en || "",
        },
      },
    });
    setTechInput((proj.technologies || []).join(", "));
    setHlArInput((proj.highlights?.ar || []).join("\n"));
    setHlEnInput((proj.highlights?.en || []).join("\n"));
    setProjectImageSlots(projectImagesToSlots(proj));
    setUploadingSlots(Array(MAX_PROJECT_IMAGES).fill(false));
    setSlotErrors(Array(MAX_PROJECT_IMAGES).fill(""));
  };

  const setSlotError = (slotIndex, msg) => {
    setSlotErrors((prev) => {
      const next = [...prev];
      next[slotIndex] = msg;
      return next;
    });
  };

  const setSlotUploading = (slotIndex, isUploading) => {
    setUploadingSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = isUploading;
      return next;
    });
  };

  const handleProjectSlotUpload = async (slotIndex, e) => {
    const file = e.target.files?.[0];
    // Reset input immediately so picking the same photo again triggers onChange
    e.target.value = "";
    if (!file || !editingProject) return;

    setSlotError(slotIndex, "");

    if (!isLikelyImageFile(file)) {
      setSlotError(slotIndex, t.projects.invalidImageType);
      flash(t.projects.invalidImageType, "err");
      return;
    }

    setSlotUploading(slotIndex, true);
    try {
      const preparedFile = await compressImageForUpload(file);

      if (preparedFile.size > SERVER_MAX_IMAGE_BYTES) {
        setSlotError(slotIndex, t.projects.imageTooLarge);
        flash(t.projects.imageTooLarge, "err");
        return;
      }

      const fd = new FormData();
      fd.append("file", preparedFile);
      fd.append("target", "project");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.ok || !json.url) {
        const msg =
          json?.message ||
          (json?.error === "INVALID_TYPE"
            ? t.projects.invalidImageType
            : json?.error === "FILE_TOO_LARGE"
              ? t.projects.imageTooLarge
              : json?.error === "STORAGE_NOT_CONFIGURED"
                ? isRtl
                  ? "خدمة التخزين السحابي (Vercel Blob) غير مُفعّلة. أضف BLOB_READ_WRITE_TOKEN في إعدادات Vercel."
                  : "Vercel Blob storage is not configured (missing BLOB_READ_WRITE_TOKEN)."
                : t.projects.uploadSlotError);
        setSlotError(slotIndex, msg);
        flash(msg, "err");
        return;
      }

      setProjectImageSlots((prev) => {
        const next = [...prev];
        next[slotIndex] = json.url;
        return next;
      });
      setEditingProject((prev) => {
        if (!prev) return prev;
        return slotIndex === 0 ? { ...prev, image: json.url } : prev;
      });
      flash(
        isRtl
          ? `تم رفع الصورة ${slotIndex + 1} بنجاح ✓`
          : `Image ${slotIndex + 1} uploaded ✓`,
        "ok"
      );
    } catch (err) {
      const msg =
        err?.message === "IMAGE_DECODE_FAILED"
          ? t.projects.invalidImageType
          : t.projects.uploadSlotError;
      setSlotError(slotIndex, msg);
      flash(msg, "err");
    } finally {
      setSlotUploading(slotIndex, false);
    }
  };

  const handleRemoveProjectSlot = (slotIndex) => {
    setProjectImageSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = "";
      return next;
    });
    setSlotError(slotIndex, "");
    if (slotIndex === 0) {
      setEditingProject((prev) => (prev ? { ...prev, image: "" } : prev));
    }
  };

  const applyProjectEdit = (e) => {
    e.preventDefault();
    if (!editingProject) return;

    if (uploadingSlots.some(Boolean)) {
      flash(
        isRtl
          ? "انتظر حتى يكتمل رفع الصور أولاً."
          : "Please wait for image uploads to finish.",
        "err"
      );
      return;
    }

    const coverUrl = (projectImageSlots[0] || "").trim();
    if (!coverUrl) {
      setSlotError(0, t.projects.coverRequiredError);
      flash(t.projects.coverRequiredError, "err");
      return;
    }

    const finalImages = projectImageSlots.map((url) => url.trim()).filter(Boolean);

    const cleanedMetrics = (editingProject.metrics || [])
      .map((m) => ({
        value: (m.value || "").trim(),
        label: {
          ar: (m.label?.ar || "").trim(),
          en: (m.label?.en || "").trim(),
        },
      }))
      .filter((m) => m.value || m.label.ar || m.label.en);

    const finalized = {
      ...editingProject,
      image: finalImages[0],
      images: finalImages,
      technologies: techInput
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      metrics: (editingProject.metrics || [])
        .map((m) => ({
          value: (m.value || "").trim(),
          label: {
            ar: (m.label?.ar || "").trim(),
            en: (m.label?.en || "").trim(),
          },
        }))
        .filter((m) => m.value || m.label.ar || m.label.en),
      highlights: {
        ar: hlArInput
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        en: hlEnInput
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
      },
      metrics: cleanedMetrics,
    };
    mutateDraft((d) => {
      const idx = d.projects.findIndex((p) => p.id === finalized.id);
      if (idx >= 0) {
        d.projects[idx] = finalized;
      } else {
        d.projects.unshift(finalized);
      }
    });
    setEditingProject(null);
    setProjectImageSlots(createEmptySlots());
    setSlotErrors(Array(MAX_PROJECT_IMAGES).fill(""));
    flash(t.projects.rememberSave, "ok");
  };

  const deleteProject = (id) => {
    if (!window.confirm(t.projects.confirmDelete)) return;
    mutateDraft((d) => {
      d.projects = d.projects.filter((p) => p.id !== id);
    });
    flash(t.projects.rememberSave, "ok");
  };

  const addExperience = (e) => {
    e.preventDefault();
    const entry = {
      ...newExp,
      id: `exp-${Date.now()}`,
      achievements: {
        ar: newExpAchAr.split("\n").map((x) => x.trim()).filter(Boolean),
        en: newExpAchEn.split("\n").map((x) => x.trim()).filter(Boolean),
      },
    };
    mutateDraft((d) => {
      d.experiences.unshift(entry);
    });
    setNewExp(EMPTY_EXPERIENCE);
    setNewExpAchAr("");
    setNewExpAchEn("");
    setShowNewExp(false);
    flash(t.projects.rememberSave, "ok");
  };

  // ===================================================================
  // LOGIN VIEW (shown exclusively to unauthenticated visitors)
  // ===================================================================
  if (!authenticated) {
    return (
      <div
        dir={isRtl ? "rtl" : "ltr"}
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-page bg-artboard-dark bg-grid-pattern px-4 py-12 text-ink"
      >
        <div className="absolute end-5 top-5 flex items-center gap-2.5">
          <LangToggle lang={lang} setLang={setLang} />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-soft/30 bg-page/80 px-3 py-1.5 text-xs font-semibold text-soft transition hover:border-accent hover:text-accent"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{t.backToSite}</span>
          </Link>
        </div>

        <div className="glass-panel-strong relative w-full max-w-md overflow-hidden rounded-3xl border border-accent/35 shadow-2xl">
          {/* Code window header */}
          <div
            dir="ltr"
            className="flex items-center justify-between border-b border-soft/15 bg-page/90 px-4 py-2.5"
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5A6070]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#1E63FF]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#1E63FF]" />
              <span className="ml-2 font-mono text-[11px] text-soft">
                admin_auth.secure
              </span>
            </div>
            <Lock className="h-3.5 w-3.5 text-accent" />
          </div>

          <div className="p-7 sm:p-8">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/45 bg-accent/10 text-accent shadow-glow-accent">
              <ShieldCheck className="h-7 w-7" />
            </div>

            <div className="text-center">
              <span className="inline-block rounded-full border border-accent/35 bg-accent/10 px-3 py-0.5 text-[11px] font-bold text-accent">
                {t.badge}
              </span>
              <h1 className="mt-3 font-display text-2xl font-extrabold text-ink">
                {t.loginTitle}
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-soft">
                {t.loginSubtitle}
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-password" className={labelCls}>
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    autoFocus
                    required
                    className={`${inputCls} pe-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-soft transition hover:text-accent"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginError ? (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{loginError}</span>
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loginLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-onaccent shadow-glow-accent transition hover:brightness-105 disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                <span>{loginLoading ? t.loggingIn : t.loginButton}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ===================================================================
  // AUTHENTICATED DASHBOARD
  // ===================================================================
  const tabs = [
    { id: "overview", label: t.tabs.overview, icon: LayoutDashboard },
    { id: "profile", label: t.tabs.profile, icon: User },
    { id: "cv", label: t.tabs.cv, icon: FileText },
    { id: "photo", label: t.tabs.photo, icon: Camera },
    { id: "projects", label: t.tabs.projects, icon: FolderKanban },
    { id: "certificates", label: t.tabs.certificates, icon: Award },
    { id: "skills", label: t.tabs.skills, icon: Sparkles },
    { id: "tools", label: t.tabs.tools, icon: Wrench },
    { id: "experience", label: t.tabs.experience, icon: Briefcase },
    { id: "testimonials", label: t.tabs.testimonials, icon: MessageSquareQuote },
    { id: "ambitions", label: t.tabs.ambitions, icon: Target },
    { id: "workPrinciples", label: t.tabs.workPrinciples, icon: Layers },
    { id: "articles", label: t.tabs.articles, icon: BookOpen },
  ];

  const totalSkills = draft
    ? draft.skillCategories.reduce((sum, cat) => sum + cat.skills.length, 0)
    : 0;

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen bg-page bg-artboard-dark text-ink"
    >
      {/* Top Sticky Admin Bar */}
      <header className="sticky top-0 z-40 border-b border-soft/20 bg-page/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/45 bg-page text-accent">
              <Code2 className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-extrabold text-ink">{t.brand}</p>
              <span className="font-mono text-[10px] font-bold uppercase text-accent">
                {t.badge}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LangToggle lang={lang} setLang={setLang} />

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-soft/30 bg-page px-3 py-2 text-xs font-semibold text-soft transition hover:border-accent hover:text-ink"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.viewSite}</span>
            </Link>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving || !draft}
              className={`relative inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                dirty
                  ? "bg-accent text-onaccent shadow-glow-accent"
                  : "border border-accent/40 bg-accent/15 text-accent hover:bg-accent hover:text-onaccent"
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? t.saving : t.saveAll}</span>
              {dirty ? (
                <span className="h-2 w-2 rounded-full bg-accent" title={t.unsaved} />
              ) : null}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-bold text-accent transition hover:bg-accent hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.logout}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Notification Banner */}
      {notice ? (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-bold shadow-2xl backdrop-blur-xl animate-zoom-in ${
            notice.type === "err"
              ? "border-accent/50 bg-accent/95 text-accent"
              : "border-accent/50 bg-page/95 text-ink"
          }`}
        >
          {notice.type === "err" ? (
            <AlertCircle className="h-4 w-4 text-accent" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-accent" />
          )}
          <span>{notice.text}</span>
        </div>
      ) : null}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-7 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3">
          <nav className="glass-panel flex flex-wrap gap-1.5 rounded-2xl p-2 lg:flex-col lg:flex-nowrap lg:p-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors duration-150 sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-sm ${
                    active
                      ? "bg-accent text-onaccent shadow-glow-accent"
                      : "bg-transparent text-soft hover:bg-white/5 hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-9">
          {loadingData || !draft ? (
            <div className="glass-panel flex h-64 items-center justify-center rounded-2xl text-sm text-soft">
              {t.loadingData}
            </div>
          ) : null}

          {/* ---------------- OVERVIEW TAB ---------------- */}
          {draft && activeTab === "overview" ? (
            <div className="space-y-6">
              <div className="glass-panel rounded-2xl p-6">
                <h1 className="font-display text-2xl font-extrabold text-ink">
                  {t.overview.title}
                </h1>
                <p className="mt-2 text-sm text-soft">{t.overview.subtitle}</p>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
                  {[
                    { label: t.overview.projectsCount, val: draft.projects.length, tab: "projects" },
                    { label: t.overview.certificatesCount, val: (draft.certificates || []).length, tab: "certificates" },
                    { label: t.overview.categoriesCount, val: draft.skillCategories.length, tab: "skills" },
                    { label: t.overview.skillsCount, val: totalSkills, tab: "skills" },
                    { label: t.overview.toolsCount, val: (draft.masteredTools || []).length, tab: "tools" },
                    { label: t.overview.expCount, val: draft.experiences.length, tab: "experience" },
                    { label: t.overview.testimonialsCount, val: (draft.testimonials || []).length, tab: "testimonials" },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className="rounded-2xl border border-soft/20 bg-page/70 p-4 text-center transition hover:border-accent/60"
                    >
                      <p className="font-display text-3xl font-extrabold text-accent">{stat.val}</p>
                      <p className="mt-1 text-xs font-medium text-soft">{stat.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-panel flex items-start gap-3.5 rounded-2xl border-accent/30 p-5">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-accent" />
                <div>
                  <h2 className="text-sm font-bold text-accent">{t.overview.tipTitle}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-soft">
                    {t.overview.tipBody}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------- MY DATA TAB ---------------- */}
          {draft && activeTab === "profile" ? (
            <div className="glass-panel space-y-6 rounded-2xl p-6">
              <h2 className="font-display text-xl font-bold text-ink">{t.profile.title}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>{t.profile.nameAr}</label>
                  <input
                    className={inputCls}
                    value={draft.personalInfo.name.ar}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.name.ar = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.nameEn}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.name.en}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.name.en = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.shortNameAr}</label>
                  <input
                    className={inputCls}
                    value={draft.personalInfo.shortName.ar}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.shortName.ar = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.shortNameEn}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.shortName.en}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.shortName.en = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.jobTitleAr}</label>
                  <input
                    className={inputCls}
                    value={draft.personalInfo.jobTitle.ar}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.jobTitle.ar = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.jobTitleEn}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.jobTitle.en}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.jobTitle.en = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    {isRtl ? "جملة التموضع تحت الاسم (عربي)" : "Hero Positioning Statement (Arabic)"}
                  </label>
                  <input
                    className={inputCls}
                    value={draft.personalInfo.heroPositioning?.ar ?? ""}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        d.personalInfo.heroPositioning = {
                          ...(d.personalInfo.heroPositioning || {}),
                          ar: e.target.value,
                        };
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    {isRtl ? "الكلمة المميزة باللون (عربي)" : "Highlighted Word (Arabic)"}
                  </label>
                  <input
                    className={inputCls}
                    value={draft.personalInfo.heroPositioning?.highlightAr ?? ""}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        d.personalInfo.heroPositioning = {
                          ...(d.personalInfo.heroPositioning || {}),
                          highlightAr: e.target.value,
                        };
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    {isRtl ? "جملة التموضع تحت الاسم (إنجليزي)" : "Hero Positioning Statement (English)"}
                  </label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.heroPositioning?.en ?? ""}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        d.personalInfo.heroPositioning = {
                          ...(d.personalInfo.heroPositioning || {}),
                          en: e.target.value,
                        };
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    {isRtl ? "الكلمة المميزة باللون (إنجليزي)" : "Highlighted Word (English)"}
                  </label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.heroPositioning?.highlightEn ?? ""}
                    onChange={(e) =>
                      mutateDraft((d) => {
                        d.personalInfo.heroPositioning = {
                          ...(d.personalInfo.heroPositioning || {}),
                          highlightEn: e.target.value,
                        };
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.majorAr}</label>
                  <input
                    className={inputCls}
                    value={draft.personalInfo.major.ar}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.major.ar = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.majorEn}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.major.en}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.major.en = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.locationAr}</label>
                  <input
                    className={inputCls}
                    value={draft.personalInfo.location.ar}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.location.ar = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.locationEn}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.location.en}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.location.en = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.email}</label>
                  <input
                    dir="ltr"
                    type="email"
                    className={inputCls}
                    value={draft.personalInfo.email}
                    onChange={(e) => mutateDraft((d) => {
                      d.personalInfo.email = e.target.value;
                      d.personalInfo.socials.email.url = `mailto:${e.target.value}`;
                      d.personalInfo.socials.email.handle = e.target.value;
                    })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.mapsUrl}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.googleMapsUrl}
                    onChange={(e) => mutateDraft((d) => { d.personalInfo.googleMapsUrl = e.target.value; })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.whatsappDisplay}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.whatsappDisplay}
                    onChange={(e) => mutateDraft((d) => {
                      d.personalInfo.whatsappDisplay = e.target.value;
                      d.personalInfo.socials.whatsapp.handle = e.target.value;
                    })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.whatsappNumber}</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={draft.personalInfo.whatsappNumber}
                    onChange={(e) => mutateDraft((d) => {
                      const digits = e.target.value.replace(/\D/g, "");
                      d.personalInfo.whatsappNumber = digits;
                      d.personalInfo.socials.whatsapp.url = `https://wa.me/${digits}`;
                    })}
                  />
                </div>
              </div>

              <div className="border-t border-soft/20 pt-5">
                <h3 className="mb-4 text-sm font-bold text-accent">{t.profile.socialsTitle}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {["github", "linkedin", "instagram", "x", "snapchat"].map((key) => (
                    <div key={key}>
                      <label className={`${labelCls} uppercase`}>{key}</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={draft.personalInfo.socials[key]?.url || ""}
                        onChange={(e) => mutateDraft((d) => {
                          const val = e.target.value.trim();
                          d.personalInfo.socials[key].url = val;
                          d.personalInfo.socials[key].handle = val;
                          d.personalInfo.socials[key].isPlaceholder =
                            !val || val.includes("YOUR_");
                        })}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------- CV TAB ---------------- */}
          {draft && activeTab === "cv" ? (
            <CvTab draft={draft} mutateDraft={mutateDraft} lang={lang} />
          ) : null}

          {/* ---------------- PHOTO TAB ---------------- */}
          {draft && activeTab === "photo" ? (
            <div className="glass-panel rounded-2xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-ink">{t.photo.title}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-soft">
                {t.photo.subtitle}
              </p>

              <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row">
                <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-full border-[3.5px] border-accent p-1.5 shadow-glow-accent">
                  <img
                    src={draft.siteConfig.profileImage}
                    alt={t.photo.currentLabel}
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                </div>
                <div className="space-y-3 text-center sm:text-start">
                  <p className="text-xs font-medium text-soft">{t.photo.currentLabel}</p>
                  <p dir="ltr" className="font-mono text-xs text-accent">
                    public/profile.jpg
                  </p>
                  <input
                    ref={profileFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProfilePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => profileFileRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-onaccent shadow-glow-accent transition hover:brightness-105 disabled:opacity-60"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{uploadingPhoto ? t.photo.uploading : t.photo.uploadBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------- PROJECTS TAB ---------------- */}
          {draft && activeTab === "projects" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-ink">{t.projects.title}</h2>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-onaccent shadow-glow-accent"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.projects.addBtn}</span>
                </button>
              </div>

              {editingProject ? (
                <form
                  onSubmit={applyProjectEdit}
                  className="glass-panel-strong space-y-4 rounded-2xl border-accent/40 p-6"
                >
                  <h3 className="font-display text-lg font-bold text-accent">
                    {draft.projects.some((p) => p.id === editingProject.id)
                      ? t.projects.editProjectTitle
                      : t.projects.newProjectTitle}
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>{t.projects.titleAr}</label>
                      <input
                        required
                        className={inputCls}
                        value={editingProject.title.ar}
                        onChange={(e) => setEditingProject((p) => ({ ...p, title: { ...p.title, ar: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.titleEn}</label>
                      <input
                        required
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.title.en}
                        onChange={(e) => setEditingProject((p) => ({ ...p, title: { ...p.title, en: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.category}</label>
                      <select
                        className={inputCls}
                        value={editingProject.category}
                        onChange={(e) => setEditingProject((p) => ({ ...p, category: e.target.value }))}
                      >
                        <option value="web">Web / ويب</option>
                        <option value="apps">Apps / تطبيقات</option>
                        <option value="ai">AI / ذكاء اصطناعي</option>
                        <option value="business">Business / أعمال</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.technologies}</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={techInput}
                        onChange={(e) => setTechInput(e.target.value)}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <div className="mb-2">
                        <label className="block text-xs font-semibold text-soft">
                          {t.projects.galleryTitle}
                        </label>
                        <p className="mt-1 text-[11px] leading-relaxed text-soft">
                          {t.projects.galleryHint}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {projectImageSlots.map((slotUrl, slotIdx) => {
                          const isCover = slotIdx === 0;
                          const isUploading = uploadingSlots[slotIdx];
                          const slotError = slotErrors[slotIdx];
                          const slotTitle = isCover
                            ? t.projects.coverLabel
                            : `${t.projects.extraLabel} ${slotIdx + 1}`;

                          return (
                            <div
                              key={`project-slot-${slotIdx}`}
                              className={`flex flex-col rounded-2xl border p-3 transition ${
                                slotError
                                  ? "border-accent/60 bg-accent/5"
                                  : isCover
                                    ? "border-accent/45 bg-accent/5"
                                    : "border-soft/30 bg-page/60"
                              }`}
                            >
                              <div className="mb-2.5 flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-soft">
                                  {slotTitle}
                                </span>
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                    isCover
                                      ? "bg-accent/20 text-accent"
                                      : "bg-soft/70 text-soft"
                                  }`}
                                >
                                  {isCover ? t.projects.coverBadge : t.projects.optionalBadge}
                                </span>
                              </div>

                              <input
                                ref={(el) => {
                                  projectSlotRefs.current[slotIdx] = el;
                                }}
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleProjectSlotUpload(slotIdx, e)}
                                className="hidden"
                              />

                              {slotUrl ? (
                                <div className="space-y-2.5">
                                  <div className="relative h-36 w-full overflow-hidden rounded-xl border border-soft/10 bg-page">
                                    <img
                                      src={slotUrl}
                                      alt={slotTitle}
                                      className="h-full w-full object-cover"
                                    />
                                    <button
                                      type="button"
                                      disabled={isUploading}
                                      onClick={() => handleRemoveProjectSlot(slotIdx)}
                                      aria-label={`${t.projects.removeImage} ${slotTitle}`}
                                      title={t.projects.removeImage}
                                      className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-soft/25 bg-page/85 text-ink backdrop-blur-md transition hover:border-accent hover:bg-accent"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                    {isUploading ? (
                                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-page/75 text-xs font-semibold text-accent backdrop-blur-sm">
                                        <Loader2 className="h-6 w-6 animate-spin" />
                                        <span>{t.projects.uploadingSlot}</span>
                                      </div>
                                    ) : null}
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      disabled={isUploading}
                                      onClick={() => projectSlotRefs.current[slotIdx]?.click()}
                                      className="inline-flex min-h-[40px] flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-accent/45 bg-accent/15 px-3 py-2 text-xs font-bold text-accent transition hover:bg-accent hover:text-onaccent disabled:opacity-60"
                                    >
                                      <RefreshCw className="h-3.5 w-3.5" />
                                      <span>{t.projects.replaceImage}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isUploading}
                                      onClick={() => handleRemoveProjectSlot(slotIdx)}
                                      className="inline-flex min-h-[40px] touch-manipulation items-center justify-center gap-1 rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-bold text-accent transition hover:bg-accent hover:text-ink disabled:opacity-60"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      <span>{t.projects.removeImage}</span>
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isUploading}
                                  onClick={() => projectSlotRefs.current[slotIdx]?.click()}
                                  className="flex min-h-[144px] w-full touch-manipulation flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-soft/40 bg-page/60 px-3 py-5 text-center transition hover:border-accent/65 hover:bg-accent/10 active:scale-[0.99] disabled:opacity-70"
                                >
                                  {isUploading ? (
                                    <>
                                      <Loader2 className="h-7 w-7 animate-spin text-accent" />
                                      <span className="text-xs font-semibold text-accent">
                                        {t.projects.uploadingSlot}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                                        <ImagePlus className="h-5 w-5" />
                                      </span>
                                      <span className="text-xs font-semibold leading-snug text-soft">
                                        {t.projects.tapToUpload}
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-soft">
                                        <Upload className="h-3 w-3" />
                                        <span>JPG / PNG / WebP</span>
                                      </span>
                                    </>
                                  )}
                                </button>
                              )}

                              {slotError ? (
                                <p
                                  role="alert"
                                  className="mt-2 flex items-start gap-1.5 text-[11px] font-semibold text-accent"
                                >
                                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                  <span>{slotError}</span>
                                </p>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.shortDescAr}</label>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={editingProject.shortDesc.ar}
                        onChange={(e) => setEditingProject((p) => ({ ...p, shortDesc: { ...p.shortDesc, ar: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.shortDescEn}</label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.shortDesc.en}
                        onChange={(e) => setEditingProject((p) => ({ ...p, shortDesc: { ...p.shortDesc, en: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.fullDescAr}</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={editingProject.fullDesc.ar}
                        onChange={(e) => setEditingProject((p) => ({ ...p, fullDesc: { ...p.fullDesc, ar: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.fullDescEn}</label>
                      <textarea
                        rows={3}
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.fullDesc.en}
                        onChange={(e) => setEditingProject((p) => ({ ...p, fullDesc: { ...p.fullDesc, en: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.highlightsAr}</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={hlArInput}
                        onChange={(e) => setHlArInput(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.highlightsEn}</label>
                      <textarea
                        rows={3}
                        dir="ltr"
                        className={inputCls}
                        value={hlEnInput}
                        onChange={(e) => setHlEnInput(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.liveUrl}</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.liveUrl}
                        onChange={(e) => setEditingProject((p) => ({ ...p, liveUrl: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.githubUrl}</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.githubUrl}
                        onChange={(e) => setEditingProject((p) => ({ ...p, githubUrl: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.roleAr}</label>
                      <input
                        className={inputCls}
                        value={editingProject.role?.ar || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            role: { ...p.role, ar: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.roleEn}</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.role?.en || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            role: { ...p.role, en: e.target.value },
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={labelCls}>{t.projects.projectDate}</label>
                      <input
                        className={inputCls}
                        placeholder={t.projects.projectDatePlaceholder}
                        value={editingProject.date || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({ ...p, date: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.statusLabel}</label>
                      <select
                        className={inputCls}
                        value={editingProject.status || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({ ...p, status: e.target.value }))
                        }
                      >
                        <option value="">{t.projects.statusNone}</option>
                        <option value="live">{t.projects.statusLive}</option>
                        <option value="in_progress">{t.projects.statusInProgress}</option>
                        <option value="completed">{t.projects.statusCompleted}</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelCls}>{t.projects.designDecisionAr}</label>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={editingProject.designDecision?.ar || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            designDecision: { ...p.designDecision, ar: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.designDecisionEn}</label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.designDecision?.en || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            designDecision: { ...p.designDecision, en: e.target.value },
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={labelCls}>{t.projects.constraintProblemAr}</label>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={editingProject.constraintProblem?.ar || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            constraintProblem: { ...p.constraintProblem, ar: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.constraintProblemEn}</label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.constraintProblem?.en || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            constraintProblem: { ...p.constraintProblem, en: e.target.value },
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={labelCls}>{t.projects.limitationsAr}</label>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={editingProject.limitations?.ar || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            limitations: { ...p.limitations, ar: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.projects.limitationsEn}</label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        className={inputCls}
                        value={editingProject.limitations?.en || ""}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            limitations: { ...p.limitations, en: e.target.value },
                          }))
                        }
                      />
                    </div>

                    {/* Dynamic Project Metrics */}
                    <div className="sm:col-span-2 rounded-2xl border border-soft/20 bg-page/60 p-4">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-bold text-ink">
                          {t.projects.metricsTitle}
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject((p) => ({
                              ...p,
                              metrics: [
                                ...(p.metrics || []),
                                { value: "", label: { ar: "", en: "" } },
                              ],
                            }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-accent/15 px-3 py-1.5 text-xs font-bold text-accent transition hover:bg-accent hover:text-onaccent"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{t.projects.addMetricBtn}</span>
                        </button>
                      </div>
                      {(editingProject.metrics || []).length > 0 ? (
                        <div className="space-y-2.5">
                          {(editingProject.metrics || []).map((metric, mIdx) => (
                            <div
                              key={`metric-${mIdx}`}
                              className="grid gap-2 rounded-xl border border-soft/20 bg-page/60 p-3 sm:grid-cols-[1fr_1.4fr_1.4fr_auto]"
                            >
                              <input
                                dir="ltr"
                                className={inputCls}
                                placeholder={t.projects.metricValuePlaceholder}
                                value={metric.value || ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setEditingProject((p) => ({
                                    ...p,
                                    metrics: (p.metrics || []).map((item, idx) =>
                                      idx === mIdx ? { ...item, value: val } : item
                                    ),
                                  }));
                                }}
                              />
                              <input
                                className={inputCls}
                                placeholder={t.projects.metricLabelArPlaceholder}
                                value={metric.label?.ar || ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setEditingProject((p) => ({
                                    ...p,
                                    metrics: (p.metrics || []).map((item, idx) =>
                                      idx === mIdx
                                        ? { ...item, label: { ...item.label, ar: val } }
                                        : item
                                    ),
                                  }));
                                }}
                              />
                              <input
                                dir="ltr"
                                className={inputCls}
                                placeholder={t.projects.metricLabelEnPlaceholder}
                                value={metric.label?.en || ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setEditingProject((p) => ({
                                    ...p,
                                    metrics: (p.metrics || []).map((item, idx) =>
                                      idx === mIdx
                                        ? { ...item, label: { ...item.label, en: val } }
                                        : item
                                    ),
                                  }));
                                }}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingProject((p) => ({
                                    ...p,
                                    metrics: (p.metrics || []).filter((_, idx) => idx !== mIdx),
                                  }))
                                }
                                aria-label={t.projects.removeMetricBtn}
                                className="inline-flex items-center justify-center gap-1 rounded-xl bg-accent/15 px-3 py-2 text-xs font-bold text-accent transition hover:bg-accent hover:text-onaccent"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span className="sm:hidden">{t.projects.removeMetricBtn}</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    {/* Optional Client Testimonial */}
                    <div className="sm:col-span-2 rounded-2xl border border-soft/20 bg-page/60 p-4">
                      <label className="mb-3 block text-xs font-bold text-ink">
                        {t.projects.testimonialTitle}
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className={labelCls}>{t.projects.testimonialQuoteAr}</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={editingProject.testimonial?.quote?.ar || ""}
                            onChange={(e) =>
                              setEditingProject((p) => ({
                                ...p,
                                testimonial: {
                                  ...p.testimonial,
                                  quote: { ...p.testimonial?.quote, ar: e.target.value },
                                },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>{t.projects.testimonialQuoteEn}</label>
                          <textarea
                            rows={2}
                            dir="ltr"
                            className={inputCls}
                            value={editingProject.testimonial?.quote?.en || ""}
                            onChange={(e) =>
                              setEditingProject((p) => ({
                                ...p,
                                testimonial: {
                                  ...p.testimonial,
                                  quote: { ...p.testimonial?.quote, en: e.target.value },
                                },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>{t.projects.testimonialClientAr}</label>
                          <input
                            className={inputCls}
                            value={editingProject.testimonial?.clientName?.ar || ""}
                            onChange={(e) =>
                              setEditingProject((p) => ({
                                ...p,
                                testimonial: {
                                  ...p.testimonial,
                                  clientName: {
                                    ...p.testimonial?.clientName,
                                    ar: e.target.value,
                                  },
                                },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>{t.projects.testimonialClientEn}</label>
                          <input
                            dir="ltr"
                            className={inputCls}
                            value={editingProject.testimonial?.clientName?.en || ""}
                            onChange={(e) =>
                              setEditingProject((p) => ({
                                ...p,
                                testimonial: {
                                  ...p.testimonial,
                                  clientName: {
                                    ...p.testimonial?.clientName,
                                    en: e.target.value,
                                  },
                                },
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="submit"
                      disabled={uploadingSlots.some(Boolean)}
                      className="rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-onaccent disabled:opacity-60"
                    >
                      {t.projects.saveItem}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="rounded-xl border border-soft/35 px-5 py-2.5 text-xs font-semibold text-soft"
                    >
                      {t.projects.cancel}
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2">
                {draft.projects.map((p) => (
                  <div
                    key={p.id}
                    className="glass-panel flex gap-4 overflow-hidden rounded-2xl p-3.5"
                  >
                    <img
                      src={p.image}
                      alt={p.title[lang]}
                      className="h-24 w-24 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="w-fit rounded bg-accent/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-accent">
                        {p.category}
                      </span>
                      <h3 className="mt-1 truncate text-sm font-bold text-ink">
                        {p.title[lang]}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-xs text-soft">
                        {p.shortDesc[lang]}
                      </p>
                      <div className="mt-auto flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => openEditProject(p)}
                          className="inline-flex items-center gap-1 rounded-lg bg-accent/20 px-2.5 py-1 text-[11px] font-bold text-accent hover:bg-accent hover:text-ink"
                        >
                          <Edit3 className="h-3 w-3" />
                          {t.projects.editBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-accent/15 px-2.5 py-1 text-[11px] font-bold text-accent hover:bg-accent hover:text-ink"
                        >
                          <Trash2 className="h-3 w-3" />
                          {t.projects.deleteBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* ---------------- CERTIFICATES TAB ---------------- */}
          {draft && activeTab === "certificates" ? (
            <CertificatesTab
              draft={draft}
              lang={lang}
              flash={flash}
              onUnauthorized={() => {
                setAuthenticated(false);
                setDraft(null);
              }}
              onCertificatesChange={(nextCertificates, nextEtag) => {
                setDraft((prev) => (prev ? { ...prev, certificates: nextCertificates } : prev));
                setGlobalData((prev) => (prev ? { ...prev, certificates: nextCertificates } : prev));
                if (typeof nextEtag === "string") {
                  dataEtagRef.current = nextEtag;
                }
              }}
            />
          ) : null}

          {/* ---------------- SKILLS TAB ---------------- */}
          {draft && activeTab === "skills" ? (
            <SkillsTab draft={draft} mutateDraft={mutateDraft} lang={lang} flash={flash} />
          ) : null}

          {/* ---------------- TOOLS TAB ---------------- */}
          {draft && activeTab === "tools" ? (
            <ToolsTab draft={draft} mutateDraft={mutateDraft} lang={lang} flash={flash} />
          ) : null}

          {/* ---------------- TESTIMONIALS TAB ---------------- */}
          {draft && activeTab === "testimonials" ? (
            <TestimonialsTab draft={draft} mutateDraft={mutateDraft} lang={lang} flash={flash} />
          ) : null}

          {/* ---------------- EXPERIENCE TAB ---------------- */}
          {draft && activeTab === "experience" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-ink">
                  {t.experience.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewExp((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-onaccent"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.experience.addBtn}</span>
                </button>
              </div>

              {showNewExp ? (
                <form
                  onSubmit={addExperience}
                  className="glass-panel-strong space-y-4 rounded-2xl border-accent/40 p-6"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>{t.experience.dateAr}</label>
                      <input
                        required
                        className={inputCls}
                        placeholder="2025 — حتى الآن"
                        value={newExp.date.ar}
                        onChange={(e) => setNewExp((x) => ({ ...x, date: { ...x.date, ar: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.dateEn}</label>
                      <input
                        required
                        dir="ltr"
                        className={inputCls}
                        placeholder="2025 — Present"
                        value={newExp.date.en}
                        onChange={(e) => setNewExp((x) => ({ ...x, date: { ...x.date, en: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.roleAr}</label>
                      <input
                        required
                        className={inputCls}
                        value={newExp.role.ar}
                        onChange={(e) => setNewExp((x) => ({ ...x, role: { ...x.role, ar: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.roleEn}</label>
                      <input
                        required
                        dir="ltr"
                        className={inputCls}
                        value={newExp.role.en}
                        onChange={(e) => setNewExp((x) => ({ ...x, role: { ...x.role, en: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.companyAr}</label>
                      <input
                        required
                        className={inputCls}
                        value={newExp.company.ar}
                        onChange={(e) => setNewExp((x) => ({ ...x, company: { ...x.company, ar: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.companyEn}</label>
                      <input
                        required
                        dir="ltr"
                        className={inputCls}
                        value={newExp.company.en}
                        onChange={(e) => setNewExp((x) => ({ ...x, company: { ...x.company, en: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.descAr}</label>
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={newExp.description.ar}
                        onChange={(e) => setNewExp((x) => ({ ...x, description: { ...x.description, ar: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.descEn}</label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        className={inputCls}
                        value={newExp.description.en}
                        onChange={(e) => setNewExp((x) => ({ ...x, description: { ...x.description, en: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.achievementsAr}</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={newExpAchAr}
                        onChange={(e) => setNewExpAchAr(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.experience.achievementsEn}</label>
                      <textarea
                        rows={3}
                        dir="ltr"
                        className={inputCls}
                        value={newExpAchEn}
                        onChange={(e) => setNewExpAchEn(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="submit"
                      className="rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-onaccent"
                    >
                      {t.experience.saveItem}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewExp(false)}
                      className="rounded-xl border border-soft/35 px-5 py-2.5 text-xs text-soft"
                    >
                      {t.experience.cancel}
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="space-y-4">
                {draft.experiences.map((exp, idx) => (
                  <div key={exp.id} className="glass-panel rounded-2xl p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-accent">
                          {exp.date[lang]}
                        </span>
                        <h3 className="mt-2 font-display text-base font-bold text-ink">
                          {exp.role[lang]}
                        </h3>
                        <p className="text-xs text-accent">{exp.company[lang]}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => mutateDraft((d) => { d.experiences.splice(idx, 1); })}
                        className="inline-flex items-center gap-1 rounded-lg bg-accent/15 px-3 py-1.5 text-xs font-bold text-accent hover:bg-accent hover:text-ink"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.experience.deleteBtn}</span>
                      </button>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-soft">
                      {exp.description[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* ---------------- AMBITIONS TAB ---------------- */}
          {draft && activeTab === "ambitions" ? (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-ink">{t.ambitions.title}</h2>
              {draft.ambitions.map((goal, idx) => (
                <div key={goal.id} className="glass-panel space-y-4 rounded-2xl p-6">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>{t.ambitions.timeframeAr}</label>
                      <input
                        className={inputCls}
                        value={goal.timeframe.ar}
                        onChange={(e) => mutateDraft((d) => { d.ambitions[idx].timeframe.ar = e.target.value; })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.ambitions.timeframeEn}</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={goal.timeframe.en}
                        onChange={(e) => mutateDraft((d) => { d.ambitions[idx].timeframe.en = e.target.value; })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.ambitions.color}</label>
                      <select
                        className={inputCls}
                        value={goal.color}
                        onChange={(e) => mutateDraft((d) => { d.ambitions[idx].color = e.target.value; })}
                      >
                        <option value="cyan">Cyan</option>
                        <option value="blue">Electric Blue</option>
                        <option value="gold">Gold</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>{t.ambitions.titleAr}</label>
                      <input
                        className={inputCls}
                        value={goal.title.ar}
                        onChange={(e) => mutateDraft((d) => { d.ambitions[idx].title.ar = e.target.value; })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.ambitions.titleEn}</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={goal.title.en}
                        onChange={(e) => mutateDraft((d) => { d.ambitions[idx].title.en = e.target.value; })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.ambitions.descAr}</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={goal.description.ar}
                        onChange={(e) => mutateDraft((d) => { d.ambitions[idx].description.ar = e.target.value; })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{t.ambitions.descEn}</label>
                      <textarea
                        rows={3}
                        dir="ltr"
                        className={inputCls}
                        value={goal.description.en}
                        onChange={(e) => mutateDraft((d) => { d.ambitions[idx].description.en = e.target.value; })}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {draft && activeTab === "workPrinciples" ? (
            <WorkPrinciplesTab
              draft={draft}
              mutateDraft={mutateDraft}
              isRtl={isRtl}
              inputCls={inputCls}
              labelCls={labelCls}
            />
          ) : null}

          {draft && activeTab === "articles" ? (
            <ArticlesTab
              draft={draft}
              mutateDraft={mutateDraft}
              isRtl={isRtl}
              inputCls={inputCls}
              labelCls={labelCls}
              compressImageForUpload={compressImageForUpload}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
