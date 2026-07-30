import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const homePageSource = fs.readFileSync(path.join(process.cwd(), "app/page.tsx"), "utf8");
const conditionalShellSource = fs.readFileSync(path.join(process.cwd(), "components/providers/conditional-shell.tsx"), "utf8");
const siteShellSource = fs.readFileSync(path.join(process.cwd(), "components/site-shell.tsx"), "utf8");
const globeSource = fs.readFileSync(path.join(process.cwd(), "components/ui/globe.tsx"), "utf8");
const servicesPageSource = fs.readFileSync(path.join(process.cwd(), "app/services/page.tsx"), "utf8");
const requestFunnelSource = fs.readFileSync(path.join(process.cwd(), "components/services/request-funnel-page.tsx"), "utf8");

describe("homepage mobile layout contract", () => {
  it("keeps the mobile hero as the full first viewport without inheriting desktop height", () => {
    expect(homePageSource).toContain("min-h-[100svh] md:min-h-[95vh]");
    expect(homePageSource).toContain("text-[clamp(1.9rem,9.8vw,2.8rem)]");
    expect(homePageSource).toContain("Desktop fixed globe stage");
    expect(homePageSource).toContain("Mobile globe stage");
    expect(homePageSource).toContain("aspect-square w-[min(92vw,354px)]");
    expect(homePageSource).not.toContain("h-[236px] w-[min(92vw,354px)]");
    expect(homePageSource).toContain("🇬🇧");
    expect(homePageSource).toContain("🇻🇳");
    expect(homePageSource).toContain("🇭🇰");
    expect(homePageSource).toContain("markerLabels={HERO_GLOBE_LABELS}");
    expect(homePageSource).toContain("markers: []");
    expect(homePageSource).not.toContain("left-[41%] top-[20%]");
    expect(homePageSource).toContain("Hero Actions");
    expect(homePageSource).toContain("mt-2 flex w-full max-w-[22rem]");
    expect(homePageSource).toContain("mt-6 flex w-full max-w-[22rem]");
    expect(homePageSource).toContain("pb-[calc(4.75rem+env(safe-area-inset-bottom))]");
    expect(homePageSource).toContain("as=\"h1\"");
    expect(homePageSource).toContain("Mobile feature shortcuts");
    expect(homePageSource).toContain("Website\", icon: Monitor");
  });

  it("anchors the desktop globe to a stable viewport height during title typing", () => {
    expect(homePageSource).toContain("Desktop fixed globe stage");
    expect(homePageSource).toContain("md:h-[95vh]");
    expect(homePageSource).toContain("md:top-[58%]");
    expect(homePageSource).not.toContain("md:top-0 md:h-full");
    expect(homePageSource).not.toContain("md:top-[55%]");
  });

  it("projects globe flag labels from lat/lon so they follow globe rotation", () => {
    expect(globeSource).toContain("type GlobeMarkerLabel");
    expect(globeSource).toContain("markerLabels?: GlobeMarkerLabel[]");
    expect(globeSource).toContain("const projectLabels = (phi: number)");
    expect(globeSource).toContain("projectGlobeLocation");
    expect(globeSource).toContain("getGlobeProjectionRadius");
    expect(globeSource).toContain("clusterGlobeLabels");
    expect(globeSource).toContain("const { viewX, viewY, visible }");
    expect(globeSource).toContain("style={{ left: `${cluster.x}%`, top: `${cluster.y}%` }}");
  });

  it("uses the bottom nav as the mobile header replacement", () => {
    expect(siteShellSource).toContain("hidden px-4 md:block");
    expect(siteShellSource).toContain("Mobile primary navigation");
    expect(siteShellSource).toContain("copy.nav.about");
    expect(siteShellSource).toContain("bottom-0");
    expect(siteShellSource).toContain("w-screen rounded-none border-t border-slate-200 bg-white");
    expect(siteShellSource).toContain("pb-[calc(6.5rem+env(safe-area-inset-bottom))]");
    expect(siteShellSource).toContain("mobileNavItems");
    expect(siteShellSource).toContain("copy.nav.home");
    expect(siteShellSource).toContain("copy.nav.services");
    expect(siteShellSource).toContain("copy.nav.contact");
    expect(siteShellSource).toContain("aria-current={isActive ? \"page\" : undefined}");
    expect(siteShellSource).toContain("h-8 min-w-11 items-center justify-center rounded-full px-3");
    expect(siteShellSource).toContain("bg-ocean text-white shadow-sm shadow-blue-500/20");
    expect(siteShellSource).toContain("bg-transparent text-slate-500");
    expect(siteShellSource).not.toContain("h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white");
    expect(siteShellSource).toContain("Mobile services navigation");
    expect(siteShellSource).toContain("setMobileNavView(\"services\")");
    expect(siteShellSource).toContain("setMobileNavView(\"main\")");
  });

  it("uses a featured P2C Health card plus tall blue-panel mobile service carousel", () => {
    expect(homePageSource).toContain("block md:hidden");
    expect(homePageSource).toContain("Mobile service carousel");
    expect(homePageSource).toContain("Mobile featured P2C Health");
    expect(homePageSource).toContain("min-h-[388px]");
    expect(homePageSource).toContain("Featured");
    expect(homePageSource).toContain("snap-x snap-mandatory");
    expect(homePageSource).toContain("min-h-[356px] w-[82vw] max-w-[21rem]");
    expect(homePageSource).toContain("HOME_SERVICE_BOXES.slice(1).map");
    expect(homePageSource).toContain("backgroundImage: `url(${service.image})`");
    expect(homePageSource).toContain("bg-ocean p-5 text-white");
    expect(homePageSource).toContain("h-[196px]");
    expect(homePageSource).not.toContain("from-slate-950/85");
    expect(homePageSource).not.toContain("bg-slate-950/42");
    expect(homePageSource).not.toContain("const Icon = service.icon;");
  });

  it("separates the delivery mockup from a compact mobile process grid to avoid overlap", () => {
    expect(homePageSource).toContain("hidden md:block md:absolute");
    expect(homePageSource).toContain("grid grid-cols-2 gap-3 md:block md:pt-0");
  });

  it("uses a mobile system snapshot instead of stacking the full desktop bento", () => {
    expect(homePageSource).toContain("Mobile system snapshot");
    expect(homePageSource).toContain("hidden md:grid grid-cols-1 lg:grid-cols-12");
    expect(homePageSource).toContain("/assets/homepage/what-we-build/website-development.webp");
  });

  it("does not add a global public-page spacer before every route", () => {
    expect(conditionalShellSource).not.toContain("h-20 md:h-0");
  });

  it("keeps service card imagery on valid sources", () => {
    expect(servicesPageSource).not.toContain("/assets/our-services/crm.png");
    expect(servicesPageSource).not.toContain("/assets/our-services/tailored.png");
    expect(servicesPageSource).toContain("photo-1551836022-d5d88e9218df");
    expect(servicesPageSource).toContain("photo-1451187580459-43490279c0fa");
  });

  it("keeps request funnels compact enough for mobile forms to appear sooner", () => {
    expect(requestFunnelSource).toContain("pb-10 pt-14");
    expect(requestFunnelSource).toContain("text-[2.1rem] leading-[1.08]");
    expect(requestFunnelSource).toContain("-mt-8 max-w-6xl");
  });
});
