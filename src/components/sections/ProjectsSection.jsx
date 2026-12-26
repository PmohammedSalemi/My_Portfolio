"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ExternalLink, Github } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { BLUR_PLACEHOLDER_DATA_URL, prefetchImageUrl } from "@/lib/blurPlaceholder";

const loadProjectModal = () => import("./ProjectModal");

const ProjectModal = dynamic(loadProjectModal, {
  ssr: false,
  loading: () => (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/85 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-panel-strong h-[65vh] w-full max-w-2xl animate-pulse rounded-3xl border border-gold/25 p-4">
        <div className="h-60 w-full rounded-2xl bg-slate-800/60 sm:h-72" />
        <div className="mt-5 h-6 w-2/3 rounded-lg bg-slate-800/60" />
        <div className="mt-3 h-4 w-full rounded bg-slate-800/50" />
        <div className="mt-2 h-4 w-5/6 rounded bg-slate-800/50" />
      </div>
    </div>
  ),
});

export default function ProjectsSection() {
  const { data, lang, t, showToast } = useApp();
  const { projects } = data;
  const s = t.sections.projects;

  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const filtered =
    filter === "all" ? projects : projects.filter((p) => p.category === filter);

  const prefetchProject = useCallback((project) => {
    loadProjectModal();
    if (project?.image) prefetchImageUrl(project.image, 1200);
    if (Array.isArray(project?.images) && project.images[0]) {
      prefetchImageUrl(project.images[0], 1200);
    }
  }, []);

  const openProject = useCallback(
    (project) => {
      prefetchProject(project);
      setSelected(project);
    },
    [prefetchProject]
  );

  const handleLink = useCallback(
    (url, label) => {
      if (!url || url.includes("YOUR_GITHUB_USERNAME")) {
        showToast(`${label} (${t.socialTooltips.placeholderNote})`, "info", 3000);
        return;
      }
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [showToast, t.socialTooltips.placeholderNote]
  );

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
              <Reveal key={project.id} delay={idx * 50} className="min-w-0">
                <CodeWindow
                  title={`${project.id}.tsx`}
                  enableTilt
                  accent={
                    project.category === "ai"
                      ? "cyan"
                      : project.category === "business"
                        ? "gold"
                        : "blue"
                  }
                  className="flex h-full flex-col"
                  bodyClassName="flex flex-1 flex-col p-0"
                  rightBadge={
                    <span className="rounded-md bg-electric/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-electric-deep dark:bg-gold/15 dark:text-gold">
                      {project.category}
                    </span>
                  }
                >
                  {/* Image container with prefetch on hover/touch */}
                  <button
                    type="button"
                    onClick={() => openProject(project)}
                    onMouseEnter={() => prefetchProject(project)}
                    onTouchStart={() => prefetchProject(project)}
                    className="group/img relative block h-48 w-full cursor-pointer overflow-hidden bg-slate-200 text-start dark:bg-navy-900"
                    aria-label={project.title[lang]}
                  >
                    <Image
                      src={project.image}
                      alt={project.title[lang]}
                      fill
                      quality={75}
                      loading="lazy"
                      placeholder="blur"
                      blurDataURL={BLUR_PLACEHOLDER_DATA_URL}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover/img:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/10 to-transparent opacity-80 transition group-hover/img:opacity-60" />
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
                        onMouseEnter={() => prefetchProject(project)}
                        onTouchStart={() => prefetchProject(project)}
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

      {/* Lazy-loaded Project Modal + Full-screen Lightbox */}
      {selected ? (
        <ProjectModal
          project={selected}
          lang={lang}
          s={s}
          onClose={() => setSelected(null)}
          onLink={handleLink}
        />
      ) : null}
    </section>
  );
}
