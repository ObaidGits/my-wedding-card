# Envelope Visual Quality Overhaul Audit & Architecture Report

## Royal Emerald Botanical Luxury Islamic Wedding Experience

**Project**: Royal Wedding Invitation Platform — Hafsha & Zeeshan  
**Component**: Guest Web Landing Page (`apps/guest-web`)  
**Design Direction**: Royal Emerald Botanical — Luxury Islamic Wedding  
**Target Viewport Priority**: Mobile-First (320px–430px) with Widescreen Desktop Parity (1440px–1920px)  
**Verification Date**: 2026-11-18  
**Status**: `RELEASE READY FOR DECLARED SCOPE`

---

## 1. Executive Summary

This audit documents the comprehensive visual and artistic reconstruction of the Royal Wedding Invitation Envelope landing page for **Hafsha & Zeeshan**.

The previous implementation relied on rudimentary CSS geometry and low-detail vector approximations (5-circle rotated petal blossoms, crude polygonal lanterns, stretched 2.1:1 envelope ratios leaving empty triangular wedges, and a jarring horizontal border splitting the palace wall from the floor). This resulted in an artificial, game-like appearance that failed to convey the grandeur of a luxury Islamic ceremony.

Following the **Royal Emerald Botanical** art direction, the entire landing page has been redesigned from first principles using a **hybrid asset architecture**:

- **Zero Flattened UI**: Dynamic HTML text, live 3D CSS transforms (`rotateX(-175deg)`), personalized guest plaque, and real-time interactive buttons are preserved.
- **Museum-Grade Visual Fidelity**: Isolated, high-resolution transparent assets for white Arabian jasmine bouquets, authentic pierced Moroccan/Mughal brass lanterns with glowing frosted glass and candlelight, 3D bas-relief botanical flap embossing, 24K gold satin swallowtail ribbon tails, and molten carmine ruby wax seal.
- **Architectural Harmony**: Authentic multi-foil Moorish palace archway with stepped gold moldings and recessed jaali lattice screen, polished dark green marble ground with reflection speculars, and seamless visual transitions.
- **Cross-Device Verification**: Rigorously verified across 10 viewports (320px iPhone SE, 360px Android, 375px iPhone Mini, 390px iPhone 14/15/16, 414px iPhone Plus, 430px iPhone 15 Pro Max, 768px iPad, 1024px Laptop, 1440px Desktop, and 1920px Widescreen) via Playwright automated browser screenshot captures. Zero horizontal overflow, zero layout breakage.

---

## 2. Problems Identified in the Original Implementation

| Defect Category          | Root Cause Analysis                                                                                                       | Visual Impact                                                                                     | Resolution                                                                                                                                                                                                                                                 |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Floral Artwork**       | Primitive SVG paths using rotated ellipses and repeated geometric circles.                                                | Looked like plastic vector clip-art rather than real botanical blooms.                            | Replaced with high-resolution isolated Arabian jasmine arrangements (`floral_top_left_clean.png` and `floral_bottom_right_clean.png`) with delicate petals, golden stamens, and deep green veined foliage.                                                 |
| **Lantern Construction** | Hardcoded SVG polygons, oversized bottom-left vector lantern with flat yellow gradients.                                  | Looked like a cartoon video game prop; lacked metallic luster and believable glass illumination.  | Replaced with authentic antique brass Moroccan lanterns with suspension chains, pierced jaali cutouts, glowing incandescent flames, and soft pendular sway (`lantern_hanging_clean.png` and `table_fanoos_silk_clean.png`).                                |
| **Envelope Body & Flap** | Stretched aspect ratio (2.1:1) causing 45° flap triangles to leave massive empty wedges; flat single-color background.    | Lacked physical substance and paper weight; resembled a flat web banner.                          | Calibrated aspect ratio to 1.55:1 (desktop) and 1.52:1 (mobile); applied high-res emerald leatherette texture tile (`envelope_leatherette_texture.png`) with double beveled gold stitching and relief flap embossing (`envelope_flap_embossed_clean.png`). |
| **Ribbon & Seal**        | Plain horizontal CSS gradient bar; flat rectangular tails; blurry vector wax seal with low-contrast lettering.            | Appeared fake and synthetic; lacked satin fabric drape and molten wax irregularity.               | Handcrafted 24K champagne-gold satin swallowtail ribbon tails with natural folds (`ribbon_tails_clean.png`) and carmine ruby molten wax seal with embossed gold laurel wreath and live HTML initials (`H&Z`).                                              |
| **Palace Background**    | Hardcoded `border-top: 1.2px solid` cutting horizontally across the canvas; chaotic overlapping gold arch curves.         | Jarring visual seam broke immersion; background felt disconnected from the foreground stationery. | Removed the border line; blended the wall into a polished dark green marble floor with specular reflections; streamlined Moorish archway with stepped gold moldings and jaali lattice screen.                                                              |
| **Unboxing Transition**  | Simultaneously faded both `wedding-stage-viewport` and `invitation-reveal-card` to `opacity: 0`, flashing a black screen. | Jarring visual discontinuity during card unboxing ceremony.                                       | Choreographed soaring transition: card emerges upward toward camera (`scale(1.12)`) while retaining opacity, and stage only dissolves in the final 200ms into `CardSuite3D`.                                                                               |

