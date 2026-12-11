import {
  EventCard,
  WebsiteSettings,
  BrandingSettings,
  PdfSettings,
  PaymentSettings,
  JerseyShowcaseSettings,
} from '../types';
import defaultWhiteJersey from '../assets/images/white_hero_jersey_1790359567080.jpg';
import darkHeroJersey from '../assets/images/hero_white_kit_1790359583250.jpg';

export const DEFAULT_EVENT_CARDS: EventCard[] = [
  {
    id: 'card-1',
    icon: 'calendar',
    title: 'Event Date',
    description: 'November 27, 2027',
    subDetail: 'Saturday, 10:00 AM – 11:30 PM',
    customColor: 'indigo',
    order: 1,
    visible: true,
  },
  {
    id: 'card-2',
    icon: 'map-pin',
    title: 'Venue',
    description: 'Central Amphitheatre',
    subDetail: 'Grand Plaza & Campus Grounds',
    customColor: 'cyan',
    order: 2,
    visible: true,
  },
  {
    id: 'card-3',
    icon: 'credit-card',
    title: 'Registration Fee',
    description: '500 BDT',
    subDetail: 'Includes Official T-Shirt, Food & VIP Pass',
    customColor: 'emerald',
    order: 3,
    visible: true,
  },
  {
    id: 'card-4',
    icon: 'clock',
    title: 'Last Registration Date',
    description: 'October 31, 2027',
    subDetail: 'Strict deadline for T-shirt size confirmation',
    customColor: 'amber',
    order: 4,
    visible: true,
  },
];

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  eventName: 'Rag Day 27 (RD27)',
  eventDescription: 'A tribute to our shared stories, late-night campus laughs, and timeless bond. Join us for the ultimate celebration featuring the official Batch 27 T-shirt, grand gala feast, and live musical nostalgia.',
  eventDate: 'November 27, 2027',
  eventTime: '10:00 AM – 11:30 PM',
  eventDay: 27,
  eventMonth: 'November',
  eventYear: 2027,
  venue: 'Central Amphitheatre',
  registrationFee: '500 BDT',
  lastRegDate: 'October 31, 2027',
  footerText: 'Official Batch 2027 Committee · Executive Administration',
  copyrightText: '© 2027 RD27. All Rights Reserved.',
  bannerText: 'Official Batch 27 Registration Portal · Please confirm your registration before October 31',
  bannerActive: true,
};

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  registrationFee: 500,
  currency: 'BDT',
  bkashEnabled: true,
  nagadEnabled: true,
  maleBkashNumber: '01712-345678',
  maleNagadNumber: '01912-345678',
  instructions: 'Please send the exact amount as Personal / Send Money. Keep TrxID for verification.',
  paymentInstructions: 'Please send the exact amount as Personal / Send Money. Keep TrxID for verification.',
};

export const DEFAULT_BRANDING_SETTINGS: BrandingSettings = {
  websiteLogo: '',
  favicon: '',
  heroBanner: '',
  heroBackground: '',
  jerseyFrontImage: '',
  jerseyBackImage: '',
  invitationCardBackground: '',
  footerLogo: '',
};

export const DEFAULT_PDF_SETTINGS: PdfSettings = {
  pdfLogo: '',
  pdfHeader: 'RAG DAY 27 (RD27)',
  pdfSubHeader: 'Official Registration Ledger',
  watermarkLogo: 'RD27 OFFICIAL',
  watermarkOpacity: 0.08,
  footerText: 'RD27 Rag Day 2027 Official Record · Unauthorized duplication prohibited.',
  signatureArea: 'Executive Convener',
  signatureTitle: 'Authorized Rag Day 2027 Committee',
  approvalText: 'Verified and approved by Batch 27 Executive Committee. Gate entry strictly subject to verification.',
  invitationCardTitle: 'RAG DAY 2027 - OFFICIAL INVITATION PASS',
  customNotes: 'Please present your printed pass or digital PDF at entry checkpoint for barcode scanning.',
};

