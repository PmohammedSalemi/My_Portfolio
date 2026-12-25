"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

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

export default function ProjectsSection() {
  const { data, lang, t, showToast } = useApp();
  const { projects } = data;
  const s = t.sections.projects;

  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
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

  const filtered =
    filter === "all" ? projects : projects.filter((p) => p.category === filter);

  const galleryImages = useMemo(() => {
    if (!selected) return [];
    if (Array.isArray(selected.images) && selected.images.length > 0) {
      const cleaned = selected.images.filter(Boolean);
      if (cleaned.length > 0) return cleaned;
    }
    return selected.image ? [selected.image] : [];
  }, [selected]);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    dragRef.current.active = false;
  }, []);

  const openProject = (project) => {
    setActiveImgIdx(0);
    setLightboxOpen(false);
    resetZoom();
    setSelected(project);
  };

  const openLightboxAt = useCallback(
    (idx) => {
      if (typeof idx === "number") {
        setActiveImgIdx(idx);
      }
      resetZoom();
      setLightboxOpen(true);
    },
    [resetZoom]
  );

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    resetZoom();
  }, [resetZoom]);

  const closeModal = useCallback(() => {
    setLightboxOpen(false);
    resetZoom();
    setSelected(null);
  }, [resetZoom]);

  const goPrev = useCallback(() => {
    if (galleryImages.length <= 1) return;
    resetZoom();
    setActiveImgIdx((idx) => (idx - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length, resetZoom]);

  const goNext = useCallback(() => {
    if (galleryImages.length <= 1) return;
    resetZoom();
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

  // Lock background scroll & handle keyboard navigation cleanly
  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (lightboxOpen) {
          closeLightbox();
        } else {
          closeModal();
        }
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
  }, [selected, lightboxOpen, closeLightbox, closeModal, goPrev, goNext]);

  // Modal inline swipe handlers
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

  // Lightbox mouse wheel zoom
  const handleLightboxWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    adjustZoom(delta);
  };

  // Lightbox mouse drag-to-pan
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

  // Lightbox touch handlers: pinch-to-zoom, pan when zoomed, swipe when 1x, double-tap zoom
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
      if (e.touches.length < 2) {
        pinchRef.current.active = false;
      }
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

    // Swipe between images when not zoomed in
    if (zoom <= 1.05 && galleryImages.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
      return;
    }

    // Double-tap detection on small movement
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

  const handleLink = (url, label) => {
    if (!url || url.includes("YOUR_GITHUB_USERNAME")) {
      showToast(`${label} (${t.socialTooltips.placeholderNote})`, "info", 3000);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="projects"
      className="relative w-full border-y border-slate-400/10 bg-slate-100/50 py-16 dark:bg-navy-900/40 sm:py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        {/* Filter bar */}
        <Reveal className="mb-10 flex flex-wrap items-center justify-center gap-2">
          {s.filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition-all duration-300 sm:text-sm ${
                  active
                    ? "border-gold bg-gradient-to-r from-electric to-electric-deep text-white shadow-glow-blue dark:from-gold-rich dark:to-gold dark:text-navy-950 dark:shadow-glow-gold"
                    : "border-slate-400/20 bg-white/75 text-slate-700 hover:border-electric/50 hover:text-electric-deep dark:bg-navy-850/75 dark:text-slate-300 dark:hover:border-gold/50 dark:hover:text-gold"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </Reveal>

        {/* Project Grid */}
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-slate-500">{s.noProjects}</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <Reveal key={project.id} delay={idx * 60} className="min-w-0">
                <CodeWindow
                  title={`${project.id}.tsx`}
                  enableTilt
                  accent={project.category === "ai" ? "cyan" : project.category === "business" ? "gold" : "blue"}
                  className="flex h-full flex-col"
                  bodyClassName="flex flex-1 flex-col p-0"
                  rightBadge={
                    <span className="rounded-md bg-electric/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-electric-deep dark:bg-gold/15 dark:text-gold">
                      {project.category}
                    </span>
                  }
                >
                  {/* Image container */}
                  <button
                    type="button"
                    onClick={() => openProject(project)}
                    className="group/img relative block h-48 w-full cursor-pointer overflow-hidden text-start"
                    aria-label={project.title[lang]}
                  >
                    <img
                      src={project.image}
                      alt={project.title[lang]}
                      loading="lazy"
                      className="h-full w-full max-w-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/10 to-transparent opacity-80 transition group-hover/img:opacity-60" />
                  </button>

                  {/* Body */}
                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <h3 className="break-words font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                      {project.title[lang]}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {project.shortDesc[lang]}
                    </p>

                    {/* Technologies */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          dir="ltr"
                          className="max-w-full break-words rounded-md border border-slate-400/20 bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:bg-navy-950/70 dark:text-electric-cyan"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Buttons */}
                    <div className="mt-5 flex flex-col items-stretch gap-2.5 border-t border-slate-400/15 pt-4 sm:flex-row sm:items-center">
                      <button
                        type="button"
                        onClick={() => openProject(project)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-electric px-3 py-2.5 text-xs font-bold text-white transition hover:bg-electric-deep dark:bg-gold dark:text-navy-950 dark:hover:bg-gold-soft sm:flex-1 sm:py-2"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>{s.viewProject}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLink(project.githubUrl, s.viewCode)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-400/25 bg-white/75 px-3 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-gold hover:text-electric-deep dark:bg-navy-950/70 dark:text-slate-200 dark:hover:text-gold sm:flex-1 sm:py-2"
                      >
                        <Github className="h-3.5 w-3.5 shrink-0" />
                        <span>{s.viewCode}</span>
                      </button>
                    </div>
                  </div>
                </CodeWindow>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Smooth Zoom-in Project Detail Modal */}
      {selected ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/80 p-3 backdrop-blur-md sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title[lang]}
          onClick={closeModal}
        >
          <div
            className="glass-panel-strong relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-gold/35 shadow-2xl animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top controls bar (LTR flex so counter and X NEVER overlap) */}
            <div
              dir="ltr"
              className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-white/10 bg-navy-950/90 px-3.5 py-2.5 backdrop-blur-md sm:px-4"
            >
              <div className="flex items-center gap-2">
                {galleryImages.length > 0 ? (
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-bold text-white">
                    {activeImgIdx + 1} / {galleryImages.length}
                  </span>
                ) : null}
                <span className="hidden rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-gold sm:inline-block">
                  {selected.category}
                </span>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label={s.modalClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-navy-900 text-white transition hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Multi-image gallery viewport */}
            <div
              className="group/main relative h-60 w-full select-none overflow-hidden bg-navy-950 sm:h-72 md:h-80"
              onTouchStart={handleModalTouchStart}
              onTouchEnd={handleModalTouchEnd}
            >
              <img
                key={`${selected.id}-${activeImgIdx}`}
                src={galleryImages[activeImgIdx] || selected.image}
                alt={`${selected.title[lang]} — ${activeImgIdx + 1}`}
                onClick={() => openLightboxAt(activeImgIdx)}
                title={lang === "ar" ? "اضغط لتكبير الصورة" : "Click to enlarge"}
                className="h-full w-full cursor-zoom-in object-contain p-1 transition-transform duration-300 group-hover/main:scale-[1.02]"
                draggable={false}
              />

              {/* Subtle enlarge indicator button */}
              <button
                type="button"
                onClick={() => openLightboxAt(activeImgIdx)}
                aria-label={lang === "ar" ? "تكبير الصورة" : "Enlarge image"}
                className="absolute bottom-3 end-3 z-10 inline-flex cursor-zoom-in items-center gap-1.5 rounded-full border border-white/25 bg-navy-950/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:border-gold hover:text-gold"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                <span>{lang === "ar" ? "تكبير" : "Zoom"}</span>
              </button>

              {/* Previous / Next arrows */}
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
                    className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-navy-950/80 text-white backdrop-blur-md transition hover:border-gold hover:bg-navy-900 hover:text-gold sm:h-10 sm:w-10"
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
                    className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-navy-950/80 text-white backdrop-blur-md transition hover:border-gold hover:bg-navy-900 hover:text-gold sm:h-10 sm:w-10"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              ) : null}
            </div>

            {/* Thumbnail previews under main image (clicking opens enlarged popup) */}
            {galleryImages.length > 1 ? (
              <div className="border-y border-slate-400/15 bg-slate-100/70 px-3 py-3 dark:bg-navy-950/75 sm:px-6">
                <div className="flex max-w-full items-center justify-start gap-2.5 overflow-x-auto pb-0.5 sm:justify-center">
                  {galleryImages.map((imgSrc, i) => {
                    const isActive = i === activeImgIdx;
                    return (
                      <button
                        key={`${selected.id}-thumb-${i}`}
                        type="button"
                        onClick={() => openLightboxAt(i)}
                        aria-label={`${selected.title[lang]} ${i + 1}`}
                        aria-current={isActive ? "true" : undefined}
                        title={lang === "ar" ? "اضغط لعرض الصورة مكبّرة" : "Click to view enlarged"}
                        className={`relative h-14 w-20 shrink-0 cursor-zoom-in overflow-hidden rounded-xl border-2 transition-all duration-200 sm:h-16 sm:w-24 ${
                          isActive
                            ? "scale-105 border-gold opacity-100 shadow-glow-gold ring-2 ring-gold/30"
                            : "border-transparent opacity-65 hover:border-gold/50 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={imgSrc}
                          alt={`${selected.title[lang]} thumbnail ${i + 1}`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Project title & details cleanly below the images */}
            <div className="p-4 sm:p-6 md:p-8">
              <span className="mb-2 inline-block rounded-full border border-gold/50 bg-gold/10 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase text-amber-700 dark:text-gold sm:hidden">
                {selected.category}
              </span>
              <h3 className="break-words font-display text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                {selected.title[lang]}
              </h3>

              <p className="mt-3 break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[15px]">
                {selected.fullDesc[lang]}
              </p>

              <div className="mt-6">
                <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gold">
                  {s.modalHighlightsTitle}
                </h4>
                <ul className="space-y-2">
                  {selected.highlights[lang].map((item, i) => (
                    <li
                      key={i}
                      className="flex min-w-0 items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span className="min-w-0 break-words">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gold">
                  {s.modalTechTitle}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selected.technologies.map((tech) => (
                    <span
                      key={tech}
                      dir="ltr"
                      className="max-w-full break-words rounded-lg border border-electric/30 bg-electric/10 px-3 py-1 font-mono text-xs font-semibold text-electric-deep dark:border-electric-cyan/30 dark:bg-electric-cyan/10 dark:text-electric-cyan"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-slate-400/15 pt-5 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => handleLink(selected.liveUrl, s.livePreviewBtn)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich to-gold px-5 py-2.5 text-sm font-bold text-navy-950 shadow-glow-gold transition hover:brightness-105 sm:flex-1"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span>{s.livePreviewBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLink(selected.githubUrl, s.sourceCodeBtn)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-400/25 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-electric hover:text-electric-deep dark:text-slate-200 dark:hover:border-gold dark:hover:text-gold sm:flex-1"
                >
                  <Github className="h-4 w-4 shrink-0" />
                  <span>{s.sourceCodeBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Full-Screen Enlarged Image Lightbox (portaled above EVERYTHING) */}
      {mounted && selected && lightboxOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex flex-col bg-navy-950/95 backdrop-blur-md animate-zoom-in"
              role="dialog"
              aria-modal="true"
              aria-label={`${selected.title[lang]} — ${activeImgIdx + 1}`}
              onClick={closeLightbox}
              onMouseMove={handleLightboxMouseMove}
              onMouseUp={handleLightboxMouseUp}
              onMouseLeave={handleLightboxMouseUp}
            >
              {/* Lightbox Top Bar (Counter + Zoom Controls + Close) */}
              <div
                dir="ltr"
                className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-navy-950/80 px-3 py-2.5 sm:px-5 sm:py-3"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-bold text-white">
                  {activeImgIdx + 1} / {galleryImages.length}
                </span>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => adjustZoom(-0.5)}
                    disabled={zoom <= MIN_ZOOM}
                    aria-label={lang === "ar" ? "تصغير" : "Zoom out"}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-navy-900/90 text-white transition hover:border-gold hover:text-gold disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="min-w-[46px] text-center font-mono text-xs font-semibold text-slate-200">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustZoom(0.5)}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label={lang === "ar" ? "تكبير" : "Zoom in"}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-navy-900/90 text-white transition hover:border-gold hover:text-gold disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  {zoom > 1 ? (
                    <button
                      type="button"
                      onClick={resetZoom}
                      aria-label={lang === "ar" ? "إعادة ضبط الحجم" : "Reset zoom"}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/45 bg-gold/15 text-gold transition hover:bg-gold hover:text-navy-950"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={closeLightbox}
                    aria-label={s.modalClose}
                    className="ms-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-navy-900 text-white transition hover:border-gold hover:bg-gold hover:text-navy-950"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Main Enlarged Image Stage */}
              <div
                className="relative flex min-h-0 flex-1 select-none items-center justify-center overflow-hidden p-3 sm:p-6"
                style={{ touchAction: "none" }}
                onWheel={handleLightboxWheel}
                onTouchStart={handleLightboxTouchStart}
                onTouchMove={handleLightboxTouchMove}
                onTouchEnd={handleLightboxTouchEnd}
              >
                <img
                  key={`lb-${selected.id}-${activeImgIdx}`}
                  src={galleryImages[activeImgIdx] || selected.image}
                  alt={`${selected.title[lang]} — ${activeImgIdx + 1}`}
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
                  className={`max-h-[80vh] max-w-[94vw] rounded-xl object-contain shadow-2xl ${
                    zoom > 1
                      ? isDragging
                        ? "cursor-grabbing"
                        : "cursor-grab"
                      : "cursor-zoom-in"
                  }`}
                  style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                    transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                    transformOrigin: "center center",
                  }}
                />

                {/* Previous / Next Arrows */}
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
                      className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy-950/80 text-white shadow-xl backdrop-blur-md transition hover:border-gold hover:bg-navy-900 hover:text-gold sm:h-12 sm:w-12"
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
                      className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy-950/80 text-white shadow-xl backdrop-blur-md transition hover:border-gold hover:bg-navy-900 hover:text-gold sm:h-12 sm:w-12"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Bottom Thumbnail Strip */}
              {galleryImages.length > 1 ? (
                <div
                  className="relative z-20 shrink-0 border-t border-white/10 bg-navy-950/80 px-3 py-2.5 sm:px-6"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex max-w-full items-center justify-start gap-2 overflow-x-auto pb-0.5 sm:justify-center">
                    {galleryImages.map((imgSrc, i) => {
                      const isActive = i === activeImgIdx;
                      return (
                        <button
                          key={`lb-thumb-${selected.id}-${i}`}
                          type="button"
                          onClick={() => openLightboxAt(i)}
                          aria-label={`${selected.title[lang]} ${i + 1}`}
                          className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-14 sm:w-20 ${
                            isActive
                              ? "scale-105 border-gold opacity-100 ring-2 ring-gold/30"
                              : "border-transparent opacity-55 hover:border-white/40 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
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
    </section>
  );
}
