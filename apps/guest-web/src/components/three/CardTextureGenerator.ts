import { InvitationPublicView } from '@wedding/contracts';

/**
 * High-DPI Luxury Canvas Texture Generator for Three.js Wedding Cards
 * Generates 1024 x 1536 crisp, radiant textures that match the 2D HTML/CSS invitation card 1:1.
 * Features:
 * - Radiant warm ivory cotton parchment (#FAF7F2 / #FFFDF9) with zero grey dimming
 * - Exact botanical heirloom corners (olive/sage leaves, peach floral buds, gold filigree)
 * - Authentic multi-layered Islamic pointed arch window with double gold hairline & dome apex finial
 * - Authoritative typography, exact wording, and radiant 24k gold foil highlights
 */

// 1. Radiant Luxury Paper Base (Identical to 2D card: #FAF7F2 / #FFFDF9)
function drawLuxuryPaperBase(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Pure glowing warm ivory parchment
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, width, height);

  // Subtle luminous inner radial bloom (pure white center to warm ivory perimeter)
  const radial = ctx.createRadialGradient(
    width / 2,
    height / 2,
    180,
    width / 2,
    height / 2,
    Math.max(width, height) / 1.1,
  );
  radial.addColorStop(0, '#FFFFFF');
  radial.addColorStop(0.7, '#FFFDF8');
  radial.addColorStop(1, '#FAF5EC');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);
}

// 2. Botanical Heirloom Corner Clusters (Olive leaves, peach floral buds, gold filigree)
function drawBotanicalCorner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scaleX: number,
  scaleY: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);

  // A. Antique Gold Filigree Flourishes
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(36, 36, 26, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(10, 68);
  ctx.bezierCurveTo(12, 32, 32, 12, 68, 10);
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // B. Botanical Olive & Sage Leaves (#6A7D63)
  const leaves = [
    { x: 28, y: 16, rot: -0.42, rx: 18, ry: 8 },
    { x: 48, y: 22, rot: -0.18, rx: 20, ry: 9 },
    { x: 16, y: 28, rot: 0.42, rx: 18, ry: 8 },
    { x: 22, y: 48, rot: 0.18, rx: 20, ry: 9 },
    { x: 42, y: 42, rot: 0.78, rx: 17, ry: 8 },
    { x: 62, y: 14, rot: -0.05, rx: 16, ry: 7 },
    { x: 14, y: 62, rot: 0.05, rx: 16, ry: 7 },
  ];

  leaves.forEach((l) => {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, l.rx, l.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6A7D63';
    ctx.fill();
    ctx.strokeStyle = '#4A5B44';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  });

  // C. Delicate Vintage Blossom Peach Buds (#C79B79)
  const blossoms = [
    { x: 18, y: 18, r: 6.5 },
    { x: 54, y: 34, r: 5.5 },
    { x: 34, y: 54, r: 5.5 },
    { x: 70, y: 26, r: 4.5 },
    { x: 26, y: 70, r: 4.5 },
  ];

  blossoms.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = '#C79B79';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF5E8';
    ctx.fill();
  });

  ctx.restore();
}

// 3. Draw All 4 Botanical Corners
function drawAllBotanicalCorners(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Top-Left
  drawBotanicalCorner(ctx, 32, 32, 1.45, 1.45);
  // Top-Right
  drawBotanicalCorner(ctx, width - 32, 32, -1.45, 1.45);
  // Bottom-Left
  drawBotanicalCorner(ctx, 32, height - 32, 1.45, -1.45);
  // Bottom-Right
  drawBotanicalCorner(ctx, width - 32, height - 32, -1.45, -1.45);
}

