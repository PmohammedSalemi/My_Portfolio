"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  AlertTriangle,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Lightbulb,
  MessageCircle,
  Quote,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { BLUR_PLACEHOLDER_DATA_URL, prefetchImageUrl } from "@/lib/blurPlaceholder";

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

function clampZoom(val) {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(val.toFixed(2))));
}

function getTouchDistance(touches) {
  if (!touches || touches.length < 2) return 0;
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

export default function ProjectModal({
  project,
  lang,
  s,
  whatsappNumber,
  onClose,
  onLink,
}) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mainLoaded, setMainLoaded] = useState(false);
  const [lbLoaded, setLbLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Lightbox zoom & pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const modalTouchRef = useRef({ x: 0, y: 0 });
  const lbSwipeRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const pinchRef = useRef({ active: false, startDist: 0, startZoom: 1 });
  const lastTapRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const galleryImages = useMemo(() => {
    if (!project) return [];
    if (Array.isArray(project.images) && project.images.length > 0) {
      const cleaned = project.images.filter(Boolean);
      if (cleaned.length > 0) return cleaned;
    }
    return project.image ? [project.image] : [];
  }, [project]);

  // Reset image index when project changes & prefetch adjacent image
  useEffect(() => {
    setActiveImgIdx(0);
    setLightboxOpen(false);
    setMainLoaded(false);
    setLbLoaded(false);
    if (galleryImages[1]) prefetchImageUrl(galleryImages[1], 1200);
  }, [project?.id, galleryImages]);

  useEffect(() => {
    if (!galleryImages.length) return;
    const nextUrl = galleryImages[(activeImgIdx + 1) % galleryImages.length];
    const prevUrl = galleryImages[(activeImgIdx - 1 + galleryImages.length) % galleryImages.length];
    if (nextUrl) prefetchImageUrl(nextUrl, lightboxOpen ? 1600 : 1200);
    if (prevUrl) prefetchImageUrl(prevUrl, lightboxOpen ? 1600 : 1200);
  }, [activeImgIdx, galleryImages, lightboxOpen]);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    dragRef.current.active = false;
  }, []);

  const openLightboxAt = useCallback(
    (idx) => {
      if (typeof idx === "number" && idx !== activeImgIdx) {
        setLbLoaded(false);
        setActiveImgIdx(idx);
      }
      resetZoom();
      setLightboxOpen(true);
    },
    [activeImgIdx, resetZoom]
  );

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    resetZoom();
  }, [resetZoom]);

  const goPrev = useCallback(() => {
    if (galleryImages.length <= 1) return;
    resetZoom();
    setMainLoaded(false);
    setLbLoaded(false);
    setActiveImgIdx((idx) => (idx - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length, resetZoom]);

  const goNext = useCallback(() => {
    if (galleryImages.length <= 1) return;
    resetZoom();
    setMainLoaded(false);
    setLbLoaded(false);
    setActiveImgIdx((idx) => (idx + 1) % galleryImages.length);
  }, [galleryImages.length, resetZoom]);

  const adjustZoom = useCallback((delta) => {
    setZoom((prev) => {
      const next = clampZoom(prev + delta);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const toggleDoubleZoom = useCallback(() => {
    setZoom((prev) => {
      if (prev > 1.05) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return 2;
    });
  }, []);

  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (lightboxOpen) closeLightbox();
        else onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [project, lightboxOpen, closeLightbox, onClose, goPrev, goNext]);

  const handleModalTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    modalTouchRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleModalTouchEnd = (e) => {
    const touch = e.changedTouches?.[0];
    if (!touch || galleryImages.length <= 1) return;
    const dx = touch.clientX - modalTouchRef.current.x;
    const dy = touch.clientY - modalTouchRef.current.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleLightboxWheel = (e) => {
    e.preventDefault();
    adjustZoom(e.deltaY < 0 ? 0.35 : -0.35);
  };

  const handleLightboxMouseDown = (e) => {
    if (zoom <= 1) return;
    e.preventDefault();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: pan.x,
      baseY: pan.y,
    };
    setIsDragging(true);
  };

  const handleLightboxMouseMove = (e) => {
    if (!dragRef.current.active || zoom <= 1) return;
    setPan({
      x: dragRef.current.baseX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.baseY + (e.clientY - dragRef.current.startY),
    });
  };

  const handleLightboxMouseUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleLightboxTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchRef.current = {
        active: true,
        startDist: getTouchDistance(e.touches),
        startZoom: zoom,
      };
      dragRef.current.active = false;
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      lbSwipeRef.current = { x: touch.clientX, y: touch.clientY };
      if (zoom > 1) {
        dragRef.current = {
          active: true,
          startX: touch.clientX,
          startY: touch.clientY,
          baseX: pan.x,
          baseY: pan.y,
        };
        setIsDragging(true);
      }
    }
  };

  const handleLightboxTouchMove = (e) => {
    if (pinchRef.current.active && e.touches.length === 2) {
      const dist = getTouchDistance(e.touches);
      if (pinchRef.current.startDist > 0) {
        const nextZoom = clampZoom(
          pinchRef.current.startZoom * (dist / pinchRef.current.startDist)
        );
        setZoom(nextZoom);
        if (nextZoom <= 1) setPan({ x: 0, y: 0 });
      }
      return;
    }
    if (dragRef.current.active && e.touches.length === 1 && zoom > 1) {
      const touch = e.touches[0];
      setPan({
        x: dragRef.current.baseX + (touch.clientX - dragRef.current.startX),
        y: dragRef.current.baseY + (touch.clientY - dragRef.current.startY),
      });
    }
  };

  const handleLightboxTouchEnd = (e) => {
    if (pinchRef.current.active) {
      if (e.touches.length < 2) pinchRef.current.active = false;
      return;
    }
    if (dragRef.current.active) {
      dragRef.current.active = false;
      setIsDragging(false);
    }
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.clientX - lbSwipeRef.current.x;
    const dy = touch.clientY - lbSwipeRef.current.y;

    if (zoom <= 1.05 && galleryImages.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
      return;
    }

    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        toggleDoubleZoom();
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    }
  };

  if (!project) return null;

  const activeSrc = galleryImages[activeImgIdx] || project.image;
  const isAr = lang === "ar";
  const pickLocalized = (obj) => {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.ar || obj.en || "";
  };
  const detailRows = [
    { label: isAr ? "دوري في المشروع" : "My Role", value: pickLocalized(project.role) },
    { label: isAr ? "تاريخ المشروع" : "Date", value: pickLocalized(project.projectDate) },
    { label: isAr ? "حالة المشروع" : "Status", value: pickLocalized(project.status) },
    { label: isAr ? "قرار تصميمي/تقني" : "Key Decision", value: pickLocalized(project.decision) },
    { label: isAr ? "قيد أو تحدٍّ" : "Constraint", value: pickLocalized(project.constraint) },
    { label: isAr ? "حدود المشروع" : "Limitations", value: pickLocalized(project.limitations) },
  ].filter((row) => row.value && row.value.trim());
  const metrics = Array.isArray(project.metrics)
    ? project.metrics.filter((m) => (m?.value || "").trim() || (pickLocalized(m?.label) || "").trim())
    : [];
  const testimonial = project.clientTestimonial;
  const testimonialQuote = pickLocalized(testimonial?.quote).trim();
  const testimonialName = pickLocalized(testimonial?.clientName).trim();
  const whatsappMessage = encodeURIComponent(
    isAr
      ? `مرحباً، شاهدت مشروع «${project.title?.ar || project.title?.en || ""}» وأرغب في الاستفسار عنه.`
      : `Hello, I saw the “${project.title?.en || project.title?.ar || ""}” project and would like to ask about it.`
  );
  const whatsappHref = `https://wa.me/${(project.whatsappNumber || "").replace(/\D/g, "")}?text=${whatsappMessage}`;

  return (
    <>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-page/85 p-3 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label={project.title[lang]}
        onClick={onClose}
      >
        <div
          className="glass-panel-strong relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-accent/35 shadow-2xl animate-zoom-in"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top controls bar (LTR flex so counter and X NEVER overlap) */}
          <div
            dir="ltr"
            className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-soft/10 bg-page/95 px-3.5 py-2.5 sm:px-4"
          >
            <div className="flex items-center gap-2">
              {galleryImages.length > 0 ? (
                <span className="rounded-full border border-soft/20 bg-white/10 px-3 py-1 font-mono text-xs font-bold text-ink">
                  {activeImgIdx + 1} / {galleryImages.length}
                </span>
              ) : null}
              <span className="hidden rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-accent sm:inline-block">
                {project.category}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={s.modalClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-soft/25 bg-page text-ink transition hover:border-accent hover:text-accent"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Multi-image gallery viewport */}
          <div
            className="group/main relative h-60 w-full select-none overflow-hidden bg-page sm:h-72 md:h-80"
            onTouchStart={handleModalTouchStart}
            onTouchEnd={handleModalTouchEnd}
          >
            {!mainLoaded ? (
              <div className="absolute inset-0 animate-pulse bg-soft/60" aria-hidden="true" />
            ) : null}

            <Image
              key={`${project.id}-${activeImgIdx}`}
              src={activeSrc}
              alt={`${project.title[lang]} — ${activeImgIdx + 1}`}
              fill
              quality={75}
              sizes="(max-width: 768px) 96vw, 672px"
              placeholder="blur"
              blurDataURL={BLUR_PLACEHOLDER_DATA_URL}
              onLoad={() => setMainLoaded(true)}
              onClick={() => openLightboxAt(activeImgIdx)}
              title={lang === "ar" ? "اضغط لتكبير الصورة" : "Click to enlarge"}
              className={`cursor-zoom-in object-contain p-1 transition-opacity duration-200 ${
                mainLoaded ? "opacity-100" : "opacity-0"
              }`}
              draggable={false}
            />

            <button
              type="button"
              onClick={() => openLightboxAt(activeImgIdx)}
              aria-label={lang === "ar" ? "تكبير الصورة" : "Enlarge image"}
              className="absolute bottom-3 end-3 z-10 inline-flex cursor-zoom-in items-center gap-1.5 rounded-full border border-soft/25 bg-page/85 px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-accent hover:text-accent"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              <span>{lang === "ar" ? "تكبير" : "Zoom"}</span>
            </button>

            {galleryImages.length > 1 ? (
              <div
                dir="ltr"
                className="pointer-events-none absolute inset-x-2.5 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between sm:inset-x-3"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label={lang === "ar" ? "الصورة السابقة" : "Previous image"}
                  className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-soft/25 bg-page/85 text-ink transition hover:border-accent hover:bg-page hover:text-accent sm:h-10 sm:w-10"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label={lang === "ar" ? "الصورة التالية" : "Next image"}
                  className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-soft/25 bg-page/85 text-ink transition hover:border-accent hover:bg-page hover:text-accent sm:h-10 sm:w-10"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            ) : null}
          </div>

          {/* Thumbnail previews under main image (clicking opens enlarged popup) */}
          {galleryImages.length > 1 ? (
            <div className="border-y border-soft/15 bg-soft/70 px-3 py-3 dark:bg-page/75 sm:px-6">
              <div className="flex max-w-full items-center justify-start gap-2.5 overflow-x-auto pb-0.5 sm:justify-center">
                {galleryImages.map((imgSrc, i) => {
                  const isActive = i === activeImgIdx;
                  return (
                    <button
                      key={`${project.id}-thumb-${i}`}
                      type="button"
                      onClick={() => openLightboxAt(i)}
                      onMouseEnter={() => prefetchImageUrl(imgSrc, 1600)}
                      aria-label={`${project.title[lang]} ${i + 1}`}
                      aria-current={isActive ? "true" : undefined}
                      title={lang === "ar" ? "اضغط لعرض الصورة مكبّرة" : "Click to view enlarged"}
                      className={`relative h-14 w-20 shrink-0 cursor-zoom-in overflow-hidden rounded-xl border-2 transition-all duration-200 sm:h-16 sm:w-24 ${
                        isActive
                          ? "scale-105 border-accent opacity-100 ring-2 ring-accent/30"
                          : "border-transparent opacity-65 hover:border-accent/50 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={imgSrc}
                        alt={`${project.title[lang]} thumbnail ${i + 1}`}
                        fill
                        quality={65}
                        sizes="96px"
                        loading="lazy"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Project title & details cleanly below the images */}
          <div className="p-4 sm:p-6 md:p-8">
            {(() => {
              const otherLang = lang === "ar" ? "en" : "ar";
              const pickText = (val) => {
                if (!val) return "";
                if (typeof val === "string") return val.trim();
                return (val[lang] || val[otherLang] || "").trim();
              };

              const roleText = pickText(project.role);
              const dateText = (project.date || "").trim();
              const statusKey = (project.status || "").trim();
              const statusLabel = statusKey && s.modalStatusLabels?.[statusKey]
                ? s.modalStatusLabels[statusKey]
                : "";
              const statusStyle =
                statusKey === "live"
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : statusKey === "in_progress"
                    ? "border-accent/50 bg-accent/15 text-accent"
                    : "border-accent/40 bg-accent/10 text-accent";

              const highlightsList = Array.isArray(project.highlights?.[lang]) && project.highlights[lang].length > 0
                ? project.highlights[lang]
                : Array.isArray(project.highlights?.[otherLang])
                  ? project.highlights[otherLang]
                  : [];

              const techList = Array.isArray(project.technologies)
                ? project.technologies.filter((t) => Boolean(t && t.trim()))
                : [];

              const metricsList = (Array.isArray(project.metrics) ? project.metrics : [])
                .map((m) => ({
                  value: (m?.value || "").trim(),
                  label: pickText(m?.label),
                }))
                .filter((m) => m.value || m.label);

              const designDecisionText = pickText(project.designDecision);
              const constraintText = pickText(project.constraintProblem);
              const limitationsText = pickText(project.limitations);

              const testimonialQuote = pickText(project.testimonial?.quote);
              const testimonialClient = pickText(project.testimonial?.clientName);

              const liveUrl = (project.liveUrl || "").trim();
              const githubUrl = (project.githubUrl || "").trim();

              const cleanPhone = String(whatsappNumber || "966501063909").replace(/[^0-9]/g, "");
              const projectTitle = pickText(project.title);
              const whatsappMsg = `${s.whatsappProjectMsg} "${projectTitle}"`;
              const whatsappHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappMsg)}`;

              const caseStudyCards = [
                {
                  key: "designDecision",
                  title: s.modalDesignDecisionTitle,
                  body: designDecisionText,
                  Icon: Lightbulb,
                  accent: "border-accent/30 bg-accent/5 text-accent",
                },
                {
                  key: "constraintProblem",
                  title: s.modalConstraintTitle,
                  body: constraintText,
                  Icon: AlertTriangle,
                  accent: "border-soft/20 bg-page text-accent dark:border-white/15 dark:bg-white/10",
                },
                {
                  key: "limitations",
                  title: s.modalLimitationsTitle,
                  body: limitationsText,
                  Icon: ShieldAlert,
                  accent: "border-soft/20 bg-page text-ink dark:border-white/15 dark:bg-white/10",
                },
              ].filter((c) => Boolean(c.body));

              return (
                <>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-full border border-accent/50 bg-accent/10 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase text-accent dark:text-accent sm:hidden">
                      {project.category}
                    </span>
                    {statusLabel ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${statusStyle}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        <span>{statusLabel}</span>
                      </span>
                    ) : null}
                  </div>

                  <h3 className="break-words font-display text-xl font-extrabold text-soft dark:text-ink sm:text-2xl">
                    {projectTitle}
                  </h3>

                  {roleText || dateText ? (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {roleText ? (
                        <div className="inline-flex items-center gap-2 rounded-xl border border-soft/25 bg-page px-3 py-1.5 text-xs text-ink dark:border-white/15 dark:bg-white/10">
                          <Briefcase className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span className="font-semibold text-soft">{s.modalRoleLabel}:</span>
                          <span className="font-bold">{roleText}</span>
                        </div>
                      ) : null}
                      {dateText ? (
                        <div className="inline-flex items-center gap-2 rounded-xl border border-soft/25 bg-page px-3 py-1.5 text-xs text-ink dark:border-white/15 dark:bg-white/10">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span className="font-semibold text-soft">{s.modalDateLabel}:</span>
                          <span className="font-bold">{dateText}</span>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {pickText(project.fullDesc) ? (
                    <p className="mt-3 break-words text-sm leading-relaxed text-soft dark:text-soft sm:text-[15px]">
                      {pickText(project.fullDesc)}
                    </p>
                  ) : null}

                  {metricsList.length > 0 ? (
                    <div className="mt-6">
                      <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-soft dark:text-accent">
                        <TrendingUp className="h-3.5 w-3.5" />
                        <span>{s.modalMetricsTitle}</span>
                      </h4>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {metricsList.map((m, idx) => (
                          <div
                            key={`proj-metric-${idx}`}
                            className="rounded-xl border border-soft/15 bg-white p-3 text-center shadow-sm dark:border-white/15 dark:bg-white/10"
                          >
                            {m.value ? (
                              <div
                                dir="ltr"
                                className="break-words font-display text-lg font-extrabold text-accent sm:text-xl"
                              >
                                {m.value}
                              </div>
                            ) : null}
                            {m.label ? (
                              <div className="mt-0.5 break-words text-[11px] font-medium leading-snug text-soft">
                                {m.label}
                              </div>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {highlightsList.length > 0 ? (
                    <div className="mt-6">
                      <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-soft dark:text-accent">
                        {s.modalHighlightsTitle}
                      </h4>
                      <ul className="space-y-2">
                        {highlightsList.map((item, i) => (
                          <li
                            key={i}
                            className="flex min-w-0 items-start gap-2 text-sm text-soft dark:text-soft"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                            <span className="min-w-0 break-words">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {techList.length > 0 ? (
                    <div className="mt-6">
                      <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-soft dark:text-accent">
                        {s.modalTechTitle}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {techList.map((tech) => (
                          <span
                            key={tech}
                            dir="ltr"
                            className="max-w-full break-words rounded-lg border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs font-semibold text-accent dark:border-accent/30 dark:bg-accent/10 dark:text-accent"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {caseStudyCards.length > 0 ? (
                    <div className="mt-6 space-y-3">
                      {caseStudyCards.map(({ key, title, body, Icon, accent }) => (
                        <div
                          key={key}
                          className={`rounded-xl border p-3.5 sm:p-4 ${accent}`}
                        >
                          <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{title}</span>
                          </div>
                          <p className="break-words text-sm leading-relaxed text-ink">
                            {body}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {testimonialQuote ? (
                    <figure className="mt-6 rounded-2xl border border-soft/15 bg-white p-4 shadow-sm dark:border-white/15 dark:bg-white/10">
                      <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-accent">
                        <Quote className="h-4 w-4 shrink-0" />
                        <span>{s.modalTestimonialTitle}</span>
                      </div>
                      <blockquote className="break-words text-sm italic leading-relaxed text-ink">
                        “{testimonialQuote}”
                      </blockquote>
                      {testimonialClient ? (
                        <figcaption className="mt-2 text-xs font-bold text-accent">
                          — {testimonialClient}
                        </figcaption>
                      ) : null}
                    </figure>
                  ) : null}

                  <div className="mt-7 flex flex-col gap-3 border-t border-soft/15 pt-5 sm:flex-row sm:flex-wrap">
                    {liveUrl ? (
                      <button
                        type="button"
                        onClick={() => onLink(liveUrl, s.livePreviewBtn)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-onaccent transition hover:brightness-105 sm:flex-1"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" />
                        <span>{s.livePreviewBtn}</span>
                      </button>
                    ) : null}
                    {githubUrl ? (
                      <button
                        type="button"
                        onClick={() => onLink(githubUrl, s.sourceCodeBtn)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-soft/25 px-5 py-2.5 text-sm font-semibold text-soft transition hover:border-accent hover:text-accent dark:text-soft dark:hover:border-accent dark:hover:text-accent sm:flex-1"
                      >
                        <Github className="h-4 w-4 shrink-0" />
                        <span>{s.sourceCodeBtn}</span>
                      </button>
                    ) : null}
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#0A1E5A] transition hover:brightness-105 sm:flex-1"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>{s.whatsappContactBtn}</span>
                    </a>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Full-Screen Enlarged Image Lightbox (portaled above everything) */}
      {mounted && lightboxOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex flex-col bg-page/97 animate-zoom-in"
              role="dialog"
              aria-modal="true"
              aria-label={`${project.title[lang]} — ${activeImgIdx + 1}`}
              onClick={closeLightbox}
              onMouseMove={handleLightboxMouseMove}
              onMouseUp={handleLightboxMouseUp}
              onMouseLeave={handleLightboxMouseUp}
            >
              <div
                dir="ltr"
                className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-soft/10 bg-page/90 px-3 py-2.5 sm:px-5 sm:py-3"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="rounded-full border border-soft/20 bg-white/10 px-3 py-1 font-mono text-xs font-bold text-ink">
                  {activeImgIdx + 1} / {galleryImages.length}
                </span>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => adjustZoom(-0.5)}
                    disabled={zoom <= MIN_ZOOM}
                    aria-label={lang === "ar" ? "تصغير" : "Zoom out"}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-soft/20 bg-page/90 text-ink transition hover:border-accent hover:text-accent disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="min-w-[46px] text-center font-mono text-xs font-semibold text-soft">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustZoom(0.5)}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label={lang === "ar" ? "تكبير" : "Zoom in"}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-soft/20 bg-page/90 text-ink transition hover:border-accent hover:text-accent disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  {zoom > 1 ? (
                    <button
                      type="button"
                      onClick={resetZoom}
                      aria-label={lang === "ar" ? "إعادة ضبط الحجم" : "Reset zoom"}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/45 bg-accent/15 text-accent transition hover:bg-accent hover:text-onaccent"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={closeLightbox}
                    aria-label={s.modalClose}
                    className="ms-1 flex h-9 w-9 items-center justify-center rounded-full border border-soft/25 bg-page text-ink transition hover:border-accent hover:bg-accent hover:text-onaccent"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div
                className="relative flex min-h-0 flex-1 select-none items-center justify-center overflow-hidden p-3 sm:p-6"
                style={{ touchAction: "none" }}
                onWheel={handleLightboxWheel}
                onTouchStart={handleLightboxTouchStart}
                onTouchMove={handleLightboxTouchMove}
                onTouchEnd={handleLightboxTouchEnd}
              >
                {!lbLoaded ? (
                  <div className="absolute inset-8 animate-pulse rounded-2xl bg-soft/50" aria-hidden="true" />
                ) : null}

                <div
                  className="relative h-[80vh] w-[94vw] max-w-[1600px]"
                  style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                    transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                    transformOrigin: "center center",
                  }}
                >
                  <Image
                    key={`lb-${project.id}-${activeImgIdx}`}
                    src={activeSrc}
                    alt={`${project.title[lang]} — ${activeImgIdx + 1}`}
                    fill
                    quality={75}
                    sizes="94vw"
                    priority
                    onLoad={() => setLbLoaded(true)}
                    draggable={false}
                    onClick={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      toggleDoubleZoom();
                    }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      handleLightboxMouseDown(e);
                    }}
                    className={`rounded-xl object-contain transition-opacity duration-200 ${
                      lbLoaded ? "opacity-100" : "opacity-0"
                    } ${
                      zoom > 1
                        ? isDragging
                          ? "cursor-grabbing"
                          : "cursor-grab"
                        : "cursor-zoom-in"
                    }`}
                  />
                </div>

                {galleryImages.length > 1 ? (
                  <div
                    dir="ltr"
                    className="pointer-events-none fixed inset-x-2 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between sm:inset-x-5"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goPrev();
                      }}
                      aria-label={lang === "ar" ? "الصورة السابقة" : "Previous image"}
                      className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-soft/25 bg-page/85 text-ink shadow-xl transition hover:border-accent hover:bg-page hover:text-accent sm:h-12 sm:w-12"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goNext();
                      }}
                      aria-label={lang === "ar" ? "الصورة التالية" : "Next image"}
                      className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-soft/25 bg-page/85 text-ink shadow-xl transition hover:border-accent hover:bg-page hover:text-accent sm:h-12 sm:w-12"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </div>
                ) : null}
              </div>

              {galleryImages.length > 1 ? (
                <div
                  className="relative z-20 shrink-0 border-t border-soft/10 bg-page/90 px-3 py-2.5 sm:px-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex max-w-full items-center justify-start gap-2 overflow-x-auto pb-0.5 sm:justify-center">
                    {galleryImages.map((imgSrc, i) => {
                      const isActive = i === activeImgIdx;
                      return (
                        <button
                          key={`lb-thumb-${project.id}-${i}`}
                          type="button"
                          onClick={() => openLightboxAt(i)}
                          aria-label={`${project.title[lang]} ${i + 1}`}
                          className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-14 sm:w-20 ${
                            isActive
                              ? "scale-105 border-accent opacity-100 ring-2 ring-accent/30"
                              : "border-transparent opacity-55 hover:border-soft/40 hover:opacity-100"
                          }`}
                        >
                          <Image
                            src={imgSrc}
                            alt=""
                            fill
                            quality={65}
                            sizes="80px"
                            loading="lazy"
                            className="object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
