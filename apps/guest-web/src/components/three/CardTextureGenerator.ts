import { InvitationPublicView } from '@wedding/contracts';

/**
 * High-DPI Luxury Canvas Texture Generator for Three.js Wedding Cards
 * Generates 1024 x 1536 crisp, high-contrast textures for all 5 card suite inserts and the royal back cover.
 * Engineered for maximum legibility, authoritative typography scale, and royal Islamic elegance.
 */

// Luxury Paper Base with organic deckled cotton parchment feel
function drawLuxuryPaperBase(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Rich warm ivory parchment base
  ctx.fillStyle = '#FCF9F3';
  ctx.fillRect(0, 0, width, height);

  // Subtle radial vignette to simulate 600 GSM heavy rag stock
  const radial = ctx.createRadialGradient(
    width / 2,
    height / 2,
    180,
    width / 2,
    height / 2,
    Math.max(width, height) / 1.15,
  );
  radial.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
  radial.addColorStop(0.7, 'rgba(247, 239, 226, 0.4)');
  radial.addColorStop(1, 'rgba(230, 218, 196, 0.55)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Micro-speckled paper grain fibers
  ctx.fillStyle = 'rgba(160, 130, 85, 0.04)';
  for (let i = 0; i < 480; i++) {
    const rx = (i * 97) % width;
    const ry = (i * 139) % height;
    ctx.fillRect(rx, ry, 2, 1);
  }
}

// Helper to draw gold foil gradient text with warm specular drop shadow & razor-sharp definition
function drawGoldFoilText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  size: number,
) {
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = 'center';

  // Subtle warm shadow behind gold text for pop & depth
  ctx.shadowColor = 'rgba(40, 22, 1, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 2;

  const grad = ctx.createLinearGradient(x - 260, y - size, x + 260, y + size);
  grad.addColorStop(0, '#4E2C01');
  grad.addColorStop(0.2, '#7C5010');
  grad.addColorStop(0.4, '#C6932B');
  grad.addColorStop(0.6, '#DFB448');
  grad.addColorStop(0.8, '#7C5010');
  grad.addColorStop(1, '#422401');
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);

  // Razor-sharp fine contour outline so gold letters never bleed or fade
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#381E01';
  ctx.lineWidth = Math.max(1.2, size * 0.016);
  ctx.strokeText(text, x, y);
}

// Helper to draw decorative borders with ornate corners & golden hairline
function drawCardBorder(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Outer solid gold hairline
  ctx.strokeStyle = '#997328';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Secondary ornate inner border
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // Inset dashed gold stitching
  ctx.strokeStyle = 'rgba(153, 115, 40, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(60, 60, width - 120, height - 120);
  ctx.setLineDash([]);

  // Corner fleurons & ornaments
  const corners: [number, number][] = [
    [36, 36],
    [width - 36, 36],
    [36, height - 36],
    [width - 36, height - 36],
  ];
  ctx.fillStyle = '#8C6721';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  });
}

/**
 * 1. Card I: Invitation Front Face
 */
