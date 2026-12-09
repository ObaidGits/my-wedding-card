# Reference Visual Gap Analysis: Current vs. Target Reconstruction

## 1. Executive Summary

This document performs a comprehensive geometric, visual, and architectural gap analysis comparing the existing implementation against the target reference designs for both Desktop and Mobile viewports.

### References Evaluated

- **Current Desktop**: Browser rendering captured at 1440 × 900 (`final_code_desktop.png`)
- **Current Mobile**: Browser rendering captured at 390 × 844 (`centered_button_mobile.png`)
- **Target Desktop**: `media_1794829929921_ed06d6a8.jpg` (1024 × 624, aspect ratio 1.64:1)
- **Target Mobile**: `media_1794829929906_7d4e2e08.jpg` (576 × 1024, aspect ratio 9:16 / 0.5625)

---

## 2. Geometric & Spatial Specifications

### Desktop Spatial Mapping (Reference: 1024 × 624 Base Canvas)

| Element                   | Target Reference Coordinates                                                  | Target Relative Dimensions                                         | Current Code Implementation                   | Identified Gap                                                                              |
| :------------------------ | :---------------------------------------------------------------------------- | :----------------------------------------------------------------- | :-------------------------------------------- | :------------------------------------------------------------------------------------------ |
| **Moorish Arch**          | Apex `y ≈ 20`, Pillars `x ≈ 90` & `934`                                       | Width: ~82% canvas                                                 | Width: 88vw, Apex `y = 14`                    | Pillar margins too close to edge; cusps need softer curvature                               |
| **Hanging Lanterns**      | Left: `x ≈ 125, y = 0..240`<br>Right: `x ≈ 895, y = 0..240`                   | Suspended ~12% from canvas edges                                   | Suspended `clamp(14px, 5vw, 100px)`           | Lanterns placed too far outwards; chains should align with arch shoulders                   |
| **Envelope Body**         | `x = 280..756`, `y = 222..449`                                                | Width: `476px` (46.5%), Height: `227px` (36.4%), **Aspect: 2.1:1** | Width: `min(90vw, 640px)`, **Aspect: 1.55:1** | Current envelope is too tall (1.55:1 vs target 2.1:1); envelope should be wider and slimmer |
| **Flap & Embossed Vines** | Flap height: `~120px` (53% of envelope)<br>Rich 3D bas-relief leaf branches   | Symmetrical sprigs along diagonal                                  | Simplified geometric SVG strokes              | Lacks photographic sculptural relief depth and texture                                      |
| **Wax Seal (H&Z)**        | Center: `(506, 305)`, Diameter: `~95px`                                       | Diameter: ~20% envelope width                                      | Diameter: `clamp(56px, 14vw, 78px)`           | Current seal is slightly undersized; needs richer carmine ruby molten gloss                 |
| **Gold Ribbon**           | Band height: `~28px` (y=292..320)<br>Tails: `w ≈ 210px`, cascade `~65px` down | Extends full width of envelope with angled swallowtail drape       | SVG ribbon with plain swallowtail             | Needs authentic satin weave shimmer and natural fabric curvature                            |
| **Guest Greeting Plaque** | `x = 356..678`, `y = 368..422` (w=322px, h=54px)                              | Inset in bottom half, notched baroque octagonal border             | Plaque `w = 86%`, padding clamped             | Plaque height slightly oversized; typography needs tighter baseline alignment               |
| **Primary CTA Button**    | `x = 392..631`, `y = 478..512` (w=239px, h=34px)                              | Centered ~29px below envelope                                      | Centered below envelope                       | Matched horizontally; needs champagne-gold gradient polish                                  |
| **Tabletop Setting**      | Left: Fanoos `x=0..160, y=380..624`<br>Silk drape cascading on marble         | Covers bottom-left corner with warm star cutouts                   | SVG Fanoos and draped path                    | Current SVG appears vector-stylized; requires realistic photographic texture                |
| **Floral Branches**       | Top-left: `x=0..160, y=0..180`<br>Bottom-right: `x=800..1024, y=340..624`     | Natural white jasmine blossoms with golden stamens & veined leaves | Simplified SVG jasmine blossoms               | Needs high-fidelity photographic / sculpted botanical asset                                 |
| **Marble Floor**          | Plane starts at `y ≈ 450` (bottom 28%) with glossy reflection                 | Mirror-like dark green marble reflection                           | Gradient ground at bottom 25%                 | Needs green marble veining and realistic reflection specular                                |

---

### Mobile Spatial Mapping (Reference: 576 × 1024 Base Canvas)

