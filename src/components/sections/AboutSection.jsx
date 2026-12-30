"use client";

import { GraduationCap, Mail, MapPin, MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function AboutSection() {
  const { data, lang, t } = useApp();
  const { personalInfo } = data;
  const s = t.sections.about;

  return (
    <section id="about" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Story in VS Code Window */}
          <Reveal className="min-w-0 lg:col-span-7">
            <CodeWindow title={s.tabTitle} accent="blue" className="h-full" bodyClassName="p-4 sm:p-6 md:p-8">
              <div className="space-y-4 break-words text-sm leading-[1.85] text-soft dark:text-soft sm:space-y-5 sm:text-base sm:leading-[1.9]">
                {s.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Code-like quick facts summary */}
              <div dir="ltr" className="mt-6 flex justify-end sm:mt-7">
                <div className="w-fit max-w-full overflow-x-auto rounded-xl border border-soft/20 bg-page/70 p-3.5 text-left font-mono text-[11px] text-soft sm:p-4 sm:text-[13px]">
                  <p className="text-soft">
                    <span className="text-accent">const</span>{" "}
                    <span className="text-accent">developer</span> = {"{"}
                  </p>
                  <div className="ml-3 mt-1.5 space-y-1.5 sm:ml-4">
                    {s.quickFacts.map((fact) => (
                      <div
                        key={fact.key}
                        dir="ltr"
                        className="flex min-w-0 flex-wrap items-baseline"
                      >
                        <span
                          className="break-words text-accent"
                          style={{ unicodeBidi: "isolate" }}
                        >
                          {fact.key}
                        </span>
                        <span className="mr-1.5 text-soft">:</span>
                        <span className="text-accent">&quot;</span>
                        <span
                          className="break-words text-accent"
                          style={{ unicodeBidi: "isolate" }}
                        >
                          {fact.val}
                        </span>
                        <span className="text-accent">&quot;</span>
                        <span className="text-soft">,</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-1.5 text-soft">{"};"}</p>
                </div>
              </div>
            </CodeWindow>
          </Reveal>

          {/* Info Cards */}
          <Reveal delay={100} className="grid min-w-0 content-start grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {/* Location Card */}
            <div className="glass-panel flex min-w-0 items-center gap-3 rounded-2xl p-3.5 transition hover:border-accent/45 sm:gap-3.5 sm:px-4 sm:py-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent dark:bg-accent/15 dark:text-accent">
                <MapPin className="h-5 w-5" />
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <p className="shrink-0 text-xs font-medium text-soft dark:text-soft">
                  {s.infoCards.locationLabel}
                </p>
                <p className="min-w-0 break-words font-display text-sm font-bold text-soft dark:text-ink sm:text-base">
                  {personalInfo.location[lang]}
                </p>
              </div>
            </div>

            {/* Email Card */}
            <div className="glass-panel flex min-w-0 items-center gap-3 rounded-2xl p-3.5 transition hover:border-accent/45 sm:gap-3.5 sm:px-4 sm:py-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent dark:text-accent">
                <Mail className="h-5 w-5" />
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <p className="shrink-0 text-xs font-medium text-soft dark:text-soft">
                  {s.infoCards.emailLabel}
                </p>
                <p
                  dir="ltr"
                  className="min-w-0 break-all font-mono text-xs font-semibold text-soft dark:text-ink sm:break-words sm:text-sm"
                >
                  {personalInfo.email}
                </p>
              </div>
            </div>

            {/* WhatsApp Card */}
            <div className="glass-panel flex min-w-0 items-center gap-3 rounded-2xl p-3.5 transition hover:border-[#1E63FF]/50 sm:gap-3.5 sm:px-4 sm:py-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E63FF]/15 text-[#1E63FF] dark:text-[#1E63FF]">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <p className="shrink-0 text-xs font-medium text-soft dark:text-soft">
                  {s.infoCards.whatsappLabel}
                </p>
                <p
                  dir="ltr"
                  className="min-w-0 break-words font-mono text-sm font-bold text-soft dark:text-ink"
                >
                  {personalInfo.whatsappDisplay}
                </p>
              </div>
            </div>

            {/* Major Card */}
            <div className="glass-panel flex min-w-0 items-center gap-3 rounded-2xl p-3.5 transition hover:border-accent/50 sm:gap-3.5 sm:px-4 sm:py-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent dark:text-accent">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <p className="shrink-0 text-xs font-medium text-soft dark:text-soft">
                  {s.infoCards.majorLabel}
                </p>
                <p className="min-w-0 break-words font-display text-sm font-bold text-soft dark:text-ink sm:text-base">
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
