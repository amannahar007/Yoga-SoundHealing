export interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  consent_at: string;
  consent_policy_version: string;
  email_verified_at: string | null;
  created_at: string;
  sheet_synced_at: string | null;
  sheet_sync_attempts: number;
}
