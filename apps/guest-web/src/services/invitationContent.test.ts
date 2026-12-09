import { describe, it, expect } from 'vitest';
import { DEFAULT_WEDDING_SETTINGS, InvitationPublicView } from '@wedding/contracts';
import { resolveInvitationContent, CARD_THEMES } from './invitationContent';
import { createMultiPagePdfFromJpegs } from './cardCanvas';

function makeInv(overrides: Partial<InvitationPublicView> = {}): InvitationPublicView {
  return {
    token: 'TEST1234',
    guestName: 'Honored Guest',
    personalizedGreeting: 'Honored Guest',
    webGreeting: 'Honored Guest',
    eventType: 'both',
    eventTitle: 'Nikaah, Baraat & Tuaam-e-Walima',
    coupleNames: 'Zeeshan & Hafsha',
    status: 'created',
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString(),
    eventDetails: {
      eventType: 'both',
      eventTitle: 'Nikaah, Baraat & Tuaam-e-Walima',
      eventDate: DEFAULT_WEDDING_SETTINGS.baraat.eventDate,
      eventDay: DEFAULT_WEDDING_SETTINGS.baraat.eventDay,
      time: DEFAULT_WEDDING_SETTINGS.baraat.time,
      programme: DEFAULT_WEDDING_SETTINGS.baraat.programme,
      hallName: DEFAULT_WEDDING_SETTINGS.baraat.hallName,
      address: DEFAULT_WEDDING_SETTINGS.baraat.address,
      cityStatePin: DEFAULT_WEDDING_SETTINGS.baraat.cityStatePin,
      googleMapsUrl: DEFAULT_WEDDING_SETTINGS.baraat.googleMapsUrl,
      rsvpContact: DEFAULT_WEDDING_SETTINGS.baraat.rsvpContact,
    },
    settings: {
      isDemo: false,
      couple: DEFAULT_WEDDING_SETTINGS.couple,
      groomFamily: DEFAULT_WEDDING_SETTINGS.groomFamily,
      brideFamily: DEFAULT_WEDDING_SETTINGS.brideFamily,
      wording: DEFAULT_WEDDING_SETTINGS.wording,
      baraat: DEFAULT_WEDDING_SETTINGS.baraat,
      walima: DEFAULT_WEDDING_SETTINGS.walima,
      rsvp: DEFAULT_WEDDING_SETTINGS.rsvp,
      design: DEFAULT_WEDDING_SETTINGS.design,
    },
    ...overrides,
  };
}

describe('Invitation Content Resolver & Multi-Page PDF Builder', () => {
  it('displays Honored Guest without & Family when guestName is empty or Honored Guest', () => {
    const c1 = resolveInvitationContent(makeInv({ guestName: '' }));
    expect(c1.guestDisplay).toBe('Honored Guest');
    expect(c1.showAndFamily).toBe(false);

    const c2 = resolveInvitationContent(makeInv({ guestName: 'Honored Guest' }));
    expect(c2.guestDisplay).toBe('Honored Guest');
    expect(c2.showAndFamily).toBe(false);
  });

  it('displays custom guest name and appends & Family when Family is not already present', () => {
    const c1 = resolveInvitationContent(makeInv({ guestName: 'Meraj Khalid' }));
    expect(c1.guestDisplay).toBe('Meraj Khalid');
    expect(c1.showAndFamily).toBe(true);

    const c2 = resolveInvitationContent(makeInv({ guestName: 'Uncle Tariq & Family' }));
    expect(c2.guestDisplay).toBe('Uncle Tariq & Family');
    expect(c2.showAndFamily).toBe(false);
  });

  it('resolves distinct Baraat, Walima, and Both father hosts & RSVP data', () => {
    const baraat = resolveInvitationContent(makeInv({ eventType: 'baraat' }));
    expect(baraat.hostingHeader).toBe('Mr. Md. Imtiaz');
    expect(baraat.hostingHeader).not.toContain('Meraj Khalid');
    expect(baraat.brideFamily.rsvpNames).toContain('Rizwan Sadiq');
    expect(baraat.brideFamily.rsvpNames).toContain('Md Safwan');
    expect(baraat.brideFamily.rsvpNames).toContain('Md Musaib');

    const walima = resolveInvitationContent(makeInv({ eventType: 'walima' }));
    expect(walima.hostingHeader).toBe('Mr. Meraj Khalid');
    expect(walima.hostingHeader).not.toContain('Imtiaz');
    expect(walima.groomFamily.rsvpNames).toContain('Md Jalal');
    expect(walima.walima.hallName).toBe('GULSHAN HALL');

    const both = resolveInvitationContent(makeInv({ eventType: 'both' }));
    expect(both.hostingHeader).toContain('Mr. Md. Imtiaz');
    expect(both.hostingHeader).toContain('Mr. Meraj Khalid');
    expect(both.baraat.hallName).toBe('ALISHA ASHIYANA');
    expect(both.walima.hallName).toBe('GULSHAN HALL');
    expect(both.couple.groomFullName).toBe('Obaidullah Zeeshan');
    expect(both.couple.brideFullName).toBe('Hafsha Imtiaz');
    expect(both.couple.coupleDisplayName).toBe('Zeeshan & Hafsha');
  });

  it('provides 4 distinct customizable theme palettes with distinct frame backgrounds', () => {
    expect(Object.keys(CARD_THEMES)).toEqual([
      'royal-ivory',
      'pearl-rose',
      'imperial-emerald',
      'midnight-sapphire',
    ]);
    const frameBgs = new Set(Object.values(CARD_THEMES).map((t) => t.frameBg));
    expect(frameBgs.size).toBe(4);
  });

  it('constructs a valid 3-page PDF-1.4 binary with Catalog, Pages /Count 3, and xref', async () => {
    const dummyJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
    const pdfBlob = createMultiPagePdfFromJpegs([
      { jpegBytes: dummyJpeg, width: 1240, height: 1754 },
      { jpegBytes: dummyJpeg, width: 1240, height: 1754 },
      { jpegBytes: dummyJpeg, width: 1240, height: 1754 },
    ]);
    const text = new TextDecoder('latin1').decode(await pdfBlob.arrayBuffer());
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('/Count 3');
    expect(text).toContain('/Kids [3 0 R 6 0 R 9 0 R]');
    expect(text).toContain('%%EOF');
  });
});
