import { InvitationPublicView } from '@wedding/contracts';
import {
  renderPage1InvitationCanvas,
  renderPage2ProgrammeCanvas,
  renderPage3BlessingsCanvas,
} from '../../services/cardCanvas';
import {
  CARD_THEMES,
  CardThemeId,
  resolveInvitationContent,
} from '../../services/invitationContent';

function scaleCanvasForThree(src: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = 1024;
  out.height = 1536;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, out.width, out.height);
  return out;
}

/**
 * 1. Card I: The Wedding Invitation Announcement (Synced 1:1 with 2D & PDF)
 */
export function generateInvitationCanvas(
  invitation: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): HTMLCanvasElement {
  const data = resolveInvitationContent(invitation);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];
  return scaleCanvasForThree(renderPage1InvitationCanvas(data, theme));
}

/**
 * 2. Card II: Celebration Programme & Venue Guide (Synced 1:1 with 2D & PDF)
 */
export function generateProgrammeVenueCanvas(
  invitation?: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): HTMLCanvasElement {
  const fallback: InvitationPublicView = invitation || ({} as InvitationPublicView);
  const data = resolveInvitationContent(fallback);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];
  return scaleCanvasForThree(renderPage2ProgrammeCanvas(data, theme));
}

/**
 * 3. Card III: Family Blessings, R.S.V.P. & Keepsake Card (Synced 1:1 with 2D & PDF)
 */
export function generateBlessingsKeepsakeCanvas(
  invitation?: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): HTMLCanvasElement {
  const fallback: InvitationPublicView = invitation || ({} as InvitationPublicView);
  const data = resolveInvitationContent(fallback);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];
  return scaleCanvasForThree(renderPage3BlessingsCanvas(data, theme));
}

/**
 * 4. Luxury Back Cover Face (Royal Emerald Velvet & Burnished Gold Accents)
 */
export function generateBackCoverCanvas(coupleNames: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(512, 768, 60, 512, 768, 880);
  grad.addColorStop(0, '#154A33');
  grad.addColorStop(0.5, '#0E3624');
  grad.addColorStop(1, '#072015');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1536);

  const goldBloom = ctx.createRadialGradient(512, 768, 0, 512, 768, 480);
  goldBloom.addColorStop(0, 'rgba(198, 161, 91, 0.24)');
  goldBloom.addColorStop(0.5, 'rgba(198, 161, 91, 0.08)');
  goldBloom.addColorStop(1, 'rgba(198, 161, 91, 0)');
  ctx.fillStyle = goldBloom;
  ctx.fillRect(0, 0, 1024, 1536);

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 1024 - 72, 1536 - 72);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 1024 - 96, 1536 - 96);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(60, 60, 1024 - 120, 1536 - 120);
  ctx.setLineDash([]);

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

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5DEB3';
  ctx.font = "700 28px 'Cinzel', serif";
  ctx.letterSpacing = '4px';
  ctx.fillText('✦ WEDDING CELEBRATION ✦', 512, 260);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = '#FDEAA8';
  ctx.font = "700 62px 'Playfair Display', serif";
  ctx.fillText(coupleNames, 512, 350);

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

  ctx.fillStyle = '#FFE082';
  ctx.font = '48px serif';
  ctx.fillText('★', 512, 620);

  ctx.fillStyle = '#FDEAA8';
  ctx.font = "400 185px 'Great Vibes', cursive";
  ctx.fillText('H ❦ Z', 512, 830);

  ctx.fillStyle = '#F5DEB3';
  ctx.font = "700 25px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ UNITED IN FAITH & GRATITUDE ✦', 512, 1210);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = '#E2E8F0';
  ctx.font = "italic 600 28px 'Playfair Display', serif";
  ctx.fillText('With Cherished Prayers & Fond Blessings', 512, 1270);

  return canvas;
}
