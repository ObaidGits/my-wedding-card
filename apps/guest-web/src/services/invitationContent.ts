import { DEFAULT_WEDDING_SETTINGS, EventType, InvitationPublicView } from '@wedding/contracts';

export type CardThemeId = 'royal-ivory' | 'pearl-rose' | 'imperial-emerald' | 'midnight-sapphire';

export interface CardThemePalette {
  id: CardThemeId;
  name: string;
  swatchPrimary: string;
  swatchSecondary: string;
  frameBg: string;
  frameBorderTint: string;
  paperBase: string;
  paperInner: string;
  paperEdge: string;
  surfaceTint: string;
  gold: string;
  goldDeep: string;
  goldBright: string;
  leaf: string;
  blossom: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  badgeBaraatBg: string;
  badgeBaraatText: string;
  badgeWalimaBg: string;
  badgeWalimaText: string;
  badgeBothBg: string;
  badgeBothText: string;
  stageAccent: string;
}

export const CARD_THEMES: Record<CardThemeId, CardThemePalette> = {
  'royal-ivory': {
    id: 'royal-ivory',
    name: 'Royal Ivory & Sage',
    swatchPrimary: '#C6A15B',
    swatchSecondary: '#6F7D58',
    frameBg: '#E7E1C8',
    frameBorderTint: 'rgba(138, 105, 43, 0.24)',
    paperBase: '#FAF6EC',
    paperInner: '#FFFDF8',
    paperEdge: '#EFE7D4',
    surfaceTint: '#F7F1E3',
    gold: '#C6A15B',
    goldDeep: '#8A672A',
    goldBright: '#DFBE70',
    leaf: '#55694E',
    blossom: '#CC9A7B',
    textPrimary: '#2C221E',
    textSecondary: '#4E4139',
    textMuted: '#78685B',
    badgeBaraatBg: 'rgba(122, 28, 40, 0.08)',
    badgeBaraatText: '#7A1C28',
    badgeWalimaBg: 'rgba(25, 57, 43, 0.09)',
    badgeWalimaText: '#19392B',
    badgeBothBg: 'rgba(140, 109, 51, 0.12)',
    badgeBothText: '#6F511A',
    stageAccent: '#0D3828',
  },
  'pearl-rose': {
    id: 'pearl-rose',
    name: 'Pearl & Champagne Rose',
    swatchPrimary: '#B88E58',
    swatchSecondary: '#8E3E52',
    frameBg: '#EED3D8',
    frameBorderTint: 'rgba(142, 62, 82, 0.22)',
    paperBase: '#FDF4F5',
    paperInner: '#FFFCFC',
    paperEdge: '#F5E1E5',
    surfaceTint: '#FBECEF',
    gold: '#BC8E57',
    goldDeep: '#7C5427',
    goldBright: '#DDB478',
    leaf: '#6E5E63',
    blossom: '#C87282',
    textPrimary: '#351B22',
    textSecondary: '#5A3B43',
    textMuted: '#825F68',
    badgeBaraatBg: 'rgba(138, 34, 62, 0.10)',
    badgeBaraatText: '#7D1E37',
    badgeWalimaBg: 'rgba(92, 46, 62, 0.10)',
    badgeWalimaText: '#5A293B',
    badgeBothBg: 'rgba(142, 62, 82, 0.12)',
    badgeBothText: '#722639',
    stageAccent: '#2D121D',
  },
  'imperial-emerald': {
    id: 'imperial-emerald',
    name: 'Imperial Emerald & Gold',
    swatchPrimary: '#C6A15B',
    swatchSecondary: '#11422C',
    frameBg: '#13442E',
    frameBorderTint: 'rgba(223, 190, 112, 0.26)',
    paperBase: '#EEF5F0',
    paperInner: '#F9FCF9',
    paperEdge: '#D8E8DD',
    surfaceTint: '#E6F1EA',
    gold: '#C6A15B',
    goldDeep: '#7A5B1E',
    goldBright: '#E5C575',
    leaf: '#195439',
    blossom: '#D2A27D',
    textPrimary: '#0E241A',
    textSecondary: '#274739',
    textMuted: '#4C6B5D',
    badgeBaraatBg: 'rgba(17, 66, 44, 0.11)',
    badgeBaraatText: '#11422C',
    badgeWalimaBg: 'rgba(17, 66, 44, 0.11)',
    badgeWalimaText: '#11422C',
    badgeBothBg: 'rgba(17, 66, 44, 0.13)',
    badgeBothText: '#0D3624',
    stageAccent: '#072419',
  },
  'midnight-sapphire': {
    id: 'midnight-sapphire',
    name: 'Midnight Sapphire & Gold',
    swatchPrimary: '#C5A059',
    swatchSecondary: '#163566',
    frameBg: '#16325C',
    frameBorderTint: 'rgba(224, 190, 115, 0.26)',
    paperBase: '#EFF3FA',
    paperInner: '#FAFCFF',
    paperEdge: '#DAE3F3',
    surfaceTint: '#E7EEF9',
    gold: '#C5A059',
    goldDeep: '#78591E',
    goldBright: '#E4C276',
    leaf: '#264B82',
    blossom: '#D19F90',
    textPrimary: '#112138',
    textSecondary: '#2D4566',
    textMuted: '#536887',
    badgeBaraatBg: 'rgba(22, 53, 102, 0.10)',
    badgeBaraatText: '#163566',
    badgeWalimaBg: 'rgba(22, 53, 102, 0.10)',
    badgeWalimaText: '#163566',
    badgeBothBg: 'rgba(22, 53, 102, 0.13)',
    badgeBothText: '#112B54',
    stageAccent: '#0A1A36',
  },
};

