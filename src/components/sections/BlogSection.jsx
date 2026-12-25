"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function BlogSection() {
  const { data, lang, isRtl, t } = useApp();
  const { blogPosts } = data;
  const s = t.sections.blog;
  const [activePost, setActivePost] = useState(null);

  useEffect(() => {
    if (!activePost) return;
    const onKey = (e) => {
      if (e.key === "Escape") setActivePost(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [activePost]);

  const ReadArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section id="blog" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {blogPosts.map((post, idx) => (
            <Reveal key={post.id} delay={idx * 80} className="min-w-0">
              <CodeWindow
                title={`article_${idx + 1}.md`}
                accent={idx === 0 ? "gold" : idx === 1 ? "blue" : "cyan"}
                enableTilt
                className="flex h-full flex-col"
                bodyClassName="flex flex-1 flex-col p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="rounded-full bg-electric/15 px-2.5 py-0.5 font-semibold text-electric-deep dark:bg-gold/15 dark:text-gold">
                    {post.category[lang]}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    {post.readTime} {s.minRead}
                  </span>
                </div>

                <h3 className="mt-4 break-words font-display text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
                  {post.title[lang]}
                </h3>

                <p className="mt-3 flex-1 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {post.excerpt[lang]}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-400/15 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    {post.date[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-electric-deep transition hover:text-gold dark:text-gold"
                  >
                    <span>{s.readMore}</span>
                    <ReadArrow className="h-3.5 w-3.5 shrink-0" />
                  </button>
                </div>
              </CodeWindow>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activePost ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePost(null)}
        >
          <article
            className="glass-panel-strong relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-gold/35 p-6 shadow-2xl animate-zoom-in sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label={s.closeArticle}
              className="absolute end-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-slate-400/25 text-slate-600 transition hover:border-gold hover:text-gold dark:text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 font-semibold text-amber-800 dark:text-gold">
                <BookOpen className="h-3.5 w-3.5" />
                {activePost.category[lang]}
              </span>
              <span>{activePost.date[lang]}</span>
              <span>
                • {activePost.readTime} {s.minRead}
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">
              {activePost.title[lang]}
            </h3>

            <div className="mt-6 space-y-4 text-[15px] leading-[1.9] text-slate-700 dark:text-slate-200">
              {activePost.content[lang].map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </article>
        </div>
      ) : null}
    </section>
  );
}
