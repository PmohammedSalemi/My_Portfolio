"use client";

import Reveal from "./Reveal";

export default function SectionHeader({ tag, title, subtitle, align = "center" }) {
  const alignClass = align === "start" ? "text-start" : "mx-auto text-center";

  return (
    <Reveal className={`mb-10 w-full max-w-3xl sm:mb-12 md:mb-14 ${alignClass}`}>
      <div
        dir="ltr"
        className={`mb-3 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1 font-mono text-xs font-medium tracking-wide text-accent dark:border-accent/30 dark:bg-accent/10 dark:text-accent ${
          align === "start" ? "" : "mx-auto"
        }`}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        <span className="break-words">{tag}</span>
      </div>
      <h2 className="break-words font-display text-2xl font-extrabold leading-tight tracking-tight text-soft dark:text-ink sm:text-4xl lg:text-[2.6rem]">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 break-words text-sm leading-relaxed text-soft dark:text-soft sm:mt-4 sm:text-base md:text-lg">
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}