export const CARD_THEME_LIST: CardThemePalette[] = Object.values(CARD_THEMES);

export interface ResolvedInvitationContent {
  mode: EventType;
  guestDisplay: string;
  showAndFamily: boolean;
  isHonoredGuestDefault: boolean;
  eventBadgeTitle: string;
  couple: {
    groomFullName: string;
    brideFullName: string;
    coupleDisplayName: string;
  };
  hostingHeader: string;
  hostingIntro: string;
  groomFamily: {
    fatherName: string;
    parents: string;
    address: string;
    shortAddress: string;
    phone: string;
    whatsapp: string;
    rsvpNames: string;
    rsvpFooter: string;
  };
  brideFamily: {
    fatherName: string;
    parents: string;
    address: string;
    shortAddress: string;
    phone: string;
    whatsapp: string;
    rsvpNames: string;
  };
  wording: {
    bismillahArabic: string;
    bismillahEnglish: string;
    quranicVerse: string;
    brideQuote: string;
  };
  baraat: {
    title: string;
    day: string;
    dateIso: string;
    dateFormatted: string;
    time: string;
    nikahLabel: string;
    nikahVenue: string;
    nikahTime: string;
    hallName: string;
    address: string;
    cityStatePin: string;
    googleMapsUrl: string;
    programme: Array<{ time: string; title: string }>;
  };
  walima: {
    title: string;
    day: string;
    dateIso: string;
    dateFormatted: string;
    time: string;
    hallName: string;
    address: string;
    cityStatePin: string;
    googleMapsUrl: string;
    programme: Array<{ time: string; title: string }>;
  };
  countdownTargetDate: string;
  countdownTargetTitle: string;
}

export function formatLongDate(dStr?: string): string {
  if (!dStr) return '';
  const parts = dStr.split('-');
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    const year = parts[0];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const dayNum = parseInt(parts[2], 10);
    const suffix =
      dayNum % 10 === 1 && dayNum !== 11
        ? 'st'
        : dayNum % 10 === 2 && dayNum !== 12
          ? 'nd'
          : dayNum % 10 === 3 && dayNum !== 13
            ? 'rd'
            : 'th';
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const month = monthNames[monthIdx] || 'January';
    return `${dayNum}${suffix} ${month} ${year}`;
  }
  return dStr;
}

