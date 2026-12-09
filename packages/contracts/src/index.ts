import { z } from 'zod';

export const EVENT_TYPES = ['baraat', 'walima', 'both'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

// Refined statuses distinguishing share-sheet invocation from delivery and views
export const INVITATION_STATUSES = [
  'created',
  'share_opened',
  'viewed',
  'downloaded',
  // Backward compatibility alias:
  'sent',
] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export const ACTIVITY_TYPES = [
  'invitation_created',
  'share_sheet_opened',
  'guest_view',
  'card_download',
  'bot_crawl',
  // Legacy short names:
  'view',
  'download',
  'share',
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

// Input Validation Schemas
export const createInvitationSchema = z.object({
  guestName: z
    .string()
    .trim()
    .max(100, { message: 'Guest name must be 100 characters or fewer' })
    .optional()
    .default('')
    .transform((val) => (val.length === 0 ? 'Honored Guest' : val))
    .refine((val) => val.length >= 2, {
      message: 'Guest name must be at least 2 characters long',
    }),
  eventType: z.enum(EVENT_TYPES, {
    errorMap: () => ({ message: 'Event type must be "baraat", "walima", or "both"' }),
  }),
  maxGuests: z.number().int().positive().max(20).default(1),
  notes: z.string().trim().max(500).optional(),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

export const createMobileInvitationSchema = createInvitationSchema.extend({
  allowDuplicate: z.boolean().optional().default(false),
});

export type CreateMobileInvitationInput = z.infer<typeof createMobileInvitationSchema>;

export const updateInvitationSchema = createInvitationSchema.partial().extend({
  status: z.enum(INVITATION_STATUSES).optional(),
});

export type UpdateInvitationInput = z.infer<typeof updateInvitationSchema>;

// Device Pairing Schemas (supports dynamic password OR legacy one-time pairing code)
export const pairDeviceSchema = z
  .object({
    pairingCode: z.string().trim().max(64).optional(),
    password: z.string().trim().max(64).optional(),
    deviceName: z
      .string()
      .trim()
      .min(2, { message: 'Device name must be at least 2 characters' })
      .max(64),
  })
  .refine(
    (data) => {
      const secret = (data.password ?? data.pairingCode ?? '').trim();
      return secret.length >= 4;
    },
    { message: 'Password or pairing code must be at least 4 characters', path: ['password'] },
  );

export type PairDeviceInput = z.infer<typeof pairDeviceSchema>;

// Invitation Entity Model
export interface Invitation {
  id: string;
  token: string;
  guestName: string;
  eventType: EventType;
  maxGuests: number;
  status: InvitationStatus;
  viewCount: number;
  downloadCount: number;
  lastViewedAt: string | null;
  notes: string | null;
  deviceId?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Wedding Settings Schemas & Types
export const coupleInfoSchema = z.object({
  groomFullName: z.string().trim().min(1, 'Groom full name is required'),
  groomDisplayName: z.string().trim().min(1, 'Groom display name is required'),
  brideFullName: z.string().trim().min(1, 'Bride full name is required'),
  brideDisplayName: z.string().trim().min(1, 'Bride display name is required'),
  coupleDisplayName: z.string().trim().min(1, 'Couple display name is required'),
  weddingTitle: z.string().trim().default('Wedding Celebration'),
  weddingTagline: z.string().trim().optional().default(''),
});

export const familyInfoSchema = z.object({
  fatherName: z.string().trim().default(''),
  motherName: z.string().trim().default(''),
  guardianNames: z.string().trim().optional().default(''),
  familyIntroduction: z.string().trim().optional().default(''),
  familyAddress: z.string().trim().optional().default(''),
  contactDetails: z.string().trim().optional().default(''),
});

export const wordingSchema = z.object({
  bismillahArabic: z.string().trim().default(''),
  bismillahEnglish: z
    .string()
    .trim()
    .default('In the name of God, the Most Gracious, the Most Merciful'),
  familyInvitationParagraph: z
    .string()
    .trim()
    .default(
      'Together with their families, cordially invite you to celebrate the joyous union and wedding ceremony of',
    ),
  nikahWording: z.string().trim().default('Wedding Ceremony & Solemnization'),
  coupleIntroduction: z.string().trim().default('Together with their families'),
  closingPrayer: z
    .string()
    .trim()
    .default(
      'With the blessings of Almighty God\nAwaiting your gracious presence and heartfelt warm wishes to bless the couple',
    ),
  quranicVerse: z
    .string()
    .trim()
    .optional()
    .default(
      '“And among His signs is that He created for you companions, and placed between you affection and mercy.” — Chapter 30, Verse 21',
    ),
  brideQuote: z
    .string()
    .trim()
    .optional()
    .default(
      '“Two hearts that meet, two souls that unite,\nMay your life together be peaceful and bright.”',
    ),
});

export const programmeItemSchema = z.object({
  time: z.string().trim(),
  title: z.string().trim(),
});

export const eventDetailSchema = z.object({
  eventTitle: z.string().trim().min(1),
  displayLabel: z.string().trim().default('Reception (Walima)'),
  eventDate: z.string().trim().default('2027-01-02'),
  eventDay: z.string().trim().default('Saturday'),
  time: z.string().trim().default('9:00 PM'),
  programme: z.array(programmeItemSchema).default([]),
  hallName: z.string().trim().default('ALISHA ASHIYANA'),
  address: z.string().trim().default('24, Sir Syed Ahmed Road'),
  cityStatePin: z.string().trim().default('Kolkata-700 014'),
  googleMapsUrl: z.string().trim().default('https://maps.google.com'),
  rsvpContact: z.string().trim().optional().default('+91 9748867099'),
});

export const rsvpSettingsSchema = z.object({
  groomContactName: z.string().trim().default('Mr. Meraj Khalid'),
  groomContactPhone: z.string().trim().default('+91 9748867099'),
  groomContactWhatsapp: z.string().trim().default('+91 9748867099'),
  groomRsvpNames: z
    .string()
    .trim()
    .optional()
    .default(
      'Md Jalal, Md. Mumtaz Alam, Md. Ekram, Md. Maqsud, Mahfooz Alam, Md. Rafique, Saifullah Faizan, Khalilullah Rehan',
    ),
  groomRsvpFooter: z.string().trim().optional().default('All Relatives & Friends'),
  brideContactName: z.string().trim().default('Mr. Md. Imtiaz'),
  brideContactPhone: z.string().trim().default('+91 9748867099'),
  brideContactWhatsapp: z.string().trim().default('+91 9748867099'),
  brideRsvpNames: z
    .string()
    .trim()
    .optional()
    .default('Rizwan Sadiq, Md Safwan, Md Musaib'),
  visibility: z.enum(['public', 'hidden']).default('public'),
  greetingStyle: z.enum(['formal_family', 'formal_individual', 'cordial']).default('formal_family'),
});

export const designSettingsSchema = z.object({
  primaryColor: z.string().trim().default('#C5A059'),
  secondaryColor: z.string().trim().default('#5A6B56'),
  backgroundColor: z.string().trim().default('#FAF7F2'),
  textColor: z.string().trim().default('#2C221E'),
  accentColor: z.string().trim().default('#E8C5B0'),
  motifVariant: z
    .enum(['classic_arched', 'floral_deluxe', 'minimal_royal'])
    .default('classic_arched'),
});

export const weddingSettingsSchema = z.object({
  isDemo: z.boolean().default(false),
  couple: coupleInfoSchema,
  groomFamily: familyInfoSchema,
  brideFamily: familyInfoSchema,
  wording: wordingSchema,
  baraat: eventDetailSchema,
  walima: eventDetailSchema,
  rsvp: rsvpSettingsSchema,
  design: designSettingsSchema,
});

export type CoupleInfo = z.infer<typeof coupleInfoSchema>;
export type FamilyInfo = z.infer<typeof familyInfoSchema>;
export type WordingSettings = z.infer<typeof wordingSchema>;
export type ProgrammeItem = z.infer<typeof programmeItemSchema>;
export type EventDetailSettings = z.infer<typeof eventDetailSchema>;
export type RsvpSettings = z.infer<typeof rsvpSettingsSchema>;
export type DesignSettings = z.infer<typeof designSettingsSchema>;
export type WeddingSettings = z.infer<typeof weddingSettingsSchema>;

export interface PublicWeddingSettings {
  isDemo: boolean;
  couple: CoupleInfo;
  groomFamily: Pick<
    FamilyInfo,
    'fatherName' | 'motherName' | 'guardianNames' | 'familyIntroduction' | 'familyAddress'
  >;
  brideFamily: Pick<
    FamilyInfo,
    'fatherName' | 'motherName' | 'guardianNames' | 'familyIntroduction' | 'familyAddress'
  >;
  wording: WordingSettings;
  baraat: EventDetailSettings;
  walima: EventDetailSettings;
  rsvp: RsvpSettings;
  design: DesignSettings;
}

export interface ResolvedEventDetails {
  eventType: EventType;
  eventTitle: string;
  eventDate: string;
  eventDay: string;
  time: string;
  programme: ProgrammeItem[];
  hallName: string;
  address: string;
  cityStatePin: string;
  googleMapsUrl: string;
  rsvpContact?: string;
}

export const DEFAULT_WEDDING_SETTINGS: WeddingSettings = {
  isDemo: false,
  couple: {
    groomFullName: 'Obaidullah Zeeshan',
    groomDisplayName: 'Zeeshan',
    brideFullName: 'Hafsha Imtiaz',
    brideDisplayName: 'Hafsha',
    coupleDisplayName: 'Zeeshan & Hafsha',
    weddingTitle: 'Wedding Celebration of Zeeshan & Hafsha',
    weddingTagline: 'In the name of Allah, the Most Gracious, the Most Merciful',
  },
  groomFamily: {
    fatherName: 'Mr. Meraj Khalid',
    motherName: 'Mrs. Meraj Khalid',
    guardianNames: 'Mr. & Mrs. Meraj Khalid',
    familyIntroduction:
      'Request the pleasure of your company on the auspicious occasion of the Marriage ceremony of their beloved son',
    familyAddress:
      '130/1, Dr. Lal Mohan Bhattacharjee Road, Kolkata-700 014 (Pahari Apartment)',
    contactDetails: '+91 9748867099',
  },
  brideFamily: {
    fatherName: 'Mr. Md. Imtiaz',
    motherName: 'Mrs. Md. Imtiaz',
    guardianNames: 'Mrs. & Mr. Md. Imtiaz',
    familyIntroduction:
      'Request the pleasure of your company at the Wedding Ceremony of their beloved daughter',
    familyAddress:
      '120/1, Dr. Lal Mohan Bhattacharjee Road, Kolkata-700 014',
    contactDetails: '+91 9748867099',
  },
  wording: {
    bismillahArabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    bismillahEnglish: 'In the name of Allah, the Most Gracious, the Most Merciful',
    familyInvitationParagraph:
      'Request the pleasure of your company on the auspicious occasion of the Marriage ceremony of their beloved son',
    nikahWording: 'Nikaah-E-Masnoonah at Azizia Masjid',
    coupleIntroduction: 'Mr. & Mrs. Meraj Khalid',
    closingPrayer:
      'Insha Allah to be as per programme\nAwaiting your gracious presence and heartfelt prayers to bless the couple.',
    quranicVerse:
      '“And of His wonders is that He created for you companions, and placed between your hearts affection, warmth, and mercy.” — Surah Ar-Rum 30:21',
    brideQuote:
      '“Two hearts that meet, two souls that unite,\nMay your life together be peaceful and bright.”',
  },
  baraat: {
    eventTitle: 'Nikaah & Baraat Ceremony',
    displayLabel: 'Baraat Ceremony',
    eventDate: '2027-01-02',
    eventDay: 'Saturday',
    time: '9:00 PM',
    programme: [
      { time: 'Baad Namaz-e-Asar', title: 'Nikaah-E-Masnoonah (Azizia Masjid)' },
      { time: '9:00 PM', title: 'Departure of Baraat' },
      { time: 'Baad Namaz-e-Esha', title: 'Wedding Dinner (Alisha Ashiyana)' },
    ],
    hallName: 'ALISHA ASHIYANA',
    address: '24, Sir Syed Ahmed Road',
    cityStatePin: 'Kolkata-700 014',
    googleMapsUrl: 'https://maps.google.com/?q=Alisha+Ashiyana+24+Sir+Syed+Ahmed+Road+Kolkata+700014',
    rsvpContact: '+91 9748867099',
  },
  walima: {
    eventTitle: 'Tuaam-e-Walima',
    displayLabel: 'Tuaam-e-Walima',
    eventDate: '2027-01-04',
    eventDay: 'Monday',
    time: '9:00 PM',
    programme: [
      { time: '9:00 PM', title: 'Dinner (Tuaam-e-Walima)' },
      { time: '10:30 PM', title: 'Blessings & Warm Wishes' },
    ],
    hallName: 'GULSHAN HALL',
    address: '81/1, Tiljala Road, E M Bypass 1st Crossing, Topsia',
    cityStatePin: 'Kolkata-700 046',
    googleMapsUrl: 'https://maps.google.com/?q=Gulshan+Hall+81/1+Tiljala+Road+Topsia+Kolkata+700046',
    rsvpContact: '+91 9748867099',
  },
  rsvp: {
    groomContactName: 'Mr. & Mrs. Meraj Khalid',
    groomContactPhone: '+91 9748867099',
    groomContactWhatsapp: '+91 9748867099',
    groomRsvpNames:
      'Md Jalal, Md. Mumtaz Alam, Md. Ekram, Md. Maqsud, Mahfooz Alam, Md. Rafique, Saifullah Faizan, Khalilullah Rehan',
    groomRsvpFooter: 'All Relatives & Friends',
    brideContactName: 'Mrs. & Mr. Md Imtiaz',
    brideContactPhone: '+91 9748867099',
    brideContactWhatsapp: '+91 9748867099',
    brideRsvpNames: 'Rizwan Sadiq, Md Safwan, Md Musaib',
    visibility: 'public',
    greetingStyle: 'formal_family',
  },
  design: {
    primaryColor: '#C5A059',
    secondaryColor: '#5A6B56',
    backgroundColor: '#FAF7F2',
    textColor: '#2C221E',
    accentColor: '#E8C5B0',
    motifVariant: 'classic_arched',
  },
};

// Public-safe view for guest web (Never exposes sensitive database IDs or internal notes)
export interface InvitationPublicView {
  token: string;
  guestName: string;
  personalizedGreeting: string;
  webGreeting?: string;
  eventType: EventType;
  eventTitle: string;
  coupleNames: string;
  status: InvitationStatus;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
  eventDetails: ResolvedEventDetails;
  settings: PublicWeddingSettings;
}

// Analytics and summary statistics
export interface InvitationStats {
  totalInvitations: number;
  baraatCount: number;
  walimaCount: number;
  bothCount?: number;
  totalViews: number;
  totalDownloads: number;
  recentCreatedCount: number;
}

// Activity Log Model
export interface InvitationActivity {
  id: string;
  invitationId: string;
  activityType: ActivityType;
  userAgent?: string | null;
  ipHash?: string | null;
  createdAt: string;
}

// Device & Pairing Models
export interface DeviceView {
  id: string;
  name: string;
  status: 'active' | 'revoked';
  lastSeenAt: string | null;
  createdAt: string;
  revokedAt: string | null;
}

export interface PairingCodeView {
  code: string;
  expiresAt: string;
}

export interface PairDeviceResponse {
  deviceId: string;
  deviceToken: string;
  deviceName: string;
}

// API Response Envelopes
export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
