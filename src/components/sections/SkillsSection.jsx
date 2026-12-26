"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import { getToolIconComponent, getToolName, isPureLatinText } from "@/lib/toolIcons";

function SkillBar({ name, level, accent, isRtl, active }) {
  const safeLevel = Math.max(0, Math.min(100, Number(level) || 0));

  const barGradient =
    accent === "gold"
      ? "from-gold-rich via-gold to-gold-soft"
      : accent === "cyan"
        ? "from-electric-deep via-electric to-electric-cyan"
        : "from-electric via-electric-bright to-gold";

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-start justify-between gap-3 text-xs font-semibold leading-snug sm:text-[13px]">
        <span
          style={{ textAlign: isRtl ? "right" : "left" }}
          className="min-w-0 flex-1 break-words text-slate-800 dark:text-slate-100"
        >
          <bdi dir={isPureLatinText(name) ? "ltr" : isRtl ? "rtl" : "ltr"}>{name}</bdi>
        </span>
        <span
          dir="ltr"
          className="shrink-0 whitespace-nowrap font-mono tabular-nums text-electric-deep dark:text-gold"
        >
          {safeLevel}%
        </span>
      </div>
      <div
        className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-navy-950/80"
        style={{ justifyContent: "flex-start" }}
      >
        <div
          className={`h-full shrink-0 rounded-full ${isRtl ? "bg-gradient-to-l" : "bg-gradient-to-r"} ${barGradient} transition-[width] duration-700 ease-out`}
          style={{ width: active ? `${safeLevel}%` : "0%" }}
        />
      </div>
    </div>
  );
}

function ToolBadge({ tool, size = "md" }) {
  const color = tool.color || "#60A5FA";
  const boxCls =
    size === "sm"
      ? "h-9 w-9 rounded-lg p-1"
      : "h-11 w-11 rounded-xl p-1.5";
  const iconCls = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  if (tool.iconType === "image" && tool.imageUrl) {
    return (
      <span
        className={`relative flex ${boxCls} shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-navy-900 shadow-inner transition-transform duration-300 group-hover:scale-110`}
      >
        <Image
          src={tool.imageUrl}
          alt={getToolName(tool, "en")}
          width={size === "sm" ? 36 : 44}
          height={size === "sm" ? 36 : 44}
          quality={75}
          sizes={size === "sm" ? "36px" : "44px"}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </span>
    );
  }
  if (tool.iconType === "library" && tool.iconName) {
    const Icon = getToolIconComponent(tool.iconName);
    return (
      <span
        className={`flex ${boxCls} shrink-0 items-center justify-center border border-white/15 bg-navy-900 shadow-inner transition-transform duration-300 group-hover:scale-110`}
        style={{ color }}
      >
        <Icon className={iconCls} />
      </span>
    );
  }
  return (
    <span
      dir="ltr"
      className={`flex ${boxCls} shrink-0 items-center justify-center border border-white/15 bg-navy-900 font-mono text-sm font-bold shadow-inner transition-transform duration-300 group-hover:scale-110`}
      style={{ color }}
    >
      {tool.code || getToolName(tool, "en").slice(0, 2).toUpperCase()}
    </span>
  );
}

