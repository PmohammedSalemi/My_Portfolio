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
      className="relative w-full border-t border-slate-400/10 bg-slate-100/60 py-16 dark:bg-navy-900/50 sm:py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <Reveal className="min-w-0 lg:col-span-7">
            <CodeWindow title={s.formTabTitle} accent="gold" bodyClassName="p-4 sm:p-6 md:p-8">
              {status === "success" || status === "fallback" ? (
                <div className="flex flex-col items-center py-8 text-center animate-zoom-in sm:py-10">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                    <CheckCircle2 className="h-9 w-9" />
                  </span>
                  <h3 className="mt-5 break-words font-display text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                    {s.successTitle}
                  </h3>
                  <p className="mt-2.5 max-w-md break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {status === "success" ? s.successBody : s.fallbackBody}
                  </p>
                  <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                    {status === "fallback" ? (
                      <a
                        href={buildMailto()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white transition hover:bg-electric-deep sm:w-auto"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" />
                        <span>{s.openMailApp}</span>
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gold/50 px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-gold hover:text-navy-950 dark:text-gold sm:w-auto"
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
                        className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-200"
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
                        className="w-full rounded-xl border border-slate-400/25 bg-white/85 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-gold focus:outline-none dark:bg-navy-950/75 dark:text-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-200"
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
                        className="w-full rounded-xl border border-slate-400/25 bg-white/85 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-gold focus:outline-none dark:bg-navy-950/75 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-200"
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
                      className="w-full resize-none rounded-xl border border-slate-400/25 bg-white/85 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-gold focus:outline-none dark:bg-navy-950/75 dark:text-white"
                    />
                  </div>

                  {error ? (
                    <p role="alert" className="text-xs font-semibold text-red-500">
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-rich via-gold to-gold-soft px-6 py-3.5 text-sm font-bold text-navy-950 shadow-glow-gold transition hover:brightness-105 disabled:opacity-60"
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
              <h3 className="break-words font-display text-lg font-bold text-slate-900 dark:text-white">
                {s.directChannelsTitle}
              </h3>

              <div className="mt-5 space-y-3.5 sm:space-y-4">
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-400/15 bg-white/70 p-3 transition hover:border-gold/55 dark:bg-navy-950/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-amber-700 dark:text-gold">
                    <Mail className="h-5 w-5" />
                  </span>
                  <span dir="ltr" className="min-w-0 flex-1 break-all font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 sm:break-words sm:text-sm">
                    {personalInfo.email}
                  </span>
                </a>

                <a
                  href={`https://wa.me/${personalInfo.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-400/15 bg-white/70 p-3 transition hover:border-[#25D366]/60 dark:bg-navy-950/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#16a34a] dark:text-[#25D366]">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <span dir="ltr" className="min-w-0 flex-1 break-words font-mono text-xs font-bold text-slate-800 dark:text-slate-100 sm:text-sm">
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
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-400/15 bg-white/70 p-3 transition hover:border-[#0A66C2]/60 dark:bg-navy-950/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A66C2]/15 text-[#0A66C2] dark:text-[#60A5FA]">
                    <Linkedin className="h-5 w-5" />
                  </span>
                  <span dir="ltr" className="min-w-0 flex-1 break-all font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 sm:break-words sm:text-sm">
                    {personalInfo.socials?.linkedin?.handle || "linkedin.com/in/mohammed-abdo-al-salmi-125437458"}
                  </span>
                </a>

                <a
                  href={personalInfo.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-400/15 bg-white/70 p-3 transition hover:border-electric/60 dark:bg-navy-950/60 sm:gap-3.5 sm:p-3.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric/15 text-electric-deep dark:text-electric-bright">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {personalInfo.location[lang]}
                  </span>
                </a>
              </div>

              {/* Interactive Social Buttons */}
              <div className="mt-6 border-t border-slate-400/15 pt-5">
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
