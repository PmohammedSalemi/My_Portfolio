"use client";

import { useCallback, useEffect, useState } from "react";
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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-page/85 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-panel-strong h-[65vh] w-full max-w-2xl animate-pulse rounded-3xl border border-accent/25 p-4">
        <div className="h-60 w-full rounded-2xl bg-soft/60 sm:h-72" />
        <div className="mt-5 h-6 w-2/3 rounded-lg bg-soft/60" />
        <div className="mt-3 h-4 w-full rounded bg-soft/50" />
        <div className="mt-2 h-4 w-5/6 rounded bg-soft/50" />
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

  useEffect(() => {
    const onOpenProject = (event) => {
      const targetId = event?.detail?.projectId;
      if (!targetId) return;
      const found = projects.find((p) => p.id === targetId);
      if (!found) return;
      const sectionEl = document.getElementById("projects");
      if (sectionEl) sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
      openProject(found);
    };
    window.addEventListener("open-portfolio-project", onOpenProject);
    return () => window.removeEventListener("open-portfolio-project", onOpenProject);
  }, [projects, openProject]);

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
      className="relative w-full border-y border-soft/10 bg-soft/50 py-16 dark:bg-page/40 sm:py-20 md:py-28"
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
                    ? "border-ink bg-ink text-onaccent shadow-glass dark:border-accent dark:bg-accent"
                    : "border-soft/25 bg-white text-soft hover:border-accent/50 hover:text-accent dark:bg-transparent dark:text-soft"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </Reveal>

        {/* Project Grid */}
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-soft">{s.noProjects}</p>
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
                    <span className="rounded-md bg-accent/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-accent dark:bg-accent/15 dark:text-accent">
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
                    className="group/img relative block h-48 w-full cursor-pointer overflow-hidden bg-soft text-start dark:bg-page"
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
                    <div className="pointer-events-none absolute inset-0 transparent opacity-80 transition group-hover/img:opacity-60" />
                  </button>

                  {/* Body */}
                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <h3 className="break-words font-display text-base font-bold text-soft dark:text-ink sm:text-lg">
                      {project.title[lang]}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 break-words text-sm leading-relaxed text-soft dark:text-soft">
                      {project.shortDesc[lang]}
                    </p>

                    {/* Technologies */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          dir="ltr"
                          className="max-w-full break-words rounded-md border border-soft/20 bg-soft px-2 py-0.5 font-mono text-[11px] font-medium text-soft dark:border-white/15 dark:bg-white/10 dark:text-ink"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Buttons */}
                    <div className="mt-5 flex flex-col items-stretch gap-2.5 border-t border-soft/15 pt-4 sm:flex-row sm:items-center">
                      <button
                        type="button"
                        onClick={() => openProject(project)}
                        onMouseEnter={() => prefetchProject(project)}
                        onTouchStart={() => prefetchProject(project)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2.5 text-xs font-bold text-onaccent transition hover:brightness-110 sm:flex-1 sm:py-2"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>{s.viewProject}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLink(project.githubUrl, s.viewCode)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-soft/25 bg-white/75 px-3 py-2.5 text-xs font-semibold text-soft transition hover:border-accent hover:text-accent dark:bg-page/70 dark:text-soft dark:hover:text-accent sm:flex-1 sm:py-2"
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
          whatsappNumber={data?.personalInfo?.whatsappNumber}
          onClose={() => setSelected(null)}
          onLink={handleLink}
        />
      ) : null}
    </section>
  );
}
