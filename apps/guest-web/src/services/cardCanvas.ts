import { InvitationPublicView } from '@wedding/contracts';
import {
  CARD_THEMES,
  CardThemeId,
  CardThemePalette,
  resolveInvitationContent,
  ResolvedInvitationContent,
} from './invitationContent';

interface PdfPageInput {
  jpegBytes: Uint8Array;
  width: number;
  height: number;
}

/**
 * Constructs a valid multi-page PDF-1.4 binary blob containing high-DPI JPEG page streams.
 * Pure native zero-cost implementation with zero third-party dependencies.
 */
export function createMultiPagePdfFromJpegs(pages: PdfPageInput[]): Blob {
  if (pages.length === 0) {
    throw new Error('At least one page is required to create a PDF');
  }

  const encoder = new TextEncoder();
  const pageWidth = 595.28; // A4 width in points

  const objOffsets: number[] = [];
  let currentOffset = 0;

  function makeHeader(): Uint8Array {
    const header = '%PDF-1.4\n%\xFF\xFF\xFF\xFF\n';
    const b = encoder.encode(header);
    currentOffset = b.length;
    return b;
  }

  function makeObj(objNum: number, content: Uint8Array | string): Uint8Array {
    objOffsets[objNum] = currentOffset;
    const prefixBytes = encoder.encode(`${objNum} 0 obj\n`);
    const suffixBytes = encoder.encode('\nendobj\n');
    const bodyBytes = typeof content === 'string' ? encoder.encode(content) : content;

    const total = new Uint8Array(prefixBytes.length + bodyBytes.length + suffixBytes.length);
    total.set(prefixBytes, 0);
    total.set(bodyBytes, prefixBytes.length);
    total.set(suffixBytes, prefixBytes.length + bodyBytes.length);
    currentOffset += total.length;
    return total;
  }

  function makeImageObj(objNum: number, page: PdfPageInput): Uint8Array {
    const imgHeader =
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpegBytes.length} >>\nstream\n`;
    const imgTrailer = '\nendstream';
    const imgHeaderBytes = encoder.encode(imgHeader);
    const imgTrailerBytes = encoder.encode(imgTrailer);
    const pBytes = encoder.encode(`${objNum} 0 obj\n`);
    const eBytes = encoder.encode('\nendobj\n');

    objOffsets[objNum] = currentOffset;
    const total = new Uint8Array(
      pBytes.length +
        imgHeaderBytes.length +
        page.jpegBytes.length +
        imgTrailerBytes.length +
        eBytes.length,
    );
    let pos = 0;
    total.set(pBytes, pos);
    pos += pBytes.length;
    total.set(imgHeaderBytes, pos);
    pos += imgHeaderBytes.length;
    total.set(page.jpegBytes, pos);
    pos += page.jpegBytes.length;
    total.set(imgTrailerBytes, pos);
    pos += imgTrailerBytes.length;
    total.set(eBytes, pos);
    currentOffset += total.length;
    return total;
  }

  const parts: Uint8Array[] = [];
  parts.push(makeHeader());

  // Object numbering:
  // 1 = Catalog
  // 2 = Pages
  // For each page idx (0..N-1):
  //   pageObjNum = 3 + idx * 3
  //   imgObjNum  = 4 + idx * 3
  //   cntObjNum  = 5 + idx * 3
  const pageKidsRefs = pages.map((_, idx) => `${3 + idx * 3} 0 R`).join(' ');
  parts.push(makeObj(1, '<< /Type /Catalog /Pages 2 0 R >>'));
  parts.push(makeObj(2, `<< /Type /Pages /Kids [${pageKidsRefs}] /Count ${pages.length} >>`));

  pages.forEach((page, idx) => {
    const pageObjNum = 3 + idx * 3;
    const imgObjNum = 4 + idx * 3;
    const cntObjNum = 5 + idx * 3;
    const pageHeight = Number(((pageWidth * page.height) / page.width).toFixed(2));
    const contentStream = `q\n${pageWidth.toFixed(2)} 0 0 ${pageHeight.toFixed(2)} 0 0 cm\n/Im1 Do\nQ\n`;
    const contentBytes = encoder.encode(contentStream);

    parts.push(
      makeObj(
        pageObjNum,
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] ` +
          `/Resources << /XObject << /Im1 ${imgObjNum} 0 R >> >> /Contents ${cntObjNum} 0 R >>`,
      ),
    );
    parts.push(makeImageObj(imgObjNum, page));
    parts.push(makeObj(cntObjNum, `<< /Length ${contentBytes.length} >>\nstream\n${contentStream}endstream`));
  });

  const totalObjects = 2 + pages.length * 3;
  const startXref = currentOffset;
  let xref = `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= totalObjects; i++) {
    const off = (objOffsets[i] || 0).toString().padStart(10, '0');
    xref += `${off} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;
  parts.push(encoder.encode(xref));

  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

const CARD_W = 1240;
const CARD_H = 1754;
const ARCH_X = 76;
const ARCH_Y = 74;
const ARCH_W = CARD_W - ARCH_X * 2; // 1088
const ARCH_H = CARD_H - ARCH_Y * 2; // 1606
const SAFE_W = 900; // Strictly inset inside the inner arch hairlines (no border touch ever!)

async function ensureFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load("400 48px 'Great Vibes'"),
      document.fonts.load("700 24px 'Cinzel'"),
      document.fonts.load("600 24px 'Cinzel'"),
      document.fonts.load("700 32px 'Playfair Display'"),
      document.fonts.load("italic 600 24px 'Playfair Display'"),
      document.fonts.load("400 24px 'Noto Serif'"),
      document.fonts.load("italic 400 24px 'Noto Serif'"),
      document.fonts.load("700 24px 'Noto Serif'"),
      document.fonts.load("400 30px 'Noto Naskh Arabic'"),
      document.fonts.load("700 30px 'Noto Naskh Arabic'"),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed gracefully if any external font fails offline; bundled Noto fonts remain active
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number,
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/[ \t]+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0]!;
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i]!;
      }
    }
    lines.push(current);
  }

  if (maxLines && lines.length > maxLines) {
    const clipped = lines.slice(0, maxLines);
    let last = clipped[maxLines - 1] || '';
    while (last.length > 4 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    clipped[maxLines - 1] = `${last}…`;
    return clipped;
  }

  return lines;
}

function drawCenteredWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines?: number,
): number {
  const lines = wrapTextLines(ctx, text, maxWidth, maxLines);
  lines.forEach((line, idx) => {
    ctx.fillText(line, cx, startY + idx * lineHeight);
  });
  return startY + lines.length * lineHeight;
}

function fitFontToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontTemplate: (size: number) => string,
  maxWidth: number,
  startSize: number,
  minSize: number,
): number {
  let size = startSize;
  ctx.font = fontTemplate(size);
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 1;
    ctx.font = fontTemplate(size);
  }
  return size;
}

function drawGoldFoilCalligraphy(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  size: number,
  theme: CardThemePalette,
  maxWidth: number,
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.letterSpacing = '0px';
  const fittedSize = fitFontToWidth(ctx, text, (s) => `${s}px ${font}`, maxWidth, size, 32);
  ctx.font = `${fittedSize}px ${font}`;

  // Soft warm emboss shadow
  ctx.shadowColor = 'rgba(60, 38, 8, 0.22)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;

  const grad = ctx.createLinearGradient(x - 320, y - fittedSize * 0.6, x + 320, y + fittedSize * 0.3);
  grad.addColorStop(0, theme.goldDeep);
  grad.addColorStop(0.28, theme.gold);
  grad.addColorStop(0.5, theme.goldBright);
  grad.addColorStop(0.72, theme.gold);
  grad.addColorStop(1, theme.goldDeep);
  ctx.fillStyle = grad;
  ctx.fillText(text, x, y);

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(85, 58, 12, 0.32)';
  ctx.lineWidth = Math.max(0.8, fittedSize * 0.01);
  ctx.strokeText(text, x, y);
  ctx.restore();
}

function drawBotanicalCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scaleX: number,
  scaleY: number,
  theme: CardThemePalette,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);

  // Delicate gold corner filigree curves
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 118);
  ctx.bezierCurveTo(10, 44, 44, 10, 118, 8);
  ctx.stroke();

  ctx.strokeStyle = `${theme.gold}99`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(16, 94);
  ctx.bezierCurveTo(20, 46, 46, 20, 94, 16);
  ctx.stroke();

  // Olive/sage leaves
  const leaves = [
    { x: 38, y: 20, rot: -0.38, rx: 22, ry: 8.5 },
    { x: 66, y: 26, rot: -0.15, rx: 20, ry: 8 },
    { x: 20, y: 38, rot: 0.38, rx: 22, ry: 8.5 },
    { x: 26, y: 66, rot: 0.15, rx: 20, ry: 8 },
    { x: 52, y: 52, rot: 0.78, rx: 19, ry: 8 },
    { x: 92, y: 18, rot: -0.04, rx: 16, ry: 6.5 },
    { x: 18, y: 92, rot: 0.04, rx: 16, ry: 6.5 },
  ];

  leaves.forEach((l) => {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, l.rx, l.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = theme.leaf;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // Leaf vein
    ctx.beginPath();
    ctx.moveTo(-l.rx * 0.7, 0);
    ctx.lineTo(l.rx * 0.7, 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  });

  // 5-petal vintage blossoms
  const drawFlower = (fx: number, fy: number, r: number) => {
    ctx.save();
    ctx.translate(fx, fy);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = theme.blossom;
      ctx.globalAlpha = 0.92;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = theme.goldBright;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = theme.goldDeep;
    ctx.fill();
    ctx.restore();
  };

  drawFlower(28, 28, 10.5);
  drawFlower(72, 42, 6.8);
  drawFlower(42, 72, 6.8);

  // Gold berries
  ctx.fillStyle = theme.gold;
  [
    [104, 14],
    [14, 104],
    [62, 62],
  ].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx!, by!, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function traceMughalArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  crownDrop: number,
  bottomRadius: number,
): void {
  const cx = x + w / 2;
  const shoulderY = y + crownDrop;
  ctx.beginPath();
  ctx.moveTo(x, shoulderY);
  // Left pointed ogee curve to apex
  ctx.bezierCurveTo(x, y + crownDrop * 0.35, cx - w * 0.2, y + 8, cx, y);
  // Right pointed ogee curve from apex
  ctx.bezierCurveTo(cx + w * 0.2, y + 8, x + w, y + crownDrop * 0.35, x + w, shoulderY);
  // Right side down
  ctx.lineTo(x + w, y + h - bottomRadius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - bottomRadius, y + h);
  // Bottom
  ctx.lineTo(x + bottomRadius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bottomRadius);
  ctx.closePath();
}

