"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function Toast() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const isSuccess = toast.variant === "success";
  const isError = toast.variant === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed bottom-20 left-1/2 z-[60] flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs font-medium text-ink shadow-2xl backdrop-blur-xl animate-zoom-in sm:bottom-24 sm:gap-3 sm:px-4 sm:py-3 sm:text-sm ${
        isError
          ? "border-accent/50 bg-accent/95"
          : "border-accent/40 bg-page/95"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1E63FF]" />
      ) : isError ? (
        <AlertCircle className="h-5 w-5 shrink-0 text-accent" />
      ) : (
        <Info className="h-5 w-5 shrink-0 text-accent" />
      )}
      <span className="min-w-0 break-words leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss"
        className="rounded-lg p-1 text-soft transition hover:bg-white/10 hover:text-ink"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