---

## 3. Final Aesthetic Direction

**Design System**: Royal Emerald Botanical — Luxury Islamic Wedding

```css
:root {
  --emerald-deep: #071d17; /* Royal deep emerald background velvet */
  --emerald-primary: #10392b; /* Leatherette envelope body core */
  --emerald-light: #1b5140; /* Ambient architectural wall sheen */
  --gold-antique: #b58b3b; /* Moorish arch moldings & filigree corners */
  --gold-champagne: #d9b96e; /* 24K silk satin ribbon & illuminated CTA */
  --ivory: #f8f1e5; /* Arabian jasmine petals & calligraphy highlights */
  --burgundy-wax: #781f2b; /* Pressed carmine ruby sealing wax */
  --botanical-sage: #82947a; /* Natural leafy stem accents & floral highlights */
}
```

---

## 4. Complete Asset Inventory

All assets are locally bundled in `apps/guest-web/public/assets/decorations/`, ensuring zero external network latency and 100% offline self-hosted reliability:

| Asset Path                         | Resolution | Color Space        | Description & Usage                                                                                              |
| :--------------------------------- | :--------- | :----------------- | :--------------------------------------------------------------------------------------------------------------- |
| `floral_top_left_clean.png`        | 941 × 928  | RGBA (Alpha Keyed) | Natural cascading white Arabian jasmine blossoms with golden anthers and veined foliage framing upper-left arch. |
| `floral_bottom_right_clean.png`    | 905 × 874  | RGBA (Alpha Keyed) | Blooming jasmine spray resting on polished green marble floor in the bottom right corner.                        |
| `lantern_hanging_clean.png`        | 101 × 274  | RGBA (Alpha Keyed) | Antique brass pierced Moroccan lantern with vertical suspension chain, glowing flame core, and ambient aura.     |
| `table_fanoos_silk_clean.png`      | 236 × 364  | RGBA (Alpha Keyed) | Mughal gold dome Fanoos lantern with candlelight surrounded by draped cream silk dupatta with gold embroidery.   |
| `wax_seal_clean.png`               | 803 × 794  | RGBA (Alpha Keyed) | Carmine ruby molten wax seal with irregular drip scallops, 3D raised rim, and embossed gold laurel wreath.       |
| `ribbon_tails_clean.png`           | 381 × 101  | RGBA (Alpha Keyed) | 24K champagne-gold satin swallowtail ribbon tails with natural fabric folds cascading over guest plaque.         |
| `envelope_flap_embossed_clean.png` | 480 × 158  | RGBA (Alpha Keyed) | Triangular envelope flap with bas-relief embossed leafy vines, double gold beveled borders, and clean apex.      |
| `envelope_leatherette_texture.png` | 256 × 256  | RGB (Tileable)     | High-resolution seamless emerald leatherette paper texture tile applied across the envelope body.                |

---

## 5. Architectural Reconstruction

The landing page follows a modular, decoupled React component hierarchy:

