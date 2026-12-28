"use client";

import { Code2, Heart } from "lucide-react";
import { useApp } from "@/context/AppContext";
import SocialIconButton from "@/components/ui/SocialIconButton";

const SOCIALS = ["github", "linkedin", "instagram", "x", "snapchat", "whatsapp", "email"];
const QUICK_LINKS = ["about", "skills", "journey", "projects", "services", "contact"];

export default function Footer() {
  const { data, lang, t } = useApp();
  const { personalInfo } = data;

  return (
    <footer className="no-print relative w-full border-t border-soft/15 bg-white/90 pt-12 pb-24 dark:bg-page/95 sm:pt-14 md:bg-white/60 md:backdrop-blur-xl md:dark:bg-page/90 md:pb-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 md:grid-cols-12">
          {/* Brand summary */}
          <div className="min-w-0 md:col-span-5">
            <a href="#top" className="inline-flex max-w-full min-w-0 items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/45 bg-page text-accent">
                <Code2 className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="break-words font-display text-lg font-extrabold text-soft dark:text-ink">
                  {personalInfo.name[lang]}
                </p>
                <p dir="ltr" className="break-all font-mono text-[11px] text-accent dark:text-accent sm:break-words">
                  {personalInfo.email}
                </p>
              </div>
            </a>
            <p className="mt-4 max-w-md break-words text-sm leading-relaxed text-soft dark:text-soft">
              {t.footer.bio}
            </p>
          </div>

          {/* Quick links */}
          <div className="min-w-0 md:col-span-3">
            <h3 className="font-display text-sm font-bold text-soft dark:text-ink">
              {t.footer.quickLinksTitle}
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
              {QUICK_LINKS.map((key) => (
                <li key={key}>
                  <a
                    href={`#${key}`}
                    className="text-soft transition hover:text-accent dark:text-soft dark:hover:text-accent"
                  >
                    {t.nav[key]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social row */}
          <div className="min-w-0 md:col-span-4">
            <h3 className="font-display text-sm font-bold text-soft dark:text-ink">
              {t.footer.socialTitle}
            </h3>
            <div className="mt-4 flex flex-wrap gap-2 sm:gap-2.5">
              {SOCIALS.map((p) => (
                <SocialIconButton key={p} platform={p} size="sm" />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-soft/15 pt-6 text-center text-xs text-soft dark:text-soft sm:flex-row sm:text-start">
          <p className="break-words font-medium">{t.footer.copyright}</p>
          <p className="inline-flex flex-wrap items-center justify-center gap-1.5">
            <span>{t.footer.builtWith}</span>
            <Heart className="h-3.5 w-3.5 shrink-0 fill-accent text-accent" />
          </p>
        </div>
      </div>
    </footer>
  );
}
