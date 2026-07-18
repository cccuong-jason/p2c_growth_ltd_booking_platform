"use client";

import { usePathname } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site-shell";

export function ConditionalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const isPhysioBooking = pathname === "/services/physiotherapy/booking";

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <SiteHeader />
      {children}
      {isPhysioBooking ? <div className="hidden md:block"><SiteFooter /></div> : <SiteFooter />}
    </>
  );
}
