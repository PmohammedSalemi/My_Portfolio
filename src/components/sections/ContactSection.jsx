"use client";

import { useState } from "react";
import { CheckCircle2, ExternalLink, Linkedin, Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import SocialIconButton from "@/components/ui/SocialIconButton";

const SOCIAL_PLATFORMS = ["github", "linkedin", "instagram", "x", "snapchat", "whatsapp", "email"];

export default function ContactSection() {
  const { data, lang, t, showToast } = useApp();
  const { personalInfo, siteConfig } = data;
  const s = t.sections.contact;

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | success | fallback
  const [error, setError] = useState("");

  const buildMailto = () => {
    const subject = encodeURIComponent(
      `Portfolio Contact from ${form.name || "Visitor"}`
    );
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );
    return `mailto:${personalInfo.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!form.name.trim() || !emailValid || !form.message.trim()) {
      setError(s.validationError);
      return;
    }

    setStatus("sending");

    try {
      const res = await fetch(siteConfig.contactFormEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          _subject: `New Portfolio Message from ${form.name.trim()}`,
          _captcha: "false",
        }),
      });

      if (res.ok) {
        setStatus("success");
        showToast(s.successTitle, "success");
      } else {
        setStatus("fallback");
        showToast(s.successTitle, "success");
      }
    } catch {
      // Graceful offline/network fallback: show confirmation & provide one-click mailto
      setStatus("fallback");
      showToast(s.successTitle, "info");
    }
  };

  const resetForm = () => {
    setForm({ name: "", email: "", message: "" });
    setStatus("idle");
    setError("");
  };

  return (
    <section
      id="contact"
      className="relative w-full border-t border-soft/10 bg-soft/60 py-16 dark:bg-page/50 sm:py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <Reveal className="min-w-0 lg:col-span-7">
            <CodeWindow title={s.formTabTitle} accent="gold" bodyClassName="p-4 sm:p-6 md:p-8">
              {status === "success" || status === "fallback" ? (
                <div className="flex flex-col items-center py-8 text-center animate-zoom-in sm:py-10">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <CheckCircle2 className="h-9 w-9" />
                  </span>
                  <h3 className="mt-5 break-words font-display text-xl font-extrabold text-soft dark:text-ink sm:text-2xl">
                    {s.successTitle}
                  </h3>
                  <p className="mt-2.5 max-w-md break-words text-sm leading-relaxed text-soft dark:text-soft">
                    {status === "success" ? s.successBody : s.fallbackBody}
                  </p>
                  <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                    {status === "fallback" ? (
                      <a
                        href={buildMailto()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-accent sm:w-auto"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" />
                        <span>{s.openMailApp}</span>
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-accent/50 px-5 py-2.5 text-sm font-bold text-soft transition hover:bg-accent hover:text-onaccent dark:text-accent sm:w-auto"
                    >
                      {s.sendAnother}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block text-xs font-bold text-soft dark:text-soft"
                      >
                        {s.nameLabel}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder={s.namePlaceholder}
                        className="w-full rounded-xl border border-soft/25 bg-white/85 px-4 py-3 text-sm text-soft placeholder:text-soft transition focus:border-accent focus:outline-none dark:bg-page/75 dark:text-ink"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block text-xs font-bold text-soft dark:text-soft"
                      >
                        {s.emailLabel}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        dir="ltr"
                        required
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder={s.emailPlaceholder}
                        className="w-full rounded-xl border border-soft/25 bg-white/85 px-4 py-3 text-sm text-soft placeholder:text-soft transition focus:border-accent focus:outline-none dark:bg-page/75 dark:text-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-xs font-bold text-soft dark:text-soft"
                    >
                      {s.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder={s.messagePlaceholder}
                      className="w-full resize-none rounded-xl border border-soft/25 bg-white/85 px-4 py-3 text-sm leading-relaxed text-soft placeholder:text-soft transition focus:border-accent focus:outline-none dark:bg-page/75 dark:text-ink"
                    />
                  </div>

                  {error ? (
                    <p role="alert" className="text-xs font-semibold text-accent">
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl accent px-6 py-3.5 text-sm font-bold text-onaccent shadow-glow-accent transition hover:brightness-105 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>{status === "sending" ? s.sendingButton : s.sendButton}</span>
                  </button>
                </form>
              )}
            </CodeWindow>
          </Reveal>

          {/* Direct Channels & Social Links */}
          <Reveal delay={100} className="min-w-0 space-y-5 lg:col-span-5">
            <div className="glass-panel min-w-0 rounded-3xl p-4 sm:p-6 md:p-7">
              <h3 className="break-words font-display text-lg font-bold text-soft dark:text-ink">
                {s.directChannelsTitle}
              </h3>

              <div className="mt-5 space-y-3.5 sm:space-y-4">
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-soft/15 bg-white/70 p-3 transition hover:border-accent/55 dark:bg-page/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent dark:text-accent">
                    <Mail className="h-5 w-5" />
                  </span>
                  <span dir="ltr" className="min-w-0 flex-1 break-all font-mono text-xs font-semibold text-soft dark:text-soft sm:break-words sm:text-sm">
                    {personalInfo.email}
                  </span>
                </a>

                <a
                  href={`https://wa.me/${personalInfo.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-soft/15 bg-white/70 p-3 transition hover:border-[#1E63FF]/60 dark:bg-page/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E63FF]/15 text-[#1E63FF] dark:text-[#1E63FF]">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <span dir="ltr" className="min-w-0 flex-1 break-words font-mono text-xs font-bold text-soft dark:text-soft sm:text-sm">
                    {personalInfo.whatsappDisplay}
                  </span>
                </a>

                <a
                  href={
                    personalInfo.socials?.linkedin?.url ||
                    "https://www.linkedin.com/in/mohammed-abdo-al-salmi-125437458"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-soft/15 bg-white/70 p-3 transition hover:border-[#1E63FF]/60 dark:bg-page/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E63FF]/15 text-[#1E63FF] dark:text-[#1E63FF]">
                    <Linkedin className="h-5 w-5" />
                  </span>
                  <span dir="ltr" className="min-w-0 flex-1 break-all font-mono text-xs font-semibold text-soft dark:text-soft sm:break-words sm:text-sm">
                    {personalInfo.socials?.linkedin?.handle || "linkedin.com/in/mohammed-abdo-al-salmi-125437458"}
                  </span>
                </a>

                <a
                  href={personalInfo.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-soft/15 bg-white/70 p-3 transition hover:border-accent/60 dark:bg-page/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent dark:text-accent">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1 break-words text-sm font-semibold text-soft dark:text-soft">
                    {personalInfo.location[lang]}
                  </span>
                </a>
              </div>

              {/* Interactive Social Buttons */}
              <div className="mt-6 border-t border-soft/15 pt-5">
                <div className="flex flex-wrap gap-2 sm:gap-2.5">
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <SocialIconButton key={platform} platform={platform} size="lg" />
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