function drawRoyalCardFrame(ctx: CanvasRenderingContext2D, theme: CardThemePalette): void {
  // 1. Rich Theme-Colored Damask Frame Background (Distinct across all 4 palettes)
  ctx.fillStyle = theme.frameBg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle radial luminosity across the frame border
  const frameGlow = ctx.createRadialGradient(
    CARD_W / 2,
    CARD_H * 0.45,
    180,
    CARD_W / 2,
    CARD_H / 2,
    CARD_H * 0.72,
  );
  frameGlow.addColorStop(0, `${theme.goldBright}22`);
  frameGlow.addColorStop(0.55, 'transparent');
  frameGlow.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
  ctx.fillStyle = frameGlow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Geometric damask diamond & quatrefoil lattice across outer band
  ctx.save();
  ctx.strokeStyle = theme.frameBorderTint;
  ctx.lineWidth = 1.1;
  for (let gx = 20; gx < CARD_W; gx += 42) {
    for (let gy = 20; gy < CARD_H; gy += 42) {
      if (gx > ARCH_X + 20 && gx < ARCH_X + ARCH_W - 20 && gy > ARCH_Y + 120 && gy < ARCH_Y + ARCH_H - 20) {
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(gx, gy - 11);
      ctx.lineTo(gx + 11, gy);
      ctx.lineTo(gx, gy + 11);
      ctx.lineTo(gx - 11, gy);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = theme.frameBorderTint;
      ctx.fill();
    }
  }
  ctx.restore();

  // 2. Outer Card Border (Double Gold Track + Corner Rosettes)
  ctx.save();
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(22, 22, CARD_W - 44, CARD_H - 44, 24);
  ctx.stroke();

  ctx.strokeStyle = `${theme.goldBright}99`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(35, 35, CARD_W - 70, CARD_H - 70, 18);
  ctx.stroke();
  ctx.restore();

  // 3. Central Architectural Mughal Pointed Arch Panel
  ctx.save();
  traceMughalArchPath(ctx, ARCH_X, ARCH_Y, ARCH_W, ARCH_H, 165, 24);
  ctx.shadowColor = 'rgba(20, 14, 6, 0.22)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = theme.paperInner;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Inner cotton paper radial gradient clipped inside the Mughal arch
  ctx.save();
  ctx.clip();
  const archRadial = ctx.createRadialGradient(
    CARD_W / 2,
    CARD_H * 0.45,
    80,
    CARD_W / 2,
    CARD_H * 0.5,
    CARD_H * 0.62,
  );
  archRadial.addColorStop(0, theme.paperInner);
  archRadial.addColorStop(0.72, theme.paperBase);
  archRadial.addColorStop(1, theme.paperEdge);
  ctx.fillStyle = archRadial;
  ctx.fillRect(ARCH_X, ARCH_Y, ARCH_W, ARCH_H);
  ctx.restore();

  // Outer Gold Arch Border
  traceMughalArchPath(ctx, ARCH_X, ARCH_Y, ARCH_W, ARCH_H, 165, 24);
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Inner Gold Hairline Arch
  traceMughalArchPath(ctx, ARCH_X + 12, ARCH_Y + 12, ARCH_W - 24, ARCH_H - 24, 158, 17);
  ctx.strokeStyle = `${theme.gold}B0`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Inner Dashed Gold Stitching Arch
  traceMughalArchPath(ctx, ARCH_X + 21, ARCH_Y + 21, ARCH_W - 42, ARCH_H - 42, 151, 12);
  ctx.strokeStyle = `${theme.gold}66`;
  ctx.lineWidth = 1.1;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Arch Apex Finial Crest
  const apexX = CARD_W / 2;
  const apexY = ARCH_Y + 24;
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(apexX - 48, apexY + 15);
  ctx.quadraticCurveTo(apexX, apexY - 3, apexX + 48, apexY + 15);
  ctx.stroke();

  ctx.fillStyle = theme.gold;
  ctx.beginPath();
  ctx.arc(apexX, apexY + 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.paperInner;
  ctx.beginPath();
  ctx.arc(apexX, apexY + 2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Four Botanical Corner Clusters (Drawn above outer band, framing arch corners cleanly)
  drawBotanicalCluster(ctx, 26, 26, 1.16, 1.16, theme);
  drawBotanicalCluster(ctx, CARD_W - 26, 26, -1.16, 1.16, theme);
  drawBotanicalCluster(ctx, 26, CARD_H - 26, 1.16, -1.16, theme);
  drawBotanicalCluster(ctx, CARD_W - 26, CARD_H - 26, -1.16, -1.16, theme);
}

function drawArabesqueDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfWidth: number,
  theme: CardThemePalette,
): void {
  ctx.save();
  const gradL = ctx.createLinearGradient(cx - halfWidth, cy, cx - 22, cy);
  gradL.addColorStop(0, 'transparent');
  gradL.addColorStop(1, theme.gold);
  ctx.strokeStyle = gradL;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, cy);
  ctx.lineTo(cx - 22, cy);
  ctx.stroke();

  const gradR = ctx.createLinearGradient(cx + 22, cy, cx + halfWidth, cy);
  gradR.addColorStop(0, theme.gold);
  gradR.addColorStop(1, 'transparent');
  ctx.strokeStyle = gradR;
  ctx.beginPath();
  ctx.moveTo(cx + 22, cy);
  ctx.lineTo(cx + halfWidth, cy);
  ctx.stroke();

  // Center diamond + flanking dots
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = theme.gold;
  ctx.fillRect(-5.5, -5.5, 11, 11);
  ctx.rotate(-Math.PI / 4);
  ctx.beginPath();
  ctx.arc(-15, 0, 2.4, 0, Math.PI * 2);
  ctx.arc(15, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPillBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bgColor: string,
  textColor: string,
  borderColor: string,
): void {
  ctx.save();
  ctx.font = "700 19px 'Cinzel', serif";
  ctx.letterSpacing = '2.2px';
  const textW = ctx.measureText(text.toUpperCase()).width;
  const pillW = Math.min(SAFE_W, textW + 84);
  const pillH = 44;

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.roundRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 22);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.fillText(text.toUpperCase(), cx, cy + 1);
  ctx.restore();
}

/**
 * PAGE 1: The Formal Wedding Invitation
 */
export function renderPage1InvitationCanvas(
  data: ResolvedInvitationContent,
  theme: CardThemePalette,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;
  const cx = CARD_W / 2;

  drawRoyalCardFrame(ctx, theme);
  ctx.textAlign = 'center';

  // 1. Arabic & English Bismillah
  ctx.save();
  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 34px 'Noto Naskh Arabic', serif";
  ctx.fillText(data.wording.bismillahArabic, cx, 200);

  ctx.font = "italic 600 19px 'Playfair Display', 'Noto Serif', serif";
  ctx.fillStyle = theme.textMuted;
  drawCenteredWrappedText(
    ctx,
    `✦  ${data.wording.bismillahEnglish}  ✦`,
    cx,
    240,
    SAFE_W,
    26,
    2,
  );
  ctx.restore();

  drawArabesqueDivider(ctx, cx, 272, 230, theme);

  // 2. Event Badge
  const badgeBg =
    data.mode === 'walima'
      ? theme.badgeWalimaBg
      : data.mode === 'both'
        ? theme.badgeBothBg
        : theme.badgeBaraatBg;
  const badgeTxt =
    data.mode === 'walima'
      ? theme.badgeWalimaText
      : data.mode === 'both'
        ? theme.badgeBothText
        : theme.badgeBaraatText;
  drawPillBadge(ctx, cx, 322, data.eventBadgeTitle, badgeBg, badgeTxt, `${theme.gold}AA`);

  // 3. Hosting Parents & Invitation Paragraph
  ctx.save();
  ctx.fillStyle = theme.textPrimary;
  ctx.letterSpacing = '0.8px';
  const hostUpper = data.hostingHeader.toUpperCase();
  const hostSize = fitFontToWidth(
    ctx,
    hostUpper,
    (s) => `700 ${s}px 'Cinzel', serif`,
    SAFE_W,
    27,
    18,
  );
  ctx.font = `700 ${hostSize}px 'Cinzel', serif`;
  let introStartY = 430;
  if (ctx.measureText(hostUpper).width <= SAFE_W) {
    ctx.fillText(hostUpper, cx, 392);
  } else {
    ctx.font = "700 21px 'Cinzel', serif";
    const afterHostY = drawCenteredWrappedText(ctx, hostUpper, cx, 386, SAFE_W, 28, 2);
    introStartY = Math.max(430, afterHostY + 6);
  }
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 22px 'Playfair Display', 'Noto Serif', serif";
  const afterIntroY = drawCenteredWrappedText(
    ctx,
    data.hostingIntro,
    cx,
    introStartY,
    SAFE_W - 40,
    31,
    3,
  );
  ctx.restore();

  // 4. Personalized Guest Plaque (Exclusively Presented To — scales & wraps cleanly for 80+ char names)
  const plaqueY = Math.max(506, afterIntroY + 18);
  const plaqueW = 840;

  ctx.save();
  ctx.font = "700 44px 'Playfair Display', 'Noto Serif', serif";
  const fitsSingleLine = ctx.measureText(data.guestDisplay).width <= plaqueW - 80;
  let guestFontSize = 44;
  let guestLines: string[] = [data.guestDisplay];
  if (fitsSingleLine) {
    guestFontSize = 44;
  } else {
    const fitted = fitFontToWidth(
      ctx,
      data.guestDisplay,
      (s) => `700 ${s}px 'Playfair Display', 'Noto Serif', serif`,
      plaqueW - 80,
      44,
      26,
    );
    ctx.font = `700 ${fitted}px 'Playfair Display', 'Noto Serif', serif`;
    if (ctx.measureText(data.guestDisplay).width <= plaqueW - 80) {
      guestFontSize = fitted;
      guestLines = [data.guestDisplay];
    } else {
      guestFontSize = 27;
      ctx.font = `700 ${guestFontSize}px 'Playfair Display', 'Noto Serif', serif`;
      guestLines = wrapTextLines(ctx, data.guestDisplay, plaqueW - 80, 2);
    }
  }

  const nameBlockH = guestLines.length === 1 ? 54 : 74;
  const plaqueH = 54 + nameBlockH + (data.showAndFamily ? 40 : 18);

  ctx.fillStyle = theme.surfaceTint;
  ctx.strokeStyle = `${theme.gold}95`;
  ctx.lineWidth = 1.7;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.roundRect(cx - plaqueW / 2, plaqueY, plaqueW, plaqueH, 18);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 17px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ EXCLUSIVELY PRESENTED TO ✦', cx, plaqueY + 38);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${guestFontSize}px 'Playfair Display', 'Noto Serif', serif`;
  if (guestLines.length === 1) {
    ctx.fillText(guestLines[0]!, cx, plaqueY + 94);
  } else {
    guestLines.forEach((line, idx) => {
      ctx.fillText(line, cx, plaqueY + 80 + idx * 34);
    });
  }

  if (data.showAndFamily) {
    const famY = plaqueY + 54 + nameBlockH + 14;
    ctx.strokeStyle = `${theme.gold}99`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 108, famY - 6);
    ctx.lineTo(cx - 56, famY - 6);
    ctx.moveTo(cx + 56, famY - 6);
    ctx.lineTo(cx + 108, famY - 6);
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "italic 600 22px 'Playfair Display', serif";
    ctx.fillText('& Family', cx, famY);
  }
  ctx.restore();

  // 5. Couple Names Centerpiece
  const coupleStartY = plaqueY + plaqueH + 92;

  const firstPerson =
    data.mode === 'baraat'
      ? {
          name: data.couple.brideFullName,
          line: `D/o ${data.brideFamily.parents} • ${data.brideFamily.address}`,
        }
      : {
          name: data.couple.groomFullName,
          line: `S/o ${data.groomFamily.parents} • ${data.groomFamily.address}`,
        };

  const secondPerson =
    data.mode === 'baraat'
      ? {
          name: data.couple.groomFullName,
          line: `S/o ${data.groomFamily.parents} • ${data.groomFamily.shortAddress}`,
        }
      : data.mode === 'walima'
        ? {
            name: data.couple.brideFullName,
            line: `D/o ${data.brideFamily.parents} • ${data.brideFamily.shortAddress}`,
          }
        : {
            name: data.couple.brideFullName,
            line: `D/o ${data.brideFamily.parents} • ${data.brideFamily.address}`,
          };

  drawGoldFoilCalligraphy(
    ctx,
    firstPerson.name,
    cx,
    coupleStartY,
    "'Great Vibes', 'Playfair Display', cursive",
    88,
    theme,
    SAFE_W,
  );

  ctx.save();
  ctx.fillStyle = theme.textMuted;
  ctx.font = "500 18.5px 'Noto Serif', Georgia, serif";
  const afterLine1 = drawCenteredWrappedText(
    ctx,
    firstPerson.line,
    cx,
    coupleStartY + 46,
    SAFE_W - 30,
    26,
    2,
  );
  ctx.restore();

  // Ornamental "weds" crest
  const wedsY = afterLine1 + 36;
  ctx.save();
  ctx.strokeStyle = `${theme.gold}A5`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 140, wedsY - 8);
  ctx.lineTo(cx - 50, wedsY - 8);
  ctx.moveTo(cx + 50, wedsY - 8);
  ctx.lineTo(cx + 140, wedsY - 8);
  ctx.stroke();

  ctx.fillStyle = theme.gold;
  ctx.beginPath();
  ctx.arc(cx - 146, wedsY - 8, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 146, wedsY - 8, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "italic 600 30px 'Playfair Display', serif";
  ctx.fillText('weds', cx, wedsY);
  ctx.restore();

  const secondNameY = wedsY + 86;
  drawGoldFoilCalligraphy(
    ctx,
    secondPerson.name,
    cx,
    secondNameY,
    "'Great Vibes', 'Playfair Display', cursive",
    88,
    theme,
    SAFE_W,
  );

  ctx.save();
  ctx.fillStyle = theme.textMuted;
  ctx.font = "500 18.5px 'Noto Serif', Georgia, serif";
  const afterLine2 = drawCenteredWrappedText(
    ctx,
    secondPerson.line,
    cx,
    secondNameY + 46,
    SAFE_W - 30,
    26,
    2,
  );
  ctx.restore();

  // 6. Sacred Quranic Verse / Bride Quote (dynamically positioned so there's zero dead void)
  const verseDividerY = Math.max(afterLine2 + 42, 1140);
  drawArabesqueDivider(ctx, cx, verseDividerY, 210, theme);

  ctx.save();
  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 21px 'Playfair Display', 'Noto Serif', serif";
  const verseText =
    data.mode === 'baraat'
      ? data.wording.brideQuote.replace('\n', ' ')
      : data.wording.quranicVerse;
  const afterVerseY = drawCenteredWrappedText(
    ctx,
    verseText,
    cx,
    verseDividerY + 38,
    SAFE_W - 50,
    30,
    3,
  );

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 16px 'Cinzel', serif";
  ctx.letterSpacing = '2.2px';
  ctx.fillText(
    data.mode === 'baraat' ? '— WITH PRAYERS & WARM BLESSINGS —' : "— HOLY QUR'AN 30:21 —",
    cx,
    afterVerseY + 14,
  );
  ctx.letterSpacing = '0px';
  ctx.restore();

  // 7. Rich Summary Date & Venue Celebration Panel inside Arch (fills bottom harmoniously)
  const footerBoxY = Math.max(afterVerseY + 52, 1345);
  const footerBoxW = 900;
  const footerBoxH = Math.min(205, 1580 - footerBoxY);

  ctx.save();
  ctx.fillStyle = theme.surfaceTint;
  ctx.strokeStyle = `${theme.gold}95`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - footerBoxW / 2, footerBoxY, footerBoxW, footerBoxH, 18);
  ctx.fill();
  ctx.stroke();

  // Top accent header bar inside summary panel
  ctx.fillStyle = `${theme.gold}1A`;
  ctx.beginPath();
  ctx.roundRect(cx - footerBoxW / 2 + 12, footerBoxY + 10, footerBoxW - 24, 38, 10);
  ctx.fill();

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 17px 'Cinzel', serif";
  ctx.letterSpacing = '2.2px';
  if (data.mode === 'both') {
    ctx.fillText('✦ TWO AUSPICIOUS DAYS OF CELEBRATION ✦', cx, footerBoxY + 34);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 20px 'Playfair Display', serif";
    ctx.fillText(
      `Nikaah & Baraat: Sat, ${data.baraat.dateFormatted} • ${data.baraat.hallName}`,
      cx,
      footerBoxY + 78,
    );
    ctx.fillStyle = theme.textMuted;
    ctx.font = "500 16.5px 'Noto Serif', serif";
    ctx.fillText(
      `Nikaah at ${data.baraat.nikahVenue} (${data.baraat.nikahTime}) • Dinner ${data.baraat.time}`,
      cx,
      footerBoxY + 104,
    );

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 20px 'Playfair Display', serif";
    ctx.fillText(
      `Tuaam-e-Walima: Mon, ${data.walima.dateFormatted} • ${data.walima.hallName}`,
      cx,
      footerBoxY + 140,
    );
    ctx.fillStyle = theme.textMuted;
    ctx.font = "500 16.5px 'Noto Serif', serif";
    ctx.fillText(
      `Dinner at ${data.walima.time} • ${data.walima.address}, ${data.walima.cityStatePin}`,
      cx,
      footerBoxY + 166,
    );
  } else {
    const ev = data.mode === 'walima' ? data.walima : data.baraat;
    ctx.fillText(
      `✦ ${ev.day.toUpperCase()} • ${ev.dateFormatted.toUpperCase()} • ${ev.time} ✦`,
      cx,
      footerBoxY + 34,
    );
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 27px 'Playfair Display', serif";
    ctx.fillText(ev.hallName, cx, footerBoxY + 84);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 18.5px 'Noto Serif', serif";
    ctx.fillText(`${ev.address}, ${ev.cityStatePin}`, cx, footerBoxY + 118);

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "italic 600 17.5px 'Playfair Display', serif";
    ctx.fillText(
      data.mode === 'baraat'
        ? `Nikaah-E-Masnoonah at ${data.baraat.nikahVenue} (${data.baraat.nikahTime}) • Insha Allah`
        : 'Insha Allah to be as per programme • Awaiting your gracious presence',
      cx,
      footerBoxY + 154,
    );
  }
  ctx.restore();

  return canvas;
}

