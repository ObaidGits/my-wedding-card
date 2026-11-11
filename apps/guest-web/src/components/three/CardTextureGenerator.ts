import { InvitationPublicView } from '@wedding/contracts';

/**
 * High-DPI Canvas Texture Generator for Three.js Wedding Cards
 * Generates 1024 x 1536 crisp textures for all 5 card suite inserts and the royal back cover.
 */

// Helper to draw gold foil gradient text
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
  const grad = ctx.createLinearGradient(x - 220, y - size, x + 220, y + size);
  grad.addColorStop(0, '#5C3E08');
  grad.addColorStop(0.25, '#8C6721');
  grad.addColorStop(0.5, '#C6A15B');
  grad.addColorStop(0.75, '#8C6721');
  grad.addColorStop(1, '#4A3004');
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);
}

// Helper to draw decorative borders
function drawCardBorder(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Outer solid gold hairline
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 4;
  ctx.strokeRect(50, 50, width - 100, height - 100);

  // Inset dashed gold stitching
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(70, 70, width - 140, height - 140);
  ctx.setLineDash([]);

  // Corner fleurons
  const corners: [number, number][] = [
    [50, 50],
    [width - 50, 50],
    [50, height - 50],
    [width - 50, height - 50],
  ];
  ctx.fillStyle = '#C6A15B';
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
  ctx.fillStyle = '#FDFBF7';
  ctx.fillRect(0, 0, 1024, 1536);

  // 2. Decorative Arch Frame & Border
  drawCardBorder(ctx, 1024, 1536);

  // 3. Divine Bismillah Calligraphy & Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A5818';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ IN THE NAME OF THE DIVINE, THE MOST COMPASSIONATE ✦', 512, 180);

  ctx.fillStyle = '#4A340B';
  ctx.font = "italic 600 20px 'Playfair Display', serif";
  ctx.fillText('The Most Gracious, the Most Merciful', 512, 220);

  // 4. Event Category Badge
  const eventTitle =
    invitation.eventType === 'walima'
      ? 'WALIMA BANQUET CELEBRATION'
      : 'BARAAT CEREMONY & SOLEMNIZATION';
  ctx.fillStyle = '#F8F1E7';
  ctx.strokeStyle = '#8C6721';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(262, 260, 500, 54, [27]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#78281F';
  ctx.font = "700 21px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText(eventTitle, 512, 295);

  // 5. Host Invitation
  const father = invitation.settings?.groomFamily?.fatherName;
  const mother = invitation.settings?.groomFamily?.motherName;
  const hosts =
    father && mother
      ? `${father.toUpperCase()} & ${mother.toUpperCase()}`
      : 'DR. TARIQ KHAN & MRS. SHAZIA KHAN';
  ctx.fillStyle = '#06140E';
  ctx.font = "700 30px 'Cinzel', serif";
  ctx.letterSpacing = '1.2px';
  ctx.fillText(hosts, 512, 380);

  ctx.fillStyle = '#2D3748';
  ctx.font = "italic 600 24px 'Playfair Display', serif";
  ctx.fillText('Together with their families and cherished elders, warmly invite you', 512, 430);
  ctx.fillText('to celebrate the joyous union and wedding ceremony of', 512, 465);

  // 6. Addressed Guest Plaque
  const guestName = invitation.webGreeting || invitation.guestName || 'Honored Guest';
  ctx.fillStyle = '#FAF5ED';
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(140, 515, 744, 160, [18]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 19px 'Cinzel', serif";
  ctx.letterSpacing = '2.5px';
  ctx.fillText('✦ EXCLUSIVELY PRESENTED TO ✦', 512, 560);

  ctx.fillStyle = '#06140E';
  ctx.font = "700 46px 'Playfair Display', serif";
  ctx.fillText(guestName, 512, 620);

  // 7. Couple Names (Gold Foil)
  drawGoldFoilText(ctx, 'Hafsha', 512, 790, "'Playfair Display', serif", 92);

  ctx.fillStyle = '#C6A15B';
  ctx.font = "italic 500 36px 'Playfair Display', serif";
  ctx.fillText('— weds —', 512, 860);

  drawGoldFoilText(ctx, 'Zeeshan', 512, 960, "'Playfair Display', serif", 92);

  // 8. Quranic Blessing
  ctx.fillStyle = '#3E4A42';
  ctx.font = "italic 500 23px 'Playfair Display', serif";
  ctx.fillText('“And of His wonders is that He created for you companions,', 512, 1085);
  ctx.fillText('and placed between your hearts affection, warmth, and mercy.”', 512, 1125);
  ctx.font = "700 19px 'Cinzel', serif";
  ctx.fillStyle = '#8C6721';
  ctx.letterSpacing = '1px';
  ctx.fillText('— CHAPTER 30, VERSE 21 —', 512, 1175);

  // 9. Date & Venue Footer
  ctx.fillStyle = '#7A5818';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('FRIDAY, 20TH NOVEMBER 2026 • 7:00 PM', 512, 1330);

  ctx.fillStyle = '#2D3748';
  ctx.font = "600 22px 'Playfair Display', serif";
  ctx.fillText('The Grand Imperial Palace • Hyderabad', 512, 1375);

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

  ctx.fillStyle = '#FDFBF7';
  ctx.fillRect(0, 0, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A5818';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ WEDDING CELEBRATIONS ITINERARY ✦', 512, 180);

  drawGoldFoilText(ctx, 'Schedule of Events', 512, 260, "'Playfair Display', serif", 56);

  ctx.fillStyle = '#2D3748';
  ctx.font = "italic 600 22px 'Playfair Display', serif";
  ctx.fillText('Please join us at each auspicious milestone of the evening', 512, 310);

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
    const y = 430 + idx * 220;

    // Event container
    ctx.fillStyle = '#FAF6EF';
    ctx.strokeStyle = 'rgba(140, 103, 33, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(140, y, 744, 180, [16]);
    ctx.fill();
    ctx.stroke();

    // Time badge
    ctx.fillStyle = '#7A5818';
    ctx.font = "700 22px 'Cinzel', serif";
    ctx.letterSpacing = '1.5px';
    ctx.fillText(`✦ ${ev.time} ✦`, 512, y + 50);

    // Title
    ctx.fillStyle = '#06140E';
    ctx.font = "700 32px 'Playfair Display', serif";
    ctx.fillText(ev.title, 512, y + 95);

    // Description
    ctx.fillStyle = '#2D3748';
    ctx.font = "italic 600 21px 'Playfair Display', serif";
    ctx.fillText(ev.desc, 512, y + 140);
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

  ctx.fillStyle = '#FDFBF7';
  ctx.fillRect(0, 0, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A5818';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ VENUE & HOSPITALITY ✦', 512, 180);

  drawGoldFoilText(ctx, 'Location & Guidelines', 512, 260, "'Playfair Display', serif", 56);

  // Venue Card
  ctx.fillStyle = '#FAF6EF';
  ctx.strokeStyle = '#8C6721';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(140, 360, 744, 420, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ CELEBRATION VENUE ✦', 512, 430);

  ctx.fillStyle = '#06140E';
  ctx.font = "700 42px 'Playfair Display', serif";
  ctx.fillText('The Grand Imperial Palace', 512, 495);

  ctx.fillStyle = '#2D3748';
  ctx.font = "600 26px 'Playfair Display', serif";
  ctx.fillText('Royal Palm Ballroom & Gardens', 512, 545);
  ctx.fillText('Banjara Hills, Road No. 12', 512, 590);
  ctx.fillText('Hyderabad, Telangana 500034', 512, 635);

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '1px';
  ctx.fillText('★ VALET PARKING & ASSISTANCE PROVIDED ★', 512, 715);

  // Dress Code & Etiquette Card
  ctx.fillStyle = '#FAF6EF';
  ctx.strokeStyle = 'rgba(140, 103, 33, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(140, 830, 744, 380, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ DRESS CODE & PALETTE ✦', 512, 900);

  ctx.fillStyle = '#06140E';
  ctx.font = "700 36px 'Playfair Display', serif";
  ctx.fillText('Formal Traditional / Festive Grandeur', 512, 960);

  ctx.fillStyle = '#2D3748';
  ctx.font = "italic 600 24px 'Playfair Display', serif";
  ctx.fillText('Emerald Green, Royal Ivory, Deep Maroon & Gold accents', 512, 1020);
  ctx.fillText('are warmly welcomed to celebrate the royal aesthetic.', 512, 1060);

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('NO BOX GIFTS PLEASE • ONLY YOUR GRACIOUS PRAYERS', 512, 1140);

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

  ctx.fillStyle = '#FDFBF7';
  ctx.fillRect(0, 0, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A5818';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ FAMILY & CHERISHED BLESSINGS ✦', 512, 180);

  drawGoldFoilText(ctx, 'Prayers & Gratitude', 512, 260, "'Playfair Display', serif", 56);

  // Elder Blessings Card
  ctx.fillStyle = '#FAF6EF';
  ctx.strokeStyle = 'rgba(140, 103, 33, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(140, 360, 744, 440, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ WITH THE BLESSINGS OF OUR CHERISHED ELDERS ✦', 512, 430);

  ctx.fillStyle = '#06140E';
  ctx.font = "700 32px 'Cinzel', serif";
  ctx.fillText('LATE JANAB MOHAMMED SHARIF', 512, 500);
  ctx.fillText('& BEGUM RASHIDA SULTANA', 512, 545);

  ctx.fillStyle = '#2D3748';
  ctx.font = "italic 600 24px 'Playfair Display', serif";
  ctx.fillText('Whose boundless affection, eternal prayers, and enduring values', 512, 620);
  ctx.fillText('continue to light our path on this blessed occasion.', 512, 660);

  // Cordial Invitation
  ctx.fillStyle = '#FAF6EF';
  ctx.strokeStyle = 'rgba(140, 103, 33, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(140, 850, 744, 440, [20]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ WITH COMPLIMENTS FROM RELATIVES & FRIENDS ✦', 512, 920);

  ctx.fillStyle = '#06140E';
  ctx.font = "700 34px 'Playfair Display', serif";
  ctx.fillText('Khan & Farooqui Families', 512, 990);

  ctx.fillStyle = '#2D3748';
  ctx.font = "italic 600 24px 'Playfair Display', serif";
  ctx.fillText('“May the Almighty shower your hearts with everlasting peace,', 512, 1070);
  ctx.fillText('mutual respect, and joyful blessings throughout your lives.”', 512, 1110);

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 20px 'Cinzel', serif";
  ctx.letterSpacing = '1px';
  ctx.fillText('— AAMEEN —', 512, 1180);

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

  ctx.fillStyle = '#FDFBF7';
  ctx.fillRect(0, 0, 1024, 1536);
  drawCardBorder(ctx, 1024, 1536);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A5818';
  ctx.font = "700 24px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ PERSONALIZED KEEPSAKE INVITATION ✦', 512, 180);

  drawGoldFoilText(ctx, 'Official Wedding Farmaan', 512, 260, "'Playfair Display', serif", 56);

  // Keepsake Emblem Plaque
  ctx.fillStyle = '#FAF6EF';
  ctx.strokeStyle = '#8C6721';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(140, 360, 744, 760, [20]);
  ctx.fill();
  ctx.stroke();

  // Monogram circle
  ctx.strokeStyle = '#8C6721';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 500, 75, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#7A5818';
  ctx.font = "600 68px 'Great Vibes', cursive";
  ctx.fillText('H ❦ Z', 512, 520);

  ctx.fillStyle = '#7A5818';
  ctx.font = "700 18px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('EXCLUSIVELY ISSUED TO', 512, 640);

  const guestName = invitation.webGreeting || invitation.guestName || 'Honored Guest';
  ctx.fillStyle = '#06140E';
  ctx.font = "700 46px 'Playfair Display', serif";
  ctx.fillText(guestName, 512, 710);

  drawGoldFoilText(ctx, 'Hafsha & Zeeshan', 512, 830, "'Playfair Display', serif", 64);

  ctx.fillStyle = '#2D3748';
  ctx.font = "600 24px 'Playfair Display', serif";
  ctx.fillText('Wedding Celebration • 20th November 2026', 512, 890);
  ctx.fillText('The Grand Imperial Palace • Hyderabad', 512, 930);

  ctx.fillStyle = '#7A5818';
  ctx.font = "italic 600 22px 'Playfair Display', serif";
  ctx.fillText(
    'This document serves as your verified personal digital pass & keepsake.',
    512,
    1010,
  );

  return canvas;
}

