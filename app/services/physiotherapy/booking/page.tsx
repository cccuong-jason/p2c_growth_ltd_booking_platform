"use client";

import { BookingWizard } from "@/components/booking/booking-wizard";

export default function PhysiotherapyBookingPage() {
  return (
    <main className="relative min-h-screen overflow-clip bg-white font-sans pt-2 pb-36 selection:bg-blue-100 selection:text-blue-900 md:pt-28 md:pb-32">
      <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none" />
      
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Form Container */}
        <div className="rounded-none border-0 bg-transparent p-0 shadow-none md:rounded-[2.5rem] md:border md:border-slate-200 md:bg-slate-50 md:p-12 md:shadow-premium">
          <div className="relative z-30">
            <BookingWizard />
          </div>
        </div>
      </div>
    </main>
  );
}
