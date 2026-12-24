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
    <section id="journey" className="relative py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="relative">
          {/* Vertical timeline line */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 start-4 top-2 w-[2px] bg-gradient-to-b from-gold via-electric to-transparent md:left-1/2 md:start-auto md:-translate-x-1/2"
          />

          <div className="space-y-10">
            {experiences.map((exp, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <Reveal
                  key={exp.id}
                  delay={idx * 90}
                  className="relative ps-12 md:grid md:grid-cols-2 md:gap-10 md:ps-0"
                >
                  {/* Node dot */}
                  <span
                    aria-hidden="true"
                    className="absolute start-[9px] top-6 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-gold bg-navy-950 shadow-[0_0_14px_rgba(245,196,81,0.75)] md:left-1/2 md:start-auto md:-translate-x-1/2"
                  />

                  <div
                    className={
                      isEven
                        ? "md:col-start-1 md:text-start"
                        : "md:col-start-2 md:text-start"
                    }
                  >
                    <CodeWindow
                      title={`experience_${idx + 1}.log`}
                      accent={idx === 0 ? "gold" : "blue"}
                      rightBadge={
                        <span className="inline-flex items-center gap-1 rounded-full bg-electric/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-electric-deep dark:bg-gold/15 dark:text-gold">
                          <Calendar className="h-3 w-3" />
                          {exp.date[lang]}
                        </span>
                      }
                      bodyClassName="p-6"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric/15 text-electric-deep dark:bg-gold/15 dark:text-gold">
                          <Briefcase className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                            {exp.role[lang]}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-electric-deep dark:text-electric-bright">
                            {exp.company[lang]}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {exp.description[lang]}
                      </p>

                      <div className="mt-4 border-t border-slate-400/15 pt-4">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gold/90">
                          {s.achievementsLabel}
                        </p>
                        <ul className="space-y-1.5">
                          {exp.achievements[lang].map((item, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-[13px]"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                              <span>{item}</span>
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
