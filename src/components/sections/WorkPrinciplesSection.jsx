"use client";

import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function WorkPrinciplesSection() {
  const { data, lang } = useApp();
  const principles = Array.isArray(data?.workPrinciples) ? data.workPrinciples : [];

  if (principles.length === 0) return null;

  const isAr = lang === "ar";
  const otherLang = isAr ? "en" : "ar";

  return (
    <section id="how-i-work" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tag={isAr ? "// كيف أشتغل" : "// How I Work"}
          title={isAr ? "كيف أشتغل" : "How I Work"}
          subtitle={
            isAr
              ? "مبادئ واضحة ألتزم بها في كل مشروع من الفكرة حتى التسليم."
              : "Clear principles I follow in every project from concept to delivery."
          }
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((item, idx) => {
            const title = (item.title?.[lang] || item.title?.[otherLang] || "").trim();
            const desc = (item.desc?.[lang] || item.desc?.[otherLang] || "").trim();
            const accent = idx % 3 === 0 ? "gold" : idx % 3 === 1 ? "blue" : "cyan";

            return (
              <Reveal key={item.id || idx} delay={idx * 70} className="min-w-0">
                <CodeWindow
                  title={`principle_0${idx + 1}.md`}
                  accent={accent}
                  enableTilt
                  className="flex h-full flex-col"
                  bodyClassName="flex flex-1 flex-col p-5 sm:p-6"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 font-mono text-sm font-extrabold text-amber-700 dark:border-accent/35 dark:bg-accent/15 dark:text-accent">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-4 break-words font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                    {title}
                  </h3>
                  <p className="mt-2 flex-1 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {desc}
                  </p>
                </CodeWindow>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