/**
 * PAGE 2: Celebration Programme & Venue Guide
 */
export function renderPage2ProgrammeCanvas(
  data: ResolvedInvitationContent,
  theme: CardThemePalette,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;
  const cx = CARD_W / 2;

  drawRoyalCardFrame(ctx, theme);
  ctx.textAlign = 'center';

  // Header
  ctx.save();
  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 18px 'Cinzel', serif";
  ctx.letterSpacing = '2.5px';
  ctx.fillText('✦ CELEBRATION ITINERARY & VENUE GUIDE ✦', cx, 198);
  ctx.restore();

  drawGoldFoilCalligraphy(
    ctx,
    data.mode === 'both' ? 'Programme & Venues' : 'Programme & Venue',
    cx,
    270,
    "'Great Vibes', 'Playfair Display', cursive",
    78,
    theme,
    SAFE_W,
  );

  drawArabesqueDivider(ctx, cx, 304, 230, theme);

  const drawEventSection = (
    boxY: number,
    badge: string,
    dayDate: string,
    programme: Array<{ time: string; title: string }>,
    hallName: string,
    addressLine: string,
    extraNote?: string,
    rowStep: number = 50,
  ) => {
    const boxW = 900;
    const leftX = cx - boxW / 2;
    const rowsH = programme.length * rowStep;
    const venuePanelH = extraNote ? 148 : 122;
    const boxH = 114 + rowsH + 16 + venuePanelH + 22;

    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}95`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(leftX, boxY, boxW, boxH, 20);
    ctx.fill();
    ctx.stroke();

    // Inner subtle top accent bar
    ctx.fillStyle = `${theme.gold}1E`;
    ctx.beginPath();
    ctx.roundRect(leftX + 12, boxY + 12, boxW - 24, 74, 12);
    ctx.fill();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText(badge.toUpperCase(), cx, boxY + 38);

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 22.5px 'Playfair Display', serif";
    ctx.letterSpacing = '0.5px';
    ctx.fillText(dayDate, cx, boxY + 70);
    ctx.letterSpacing = '0px';

    // Programme Rows
    let rowY = boxY + 118;
    programme.forEach((item, idx) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "700 19px 'Cinzel', serif";
      ctx.fillText(item.time, leftX + 34, rowY);

      ctx.textAlign = 'right';
      ctx.fillStyle = theme.textPrimary;
      const titleSize = fitFontToWidth(
        ctx,
        item.title,
        (s) => `600 ${s}px 'Playfair Display', 'Noto Serif', serif`,
        470,
        21.5,
        15,
      );
      ctx.font = `600 ${titleSize}px 'Playfair Display', 'Noto Serif', serif`;
      ctx.fillText(item.title, leftX + boxW - 34, rowY);

      if (idx < programme.length - 1) {
        ctx.strokeStyle = `${theme.gold}50`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(leftX + 34, rowY + 18);
        ctx.lineTo(leftX + boxW - 34, rowY + 18);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      rowY += rowStep;
    });

    // Venue Sub-Panel
    const venuePanelY = boxY + 114 + rowsH + 14;
    ctx.fillStyle = theme.paperInner;
    ctx.strokeStyle = `${theme.gold}80`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(leftX + 22, venuePanelY, boxW - 44, venuePanelH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 15.5px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText('✦ VENUE PAVILION ✦', cx, venuePanelY + 28);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 29px 'Playfair Display', serif";
    ctx.fillText(hallName, cx, venuePanelY + 68);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 18.5px 'Noto Serif', serif";
    drawCenteredWrappedText(ctx, addressLine, cx, venuePanelY + 98, boxW - 90, 24, 2);

    if (extraNote) {
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "italic 600 17.5px 'Playfair Display', serif";
      ctx.fillText(extraNote, cx, venuePanelY + 132);
    }

    ctx.restore();
    return boxY + boxH;
  };

  const drawHospitalityBox = (
    boxY: number,
    boxH: number,
    heading: string,
    bodyLines: string[],
    subNote: string,
  ) => {
    const boxW = 900;
    const leftX = cx - boxW / 2;
    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}80`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(leftX, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Cinzel', serif";
    ctx.letterSpacing = '2.2px';
    ctx.fillText(heading, cx, boxY + 48);
    ctx.letterSpacing = '0px';

    let nextY = boxY + 92;
    ctx.fillStyle = theme.textSecondary;
    ctx.font = "italic 500 20.5px 'Playfair Display', 'Noto Serif', serif";
    for (const para of bodyLines) {
      nextY = drawCenteredWrappedText(ctx, para, cx, nextY, boxW - 80, 31, 4);
      nextY += 16;
    }

    drawArabesqueDivider(ctx, cx, boxY + boxH - 72, 160, theme);

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 16px 'Cinzel', serif";
    ctx.letterSpacing = '1.6px';
    const fittedSub = fitFontToWidth(
      ctx,
      subNote,
      (s) => `700 ${s}px 'Cinzel', serif`,
      boxW - 60,
      16,
      11,
    );
    ctx.font = `700 ${fittedSub}px 'Cinzel', serif`;
    ctx.fillText(subNote, cx, boxY + boxH - 34);
    ctx.letterSpacing = '0px';
    ctx.restore();
  };

  if (data.mode === 'both') {
    const end1 = drawEventSection(
      344,
      'Event I • Nikaah & Baraat Ceremony',
      `${data.baraat.day}, ${data.baraat.dateFormatted} • Dinner ${data.baraat.time}`,
      data.baraat.programme,
      data.baraat.hallName,
      `${data.baraat.address}, ${data.baraat.cityStatePin}`,
      `Nikaah-E-Masnoonah: ${data.baraat.nikahVenue} (${data.baraat.nikahTime})`,
    );

    const end2 = drawEventSection(
      end1 + 36,
      'Event II • Tuaam-e-Walima Reception',
      `${data.walima.day}, ${data.walima.dateFormatted} • Dinner ${data.walima.time}`,
      data.walima.programme,
      data.walima.hallName,
      `${data.walima.address}, ${data.walima.cityStatePin}`,
    );

    // Sleek Bottom Hospitality Banner (fills gap cleanly)
    const bannerY = Math.max(end2 + 34, 1370);
    ctx.save();
    ctx.fillStyle = `${theme.gold}14`;
    ctx.strokeStyle = `${theme.gold}70`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cx - 450, bannerY, 900, 118, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 16px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText('✦ HOSPITALITY & LIVE DIRECTIONS ✦', cx, bannerY + 40);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "italic 500 19.5px 'Playfair Display', serif";
    ctx.fillText(
      'Insha Allah to be as per programme • Tap Google Maps on the web card for live directions',
      cx,
      bannerY + 80,
    );
    ctx.restore();
  } else if (data.mode === 'baraat') {
    const end1 = drawEventSection(
      354,
      'Nikaah & Baraat Celebration',
      `${data.baraat.day}, ${data.baraat.dateFormatted} • Dinner ${data.baraat.time}`,
      [
        { time: 'Baad Namaz-e-Asar', title: `${data.baraat.nikahLabel} — ${data.baraat.nikahVenue}` },
        { time: '9:00 PM', title: 'Departure of Baraat & Reception' },
        { time: 'Baad Namaz-e-Esha', title: `Wedding Dinner — ${data.baraat.hallName}` },
      ],
      data.baraat.hallName,
      `${data.baraat.address}, ${data.baraat.cityStatePin}`,
      `Nikaah Masjid: ${data.baraat.nikahVenue} (After Namaz-e-Asr)`,
      58,
    );

    drawHospitalityBox(
      end1 + 42,
      1465 - (end1 + 42),
      '✦ HOSPITALITY, MASJID & DIRECTIONS ✦',
      [
        'Guests are warmly requested to grace the sacred Nikaah-E-Masnoonah at Azizia Masjid after Namaz-e-Asr, followed by the joyful arrival of the Baraat and Wedding Dinner at Alisha Ashiyana.',
        'For convenience, Alisha Ashiyana is located at 24, Sir Syed Ahmed Road, Kolkata-700 014. Your presence and heartfelt du’as will make this evening truly memorable.',
      ],
      `GUEST PASS • ${data.guestDisplay.toUpperCase()} • INSHA ALLAH`,
    );
  } else {
    // Walima ONLY
    const end1 = drawEventSection(
      362,
      'Tuaam-e-Walima Reception',
      `${data.walima.day}, ${data.walima.dateFormatted} • Dinner ${data.walima.time}`,
      data.walima.programme,
      data.walima.hallName,
      `${data.walima.address}, ${data.walima.cityStatePin}`,
      'Dinner Served at 9:00 PM • Dedicated Family & Guest Seating',
      62,
    );

    drawHospitalityBox(
      end1 + 44,
      1465 - (end1 + 44),
      '✦ WARM WELCOME & HOSPITALITY ✦',
      [
        'Mr. & Mrs. Meraj Khalid and family look forward to welcoming you with warmth and gratitude at Gulshan Hall, 81/1 Tiljala Road (E M Bypass 1st Crossing), Topsia, Kolkata-700 046.',
        'Reception & Tuaam-e-Walima dinner commence at 9:00 PM on Monday, 4th January 2027. Kindly bless the newlyweds with your gracious presence.',
      ],
      `GUEST PASS • ${data.guestDisplay.toUpperCase()} • INSHA ALLAH`,
    );
  }

  // Page 2 Footer Ribbon
  ctx.save();
  ctx.fillStyle = theme.goldDeep;
  ctx.font = "italic 600 19.5px 'Playfair Display', serif";
  ctx.fillText(
    'Insha Allah to be as per programme • Awaiting your gracious presence',
    cx,
    1546,
  );
  ctx.restore();

  return canvas;
}

