export type LeadStatus = "New" | "Contacted" | "Enrolled" | "Not interested";
export type EnquiryKind = "booking" | "corporate" | "retreat" | "course" | "product" | "general";
export type EnquiryMode = "Online" | "Offline" | "Home";
export type EnquiryStatus = "new" | "contacted" | "enrolled" | "attended" | "not_interested";
export type OrderStatus = "pending" | "paid" | "failed" | "refunded" | "cancelled";
export type PaymentRecordStatus = "captured" | "authorized" | "failed" | "refunded";
export type ReviewTargetType = "product" | "course" | "service";
export type ReviewStatus = "pending" | "approved" | "rejected";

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

export interface OrderRow {
  id: string;
  user_id: string;
  status: OrderStatus;
  currency: string;
  subtotal_inr: number;
  shipping_inr: number;
  total_inr: number;
  contains_physical: boolean;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_pincode: string;
  razorpay_order_id: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  user_id: string;
  target_type: "course" | "product";
  target_id: string;
  title: string;
  item_kind: "course" | "digital" | "physical";
  quantity: number;
  unit_price_inr: number;
  line_total_inr: number;
  digital_storage_path: string | null;
  created_at: string;
}

export interface PaymentRow {
  id: string;
  order_id: string;
  user_id: string;
  provider: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  status: PaymentRecordStatus;
  amount_paise: number;
  method: string;
  raw_payload: Record<string, unknown>;
  verified_at: string;
  created_at: string;
}

export interface ReviewRow {
  id: string;
  user_id: string;
  author_name: string;
  target_type: ReviewTargetType;
  target_id: string;
  rating: number;
  body: string;
  status: ReviewStatus;
  verified: boolean;
  created_at: string;
}
