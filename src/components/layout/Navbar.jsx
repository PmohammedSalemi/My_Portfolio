"use client";

import { useEffect, useState } from "react";
import { Linkedin, Menu, Moon, Sun, X, Code2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

const NAV_KEYS = [
  { key: "about", href: "#about" },
  { key: "skills", href: "#skills" },
  { key: "journey", href: "#journey" },
  { key: "projects", href: "#projects" },
  { key: "certificates", href: "#certificates" },
  { key: "services", href: "#services" },
  { key: "blog", href: "#blog" },
  { key: "contact", href: "#contact" },
];

export default function Navbar() {
  const { data, lang, setLang, isDark, toggleTheme, t } = useApp();
  const { personalInfo } = data;
  const linkedinUrl =
    personalInfo.socials?.linkedin?.url ||
    "https://www.linkedin.com/in/mohammed-abdo-al-salmi-125437458";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const offsets = NAV_KEYS.map((item) => {
        const el = document.querySelector(item.href);
        if (!el) return { id: item.key, top: Infinity };
        return { id: item.key, top: Math.abs(el.getBoundingClientRect().top - 120) };
      });
      if (window.scrollY < 260) {
        setActiveId("");
      } else {
        offsets.sort((a, b) => a.top - b.top);
        setActiveId(offsets[0]?.id || "");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-400/15 bg-white/80 py-2.5 shadow-lg backdrop-blur-xl dark:bg-navy-950/85"
          : "bg-transparent py-3 sm:py-4"
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="group flex min-w-0 items-center gap-2 rounded-xl px-0.5 py-1 transition sm:shrink-0 sm:gap-2.5 sm:px-1"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-gold/45 bg-navy-900 text-gold shadow-[0_0_16px_rgba(245,196,81,0.28)] transition-transform duration-300 group-hover:rotate-6 sm:h-9 sm:w-9">
            <Code2 className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="flex min-w-0 flex-col leading-none">
            <span className="truncate font-display text-xs font-extrabold tracking-wide text-slate-900 dark:text-white sm:text-[15px]">
              {personalInfo.shortName[lang]}
            </span>
            <span dir="ltr" className="mt-0.5 truncate font-mono text-[9px] tracking-wider text-electric-deep dark:text-gold/90 sm:mt-1 sm:text-[10px] sm:tracking-widest">
              {personalInfo.brandMark}
            </span>
          </div>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV_KEYS.map((item) => {
            const isActive = activeId === item.key;
            return (
              <a
                key={item.key}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-200 xl:px-3 ${
                  isActive
                    ? "bg-electric/15 text-electric-deep dark:bg-gold/15 dark:text-gold"
                    : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                }`}
              >
                {t.nav[item.key]}
              </a>
            );
          })}
        </nav>

        {/* Controls: Language [ عربي | EN ] + Theme + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Language Switcher"
            className="flex items-center rounded-xl border border-slate-400/25 bg-white/80 p-0.5 backdrop-blur-md dark:bg-navy-850/85 sm:p-1"
          >
            <button
              type="button"
              onClick={() => setLang("ar")}
              className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-all duration-200 sm:px-2.5 sm:text-xs ${
                lang === "ar"
                  ? "bg-electric text-white shadow-sm dark:bg-gold dark:text-navy-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              عربي
            </button>
            <span className="px-0.5 text-slate-400/60">|</span>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-lg px-2 py-1 font-mono text-[11px] font-bold transition-all duration-200 sm:px-2.5 sm:text-xs ${
                lang === "en"
                  ? "bg-electric text-white shadow-sm dark:bg-gold dark:text-navy-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              EN
            </button>
          </div>

          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-400/25 bg-white/80 text-[#0A66C2] backdrop-blur-md transition-all duration-300 hover:border-[#0A66C2] hover:bg-[#0A66C2] hover:text-white dark:bg-navy-850/85 dark:text-[#60A5FA] dark:hover:bg-[#0A66C2] dark:hover:text-white sm:flex"
          >
            <Linkedin className="h-[17px] w-[17px]" />
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t.controls.lightMode : t.controls.darkMode}
            title={isDark ? t.controls.lightMode : t.controls.darkMode}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-400/25 bg-white/80 text-slate-700 backdrop-blur-md transition-all duration-300 hover:border-gold/60 hover:text-gold dark:bg-navy-850/85 dark:text-gold sm:h-9 sm:w-9"
          >
            {isDark ? <Sun className="h-4 w-4 sm:h-[18px] sm:w-[18px]" /> : <Moon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.controls.menuClose : t.controls.menuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-400/25 bg-white/80 text-slate-700 backdrop-blur-md transition hover:border-electric dark:bg-navy-850/85 dark:text-slate-200 sm:h-9 sm:w-9 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="mx-3 mt-2.5 overflow-hidden rounded-2xl border border-slate-400/20 bg-white/95 p-3 shadow-2xl backdrop-blur-xl animate-zoom-in dark:bg-navy-900/95 sm:mx-4 sm:mt-3 lg:hidden">
          <nav className="grid grid-cols-1 gap-1.5 min-[360px]:grid-cols-2">
            {NAV_KEYS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-electric/10 hover:text-electric-deep dark:text-slate-200 dark:hover:bg-gold/10 dark:hover:text-gold"
              >
                {t.nav[item.key]}
              </a>
            ))}
          </nav>
          <div className="mt-2 border-t border-slate-400/15 pt-2 sm:hidden">
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#0A66C2]/30 bg-[#0A66C2]/10 px-3 py-2 text-xs font-semibold text-[#0A66C2] transition hover:bg-[#0A66C2] hover:text-white dark:text-[#60A5FA]"
            >
              <Linkedin className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
