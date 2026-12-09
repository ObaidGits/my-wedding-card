# Royal Wedding Envelope Page — Premium Visual Reconstruction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

## Overview

Completely redesign and reconstruct the Royal Wedding Invitation Envelope page (`apps/guest-web`) to achieve an authentic, luxurious, museum-grade Islamic wedding experience matching the target desktop (`media_1794829929921_ed06d6a8.jpg`) and mobile (`media_1794829929906_7d4e2e08.jpg`) references.

## Key Principles & Invariants

1. **Never flatten the entire page into one image**: The page remains a responsive, interactive React application with dynamic text (guest names, couple names), 3D envelope fold, interactive wax seal & button, audio toggle, and fullscreen control.
2. **Hybrid Asset Architecture**: Use high-resolution, isolated, transparent decorative assets (photographic jasmine blossoms, antique brass lanterns with glowing flames, draped silk dupatta, embossed flap relief, satin ribbon tails, molten wax seal) rather than primitive 5-circle CSS/SVG shapes.
3. **No Visual Seams or Glaring Vectors**: Eliminate arbitrary overlapping wireframe lines, fake white diagonal gradient polygon "sunbeams", and harsh horizontal floor borders.
4. **Mobile-First**: Precision-calibrated responsive layout across 320px–430px mobile viewports up to 1920px desktop.

---

## Tasks

- [ ] **Task 1: High-Fidelity Asset Pipeline & Extraction**
  - Extract and generate isolated transparent assets from reference sources with smooth alpha matting:
    - `floral_top_left.png` (white blooming jasmine with golden stamens & leaves)
    - `floral_bottom_right.png` (jasmine sprig on marble with natural shadows)
    - `lantern_hanging.png` (antique brass pierced lantern with chain & warm candle flame)
    - `table_fanoos_silk.png` (Moroccan brass dome Fanoos + draped cream/gold silk dupatta)
    - `envelope_flap_embossed.png` (bas-relief botanical leafy vines for triangular flap)
    - `wax_seal_base.png` (carmine ruby wax seal with molten edge, raised lip & gold laurel wreath)
    - `ribbon_tails.png` (satin gold ribbon swallowtail tails with natural curves)
    - `palace_backdrop.png` & `marble_floor.png` / architectural layers
  - Verify every asset with image inspection for transparency, edge sharpness, and lack of clipping halos.

- [ ] **Task 2: Architectural Background & Palace Setting**
  - Reconstruct `IslamicArch.tsx`, `wedding-stage.css`, and `decorations.css`:
    - Remove the fake white diagonal polygon ray.
    - Implement a rich, authentic Moorish multi-foil arch with stepped architectural molding and gold gilded chamfers.
    - Add subtle jaali geometric lattice on side pillars.
    - Eliminate the harsh horizontal border seam; blend the deep emerald wall into the polished green marble floor with soft reflection.

- [ ] **Task 3: Botanical & Lantern Decorations**
  - Reconstruct `FloralDecorations.tsx`:
    - Replace primitive SVG 5-circle flowers with the high-resolution photographic jasmine arrangements.
    - Implement responsive positioning for top-left arch cluster and bottom-right marble cluster.
  - Reconstruct `HangingLantern.tsx`:
    - Integrate the detailed antique brass lantern with delicate suspension chain and incandescent flame.
    - Soft pendular sway and pulsating warm candlelight aura.
  - Reconstruct `TableSetting.tsx`:
    - Implement the authentic Fanoos lantern and draped silk dupatta with candle glow on the marble floor.
    - Ensure correct scaling on mobile (not oversized, never obscuring footer or envelope).

- [ ] **Task 4: Envelope, Satin Ribbon & Wax Seal Re-Architecture**
  - Reconstruct `EnvelopeBody.tsx`:
    - Rich emerald leatherette material with subtle texture, double gold border, and gold corner filigrees.
  - Reconstruct `EnvelopeFlap.tsx`:
    - 3D triangular flap with genuine embossed bas-relief leafy vines, beveled gold edge, and 3D folding transform (`rotateX(-175deg)`).
  - Reconstruct `GoldRibbon.tsx`:
    - Wide champagne-gold satin ribbon band with silky specular multi-stop gradient + realistic draping swallowtail tails.
  - Reconstruct `WaxSeal.tsx`:
    - Carmine ruby molten wax seal with irregular sculpted perimeter, glossy lip, gold laurel wreath, and dynamic HTML "H&Z" text layered cleanly.
    - Interactive tactile press state and release animation.
  - Reconstruct `GuestGreeting.tsx`:
    - Notched vintage gold cartouche plaque with dynamic HTML guest greeting text.
  - Reconstruct `EnvelopeButton.tsx`:
    - Illuminated pill CTA with hand tap icon, champagne gradient, and warm golden bloom.

- [ ] **Task 5: Header, Footer & UI Controls Polish**
  - Reconstruct `WeddingHeading.tsx`:
    - Gold Thuluth Bismillah, "— THE WEDDING CELEBRATION OF —", and italic serif couple names ("Hafsha & Zeeshan") with ornamental arabesque divider.
  - Reconstruct `WeddingFooter.tsx`:
    - Gold blessings inscription cleanly reflected on the marble dais.
  - Verify `AudioControl.tsx` & `FullscreenControl.tsx`:
    - Minimal circular glassmorphic controls with gold Lucide icons (`Music2`, `Volume2`, `VolumeX`, `Maximize2`, `Minimize2`).

- [ ] **Task 6: Interactive 3D Unboxing & Transition Flow**
  - Connect full ceremonial unboxing sequence:
    - Wax seal press -> Seal burst/fade -> Ribbon parting -> 3D Flap rotation -> Keepsake card sliding emergence -> Soaring reveal.
  - Ensure replay, skip intro, touch responsiveness on mobile, and reduced-motion fallback.

- [ ] **Task 7: Comprehensive Multi-Viewport Visual Testing & Verification**
  - Run Playwright automated browser tests capturing screenshots at:
    - Mobile: 320px, 360px, 375px, 390px, 414px, 430px.
    - Tablet: 768px.
    - Desktop: 1440px, 1920px.
  - Verify exit codes: `pnpm typecheck`, `pnpm test`, `pnpm build`.
  - Critically evaluate rendered output against target references.

- [ ] **Task 8: Final Audit Documentation**
  - Create `docs/audits/ENVELOPE_VISUAL_QUALITY_OVERHAUL_AUDIT.md` covering all 15 required sections.
