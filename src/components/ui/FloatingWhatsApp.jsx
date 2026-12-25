"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function FloatingWhatsApp() {
  const { data, t, isRtl, showToast } = useApp();
  const { personalInfo } = data;
  const [shaking, setShaking] = useState(false);
  const [showTip, setShowTip] = useState(false);

  const handleClick = () => {
    setShaking(true);
    setShowTip(true);
    showToast(t.controls.whatsappTooltip, "success", 2000);
    window.setTimeout(() => setShaking(false), 450);
    window.setTimeout(() => {
      window.open(
        `https://wa.me/${personalInfo.whatsappNumber}`,
        "_blank",
        "noopener,noreferrer"
      );
    }, 320);
    window.setTimeout(() => setShowTip(false), 2600);
  };

  return (
    <div
      className={`no-print fixed bottom-4 z-40 flex items-center gap-3 sm:bottom-6 ${
        isRtl ? "right-3 sm:right-5 md:right-7" : "left-3 sm:left-5 md:left-7"
      }`}
    >
      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setShowTip(true)}
        onMouseLeave={() => setShowTip(false)}
        aria-label={t.controls.whatsappTooltip}
        className={`relative flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_rgba(37,211,102,0.5)] transition-all duration-300 hover:scale-110 hover:shadow-[0_14px_38px_rgba(37,211,102,0.72)] sm:h-14 sm:w-14 ${
          shaking ? "animate-shake" : ""
        }`}
      >
        <span className="absolute inset-0 rounded-full border-2 border-[#25D366] animate-pulse-ring" />
        <MessageCircle className="relative z-10 h-6 w-6 fill-white/15" />
      </button>

      {/* Interactive Tooltip (always opens inward toward viewport center) */}
      <div
        className={`pointer-events-none hidden whitespace-nowrap rounded-xl border border-[#25D366]/40 bg-navy-900/95 px-3.5 py-2 text-xs font-semibold text-white shadow-xl transition-all duration-300 sm:block ${
          showTip ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
        }`}
      >
        {t.controls.whatsappTooltip}
      </div>
    </div>
  );
}
