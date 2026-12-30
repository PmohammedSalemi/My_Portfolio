"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  Github,
  Linkedin,
  Mail,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import MagneticButton from "@/components/ui/MagneticButton";
import SocialIconButton from "@/components/ui/SocialIconButton";
import ExportDropdown from "@/components/ui/ExportDropdown";
import AtsExportDropdown from "@/components/ui/AtsExportDropdown";
import { BLUR_PLACEHOLDER_DATA_URL } from "@/lib/blurPlaceholder";

const HERO_SOCIALS = ["github", "linkedin", "instagram", "x", "snapchat", "whatsapp", "email"];

/**
 * Subtle animated CS background: binary 0/1 columns, code snippets & soft light particles.
 */
function CodeRainCanvas({ isDark }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Skip heavy continuous canvas loop on mobile/low-core devices to keep scroll silky-smooth
    if (window.innerWidth < 768) return;
    if (typeof navigator !== "undefined" && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
      return;
    }

    const ctx = canvas.getContext("2d");
    let animId;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    const glyphs = ["0", "1", "0", "1", "{", "}", "<>", "=>", "AI", ";"];
    const columnCount = Math.max(12, Math.floor(width / 56));
    const drops = Array.from({ length: columnCount }, (_, i) => ({
      x: i * 56 + Math.random() * 24,
      y: Math.random() * height,
      speed: 0.35 + Math.random() * 0.55,
      char: glyphs[Math.floor(Math.random() * glyphs.length)],
      alpha: 0.08 + Math.random() * 0.18,
    }));

    const particles = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: 1 + Math.random() * 2,
      gold: Math.random() > 0.65,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = '12px "JetBrains Mono", monospace';

      for (const d of drops) {
        ctx.fillStyle = isDark
          ? `rgba(90, 96, 112, ${d.alpha})`
          : `rgba(10, 30, 90, ${d.alpha * 0.7})`;
        ctx.fillText(d.char, d.x, d.y);
        d.y += d.speed;
        if (d.y > height + 20) {
          d.y = -20;
          d.char = glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }

      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? isDark
            ? "rgba(30, 99, 255, 0.35)"
            : "rgba(30, 99, 255, 0.28)"
          : isDark
            ? "rgba(30, 99, 255, 0.32)"
            : "rgba(10, 30, 90, 0.22)";
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
    />
  );
}

