import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function readProjectFile(filePath: string) {
  return readFileSync(path.join(root, filePath), "utf8");
}

describe("admin B2B dashboard server/client boundary", () => {
  it("passes serializable icon names from server pages to the B2B client", () => {
    const automationPage = readProjectFile("app/admin/(dashboard)/automation/page.tsx");
    const webDevPage = readProjectFile("app/admin/(dashboard)/web-dev/page.tsx");

    expect(automationPage).toContain('iconName="zap"');
    expect(webDevPage).toContain('iconName="monitor"');
    expect(automationPage).not.toContain("icon={");
    expect(webDevPage).not.toContain("icon={");
  });
});
