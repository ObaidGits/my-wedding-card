import { InvitationPublicView } from '@wedding/contracts';

/**
 * Constructs a valid PDF-1.4 binary blob containing the JPEG image stream.
 * Pure native zero-cost implementation with zero third-party dependencies.
 */
function createPdfFromJpegBytes(
  jpegBytes: Uint8Array,
  imageWidth: number,
  imageHeight: number,
): Blob {
  // Standard A4-proportional dimensions in PDF points (72 points/inch)
  const pageWidth = 595.28;
  const pageHeight = Number(((pageWidth * imageHeight) / imageWidth).toFixed(2));

  // Stream drawing image full page
  const contentStream = `q\n${pageWidth.toFixed(2)} 0 0 ${pageHeight.toFixed(2)} 0 0 cm\n/Im1 Do\nQ\n`;
  const contentBytes = new TextEncoder().encode(contentStream);

  const objOffsets: number[] = [];
  let currentOffset = 0;

  function makeHeader(): Uint8Array {
    const header = '%PDF-1.4\n%\xFF\xFF\xFF\xFF\n';
    const b = new TextEncoder().encode(header);
    currentOffset = b.length;
    return b;
  }

  function makeObj(objNum: number, content: Uint8Array | string): Uint8Array {
    objOffsets[objNum] = currentOffset;
    const prefix = `${objNum} 0 obj\n`;
    const suffix = '\nendobj\n';
    const prefixBytes = new TextEncoder().encode(prefix);
    const suffixBytes = new TextEncoder().encode(suffix);
    const bodyBytes = typeof content === 'string' ? new TextEncoder().encode(content) : content;

    const total = new Uint8Array(prefixBytes.length + bodyBytes.length + suffixBytes.length);
    total.set(prefixBytes, 0);
    total.set(bodyBytes, prefixBytes.length);
    total.set(suffixBytes, prefixBytes.length + bodyBytes.length);
    currentOffset += total.length;
    return total;
  }

  const parts: Uint8Array[] = [];
  parts.push(makeHeader());

  // 1: Catalog
  parts.push(makeObj(1, '<< /Type /Catalog /Pages 2 0 R >>'));

  // 2: Pages
  parts.push(makeObj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));

  // 3: Page
  const pageObj =
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] ` +
    `/Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>`;
  parts.push(makeObj(3, pageObj));

  // 4: Image XObject with JPEG stream
  const imgHeader =
    `<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} ` +
    `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`;
  const imgTrailer = '\nendstream';
  const imgHeaderBytes = new TextEncoder().encode(imgHeader);
  const imgTrailerBytes = new TextEncoder().encode(imgTrailer);

  objOffsets[4] = currentOffset;
  const p4 = new TextEncoder().encode('4 0 obj\n');
  const e4 = new TextEncoder().encode('\nendobj\n');
  const obj4Total = new Uint8Array(
    p4.length + imgHeaderBytes.length + jpegBytes.length + imgTrailerBytes.length + e4.length,
  );
  let pos = 0;
  obj4Total.set(p4, pos);
  pos += p4.length;
  obj4Total.set(imgHeaderBytes, pos);
  pos += imgHeaderBytes.length;
  obj4Total.set(jpegBytes, pos);
  pos += jpegBytes.length;
  obj4Total.set(imgTrailerBytes, pos);
  pos += imgTrailerBytes.length;
  obj4Total.set(e4, pos);
  currentOffset += obj4Total.length;
  parts.push(obj4Total);

  // 5: Contents
  const contentsObj = `<< /Length ${contentBytes.length} >>\nstream\n${contentStream}endstream`;
  parts.push(makeObj(5, contentsObj));

  // Xref
  const startXref = currentOffset;
  let xref = `xref\n0 6\n0000000000 65535 f \n`;
  for (let i = 1; i <= 5; i++) {
    const off = (objOffsets[i] || 0).toString().padStart(10, '0');
    xref += `${off} 00000 n \n`;
  }
  xref += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;
  parts.push(new TextEncoder().encode(xref));

  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

/**
 * High-resolution canvas renderer recreating the physical wedding card.
 */
export async function renderWeddingCardCanvas(
  invitation: InvitationPublicView,
  scale: number = 2,
): Promise<HTMLCanvasElement> {
  // Await fonts ready so that canvas text renders with custom font metrics rather than fallback
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const width = 600 * scale;
  const height = 850 * scale;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const s = (val: number) => val * scale;

  // 1. Warm Ivory Parchment Background
  const bgGrad = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    s(50),
    width / 2,
    height / 2,
    s(450),
  );
  bgGrad.addColorStop(0, '#FFFDF9');
  bgGrad.addColorStop(0.7, '#FAF5EC');
  bgGrad.addColorStop(1, '#EFE6D7');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Botanical Outer Border (Sage & Olive vines + Peach blossoms)
  ctx.save();
  ctx.strokeStyle = '#5A6B56';
  ctx.lineWidth = s(1.5);
  ctx.strokeRect(s(16), s(16), width - s(32), height - s(32));

  // Outer antique gold hairline
  ctx.strokeStyle = '#C5A059';
  ctx.lineWidth = s(0.8);
  ctx.strokeRect(s(20), s(20), width - s(40), height - s(40));

  // Botanical corner floral accents
  const drawCornerPetals = (x: number, y: number, rot: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    // Draw 3 leaves
    ctx.fillStyle = '#5A6B56';
    for (const a of [-0.3, 0, 0.3]) {
      ctx.beginPath();
      ctx.ellipse(s(14) * Math.cos(a), s(14) * Math.sin(a), s(8), s(4), a, 0, Math.PI * 2);
      ctx.fill();
    }
    // Draw golden blossom center
    ctx.fillStyle = '#E8C5B0';
    ctx.beginPath();
    ctx.arc(0, 0, s(6), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C5A059';
    ctx.beginPath();
    ctx.arc(0, 0, s(3), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawCornerPetals(s(32), s(32), 0.78);
  drawCornerPetals(width - s(32), s(32), 2.35);
  drawCornerPetals(s(32), height - s(32), -0.78);
  drawCornerPetals(width - s(32), height - s(32), -2.35);
  ctx.restore();

  // 3. Central Arched Panel
  const panelX = s(36);
  const panelY = s(36);
  const panelW = width - s(72);
  const panelH = height - s(72);
  const archRadius = panelW / 2;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(panelX, panelY + panelH);
  ctx.lineTo(panelX, panelY + archRadius);
  ctx.arc(panelX + archRadius, panelY + archRadius, archRadius, Math.PI, 0, false);
  ctx.lineTo(panelX + panelW, panelY + panelH);
  ctx.closePath();

  // Fill inner panel with luminous soft ivory
  ctx.fillStyle = '#FFFDFB';
  ctx.shadowColor = 'rgba(90, 70, 30, 0.08)';
  ctx.shadowBlur = s(16);
  ctx.shadowOffsetY = s(4);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Inner Double Gold Border
  ctx.strokeStyle = '#C5A059';
  ctx.lineWidth = s(2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(197, 160, 89, 0.4)';
  ctx.lineWidth = s(0.8);
  ctx.beginPath();
  ctx.arc(panelX + archRadius, panelY + archRadius + s(8), archRadius - s(8), Math.PI, 0, false);
  ctx.lineTo(panelX + panelW - s(8), panelY + panelH - s(8));
  ctx.lineTo(panelX + s(8), panelY + panelH - s(8));
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // 4. Ribbon Bow at Arch Apex
  const bowX = width / 2;
  const bowY = panelY + s(14);
  ctx.save();
  ctx.fillStyle = '#C5A059';
  ctx.strokeStyle = '#8C6D33';
  ctx.lineWidth = s(0.8);
  // Left loop
  ctx.beginPath();
  ctx.ellipse(bowX - s(12), bowY, s(10), s(5), -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Right loop
  ctx.beginPath();
  ctx.ellipse(bowX + s(12), bowY, s(10), s(5), 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Center knot
  ctx.beginPath();
  ctx.arc(bowX, bowY, s(4.5), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Tails
  ctx.beginPath();
  ctx.moveTo(bowX - s(3), bowY + s(3));
  ctx.lineTo(bowX - s(12), bowY + s(18));
  ctx.lineTo(bowX - s(6), bowY + s(16));
  ctx.lineTo(bowX - s(1), bowY + s(4));
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bowX + s(3), bowY + s(3));
  ctx.lineTo(bowX + s(12), bowY + s(18));
  ctx.lineTo(bowX + s(6), bowY + s(16));
  ctx.lineTo(bowX + s(1), bowY + s(4));
  ctx.fill();
  ctx.restore();

  // Typography Settings
  const primaryColor = invitation.settings?.design?.primaryColor || '#C5A059';
  const textColor = invitation.settings?.design?.textColor || '#2C221E';
  const isBaraat = invitation.eventType === 'baraat';
  const eventDetails = invitation.eventDetails;

  // 5. Opening Invocation (English Only, Dignified & Secular-leaning)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `italic 500 ${s(13)}px 'Noto Serif', 'Cormorant Garamond', Georgia, serif`;
  ctx.fillStyle = primaryColor;
  ctx.fillText(
    invitation.settings?.wording?.bismillahEnglish ||
      'In the name of the Divine, the Most Compassionate, the Most Merciful',
    width / 2,
    panelY + s(86),
  );
  ctx.restore();

  // 6. Ornamental Divider Line
  ctx.save();
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = s(0.8);
  ctx.beginPath();
  ctx.moveTo(width / 2 - s(80), panelY + s(108));
  ctx.lineTo(width / 2 + s(80), panelY + s(108));
  ctx.stroke();
  ctx.fillStyle = primaryColor;
  ctx.beginPath();
  ctx.arc(width / 2, panelY + s(108), s(2.5), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Event Badge
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = isBaraat ? '#591B26' : '#1C3B2B';
  ctx.font = `600 ${s(11)}px 'Noto Sans', 'Montserrat', sans-serif`;
  ctx.letterSpacing = `${s(2)}px`;
  const badgeTitle = (invitation.eventTitle || 'Wedding Celebration').toUpperCase();
  ctx.fillText(badgeTitle, width / 2, panelY + s(130));
  ctx.restore();

  // 8. Parents & Family Request
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = textColor;

  const rawFather = isBaraat
    ? invitation.settings?.groomFamily?.fatherName
    : invitation.settings?.brideFamily?.fatherName;
  const rawMother = isBaraat
    ? invitation.settings?.groomFamily?.motherName
    : invitation.settings?.brideFamily?.motherName;

  const isDemo = !rawFather || rawFather.includes('Father Name') || rawFather === 'Parents';
  const father = isDemo ? (isBaraat ? 'Dr. Tariq Khan' : 'Mr. Anwar Ahmed') : rawFather;
  const mother = isDemo ? (isBaraat ? 'Mrs. Shazia Khan' : 'Mrs. Parveen Ahmed') : rawMother || '';

  const parentLine = mother ? `${father} & ${mother}` : father;
  ctx.font = `600 ${s(14)}px 'Noto Serif', 'Cormorant Garamond', Georgia, serif`;
  ctx.fillText(parentLine, width / 2, panelY + s(156));

  ctx.font = `italic 400 ${s(11)}px 'Noto Serif', Georgia, serif`;
  ctx.fillStyle = '#554A42';
  ctx.fillText(
    invitation.settings?.wording?.familyInvitationParagraph ||
      'Together with their families and cherished elders, warmly invite you to celebrate the joyous union and wedding ceremony of',
    width / 2,
    panelY + s(174),
  );
  ctx.restore();

  // 9. Personalized Guest Greeting (Honored Guest - Auto-scaling to fit)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A6B5D';
  ctx.font = `italic 500 ${s(12)}px 'Noto Serif', Georgia, serif`;
  ctx.fillText('Cordially Inviting', width / 2, panelY + s(220));

  ctx.fillStyle = '#1A1816';
  const greetingText = invitation.personalizedGreeting || `Mr. ${invitation.guestName} & Family`;
  const maxGreetingWidth = panelW - s(40);
  let greetingFontSize = s(24);
  ctx.font = `bold ${greetingFontSize}px 'Noto Serif', 'Cormorant Garamond', Georgia, serif`;
  while (ctx.measureText(greetingText).width > maxGreetingWidth && greetingFontSize > s(13)) {
    greetingFontSize -= s(1);
    ctx.font = `bold ${greetingFontSize}px 'Noto Serif', 'Cormorant Garamond', Georgia, serif`;
  }

  const isMultiline = ctx.measureText(greetingText).width > maxGreetingWidth;
  if (isMultiline) {
    const words = greetingText.split(' ');
    const mid = Math.ceil(words.length / 2);
    const line1 = words.slice(0, mid).join(' ');
    const line2 = words.slice(mid).join(' ');
    ctx.fillText(line1, width / 2, panelY + s(238));
    ctx.fillText(line2, width / 2, panelY + s(254));
  } else {
    ctx.fillText(greetingText, width / 2, panelY + s(248));
  }

  // Small gold decorative underscore
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = s(1);
  ctx.beginPath();
  const underlineY = isMultiline ? panelY + s(264) : panelY + s(258);
  ctx.moveTo(width / 2 - s(50), underlineY);
  ctx.lineTo(width / 2 + s(50), underlineY);
  ctx.stroke();
  ctx.restore();

  // 10. Couple Names (Grande Script / Serif Typography with Auto-scaling)
  ctx.save();
  ctx.textAlign = 'center';
  const rawGroom = invitation.settings?.couple?.groomDisplayName;
  const rawBride = invitation.settings?.couple?.brideDisplayName;
  const groomName = rawGroom && rawGroom !== 'Groom' ? rawGroom : 'Zeeshan';
  const brideName = rawBride && rawBride !== 'Bride' ? rawBride : 'Hafsha';

  const maxCoupleWidth = panelW - s(40);
  let coupleFontSize = s(34);
  ctx.font = `italic bold ${coupleFontSize}px 'Noto Serif', 'Playfair Display', Georgia, serif`;
  while (
    (ctx.measureText(brideName).width > maxCoupleWidth ||
      ctx.measureText(groomName).width > maxCoupleWidth) &&
    coupleFontSize > s(20)
  ) {
    coupleFontSize -= s(1);
    ctx.font = `italic bold ${coupleFontSize}px 'Noto Serif', 'Playfair Display', Georgia, serif`;
  }

  ctx.fillStyle = primaryColor;
  ctx.fillText(brideName, width / 2, panelY + s(308));

  ctx.fillStyle = '#8C6D33';
  ctx.font = `italic 400 ${s(16)}px 'Noto Serif', Georgia, serif`;
  ctx.fillText('weds', width / 2, panelY + s(332));

  ctx.fillStyle = primaryColor;
  ctx.font = `italic bold ${coupleFontSize}px 'Noto Serif', 'Playfair Display', Georgia, serif`;
  ctx.fillText(groomName, width / 2, panelY + s(372));
  ctx.restore();

  // Quranic Verse
  if (invitation.settings?.wording?.quranicVerse) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `italic 400 ${s(10)}px 'Noto Serif', Georgia, serif`;
    ctx.fillStyle = '#6E6259';
    ctx.fillText(invitation.settings.wording.quranicVerse, width / 2, panelY + s(404));
    ctx.restore();
  }

  // 11. Date, Timings & Programme Box
  const dateBoxY = panelY + s(424);
  ctx.save();
  ctx.fillStyle = '#FAF7F0';
  ctx.strokeStyle = '#EAE0D0';
  ctx.lineWidth = s(1);
  ctx.strokeRect(width / 2 - s(230), dateBoxY, s(460), s(86));
  ctx.fillRect(width / 2 - s(230), dateBoxY, s(460), s(86));

  ctx.textAlign = 'center';
  ctx.fillStyle = primaryColor;
  ctx.font = `600 ${s(12)}px 'Noto Sans', 'Montserrat', sans-serif`;
  const dayDate = `${eventDetails.eventDay.toUpperCase()} • ${eventDetails.eventDate}`;
  ctx.fillText(dayDate, width / 2, dateBoxY + s(26));

  ctx.fillStyle = textColor;
  ctx.font = `500 ${s(13)}px 'Noto Serif', Georgia, serif`;
  ctx.fillText(`Arrival & Reception: ${eventDetails.time}`, width / 2, dateBoxY + s(48));

  // Programme summary
  if (eventDetails.programme && eventDetails.programme.length > 0) {
    const progStr = eventDetails.programme.map((p) => `${p.time} ${p.title}`).join('  •  ');
    ctx.font = `italic ${s(9.5)}px 'Noto Serif', Georgia, serif`;
    ctx.fillStyle = '#6B5E54';
    if (ctx.measureText(progStr).width > s(440)) {
      const shortProg = eventDetails.programme
        .slice(0, 3)
        .map((p) => `${p.time} ${p.title}`)
        .join('  •  ');
      ctx.fillText(shortProg, width / 2, dateBoxY + s(70));
    } else {
      ctx.fillText(progStr, width / 2, dateBoxY + s(70));
    }
  }
  ctx.restore();

  // 12. Venue & Complete Address
  const venueY = panelY + s(532);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = primaryColor;
  ctx.font = `600 ${s(11)}px 'Noto Sans', 'Montserrat', sans-serif`;
  ctx.fillText('— VENUE —', width / 2, venueY);

  ctx.fillStyle = textColor;
  let hallFontSize = s(16);
  ctx.font = `bold ${hallFontSize}px 'Noto Serif', Georgia, serif`;
  while (ctx.measureText(eventDetails.hallName).width > maxGreetingWidth && hallFontSize > s(11)) {
    hallFontSize -= s(1);
    ctx.font = `bold ${hallFontSize}px 'Noto Serif', Georgia, serif`;
  }
  ctx.fillText(eventDetails.hallName, width / 2, venueY + s(24));

  let addrFontSize = s(11);
  ctx.font = `400 ${addrFontSize}px 'Noto Sans', 'Montserrat', sans-serif`;
  while (ctx.measureText(eventDetails.address).width > maxGreetingWidth && addrFontSize > s(8.5)) {
    addrFontSize -= s(0.5);
    ctx.font = `400 ${addrFontSize}px 'Noto Sans', 'Montserrat', sans-serif`;
  }
  ctx.fillStyle = '#554A42';
  ctx.fillText(eventDetails.address, width / 2, venueY + s(44));
  ctx.fillText(eventDetails.cityStatePin, width / 2, venueY + s(60));
  ctx.restore();

  // 13. RSVP Information (Respects Visibility Setting)
  const rsvpY = panelY + s(628);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A6B5D';
  ctx.font = `italic 600 ${s(11)}px 'Noto Serif', Georgia, serif`;
  ctx.fillText('R.S.V.P.', width / 2, rsvpY);

  const rsvp = invitation.settings?.rsvp;
  ctx.font = `400 ${s(10)}px 'Noto Sans', 'Montserrat', sans-serif`;
  ctx.fillStyle = '#554A42';
  if (rsvp?.visibility === 'hidden') {
    ctx.fillText('With prayers & warm blessings of family', width / 2, rsvpY + s(18));
  } else {
    const contactText =
      eventDetails.rsvpContact && eventDetails.rsvpContact !== '+91 ** **** ****'
        ? eventDetails.rsvpContact
        : !isBaraat && rsvp?.brideContactName
          ? `${rsvp.brideContactName}: ${rsvp.brideContactPhone || '+91 ** **** ****'}`
          : `${rsvp?.groomContactName || 'Family'}: ${rsvp?.groomContactPhone || '+91 ** **** ****'}`;
    ctx.fillText(contactText, width / 2, rsvpY + s(18));
  }
  ctx.restore();

  // 14. Closing Blessing & Prayers
  const closingY = panelY + s(684);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = primaryColor;
  ctx.font = `italic bold ${s(15)}px 'Noto Serif', Georgia, serif`;
  ctx.fillText('Warm Blessings & Wishes', width / 2, closingY);

  ctx.font = `italic 400 ${s(10)}px 'Noto Serif', Georgia, serif`;
  ctx.fillStyle = '#7A6B5D';
  ctx.fillText(
    'Awaiting your gracious presence to celebrate our new beginning',
    width / 2,
    closingY + s(18),
  );
  ctx.restore();

  return canvas;
}

/**
 * Downloads high-resolution PDF keepsake card.
 */
export async function downloadCardAsPdf(invitation: InvitationPublicView): Promise<void> {
  const canvas = await renderWeddingCardCanvas(invitation, 2);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Canvas blob generation failed'));
          return;
        }

        try {
          const buffer = await blob.arrayBuffer();
          const jpegBytes = new Uint8Array(buffer);
          const pdfBlob = createPdfFromJpegBytes(jpegBytes, canvas.width, canvas.height);

          const url = URL.createObjectURL(pdfBlob);
          const a = document.createElement('a');
          const cleanName = invitation.guestName.replace(/[^a-zA-Z0-9]/g, '_');
          a.href = url;
          a.download = `Wedding_Invitation_${invitation.eventType.toUpperCase()}_${cleanName}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          // Keep object URL alive long enough for asynchronous mobile download handlers to complete
          setTimeout(() => URL.revokeObjectURL(url), 15000);
          resolve();
        } catch (err) {
          reject(err);
        }
      },
      'image/jpeg',
      0.95,
    );
  });
}

/**
 * Downloads high-resolution JPG keepsake card.
 */
export async function downloadCardAsJpg(invitation: InvitationPublicView): Promise<void> {
  const canvas = await renderWeddingCardCanvas(invitation, 2);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas blob generation failed'));
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const cleanName = invitation.guestName.replace(/[^a-zA-Z0-9]/g, '_');
        a.href = url;
        a.download = `Wedding_Card_${invitation.eventType.toUpperCase()}_${cleanName}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        // Keep object URL alive for mobile download completion
        setTimeout(() => URL.revokeObjectURL(url), 15000);
        resolve();
      },
      'image/jpeg',
      0.96,
    );
  });
}