export function resolveInvitationContent(
  invitation: InvitationPublicView,
): ResolvedInvitationContent {
  const mode: EventType = invitation.eventType || 'both';
  const settings = invitation.settings;
  const defaults = DEFAULT_WEDDING_SETTINGS;

  // Resolve guest display strictly: blank / Honored Guest -> "Honored Guest" (no "Mr." or "Dear")
  const rawName = (invitation.guestName || '').trim();
  const isDefaultHonored =
    !rawName || /^honou?red guest$/i.test(rawName) || /^dear guest$/i.test(rawName);
  const guestDisplay = isDefaultHonored ? 'Honored Guest' : rawName;
  const showAndFamily = !isDefaultHonored && !/family/i.test(guestDisplay);

  const rawGroomFullName = settings?.couple?.groomFullName || defaults.couple.groomFullName;
  const groomFullName = rawGroomFullName === 'Zeeshan' ? 'Obaidullah Zeeshan' : rawGroomFullName;
  const brideFullName = settings?.couple?.brideFullName || defaults.couple.brideFullName;
  const coupleDisplayName =
    settings?.couple?.coupleDisplayName && settings.couple.coupleDisplayName !== 'Groom & Bride'
      ? settings.couple.coupleDisplayName
      : defaults.couple.coupleDisplayName;

  const groomFather =
    settings?.groomFamily?.fatherName?.trim() ||
    defaults.groomFamily.fatherName ||
    'Mr. Meraj Khalid';
  const rawBrideFather =
    settings?.brideFamily?.fatherName?.trim() ||
    defaults.brideFamily.fatherName ||
    'Mr. Md. Imtiaz';
  const brideFather = rawBrideFather === 'Mr. Md Imtiaz' ? 'Mr. Md. Imtiaz' : rawBrideFather;

  const rawGroomParents =
    settings?.groomFamily?.guardianNames ||
    (settings?.groomFamily?.fatherName && settings?.groomFamily?.motherName
      ? `${settings.groomFamily.fatherName} & ${settings.groomFamily.motherName}`
      : '') ||
    defaults.groomFamily.guardianNames ||
    groomFather;

  const rawBrideParents =
    settings?.brideFamily?.guardianNames ||
    (settings?.brideFamily?.fatherName && settings?.brideFamily?.motherName
      ? `${settings.brideFamily.motherName} & ${settings.brideFamily.fatherName}`
      : '') ||
    defaults.brideFamily.guardianNames ||
    brideFather;

  const groomAddress = (
    settings?.groomFamily?.familyAddress ||
    defaults.groomFamily.familyAddress ||
    '130/1, Dr. Lal Mohan Bhattacharjee Road, Kolkata-700 014 (Pahari Apartment)'
  )
    .replace(/Kolkata-700\s+0(\d{2})/g, 'Kolkata-700\u00A00$1')
    .replace(/\(Pahari\s+Apartment\)/g, '(Pahari\u00A0Apartment)');

  const brideAddress = (
    settings?.brideFamily?.familyAddress ||
    defaults.brideFamily.familyAddress ||
    '120/1, Dr. Lal Mohan Bhattacharjee Road, Kolkata-700 014'
  ).replace(/Kolkata-700\s+0(\d{2})/g, 'Kolkata-700\u00A00$1');

  const isRsvpHidden = settings?.rsvp?.visibility === 'hidden';
  const groomPhone = isRsvpHidden
    ? '+91 ** **** ****'
    : settings?.rsvp?.groomContactPhone || defaults.rsvp.groomContactPhone;
  const groomWhatsapp = isRsvpHidden
    ? ''
    : settings?.rsvp?.groomContactWhatsapp || defaults.rsvp.groomContactWhatsapp;
  const bridePhone = isRsvpHidden
    ? '+91 ** **** ****'
    : settings?.rsvp?.brideContactPhone || defaults.rsvp.brideContactPhone;
  const brideWhatsapp = isRsvpHidden
    ? ''
    : settings?.rsvp?.brideContactWhatsapp || defaults.rsvp.brideContactWhatsapp;

  const groomRsvpNames =
    settings?.rsvp?.groomRsvpNames ||
    defaults.rsvp.groomRsvpNames ||
    'Md Jalal, Md. Mumtaz Alam, Md. Ekram, Md. Maqsud, Mahfooz Alam, Md. Rafique, Saifullah Faizan, Khalilullah Rehan';
  const groomRsvpFooter =
    settings?.rsvp?.groomRsvpFooter || defaults.rsvp.groomRsvpFooter || 'All Relatives & Friends';
  const brideRsvpNames =
    settings?.rsvp?.brideRsvpNames ||
    defaults.rsvp.brideRsvpNames ||
    'Rizwan Sadiq, Md Safwan, Md Musaib';

  const baraatCfg = settings?.baraat || defaults.baraat;
  const walimaCfg = settings?.walima || defaults.walima;

  let eventBadgeTitle = 'Nikaah, Baraat & Tuaam-e-Walima';
  let hostingHeader = `${brideFather} & ${groomFather}`;
  let hostingIntro =
    'Together with their families, request the pleasure of your company on the auspicious occasion of the Marriage Ceremony & Walima of';

  if (mode === 'baraat') {
    eventBadgeTitle = baraatCfg.eventTitle || 'Nikaah & Baraat Ceremony';
    hostingHeader = brideFather;
    hostingIntro =
      'Requests the pleasure of your company on the auspicious occasion of the Nikaah & Baraat Ceremony of his beloved daughter';
  } else if (mode === 'walima') {
    eventBadgeTitle = walimaCfg.displayLabel || walimaCfg.eventTitle || 'Tuaam-e-Walima Reception';
    hostingHeader = groomFather;
    hostingIntro =
      'Requests the pleasure of your company on the auspicious occasion of the Tuaam-e-Walima Reception of his beloved son';
  }

  const cleanVerse = (settings?.wording?.quranicVerse || defaults.wording.quranicVerse || '')
    .replace(/\s*—\s*(Surah Ar-Rum|Chapter)\s*30[,:\s]*(Verse\s*)?21$/i, '')
    .trim();

  const brideQuote =
    settings?.wording?.brideQuote ||
    defaults.wording.brideQuote ||
    '“Two hearts that meet, two souls that unite,\nMay your life together be peaceful and bright.”';

  return {
    mode,
    guestDisplay,
    showAndFamily,
    isHonoredGuestDefault: isDefaultHonored,
    eventBadgeTitle,
    couple: {
      groomFullName,
      brideFullName,
      coupleDisplayName,
    },
    hostingHeader,
    hostingIntro,
    groomFamily: {
      fatherName: groomFather,
      parents: rawGroomParents,
      address: groomAddress,
      shortAddress: '130/1, Dr. Lal Mohan Bhattacharjee Rd, Kol-14 (Pahari Apt)',
      phone: groomPhone,
      whatsapp: groomWhatsapp,
      rsvpNames: groomRsvpNames,
      rsvpFooter: groomRsvpFooter,
    },
    brideFamily: {
      fatherName: brideFather,
      parents: rawBrideParents,
      address: brideAddress,
      shortAddress: '120/1, Dr. Lal Mohan Bhattacharjee Rd, Kolkata-700\u00A0014',
      phone: bridePhone,
      whatsapp: brideWhatsapp,
      rsvpNames: brideRsvpNames,
    },
    wording: {
      bismillahArabic: settings?.wording?.bismillahArabic || defaults.wording.bismillahArabic,
      bismillahEnglish: settings?.wording?.bismillahEnglish || defaults.wording.bismillahEnglish,
      quranicVerse:
        cleanVerse ||
        '“And of His wonders is that He created for you companions, and placed between your hearts affection, warmth, and mercy.”',
      brideQuote,
    },
    baraat: {
      title: baraatCfg.eventTitle || 'Nikaah & Baraat Ceremony',
      day: baraatCfg.eventDay || 'Saturday',
      dateIso: baraatCfg.eventDate || '2027-01-02',
      dateFormatted: formatLongDate(baraatCfg.eventDate || '2027-01-02'),
      time: baraatCfg.time || '9:00 PM',
      nikahLabel: 'Nikaah-E-Masnoonah',
      nikahVenue: 'Azizia Masjid',
      nikahTime: 'After Namaz-e-Asr',
      hallName: baraatCfg.hallName || 'ALISHA ASHIYANA',
      address: baraatCfg.address || '24, Sir Syed Ahmed Road',
      cityStatePin: baraatCfg.cityStatePin || 'Kolkata-700 014',
      googleMapsUrl:
        baraatCfg.googleMapsUrl ||
        'https://maps.google.com/?q=Alisha+Ashiyana+24+Sir+Syed+Ahmed+Road+Kolkata+700014',
      programme:
        baraatCfg.programme && baraatCfg.programme.length > 0
          ? baraatCfg.programme
          : defaults.baraat.programme,
    },
    walima: {
      title: walimaCfg.eventTitle || 'Tuaam-e-Walima',
      day: walimaCfg.eventDay || 'Monday',
      dateIso: walimaCfg.eventDate || '2027-01-04',
      dateFormatted: formatLongDate(walimaCfg.eventDate || '2027-01-04'),
      time: walimaCfg.time || '9:00 PM',
      hallName: walimaCfg.hallName || 'GULSHAN HALL',
      address: walimaCfg.address || '81/1, Tiljala Road, E M Bypass 1st Crossing, Topsia',
      cityStatePin: walimaCfg.cityStatePin || 'Kolkata-700 046',
      googleMapsUrl:
        walimaCfg.googleMapsUrl ||
        'https://maps.google.com/?q=Gulshan+Hall+81/1+Tiljala+Road+Topsia+Kolkata+700046',
      programme:
        walimaCfg.programme && walimaCfg.programme.length > 0
          ? walimaCfg.programme
          : defaults.walima.programme,
    },
    countdownTargetDate:
      mode === 'walima' ? walimaCfg.eventDate || '2027-01-04' : baraatCfg.eventDate || '2027-01-02',
    countdownTargetTitle:
      mode === 'walima'
        ? walimaCfg.eventTitle || 'Tuaam-e-Walima'
        : mode === 'both'
          ? 'Nikaah, Baraat & Walima'
          : baraatCfg.eventTitle || 'Nikaah & Baraat',
  };
}

