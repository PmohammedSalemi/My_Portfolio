"use client";

import { useState } from "react";
import { Award, X, ZoomIn } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

export default function CertificatesSection() {
  const { data, lang, t } = useApp();
  const certificates = data.certificates || [];
  const s = t.sections.certificates;

  const [previewImg, setPreviewImg] = useState(null);

  return (
    <section id="certificates" className="relative py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        {/* Certificates Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert, idx) => (
            <Reveal key={cert.id} delay={idx * 70}>
              <CodeWindow
                title={`cert_${cert.date}.pdf`}
                accent={cert.color}
                enableTilt
                className="flex h-full flex-col"
                bodyClassName="flex flex-1 flex-col p-0"
                rightBadge={
                  <span className="rounded-md bg-gold/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-gold">
                    {cert.badge}
                  </span>
                }
              >
                <div className="group/cert relative h-44 w-full overflow-hidden">
                  <img
                    src={cert.image}
                    alt={cert.title[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover/cert:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-navy-950/45 opacity-0 transition group-hover/cert:opacity-100">
                    <button
                      type="button"
                      onClick={() => setPreviewImg(cert)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-bold text-navy-950 shadow-lg"
                    >
                      <ZoomIn className="h-4 w-4" />
                      <span>{s.viewImage}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <Award className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {cert.title[lang]}
                  </h3>
                  <p className="mt-auto pt-3 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-electric-deep dark:text-electric-bright">
                      {cert.issuer[lang]}
                    </span>{" "}
                    • <span className="font-mono">{cert.date}</span>
                  </p>
                </div>
              </CodeWindow>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {previewImg ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-gold/40 bg-navy-900 p-2 shadow-2xl animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              aria-label="Close"
              className="absolute end-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/80 text-white hover:text-gold"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={previewImg.image}
              alt={previewImg.title[lang]}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            <p className="p-3 text-center text-sm font-bold text-white">
              {previewImg.title[lang]}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
