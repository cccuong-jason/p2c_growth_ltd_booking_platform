"use client";

import { BookingWizard } from "@/components/booking/booking-wizard";
import { useLocale } from "@/components/providers/locale-provider";
import { getDictionary } from "@/lib/i18n/dictionary";

export default function PhysiotherapyBookingPage() {
  const { locale } = useLocale();
  const d = getDictionary(locale);
  const wizardCopy = d.physiotherapy.bookingWizard;

  return (
    <main className="relative min-h-screen overflow-clip bg-white font-sans pt-2 pb-36 selection:bg-blue-100 selection:text-blue-900 md:pt-28 md:pb-32">
      <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none" />
      
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Form Container */}
        <div className="rounded-none border-0 bg-transparent p-0 shadow-none md:rounded-[2.5rem] md:border md:border-slate-200 md:bg-slate-50 md:p-12 md:shadow-premium">
          <div className="mx-auto mb-4 hidden max-w-3xl text-center md:mb-10 md:block">
            <h1 className="mb-2 text-[1.7rem] font-extrabold leading-[1.08] tracking-tight text-ink md:mb-4 md:text-4xl">
              {wizardCopy.submitTitle}
            </h1>
            <p className="mx-auto max-w-sm text-sm font-semibold leading-6 text-slate-500 md:max-w-none md:text-sm md:leading-relaxed">
              {wizardCopy.submitDesc}
            </p>
          </div>
          <div className="relative z-30">
            <BookingWizard />
          </div>
        </div>
      </div>
    </main>
  );
}
