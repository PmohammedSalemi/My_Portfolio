"use client";

import { ArrowUpLeft, ArrowUpRight, Globe, ShoppingBag, Smartphone, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import CodeWindow from "@/components/ui/CodeWindow";
import Reveal from "@/components/ui/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";

const ICON_MAP = {
  globe: Globe,
  bag: ShoppingBag,
  smartphone: Smartphone,
  sparkles: Sparkles,
};

export default function ServicesSection() {
  const { data, lang, isRtl, t } = useApp();
  const { services } = data;
  const s = t.sections.services;
  const CornerArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  return (
    <section id="services" className="relative w-full py-16 sm:py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader tag={s.tag} title={s.title} subtitle={s.subtitle} />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, idx) => {
            const Icon = ICON_MAP[service.icon] || Globe;
            const iconColor =
              service.accent === "gold"
                ? "bg-accent/15 text-accent dark:text-accent"
                : service.accent === "cyan"
                  ? "bg-accent/15 text-accent dark:text-accent"
                  : "bg-accent/15 text-accent dark:text-accent";

            return (
              <Reveal key={service.id} delay={idx * 70} className="min-w-0">
                <CodeWindow
                  title={service.code}
                  accent={service.accent}
                  enableTilt
                  className="flex h-full flex-col"
                  bodyClassName="flex flex-1 flex-col p-5 sm:p-6"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${iconColor}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 break-words font-display text-lg font-bold text-soft dark:text-ink">
                    {service.title[lang]}
                  </h3>
                  <p className="mt-2.5 flex-1 break-words text-sm leading-relaxed text-soft dark:text-soft">
                    {service.description[lang]}
                  </p>
                  <a
                    href="#contact"
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-accent transition hover:text-accent dark:text-accent dark:hover:text-accent"
                  >
                    <span>{s.requestService}</span>
                    <CornerArrow className="h-4 w-4" />
                  </a>
                </CodeWindow>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