function parseTimeTo24Hour(timeStr: string): { hour: number; minute: number } {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (!match || !match[1] || !match[2]) return { hour: 21, minute: 0 };
  let hour = parseInt(match[1], 10);
  const minute = parseInt(match[2], 10);
  const meridiem = (match[3] || '').toLowerCase();
  if (meridiem === 'pm' && hour < 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;
  return { hour: Math.min(23, Math.max(0, hour)), minute: Math.min(59, Math.max(0, minute)) };
}

function toIcsUtcStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Generates an RFC 5545 .ics calendar payload for Baraat or Walima (IST +05:30).
 */
export function buildWeddingCalendarIcs(
  content: ResolvedInvitationContent,
  target: 'baraat' | 'walima',
): string {
  const ev = target === 'walima' ? content.walima : content.baraat;
  const { hour, minute } = parseTimeTo24Hour(ev.time);
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const start = new Date(`${ev.dateIso}T${hh}:${mm}:00+05:30`);
  const safeStart = Number.isNaN(start.getTime()) ? new Date('2027-01-02T15:30:00Z') : start;
  const end = new Date(safeStart.getTime() + 3 * 60 * 60 * 1000);
  const location = `${ev.hallName}, ${ev.address}, ${ev.cityStatePin}`;
  const summary = `${ev.title} — ${content.couple.coupleDisplayName}`;
  const description = [
    `Cordially invited: ${content.guestDisplay}`,
    `Programme: ${ev.programme.map((p) => `${p.time} ${p.title}`).join(' | ')}`,
    `Maps: ${ev.googleMapsUrl}`,
  ].join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HafshaZeeshanWedding//Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:wedding-${target}-${ev.dateIso}@wedding-invite`,
    `DTSTAMP:${toIcsUtcStamp(new Date())}`,
    `DTSTART:${toIcsUtcStamp(safeStart)}`,
    `DTEND:${toIcsUtcStamp(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadWeddingCalendar(
  content: ResolvedInvitationContent,
  target: 'baraat' | 'walima',
): void {
  const ics = buildWeddingCalendarIcs(content, target);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug = content.couple.coupleDisplayName.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
  a.download = `${target === 'walima' ? 'Walima' : 'Baraat'}-${slug || 'Wedding'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