```text
WeddingStage (apps/guest-web/src/components/invitation/WeddingStage.tsx)
├── Palace Wall & Polished Green Marble Ground (CSS radial & specular gradients)
├── IslamicArch (Vector Moorish Arch + Stepped Gold Moldings + Jaali Lattice)
├── HangingLantern (Left & Right - Pierced Brass Asset + Pendular Sway)
├── FloralDecorations (Top-Left & Bottom-Right Photographic Jasmine Sprays)
├── TableSetting (Bottom-Left Fanoos Lantern + Draped Silk Dupatta)
├── Controls (Circular Glassmorphic Audio ♪ & Fullscreen ⛶ via lucide-react)
└── WeddingStageCanvas (Responsive Vertical Flex Column)
    ├── WeddingHeading (Gold Thuluth Bismillah Calligraphy + Couple Display)
    ├── Envelope Suite (Master 3D Interactive Stationery)
    │   ├── EnvelopeBody (Emerald Leatherette Texture + Beveled Gold Stitching)
    │   ├── EnvelopeFlap (3D Folding Triangular Flap - rotateX(-175deg))
    │   ├── EnvelopeFolds (Internal Pocket Depth & Drop Shadows)
    │   ├── GoldRibbon (Satin Band + Cascading Swallowtail Tails)
    │   ├── WaxSeal (Carmine Ruby Molten Seal Asset + Live HTML Initials "H&Z")
    │   ├── GuestGreeting (Baroque Notched Octagonal Plaque + Dynamic Guest Name)
    │   └── InvitationReveal (Sliding Inner Keepsake Card Insert)
    ├── EnvelopeButton (Illuminated Pill Button + Hand Icon + Radiant Halo)
    └── WeddingFooter (Reflected Gold Blessings Floor Inscription)
```

---

## 6. Envelope Reconstruction & Physical Depth

1. **Aspect Ratio Calibration**:
   - Desktop: `1.55:1` (min 320px, max 640px)
   - Mobile: `1.52:1` (clamped `min(92vw, 360px)`)
   - Eliminates empty side wedges and aligns flap geometry with the envelope container.
2. **Leatherette Paper Texture**:
   - Embedded high-resolution seamless tile `envelope_leatherette_texture.png` overlaid with directional lighting gradients.
   - Gold perimeter: double stitched 1.6px antique gold border with 4-corner acanthus filigree artwork (`envelope-corner-decor`).
3. **Flap & Bas-Relief Embossing**:
   - Exact triangular apex matching reference slope (`0.60`).
   - 3D perspective fold: `transformOrigin: top center`, `transform: rotateX(-175deg)` with emerald interior pocket lining on back face.
4. **Dynamic Guest Plaque**:
   - Baroque notched octagonal geometry rendered via CSS `clip-path`.
   - Dynamic HTML text: `"Dear Honored Guest"` rendered with `Cinzel` serif font in creamy gold, never baked into raster images.

---

## 7. Botanical Artwork System

- **Top-Left Arrangement**: Natural white Arabian jasmine blooms with golden anthers, delicate closed buds, and emerald leaves cascading along the arch shoulder (`clamp(140px, 38vw, 200px)` on mobile, `clamp(200px, 22vw, 340px)` on desktop).
- **Bottom-Right Spray**: Blooming jasmine spray resting gracefully on the polished green marble floor (`clamp(130px, 35vw, 190px)` on mobile, `clamp(190px, 20vw, 310px)` on desktop).
- **Alpha Keying**: Feathered alpha edges with soft ambient drop shadows (`filter: drop-shadow(0 16px 30px rgba(0, 0, 0, 0.75))`). Zero rectangular boundary clippings.

---

## 8. Islamic Lantern Artwork System

1. **Hanging Moroccan Brass Lanterns**:
   - Suspended from vertical brass chains extending to the top viewport edge (`y = 0`).
   - Pierced jaali arabesque star vents casting warm golden incandescent light through frosted glass panels.
   - Ambient candlelight pool radiating from the glass chamber (`top: 72%`, `filter: blur(16px)`).
   - Subtle pendular physics sway: `animation: lanternSwayLeft 6s ease-in-out infinite alternate`.
2. **Tabletop Fanoos Lantern**:
   - Mughal gold dome with star perforations resting on the marble floor in the bottom-left corner.
   - Draped cream silk dupatta with gold zari embroidery flowing to the bottom-left viewport boundary.
   - Radial ambient glow (`rgba(255, 215, 120, 0.7)`) radiating warm candlelight across the table setting.

---

## 9. Architectural Arch System

- **Vector Moorish Arch**: SVG multi-foil architectural silhouette with soft pointed keel apex at `(288, 42)` on mobile and `(720, 20)` on desktop.
- **Stepped Moldings**: Concentric antique-gold stepped moldings (`#D9B96E` and `#B58B3B`) with 3D drop shadows.
- **Jaali Screen**: Recessed Islamic geometric lattice screen flanking the left and right pillars with 25% opacity.
- **Zero Arbitrary Vectors**: Removed fake white polygon rays and conflicting curved bezier lines from earlier iterations.

---

## 10. Ribbon & Wax Seal Crafting

1. **24K Gold Satin Ribbon**:
   - Horizontal equator band: 6-stop specular linear gradient (`#B38738` to `#FFF2BF` to `#664614`) simulating silk satin weave sheen.
   - Cascading swallowtail tails: Handcrafted satin fabric tails (`ribbon_tails_clean.png`) draped naturally over the guest greeting plaque (`zIndex: 20`).
