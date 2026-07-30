import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const bookingPageSource = fs.readFileSync(path.join(process.cwd(), "app/services/physiotherapy/booking/page.tsx"), "utf8");
const bookingWizardSource = fs.readFileSync(path.join(process.cwd(), "components/booking/booking-wizard.tsx"), "utf8");
const siteShellSource = fs.readFileSync(path.join(process.cwd(), "components/site-shell.tsx"), "utf8");
const conditionalShellSource = fs.readFileSync(path.join(process.cwd(), "components/providers/conditional-shell.tsx"), "utf8");

describe("booking mobile layout contract", () => {
  it("removes desktop wrapper chrome from the mobile booking page", () => {
    expect(bookingPageSource).toContain("overflow-clip");
    expect(bookingPageSource).toContain("pt-2 pb-36");
    expect(bookingPageSource).toContain("rounded-none border-0 bg-transparent p-0 shadow-none md:rounded-[2.5rem]");
    expect(bookingPageSource).not.toContain("wizardCopy.submitTitle");
    expect(bookingPageSource).not.toContain("wizardCopy.submitDesc");
    expect(bookingPageSource).not.toContain("Back to Physio Landing");
    expect(bookingPageSource).not.toContain("wizardCopy.requestSystem");
  });

  it("keeps mobile progress and form content app-like instead of nested desktop cards", () => {
    expect(bookingWizardSource).toContain("gap-4 scroll-mt-6");
    expect(bookingWizardSource).toContain("sticky top-0 z-50 -mx-4 flex w-[calc(100%+2rem)] items-center justify-between");
    expect(bookingWizardSource).toContain("bg-white/95 px-4 py-2 backdrop-blur");
    expect(bookingWizardSource).toContain("md:hidden");
    expect(bookingWizardSource).toContain("{wizardCopy.backBtn}");
    expect(bookingWizardSource).toContain("h-9 items-center justify-center gap-1.5 bg-transparent px-1");
    expect(bookingWizardSource).toContain("h-9 items-center justify-center gap-2 bg-transparent px-1");
    expect(bookingWizardSource).toContain("formId=\"physio-booking-form\" compact");
    expect(bookingWizardSource).toContain("compact?: boolean");
    expect(bookingWizardSource).toContain("compact ? \"inline-flex h-9 items-center justify-center gap-2 bg-transparent px-1");
    expect(bookingWizardSource).not.toContain("mb-1 text-[1.7rem] font-extrabold");
    expect(bookingWizardSource).toContain("window.scrollTo({ top: 0, behavior: \"smooth\" })");
    expect(bookingWizardSource).toContain("rounded-none border-0 bg-transparent p-0 shadow-none");
    expect(bookingWizardSource).toContain("bg-transparent px-1 py-2 lg:hidden");
    expect(siteShellSource).toContain("bottom-0");
    expect(siteShellSource).toContain("pb-[calc(6.5rem+env(safe-area-inset-bottom))]");
    expect(bookingWizardSource).toContain("border-0 bg-transparent p-0 shadow-none md:border-slate-200");
    expect(bookingWizardSource).not.toContain("step === 0 && \"hidden md:block\"");
    expect(bookingWizardSource).not.toContain(">Support area</h2>");
    expect(bookingWizardSource).not.toContain(">Step 1</span>");
    expect(bookingWizardSource).toContain("{wizardCopy.chooseSupport}</h2>");
    expect(bookingWizardSource).toContain("px-1 pb-8 pt-0 md:p-10");
    expect(bookingWizardSource).toContain("mt-8 hidden flex-col-reverse");
    expect(conditionalShellSource).toContain("const isPhysioBooking");
    expect(conditionalShellSource).toContain("isPhysioBooking ? <div className=\"hidden md:block\"><SiteFooter /></div> : <SiteFooter />");
  });

  it("uses larger mobile-first booking controls and tap targets", () => {
    expect(bookingWizardSource).toContain("grid grid-cols-2 gap-3");
    expect(bookingWizardSource).toContain("min-h-[104px] overflow-hidden rounded-2xl");
    expect(bookingWizardSource).toContain("bg-slate-50/70 hover:bg-blue-50 md:border-blue-100");
    expect(bookingWizardSource).toContain("text-sm font-black leading-tight");
    expect(bookingWizardSource).toContain("h-14 w-full rounded-2xl");
    expect(bookingWizardSource).toContain("min-h-[88px] items-center gap-4 rounded-3xl");
    expect(bookingWizardSource).toContain("min-h-16 cursor-pointer gap-4 rounded-2xl");
    expect(bookingWizardSource).not.toContain("active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70");
    expect(bookingWizardSource).not.toContain("transition-all hover:bg-blue-600 hover:scale");
  });

  it("keeps reservation contact compact and opens representative details in a popover", () => {
    expect(bookingWizardSource).toContain('aria-label="Reservation contact"');
    expect(bookingWizardSource).toContain("isContactPopoverOpen && !isBookingForSelf");
    expect(bookingWizardSource).toContain('aria-label="Close reservation contact details"');
    expect(bookingWizardSource).toContain("setIsContactPopoverOpen(true)");
    expect(bookingWizardSource).not.toContain(">Reservation Contact</h4>");
  });

  it("persists conditional summaries and uses popovers for representative and home details", () => {
    expect(bookingWizardSource).toContain("relationshipPreset");
    expect(bookingWizardSource).toContain('<option value="other">Other</option>');
    expect(bookingWizardSource).toContain("representativeSummary");
    expect(bookingWizardSource).toContain('aria-label="Clear representative details"');
    expect(bookingWizardSource).toContain("isHomeVisitPopoverOpen && visitType === \"home\"");
    expect(bookingWizardSource).toContain("homeVisitSummary");
    expect(bookingWizardSource).toContain('aria-label="Clear home visit address"');
    expect(bookingWizardSource).toContain("bottom-[calc(100%+0.5rem)] right-0 z-40 w-[min(34rem,calc(100vw-3rem))] rounded-2xl border border-cyan-100");
    expect(bookingWizardSource).not.toContain('initial={{ opacity: 0, height: 0 }}\n                          animate={{ opacity: 1, height: "auto" }}');
  });
});
