"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function BackToTop() {
  const { t, isRtl } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={t.controls.backToTop}
      title={t.controls.backToTop}
      className={`no-print fixed bottom-4 z-40 flex h-11 w-11 items-center justify-center rounded-2xl border border-accent/40 bg-white/90 text-soft shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:bg-accent hover:text-onaccent dark:bg-page/90 dark:text-accent dark:hover:bg-accent dark:hover:text-onaccent sm:bottom-6 sm:h-12 sm:w-12 ${
        isRtl ? "left-3 sm:left-5 md:left-7" : "right-3 sm:right-5 md:right-7"
      } ${visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
