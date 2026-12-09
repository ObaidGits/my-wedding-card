import { db, getDatabase } from '../db/client';
import { weddingSettings, weddingSettingsHistory } from '../db/schema';
import { eq } from 'drizzle-orm';
import {
  WeddingSettings,
  weddingSettingsSchema,
  DEFAULT_WEDDING_SETTINGS,
  PublicWeddingSettings,
  ResolvedEventDetails,
  EventType,
} from '@wedding/contracts';
import { formatPersonalizedGreeting, formatWebGreeting } from '@wedding/shared';
import crypto from 'crypto';

let memoryCache: { settings: WeddingSettings; version: number; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 2000; // 2 seconds lightweight cache to avoid high DB churn on bursts

export function clearSettingsCache(): void {
  memoryCache = null;
}

export async function getCurrentSettings(): Promise<{
  settings: WeddingSettings;
  version: number;
}> {
  const now = Date.now();
  if (memoryCache && now - memoryCache.fetchedAt < CACHE_TTL_MS) {
    return { settings: memoryCache.settings, version: memoryCache.version };
  }

  const row = await db
    .select()
    .from(weddingSettings)
    .where(eq(weddingSettings.id, 'default'))
    .get();

  if (!row) {
    // Seed default if somehow missing
    const seeded = DEFAULT_WEDDING_SETTINGS;
    const nowIso = new Date().toISOString();
    const sqliteDb = getDatabase();
    sqliteDb.transaction(() => {
      db.insert(weddingSettings)
        .values({
          id: 'default',
          version: 1,
          data: JSON.stringify(seeded),
          updatedBy: 'system_auto_seed',
          createdAt: nowIso,
          updatedAt: nowIso,
        })
        .run();
    })();

    memoryCache = { settings: seeded, version: 1, fetchedAt: now };
    return { settings: seeded, version: 1 };
  }

  try {
    const parsedJson = JSON.parse(row.data);
    const validated = weddingSettingsSchema.parse(parsedJson);
    if (
      validated.brideFamily.familyIntroduction === 'Request the pleasure of your company' &&
      (validated.brideFamily.fatherName === 'Mr. Md Imtiaz' ||
        validated.brideFamily.fatherName === 'Mr. Md. Imtiaz')
    ) {
      validated.brideFamily.familyIntroduction =
        DEFAULT_WEDDING_SETTINGS.brideFamily.familyIntroduction;
      validated.brideFamily.guardianNames =
        DEFAULT_WEDDING_SETTINGS.brideFamily.guardianNames;
    }
    if (validated.brideFamily.fatherName === 'Mr. Md Imtiaz') {
      validated.brideFamily.fatherName = 'Mr. Md. Imtiaz';
    }
    if (validated.couple.groomFullName === 'Zeeshan') {
      validated.couple.groomFullName = 'Obaidullah Zeeshan';
    }
    if (validated.couple.groomDisplayName === 'Obaidullah') {
      validated.couple.groomDisplayName = 'Zeeshan';
    }
    if (validated.couple.coupleDisplayName === 'Obaidullah & Hafsha') {
      validated.couple.coupleDisplayName = 'Zeeshan & Hafsha';
    }
    if (validated.couple.weddingTitle === 'Wedding Celebration of Obaidullah & Hafsha') {
      validated.couple.weddingTitle = 'Wedding Celebration of Zeeshan & Hafsha';
    }
    memoryCache = { settings: validated, version: row.version, fetchedAt: now };
    return { settings: validated, version: row.version };
  } catch {
    // Fallback if data was corrupted
    return { settings: DEFAULT_WEDDING_SETTINGS, version: row.version };
  }
}

export async function updateSettings(
  payload: unknown,
  updatedBy: string = 'admin',
): Promise<{ settings: WeddingSettings; version: number }> {
  const parsed = weddingSettingsSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(`Validation error: ${JSON.stringify(parsed.error.format())}`);
  }

  const validSettings = parsed.data;
  const current = await getCurrentSettings();
  const nextVersion = current.version + 1;
  const now = new Date().toISOString();
  const serialized = JSON.stringify(validSettings);

  const sqliteDb = getDatabase();
  sqliteDb.transaction(() => {
    db.update(weddingSettings)
      .set({
        version: nextVersion,
        data: serialized,
        updatedBy,
        updatedAt: now,
      })
      .where(eq(weddingSettings.id, 'default'))
      .run();

    db.insert(weddingSettingsHistory)
      .values({
        id: crypto.randomUUID(),
        version: nextVersion,
        data: serialized,
        changedBy: updatedBy,
        createdAt: now,
      })
      .run();
  })();

  memoryCache = { settings: validSettings, version: nextVersion, fetchedAt: Date.now() };
  return { settings: validSettings, version: nextVersion };
}

