"use client";

import { Compass, Rocket, Trophy } from "lucide-react";
import { useApp } from "@/context/AppContext";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

const ICON_MAP = {
  short: Rocket,
  mid: Compass,
  long: Trophy,
};

const COLOR_STYLES = {
  cyan: {
    ring: "hover:border-electric-cyan/55",
    iconWrap: "bg-electric-cyan/15 text-cyan-700 dark:text-electric-cyan",
    badge: "bg-electric-cyan/15 text-cyan-700 dark:text-electric-cyan",
    bar: "from-electric-cyan to-electric",
  },
  blue: {
    ring: "hover:border-electric/55",
    iconWrap: "bg-electric/15 text-electric-deep dark:text-electric-bright",
    badge: "bg-electric/15 text-electric-deep dark:text-electric-bright",
    bar: "from-electric to-indigo-500",
  },
  gold: {
    ring: "hover:border-gold/60",
    iconWrap: "bg-gold/15 text-amber-700 dark:text-gold",
    badge: "bg-gold/15 text-amber-700 dark:text-gold",
    bar: "from-gold-rich via-gold to-gold-soft",
  },
};

export default function AmbitionsSection() {
  const { data, lang, t } = useApp();
  const { ambitions } = data;
  const s = t.sections.ambitions;

  return (
    <section
      id="ambitions"
      className="relative w-full border-y border-slate-400/10 bg-slate-100/50 py-16 dark:bg-navy-900/40 sm:py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {ambitions.map((goal, idx) => {
            const Icon = ICON_MAP[goal.id] || Rocket;
            const style = COLOR_STYLES[goal.color] || COLOR_STYLES.blue;
            return (
              <Reveal key={goal.id} delay={idx * 90} className="min-w-0">
                <div
                  className={`glass-panel relative flex h-full min-w-0 flex-col overflow-hidden rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1.5 sm:p-7 ${style.ring}`}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.bar}`}
                  />
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl sm:h-14 sm:w-14 ${style.iconWrap}`}
                  >
                    <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
                  </span>
                  <span
                    className={`mt-5 inline-flex w-fit max-w-full break-words rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${style.badge}`}
                  >
                    {goal.timeframe[lang]}
                  </span>
                  <h3 className="mt-4 break-words font-display text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    {goal.title[lang]}
                  </h3>
                  <p className="mt-3 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {goal.description[lang]}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
