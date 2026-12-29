"use client";

import { Briefcase, Calendar, CheckCircle2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function JourneySection() {
  const { data, lang, t } = useApp();
  const { experiences } = data;
  const s = t.sections.journey;

  return (
    <section id="journey" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="relative mx-auto max-w-5xl">
          {/* Vertical timeline line */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 start-3 top-2 w-[2px] transparent sm:start-4 md:left-1/2 md:start-auto md:-translate-x-1/2"
          />

          <div className="space-y-8 sm:space-y-10">
            {experiences.map((exp, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <Reveal
                  key={exp.id}
                  delay={idx * 90}
                  className="relative ps-9 sm:ps-12 md:grid md:grid-cols-2 md:gap-10 md:ps-0"
                >
                  {/* Node dot */}
                  <span
                    aria-hidden="true"
                    className="absolute start-[5px] top-6 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-accent bg-page shadow-[0_0_14px_rgba(30, 99, 255,0.75)] sm:start-[9px] md:left-1/2 md:start-auto md:-translate-x-1/2"
                  />

                  <div
                    className={`min-w-0 ${
                      isEven
                        ? "md:col-start-1 md:text-start"
                        : "md:col-start-2 md:text-start"
                    }`}
                  >
                    <CodeWindow
                      title={`experience_${idx + 1}.log`}
                      accent={idx === 0 ? "gold" : "blue"}
                      rightBadge={
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-accent dark:bg-accent/15 dark:text-accent">
                          <Calendar className="h-3 w-3 shrink-0" />
                          {exp.date[lang]}
                        </span>
                      }
                      bodyClassName="p-4 sm:p-6"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent dark:bg-accent/15 dark:text-accent sm:h-10 sm:w-10">
                          <Briefcase className="h-4 w-4 sm:h-5 sm:w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="break-words font-display text-base font-bold text-soft dark:text-ink sm:text-lg">
                            {exp.role[lang]}
                          </h3>
                          <p className="mt-0.5 break-words text-xs font-medium text-accent dark:text-accent sm:text-sm">
                            {exp.company[lang]}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 break-words text-sm leading-relaxed text-soft dark:text-soft">
                        {exp.description[lang]}
                      </p>

                      <div className="mt-4 border-t border-soft/15 pt-4">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-soft dark:text-accent/90">
                          {s.achievementsLabel}
                        </p>
                        <ul className="space-y-1.5">
                          {exp.achievements[lang].map((item, i) => (
                            <li
                              key={i}
                              className="flex min-w-0 items-start gap-2 text-xs leading-relaxed text-soft dark:text-soft sm:text-[13px]"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                              <span className="min-w-0 break-words">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CodeWindow>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