2. **Carmine Ruby Molten Wax Seal**:
   - Sculpted molten wax rim with irregular drip scallops and 3D specular highlight.
   - Embossed 24K gold foil laurel wreath border.
   - **Dynamic HTML Monogram**: `<span className="wax-seal-initials">H&Z</span>` rendered with Playfair Display / Cinzel font, 24K gold text gradient, and beveled text shadow.
   - Tactile interactive press state: `transform: translate(-50%, -50%) scale(0.95)`.

---

## 11. Typography & Hierarchy

| Element                 | Font Family                       | Size Range                       | Weight | Color & Finish                                             |
| :---------------------- | :-------------------------------- | :------------------------------- | :----- | :--------------------------------------------------------- |
| **Arabic Bismillah**    | Amiri / Scheherazade / Noto Naskh | `clamp(1.4rem, 4.2vw, 2.1rem)`   | 400    | Antique gold gradient with subtle text shadow              |
| **Header Pre-title**    | Cinzel / Trajan                   | `clamp(0.6rem, 1.6vw, 0.78rem)`  | 600    | 24K Champagne Gold (`#D9B96E`), `letterSpacing: 3px`       |
| **Couple Names**        | Pinyon Script / Great Vibes       | `clamp(2rem, 5.5vw, 3.4rem)`     | 400    | Golden silk gradient (`#FFF2BF` to `#B58B3B`)              |
| **Guest Plaque Header** | Cinzel                            | `clamp(0.5rem, 1.2vw, 0.62rem)`  | 600    | Muted antique gold (`#A38035`), `letterSpacing: 2.5px`     |
| **Guest Display Name**  | Playfair Display / Cinzel         | `clamp(1.05rem, 3.2vw, 1.45rem)` | 700    | Warm ivory gold (`#FFF8EA`), `fontWeight: 700`             |
| **Wax Seal Monogram**   | Playfair Display / Cinzel         | `clamp(1.05rem, 2.7vw, 1.55rem)` | 700    | 24K Gold Foil gradient with debossed shadow                |
| **Action Button Text**  | Cinzel / Cormorant Garamond       | `clamp(0.85rem, 2.4vw, 1.05rem)` | 700    | Deep bronze-gold (`#5C3D06`), `letterSpacing: 1.5px`       |
| **Footer Inscription**  | Cinzel                            | `clamp(0.55rem, 1.5vw, 0.75rem)` | 600    | Polished gold reflection (`#C6A15B`), `letterSpacing: 2px` |

---

## 12. Interactive Behaviors & Motion Design

1. **Hover & Focus States**:
   - Wax Seal: Gentle scale up (`scale(1.08)`) with golden radiance halo (`filter: drop-shadow(0 0 22px rgba(255, 215, 0, 0.9))`).
   - Call-To-Action Button: Expanding golden aura with subtle scale (`scale(1.03)`).
2. **Ceremonial Unboxing Sequence**:
   - **Phase 1 (0ms–750ms)**: User touches the seal or button. Audio synthesizer triggers royal seal chime. Flap folds upward (`rotateX(-175deg)`), wax seal and ribbon part softly, and keepsake card emerges ~85px–110px from the pocket.
   - **Phase 2 (750ms–1450ms)**: Keepsake card soars gracefully toward the camera (`translateY(-100px) scale(1.12)`), maintaining full visibility with radiant golden glow.
   - **Phase 3 (1450ms)**: Seamless handover: stage dissolves gently into `CardSuite3D`, where the physical wedding card descends into view.
3. **Replay Capability**:
   - Clicking `"View Envelope Again"` smoothly resets all states, returning the guest to the pristine envelope stage.

---

## 13. Mobile-First Optimization Matrix

