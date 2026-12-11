export type GenderType = 'choose_one' | 'male' | 'female';

export const TSHIRT_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'] as const;
export type TShirtSize = (typeof TSHIRT_SIZES)[number];

export function normalizeTShirtSize(raw?: string | null): TShirtSize | '' {
  const clean = String(raw || '').trim().toUpperCase();
  if (clean === 'S' || clean === 'M' || clean === 'L' || clean === 'XL' || clean === 'XXL' || clean === 'XXXL') {
    return clean;
  }
  if (clean === '2XL') return 'XXL';
  if (clean === '3XL' || clean === '4XL') return 'XXXL';
  return '';
}

export type SendMethod = 'bkash' | 'nagad';
export type PaymentMethod = SendMethod;

export type InvitationStatus = 'pending' | 'approved' | 'rejected';

/**
 * Frontend Form Fields matching exact registration order:
 * 1. Full Name
 * 2. Class Roll
 * 3. Student ID
 * 4. Contact Mobile Number
 * 5. Academic Group
 * 6. Academic Section
 * 7. Student Photo
 * 8. Send Method
 * 9. Sender Mobile No
 * 10. Payment Time
 * 11. Transaction ID
 * 12. T-Shirt Size
 */
export interface RegistrationFormData {
  gender: GenderType;
  full_name: string;
  class_roll: string;
  student_id: string;
  contact_mobile_number: string;
  academic_group: string;
  academic_section: string;
  student_photo: string | null;
  photoFile?: File | null;
  photoBlob?: Blob | null;
  send_method: SendMethod;
  sender_mobile_no: string;
  payment_time: string;
  transaction_id: string;
  tshirt_size: TShirtSize | '';
}

/**
 * Database Registration Record with exact column names:
 * sl_no, registration_no, full_name, class_roll, student_id,
 * contact_mobile_number, academic_group, academic_section, student_photo,
 * send_method, sender_mobile_no, payment_time, transaction_id,
 * tshirt_size, gender, status,
 * reject_reason, approved_by, rejected_by, approved_at, rejected_at,
 * created_at, updated_at
 */
export interface RegistrationRecord {
  id?: string;
  dbId?: string;
  sl_no?: number;
  registration_no: string;
  full_name: string;
  class_roll: string;
  student_id: string;
  contact_mobile_number: string;
  academic_group: string;
  academic_section: string;
  student_photo?: string | null;
  send_method: SendMethod;
  sender_mobile_no: string;
  payment_time: string;
  transaction_id?: string;
  tshirt_size: string;
  gender: 'male' | 'female';
  status: InvitationStatus;
  reject_reason?: string;
  approved_by?: string | null;
  rejected_by?: string | null;
  approved_at?: string | null;
  rejected_at?: string | null;
  created_at?: string;
  updated_at?: string;
  hidden_from_web?: boolean;
  hidden_by?: string | null;
  hidden_at?: string | null;
  edit_count?: number;
  edit_locked?: boolean;
  last_edited_at?: string | null;
  last_edit_source?: string | null;
  recovery_original_student_id?: string;
  recovery_original_full_name?: string;
  recovery_original_class_roll?: string;
}

export type InvitationRecord = RegistrationRecord;

export interface EventCard {
  id: string;
  icon: string; // 'calendar' | 'map-pin' | 'credit-card' | 'clock' | 'sparkles' | 'award' | 'shirt' | 'users' | 'music'
  title: string;
  description: string;
  subDetail?: string;
  customColor: string; // 'indigo' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'purple' | 'blue'
  order: number;
  visible: boolean;
  image?: string;
}

export interface WebsiteSettings {
  eventName: string;
  eventDescription: string;
  eventDate: string;
  eventTime: string;
  eventDay?: number;
  eventMonth?: string;
  eventYear?: number;
  venue: string;
  registrationFee: string;
  lastRegDate: string;
  footerText: string;
  copyrightText: string;
  bannerText: string;
  bannerActive: boolean;
  countdownEnabled?: boolean;
  targetEventIso?: string;
}

export interface BrandingSettings {
  websiteLogo: string;
  favicon: string;
  heroBanner: string;
  heroBackground: string;
  jerseyFrontImage: string;
  jerseyBackImage: string;
  invitationCardBackground: string;
  footerLogo: string;
}

export interface PaymentSettings {
  registrationFee: number;
  currency: string;
  bkashEnabled: boolean;
  nagadEnabled: boolean;
  maleBkashNumber: string;
  maleNagadNumber: string;
  instructions?: string;
  paymentInstructions?: string;
  groupPaymentNumbers?: Record<string, { bkash: string; nagad: string }>;
}

export interface PdfSettings {
  pdfLogo?: string;
  pdfHeader: string;
  pdfSubHeader: string;
  watermarkLogo: string;
  watermarkOpacity: number;
  footerText: string;
  signatureArea: string;
  signatureTitle: string;
  approvalText: string;
  invitationCardTitle: string;
  customNotes: string;
}

export type SectionOrder = 'showcase_first' | 'cards_first';

export interface JerseyItem {
  id: string;
  name: string;
  badgeText: string; // e.g. "Signature Batch Edition", "Official Rag Day Jersey", "Premium Edition"
  tagText: string; // e.g. "RD27", "RD28", "Batch 2027", "Official Edition"
  frontImage: string; // URL or base64
  backImage: string; // URL or base64
  subtitle: string; // e.g. "Official Batch Kit"
  title: string; // e.g. "Official Batch 2027 T-Shirt"
  badge1: string; // e.g. "Standard Fit"
  badge1Sub: string; // e.g. "Sizes S to XXXL"
  badge2: string; // e.g. "100% Cotton & Mesh"
}

export interface JerseyDesignCard {
  id: string;
  title: string;
  description: string;
  image: string;
  imageFilename?: string;
}

export interface JerseyShowcaseSettings {
  enabled: boolean;
  sectionOrder: SectionOrder; // 'showcase_first': Hero -> Jersey Showcase -> Event Cards -> Register; 'cards_first': Hero -> Event Cards -> Jersey Showcase -> Register
  jerseys: JerseyItem[];
  designCards?: JerseyDesignCard[];
}

export interface GroupItem {
  id: string;
  name: string;
  active: boolean;
  sort_order?: number;
}

export interface SectionItem {
  id: string;
  group_id: string;
  gender: 'male' | 'female';
  code: string;
  display_name: string;
  active: boolean;
  sort_order?: number;
}

export interface AdminProfile {
  id?: string;
  auth_user_id: string;
  username: string | null;
  full_name: string;
  role: 'male_admin';
  active: boolean;
  created_at: string;
  updated_at: string;
}