export default function HeroSection() {
  const { data, lang, isDark, t, showToast } = useApp();
  const { personalInfo, siteConfig } = data;
  const lines = t.hero.typingLines;
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  // Reset typing animation cleanly when language switches
  useEffect(() => {
    setLineIdx(0);
    setCharIdx(0);
    setDeleting(false);
  }, [lang]);

  useEffect(() => {
    const current = lines[lineIdx % lines.length] || "";
    const speed = deleting ? 28 : 55;
    let timer;

    if (!deleting && charIdx < current.length) {
      timer = window.setTimeout(() => setCharIdx((c) => c + 1), speed);
    } else if (!deleting && charIdx === current.length) {
      timer = window.setTimeout(() => setDeleting(true), 1700);
    } else if (deleting && charIdx > 0) {
      timer = window.setTimeout(() => setCharIdx((c) => c - 1), speed);
    } else {
      setDeleting(false);
      setLineIdx((i) => (i + 1) % lines.length);
    }

    return () => window.clearTimeout(timer);
  }, [charIdx, deleting, lineIdx, lines]);

  const typedText = (lines[lineIdx % lines.length] || "").slice(0, charIdx);
  const jobTitleParts = personalInfo.jobTitle[lang].split(" | ");

  const renderTypingText = () =>
    typedText.split("•").map((part, index, parts) => (
      <span key={`${part}-${index}`}>
        <span className="text-muted">{part}</span>
        {index < parts.length - 1 ? <span className="text-accent">•</span> : null}
      </span>
    ));

  const handleExternalSocial = (platform) => {
    const social = personalInfo.socials[platform];
    const msg = t.socialTooltips[platform];
    if (social?.isPlaceholder) {
      showToast(`${msg} (${t.socialTooltips.placeholderNote})`, "info", 3200);
      return;
    }
    showToast(msg, "info", 1800);
    window.setTimeout(() => {
      window.open(social.url, "_blank", "noopener,noreferrer");
    }, 260);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-artboard-dark bg-grid-pattern pt-28 pb-16 lg:pt-32"
    >
      <CodeRainCanvas isDark={isDark} />

      {/* Decorative ambient glows (desktop only to prevent mobile GPU scroll jank) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/4 hidden h-72 w-72 rounded-full bg-accent/20 blur-[120px] md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 end-1/5 hidden h-80 w-80 rounded-full bg-accent/15 blur-[130px] md:block"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Text & CTAs */}
          <div className="order-2 min-w-0 text-center lg:order-1 lg:col-span-7 lg:text-start">
            {/* Availability pill */}
            <div className="mb-5 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3.5 py-1.5 text-center text-xs font-semibold text-accent backdrop-blur-md dark:text-accent sm:px-4">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="break-words">{t.hero.greetingBadge}</span>
            </div>

            {/* Terminal typing effect line */}
            <div className="mb-4 flex min-h-[34px] max-w-full items-center justify-center lg:justify-start">
              <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-accent/25 bg-white/75 px-3 py-1.5 font-mono text-[11px] font-medium text-accent shadow-sm backdrop-blur-md dark:border-accent/25 dark:bg-page/80 dark:text-accent sm:px-3.5 sm:text-sm">
                <span className="min-w-0 break-words">{renderTypingText()}</span>
                <span className="inline-block h-4 w-2 shrink-0 rounded-[1px] bg-accent animate-blink" />
              </div>
            </div>

            {/* Full Name */}
            <h1 className="break-words font-display text-2xl font-extrabold leading-[1.2] tracking-tight text-soft dark:text-ink min-[360px]:text-[1.9rem] sm:text-5xl lg:text-[3.35rem]">
              <span className="text-accent">
                {lang === "en"
                  ? personalInfo.name[lang].replace("Al-Salmi", "Al\u2011Salmi")
                  : personalInfo.name[lang]}
              </span>
            </h1>

            {/* Positioning Statement */}
            {(() => {
              const pos = personalInfo?.heroPositioning || {};
              const rawSentence =
                (lang === "ar" ? pos.ar : pos.en) ||
                (lang === "ar"
                  ? "الواجهة الجميلة ما تكفي، لازم تشتغل وتنباع"
                  : "A pretty interface isn't enough — it has to work and sell");
              const highlightWord = (
                (lang === "ar" ? pos.highlightAr : pos.highlightEn) || ""
              ).trim();
              const words = rawSentence.trim().split(/\s+/).filter(Boolean);
              if (words.length === 0) return null;

              const matchIdx = highlightWord
                ? words.findIndex((w) => w.includes(highlightWord))
                : words.length - 1;
              const targetIdx = matchIdx >= 0 ? matchIdx : words.length - 1;

              return (
                <p className="mt-3.5 break-words font-display text-base font-bold leading-relaxed text-slate-800 dark:text-slate-100 sm:text-xl lg:text-2xl">
                  {words.map((word, idx) => (
                    <span key={`pos-w-${idx}`}>
                      {idx > 0 ? " " : ""}
                      {idx === targetIdx ? (
                        <span className="text-amber-600 dark:text-gold">{word}</span>
                      ) : (
                        word
                      )}
                    </span>
                  ))}
                </p>
              );
            })()}

            {/* Job Title */}
            <p className="mt-4 break-words text-sm font-semibold tracking-wide text-body dark:text-body sm:text-base lg:text-lg">
              {jobTitleParts.map((part, index) => (
                <span key={`${part}-${index}`}>
                  {index > 0 ? <span className="text-accent"> | </span> : null}
                  {part}
                </span>
              ))}
            </p>

            {/* Powerful Tagline */}
            <p className="mx-auto mt-4 max-w-2xl break-words text-sm leading-relaxed text-muted dark:text-muted sm:mt-5 sm:text-lg lg:mx-0">
              {t.hero.tagline}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
              <AtsExportDropdown buttonLabel={t.hero.buttons.downloadAtsCv} fullWidthMobile />

              <ExportDropdown
                type="portfolio"
                variant="blue"
                buttonLabel={t.hero.buttons.downloadPortfolio}
                fullWidthMobile
              />

              <MagneticButton className="w-full sm:w-auto">
                <a
                  href="#contact"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-onaccent shadow-glow-accent transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 sm:w-auto"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>{t.hero.buttons.contactMe}</span>
                </a>
              </MagneticButton>

              <MagneticButton className="w-full sm:w-auto">
                <a
                  href="#projects"
                  className="glass-panel inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/60 sm:w-auto"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-accent" />
                  <span>{t.hero.buttons.viewWork}</span>
                </a>
              </MagneticButton>
            </div>

            {/* Secondary profile action buttons */}
            <div className="mt-4 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
              <MagneticButton className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleExternalSocial("github")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-soft/25 bg-white px-4 py-2.5 text-xs font-semibold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-soft dark:bg-transparent dark:text-soft sm:w-auto sm:py-2"
                >
                  <Github className="h-4 w-4 shrink-0" />
                  <span>{t.hero.buttons.visitGithub}</span>
                </button>
              </MagneticButton>

              <MagneticButton className="w-full sm:w-auto">
                <a
                  href={
                    personalInfo.socials?.linkedin?.url ||
                    "https://www.linkedin.com/in/mohammed-abdo-al-salmi-125437458"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => showToast(t.socialTooltips.linkedin, "info", 1800)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#1E63FF]/35 bg-[#1E63FF]/10 px-4 py-2.5 text-xs font-semibold text-[#1E63FF] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1E63FF] hover:text-white hover:shadow-[0_0_22px_rgba(30, 99, 255,0.55)] dark:text-[#1E63FF] sm:w-auto sm:py-2"
                >
                  <Linkedin className="h-4 w-4 shrink-0" />
                  <span>{t.hero.buttons.visitLinkedin}</span>
                </a>
              </MagneticButton>
            </div>

            {/* Magnetic Social Media Icon Row */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 lg:justify-start">
              {HERO_SOCIALS.map((platform) => (
                <MagneticButton key={platform} strength={0.28}>
                  <SocialIconButton platform={platform} size="md" />
                </MagneticButton>
              ))}
            </div>
          </div>

          {/* Profile Portrait in Glowing Gold Circle */}
          <div className="order-1 flex min-w-0 flex-col items-center lg:order-2 lg:col-span-5">
            <div className="relative flex h-56 w-56 max-w-full items-center justify-center min-[390px]:h-64 min-[390px]:w-64 sm:h-80 sm:w-80 lg:h-[23rem] lg:w-[23rem]">
              {/* Rotating dashed outer ring */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-dashed border-accent/45 animate-spin-slow"
              />
              {/* Soft electric-gold radial aura */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full bg-accent/20 blur-2xl"
              />
              {/* Glowing gold ring border + photo (ONLY priority image on the page) */}
              <div className="relative h-[86%] w-[86%] overflow-hidden rounded-full border-[3.5px] border-accent p-1.5 shadow-[0_0_55px_rgba(30, 99, 255,0.42)] md:animate-float">
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <Image
                    src={siteConfig.profileImage}
                    alt={t.hero.photoAlt}
                    fill
                    priority
                    quality={75}
                    placeholder="blur"
                    blurDataURL={BLUR_PLACEHOLDER_DATA_URL}
                    sizes="(max-width: 390px) 192px, (max-width: 640px) 220px, (max-width: 1024px) 275px, 316px"
                    className="object-cover object-top"
                  />
                </div>
              </div>

              {/* Floating code badge */}
              <div
                dir="ltr"
                className="glass-panel-strong absolute -bottom-1 left-1/2 max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate whitespace-nowrap rounded-full border-accent/40 px-3.5 py-1.5 font-mono text-[10px] font-semibold text-soft shadow-lg dark:text-accent sm:px-4 sm:text-[11px]"
              >
                <span className="me-1.5 inline-block h-2 w-2 rounded-full bg-accent sm:me-2" />
                {t.hero.statusTag}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="glass-panel mt-12 grid grid-cols-2 gap-3 rounded-2xl p-4 sm:mt-14 sm:gap-4 sm:p-6 md:grid-cols-4 lg:mt-16">
          {t.stats.map((item, idx) => (
            <div
              key={item.label}
              className={`flex min-w-0 flex-col items-center justify-center text-center ${
                idx !== 0 ? "md:border-s md:border-soft/15" : ""
              }`}
            >
              <span
                dir="ltr"
                className="font-display text-2xl font-extrabold text-gradient-gold sm:text-4xl"
              >
                {item.value}
              </span>
              <span className="mt-1 break-words text-xs font-medium text-soft dark:text-soft sm:text-sm">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Subtle scroll cue */}
        <div className="mt-8 flex justify-center">
          <a
            href="#about"
            aria-label={t.nav.about}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-soft/25 text-soft transition hover:border-accent hover:text-accent dark:text-soft animate-bounce"
          >
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
