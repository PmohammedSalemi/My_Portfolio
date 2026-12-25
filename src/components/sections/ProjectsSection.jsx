"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function ProjectsSection() {
  const { data, lang, t, showToast } = useApp();
  const { projects } = data;
  const s = t.sections.projects;
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const touchStartRef = useRef({ x: 0, y: 0 });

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

  const openProject = (project) => {
    setActiveImgIdx(0);
    setSelected(project);
  };

  const goPrev = useCallback(() => {
    if (galleryImages.length <= 1) return;
    setActiveImgIdx((idx) => (idx - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length]);

  const goNext = useCallback(() => {
    if (galleryImages.length <= 1) return;
    setActiveImgIdx((idx) => (idx + 1) % galleryImages.length);
  }, [galleryImages.length]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSelected(null);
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
  }, [selected, goPrev, goNext]);

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const touch = e.changedTouches?.[0];
    if (!touch || galleryImages.length <= 1) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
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
                    className="group/img relative block h-48 w-full overflow-hidden text-start"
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
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title[lang]}
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-panel-strong relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-gold/35 shadow-2xl animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Multi-image gallery header */}
            <div
              className="relative h-60 w-full select-none overflow-hidden bg-navy-950 sm:h-72"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                key={`${selected.id}-${activeImgIdx}`}
                src={galleryImages[activeImgIdx] || selected.image}
                alt={`${selected.title[lang]} — ${activeImgIdx + 1}`}
                className="h-full w-full object-cover transition-opacity duration-300"
                draggable={false}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-navy-950/30" />

              {/* Image counter badge */}
              {galleryImages.length > 0 ? (
                <div
                  dir="ltr"
                  className="absolute start-4 top-4 rounded-full border border-white/25 bg-navy-950/75 px-3 py-1 font-mono text-xs font-bold text-white backdrop-blur-md"
                >
                  {activeImgIdx + 1} / {galleryImages.length}
                </div>
              ) : null}

              {/* Close button */}
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={s.modalClose}
                className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy-950/70 text-white backdrop-blur-md transition hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Previous / Next arrows (LTR-aligned to match Left/Right keyboard arrows) */}
              {galleryImages.length > 1 ? (
                <div dir="ltr" className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 items-center justify-between">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label={lang === "ar" ? "الصورة السابقة" : "Previous image"}
                    className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy-950/70 text-white backdrop-blur-md transition hover:border-gold hover:bg-navy-900 hover:text-gold"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label={lang === "ar" ? "الصورة التالية" : "Next image"}
                    className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy-950/70 text-white backdrop-blur-md transition hover:border-gold hover:bg-navy-900 hover:text-gold"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              ) : null}

              <div className="pointer-events-none absolute bottom-4 start-4 end-4 sm:start-5 sm:end-5">
                <span className="inline-block rounded-full border border-gold/50 bg-navy-950/75 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase text-gold">
                  {selected.category}
                </span>
                <h3 className="mt-2 break-words font-display text-lg font-extrabold text-white sm:text-2xl">
                  {selected.title[lang]}
                </h3>
              </div>
            </div>

            {/* Thumbnail previews under main image */}
            {galleryImages.length > 1 ? (
              <div className="border-b border-slate-400/15 bg-slate-100/70 px-3 py-3 dark:bg-navy-950/70 sm:px-6">
                <div className="flex max-w-full items-center justify-start gap-2.5 overflow-x-auto pb-0.5 sm:justify-center">
                  {galleryImages.map((imgSrc, i) => {
                    const isActive = i === activeImgIdx;
                    return (
                      <button
                        key={`${selected.id}-thumb-${i}`}
                        type="button"
                        onClick={() => setActiveImgIdx(i)}
                        aria-label={`${selected.title[lang]} ${i + 1}`}
                        aria-current={isActive ? "true" : undefined}
                        className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 sm:h-16 sm:w-24 ${
                          isActive
                            ? "scale-105 border-gold opacity-100 shadow-glow-gold ring-2 ring-gold/30"
                            : "border-transparent opacity-60 hover:border-slate-400/50 hover:opacity-100"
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

            <div className="p-4 sm:p-6 md:p-8">
              <p className="break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[15px]">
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
    </section>
  );
}
