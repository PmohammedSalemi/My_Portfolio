"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Award, ExternalLink, Star, X, ZoomIn } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { BLUR_PLACEHOLDER_DATA_URL, prefetchImageUrl } from "@/lib/blurPlaceholder";
import {
  formatCertificateDate,
  formatCertificateType,
  getCertificateDescription,
  getCertificateIssuer,
  getCertificateTitle,
  getPublishedCertificates,
  isCourseLikeType,
} from "@/lib/certificates";

export default function CertificatesSection() {
  const { data, lang, t } = useApp();
  const s = t.sections.certificates;
  const [previewImg, setPreviewImg] = useState(null);

  const certificates = useMemo(
    () => getPublishedCertificates(data.certificates || []),
    [data.certificates]
  );

  useEffect(() => {
    if (!previewImg) return;
    const onKey = (e) => {
      if (e.key === "Escape") setPreviewImg(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [previewImg]);

  return (
    <section id="certificates" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        {/* Empty State */}
        {certificates.length === 0 ? (
          <Reveal>
            <div className="glass-panel mx-auto flex max-w-xl flex-col items-center justify-center gap-3 rounded-3xl px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                <Award className="h-6 w-6" />
              </span>
              <p className="break-words text-sm font-medium text-slate-600 dark:text-slate-300">
                {s.emptyState}
              </p>
            </div>
          </Reveal>
        ) : (
          /* Certificates Grid: 1 col mobile, 2 cols tablet, 3 cols desktop */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((cert, idx) => {
              const title = getCertificateTitle(cert, lang);
              const issuer = getCertificateIssuer(cert, lang);
              const description = getCertificateDescription(cert, lang);
              const displayDate = formatCertificateDate(cert.date, lang);
              const isCourse = isCourseLikeType(cert.type);
              const typeLabel = formatCertificateType(cert.type, lang);
              const accent = cert.featured ? "gold" : cert.color || (isCourse ? "cyan" : "blue");

              return (
                <Reveal key={cert.id} delay={idx * 70} className="min-w-0">
                  <CodeWindow
                    title={`cert_${cert.date || idx + 1}.pdf`}
                    accent={accent}
                    enableTilt
                    className={`flex h-full flex-col ${cert.featured ? "border-gold/45" : ""}`}
                    bodyClassName="flex flex-1 flex-col p-0"
                    rightBadge={
                      <div className="flex items-center gap-1">
                        {cert.featured ? (
                          <span className="inline-flex items-center gap-0.5 rounded-md bg-gold/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-gold">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            <span>{s.featuredBadge}</span>
                          </span>
                        ) : null}
                        <span className="rounded-md bg-electric/15 px-2 py-0.5 font-mono text-[10px] font-bold text-electric-deep dark:bg-gold/15 dark:text-gold">
                          {typeLabel}
                        </span>
                      </div>
                    }
                  >
                    {/* Image */}
                    <div
                      className="group/cert relative h-44 w-full overflow-hidden bg-slate-200 dark:bg-navy-900"
                      onMouseEnter={() => cert.image && prefetchImageUrl(cert.image, 1200)}
                      onTouchStart={() => cert.image && prefetchImageUrl(cert.image, 1200)}
                    >
                      {cert.image ? (
                        <>
                          <Image
                            src={cert.image}
                            alt={title}
                            fill
                            quality={75}
                            loading="lazy"
                            placeholder="blur"
                            blurDataURL={BLUR_PLACEHOLDER_DATA_URL}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            onClick={() => setPreviewImg(cert)}
                            className="cursor-pointer object-cover transition duration-500 group-hover/cert:scale-105"
                          />
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-navy-950/45 opacity-0 transition group-hover/cert:opacity-100">
                            <button
                              type="button"
                              onClick={() => setPreviewImg(cert)}
                              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-bold text-navy-950 shadow-lg"
                            >
                              <ZoomIn className="h-4 w-4" />
                              <span>{s.viewImage}</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400 dark:text-slate-600">
                          <Award className="h-10 w-10" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <Award className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                        {displayDate ? (
                          <span className="shrink-0 whitespace-nowrap font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {displayDate}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-2 break-words font-display text-base font-bold text-slate-900 dark:text-white">
                        {title}
                      </h3>

                      {issuer ? (
                        <p className="mt-1 break-words text-xs font-semibold text-electric-deep dark:text-electric-bright">
                          {issuer}
                        </p>
                      ) : null}

                      {description ? (
                        <p className="mt-2.5 break-words text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {description}
                        </p>
                      ) : null}

                      {cert.credentialId ? (
                        <p
                          dir="ltr"
                          className="mt-2.5 break-all font-mono text-[11px] text-slate-500 dark:text-slate-400"
                        >
                          ID: {cert.credentialId}
                        </p>
                      ) : null}

                      {/* Skill tags */}
                      {Array.isArray(cert.skills) && cert.skills.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {cert.skills.map((tag, i) => (
                            <span
                              key={`${cert.id}-tag-${i}`}
                              dir="auto"
                              className="max-w-full break-words rounded-md border border-slate-400/20 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-700 dark:bg-navy-950/70 dark:text-electric-cyan"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {/* Verification link */}
                      {cert.verificationUrl ? (
                        <div className="mt-auto pt-4">
                          <a
                            href={cert.verificationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-gold/45 bg-gold/10 px-3.5 py-2 text-xs font-bold text-amber-800 transition hover:bg-gold hover:text-navy-950 dark:text-gold sm:w-auto"
                          >
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            <span>{s.verifyBtn}</span>
                          </a>
                        </div>
                      ) : null}
                    </div>
                  </CodeWindow>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {previewImg ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-gold/40 bg-navy-900 p-2 shadow-2xl animate-zoom-in"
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
            <div className="relative h-[75vh] w-full">
              <Image
                src={previewImg.image}
                alt={getCertificateTitle(previewImg, lang)}
                fill
                quality={75}
                sizes="94vw"
                priority
                className="rounded-xl object-contain"
              />
            </div>
            <p className="break-words p-3 text-center text-sm font-bold text-white">
              {getCertificateTitle(previewImg, lang)}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
