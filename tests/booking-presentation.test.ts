import { describe, expect, it } from "vitest";

import {
  getPreferredLanguageLabel,
  getServiceCategoryDescription,
  getServiceCategoryLabel,
  getVisitTypeLabel,
  languages,
  serviceCategories
} from "@/lib/booking";

describe("booking presentation", () => {
  it("uses zh-HK for new Hong Kong language selections and displays every Chinese code as HK", () => {
    expect(languages).toContain("zh-HK");
    expect(getPreferredLanguageLabel("zh-HK")).toBe("HK");
    expect(getPreferredLanguageLabel("zh-Hant")).toBe("HK");
    expect(getPreferredLanguageLabel("zh-Hans")).toBe("HK");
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
