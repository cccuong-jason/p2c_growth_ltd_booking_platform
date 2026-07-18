import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const aboutPageSource = fs.readFileSync(
  path.join(process.cwd(), "app/about/page.tsx"),
  "utf8",
);

describe("about page mobile layout contract", () => {
  it("uses compact mobile spacing without changing the desktop rhythm", () => {
    expect(aboutPageSource).toContain("px-4 pt-12 pb-8 sm:px-6 md:pt-48 md:pb-16");
    expect(aboutPageSource).toContain("text-base font-semibold leading-7");
    expect(aboutPageSource).toContain("mx-auto mt-0 max-w-7xl");
    expect(aboutPageSource).toContain("md:mt-8");
    expect(aboutPageSource).toContain("gap-10 lg:grid-cols-2 lg:gap-16");
    expect(aboutPageSource).toContain("pb-[calc(7rem+env(safe-area-inset-bottom))]");
    expect(aboutPageSource).toContain("md:pb-32");
    expect(aboutPageSource).not.toContain("relative pt-32 pb-16");
  });
});
