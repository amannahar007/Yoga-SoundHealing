export type LeadStatus = "New" | "Contacted" | "Enrolled" | "Not interested";
export type EnquiryKind = "booking" | "corporate" | "retreat" | "course" | "product" | "general";
export type EnquiryMode = "Online" | "Offline" | "Home";
export type EnquiryStatus = "new" | "contacted" | "enrolled" | "attended" | "not_interested";

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  consent_at: string | null;
  consent_policy_version: string | null;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MemberRow {
  id: string;
  user_id?: string | null;
  full_name: string;
  email: string;
  phone: string;
  interested_class: string | null;
  preferred_mode: "Online" | "Offline" | "Either" | null;
  registering_for: "Myself" | "My child";
  child_name: string | null;
  child_age: number | null;
  waiver_accepted_at: string | null;
  parent_consent_at: string | null;
  consent_at: string;
  consent_policy_version: string;
  email_verified_at: string | null;
  created_at: string;
  sheet_synced_at: string | null;
  sheet_sync_attempts: number;
  status?: LeadStatus;
  notes?: string;
}

export interface EnquiryRow {
  id: string;
  user_id: string | null;
  kind: EnquiryKind;
  target_type: string | null;
  target_id: string | null;
  target_title: string;
  full_name: string;
  email: string;
  phone: string;
  mode: EnquiryMode | null;
  preferred_date_text: string;
  locality: string;
  team_size: string;
  company_name: string;
  message: string;
  status: EnquiryStatus;
  notes: string;
  consent_at: string;
  consent_policy_version: string;
  created_at: string;
}