| Element                | Target Reference Coordinates                                              | Target Relative Dimensions                                          | Current Code Implementation                   | Identified Gap                                                            |
| :--------------------- | :------------------------------------------------------------------------ | :------------------------------------------------------------------ | :-------------------------------------------- | :------------------------------------------------------------------------ |
| **Moorish Arch**       | Apex `y ≈ 35`, Pillars `x ≈ 40` & `536`                                   | Width: ~86% canvas                                                  | Width: 92vw, Apex `y = 20`                    | Well-framed; adjust cusp rhythm for mobile portrait                       |
| **Hanging Lanterns**   | Left: `x ≈ 70, y = 0..200`<br>Right: `x ≈ 506, y = 0..200`                | Flanking couple names                                               | Clamped `left/right: 14px..100px`             | Lanterns scale nicely; need chain length tuned so flame sits beside title |
| **Envelope Body**      | `x = 60..524`, `y = 400..670`                                             | Width: `464px` (80.5%), Height: `270px` (26.4%), **Aspect: 1.72:1** | Width: `min(90vw, 360px)`, **Aspect: 1.52:1** | Current mobile envelope is slightly squarish; target is 1.72:1 horizontal |
| **Wax Seal (H&Z)**     | Center: `(287, 500)`, Diameter: `~115px`                                  | Diameter: ~25% envelope width                                       | Diameter: `clamp(56px, 14vw, 78px)`           | Needs to be larger and more prominent on mobile                           |
| **Primary CTA Button** | `x = 132..443`, `y = 705..749` (w=311px, h=44px)                          | Centered ~35px below envelope                                       | Centered below envelope                       | Sizing is accurate; halo glow needs subtle bloom                          |
| **Tabletop Setting**   | Left: Fanoos `x=0..140, y=700..1024`<br>Silk drape cascading to floor     | Covers bottom-left corner                                           | SVG Fanoos and draped cloth                   | Requires high-fidelity hybrid asset                                       |
| **Floral Branches**    | Top-left: `x=0..130, y=0..150`<br>Bottom-right: `x=430..576, y=720..1024` | Natural blooming jasmine sprigs                                     | Simplified SVG shapes                         | Requires high-fidelity hybrid asset                                       |
| **Footer Inscription** | `y ≈ 930..980`, centered on marble                                        | Reflective gold mirror text                                         | Placed in footer                              | Well-positioned; ensure generous margin above bottom edge                 |

---

## 3. Visual Material & Art Direction Gaps

1. **Photographic Botanical Realism vs. Flat Vector**:
   - The reference features lush, organic white mock-orange/jasmine petals with soft ambient light falloff, golden anthers, and deep green veined foliage.
   - Handcrafted SVG paths lack the organic micro-shadows, subsurface scattering, and photographic nuance present in the target.
   - **Resolution**: Use high-resolution isolated transparent WebP/PNG assets for the floral clusters, maintaining crispness at all densities.

2. **Mughal Brass Pierced Metalwork vs. Geometric Outlines**:
   - The reference hanging lanterns and tabletop Fanoos lantern feature complex pierced Moroccan/Mughal jaali arabesque star vents casting volumetric amber incandescent light.
   - **Resolution**: Use detailed transparent brass lantern assets with glowing flame cores and CSS-animated sway.

3. **Leatherette & Bas-Relief Embossing**:
   - The envelope flap features raised tone-on-tone botanical sprigs that cast tangible 3D shadows on the emerald leatherette.
   - **Resolution**: Combine CSS linear gradients for the leatherette body with an isolated high-fidelity embossed flap texture layer, preserving 3D CSS transform interactivity (`rotateX(-175deg)`).

4. **Satin Ribbon Weave & Wax Seal Scallops**:
   - The ribbon has a lustrous silk weave with specular golden highlights; the wax seal has natural molten drip irregularities with gold foil pressed into the debossed basin.
   - **Resolution**: Implement hybrid asset layers for the seal face and ribbon tails, combined with interactive React state and CSS transforms.

---

## 4. Architectural Plan for Hybrid Implementation

```text
┌────────────────────────────────────────────────────────────────┐
│ WeddingStage (Responsive Viewport Container)                    │
│                                                                │
│ 1. Palace Background (Emerald Velvet CSS Radial Gradient)      │
│ 2. IslamicArch (Vector SVG Multi-Foil Moorish Arch + Jaali)    │
│ 3. HangingLanterns (Left & Right - Hybrid Brass Assets + Sway) │
│ 4. FloralDecorations (Top-Left & Bottom-Right Hybrid Assets)   │
│ 5. TableSetting (Bottom-Left Table Fanoos + Draped Silk Asset) │
│ 6. WeddingHeading (Vector Gold Thuluth Bismillah + Typography) │
│ 7. Envelope Suite:                                             │
│    ├── EnvelopeBody (Emerald Leatherette + Gold Stitching)     │
│    ├── EnvelopeFlap (3D Folding Flap + Embossed Vines Asset)   │
│    ├── GoldRibbon (Satin Band + Shimmering Swallowtail Asset)  │
│    ├── WaxSeal (Carmine Ruby Molten Seal Asset + Click State)  │
│    ├── GuestGreeting (Dynamic HTML Text on Notched Plaque)     │
│    └── EnvelopeButton (Illuminated Pill Button + Halo Pulse)   │
│ 8. WeddingFooter (Reflected Gold Blessings Inscription)        │
│ 9. Controls (Circular Glassmorphic Audio ♪ & Fullscreen ⛶)     │
└────────────────────────────────────────────────────────────────┘
```

---

## 5. Reference Geometry Constants

### Desktop Proportions (Aspect Ratio 16:10 / 1.64)

- Viewport target: `1606 × 979` (proportional to `1024 × 624`)
- Envelope dimensions: `width: min(85vw, 680px)`, `aspect-ratio: 2.1 / 1` (e.g. `680px × 324px`)
- Wax seal diameter: `84px`
- Ribbon band height: `34px`
- Button dimensions: `240px × 40px`, margin-top: `24px`

### Mobile Proportions (Aspect Ratio 9:16 / 0.5625)

- Viewport target: `390 × 844` (proportional to `576 × 1024`)
- Envelope dimensions: `width: min(92vw, 420px)`, `aspect-ratio: 1.72 / 1` (e.g. `360px × 210px`)
- Wax seal diameter: `76px`
- Ribbon band height: `26px`
- Button dimensions: `260px × 44px`, margin-top: `18px`