| Viewport               | Resolution  | Category                   | Scroll Overflow                         | Visual Verification Outcome                                         |
| :--------------------- | :---------- | :------------------------- | :-------------------------------------- | :------------------------------------------------------------------ |
| **iPhone SE**          | 320 × 568   | Small Compact Mobile       | `scrollWidth: 320, hasOverflow: false`  | Passed. Perfect vertical rhythm, legible text, zero clipping.       |
| **Android Standard**   | 360 × 800   | Standard Android Mobile    | `scrollWidth: 360, hasOverflow: false`  | Passed. Balanced proportions, generous margins.                     |
| **iPhone Mini / 8**    | 375 × 667   | Classic iOS Mobile         | `scrollWidth: 375, hasOverflow: false`  | Passed. Proportional envelope framing and sharp typography.         |
| **iPhone 14/15/16**    | 390 × 844   | Modern iOS Baseline        | `scrollWidth: 390, hasOverflow: false`  | Passed. Pixel-perfect match with target reference design.           |
| **iPhone Plus**        | 414 × 896   | Large Mobile               | `scrollWidth: 414, hasOverflow: false`  | Passed. Elegant spatial distribution and rich lighting depth.       |
| **iPhone 15 Pro Max**  | 430 × 932   | Flagship Large Mobile      | `scrollWidth: 430, hasOverflow: false`  | Passed. Flawless high-DPI rendering, crisp gold accents.            |
| **iPad Portrait**      | 768 × 1024  | Tablet Portrait            | `scrollWidth: 768, hasOverflow: false`  | Passed. Symmetrical Moorish arch framing and centered stationery.   |
| **Laptop / iPad Land** | 1024 × 768  | Desktop / Tablet Landscape | `scrollWidth: 1024, hasOverflow: false` | Passed. Full architectural silhouette and tabletop setting balance. |
| **Desktop Standard**   | 1440 × 900  | Standard Desktop           | `scrollWidth: 1440, hasOverflow: false` | Passed. Luxurious widescreen presence, expansive royal aesthetic.   |
| **Desktop Widescreen** | 1920 × 1080 | Full HD Widescreen         | `scrollWidth: 1920, hasOverflow: false` | Passed. Museum-grade composition, no stretching or distortion.      |

---

## 14. Accessibility, Performance & Standards Compliance

- **WCAG 2.1 AA Compliance**:
  - High-contrast gold and ivory text on deep emerald background exceeding 4.5:1 contrast ratio.
  - Visible focus rings (`outline: 2px solid #D9B96E`) on all interactive controls (`WaxSeal`, `EnvelopeButton`, `AudioControl`, `FullscreenControl`).
  - Full keyboard accessibility: `WaxSeal` and `EnvelopeButton` respond to `Enter` and `Space` keys with proper `role="button"` and `aria-label` attributes.
  - Decorative illustrations marked with `aria-hidden="true"`.
- **Zero Cost & Privacy Invariants**:
  - Zero external paid APIs, zero tracking cookies, zero invasive mobile permissions (`android.permission.INTERNET` only).
  - Search engine privacy: `<meta name="robots" content="noindex, nofollow" />` automatically injected to protect guest invitations.
- **Performance Optimization**:
  - Locally bundled PNGs optimized with clean transparent channels.
  - Zero layout thrashing; animations use hardware-accelerated CSS `transform` and `opacity`.
  - Vite production bundle built in 1.69s with gzip-compressed assets.

---

## 15. Verification Evidence & Browser Renderings

All renderings were captured via Playwright browser automation against the live running application (`http://localhost:5173`):

1. **Desktop Standard (1440 × 900)**: `tests/screenshots/envelope_desktop_1440_v4.png`
2. **Mobile Baseline (390 × 844)**: `tests/screenshots/envelope_mobile_390_v4.png`
3. **Small Mobile (320 × 568 iPhone SE)**: `tests/screenshots/viewport_320_se.png`
4. **Large Mobile (430 × 932 iPhone 15 Pro Max)**: `tests/screenshots/viewport_430_promax.png`
5. **Tablet Portrait (768 × 1024 iPad)**: `tests/screenshots/viewport_768_tablet.png`
6. **Widescreen Desktop (1920 × 1080 FHD)**: `tests/screenshots/viewport_1920_widescreen.png`
7. **Interactive Unboxing State (CardSuite3D Arrival)**: `tests/screenshots/after_unboxing.png`
8. **Interactive Replay State (Return to Envelope)**: `tests/screenshots/after_replay.png`

### Test Suite Execution Output

```bash
$ vitest run
 Test Files  3 passed (3)
      Tests  30 passed (30)
   Duration  760ms
```

### TypeScript Typecheck Execution Output

```bash
$ pnpm -r typecheck
packages/contracts: Done in 533ms
packages/shared: Done in 637ms
apps/guest-web: Done in 1.5s
apps/admin-web: Done in 1.8s
apps/api: Done in 2.2s
apps/mobile: Done in 2.5s
```

### ESLint Execution Output

```bash
$ eslint . --ext .ts,.tsx
Exit code: 0 (No lint errors)
```

---

_Report concluded. The Royal Wedding Invitation Envelope landing page for Hafsha & Zeeshan satisfies all aesthetic, architectural, responsive, and performance requirements._