// 4. Architectural Islamic Pointed Arch Frame (Matches 2D LayeredArchFrame)
function drawLayeredArchFrame(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Outer perimeter gold border
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(24, 24, width - 48, height - 48, [24]);
  ctx.stroke();

  // Inset hairline
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(32, 32, width - 64, height - 64, [18]);
  ctx.stroke();

  // Draw 4 botanical floral corners in the perimeter
  drawAllBotanicalCorners(ctx, width, height);

  // Inner Islamic Arch Window Panel
  const archX = 54;
  const archY = 54;
  const archW = width - 108;
  const archH = height - 108;

  // Solid gold outer arch line with Moorish rounded dome top
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(archX, archY, archW, archH, [210, 210, 20, 20]);
  ctx.stroke();

  // Inset hairline arch
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(archX + 9, archY + 9, archW - 18, archH - 18, [202, 202, 14, 14]);
  ctx.stroke();

  // Inset delicate dashed gold track
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.45)';
  ctx.lineWidth = 1.0;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.roundRect(archX + 16, archY + 16, archW - 32, archH - 32, [196, 196, 10, 10]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Arch Apex Islamic Finial Accent at center top
  const apexX = width / 2;
  const apexY = archY + 22;

  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(apexX - 32, apexY + 12);
  ctx.quadraticCurveTo(apexX, apexY + 3, apexX + 32, apexY + 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(apexX, apexY + 3, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#C6A15B';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(apexX, apexY + 3, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
}

// 5. Ornate Arabesque Divider (Horizontal filigree line with diamond floret)
function drawOrnateArabesqueDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
) {
  const halfW = width / 2;
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 1.4;

  // Left wing
  ctx.beginPath();
  ctx.moveTo(cx - halfW, cy);
  ctx.lineTo(cx - 22, cy);
  ctx.stroke();

  // Right wing
  ctx.beginPath();
  ctx.moveTo(cx + 22, cy);
  ctx.lineTo(cx + halfW, cy);
  ctx.stroke();

  // Center diamond motif
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#C6A15B';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();

  // Secondary side dots
  ctx.beginPath();
  ctx.arc(cx - 14, cy, 2, 0, Math.PI * 2);
  ctx.arc(cx + 14, cy, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#C6A15B';
  ctx.fill();
}

// 6. Gold Foil Living Text Gradient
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

  ctx.shadowColor = 'rgba(60, 35, 2, 0.35)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 2;

  const grad = ctx.createLinearGradient(x - 260, y - size, x + 260, y + size);
  grad.addColorStop(0, '#5A3602');
  grad.addColorStop(0.2, '#8C5D12');
  grad.addColorStop(0.45, '#C6932B');
  grad.addColorStop(0.55, '#E2BC58');
  grad.addColorStop(0.8, '#8C5D12');
  grad.addColorStop(1, '#4E2B01');
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = '#4A2A02';
  ctx.lineWidth = Math.max(1.2, size * 0.016);
  ctx.strokeText(text, x, y);
}

/**
 * =========================================================================
 * 1. Card I: The Wedding Invitation Announcement (Exact 2D Match)
 * =========================================================================
 */
export function generateInvitationCanvas(invitation: InvitationPublicView): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  // 1. Radiant Ivory Paper Base & Architectural Arch
  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawLayeredArchFrame(ctx, 1024, 1536);

  ctx.textAlign = 'center';

  // 2. Invocation Header (Two lines to fit Moorish Arch Crown naturally)
  ctx.fillStyle = '#8C6D33';
  ctx.font = "italic 700 24px 'Playfair Display', serif";
  ctx.letterSpacing = '1.2px';
  ctx.fillText('✦ IN THE NAME OF THE DIVINE, THE MOST ✦', 512, 142);
  ctx.fillText('COMPASSIONATE', 512, 172);

  ctx.fillStyle = '#7A6B5D';
  ctx.font = "italic 600 21px 'Playfair Display', serif";
  ctx.letterSpacing = '0.5px';
  ctx.fillText('The Most Gracious, the Most Merciful', 512, 206);

  // 3. Ornate Arabesque Divider
  drawOrnateArabesqueDivider(ctx, 512, 236, 260);

  // 4. Event Category Badge Pill
  const isBaraat = invitation.eventType !== 'walima';
  const eventTitle = isBaraat ? 'BARAAT CEREMONY & SOLEMNIZATION' : 'WALIMA BANQUET CELEBRATION';

  ctx.fillStyle = isBaraat ? 'rgba(122, 28, 40, 0.08)' : 'rgba(25, 57, 43, 0.08)';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(242, 252, 540, 56, [28]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isBaraat ? '#7A1C28' : '#19392B';
  ctx.font = "700 23px 'Cinzel', serif";
  ctx.letterSpacing = '2.2px';
  ctx.fillText(eventTitle, 512, 288);

  // 5. Parents Line & Invitation Paragraph
  const father = invitation.settings?.groomFamily?.fatherName;
  const mother = invitation.settings?.groomFamily?.motherName;
  const familyLine =
    father && mother
      ? `${father.toUpperCase()} & ${mother.toUpperCase()}`
      : 'DR. TARIQ KHAN & MRS. SHAZIA KHAN';

  ctx.fillStyle = '#2C221E';
  ctx.font = "700 34px 'Cinzel', serif";
  ctx.letterSpacing = '1px';
  ctx.fillText(familyLine, 512, 375);

  ctx.fillStyle = '#554A42';
  ctx.font = "italic 600 24px 'Playfair Display', serif";
  ctx.letterSpacing = '0.5px';
  ctx.fillText(
    'Together with their families and cherished elders, cordially invite you',
    512,
    425,
  );
  ctx.fillText('to celebrate the joyous union and wedding ceremony of', 512, 460);

  // 6. Inset Editorial Addressed Guest Plaque
  const guestName = invitation.webGreeting || invitation.guestName || 'Dear Honored Guest';
  ctx.fillStyle = 'rgba(198, 161, 91, 0.05)';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.roundRect(100, 505, 824, 185, [18]);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ EXCLUSIVELY PRESENTED TO ✦', 512, 552);

  ctx.fillStyle = '#1A1816';
  ctx.font = "700 52px 'Playfair Display', serif";
  ctx.fillText(guestName, 512, 618);

  // & Family subscript with golden lines
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(410, 658);
  ctx.lineTo(470, 658);
  ctx.moveTo(554, 658);
  ctx.lineTo(614, 658);
  ctx.stroke();

  ctx.fillStyle = '#8C6D33';
  ctx.font = "italic 600 25px 'Playfair Display', serif";
  ctx.fillText('& Family', 512, 665);

  // 7. Centerpiece Couple Names with 24K Living Gold Foil
  const brideName =
    invitation.settings?.couple?.brideDisplayName &&
    invitation.settings.couple.brideDisplayName !== 'Bride'
      ? invitation.settings.couple.brideDisplayName
      : 'Hafsha';
  const groomName =
    invitation.settings?.couple?.groomDisplayName &&
    invitation.settings.couple.groomDisplayName !== 'Groom'
      ? invitation.settings.couple.groomDisplayName
      : 'Zeeshan';

  drawGoldFoilText(ctx, brideName, 512, 795, "'Playfair Display', serif", 108);

  // "weds" with flanking hairlines
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(375, 870);
  ctx.lineTo(465, 870);
  ctx.moveTo(559, 870);
  ctx.lineTo(649, 870);
  ctx.stroke();

  ctx.fillStyle = '#8C6D33';
  ctx.font = "italic 600 36px 'Playfair Display', serif";
  ctx.fillText('weds', 512, 882);

  drawGoldFoilText(ctx, groomName, 512, 995, "'Playfair Display', serif", 108);

  // 8. Sacred Quranic Verse
  ctx.fillStyle = '#554A42';
  ctx.font = "italic 600 24px 'Playfair Display', serif";
  ctx.fillText('“And among His signs is that He created for you companions', 512, 1095);
  ctx.fillText(
    'from among yourselves, that you may find peace in them, and He placed',
    512,
    1132,
  );
  ctx.fillText('between you love and mercy.”', 512, 1169);

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('— CHAPTER 30, VERSE 21 — HOLY QUR\'AN 30:21 —', 512, 1222);

  // 9. Golden Navigation Action Button at Bottom
  const btnGrad = ctx.createLinearGradient(282, 1280, 742, 1348);
  btnGrad.addColorStop(0, '#C6A15B');
  btnGrad.addColorStop(0.5, '#997324');
  btnGrad.addColorStop(1, '#8C6721');
  ctx.fillStyle = btnGrad;
  ctx.beginPath();
  ctx.roundRect(282, 1285, 460, 64, [32]);
  ctx.fill();

  ctx.strokeStyle = '#FDEAA8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF9';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '1.8px';
  ctx.fillText('VIEW CELEBRATION ITINERARY →', 512, 1326);

  return canvas;
}

/**
 * =========================================================================
 * 2. Card II: Schedule of Celebrations (Itinerary & Chronological Order)
 * =========================================================================
 */
export function generateScheduleCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawLayeredArchFrame(ctx, 1024, 1536);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ CELEBRATION ITINERARY & PROGRAMME ✦', 512, 155);

  drawGoldFoilText(ctx, 'Schedule of Events', 512, 235, "'Playfair Display', serif", 66);

  // Date announcement banner
  ctx.fillStyle = '#7A6B5D';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('FRIDAY', 512, 305);

  drawGoldFoilText(ctx, '20', 512, 405, "'Cinzel', serif", 96);

  ctx.fillStyle = '#2C221E';
  ctx.font = "700 26px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('NOVEMBER 2026', 512, 455);

  ctx.fillStyle = '#554A42';
  ctx.font = "italic 600 23px 'Playfair Display', serif";
  ctx.fillText('Arrival & Reception of Guests: 7:00 PM', 512, 495);

  drawOrnateArabesqueDivider(ctx, 512, 535, 260);

  // Chronological Milestones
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
      desc: 'Farewell prayers as the couple embarks on their new journey',
    },
  ];

  events.forEach((ev, idx) => {
    const y = 575 + idx * 190;

    ctx.fillStyle = '#FAF7F2';
    ctx.strokeStyle = 'rgba(198, 161, 91, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(110, y, 804, 165, [16]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8C6D33';
    ctx.font = "700 22px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText(`✦ ${ev.time} ✦`, 512, y + 42);

    ctx.fillStyle = '#2C221E';
    ctx.font = "700 30px 'Playfair Display', serif";
    ctx.fillText(ev.title, 512, y + 90);

    ctx.fillStyle = '#554A42';
    ctx.font = "italic 600 21px 'Playfair Display', serif";
    ctx.fillText(ev.desc, 512, y + 130);
  });

  return canvas;
}

