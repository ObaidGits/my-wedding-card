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
    parts.push(
      makeObj(cntObjNum, `<< /Length ${contentBytes.length} >>\nstream\n${contentStream}endstream`),
    );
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
const SAFE_W = 940; // Strictly inset inside the inner arch hairlines while maximizing printable area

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
    const words = para
      .trim()
      .split(/[ \t]+/)
      .filter(Boolean);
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

  const grad = ctx.createLinearGradient(
    x - 320,
    y - fittedSize * 0.6,
    x + 320,
    y + fittedSize * 0.3,
  );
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
      if (
        gx > ARCH_X + 20 &&
        gx < ARCH_X + ARCH_W - 20 &&
        gy > ARCH_Y + 120 &&
        gy < ARCH_Y + ARCH_H - 20
      ) {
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
  ctx.font = "700 21px 'Cinzel', serif";
  ctx.letterSpacing = '2.2px';
  const textW = ctx.measureText(text.toUpperCase()).width;
  const pillW = Math.min(SAFE_W, textW + 88);
  const pillH = 48;

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 24);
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
  ctx.font = "700 42px 'Noto Naskh Arabic', serif";
  ctx.fillText(data.wording.bismillahArabic, cx, 198);

  ctx.font = "italic 600 22px 'Playfair Display', 'Noto Serif', serif";
  ctx.fillStyle = theme.textMuted;
  drawCenteredWrappedText(ctx, `✦  ${data.wording.bismillahEnglish}  ✦`, cx, 242, SAFE_W, 28, 2);
  ctx.restore();

  drawArabesqueDivider(ctx, cx, 276, 250, theme);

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
  drawPillBadge(ctx, cx, 328, data.eventBadgeTitle, badgeBg, badgeTxt, `${theme.gold}AA`);

  // 3. Hosting Father(s) & Invitation Paragraph
  ctx.save();
  ctx.fillStyle = theme.textPrimary;
  ctx.letterSpacing = '0.9px';
  const hostUpper = data.hostingHeader.toUpperCase();
  const hostMaxStart = data.mode === 'both' ? 29 : 34;
  const hostSize = fitFontToWidth(
    ctx,
    hostUpper,
    (s) => `700 ${s}px 'Cinzel', serif`,
    SAFE_W,
    hostMaxStart,
    20,
  );
  ctx.font = `700 ${hostSize}px 'Cinzel', serif`;
  let introStartY = 442;
  if (ctx.measureText(hostUpper).width <= SAFE_W) {
    ctx.fillText(hostUpper, cx, 400);
  } else {
    ctx.font = "700 24px 'Cinzel', serif";
    const afterHostY = drawCenteredWrappedText(ctx, hostUpper, cx, 392, SAFE_W, 30, 2);
    introStartY = Math.max(442, afterHostY + 6);
  }
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 24.5px 'Playfair Display', 'Noto Serif', serif";
  const afterIntroY = drawCenteredWrappedText(
    ctx,
    data.hostingIntro,
    cx,
    introStartY,
    SAFE_W - 30,
    33,
    3,
  );
  ctx.restore();

  // 4. Personalized Guest Plaque (Exclusively Presented To — scales & wraps cleanly for 80+ char names)
  const plaqueY = Math.max(516, afterIntroY + 14);
  const plaqueW = 880;

  ctx.save();
  ctx.font = "700 50px 'Playfair Display', 'Noto Serif', serif";
  const fitsSingleLine = ctx.measureText(data.guestDisplay).width <= plaqueW - 80;
  let guestFontSize = 50;
  let guestLines: string[] = [data.guestDisplay];
  if (fitsSingleLine) {
    guestFontSize = 50;
  } else {
    const fitted = fitFontToWidth(
      ctx,
      data.guestDisplay,
      (s) => `700 ${s}px 'Playfair Display', 'Noto Serif', serif`,
      plaqueW - 80,
      50,
      28,
    );
    ctx.font = `700 ${fitted}px 'Playfair Display', 'Noto Serif', serif`;
    if (ctx.measureText(data.guestDisplay).width <= plaqueW - 80) {
      guestFontSize = fitted;
      guestLines = [data.guestDisplay];
    } else {
      guestFontSize = 29;
      ctx.font = `700 ${guestFontSize}px 'Playfair Display', 'Noto Serif', serif`;
      guestLines = wrapTextLines(ctx, data.guestDisplay, plaqueW - 80, 2);
    }
  }

  const nameBlockH = guestLines.length === 1 ? 60 : 80;
  const plaqueH = 56 + nameBlockH + (data.showAndFamily ? 42 : 18);

  ctx.fillStyle = theme.surfaceTint;
  ctx.strokeStyle = `${theme.gold}99`;
  ctx.lineWidth = 1.9;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.roundRect(cx - plaqueW / 2, plaqueY, plaqueW, plaqueH, 18);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 18.5px 'Cinzel', serif";
  ctx.letterSpacing = '3px';
  ctx.fillText('✦ EXCLUSIVELY PRESENTED TO ✦', cx, plaqueY + 38);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textPrimary;
  ctx.font = `700 ${guestFontSize}px 'Playfair Display', 'Noto Serif', serif`;
  if (guestLines.length === 1) {
    ctx.fillText(guestLines[0]!, cx, plaqueY + 100);
  } else {
    guestLines.forEach((line, idx) => {
      ctx.fillText(line, cx, plaqueY + 84 + idx * 36);
    });
  }

  if (data.showAndFamily) {
    const famY = plaqueY + 56 + nameBlockH + 14;
    ctx.strokeStyle = `${theme.gold}99`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 116, famY - 6);
    ctx.lineTo(cx - 60, famY - 6);
    ctx.moveTo(cx + 60, famY - 6);
    ctx.lineTo(cx + 116, famY - 6);
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "italic 600 24px 'Playfair Display', serif";
    ctx.fillText('& Family', cx, famY);
  }
  ctx.restore();

  // 5. Couple Names Centerpiece
  const coupleStartY = plaqueY + plaqueH + 92;

  const firstPerson =
    data.mode === 'baraat'
      ? {
          name: data.couple.brideFullName,
          line: `D/o ${data.brideFamily.fatherName} • ${data.brideFamily.address}`,
        }
      : {
          name: data.couple.groomFullName,
          line: `S/o ${data.groomFamily.fatherName} • ${data.groomFamily.address}`,
        };

  const secondPerson =
    data.mode === 'baraat'
      ? {
          name: data.couple.groomFullName,
          line: `S/o ${data.groomFamily.fatherName} • ${data.groomFamily.shortAddress}`,
        }
      : data.mode === 'walima'
        ? {
            name: data.couple.brideFullName,
            line: `D/o ${data.brideFamily.fatherName} • ${data.brideFamily.shortAddress}`,
          }
        : {
            name: data.couple.brideFullName,
            line: `D/o ${data.brideFamily.fatherName} • ${data.brideFamily.address}`,
          };

  drawGoldFoilCalligraphy(
    ctx,
    firstPerson.name,
    cx,
    coupleStartY,
    "'Great Vibes', 'Playfair Display', cursive",
    96,
    theme,
    SAFE_W,
  );

  ctx.save();
  ctx.fillStyle = theme.textSecondary;
  ctx.font = "600 21.5px 'Noto Serif', Georgia, serif";
  const afterLine1 = drawCenteredWrappedText(
    ctx,
    firstPerson.line,
    cx,
    coupleStartY + 46,
    SAFE_W - 20,
    29,
    2,
  );
  ctx.restore();

  // Ornamental "weds" crest
  const wedsY = afterLine1 + 36;
  ctx.save();
  ctx.strokeStyle = `${theme.gold}A5`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 150, wedsY - 9);
  ctx.lineTo(cx - 54, wedsY - 9);
  ctx.moveTo(cx + 54, wedsY - 9);
  ctx.lineTo(cx + 150, wedsY - 9);
  ctx.stroke();

  ctx.fillStyle = theme.gold;
  ctx.beginPath();
  ctx.arc(cx - 156, wedsY - 9, 2.8, 0, Math.PI * 2);
  ctx.arc(cx + 156, wedsY - 9, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "italic 600 34px 'Playfair Display', serif";
  ctx.fillText('weds', cx, wedsY);
  ctx.restore();

  const secondNameY = wedsY + 86;
  drawGoldFoilCalligraphy(
    ctx,
    secondPerson.name,
    cx,
    secondNameY,
    "'Great Vibes', 'Playfair Display', cursive",
    96,
    theme,
    SAFE_W,
  );

  ctx.save();
  ctx.fillStyle = theme.textSecondary;
  ctx.font = "600 21.5px 'Noto Serif', Georgia, serif";
  const afterLine2 = drawCenteredWrappedText(
    ctx,
    secondPerson.line,
    cx,
    secondNameY + 46,
    SAFE_W - 20,
    29,
    2,
  );
  ctx.restore();

  // 6. Sacred Quranic Verse / Bride Quote (tightly balanced above footer panel)
  const verseDividerY = afterLine2 + 34;
  drawArabesqueDivider(ctx, cx, verseDividerY, 230, theme);

  ctx.save();
  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 23.5px 'Playfair Display', 'Noto Serif', serif";
  const verseText =
    data.mode === 'baraat' ? data.wording.brideQuote.replace('\n', ' ') : data.wording.quranicVerse;
  const afterVerseY = drawCenteredWrappedText(
    ctx,
    verseText,
    cx,
    verseDividerY + 38,
    SAFE_W - 36,
    32,
    3,
  );

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 18px 'Cinzel', serif";
  ctx.letterSpacing = '2.4px';
  ctx.fillText(
    data.mode === 'baraat' ? '— WITH PRAYERS & WARM BLESSINGS —' : "— HOLY QUR'AN 30:21 —",
    cx,
    afterVerseY + 12,
  );
  ctx.letterSpacing = '0px';
  ctx.restore();

  // 7. Rich Summary Date & Venue Celebration Panel inside Arch (fills bottom harmoniously with balanced padding)
  const footerBoxY = Math.max(afterVerseY + 52, 1365);
  const footerBoxW = 940;
  const footerBoxH = data.mode === 'both' ? Math.min(220, 1608 - footerBoxY) : 196;

  ctx.save();
  ctx.fillStyle = theme.surfaceTint;
  ctx.strokeStyle = `${theme.gold}A5`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - footerBoxW / 2, footerBoxY, footerBoxW, footerBoxH, 18);
  ctx.fill();
  ctx.stroke();

  // Top accent header bar inside summary panel
  ctx.fillStyle = `${theme.gold}1E`;
  ctx.beginPath();
  ctx.roundRect(cx - footerBoxW / 2 + 14, footerBoxY + 12, footerBoxW - 28, 42, 10);
  ctx.fill();

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 18.5px 'Cinzel', serif";
  ctx.letterSpacing = '2.2px';
  if (data.mode === 'both') {
    ctx.fillText('✦ TWO AUSPICIOUS DAYS OF CELEBRATION ✦', cx, footerBoxY + 38);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 22.5px 'Playfair Display', serif";
    ctx.fillText(
      `Nikaah & Baraat: Sat, ${data.baraat.dateFormatted} • ${data.baraat.hallName}`,
      cx,
      footerBoxY + 86,
    );
    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 19px 'Noto Serif', serif";
    ctx.fillText(
      `Host: ${data.brideFamily.fatherName} • Nikaah ${data.baraat.nikahVenue} (${data.baraat.nikahTime})`,
      cx,
      footerBoxY + 114,
    );

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 22.5px 'Playfair Display', serif";
    ctx.fillText(
      `Tuaam-e-Walima: Mon, ${data.walima.dateFormatted} • ${data.walima.hallName}`,
      cx,
      footerBoxY + 152,
    );
    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 19px 'Noto Serif', serif";
    ctx.fillText(
      `Host: ${data.groomFamily.fatherName} • Dinner ${data.walima.time} • ${data.walima.address}`,
      cx,
      footerBoxY + 180,
    );
  } else {
    const ev = data.mode === 'walima' ? data.walima : data.baraat;
    ctx.fillText(
      `✦ ${ev.day.toUpperCase()} • ${ev.dateFormatted.toUpperCase()} • ${ev.time} ✦`,
      cx,
      footerBoxY + 38,
    );
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 31px 'Playfair Display', serif";
    ctx.fillText(ev.hallName, cx, footerBoxY + 92);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "600 20.5px 'Noto Serif', serif";
    ctx.fillText(`${ev.address}, ${ev.cityStatePin}`, cx, footerBoxY + 128);

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "italic 600 19.5px 'Playfair Display', serif";
    ctx.fillText(
      data.mode === 'baraat'
        ? `Nikaah at ${data.baraat.nikahVenue} (${data.baraat.nikahTime}) • Hosted by ${data.brideFamily.fatherName}`
        : `Hosted by ${data.groomFamily.fatherName} • Awaiting your gracious presence`,
      cx,
      footerBoxY + 166,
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
  ctx.font = "700 19px 'Cinzel', serif";
  ctx.letterSpacing = '2.4px';
  ctx.fillText('✦ CELEBRATION ITINERARY & VENUE GUIDE ✦', cx, 192);
  ctx.restore();

  drawGoldFoilCalligraphy(
    ctx,
    data.mode === 'both' ? 'Programme & Venues' : 'Programme & Venue',
    cx,
    262,
    "'Great Vibes', 'Playfair Display', cursive",
    82,
    theme,
    SAFE_W,
  );

  // Personalized Guest & Father Host Ribbon on Page 2 (clear of descending loops)
  ctx.save();
  const passText = `Prepared for ${data.guestDisplay}  •  Host: ${data.hostingHeader}`;
  const passSize = fitFontToWidth(
    ctx,
    passText,
    (s) => `600 ${s}px 'Playfair Display', serif`,
    SAFE_W - 20,
    22,
    15,
  );
  ctx.fillStyle = theme.textSecondary;
  ctx.font = `600 ${passSize}px 'Playfair Display', serif`;
  ctx.fillText(passText, cx, 314);
  ctx.restore();

  drawArabesqueDivider(ctx, cx, 340, 250, theme);

  const drawEventSection = (
    boxY: number,
    badge: string,
    dayDate: string,
    programme: Array<{ time: string; title: string }>,
    hallName: string,
    addressLine: string,
    extraNote?: string,
    rowStep: number = 52,
  ) => {
    const boxW = 940;
    const leftX = cx - boxW / 2;
    const rowsH = programme.length * rowStep;
    const venuePanelH = extraNote ? 156 : 126;
    const boxH = 114 + rowsH + 18 + venuePanelH + 22;

    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}99`;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(leftX, boxY, boxW, boxH, 20);
    ctx.fill();
    ctx.stroke();

    // Inner subtle top accent bar
    ctx.fillStyle = `${theme.gold}20`;
    ctx.beginPath();
    ctx.roundRect(leftX + 14, boxY + 12, boxW - 28, 76, 12);
    ctx.fill();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 19px 'Cinzel', serif";
    ctx.letterSpacing = '1.8px';
    const fittedBadge = fitFontToWidth(
      ctx,
      badge.toUpperCase(),
      (s) => `700 ${s}px 'Cinzel', serif`,
      boxW - 48,
      19,
      13,
    );
    ctx.font = `700 ${fittedBadge}px 'Cinzel', serif`;
    ctx.fillText(badge.toUpperCase(), cx, boxY + 38);

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 24px 'Playfair Display', serif";
    ctx.letterSpacing = '0.4px';
    ctx.fillText(dayDate, cx, boxY + 72);
    ctx.letterSpacing = '0px';

    // Programme Rows
    let rowY = boxY + 122;
    programme.forEach((item, idx) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "700 20.5px 'Cinzel', serif";
      ctx.fillText(item.time, leftX + 34, rowY);

      ctx.textAlign = 'right';
      ctx.fillStyle = theme.textPrimary;
      const titleSize = fitFontToWidth(
        ctx,
        item.title,
        (s) => `600 ${s}px 'Playfair Display', 'Noto Serif', serif`,
        500,
        23,
        16,
      );
      ctx.font = `600 ${titleSize}px 'Playfair Display', 'Noto Serif', serif`;
      ctx.fillText(item.title, leftX + boxW - 34, rowY);

      if (idx < programme.length - 1) {
        ctx.strokeStyle = `${theme.gold}55`;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(leftX + 34, rowY + 20);
        ctx.lineTo(leftX + boxW - 34, rowY + 20);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      rowY += rowStep;
    });

    // Venue Sub-Panel
    const venuePanelY = boxY + 114 + rowsH + 16;
    ctx.fillStyle = theme.paperInner;
    ctx.strokeStyle = `${theme.gold}88`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(leftX + 24, venuePanelY, boxW - 48, venuePanelH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 17px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText('✦ VENUE PAVILION ✦', cx, venuePanelY + 30);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 31px 'Playfair Display', serif";
    ctx.fillText(hallName, cx, venuePanelY + 72);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "600 20px 'Noto Serif', serif";
    drawCenteredWrappedText(ctx, addressLine, cx, venuePanelY + 104, boxW - 88, 26, 2);

    if (extraNote) {
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "italic 600 19px 'Playfair Display', serif";
      ctx.fillText(extraNote, cx, venuePanelY + 138);
    }

    ctx.restore();
    return boxY + boxH;
  };

  const drawHospitalityBox = (
    boxY: number,
    heading: string,
    bodyLines: string[],
    subNote: string,
  ) => {
    const boxW = 940;
    const leftX = cx - boxW / 2;
    const boxH = 385;
    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}88`;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(leftX, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 20px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText(heading, cx, boxY + 50);
    ctx.letterSpacing = '0px';

    let nextY = boxY + 100;
    ctx.fillStyle = theme.textSecondary;
    ctx.font = "italic 500 23px 'Playfair Display', 'Noto Serif', serif";
    for (const para of bodyLines) {
      nextY = drawCenteredWrappedText(ctx, para, cx, nextY, boxW - 76, 34, 4);
      nextY += 18;
    }

    drawArabesqueDivider(ctx, cx, boxY + boxH - 76, 180, theme);

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Cinzel', serif";
    ctx.letterSpacing = '1.6px';
    const fittedSub = fitFontToWidth(
      ctx,
      subNote,
      (s) => `700 ${s}px 'Cinzel', serif`,
      boxW - 60,
      18,
      12,
    );
    ctx.font = `700 ${fittedSub}px 'Cinzel', serif`;
    ctx.fillText(subNote, cx, boxY + boxH - 36);
    ctx.letterSpacing = '0px';
    ctx.restore();
    return boxY + boxH;
  };

  if (data.mode === 'both') {
    const end1 = drawEventSection(
      366,
      `Event I • Nikaah & Baraat (${data.brideFamily.fatherName})`,
      `${data.baraat.day}, ${data.baraat.dateFormatted} • Dinner ${data.baraat.time}`,
      data.baraat.programme,
      data.baraat.hallName,
      `${data.baraat.address}, ${data.baraat.cityStatePin}`,
      `Nikaah-E-Masnoonah: ${data.baraat.nikahVenue} (${data.baraat.nikahTime})`,
      50,
    );

    const end2 = drawEventSection(
      end1 + 28,
      `Event II • Tuaam-e-Walima (${data.groomFamily.fatherName})`,
      `${data.walima.day}, ${data.walima.dateFormatted} • Dinner ${data.walima.time}`,
      data.walima.programme,
      data.walima.hallName,
      `${data.walima.address}, ${data.walima.cityStatePin}`,
      undefined,
      50,
    );

    // Sleek Bottom Hospitality Banner (fills gap cleanly + displays Guest Name)
    const bannerY = Math.max(end2 + 26, 1385);
    ctx.save();
    ctx.fillStyle = `${theme.gold}18`;
    ctx.strokeStyle = `${theme.gold}80`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 470, bannerY, 940, 126, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Cinzel', serif";
    ctx.letterSpacing = '1.8px';
    ctx.fillText(`✦ INVITATION PASS FOR ${data.guestDisplay.toUpperCase()} ✦`, cx, bannerY + 44);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "italic 600 21px 'Playfair Display', serif";
    ctx.fillText(
      'Insha Allah to be as per programme • Tap Google Maps on the web card for live directions',
      cx,
      bannerY + 88,
    );
    ctx.restore();
  } else if (data.mode === 'baraat') {
    const end1 = drawEventSection(
      374,
      `Nikaah & Baraat • Hosted by ${data.brideFamily.fatherName}`,
      `${data.baraat.day}, ${data.baraat.dateFormatted} • Dinner ${data.baraat.time}`,
      data.baraat.programme,
      data.baraat.hallName,
      `${data.baraat.address}, ${data.baraat.cityStatePin}`,
      `Nikaah Masjid: ${data.baraat.nikahVenue} (${data.baraat.nikahTime})`,
      62,
    );

    drawHospitalityBox(
      end1 + 44,
      '✦ HOSPITALITY, MASJID & DIRECTIONS ✦',
      [
        `${data.brideFamily.fatherName} warmly requests all guests to grace the sacred Nikaah-E-Masnoonah at ${data.baraat.nikahVenue} (${data.baraat.nikahTime}), followed by the Baraat welcome & Dinner at ${data.baraat.hallName}.`,
        `Venue Address: ${data.baraat.address}, ${data.baraat.cityStatePin}. Your gracious presence and heartfelt prayers will illuminate this evening.`,
      ],
      `GUEST PASS • ${data.guestDisplay.toUpperCase()} • ${data.brideFamily.fatherName.toUpperCase()}`,
    );
  } else {
    // Walima ONLY
    const end1 = drawEventSection(
      374,
      `Tuaam-e-Walima • Hosted by ${data.groomFamily.fatherName}`,
      `${data.walima.day}, ${data.walima.dateFormatted} • Dinner ${data.walima.time}`,
      data.walima.programme,
      data.walima.hallName,
      `${data.walima.address}, ${data.walima.cityStatePin}`,
      `Dinner Served at ${data.walima.time} • Dedicated Family & Guest Seating`,
      66,
    );

    drawHospitalityBox(
      end1 + 48,
      '✦ WARM WELCOME & HOSPITALITY ✦',
      [
        `${data.groomFamily.fatherName} and family look forward to welcoming you with warmth and gratitude at ${data.walima.hallName}, ${data.walima.address}, ${data.walima.cityStatePin}.`,
        `Reception & Tuaam-e-Walima dinner commence at ${data.walima.time} on ${data.walima.day}, ${data.walima.dateFormatted}. Kindly bless the couple with your gracious presence.`,
      ],
      `GUEST PASS • ${data.guestDisplay.toUpperCase()} • ${data.groomFamily.fatherName.toUpperCase()}`,
    );
  }

  // Page 2 Footer Ribbon
  ctx.save();
  ctx.fillStyle = theme.goldDeep;
  ctx.font = "italic 600 21px 'Playfair Display', serif";
  ctx.fillText('Insha Allah to be as per programme • Awaiting your gracious presence', cx, 1575);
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
  ctx.font = "700 19px 'Cinzel', serif";
  ctx.letterSpacing = '2.4px';
  ctx.fillText('✦ FAMILY BLESSINGS, R.S.V.P. & KEEPSAKE ✦', cx, 192);
  ctx.restore();

  drawGoldFoilCalligraphy(
    ctx,
    'Blessings & R.S.V.P.',
    cx,
    264,
    "'Great Vibes', 'Playfair Display', cursive",
    82,
    theme,
    SAFE_W,
  );

  drawArabesqueDivider(ctx, cx, 302, 250, theme);

  // 1. Prophetic Marital Du'a Plaque
  ctx.save();
  ctx.fillStyle = theme.surfaceTint;
  ctx.strokeStyle = `${theme.gold}99`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - 470, 326, 940, 198, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.goldDeep;
  ctx.font = "700 18px 'Cinzel', serif";
  ctx.letterSpacing = '2px';
  ctx.fillText('✦ PROPHETIC MARITAL PRAYER ✦', cx, 364);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textPrimary;
  ctx.font = "italic 700 26px 'Playfair Display', serif";
  drawCenteredWrappedText(
    ctx,
    '“Barakallahu laka wa baraka ‘alaika wa jama‘a bainakuma fee khair.”',
    cx,
    408,
    860,
    32,
    2,
  );

  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 21px 'Noto Serif', serif";
  drawCenteredWrappedText(
    ctx,
    'May Allah bless you, shower His blessings upon you, and unite you both in goodness.',
    cx,
    474,
    860,
    28,
    2,
  );
  ctx.restore();

  // 2. Dynamic Family Compliments & RSVP Card (readable fonts + dynamic sizing)
  const drawFamilyRsvpCard = (
    y: number,
    label: string,
    fatherName: string,
    addressLine: string,
    phoneLine: string | undefined,
    rsvpLabel: string,
    rsvpBody: string,
    rsvpFooter?: string,
  ): number => {
    const boxW = 940;
    ctx.save();
    ctx.font = "500 20px 'Noto Serif', serif";
    const addrLines = wrapTextLines(ctx, addressLine, 860, 2);

    ctx.font = "600 20.5px 'Noto Serif', serif";
    const rsvpLines = wrapTextLines(ctx, rsvpBody, 830, 4);

    const addrH = addrLines.length * 28;
    const phoneH = phoneLine ? 32 : 0;
    const rsvpBoxH = 46 + rsvpLines.length * 29 + (rsvpFooter ? 36 : 16);
    const headerToAddrY = 114;
    const rsvpBoxY = y + headerToAddrY + addrH + phoneH + 12;
    const totalH = rsvpBoxY - y + rsvpBoxH + 18;

    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}99`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(cx - boxW / 2, y, boxW, totalH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText(label.toUpperCase(), cx, y + 38);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 33px 'Playfair Display', serif";
    ctx.fillText(fatherName, cx, y + 80);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 20px 'Noto Serif', serif";
    addrLines.forEach((line, idx) => {
      ctx.fillText(line, cx, y + headerToAddrY + idx * 28);
    });

    if (phoneLine) {
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "700 20px 'Noto Serif', serif";
      ctx.fillText(phoneLine, cx, y + headerToAddrY + addrH + 8);
    }

    // Dashed RSVP sub-box (snugly fits text + footer)
    ctx.fillStyle = `${theme.gold}14`;
    ctx.strokeStyle = `${theme.gold}75`;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.roundRect(cx - 440, rsvpBoxY, 880, rsvpBoxH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 17.5px 'Cinzel', serif";
    ctx.letterSpacing = '1.8px';
    ctx.fillText(rsvpLabel.toUpperCase(), cx, rsvpBoxY + 30);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "600 20.5px 'Noto Serif', serif";
    rsvpLines.forEach((line, idx) => {
      ctx.fillText(line, cx, rsvpBoxY + 62 + idx * 29);
    });

    if (rsvpFooter) {
      ctx.fillStyle = theme.goldDeep;
      ctx.font = "italic 600 19.5px 'Playfair Display', serif";
      ctx.fillText(rsvpFooter, cx, rsvpBoxY + 62 + rsvpLines.length * 29 + 6);
    }
    ctx.restore();
    return y + totalH;
  };

  let afterFamiliesY = 550;

  if (data.mode === 'both') {
    // Full Bride Side (Baraat) + Full Groom Side (Walima)
    const endBride = drawFamilyRsvpCard(
      550,
      'Bride Side Host • Nikaah & Baraat',
      data.brideFamily.fatherName,
      data.brideFamily.address,
      undefined,
      '✦ R.S.V.P. (Bride Family) ✦',
      data.brideFamily.rsvpNames,
    );

    afterFamiliesY = drawFamilyRsvpCard(
      endBride + 24,
      'Groom Side Host • Tuaam-e-Walima',
      data.groomFamily.fatherName,
      data.groomFamily.address,
      `Mob:\u00A0${data.groomFamily.phone.replace(/\s+/g, '\u00A0')}`,
      '✦ R.S.V.P. (Groom Family) ✦',
      data.groomFamily.rsvpNames,
      data.groomFamily.rsvpFooter,
    );
  } else if (data.mode === 'baraat') {
    // Baraat ONLY: Strictly Bride's Father + Nikaah & Baraat Reminder
    const endBride = drawFamilyRsvpCard(
      558,
      'Hosted With Love • Bride’s Father',
      data.brideFamily.fatherName,
      data.brideFamily.address,
      undefined,
      '✦ R.S.V.P. (Bride Family) ✦',
      data.brideFamily.rsvpNames,
      'Cordially welcoming the Baraat & all cherished guests',
    );

    const summaryY = endBride + 32;
    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}88`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 470, summaryY, 940, 178, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText('✦ NIKAAH & BARAAT AT A GLANCE ✦', cx, summaryY + 42);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 28px 'Playfair Display', serif";
    ctx.fillText(
      `${data.baraat.day}, ${data.baraat.dateFormatted} • ${data.baraat.hallName}`,
      cx,
      summaryY + 88,
    );

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 20px 'Noto Serif', serif";
    ctx.fillText(
      `Nikaah at ${data.baraat.nikahVenue} (${data.baraat.nikahTime}) • Dinner at ${data.baraat.time}`,
      cx,
      summaryY + 124,
    );
    ctx.fillStyle = theme.goldDeep;
    ctx.font = "italic 600 19px 'Playfair Display', serif";
    ctx.fillText(`${data.baraat.address}, ${data.baraat.cityStatePin}`, cx, summaryY + 156);
    ctx.restore();
    afterFamiliesY = summaryY + 178;
  } else {
    // Walima ONLY: Strictly Groom's Father + Walima Reminder
    const endGroom = drawFamilyRsvpCard(
      558,
      'Hosted With Warmth • Groom’s Father',
      data.groomFamily.fatherName,
      data.groomFamily.address,
      `Mob:\u00A0${data.groomFamily.phone.replace(/\s+/g, '\u00A0')}`,
      '✦ R.S.V.P. (Groom Family) ✦',
      data.groomFamily.rsvpNames,
      data.groomFamily.rsvpFooter,
    );

    const summaryY = endGroom + 32;
    ctx.save();
    ctx.fillStyle = theme.surfaceTint;
    ctx.strokeStyle = `${theme.gold}88`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 470, summaryY, 940, 178, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.font = "700 18px 'Cinzel', serif";
    ctx.letterSpacing = '2px';
    ctx.fillText('✦ TUAAM-E-WALIMA AT A GLANCE ✦', cx, summaryY + 42);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = theme.textPrimary;
    ctx.font = "700 28px 'Playfair Display', serif";
    ctx.fillText(
      `${data.walima.day}, ${data.walima.dateFormatted} • ${data.walima.hallName}`,
      cx,
      summaryY + 88,
    );

    ctx.fillStyle = theme.textSecondary;
    ctx.font = "500 20px 'Noto Serif', serif";
    ctx.fillText(`Reception & Dinner at ${data.walima.time}`, cx, summaryY + 124);
    ctx.fillStyle = theme.goldDeep;
    ctx.font = "italic 600 19px 'Playfair Display', serif";
    ctx.fillText(`${data.walima.address}, ${data.walima.cityStatePin}`, cx, summaryY + 156);
    ctx.restore();
    afterFamiliesY = summaryY + 178;
  }

  // 3. Keepsake Monogram Crest & Guest Pass Footer (centered gracefully in remaining space)
  if (data.mode !== 'both') {
    drawArabesqueDivider(ctx, cx, afterFamiliesY + 58, 220, theme);
  }
  const remainingCenterY =
    data.mode === 'both'
      ? Math.max(afterFamiliesY + 90, Math.min(1385, (afterFamiliesY + 1575) / 2 - 44))
      : Math.max(afterFamiliesY + 155, Math.min(1340, (afterFamiliesY + 1575) / 2 - 22));
  const sealY = remainingCenterY;

  ctx.save();
  ctx.fillStyle = theme.surfaceTint;
  ctx.beginPath();
  ctx.arc(cx, sealY, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, sealY, 72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `${theme.gold}88`;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(cx, sealY, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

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

  const guestFooterText = `✦ KEEPSAKE FOR ${data.guestDisplay.toUpperCase()} ✦`;
  const footerFontSize = fitFontToWidth(
    ctx,
    guestFooterText,
    (s) => `700 ${s}px 'Cinzel', serif`,
    SAFE_W - 20,
    19.5,
    12,
  );
  ctx.fillStyle = theme.goldDeep;
  ctx.font = `700 ${footerFontSize}px 'Cinzel', serif`;
  ctx.letterSpacing = footerFontSize >= 15 ? '2px' : '0.8px';
  const afterFooter = drawCenteredWrappedText(
    ctx,
    guestFooterText,
    cx,
    sealY + 108,
    SAFE_W - 20,
    26,
    2,
  );
  ctx.letterSpacing = '0px';

  ctx.fillStyle = theme.textSecondary;
  ctx.font = "italic 500 21.5px 'Playfair Display', serif";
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

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/**
 * Downloads high-resolution 3-page PDF keepsake card suite.
 */
export async function downloadCardAsPdf(
  invitation: InvitationPublicView,
  themeId: CardThemeId = 'royal-ivory',
): Promise<void> {
  const pdfBlob = await buildWeddingSuitePdfBlob(invitation, themeId);
  const cleanName = (invitation.guestName || 'Honored_Guest').replace(/[^a-zA-Z0-9]/g, '_');
  triggerBlobDownload(
    pdfBlob,
    `Wedding_Invitation_${(invitation.eventType || 'both').toUpperCase()}_${cleanName}.pdf`,
  );
}

/**
 * Downloads a crisp full-suite image sheet (JPEG) containing all 3 cards stacked cleanly.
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
  const cleanName = (invitation.guestName || 'Honored_Guest').replace(/[^a-zA-Z0-9]/g, '_');
  triggerBlobDownload(
    blob,
    `Wedding_Invitation_Image_${(invitation.eventType || 'both').toUpperCase()}_${cleanName}.jpg`,
  );
}
