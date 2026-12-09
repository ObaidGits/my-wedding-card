# Reference-Matched Visual Reconstruction Audit: Royal Wedding Invitation UI

## 1. Executive Summary

This audit documents the visual reconstruction of the Royal Emerald & Gold Wedding Invitation experience for **Hafsha & Zeeshan** (`apps/guest-web`).

The objective was to transform the interface to match the supplied **Target Desktop** and **Target Mobile** visual references while adhering to the core architectural mandate:

- **100% Code-Based & Modular**: Reconstructed using independent, responsive React components, CSS3 3D transforms, vector SVG elements, and clean isolated decorative assets.
- **Zero Flattened UI**: No full-screen raster background images or flattened screenshots are used. All layers, text elements, and interactive controls remain editable and live.
- **Dynamic Personalization**: Guest names, greetings, couple names, and unboxing transitions remain fully driven by dynamic data contracts.

---

## 2. Reference Images Evaluated

| Identifier         | Source File                        | Dimensions   | Aspect Ratio       | Target Role                          |
| :----------------- | :--------------------------------- | :----------- | :----------------- | :----------------------------------- |
| **Target Desktop** | `media_1794829929921_ed06d6a8.jpg` | `1024 × 624` | `1.64 : 1` (16:10) | Royal landscape palace presentation  |
| **Target Mobile**  | `media_1794829929906_7d4e2e08.jpg` | `576 × 1024` | `9 : 16` (0.5625)  | Vertical royal portrait presentation |

---

## 3. Architecture: Hybrid Code-Based Component Design

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ WeddingStage (apps/guest-web/src/components/invitation/WeddingStage.tsx)    │
│                                                                            │
│ ├── 1. Palace Wall & Marble Floor (CSS Radial/Linear Gradients + Specular) │
│ ├── 2. IslamicArch (Vector SVG Multi-Foil Moorish Arch + Jaali + Sunbeam)  │
│ ├── 3. HangingLanterns (Left & Right - Brass Lantern + Pendular Sway)      │
│ ├── 4. FloralDecorations (Top-Left & Bottom-Right Alpha-Matted Jasmine)    │
│ ├── 5. TableSetting (Bottom-Left Fanoos Lantern + Draped Silk Dupatta)     │
│ ├── 6. Top-Right Controls (Glassmorphic Audio ♪ & Fullscreen ⛶ Toggles)    │
│ └── 7. Composition Canvas:                                                │
│      ├── WeddingHeading (Gold Diwani Bismillah + Great Vibes Script Names) │
│      ├── Envelope Suite:                                                   │
│      │    ├── EnvelopeBody (Emerald Leatherette + Acanthus Gold Filigree)  │
│      │    ├── EnvelopeFlap (3D Folding Flap + Bas-Relief Leaf Vines)       │
│      │    ├── GoldRibbon (24K Satin Shimmering Band)                       │
│      │    ├── WaxSeal (Carmine Ruby Molten Seal H&Z + Press Animation)     │
│      │    └── GuestGreeting (Dynamic Live Text on Notched Gold Plaque)     │
│      ├── EnvelopeButton (Illuminated Capsule Button + Halo Pulse)          │
│      └── WeddingFooter (Reflective Gold Inscription on Marble Tabletop)    │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Key Visual Components Reconstructed

### 4.1. Envelope Geometry & Sizing

- **Desktop**: Calibrated to `aspect-ratio: 2.1 / 1; width: min(85vw, 680px); max-height: 330px;`.
- **Mobile**: Calibrated to `aspect-ratio: 1.72 / 1; width: min(92vw, 440px); max-height: 260px;`.
- **Flap & Seal Alignment**: The triangular flap apex meets the horizontal ribbon band at the vertical equator (`top: 50%`), where the single carmine ruby wax seal seals the flap and ribbon seamlessly.
- **Double Wax Seal Bug Elimination**: Removed the duplicate wax seal and ribbon fragments that previously appeared in the flap texture, isolating the seal exclusively to the interactive `WaxSeal.tsx` component.

### 4.2. Moorish Palace Architectural Archway

- **Moorish Multi-Foil Arch**: Handcrafted SVG vector arch with stepped outer moldings, 24K gold foil borders, and multi-foil cusped scallop curves across the crown.
- **Spandrels & Side Pillars**: Dark jade architectural walls framing the scene, adorned with traditional Islamic geometric star lattices (jaali pattern).
- **Volumetric Crepuscular Sunbeam**: Soft diagonal golden light beam streaming from the upper-left lantern across the archway, providing depth and cinematic lighting.

### 4.3. Authentic Gold Bismillah Calligraphy

- Integrated the authentic Arabic Diwani/Thuluth calligraphy of _Bismillah ar-Rahman ar-Rahim_ (بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ) in glowing gold leaf with fine drop shadow.

### 4.4. 24K Gold Satin Ribbon & Carmine Wax Seal

- **Ribbon**: Horizontal satin ribbon with shimmering multi-stop gradient spanning the envelope equator.
- **Wax Seal**: High-definition carmine ruby molten wax perimeter with gold-stamped `H&Z` monogram and laurel wreath, providing responsive click/touch feedback.

### 4.5. Dynamic Guest Plaque

- Vintage notched gold cartouche containing:
  - Header: `— EXCLUSIVELY PRESENTED TO —` (gold Cinzel uppercase).
  - Recipient: `Dear Honored Guest` (dynamic live text, editable).

### 4.6. Illuminated Capsule Button

- Capsule pill button: `Touch the Seal to Open >` with tapping hand icon, champagne-gold gradient, and soft amber radial halo animation.

### 4.7. Tabletop Fanoos Lantern & Draped Silk Dupatta

- Bottom-left tabletop brass Fanoos lantern with glowing candle core and draped ivory/cream silk dupatta with gold zari embroidery resting upon the green marble tabletop.

### 4.8. Floral Jasmine Blossoms

- Top-left cascading white jasmine blossoms and deep green leaves framing the palace archway.
- Bottom-right blooming jasmine flowers resting naturally on the polished green marble table.
- Alpha-matted transparency with zero rectangular artifact or clipping seams.

### 4.9. Responsive Floor Footer

- **Desktop**: Single reflective line `Wedding Celebration of Hafsha & Zeeshan • With Blessings, Love & Prayers`.
- **Mobile**: 3-line centered inscription formatted between the tabletop lantern and flowers, matching the reference geometry.

---

## 5. Verification & Test Evidence

| Verification Gate            | Command                                  | Exit Code | Outcome                                                        |
| :--------------------------- | :--------------------------------------- | :-------- | :------------------------------------------------------------- |
| **Guest Web Build**          | `pnpm --filter @wedding/guest-web build` | `0`       | Clean production Vite bundle generated                         |
| **Monorepo Typecheck**       | `pnpm typecheck`                         | `0`       | Strict TypeScript passing across all 7 packages                |
| **Unit & Integration Tests** | `pnpm test`                              | `0`       | All 30 tests passed (3 test files, 100% green)                 |
| **Interactive Flow**         | Playwright Browser Automation            | `0`       | Unboxing trigger, flap rotation, card reveal & replay verified |

---

## 6. Architectural Guarantees

1. **Token & Privacy Safe**: No guest PII or phone numbers in URLs or query strings.
2. **Zero-Cost Constraint**: Pure CSS, HTML, SVG, and self-hosted assets with zero paid APIs.
3. **Responsive Across Devices**: Fully responsive from small mobile devices (320px) to ultra-wide desktop monitors (1920px+).
4. **Preserved Interactivity**: Physical unboxing ceremony, audio controls, fullscreen toggle, 3D card unfold, and envelope replay all fully functional.
