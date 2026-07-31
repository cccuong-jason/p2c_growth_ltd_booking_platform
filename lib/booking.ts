import { z } from "zod";

import { type BookingStatus } from "@/lib/admin";

export const serviceCategories = [
  {
    id: "elderly",
    title: "Elderly mobility",
    description: "Strength, balance, falls prevention, and confidence at home."
  },
  {
    id: "neurological",
    title: "Neurological / stroke",
    description: "Post-stroke and neurological rehabilitation coordination."
  },
  {
    id: "post_surgery",
    title: "Post-surgery recovery",
    description: "Rehabilitation support after orthopaedic or general procedures."
  },
  {
    id: "sports_gym",
    title: "Sports and gym injuries",
    description: "Assessment requests for strains, overload, and return-to-training plans."
  },
  {
    id: "occupational",
    title: "Office and occupational pain",
    description: "Back, neck, posture, desk-related, and repetitive strain concerns."
  },
  {
    id: "medico_legal",
    title: "Medical legal referrals",
    description: "Referral coordination for injury, insurance, and legal evidence support."
  },
  {
    id: "medico_legal_assessment_reports",
    title: "Medico-Legal Assessment & Reports",
    description: "Independent medico-legal assessment and report coordination."
  }
] as const;

export const medicalLegalReferralTypes = [
  {
    id: "personal_injury_claim",
    label: "Personal injury claim (e.g., car accident, workplace injury)"
  },
  {
    id: "insurance_claim",
    label: "Insurance claim"
  },
  {
    id: "legal_proceedings",
    label: "Legal proceedings (supporting evidence)"
  }
] as const;

export const languages = ["en", "vi", "zh-HK", "zh-Hant", "zh-Hans"] as const;

export const websiteRequestTypes = [
  "new_business_website",
  "service_showcase_website",
  "landing_page",
  "website_with_booking",
  "lead_generation_website",
  "multilingual_website",
  "website_with_contact_form",
  "consultation_needed"
] as const;

export const automationSystemTypes = [
  "booking_form",
  "consultation_form",
  "automatic_confirmation_email",
  "internal_notification_email",
  "customer_dashboard",
  "mini_crm",
  "partner_handoff_system",
  "booking_status_tracking",
  "full_system",
  "consultation_needed"
] as const;

export const automationContactChannels = [
  "phone",
  "email",
  "whatsapp",
  "facebook_instagram",
  "website_form",
  "google_form",
  "google_sheets_excel",
  "walk_in",
  "other"
] as const;

export const automationEmailOptions = [
  "customer_confirmation",
  "internal_notification",
  "appointment_reminder",
  "follow_up_after_request",
  "cancellation_email",
  "status_update",
  "partner_or_staff_handoff",
  "payment_reminder",
  "not_sure"
] as const;

export const automationDashboardNeeds = ["yes", "no", "later"] as const;

export const automationBookingVolumes = [
  "under_20",
  "20_50",
  "50_100",
  "100_300",
  "over_300",
  "not_sure"
] as const;

export const automationCurrentTools = [
  "gmail",
  "outlook",
  "google_calendar",
  "google_sheets",
  "excel",
  "whatsapp",
  "existing_crm",
  "no_system_yet",
  "other"
] as const;

export type ServiceCategory = (typeof serviceCategories)[number]["id"];
export type PreferredLanguage = (typeof languages)[number];
export type MedicalLegalReferralType = (typeof medicalLegalReferralTypes)[number]["id"];
export type WebsiteRequestType = (typeof websiteRequestTypes)[number];
export type AutomationSystemType = (typeof automationSystemTypes)[number];
export type AutomationContactChannel = (typeof automationContactChannels)[number];
export type AutomationEmailOption = (typeof automationEmailOptions)[number];
export type AutomationDashboardNeed = (typeof automationDashboardNeeds)[number];
export type AutomationBookingVolume = (typeof automationBookingVolumes)[number];
export type AutomationCurrentTool = (typeof automationCurrentTools)[number];
export type BookingDisplayLocale = "en" | "vi" | "hk";

const serviceCategoryCopy: Record<
  BookingDisplayLocale,
  Record<ServiceCategory, { label: string; description: string }>
