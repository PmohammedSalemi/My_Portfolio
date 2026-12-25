"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function AboutSection() {
  const { data, lang, t, showToast } = useApp();
  const { personalInfo } = data;
  const [copied, setCopied] = useState(false);
  const s = t.sections.about;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
    } catch {}
    setCopied(true);
    showToast(t.socialTooltips.email, "success");
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section id="about" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Story in VS Code Window */}
          <Reveal className="min-w-0 lg:col-span-7">
            <CodeWindow title={s.tabTitle} accent="blue" className="h-full" bodyClassName="p-4 sm:p-6 md:p-8">
              <div className="space-y-4 break-words text-sm leading-[1.85] text-slate-700 dark:text-slate-200 sm:space-y-5 sm:text-base sm:leading-[1.9]">
                {s.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Code-like quick facts summary */}
              <div
                dir="ltr"
                className="mt-6 max-w-full overflow-x-auto rounded-xl border border-slate-400/20 bg-slate-900 p-3.5 text-left font-mono text-[11px] text-slate-200 sm:mt-7 sm:p-4 sm:text-[13px]"
              >
                <p className="text-slate-400">
                  <span className="text-electric-cyan">const</span>{" "}
                  <span className="text-gold">developer</span> = {"{"}
                </p>
                <div className="ml-3 mt-1.5 space-y-1.5 sm:ml-4">
                  {s.quickFacts.map((fact) => (
                    <div
                      key={fact.key}
                      dir="ltr"
                      className="flex min-w-0 flex-wrap items-baseline"
                    >
                      <span
                        className="break-words text-blue-300"
                        style={{ unicodeBidi: "isolate" }}
                      >
                        {fact.key}
                      </span>
                      <span className="mr-1.5 text-slate-400">:</span>
                      <span className="text-emerald-300">&quot;</span>
                      <span
                        className="break-words text-emerald-300"
                        style={{ unicodeBidi: "isolate" }}
                      >
                        {fact.val}
                      </span>
                      <span className="text-emerald-300">&quot;</span>
                      <span className="text-slate-400">,</span>
                    </div>
                  ))}
                </div>
                <p className="mt-1.5 text-slate-400">{"};"}</p>
              </div>
            </CodeWindow>
          </Reveal>

          {/* Info Cards */}
          <Reveal delay={100} className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {/* Location Card + Google Maps Riyadh Button */}
            <div className="glass-panel flex min-w-0 items-start justify-between gap-3 rounded-2xl p-4 transition hover:border-gold/45 sm:gap-4 sm:p-5">
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric/15 text-electric-deep dark:bg-gold/15 dark:text-gold sm:h-11 sm:w-11">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {s.infoCards.locationLabel}
                  </p>
                  <p className="mt-1 break-words font-display text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                    {personalInfo.location[lang]}
                  </p>
                  <a
                    href={personalInfo.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex w-full flex-wrap items-center justify-center gap-1.5 rounded-lg bg-electric/10 px-3 py-1.5 text-center text-xs font-semibold text-electric-deep transition hover:bg-electric hover:text-white dark:bg-electric/20 dark:text-electric-bright sm:w-auto sm:justify-start"
                  >
                    <span className="break-words">{s.infoCards.openMaps}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            </div>

            {/* Email Card + Copy button */}
            <div className="glass-panel flex min-w-0 items-start justify-between gap-3 rounded-2xl p-4 transition hover:border-gold/45 sm:gap-4 sm:p-5">
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold-rich dark:text-gold sm:h-11 sm:w-11">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {s.infoCards.emailLabel}
                  </p>
                  <p
                    dir="ltr"
                    className="mt-1 break-all font-mono text-xs font-semibold text-slate-900 dark:text-white sm:break-words sm:text-sm"
                  >
                    {personalInfo.email}
                  </p>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold/15 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-gold hover:text-navy-950 dark:text-gold sm:w-auto sm:justify-start"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Copy className="h-3.5 w-3.5 shrink-0" />}
                    <span>{copied ? s.infoCards.copied : s.infoCards.copyEmail}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* WhatsApp Card */}
            <div className="glass-panel flex min-w-0 items-start justify-between gap-3 rounded-2xl p-4 transition hover:border-[#25D366]/50 sm:gap-4 sm:p-5">
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#16a34a] dark:text-[#25D366] sm:h-11 sm:w-11">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {s.infoCards.whatsappLabel}
                  </p>
                  <p
                    dir="ltr"
                    className="mt-1 break-words font-mono text-sm font-bold text-slate-900 dark:text-white"
                  >
                    {personalInfo.whatsappDisplay}
                  </p>
                  <a
                    href={`https://wa.me/${personalInfo.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#25D366]/15 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-[#25D366] hover:text-white dark:text-[#4ade80] sm:w-auto sm:justify-start"
                  >
                    <span>{s.infoCards.chatNow}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            </div>

            {/* Major Card */}
            <div className="glass-panel flex min-w-0 items-start gap-3 rounded-2xl p-4 transition hover:border-electric-cyan/50 sm:gap-3.5 sm:p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-cyan/15 text-cyan-700 dark:text-electric-cyan sm:h-11 sm:w-11">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {s.infoCards.majorLabel}
                </p>
                <p className="mt-1 break-words font-display text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  {personalInfo.major[lang]}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