export function generateInvitationCanvas(invitation: InvitationPublicView): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  // 1. Luxury Cotton Rag Paper Base
  drawLuxuryPaperBase(ctx, 1024, 1536);

  // 2. Decorative Arch Frame & Border
  drawCardBorder(ctx, 1024, 1536);

  // 3. Divine Bismillah Calligraphy & Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5A3804';
  ctx.font = "700 26px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ IN THE NAME OF ALLAH, THE MOST COMPASSIONATE ✦', 512, 140);

  ctx.fillStyle = '#2B1A02';
  ctx.font = "italic 600 24px 'Playfair Display', serif";
  ctx.letterSpacing = '1px';
  ctx.fillText('The Most Gracious, the Most Merciful', 512, 180);

  // 4. Event Category Badge
  const eventTitle =
    invitation.eventType === 'walima'
      ? 'WALIMA BANQUET CELEBRATION'
      : 'BARAAT CEREMONY & SOLEMNIZATION';
  ctx.fillStyle = '#F5ECE0';
  ctx.strokeStyle = '#704C10';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(162, 225, 700, 60, [30]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#781A12';
  ctx.font = "700 25px 'Cinzel', serif";
  ctx.letterSpacing = '2.5px';
  ctx.fillText(eventTitle, 512, 263);

  // 5. Host Invitation
  const father = invitation.settings?.groomFamily?.fatherName;
  const mother = invitation.settings?.groomFamily?.motherName;
  const hosts =
    father && mother
      ? `${father.toUpperCase()} & ${mother.toUpperCase()}`
      : 'DR. TARIQ KHAN & MRS. SHAZIA KHAN';
  ctx.fillStyle = '#050D08';
  ctx.font = "700 38px 'Cinzel', serif";
  ctx.letterSpacing = '1.2px';
  ctx.fillText(hosts, 512, 355);

  ctx.fillStyle = '#1A202C';
  ctx.font = "italic 600 26px 'Playfair Display', serif";
  ctx.fillText('Together with their families and cherished elders, warmly invite you', 512, 405);
  ctx.fillText('to celebrate the joyous union and wedding ceremony of', 512, 442);

  // 6. Addressed Guest Plaque
  const guestName = invitation.webGreeting || invitation.guestName || 'Honored Guest';
  ctx.fillStyle = '#F8F1E4';
  ctx.strokeStyle = 'rgba(112, 76, 16, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(80, 485, 864, 180, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ EXCLUSIVELY PRESENTED TO ✦', 512, 535);

  ctx.fillStyle = '#050D08';
  ctx.font = "700 58px 'Playfair Display', serif";
  ctx.fillText(guestName, 512, 610);

  // 7. Couple Names (Gold Foil)
  drawGoldFoilText(ctx, 'Hafsha', 512, 765, "'Playfair Display', serif", 112);

  ctx.fillStyle = '#5A3804';
  ctx.font = "italic 600 40px 'Playfair Display', serif";
  ctx.fillText('— weds —', 512, 840);

  drawGoldFoilText(ctx, 'Zeeshan', 512, 955, "'Playfair Display', serif", 112);

  // 8. Quranic Blessing
  ctx.fillStyle = '#1A202C';
  ctx.font = "italic 600 27px 'Playfair Display', serif";
  ctx.fillText('“And of His wonders is that He created for you companions,', 512, 1060);
  ctx.fillText('and placed between your hearts affection, warmth, and mercy.”', 512, 1102);

  ctx.font = "700 21px 'Cinzel', serif";
  ctx.fillStyle = '#5A3804';
  ctx.letterSpacing = '2px';
  ctx.fillText('— CHAPTER 30, VERSE 21 —', 512, 1150);

  // 9. Date & Venue Plaque Footer
  ctx.fillStyle = '#F8F1E4';
  ctx.strokeStyle = '#704C10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(80, 1220, 864, 210, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 28px 'Cinzel', serif";
  ctx.letterSpacing = '2.5px';
  ctx.fillText('FRIDAY, 20TH NOVEMBER 2026 • 7:00 PM', 512, 1285);

  ctx.fillStyle = '#050D08';
  ctx.font = "700 36px 'Playfair Display', serif";
  ctx.fillText('The Grand Imperial Palace', 512, 1345);

  ctx.fillStyle = '#1A202C';
  ctx.font = "600 25px 'Playfair Display', serif";
  ctx.fillText('Royal Palm Ballroom & Gardens • Banjara Hills, Hyderabad', 512, 1395);

  return canvas;
}

/**
 * 2. Card II: Schedule of Celebrations
 */
export function generateScheduleCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5A3804';
  ctx.font = "700 26px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ WEDDING CELEBRATIONS ITINERARY ✦', 512, 140);

  drawGoldFoilText(ctx, 'Schedule of Events', 512, 225, "'Playfair Display', serif", 66);

  ctx.fillStyle = '#1A202C';
  ctx.font = "italic 600 25px 'Playfair Display', serif";
  ctx.fillText('Please join us at each auspicious milestone of the evening', 512, 280);

  // Schedule Milestones
  const events = [
    {
      time: '7:00 PM',
      title: 'Welcoming of the Baraat & Guests',
      desc: 'Reception with traditional rosewater & royal refreshments',
    },
    {
      time: '8:15 PM',
      title: 'Solemnization of Nikah',
      desc: 'Sacred marital vows & exchange of prayers and blessings',
    },
    {
      time: '9:00 PM',
      title: 'Royal Wedding Banquet & Dastarkhwan',
      desc: 'Traditional Hyderabadi culinary feast & celebratory dinner',
    },
    {
      time: '11:00 PM',
      title: 'Rukhsati & Heartfelt Farewell',
      desc: 'Farewell prayers as the bride embarks on her new journey',
    },
  ];

  events.forEach((ev, idx) => {
    const y = 350 + idx * 265;

    // Event container
    ctx.fillStyle = '#F8F1E4';
    ctx.strokeStyle = 'rgba(112, 76, 16, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(80, y, 864, 225, [18]);
    ctx.fill();
    ctx.stroke();

    // Time badge
    ctx.fillStyle = '#5A3804';
    ctx.font = "700 26px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText(`✦ ${ev.time} ✦`, 512, y + 55);

    // Title
    ctx.fillStyle = '#050D08';
    ctx.font = "700 36px 'Playfair Display', serif";
    ctx.fillText(ev.title, 512, y + 115);

    // Description
    ctx.fillStyle = '#1A202C';
    ctx.font = "italic 600 24px 'Playfair Display', serif";
    ctx.fillText(ev.desc, 512, y + 170);
  });

  return canvas;
}

