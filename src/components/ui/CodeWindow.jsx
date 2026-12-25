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
      className={`glass-panel group relative w-full min-w-0 max-w-full overflow-hidden rounded-2xl transition-all duration-300 ${accentRing} ${className}`}
      style={{ transformStyle: enableTilt ? "preserve-3d" : undefined }}
    >
      {/* Top editor bar with 3 colored dots */}
      <div
        dir="ltr"
        className="flex min-w-0 items-center justify-between gap-2 border-b border-slate-400/15 px-3 py-2.5 sm:px-4"
        style={{ backgroundColor: "var(--bg-code-bar)" }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF5F56] shadow-[0_0_8px_rgba(255,95,86,0.55)]" />
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FFBD2E] shadow-[0_0_8px_rgba(255,189,46,0.55)]" />
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#27C93F] shadow-[0_0_8px_rgba(39,201,63,0.55)]" />
          <span className="ml-1.5 min-w-0 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400 sm:ml-2">
            {title}
          </span>
        </div>
        {rightBadge ? <div className="shrink-0">{rightBadge}</div> : null}
      </div>

      {/* Card body */}
      <div className={`min-w-0 ${bodyClassName}`}>{children}</div>
    </div>
  );
}
