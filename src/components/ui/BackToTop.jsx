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
      className={`no-print fixed bottom-6 z-40 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-white/90 text-slate-900 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:bg-gold hover:text-navy-950 dark:bg-navy-850/90 dark:text-gold dark:hover:bg-gold dark:hover:text-navy-950 ${
        isRtl ? "left-5 md:left-7" : "right-5 md:right-7"
      } ${visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