/**
 * PAGE 3: Family Compliments, R.S.V.P. & Keepsake Blessing
 */
export function renderPage3BlessingsCanvas(
  data: ResolvedInvitationContent,
  theme: CardThemePalette,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;
  const cx = CARD_W / 2;

  drawRoyalCardFrame(ctx, theme);
  ctx.textAlign = 'center';

  // Header
  ctx.save();
  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 18px 'Cinzel', serif";
  ctx.letterSpacing = '2.5px';
  ctx.fillText('✦ FAMILY BLESSINGS, R.S.V.P. & KEEPSAKE ✦', cx, 198);
  ctx.restore();

  drawGoldFoilCalligraphy(
    ctx,
    'Blessings & R.S.V.P.',
    cx,
    270,
    "'Great Vibes', 'Playfair Display', cursive",
    78,
    theme,
    SAFE_W,
  );

  drawArabesqueDivider(ctx, cx, 304, 230, theme);

  // 1. Prophetic Marital Du'a Plaque
  ctx.save();
  ctx.fillStyle = theme.surfaceTint;
  ctx.strokeStyle = `${theme.gold}90`;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.roundRect(cx - 450, 330, 900, 194, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 17px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ PROPHETIC MARITAL PRAYER ✦', cx, 366);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textPrimary;
  ctx.font = "italic 700 24px 'Playfair Display', serif";
  drawCenteredWrappedText(
    ctx,
    '“Barakallahu laka wa baraka ‘alaika wa jama‘a bainakuma fee khair.”',
    cx,
    408,
    830,
    30,
    2,
  );

  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 19px 'Noto Serif', serif";
  drawCenteredWrappedText(
    ctx,
    'May Allah bless you, shower His blessings upon you, and unite you both in goodness.',
    cx,
    472,
    830,
    26,
    2,
  );
  ctx.restore();

  // 2. Dynamic Family Compliments & RSVP Card (zero orphaned bullets, dynamic RSVP height)
  const drawFamilyRsvpCard = (
    y: number,
    label: string,
    parents: string,
    addressLine: string,
    phoneLine: string | undefined,
    rsvpLabel: string,
    rsvpBody: string,
    rsvpFooter?: string,
  ): number => {
    ctx.save();
    ctx.font = "500 18px 'Noto Serif', serif";
    const addrLines = wrapTextLines(ctx, addressLine, 820, 2);

    ctx.font = "600 19px 'Noto Serif', serif";
    const rsvpLines = wrapTextLines(ctx, rsvpBody, 790, 4);

    const addrH = addrLines.length * 25;
    const phoneH = phoneLine ? 28 : 0;
    const rsvpBoxH = 44 + rsvpLines.length * 27 + (rsvpFooter ? 34 : 14);
    const headerToAddrY = 108;
    const rsvpBoxY = y + headerToAddrY + addrH + phoneH + 10;
    const totalH = rsvpBoxY - y + rsvpBoxH + 16;

    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}90`;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(cx - 450, y, 900, totalH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 17px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText(label.toUpperCase(), cx, y + 36);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 30px 'Playfair Display', serif";
    ctx.fillText(parents, cx, y + 76);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 18px 'Noto Serif', serif";
    addrLines.forEach((line, idx) => {
      ctx.fillText(line, cx, y + headerToAddrY + idx * 25);
    });

    if (phoneLine) {
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "700 18px 'Noto Serif', serif";
      ctx.fillText(phoneLine, cx, y + headerToAddrY + addrH + 6);
    }

    // Dashed RSVP sub-box (snugly fits text + footer)
    ctx.fillStyle = `${theme.gold}12`;
    ctx.strokeStyle = `${theme.gold}70`;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.roundRect(cx - 420, rsvpBoxY, 840, rsvpBoxH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 16px 'Cinzel', serif";
    ctx.letterSpacing = '1.8px';
    ctx.fillText(rsvpLabel.toUpperCase(), cx, rsvpBoxY + 28);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "600 19px 'Noto Serif', serif";
    rsvpLines.forEach((line, idx) => {
      ctx.fillText(line, cx, rsvpBoxY + 58 + idx * 27);
    });

    if (rsvpFooter) {
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "italic 600 18px 'Playfair Display', serif";
      ctx.fillText(rsvpFooter, cx, rsvpBoxY + 58 + rsvpLines.length * 27 + 4);
    }
    ctx.restore();
    return y + totalH;
  };

  let afterFamiliesY = 550;

  if (data.mode === 'both') {
    // Full Groom Side + Full Bride Side
    const endGroom = drawFamilyRsvpCard(
      550,
      'With Best Compliments • Groom Side',
      data.groomFamily.parents,
      data.groomFamily.address,
      `Mob:\u00A0${data.groomFamily.phone.replace(/\s+/g, '\u00A0')}`,
      '✦ R.S.V.P. (Groom Family) ✦',
      data.groomFamily.rsvpNames,
      data.groomFamily.rsvpFooter,
    );

    afterFamiliesY = drawFamilyRsvpCard(
      endGroom + 24,
      'With Warm Regards • Bride Side',
      data.brideFamily.parents,
      data.brideFamily.address,
      undefined,
      '✦ R.S.V.P. (Bride Family) ✦',
      data.brideFamily.rsvpNames,
    );
  } else if (data.mode === 'baraat') {
    // Full Bride Side + Concise Groom Side
    const endBride = drawFamilyRsvpCard(
      556,
      'Hosted With Love • Bride Side',
      data.brideFamily.parents,
      data.brideFamily.address,
      undefined,
      '✦ R.S.V.P. (Bride Family) ✦',
      data.brideFamily.rsvpNames,
      'Cordially welcoming the Baraat & all cherished guests',
    );

    // Concise Groom-side Compliments
    const groomBoxY = endBride + 32;
    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}80`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 450, groomBoxY, 900, 178, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 16.5px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText('✦ WITH BEST COMPLIMENTS • GROOM SIDE ✦', cx, groomBoxY + 40);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 28px 'Playfair Display', serif";
    ctx.fillText(data.groomFamily.parents, cx, groomBoxY + 86);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 18px 'Noto Serif', serif";
    ctx.fillText(data.groomFamily.address, cx, groomBoxY + 120);

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Noto Serif', serif";
    ctx.fillText(
      `Mob:\u00A0${data.groomFamily.phone.replace(/\s+/g, '\u00A0')}`,
      cx,
      groomBoxY + 150,
    );
    ctx.restore();
    afterFamiliesY = groomBoxY + 178;
  } else {
    // Walima: Full Groom Side + Concise Bride Side
    const endGroom = drawFamilyRsvpCard(
      556,
      'With Best Compliments • Groom Side',
      data.groomFamily.parents,
      data.groomFamily.address,
      `Mob:\u00A0${data.groomFamily.phone.replace(/\s+/g, '\u00A0')}`,
      '✦ R.S.V.P. (Groom Family) ✦',
      data.groomFamily.rsvpNames,
      data.groomFamily.rsvpFooter,
    );

    const brideBoxY = endGroom + 32;
    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}80`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 450, brideBoxY, 900, 158, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 16.5px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText('✦ WARM REGARDS • BRIDE SIDE ✦', cx, brideBoxY + 40);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 26px 'Playfair Display', serif";
    ctx.fillText(`${data.brideFamily.parents} & Family`, cx, brideBoxY + 88);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 18px 'Noto Serif', serif";
    ctx.fillText(data.brideFamily.address, cx, brideBoxY + 124);
    ctx.restore();
    afterFamiliesY = brideBoxY + 158;
  }

  // 3. Keepsake Monogram Crest & Guest Pass Footer (centered gracefully in remaining space)
  const remainingCenterY = Math.max(afterFamiliesY + 100, Math.min(1365, (afterFamiliesY + 1560) / 2 - 42));
  const sealY = remainingCenterY;

  ctx.save();
  // Outer scalloped / double royal crest ring
  ctx.fillStyle = theme.surfaceTint;
  ctx.beginPath();
  ctx.arc(cx, sealY, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(cx, sealY, 68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `${theme.gold}88`;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(cx, sealY, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Monogram neatly fitted inside the inner r=58 circle (never touches ring!)
  ctx.fillStyle = theme.goldDeep;
  const monoText = 'H & Z';
  const monoSize = fitFontToWidth(
    ctx,
    monoText,
    (s) => `400 ${s}px 'Great Vibes', 'Playfair Display', cursive`,
    84,
    38,
    24,
  );
  ctx.font = `400 ${monoSize}px 'Great Vibes', 'Playfair Display', cursive`;
  ctx.textBaseline = 'middle';
  ctx.fillText(monoText, cx, sealY + 3);
  ctx.textBaseline = 'alphabetic';

  const guestFooterText = `✦ EXCLUSIVELY FOR ${data.guestDisplay.toUpperCase()} ✦`;
  const footerFontSize = fitFontToWidth(
    ctx,
    guestFooterText,
    (s) => `700 ${s}px 'Cinzel', serif`,
    SAFE_W - 20,
    17,
    11,
  );
  ctx.fillStyle = theme.goldDeep;
  ctx.font = `700 ${footerFontSize}px 'Cinzel', serif`;
  ctx.letterSpacing = footerFontSize >= 14 ? '2px' : '0.8px';
  const afterFooter = drawCenteredWrappedText(
    ctx,
    guestFooterText,
    cx,
    sealY + 108,
    SAFE_W - 20,
    24,
    2,
  );
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 19.5px 'Playfair Display', serif";
  ctx.fillText(
    'Your gracious presence and heartfelt prayers are our greatest treasures.',
    cx,
    afterFooter + 16,
  );
  ctx.restore();

  return canvas;
}

/**
 * Renders all 3 high-resolution heirloom wedding card pages matching the online website 1:1.
 */
export async function renderWeddingSuiteCanvases(
  invitation: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): Promise<HTMLCanvasElement[]> {
  await ensureFontsLoaded();
  const data = resolveInvitationContent(invitation);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];

  return [
    renderPage1InvitationCanvas(data, theme),
    renderPage2ProgrammeCanvas(data, theme),
    renderPage3BlessingsCanvas(data, theme),
  ];
}

/**
 * Backward-compatible single canvas export (returns Page 1)
 */
export async function renderWeddingCardCanvas(
  invitation: InvitationPublicView,
  _scale: number = 2,
  themeId: CardThemeId = 'royal-ivory',
): Promise<HTMLCanvasElement> {
  await ensureFontsLoaded();
  const data = resolveInvitationContent(invitation);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];
  return renderPage1InvitationCanvas(data, theme);
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality = 0.94): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Canvas blob generation failed'));
        else resolve(blob);
      },
      'image/jpeg',
      quality,
    );
  });
}

/**
 * Generates the multi-page PDF Blob (useful for both download and automated verification).
 */
export async function buildWeddingSuitePdfBlob(
  invitation: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): Promise<Blob> {
  const canvases = await renderWeddingSuiteCanvases(invitation, themeId);
  const pages: PdfPageInput[] = await Promise.all(
    canvases.map(async (c) => {
      const blob = await canvasToJpegBlob(c, 0.94);
      const buffer = await blob.arrayBuffer();
      return {
        jpegBytes: new Uint8Array(buffer),
        width: c.width,
        height: c.height,
      };
    }),
  );

  return createMultiPagePdfFromJpegs(pages);
}

/**
 * Downloads high-resolution 3-page PDF keepsake card suite.
 */
export async function downloadCardAsPdf(
  invitation: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): Promise<void> {
  const pdfBlob = await buildWeddingSuitePdfBlob(invitation, themeId);
  const url = URL.createObjectURL(pdfBlob);
  const a = document.createElement('a');
  const cleanName = (invitation.guestName || 'Honored_Guest').replace(/[^a-zA-Z0-9]/g, '_');
  a.href = url;
  a.download = `Wedding_Invitation_${(invitation.eventType || 'both').toUpperCase()}_${cleanName}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

/**
 * Downloads a crisp full-suite JPG sheet containing all 3 cards stacked cleanly.
 */
export async function downloadCardAsJpg(
  invitation: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): Promise<void> {
  const canvases = await renderWeddingSuiteCanvases(invitation, themeId);
  const theme = CARD_THEMES[themeId] || CARD_THEMES['royal-ivory'];
  const gap = 36;
  const pad = 28;
  const composite = document.createElement('canvas');
  composite.width = CARD_W + pad * 2;
  composite.height = canvases.length * CARD_H + (canvases.length - 1) * gap + pad * 2;

  const ctx = composite.getContext('2d')!;
  ctx.fillStyle = theme.stageAccent;
  ctx.fillRect(0, 0, composite.width, composite.height);

  canvases.forEach((pageCanvas, idx) => {
    const y = pad + idx * (CARD_H + gap);
    ctx.drawImage(pageCanvas, pad, y);
  });

  const blob = await canvasToJpegBlob(composite, 0.93);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const cleanName = (invitation.guestName || 'Honored_Guest').replace(/[^a-zA-Z0-9]/g, '_');
  a.href = url;
  a.download = `Wedding_Suite_${(invitation.eventType || 'both').toUpperCase()}_${cleanName}.jpg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