/**
 * 6. Luxury Back Cover Face (Imperial Emerald Velvet with Golden Calligraphy Ligature)
 */
export function generateBackCoverCanvas(coupleNames: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  // Deep imperial emerald velvet base
  ctx.fillStyle = '#081711';
  ctx.fillRect(0, 0, 1024, 1536);

  // Outer gold border
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 40, 1024 - 80, 1536 - 80);

  // Inset dashed gold border
  ctx.strokeStyle = 'rgba(198, 161, 91, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(60, 60, 1024 - 120, 1536 - 120);
  ctx.setLineDash([]);

  // Top header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#C6A15B';
  ctx.font = "700 26px 'Cinzel', serif";
  ctx.letterSpacing = '4px';
  ctx.fillText('✦ WEDDING CELEBRATION ✦', 512, 280);

  drawGoldFoilText(ctx, coupleNames, 512, 360, "'Playfair Display', serif", 56);

  // Central Gold Foil Monogram Crest
  ctx.strokeStyle = '#C6A15B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(512, 768, 220, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(198, 161, 91, 0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(512, 768, 200, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crown Star
  ctx.fillStyle = '#D4AF37';
  ctx.font = '40px serif';
  ctx.fillText('★', 512, 630);

  // Great Vibes Monogram H & Z
  drawGoldFoilText(ctx, 'H ❦ Z', 512, 820, "'Great Vibes', cursive", 170);

  // Blessings Subtitle at bottom
  ctx.fillStyle = '#C6A15B';
  ctx.font = "700 22px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ UNITED IN FAITH & GRATITUDE ✦', 512, 1200);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = "italic 500 24px 'Playfair Display', serif";
  ctx.fillText('With Cherished Prayers & Fond Blessings', 512, 1250);

  return canvas;
}
