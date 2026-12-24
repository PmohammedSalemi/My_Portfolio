"use client";

import { useTilt } from "@/hooks/useTilt";

/**
 * VS Code-inspired Glassmorphism card with 3 window dots and optional 3D tilt.
 */
export default function CodeWindow({
  title = "module.tsx",
  rightBadge,
  children,
  className = "",
  bodyClassName = "p-6",
  enableTilt = false,
  accent = "blue",
}) {
  const tilt = useTilt(5);
  const accentRing =
    accent === "gold"
      ? "hover:border-gold/50 hover:shadow-glow-gold"
      : accent === "cyan"
        ? "hover:border-electric-cyan/50"
        : "hover:border-electric/50 hover:shadow-glow-blue";

  return (
    <div
      ref={enableTilt ? tilt.ref : undefined}
      onMouseMove={enableTilt ? tilt.onMouseMove : undefined}
      onMouseLeave={enableTilt ? tilt.onMouseLeave : undefined}
      className={`glass-panel group relative overflow-hidden rounded-2xl transition-all duration-300 ${accentRing} ${className}`}
      style={{ transformStyle: enableTilt ? "preserve-3d" : undefined }}
    >
      {/* Top editor bar with 3 colored dots */}
      <div
        dir="ltr"
        className="flex items-center justify-between border-b border-slate-400/15 px-4 py-2.5"
        style={{ backgroundColor: "var(--bg-code-bar)" }}
      >
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56] shadow-[0_0_8px_rgba(255,95,86,0.55)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E] shadow-[0_0_8px_rgba(255,189,46,0.55)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F] shadow-[0_0_8px_rgba(39,201,63,0.55)]" />
          <span className="ml-2 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {title}
          </span>
        </div>
        {rightBadge ? <div className="shrink-0">{rightBadge}</div> : null}
      </div>

      {/* Card body */}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