> = {
  en: {
    elderly: { label: "Elderly mobility", description: "Strength, balance, falls prevention, and confidence at home." },
    neurological: { label: "Neurological / stroke", description: "Post-stroke and neurological rehabilitation coordination." },
    post_surgery: { label: "Post-surgery recovery", description: "Rehabilitation support after orthopaedic or general procedures." },
    sports_gym: { label: "Sports and gym injuries", description: "Assessment requests for strains, overload, and return-to-training plans." },
    occupational: { label: "Office and occupational pain", description: "Back, neck, posture, desk-related, and repetitive strain concerns." },
    medico_legal: { label: "Medical legal referrals", description: "Referral coordination for injury, insurance, and legal evidence support." },
    medico_legal_assessment_reports: { label: "Medico-Legal Assessment & Reports", description: "Independent medico-legal assessment and report coordination." }
  },
  vi: {
    elderly: { label: "Vận động người cao tuổi", description: "Hỗ trợ sức mạnh, thăng bằng, phòng ngừa té ngã và sự tự tin tại nhà." },
    neurological: { label: "Thần kinh / Đột quỵ", description: "Điều phối phục hồi chức năng sau đột quỵ và bệnh lý thần kinh." },
    post_surgery: { label: "Phục hồi sau phẫu thuật", description: "Hỗ trợ phục hồi sau phẫu thuật chỉnh hình hoặc phẫu thuật tổng quát." },
    sports_gym: { label: "Chấn thương thể thao & gym", description: "Yêu cầu đánh giá căng cơ, quá tải và kế hoạch trở lại tập luyện." },
    occupational: { label: "Đau mỏi văn phòng & nghề nghiệp", description: "Các vấn đề về lưng, cổ, tư thế và chấn thương lặp lại." },
    medico_legal: { label: "Giới thiệu giám định y khoa pháp lý", description: "Điều phối giới thiệu cho chấn thương, bảo hiểm và hỗ trợ bằng chứng pháp lý." },
    medico_legal_assessment_reports: { label: "Đánh giá và báo cáo y tế pháp lý", description: "Điều phối đánh giá và báo cáo y tế pháp lý độc lập." }
  },
  hk: {
    elderly: { label: "長者活動能力", description: "支援肌力、平衡、防跌及居家活動信心。" },
    neurological: { label: "神經系統 / 中風復康", description: "協調中風後及神經系統復康服務。" },
    post_surgery: { label: "手術後復康", description: "支援骨科或一般手術後的復康需要。" },
    sports_gym: { label: "運動及健身損傷", description: "協調肌肉拉傷、過度使用及重返訓練的評估。" },
    occupational: { label: "辦公室及職業痛症", description: "支援背部、頸部、姿勢及重複性勞損問題。" },
    medico_legal: { label: "醫療法律轉介", description: "協調創傷、保險及法律證據支援轉介。" },
    medico_legal_assessment_reports: { label: "醫療法律評估及報告", description: "協調獨立醫療法律評估及報告。" }
  }
};

export function getPreferredLanguageLabel(language: string | null | undefined): string {
  if (!language) return "";
  if (language === "zh-HK" || language === "zh-Hant" || language === "zh-Hans") return "HK";
  if (language === "vi") return "VI";
  if (language === "en") return "EN";
  return language;
}

export function getServiceCategoryLabel(category: ServiceCategory, locale: BookingDisplayLocale): string {
  return serviceCategoryCopy[locale][category]?.label ?? category.replace(/_/g, " ");
}

export function getServiceCategoryDescription(category: ServiceCategory, locale: BookingDisplayLocale): string {
  return serviceCategoryCopy[locale][category]?.description ?? "";
}

export function getVisitTypeLabel(isHomeVisit: boolean, locale: BookingDisplayLocale): string {
  if (isHomeVisit) return { en: "Home Visit", vi: "Khám tại nhà", hk: "上門物理治療" }[locale];
  return {
    en: "Online Medical Assessment & Diagnosis",
    vi: "Đánh giá và chẩn đoán y tế trực tuyến",
    hk: "線上醫療評估及診斷"
  }[locale];
}

const serviceCategoryIds = serviceCategories.map((service) => service.id) as [
  ServiceCategory,
  ...ServiceCategory[]
];

const medicalLegalReferralTypeIds = medicalLegalReferralTypes.map((type) => type.id) as [
  MedicalLegalReferralType,
  ...MedicalLegalReferralType[]
];

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Phone number is required")
  .regex(/^[0-9+()\-\s]{7,20}$/, "Enter a valid phone number");

