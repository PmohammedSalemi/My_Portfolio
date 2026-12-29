"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Calendar, MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { BLUR_PLACEHOLDER_DATA_URL } from "@/lib/blurPlaceholder";

function renderArticleBlocks(rawContent) {
  const lines = String(rawContent || "").split(/\r?\n/);
  const blocks = [];
  let paragraphLines = [];

  const flushParagraph = () => {
    const text = paragraphLines.join(" ").trim();
    if (text) blocks.push({ type: "p", text });
    paragraphLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }
    if (line.startsWith("### ")) {
      flushParagraph();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      continue;
    }
    if (line.startsWith("# ")) {
      flushParagraph();
      blocks.push({ type: "h2", text: line.slice(2).trim() });
      continue;
    }
    paragraphLines.push(line);
  }
  flushParagraph();
  return blocks;
}

export default function ArticleDetailClient({ article, whatsappNumber, ownerName }) {
  const { lang, isRtl } = useApp();
  const isAr = lang === "ar";
  const otherLang = isAr ? "en" : "ar";

  const title = (article.title?.[lang] || article.title?.[otherLang] || "").trim();
  const summary = (article.summary?.[lang] || article.summary?.[otherLang] || "").trim();
  const content = (article.content?.[lang] || article.content?.[otherLang] || "").trim();
  const category = (article.category?.[lang] || article.category?.[otherLang] || "").trim();

  const blocks = renderArticleBlocks(content);
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  const cleanPhone = String(whatsappNumber || "966501063909").replace(/[^0-9]/g, "");
  const nameLabel = isAr ? ownerName?.ar || "محمد" : ownerName?.en || "Mohammed";
  const readyMsg = isAr
    ? `مرحباً ${nameLabel}، قرأت مقالك «${title}» وحاب أتواصل معك.`
    : `Hi ${nameLabel}, I read your article "${title}" and would like to get in touch.`;
  const whatsappHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(readyMsg)}`;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-artboard-dark pt-28 pb-20 sm:pt-32">
        <article className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <Link
            href="/#articles"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-400/25 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-gold hover:text-gold dark:text-slate-200"
          >
            <BackArrow className="h-4 w-4" />
            <span>{isAr ? "العودة إلى المقالات والأدلة" : "Back to Articles & Guides"}</span>
          </Link>

          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {category ? (
                <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 font-semibold text-amber-700 dark:text-gold">
                  {category}
                </span>
              ) : null}
              {article.publishedAt ? (
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{article.publishedAt}</span>
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 break-words font-display text-2xl font-extrabold leading-snug text-slate-900 dark:text-white sm:text-4xl">
              {title}
            </h1>

            {summary ? (
              <p className="mt-4 break-words text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {summary}
              </p>
            ) : null}
          </header>

          {article.coverImage ? (
            <div className="relative mt-7 h-60 w-full overflow-hidden rounded-2xl border border-slate-400/20 sm:h-80">
              <Image
                src={article.coverImage}
                alt={title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                placeholder="blur"
                blurDataURL={BLUR_PLACEHOLDER_DATA_URL}
                className="object-cover"
              />
            </div>
          ) : null}

          <div className="glass-panel-strong mt-8 space-y-5 rounded-2xl p-5 sm:p-8">
            {blocks.map((block, idx) => {
              if (block.type === "h2") {
                return (
                  <h2
                    key={`blk-${idx}`}
                    className="pt-3 font-display text-xl font-extrabold text-amber-700 dark:text-gold sm:text-2xl"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "h3") {
                return (
                  <h3
                    key={`blk-${idx}`}
                    className="pt-2 font-display text-lg font-bold text-slate-900 dark:text-white sm:text-xl"
                  >
                    {block.text}
                  </h3>
                );
              }
              return (
                <p
                  key={`blk-${idx}`}
                  className="break-words text-sm leading-8 text-slate-700 dark:text-slate-200 sm:text-base"
                >
                  {block.text}
                </p>
              );
            })}

            <div className="mt-8 border-t border-slate-400/20 pt-6">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-6 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-500 hover:text-white dark:text-emerald-300 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>
                  {isAr ? "تواصل معي عبر واتساب" : "Contact Me on WhatsApp"}
                </span>
              </a>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
