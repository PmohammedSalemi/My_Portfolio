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
      ? "hover:border-accent/50 hover:shadow-glow-accent"
      : accent === "cyan"
        ? "hover:border-accent/50"
        : "hover:border-accent/50 hover:shadow-glow-accent";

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
        className="flex min-w-0 items-center justify-between gap-2 border-b border-soft/15 px-3 py-2.5 sm:px-4"
        style={{ backgroundColor: "var(--bg-code-bar)" }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#5A6070] shadow-[0_0_8px_rgba(90, 96, 112,0.55)]" />
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1E63FF] shadow-[0_0_8px_rgba(90, 96, 112,0.55)]" />
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1E63FF] shadow-[0_0_8px_rgba(90, 96, 112,0.55)]" />
          <span className="ml-1.5 min-w-0 truncate font-mono text-[11px] text-soft dark:text-soft sm:ml-2">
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