/**
 * 3. Card III: Venue & Hospitality
 */
export function generateVenueCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5A3804';
  ctx.font = "700 26px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ VENUE & HOSPITALITY ✦', 512, 140);

  drawGoldFoilText(ctx, 'Location & Guidelines', 512, 225, "'Playfair Display', serif", 66);

  // Venue Card
  ctx.fillStyle = '#F8F1E4';
  ctx.strokeStyle = '#704C10';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(80, 310, 864, 490, [22]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ CELEBRATION VENUE ✦', 512, 380);

  ctx.fillStyle = '#050D08';
  ctx.font = "700 48px 'Playfair Display', serif";
  ctx.fillText('The Grand Imperial Palace', 512, 455);

  ctx.fillStyle = '#1A202C';
  ctx.font = "600 30px 'Playfair Display', serif";
  ctx.fillText('Royal Palm Ballroom & Gardens', 512, 520);
  ctx.fillText('Banjara Hills, Road No. 12', 512, 570);
  ctx.fillText('Hyderabad, Telangana 500034', 512, 620);

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '1.5px';
  ctx.fillText('★ VALET PARKING & ASSISTANCE PROVIDED FOR GUESTS ★', 512, 720);

  // Dress Code & Etiquette Card
  ctx.fillStyle = '#F8F1E4';
  ctx.strokeStyle = 'rgba(112, 76, 16, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(80, 850, 864, 520, [22]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ DRESS CODE & PALETTE ✦', 512, 925);

  ctx.fillStyle = '#050D08';
  ctx.font = "700 42px 'Playfair Display', serif";
  ctx.fillText('Formal Traditional / Festive Grandeur', 512, 1000);

  ctx.fillStyle = '#1A202C';
  ctx.font = "italic 600 28px 'Playfair Display', serif";
  ctx.fillText('Emerald Green, Royal Ivory, Deep Maroon & Gold accents', 512, 1075);
  ctx.fillText('are warmly welcomed to celebrate the royal aesthetic.', 512, 1125);

  ctx.fillStyle = '#781A12';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ NO BOX GIFTS PLEASE • ONLY YOUR GRACIOUS PRAYERS ✦', 512, 1260);

  return canvas;
}

/**
 * 4. Card IV: Family Blessings
 */
export function generateBlessingsCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5A3804';
  ctx.font = "700 26px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ FAMILY & CHERISHED BLESSINGS ✦', 512, 140);

  drawGoldFoilText(ctx, 'Prayers & Gratitude', 512, 225, "'Playfair Display', serif", 66);

  // Elder Blessings Card
  ctx.fillStyle = '#F8F1E4';
  ctx.strokeStyle = 'rgba(112, 76, 16, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(80, 310, 864, 510, [22]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ WITH THE BLESSINGS OF OUR CHERISHED ELDERS ✦', 512, 380);

  ctx.fillStyle = '#050D08';
  ctx.font = "700 38px 'Cinzel', serif";
  ctx.fillText('LATE JANAB MOHAMMED SHARIF', 512, 460);
  ctx.fillText('& BEGUM RASHIDA SULTANA', 512, 515);

  ctx.fillStyle = '#1A202C';
  ctx.font = "italic 600 28px 'Playfair Display', serif";
  ctx.fillText('Whose boundless affection, eternal prayers, and enduring values', 512, 610);
  ctx.fillText('continue to light our path on this blessed occasion.', 512, 655);

  // Cordial Invitation
  ctx.fillStyle = '#F8F1E4';
  ctx.strokeStyle = 'rgba(112, 76, 16, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(80, 860, 864, 520, [22]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ WITH COMPLIMENTS FROM RELATIVES & FRIENDS ✦', 512, 935);

  ctx.fillStyle = '#050D08';
  ctx.font = "700 42px 'Playfair Display', serif";
  ctx.fillText('Khan & Farooqui Families', 512, 1015);

  ctx.fillStyle = '#1A202C';
  ctx.font = "italic 600 28px 'Playfair Display', serif";
  ctx.fillText('“May the Almighty shower your hearts with everlasting peace,', 512, 1105);
  ctx.fillText('mutual respect, and joyful blessings throughout your lives.”', 512, 1150);

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('— AAMEEN —', 512, 1260);

  return canvas;
}

/**
 * 5. Card V: Keepsake
 */
