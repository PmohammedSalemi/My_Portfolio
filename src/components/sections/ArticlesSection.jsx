"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BookOpen, Calendar } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { BLUR_PLACEHOLDER_DATA_URL } from "@/lib/blurPlaceholder";

export default function ArticlesSection() {
  const { data, lang, isRtl } = useApp();
  const isAr = lang === "ar";
  const otherLang = isAr ? "en" : "ar";

  const published = (Array.isArray(data?.articles) ? data.articles : []).filter(
    (art) => art?.status === "published"
  );

  const ReadArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section id="articles" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tag={isAr ? "// مقالات وأدلة" : "// Articles & Guides"}
          title={isAr ? "مقالات وأدلة" : "Articles & Guides"}
          subtitle={
            isAr
              ? "مقالات عملية وأدلة مختصرة في تطوير المنتجات وتقنية الأعمال."
              : "Practical articles and concise guides on product development and business tech."
          }
        />

        {published.length === 0 ? (
          <Reveal>
            <div className="glass-panel-strong mx-auto max-w-xl rounded-2xl border border-gold/25 p-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/35 bg-gold/10 text-amber-700 dark:text-gold">
                <BookOpen className="h-6 w-6" />
              </div>
              <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                {isAr ? "قريبًا" : "Coming Soon"}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {isAr
                  ? "سيتم نشر مقالات وأدلة عملية هنا قريبًا."
                  : "Practical articles and guides will be published here soon."}
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {published.map((art, idx) => {
              const title = (art.title?.[lang] || art.title?.[otherLang] || "").trim();
              const summary = (art.summary?.[lang] || art.summary?.[otherLang] || "").trim();
              const category = (art.category?.[lang] || art.category?.[otherLang] || "").trim();
              const accent = idx % 3 === 0 ? "gold" : idx % 3 === 1 ? "blue" : "cyan";

              return (
                <Reveal key={art.id} delay={idx * 70} className="min-w-0">
                  <CodeWindow
                    title={`guide_${idx + 1}.md`}
                    accent={accent}
                    enableTilt
                    className="flex h-full flex-col"
                    bodyClassName="flex flex-1 flex-col p-5 sm:p-6"
                  >
                    {art.coverImage ? (
                      <div className="relative mb-4 h-44 w-full overflow-hidden rounded-xl border border-slate-400/20">
                        <Image
                          src={art.coverImage}
                          alt={title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          placeholder="blur"
                          blurDataURL={BLUR_PLACEHOLDER_DATA_URL}
                          className="object-cover"
                        />
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {category ? (
                        <span className="rounded-full bg-electric/15 px-2.5 py-0.5 font-semibold text-electric-deep dark:bg-gold/15 dark:text-gold">
                          {category}
                        </span>
                      ) : null}
                      {art.publishedAt ? (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>{art.publishedAt}</span>
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-3 break-words font-display text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
                      {title}
                    </h3>

                    {summary ? (
                      <p className="mt-2.5 flex-1 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {summary}
                      </p>
                    ) : (
                      <div className="flex-1" />
                    )}

                    <div className="mt-5 pt-2">
                      <Link
                        href={`/articles/${encodeURIComponent(art.id)}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-electric-deep transition hover:text-gold dark:text-gold"
                      >
                        <span>{isAr ? "اقرأ المقال" : "Read Article"}</span>
                        <ReadArrow className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </CodeWindow>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
