"use client";

import { Activity, Users, Shield, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/home/motion-primitives";
import { SectionBadge } from "@/components/ui/section-badge";
import { useLocale } from "@/components/providers/locale-provider";
import { getDictionary } from "@/lib/i18n/dictionary";

const ABOUT_ICONS = [
  Activity,
  Users,
  Shield
];

const ICON_STYLES = [
  "mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean/10 text-ocean shadow-sm border border-ocean/5",
  "mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-100/30",
  "mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-ocean shadow-sm border border-blue-100/30"
];

export default function AboutPage() {
  const { locale } = useLocale();
  const d = getDictionary(locale);
  const t = d.about;

  return (
    <main className="relative overflow-hidden bg-white pb-[calc(7rem+env(safe-area-inset-bottom))] font-sans selection:bg-blue-100 selection:text-blue-900 md:pb-32">
      
      {/* Background elements */}
      <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

      {/* Hero Header */}
      <section className="relative mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 md:pt-48 md:pb-16">
        <Reveal>
          <div className="max-w-3xl">
            <SectionBadge icon={Activity}>{t.eyebrow}</SectionBadge>
            <h1 className="page-heading mb-4 mt-4 text-ink md:mb-6">
              {t.title}
            </h1>
            <p className="text-base font-semibold leading-7 text-slate-600 md:text-xl md:leading-relaxed">
              {t.subtitle}
            </p>
          </div>
        </Reveal>
      </section>

      {/* Core Split Section */}
      <section className="relative z-10 mx-auto mt-0 max-w-7xl px-4 sm:px-6 md:mt-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          
          {/* Left Column: Information */}
          <Reveal>
            <div className="space-y-8">
              <div>
                <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-ink md:mb-4 md:text-3xl">
                  {t.sectionTitle}
                </h2>
                <p className="text-base font-semibold text-slate-500 leading-relaxed">
                  {t.sectionLead}
                </p>
              </div>

              <div className="space-y-6">
                {t.cards.map((card, idx) => {
                  const Icon = ABOUT_ICONS[idx] || Activity;
                  const iconStyle = ICON_STYLES[idx] || ICON_STYLES[0];
                  return (
                    <div key={idx} className="flex gap-4 items-start">
                      <div className={iconStyle}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-ink uppercase tracking-wider">{card.title}</h3>
                        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-500">
                          {card.body}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4">
                <Link
                  href="/services"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ocean px-6 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] hover:bg-blue-600 active:scale-[0.98]"
                >
                  {t.exploreCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Right Column: 2 Images */}
          <Reveal delay={0.1}>
            <div className="relative grid grid-cols-2 gap-3 md:gap-6">
              {/* Image 1: Clinical Referral Placeholder */}
              <div className="relative mt-5 aspect-[3/4] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-xl transition-transform duration-500 hover:scale-[1.02] md:mt-8 md:rounded-[2.5rem]">
                <Image 
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80" 
                  alt={t.clinicalModel} 
                  fill 
                  className="object-cover"
                />
                <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[10px] font-black text-ink shadow-sm border border-slate-100 uppercase tracking-widest">
                  {t.clinicalModel}
                </div>
              </div>

              {/* Image 2: Digital Systems Dashboard Placeholder */}
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-xl transition-transform duration-500 hover:scale-[1.02] md:rounded-[2.5rem]">
                <Image 
                  src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80" 
                  alt={t.techOperations} 
                  fill 
                  className="object-cover"
                />
                <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[10px] font-black text-ink shadow-sm border border-slate-100 uppercase tracking-widest">
                  {t.techOperations}
                </div>
              </div>
            </div>
          </Reveal>

        </div>
      </section>

    </main>
  );
}