/**
 * =========================================================================
 * 3. Card III: Venue & Hospitality Guidelines
 * =========================================================================
 */
export function generateVenueCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawLayeredArchFrame(ctx, 1024, 1536);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ CELEBRATION VENUE & HOSPITALITY ✦', 512, 155);

  drawGoldFoilText(ctx, 'Venue & Location', 512, 235, "'Playfair Display', serif", 66);

  // Main Venue Details Box
  ctx.fillStyle = '#FAF7F2';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(110, 290, 804, 430, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '2.5px';
  ctx.fillText('✦ THE IMPERIAL PALACE ✦', 512, 355);

  drawGoldFoilText(ctx, 'The Grand Imperial Palace', 512, 440, "'Playfair Display', serif", 56);

  ctx.fillStyle = '#2C221E';
  ctx.font = "700 26px 'Playfair Display', serif";
  ctx.fillText('Royal Palm Ballroom & Gardens', 512, 510);

  ctx.fillStyle = '#554A42';
  ctx.font = "italic 600 23px 'Playfair Display', serif";
  ctx.fillText('Road No. 12, Banjara Hills, Hyderabad, Telangana 500034', 512, 565);

  // Button to open Google Maps
  const mapBtn = ctx.createLinearGradient(330, 615, 694, 675);
  mapBtn.addColorStop(0, '#C6A15B');
  mapBtn.addColorStop(1, '#8C6721');
  ctx.fillStyle = mapBtn;
  ctx.beginPath();
  ctx.roundRect(330, 615, 364, 58, [29]);
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '1.5px';
  ctx.fillText('OPEN IN GOOGLE MAPS ↗', 512, 652);

  drawOrnateArabesqueDivider(ctx, 512, 770, 260);

  // Hospitality Guidelines & Assistance
  const guidelines = [
    {
      title: 'Valet & Parking Assistance',
      desc: 'Complimentary chauffeured valet parking is reserved for all guests at the palace entrance.',
    },
    {
      title: 'Dastarkhwan Banquet Arrangement',
      desc: 'Separate family dining and banquet sections are thoughtfully arranged for your comfort.',
    },
    {
      title: 'RSVP & Guest Assistance',
      desc: 'Khan Family Hospitality Desk: +91 98765 43210 • We look forward to receiving you warmly.',
    },
  ];

  guidelines.forEach((g, idx) => {
    const y = 820 + idx * 210;

    ctx.fillStyle = '#FAF7F2';
    ctx.strokeStyle = 'rgba(198, 161, 91, 0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(110, y, 804, 185, [16]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8C6D33';
    ctx.font = "700 23px 'Cinzel', serif";
    ctx.letterSpacing = '1.5px';
    ctx.fillText(`✦ ${g.title} ✦`, 512, y + 55);

    ctx.fillStyle = '#554A42';
    ctx.font = "italic 600 21px 'Playfair Display', serif";
    ctx.fillText(g.desc, 512, y + 115);
  });

  return canvas;
}

