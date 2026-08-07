import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  getPreferredLanguageLabel,
  getServiceCategoryDescription,
  getServiceCategoryLabel,
  getVisitTypeLabel,
  languages,
  serviceCategories
} from "@/lib/booking";
import { getDictionary } from "@/lib/i18n/dictionary";

describe("booking presentation", () => {
  it("uses zh-HK for new Cantonese language selections and displays every Chinese code as 粵語", () => {
    expect(languages).toContain("zh-HK");
    expect(getPreferredLanguageLabel("zh-HK")).toBe("粵語");
    expect(getPreferredLanguageLabel("zh-Hant")).toBe("粵語");
    expect(getPreferredLanguageLabel("zh-Hans")).toBe("粵語");
  });

  it("uses the medical expert route and updated English booking copy", () => {
    const root = process.cwd();
    const landingPage = path.join(root, "app/services/medicalexpert/page.tsx");
    const bookingPage = path.join(root, "app/services/medicalexpert/booking/page.tsx");
    const dictionary = getDictionary("en");

    expect(fs.existsSync(landingPage)).toBe(true);
    expect(fs.existsSync(bookingPage)).toBe(true);
    expect(fs.readFileSync(landingPage, "utf8")).toContain('href="/services/medicalexpert/booking"');
    expect(dictionary.physiotherapy.hero.title).toBe("Medical Expert Booking Support in the UK");
    expect(dictionary.physiotherapy.hero.primaryCta).toBe("Submit Appointment Request");
    expect(dictionary.physiotherapy.footer.button).toBe("Submit Appointment Request");
    expect(dictionary.physiotherapy.bookingWizard.submitTitle).toBe("Submit Appointment Request");
  });

  it("renames the existing clinic visit identifier in all locales", () => {
    expect(getVisitTypeLabel(false, "en")).toBe("Online Medical Assessment & Diagnosis");
    expect(getVisitTypeLabel(false, "vi")).toBe("Đánh giá và chẩn đoán y tế trực tuyến");
    expect(getVisitTypeLabel(false, "hk")).toBe("線上醫療評估及診斷");
  });

  it("appends the medico-legal assessment support area with localised content", () => {
    expect(serviceCategories.at(-1)?.id).toBe("medico_legal_assessment_reports");
    expect(getServiceCategoryLabel("medico_legal_assessment_reports", "en")).toBe("Medico-Legal Assessment & Reports");
    expect(getServiceCategoryLabel("medico_legal_assessment_reports", "vi")).toBe("Đánh giá và báo cáo y tế pháp lý");
    expect(getServiceCategoryLabel("medico_legal_assessment_reports", "hk")).toBe("醫療法律評估及報告");
    expect(getServiceCategoryDescription("medico_legal_assessment_reports", "vi")).not.toBe(
      getServiceCategoryDescription("medico_legal_assessment_reports", "en")
    );
  });
});
