export type LeadStatus = "New" | "Contacted" | "Enrolled" | "Not interested";

export interface MemberRow {
  id: string;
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