const bookingSchema = z
  .object({
    patientName: z.string().trim().min(2, "Full name is required"),
    customerName: z.string().trim().optional().nullable(),
    relationshipToPatient: z.string().trim().optional().nullable(),
    countryCode: z.string().trim().min(1, "Country code is required"),
    patientPhone: z.string().trim().regex(/^\d{7,15}$/, "Enter a valid phone number (7-15 digits)"),
    patientEmail: z.string().trim().email("Enter a valid email address"),
    dob: z
      .string()
      .trim()
      .min(1, "Date of birth is required")
      .refine((val) => {
        const birthDate = new Date(val);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        return age >= 0 && age <= 150;
      }, "Please enter a valid date of birth (max 150 years)"),
    serviceCategory: z.enum(serviceCategoryIds),
    medicalLegalReferralType: z.preprocess(
      (value) => (typeof value === "string" && value.trim() === "" ? null : value),
      z.enum(medicalLegalReferralTypeIds).nullable().optional()
    ),
    bookingDate: z.string().trim().min(1, "Preferred date/time is required"),
    preferredLanguage: z.enum(languages),
    isHomeVisit: z.coerce.boolean(),
    ukPostcode: z.string().trim().optional().nullable(),
    addressDetails: z.string().trim().optional().nullable(),
    acknowledgeCoordinatorOnly: z.boolean().refine((value) => value, "required"),
    consentContact: z.boolean().refine((value) => value, "required"),
    acknowledgeEmergencyAdvice: z.boolean().refine((value) => value, "required"),
    missingInformation: z.string().trim().optional().nullable(),
    priorityLevel: z.string().trim().optional().default("medium"),
    providerReason: z.string().trim().optional().nullable()
  })
  .superRefine((data, context) => {
    if (data.serviceCategory === "medico_legal" && !data.medicalLegalReferralType) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "required",
        path: ["medicalLegalReferralType"]
      });
    }

    if (!data.isHomeVisit) {
      return;
    }

    if (!data.ukPostcode) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "required",
        path: ["ukPostcode"]
      });
    }

    if (!data.addressDetails) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "required",
        path: ["addressDetails"]
      });
    }
  });

const websiteRequestSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  phone: phoneSchema,
  email: z.string().trim().email("Valid email is required"),
  businessName: z.string().trim().min(2, "Business name is required"),
  websiteType: z.enum(websiteRequestTypes, {
    errorMap: () => ({ message: "Website type is required" })
  })
});

const automationRequestSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  phone: phoneSchema,
  email: z.string().trim().email("Valid email is required"),
  systemType: z.enum(automationSystemTypes, {
    errorMap: () => ({ message: "System type is required" })
  }),
  contactChannels: z
    .array(z.enum(automationContactChannels))
    .min(1, "Select at least one customer contact channel"),
  automatedEmails: z
    .array(z.enum(automationEmailOptions))
    .min(1, "Select at least one email automation need"),
  dashboardNeed: z.enum(automationDashboardNeeds, {
    errorMap: () => ({ message: "Dashboard requirement is required" })
  }),
  bookingVolume: z.enum(automationBookingVolumes, {
    errorMap: () => ({ message: "Booking volume is required" })
  }),
  currentTools: z.array(z.enum(automationCurrentTools)).default([]),
  notes: z.string().trim().optional().nullable()
});

export type BookingInput = z.input<typeof bookingSchema>;
export type BookingPayload = z.output<typeof bookingSchema> & {
  status: BookingStatus;
  consentedAt: string;
};

export type WebsiteRequestInput = z.input<typeof websiteRequestSchema>;
export type WebsiteRequestPayload = z.output<typeof websiteRequestSchema>;
export type AutomationRequestInput = z.input<typeof automationRequestSchema>;
export type AutomationRequestPayload = z.output<typeof automationRequestSchema> & {
  notes: string | null;
};

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string[]> };

export function validateBookingInput(input: BookingInput): ValidationResult<BookingPayload> {
  const result = bookingSchema.safeParse(input);

  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors };
  }

  return {
    success: true,
    data: {
      ...result.data,
      ukPostcode: result.data.ukPostcode || null,
      addressDetails: result.data.addressDetails || null,
      status: "new_request",
      consentedAt: new Date().toISOString()
    }
  };
}

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required"),
  company: z.string().trim().optional().nullable(),
  message: z.string().trim().min(10, "Message is required")
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryPayload = z.output<typeof enquirySchema>;

export function validateEnquiryInput(input: EnquiryInput): ValidationResult<EnquiryPayload> {
  const result = enquirySchema.safeParse(input);

  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors };
  }

  return {
    success: true,
    data: {
      ...result.data,
      company: result.data.company || null
    }
  };
}

export function validateWebsiteRequestInput(
  input: WebsiteRequestInput
): ValidationResult<WebsiteRequestPayload> {
  const result = websiteRequestSchema.safeParse(input);

  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors };
  }

  return {
    success: true,
    data: result.data
  };
}

export function validateAutomationRequestInput(
  input: AutomationRequestInput
): ValidationResult<AutomationRequestPayload> {
  const result = automationRequestSchema.safeParse(input);

  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors };
  }

  return {
    success: true,
    data: {
      ...result.data,
      notes: result.data.notes || null
    }
  };
}