export default function SkillsSection() {
  const { data, lang, isRtl, t } = useApp();
  const skillCategories = data.skillCategories || [];
  const masteredTools = data.masteredTools || [];
  const s = t.sections.skills;

  const [openToolId, setOpenToolId] = useState(null);
  const [renderedToolId, setRenderedToolId] = useState(null);
  const [barsActive, setBarsActive] = useState(false);
  const panelRef = useRef(null);

  const categoryById = useMemo(() => {
    const map = new Map();
    for (const cat of skillCategories) {
      map.set(cat.id, cat);
    }
    return map;
  }, [skillCategories]);

  const handleToggleTool = (toolId) => {
    if (openToolId === toolId) {
      setOpenToolId(null);
      setBarsActive(false);
    } else {
      setRenderedToolId(toolId);
      setOpenToolId(toolId);
      setBarsActive(false);
    }
  };

  useEffect(() => {
    if (!openToolId) {
      const clearTimer = window.setTimeout(() => setRenderedToolId(null), 320);
      return () => window.clearTimeout(clearTimer);
    }

    const animTimer = window.setTimeout(() => setBarsActive(true), 80);

    // Ensure mobile users clearly see the newly opened skills panel
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      window.setTimeout(() => {
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 140);
    }

    return () => window.clearTimeout(animTimer);
  }, [openToolId]);

  const activeTool = useMemo(() => {
    const targetId = openToolId || renderedToolId;
    if (!targetId) return null;
    return masteredTools.find((tool, idx) => (tool.id || `tool-${idx}`) === targetId) || null;
  }, [masteredTools, openToolId, renderedToolId]);

  const activeSkillGroups = useMemo(() => {
    if (!activeTool) return [];
    const ids = Array.isArray(activeTool.skillGroupIds) ? activeTool.skillGroupIds : [];
    return ids.map((id) => categoryById.get(id)).filter(Boolean);
  }, [activeTool, categoryById]);

  const isPanelOpen = Boolean(openToolId && activeTool);

  if (masteredTools.length === 0) return null;

  return (
    <section
      id="skills"
      className="relative w-full border-y border-slate-400/10 bg-slate-100/50 py-16 dark:bg-navy-900/40 sm:py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Tools I Master */}
        <Reveal delay={60}>
          <div className="glass-panel min-w-0 rounded-3xl p-4 sm:p-8">
            <div className="mb-6 text-center sm:mb-8">
              <h2 className="break-words font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                {s.toolsTitle}
              </h2>
              <p className="mt-2 break-words text-sm text-slate-600 dark:text-slate-400">
                {s.toolsSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
              {masteredTools.map((tool, idx) => {
                const toolId = tool.id || `tool-${idx}`;
                const label = getToolName(tool, lang);
                const isOpen = openToolId === toolId;

                return (
                  <button
                    key={toolId}
                    type="button"
                    onClick={() => handleToggleTool(toolId)}
                    aria-expanded={isOpen}
                    aria-controls="tool-skills-panel"
                    className={`group relative flex w-full min-w-0 touch-manipulation flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition-all duration-300 sm:p-4 ${
                      isOpen
                        ? "-translate-y-0.5 border-gold bg-gold/10 shadow-glow-gold dark:bg-gold/10"
                        : "border-slate-400/15 bg-white/75 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lg dark:bg-navy-850/75"
                    }`}
                  >
                    <ToolBadge tool={tool} />
                    <span
                      dir={isPureLatinText(label) ? "ltr" : "auto"}
                      className="max-w-full break-words text-center font-mono text-[11px] font-medium text-slate-700 dark:text-slate-200 sm:text-xs"
                    >
                      <bdi>{label}</bdi>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 transition-transform duration-300 ${
                        isOpen
                          ? "rotate-180 text-gold"
                          : "text-slate-400 group-hover:text-electric-deep dark:group-hover:text-gold"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Smooth Accordion Panel Showing Skill Groups for the Selected Tool */}
            <div
              id="tool-skills-panel"
              ref={panelRef}
              aria-hidden={!isPanelOpen}
              className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
                isPanelOpen
                  ? "mt-6 grid-rows-[1fr] opacity-100"
                  : "pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="min-w-0 overflow-hidden">
                {activeTool ? (
                  <div className="rounded-2xl border border-gold/40 bg-white/80 p-4 shadow-lg backdrop-blur-md dark:bg-navy-900/85 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/15 pb-3.5 sm:mb-5 sm:flex-nowrap sm:pb-4">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                        <ToolBadge tool={activeTool} size="sm" />
                        <h3
                          dir={isPureLatinText(getToolName(activeTool, lang)) ? "ltr" : "auto"}
                          className="min-w-0 break-words font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg"
                        >
                          <bdi>{getToolName(activeTool, lang)}</bdi>
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleTool(activeTool.id)}
                        aria-label={lang === "ar" ? "إغلاق" : "Close"}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-400/25 text-slate-500 transition hover:border-gold hover:text-gold dark:text-slate-300"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {activeSkillGroups.length > 0 ? (
                      <div
                        className={`grid grid-cols-1 gap-4 sm:gap-5 ${
                          activeSkillGroups.length >= 3
                            ? "md:grid-cols-2 lg:grid-cols-3"
                            : activeSkillGroups.length === 2
                              ? "md:grid-cols-2"
                              : ""
                        }`}
                      >
                        {activeSkillGroups.map((cat) => (
                          <CodeWindow
                            key={cat.id}
                            title={cat.file || `${cat.id}.code`}
                            accent={cat.accent || "blue"}
                            className="h-full"
                            bodyClassName="p-4 sm:p-5"
                          >
                            <h4 className="mb-4 break-words font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                              {typeof cat.title === "string"
                                ? cat.title
                                : cat.title?.[lang] || cat.title?.ar || cat.title?.en}
                            </h4>
                            <div className="grid grid-cols-1 gap-4">
                              {(cat.skills || []).map((skill, sIdx) => {
                                const skillLabel =
                                  typeof skill.name === "string"
                                    ? skill.name
                                    : skill.name?.[lang] ||
                                      skill.name?.ar ||
                                      skill.name?.en ||
                                      "";
                                return (
                                  <SkillBar
                                    key={`${cat.id}-${sIdx}`}
                                    name={skillLabel}
                                    level={skill.level}
                                    accent={cat.accent || "blue"}
                                    isRtl={isRtl}
                                    active={barsActive}
                                  />
                                );
                              })}
                            </div>
                          </CodeWindow>
                        ))}
                      </div>
                    ) : (
                      <p className="py-2 text-center text-sm text-slate-500 dark:text-slate-400">
                        {lang === "ar"
                          ? "لا توجد مهارات مرتبطة بهذه الأداة حالياً."
                          : "No skills linked to this tool yet."}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
