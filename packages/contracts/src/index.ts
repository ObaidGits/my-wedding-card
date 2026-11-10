import { z } from 'zod';

export const EVENT_TYPES = ['baraat', 'walima'] as const;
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
    .min(2, { message: 'Guest name must be at least 2 characters long' })
    .max(100, { message: 'Guest name must be 100 characters or fewer' }),
  eventType: z.enum(EVENT_TYPES, {
    errorMap: () => ({ message: 'Event type must be either "baraat" or "walima"' }),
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

// Device Pairing Schemas
export const pairDeviceSchema = z.object({
  pairingCode: z
    .string()
    .trim()
    .min(4, { message: 'Pairing code must be at least 4 characters' })
    .max(32),
  deviceName: z
    .string()
    .trim()
    .min(2, { message: 'Device name must be at least 2 characters' })
    .max(64),
});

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
});

export const programmeItemSchema = z.object({
  time: z.string().trim(),
  title: z.string().trim(),
});

export const eventDetailSchema = z.object({
  eventTitle: z.string().trim().min(1),
  displayLabel: z.string().trim().default('Reception (Walima)'),
  eventDate: z.string().trim().default('2026-12-24'),
  eventDay: z.string().trim().default('Thursday'),
  time: z.string().trim().default('8:00 PM Onwards'),
  programme: z.array(programmeItemSchema).default([]),
  hallName: z.string().trim().default('Sample Wedding Hall'),
  address: z.string().trim().default('123 Demo Garden Street'),
  cityStatePin: z.string().trim().default('Kolkata, West Bengal - 700001'),
  googleMapsUrl: z.string().trim().default('https://maps.google.com'),
  rsvpContact: z.string().trim().optional().default(''),
});

export const rsvpSettingsSchema = z.object({
  groomContactName: z.string().trim().default('Groom Family'),
  groomContactPhone: z.string().trim().default('+91 ** **** ****'),
  groomContactWhatsapp: z.string().trim().default('+91 ** **** ****'),
  brideContactName: z.string().trim().default('Bride Family'),
  brideContactPhone: z.string().trim().default('+91 ** **** ****'),
  brideContactWhatsapp: z.string().trim().default('+91 ** **** ****'),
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
  isDemo: z.boolean().default(true),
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
  isDemo: true,
  couple: {
    groomFullName: 'Zeeshan Khan',
    groomDisplayName: 'Zeeshan',
    brideFullName: 'Hafsha Khatoon',
    brideDisplayName: 'Hafsha',
    coupleDisplayName: 'Hafsha & Zeeshan',
    weddingTitle: 'Wedding Celebration of Hafsha & Zeeshan',
    weddingTagline: 'In the name of the Divine, the Most Compassionate, the Most Merciful',
  },
  groomFamily: {
    fatherName: 'Dr. Tariq Khan',
    motherName: 'Mrs. Shazia Khan',
    guardianNames: 'Khan Family & Elders',
    familyIntroduction: 'Cordially invite you with warm hearts to join our celebration',
    familyAddress: 'Kolkata, West Bengal',
    contactDetails: '+91 98300 12345',
  },
  brideFamily: {
    fatherName: 'Mr. Anwar Ahmed',
    motherName: 'Mrs. Parveen Ahmed',
    guardianNames: 'Ahmed Family & Elders',
    familyIntroduction: 'Cordially invite you with warm hearts to join our celebration',
    familyAddress: 'Kolkata, West Bengal',
    contactDetails: '+91 98300 67890',
  },
  wording: {
    bismillahArabic: '',
    bismillahEnglish: 'In the name of the Divine, the Most Compassionate, the Most Merciful',
    familyInvitationParagraph:
      'Together with their families and cherished elders, warmly invite you to celebrate the joyous union and wedding ceremony of',
    nikahWording: 'Wedding Ceremony & Solemnization',
    coupleIntroduction: 'Together with their families',
    closingPrayer:
      'With the blessings of Almighty God\nAwaiting your gracious presence and heartfelt warm wishes to bless the couple.',
    quranicVerse:
      '“And of His wonders is that He created for you companions, and placed between your hearts affection, warmth, and mercy.” — Chapter 30, Verse 21',
  },
  baraat: {
    eventTitle: 'Baraat Ceremony & Solemnization',
    displayLabel: 'Baraat Ceremony',
    eventDate: '2026-12-24',
    eventDay: 'Thursday',
    time: '8:00 PM Onwards',
    programme: [
      { time: '8:00 PM', title: 'Arrival of Guests & Welcome Refreshments' },
      { time: '9:00 PM', title: 'Grand Arrival of Baraat' },
      { time: '9:30 PM', title: 'Wedding Ceremony & Vows' },
      { time: '11:00 PM', title: 'Celebration Banquet & Warm Farewell' },
    ],
    hallName: 'The Grand Imperial Ballroom',
    address: 'Park Palace Grounds, 12 Park Avenue',
    cityStatePin: 'Kolkata, West Bengal - 700016',
    googleMapsUrl: 'https://maps.google.com/?q=Kolkata+West+Bengal',
    rsvpContact: '+91 98300 12345',
  },
  walima: {
    eventTitle: 'Wedding Reception (Walima)',
    displayLabel: 'Reception (Walima)',
    eventDate: '2026-12-26',
    eventDay: 'Saturday',
    time: '8:00 PM Onwards',
    programme: [
      { time: '8:00 PM', title: 'Reception of Honored Guests' },
      { time: '8:30 PM', title: 'Celebratory Banquet & Dinner' },
      { time: '10:00 PM', title: 'Blessings, Felicitation & Warm Wishes' },
    ],
    hallName: 'Royal Orchid Gardens',
    address: '78 Emerald Boulevard, Prince Anwar Shah Road',
    cityStatePin: 'Kolkata, West Bengal - 700045',
    googleMapsUrl: 'https://maps.google.com/?q=Kolkata+West+Bengal',
    rsvpContact: '+91 98300 67890',
  },
  rsvp: {
    groomContactName: 'Dr. Tariq Khan',
    groomContactPhone: '+91 98300 12345',
    groomContactWhatsapp: '+91 98300 12345',
    brideContactName: 'Mr. Anwar Ahmed',
    brideContactPhone: '+91 98300 67890',
    brideContactWhatsapp: '+91 98300 67890',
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