/**
 * =========================================================================
 * 4. Card IV: Family Blessings & Sacred Prayers
 * =========================================================================
 */
export function generateBlessingsCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawLayeredArchFrame(ctx, 1024, 1536);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ SACRED PRAYERS & BLESSINGS ✦', 512, 155);

  drawGoldFoilText(ctx, 'Family Du’as & Prayers', 512, 235, "'Playfair Display', serif", 66);

  // Sacred Prophetic Nikah Du'a Box
  ctx.fillStyle = '#FAF7F2';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(110, 290, 804, 410, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '2.5px';
  ctx.fillText('✦ PROPHETIC MARITAL PRAYER ✦', 512, 355);

  ctx.fillStyle = '#2C221E';
  ctx.font = "italic 700 30px 'Playfair Display', serif";
  ctx.fillText(
    '“Barakallahu laka wa baraka ‘alaika wa jama‘a bainakuma fee khair.”',
    512,
    435,
  );

  ctx.fillStyle = '#554A42';
  ctx.font = "italic 600 23px 'Playfair Display', serif";
  ctx.fillText(
    '“May Allah bless you and shower His blessings upon you,',
    512,
    515,
  );
  ctx.fillText(
    'and bring you together in goodness, affection, and serenity.”',
    512,
    555,
  );

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('— JAMI‘ AT-TIRMIDHI 1091 —', 512, 630);

  drawOrnateArabesqueDivider(ctx, 512, 750, 260);

  // Cherished Elders Blessings
  ctx.fillStyle = '#FAF7F2';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(110, 800, 804, 630, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 23px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ WITH CHERISHED ELDERS & FAMILIES ✦', 512, 865);

  ctx.fillStyle = '#2C221E';
  ctx.font = "700 32px 'Cinzel', serif";
  ctx.fillText('THE KHAN & AHMED FAMILIES', 512, 940);

  ctx.fillStyle = '#554A42';
  ctx.font = "italic 600 23px 'Playfair Display', serif";
  ctx.fillText(
    'We solicit the honor of your presence and heartfelt prayers as Hafsha & Zeeshan',
    512,
    1020,
  );
  ctx.fillText(
    'begin this blessed journey of togetherness under Allah’s gracious mercy.',
    512,
    1060,
  );

  ctx.fillText(
    'No gifts requested — your gracious presence and sincere prayers',
    512,
    1150,
  );
  ctx.fillText('are our greatest and most treasured blessings.', 512, 1190);

  ctx.fillStyle = '#8C6D33';
  ctx.font = "italic 600 25px 'Playfair Display', serif";
  ctx.fillText('— Dr. Tariq Khan & Mrs. Shazia Khan & Family', 512, 1290);

  return canvas;
}

/**
 * =========================================================================
 * 5. Card V: Digital Keepsake Pass & Download Card
 * =========================================================================
 */
export function generateKeepsakeCanvas(invitation: InvitationPublicView): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  drawLuxuryPaperBase(ctx, 1024, 1536);
  drawLayeredArchFrame(ctx, 1024, 1536);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ VERIFIED DIGITAL GUEST PASS ✦', 512, 155);

  drawGoldFoilText(ctx, 'Personal Invitation Pass', 512, 235, "'Playfair Display', serif", 66);

  // Pass Container Box
  ctx.fillStyle = '#FAF7F2';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(110, 290, 804, 860, [20]);
  ctx.fill();
  ctx.stroke();

  // Seal Monogram
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 420, 80, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#8C6D33';
  ctx.font = "600 80px 'Great Vibes', cursive";
  ctx.fillText('H ❦ Z', 512, 445);

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('EXCLUSIVELY ISSUED TO', 512, 570);

  const guestName = invitation.webGreeting || invitation.guestName || 'Honored Guest';
  ctx.fillStyle = '#1A1816';
  ctx.font = "700 54px 'Playfair Display', serif";
  ctx.fillText(guestName, 512, 645);

  drawGoldFoilText(ctx, 'Hafsha & Zeeshan', 512, 765, "'Playfair Display', serif", 72);

  ctx.fillStyle = '#2C221E';
  ctx.font = "600 28px 'Playfair Display', serif";
  ctx.fillText('Wedding Celebration • Friday, 20th November 2026', 512, 840);
  ctx.fillText('The Grand Imperial Palace • Hyderabad', 512, 885);

  // Verification Token Code Bar
  ctx.fillStyle = 'rgba(198, 161, 91, 0.08)';
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(260, 935, 504, 56, [10]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8C6D33';
  ctx.font = "700 22px 'Courier New', monospace";
  ctx.letterSpacing = '3px';
  ctx.fillText(`TOKEN: ${invitation.token || 'PASS-VERIFIED'}`, 512, 972);

  ctx.fillStyle = '#554A42';
  ctx.font = "italic 600 23px 'Playfair Display', serif";
  ctx.fillText(
    'This document serves as your verified digital keepsake pass.',
    512,
    1060,
  );

  // Download Action Button at bottom
  const dlBtn = ctx.createLinearGradient(312, 1220, 712, 1284);
  dlBtn.addColorStop(0, '#C6A15B');
  dlBtn.addColorStop(0.5, '#997324');
  dlBtn.addColorStop(1, '#8C6721');
  ctx.fillStyle = dlBtn;
  ctx.beginPath();
  ctx.roundRect(312, 1220, 400, 64, [32]);
  ctx.fill();

  ctx.strokeStyle = '#FDEAA8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF9';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('DOWNLOAD INVITATION CARD ⤓', 512, 1261);

  return canvas;
}

/**
 * =========================================================================
 * 6. Luxury Back Cover Face (Royal Emerald Velvet & Burnished Gold Accents)
 * =========================================================================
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