export const DEFAULT_JERSEY_SHOWCASE_SETTINGS: JerseyShowcaseSettings = {
  enabled: true,
  sectionOrder: 'showcase_first', // Hero -> Jersey Showcase -> Event Cards -> Register -> Footer
  jerseys: [
    {
      id: 'jersey-1',
      name: 'Official Catalyst White Edition',
      badgeText: 'Signature Batch Edition',
      tagText: 'RD27',
      frontImage: defaultWhiteJersey,
      backImage: defaultWhiteJersey,
      subtitle: 'Official Batch Kit',
      title: 'Official Batch 2027 T-Shirt',
      badge1: 'Standard Fit',
      badge1Sub: 'Sizes S to XXXL',
      badge2: '100% Cotton & Mesh',
    },
    {
      id: 'jersey-2',
      name: 'Cyber Glass Studio Edition',
      badgeText: 'Premium Edition',
      tagText: 'Batch 2027',
      frontImage: darkHeroJersey,
      backImage: darkHeroJersey,
      subtitle: 'Official Rag Day Edition',
      title: 'Batch 2027 Commemorative Tee',
      badge1: 'Breathable Knit',
      badge1Sub: 'Athletic Cut',
      badge2: 'Screen & Sublimation Print',
    },
  ],
};

export const DEFAULT_SECTIONS = [
  // Science Male: ScB1 - ScB5
  { id: 'sec-sc-m-1', group: 'Science', gender: 'male', code: 'ScB1', displayName: 'ScB1', active: true, sortOrder: 1 },
  { id: 'sec-sc-m-2', group: 'Science', gender: 'male', code: 'ScB2', displayName: 'ScB2', active: true, sortOrder: 2 },
  { id: 'sec-sc-m-3', group: 'Science', gender: 'male', code: 'ScB3', displayName: 'ScB3', active: true, sortOrder: 3 },
  { id: 'sec-sc-m-4', group: 'Science', gender: 'male', code: 'ScB4', displayName: 'ScB4', active: true, sortOrder: 4 },
  { id: 'sec-sc-m-5', group: 'Science', gender: 'male', code: 'ScB5', displayName: 'ScB5', active: true, sortOrder: 5 },

  // Business Male: BsB1 - BsB5
  { id: 'sec-bs-m-1', group: 'Business Studies', gender: 'male', code: 'BsB1', displayName: 'BsB1', active: true, sortOrder: 6 },
  { id: 'sec-bs-m-2', group: 'Business Studies', gender: 'male', code: 'BsB2', displayName: 'BsB2', active: true, sortOrder: 7 },
  { id: 'sec-bs-m-3', group: 'Business Studies', gender: 'male', code: 'BsB3', displayName: 'BsB3', active: true, sortOrder: 8 },
  { id: 'sec-bs-m-4', group: 'Business Studies', gender: 'male', code: 'BsB4', displayName: 'BsB4', active: true, sortOrder: 9 },
  { id: 'sec-bs-m-5', group: 'Business Studies', gender: 'male', code: 'BsB5', displayName: 'BsB5', active: true, sortOrder: 10 },

  // Humanities Male: HuB1 - HuB5
  { id: 'sec-hu-m-1', group: 'Humanities', gender: 'male', code: 'HuB1', displayName: 'HuB1', active: true, sortOrder: 11 },
  { id: 'sec-hu-m-2', group: 'Humanities', gender: 'male', code: 'HuB2', displayName: 'HuB2', active: true, sortOrder: 12 },
  { id: 'sec-hu-m-3', group: 'Humanities', gender: 'male', code: 'HuB3', displayName: 'HuB3', active: true, sortOrder: 13 },
  { id: 'sec-hu-m-4', group: 'Humanities', gender: 'male', code: 'HuB4', displayName: 'HuB4', active: true, sortOrder: 14 },
  { id: 'sec-hu-m-5', group: 'Humanities', gender: 'male', code: 'HuB5', displayName: 'HuB5', active: true, sortOrder: 15 },
];