export function generateKeepsakeCanvas(invitation: InvitationPublicView): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5A3804';
  ctx.font = "700 26px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ PERSONALIZED KEEPSAKE INVITATION ✦', 512, 140);

  drawGoldFoilText(ctx, 'Official Wedding Farmaan', 512, 225, "'Playfair Display', serif", 66);

  // Keepsake Emblem Plaque
  ctx.fillStyle = '#F8F1E4';
  ctx.strokeStyle = '#704C10';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(80, 310, 864, 1100, [24]);
  ctx.fill();
  ctx.stroke();

  // Monogram circle
  ctx.strokeStyle = '#704C10';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(512, 470, 85, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#5A3804';
  ctx.font = "600 84px 'Great Vibes', cursive";
  ctx.fillText('H ❦ Z', 512, 495);

  ctx.fillStyle = '#5A3804';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('EXCLUSIVELY ISSUED TO', 512, 630);

  const guestName = invitation.webGreeting || invitation.guestName || 'Honored Guest';
  ctx.fillStyle = '#050D08';
  ctx.font = "700 58px 'Playfair Display', serif";
  ctx.fillText(guestName, 512, 715);

  drawGoldFoilText(ctx, 'Hafsha & Zeeshan', 512, 850, "'Playfair Display', serif", 78);

  ctx.fillStyle = '#1A202C';
  ctx.font = "600 30px 'Playfair Display', serif";
  ctx.fillText('Wedding Celebration • 20th November 2026', 512, 930);
  ctx.fillText('The Grand Imperial Palace • Hyderabad', 512, 980);

  ctx.fillStyle = '#5A3804';
  ctx.font = "italic 600 25px 'Playfair Display', serif";
  ctx.fillText(
    'This document serves as your verified personal digital pass & keepsake.',
    512,
    1120,
  );

  return canvas;
}

/**
 * 6. Luxury Back Cover Face (Royal Emerald Velvet & Burnished Gold Accents)
 */
export function generateBackCoverCanvas(coupleNames: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  // 1. Radiant Royal Emerald Velvet Gradient Base
  const grad = ctx.createRadialGradient(512, 768, 60, 512, 768, 880);
  grad.addColorStop(0, '#154A33'); // Luminous Royal Emerald Green
  grad.addColorStop(0.5, '#0E3624'); // Deep Imperial Emerald
  grad.addColorStop(1, '#072015'); // Rich Forest Velvet Edge
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1536);

  // 2. Warm Golden Ambient Bloom in Center
  const goldBloom = ctx.createRadialGradient(512, 768, 0, 512, 768, 480);
  goldBloom.addColorStop(0, 'rgba(198, 161, 91, 0.24)');
  goldBloom.addColorStop(0.5, 'rgba(198, 161, 91, 0.08)');
  goldBloom.addColorStop(1, 'rgba(198, 161, 91, 0)');
  ctx.fillStyle = goldBloom;
  ctx.fillRect(0, 0, 1024, 1536);

  // 3. Ornate Dual 24K Gold Foil Borders
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 1024 - 72, 1536 - 72);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 1024 - 96, 1536 - 96);

  // Inset dashed gold stitching
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(60, 60, 1024 - 120, 1536 - 120);
  ctx.setLineDash([]);

  // Corner Fleurons
  const corners: [number, number][] = [
    [36, 36],
    [1024 - 36, 36],
    [36, 1536 - 36],
    [1024 - 36, 1536 - 36],
  ];
  ctx.fillStyle = '#FDEAA8';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Top Header & Couple Names
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5DEB3';
  ctx.font = "700 28px 'Cinzel', serif";
  ctx.letterSpacing = '4px';
  ctx.fillText('✦ WEDDING CELEBRATION ✦', 512, 260);

  drawGoldFoilText(ctx, coupleNames, 512, 350, "'Playfair Display', serif", 66);

  // 5. Central Moorish Medallion with Monogram Crest
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(512, 768, 230, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(253, 234, 168, 0.7)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(512, 768, 212, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(512, 768, 194, 0, Math.PI * 2);
  ctx.stroke();

  // Imperial 8-Point Star Coronet
  ctx.fillStyle = '#FFE082';
  ctx.font = '48px serif';
  ctx.fillText('★', 512, 620);

  // Great Vibes Monogram H ❦ Z
  drawGoldFoilText(ctx, 'H ❦ Z', 512, 830, "'Great Vibes', cursive", 195);

  // 6. Blessings Subtitle at Bottom
  ctx.fillStyle = '#F5DEB3';
  ctx.font = "700 25px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ UNITED IN FAITH & GRATITUDE ✦', 512, 1210);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = "italic 600 28px 'Playfair Display', serif";
  ctx.fillText('With Cherished Prayers & Fond Blessings', 512, 1270);

  return canvas;
}
