"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Download,
  ExternalLink,
  FolderKanban,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { generateAssistantReply } from "@/lib/assistantEngine";

const SUGGESTED_QUESTIONS = [
  "وش مشاريعك؟",
  "وش خدماتك؟",
  "كيف أتواصل معك؟",
];

function createInitialMessages(ownerName) {
  return [
    {
      id: "welcome",
      role: "assistant",
      text: `هلا فيك! أنا مساعد ${ownerName} الذكي. اسألني عن مشاريعه أو خدماته أو مهاراته.`,
      actions: [],
    },
  ];
}

export default function PortfolioAssistant() {
  const { data, t, isRtl } = useApp();
  const ownerName = data?.personalInfo?.name?.ar || "محمد السالمي";

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => createInitialMessages(ownerName));
  const listRef = useRef(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const sendQuestion = (rawText) => {
    const question = rawText.trim();
    if (!question) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text: question,
      actions: [],
    };
    const reply = generateAssistantReply(question, data, t);
    const botMsg = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: reply.text,
      actions: reply.actions || [],
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleAction = (action) => {
    if (action.type === "open_project" && action.projectId) {
      window.dispatchEvent(
        new CustomEvent("open-portfolio-project", {
          detail: { projectId: action.projectId },
        })
      );
      if (window.innerWidth < 640) setOpen(false);
      return;
    }
    if (action.type === "scroll_section" && action.sectionId) {
      const el = document.getElementById(action.sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.innerWidth < 640) setOpen(false);
      return;
    }
    if (action.type === "download_portfolio") {
      window.dispatchEvent(new CustomEvent("open-portfolio-export"));
      if (window.innerWidth < 640) setOpen(false);
    }
  };

  const sidePosition = isRtl ? "right-3 sm:right-5 md:right-7" : "left-3 sm:left-5 md:left-7";

  return (
    <>
      {/* Floating Assistant Toggle Button (positioned cleanly above FloatingWhatsApp) */}
      <div className={`no-print fixed bottom-20 z-40 sm:bottom-24 ${sidePosition}`}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "إغلاق المساعد الذكي" : "فتح المساعد الذكي"}
          aria-expanded={open}
          className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-navy-900/95 text-gold shadow-[0_10px_28px_rgba(6,13,31,0.45)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-gold hover:bg-gold hover:text-navy-950 sm:h-14 sm:w-14"
        >
          {open ? (
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          ) : (
            <Bot className="h-5 w-5 sm:h-6 sm:w-6" />
          )}
        </button>
      </div>

      {/* Compact Chat Window (never covers full screen on mobile) */}
      {open ? (
        <div
          dir="rtl"
          role="dialog"
          aria-label="المساعد الذكي"
          className={`no-print fixed bottom-36 z-50 flex max-h-[66vh] w-[calc(100vw-1.5rem)] max-w-[370px] flex-col overflow-hidden rounded-2xl border border-gold/35 bg-white/95 shadow-2xl backdrop-blur-xl dark:bg-navy-950/95 sm:bottom-40 ${sidePosition}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-400/20 bg-gradient-to-l from-gold/15 via-transparent to-electric/10 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/15 text-amber-700 dark:text-gold">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                  مساعد {ownerName}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  مشاريعي • خدماتي • مهاراتي
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق المحادثة"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-400/25 text-slate-600 transition hover:border-gold hover:text-gold dark:text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3 text-sm"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isUser
                        ? "rounded-ss-sm bg-gradient-to-r from-gold-rich to-gold font-semibold text-navy-950"
                        : "rounded-se-sm border border-slate-400/20 bg-slate-100 text-slate-800 dark:bg-navy-900/90 dark:text-slate-100"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {!isUser && msg.actions && msg.actions.length > 0 ? (
                    <div className="mt-2 flex max-w-[92%] flex-wrap justify-end gap-1.5">
                      {msg.actions.map((action, idx) => {
                        if (action.type === "whatsapp") {
                          return (
                            <a
                              key={`${msg.id}-act-${idx}`}
                              href={action.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500 hover:text-white dark:text-emerald-300"
                            >
                              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>{action.label}</span>
                            </a>
                          );
                        }
                        if (action.type === "download_portfolio") {
                          return (
                            <button
                              key={`${msg.id}-act-${idx}`}
                              type="button"
                              onClick={() => handleAction(action)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-gold/45 bg-gold/15 px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-gold hover:text-navy-950 dark:text-gold"
                            >
                              <Download className="h-3.5 w-3.5 shrink-0" />
                              <span>{action.label}</span>
                            </button>
                          );
                        }
                        const Icon =
                          action.type === "open_project" ? FolderKanban : ExternalLink;
                        return (
                          <button
                            key={`${msg.id}-act-${idx}`}
                            type="button"
                            onClick={() => handleAction(action)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-electric/35 bg-electric/10 px-3 py-1.5 text-xs font-bold text-electric-deep transition hover:bg-electric hover:text-white dark:border-electric-cyan/35 dark:bg-electric-cyan/10 dark:text-electric-cyan"
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span>{action.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {/* Suggested questions shown at start */}
            {messages.length === 1 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuestion(q)}
                    className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-gold hover:text-navy-950 dark:text-gold"
                  >
                    {q}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Disclaimer + Input */}
          <div className="border-t border-slate-400/20 bg-slate-50/80 px-3 py-2.5 dark:bg-navy-900/70">
            <p className="mb-2 text-center text-[10px] text-slate-500 dark:text-slate-400">
              مساعد ذكي وقد يخطئ.
            </p>
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="اكتب سؤالك هنا..."
                className="min-w-0 flex-1 rounded-xl border border-slate-400/25 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-gold focus:outline-none dark:bg-navy-950 dark:text-white"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="إرسال"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-gold-rich to-gold text-navy-950 transition hover:brightness-105 disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