export async function resetSettingsToDefault(
  updatedBy: string = 'admin_reset',
): Promise<{ settings: WeddingSettings; version: number }> {
  return await updateSettings(DEFAULT_WEDDING_SETTINGS, updatedBy);
}

export function toPublicSettings(settings: WeddingSettings): PublicWeddingSettings {
  const isRsvpHidden = settings.rsvp.visibility === 'hidden';
  return {
    isDemo: settings.isDemo,
    couple: settings.couple,
    groomFamily: {
      fatherName: settings.groomFamily.fatherName,
      motherName: settings.groomFamily.motherName,
      guardianNames: settings.groomFamily.guardianNames,
      familyIntroduction: settings.groomFamily.familyIntroduction,
      familyAddress: settings.groomFamily.familyAddress,
    },
    brideFamily: {
      fatherName: settings.brideFamily.fatherName,
      motherName: settings.brideFamily.motherName,
      guardianNames: settings.brideFamily.guardianNames,
      familyIntroduction: settings.brideFamily.familyIntroduction,
      familyAddress: settings.brideFamily.familyAddress,
    },
    wording: settings.wording,
    baraat: settings.baraat,
    walima: settings.walima,
    rsvp: isRsvpHidden
      ? {
          ...settings.rsvp,
          groomContactPhone: '+91 ** **** ****',
          groomContactWhatsapp: '+91 ** **** ****',
          brideContactPhone: '+91 ** **** ****',
          brideContactWhatsapp: '+91 ** **** ****',
        }
      : settings.rsvp,
    design: settings.design,
  };
}

export function resolveEventDetails(
  eventType: EventType,
  settings: WeddingSettings,
  guestName: string,
): {
  eventTitle: string;
  coupleNames: string;
  personalizedGreeting: string;
  webGreeting: string;
  eventDetails: ResolvedEventDetails;
} {
  const isWalima = eventType === 'walima';
  const isBoth = eventType === 'both';
  const eventConfig = isWalima ? settings.walima : settings.baraat;

  const eventTitle = isBoth
    ? 'Nikaah, Baraat & Tuaam-e-Walima'
    : isWalima
      ? eventConfig.displayLabel || eventConfig.eventTitle || 'Tuaam-e-Walima'
      : eventConfig.eventTitle || 'Nikaah & Baraat Ceremony';

  const coupleNames =
    settings.couple.coupleDisplayName ||
    `${settings.couple.brideDisplayName} & ${settings.couple.groomDisplayName}`;

  const cleanGuest = guestName.trim();
  const isDefaultHonored = !cleanGuest || /^honou?red guest$/i.test(cleanGuest);

  const personalizedGreeting = isDefaultHonored
    ? 'Honored Guest'
    : formatPersonalizedGreeting(cleanGuest, settings.rsvp.greetingStyle);
  const webGreeting = isDefaultHonored ? 'Honored Guest' : formatWebGreeting(cleanGuest);

  const isRsvpHidden = settings.rsvp.visibility === 'hidden';
  const eventDetails: ResolvedEventDetails = {
    eventType,
    eventTitle,
    eventDate: eventConfig.eventDate,
    eventDay: eventConfig.eventDay,
    time: eventConfig.time,
    programme: eventConfig.programme,
    hallName: eventConfig.hallName,
    address: eventConfig.address,
    cityStatePin: eventConfig.cityStatePin,
    googleMapsUrl: eventConfig.googleMapsUrl,
    rsvpContact: isRsvpHidden ? '+91 ** **** ****' : eventConfig.rsvpContact,
  };

  return {
    eventTitle,
    coupleNames,
    personalizedGreeting,
    webGreeting,
    eventDetails,
  };
}
