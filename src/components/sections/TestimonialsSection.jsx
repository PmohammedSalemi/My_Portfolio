"use client";

import Image from "next/image";
import { Quote, Star } from "lucide-react";
import { useApp } from "@/context/AppContext";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function TestimonialsSection() {
  const { data, lang, t } = useApp();
  const testimonials = data.testimonials || [];
  const s = t.sections.testimonials;

  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="relative w-full border-y border-slate-400/10 bg-slate-100/50 py-16 dark:bg-navy-900/40 sm:py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, idx) => {
            const rating =
              typeof item.rating === "number"
                ? Math.max(1, Math.min(5, Math.round(item.rating)))
                : 5;
            const displayName =
              typeof item.name === "string"
                ? item.name
                : item.name?.[lang] || item.name?.ar || item.name?.en || "";
            const displayRole =
              typeof item.role === "string"
                ? item.role
                : item.role?.[lang] || item.role?.ar || item.role?.en || "";
            const displayQuote =
              typeof item.quote === "string"
                ? item.quote
                : item.quote?.[lang] || item.quote?.ar || item.quote?.en || "";

            return (
              <Reveal key={item.id || idx} delay={idx * 80} className="min-w-0">
                <div className="glass-panel flex h-full min-w-0 flex-col rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-gold/45 sm:p-7">
                  <div className="flex items-center justify-between">
                    <div
                      className="flex items-center gap-0.5 text-gold"
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-4 w-4 ${
                            n <= rating
                              ? "fill-gold text-gold"
                              : "text-slate-400/40 dark:text-slate-600"
                          }`}
                        />
                      ))}
                    </div>
                    <Quote className="h-7 w-7 shrink-0 text-electric/25 dark:text-gold/25" />
                  </div>

                  <p className="mt-5 flex-1 break-words text-sm leading-[1.85] text-slate-700 dark:text-slate-200">
                    “{displayQuote}”
                  </p>

                  <div className="mt-6 flex min-w-0 items-center gap-3.5 border-t border-slate-400/15 pt-5">
                    {item.photo ? (
                      <Image
                        src={item.photo}
                        alt={displayName}
                        width={48}
                        height={48}
                        quality={75}
                        sizes="48px"
                        loading="lazy"
                        className="h-12 w-12 shrink-0 rounded-full border-2 border-gold/60 object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-gold/60 bg-navy-900 font-display text-base font-extrabold text-gold">
                        {displayName.trim().slice(0, 1) || "★"}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-display text-sm font-bold text-slate-900 dark:text-white">
                        {displayName}
                      </p>
                      <p className="break-words text-xs text-slate-500 dark:text-slate-400">
                        {displayRole}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
