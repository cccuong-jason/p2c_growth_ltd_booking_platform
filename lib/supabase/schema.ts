import { type BookingStatus } from "@/lib/admin";
import { type ServiceCategory, type PreferredLanguage } from "@/lib/booking";

export type AdminRole = "super_admin" | "dispatcher";

export interface BookingRow {
  id: string;
  patient_name: string;
  customer_name: string | null;
  relationship_to_patient: string | null;
  patient_phone: string;
  patient_email: string;
  dob: string;
  service_category: ServiceCategory;
  booking_date: string;
  preferred_language: PreferredLanguage;
  is_home_visit: boolean;
  uk_postcode: string | null;
  address_details: string | null;
  status: BookingStatus;
  assigned_partner_name: string | null;
  internal_notes: string | null;
  missing_information: string | null;
  priority_level: string;
  provider_reason: string | null;
  declined_at: string | null;
  declined_by: string | null;
  acknowledge_coordinator_only: boolean;
  consent_contact: boolean;
  acknowledge_emergency_advice: boolean;
  consented_at: string;
  updated_at: string;
  created_at: string;
}

export interface EnquiryRow {
  id: string;
  name: string;
  email: string;
  company: string | null;
  message: string;
  created_at: string;
}

export interface AdminProfileRow {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  status: "active" | "pending";
  created_at: string;
}

export interface B2BProjectRow {
  id: string;
  client_name: string;
  contact_email: string | null;
  service_type: string;
  core_objective: string;
  estimated_budget: string | null;
  status: string;
  milestones: { title: string; completed: boolean; date: string }[] | null;
  created_at: string;
  updated_at: string;
}

export interface EmailDeliveryRow {
  id: string;
  notification_type: string;
  source_type: string | null;
  source_id: string | null;
  recipient_email: string;
  subject: string;
  payload: Record<string, unknown>;
  status: "pending" | "sent" | "failed" | "abandoned";
  attempts: number;
  next_attempt_at: string | null;
  last_error: string | null;
  resend_email_id: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export type Database = {
  public: {
    Tables: {
      bookings: {
        Row: BookingRow;
        Insert: Omit<BookingRow, "id" | "created_at" | "updated_at" | "declined_at" | "declined_by">;
        Update: Partial<Omit<BookingRow, "id" | "created_at">>;
      };
      enquiries: {
        Row: EnquiryRow;
        Insert: Omit<EnquiryRow, "id" | "created_at">;
        Update: Partial<Omit<EnquiryRow, "id" | "created_at">>;
      };
      admin_profiles: {
        Row: AdminProfileRow;
        Insert: Omit<AdminProfileRow, "created_at">;
        Update: Partial<Omit<AdminProfileRow, "id" | "created_at">>;
      };
      b2b_projects: {
        Row: B2BProjectRow;
        Insert: Omit<B2BProjectRow, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<B2BProjectRow, "id" | "created_at">>;
      };
      email_deliveries: {
        Row: EmailDeliveryRow;
        Insert: Omit<EmailDeliveryRow, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<EmailDeliveryRow, "id" | "created_at">>;
      };
    };
  };
};
