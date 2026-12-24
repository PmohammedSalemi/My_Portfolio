"use client";

import Reveal from "./Reveal";

export default function SectionHeader({ tag, title, subtitle, align = "center" }) {
  const alignClass = align === "start" ? "text-start" : "mx-auto text-center";

  return (
    <Reveal className={`mb-12 max-w-3xl md:mb-14 ${alignClass}`}>
      <div
        dir="ltr"
        className={`mb-3 inline-flex items-center gap-2 rounded-full border border-electric/30 bg-electric/10 px-3.5 py-1 font-mono text-xs font-medium tracking-wide text-electric-deep dark:border-gold/30 dark:bg-gold/10 dark:text-gold ${
          align === "start" ? "" : "mx-auto"
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
        <span>{tag}</span>
      </div>
      <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white md:text-4xl lg:text-[2.6rem]">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 md:text-lg">
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}
