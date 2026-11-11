# Royal Botanical Heirloom — Creative Direction & Art Direction Manual

**Document**: `docs/design/ART_DIRECTION.md`  
**Role**: Creative Director & Wedding Art Director (Agent 1)  
**Status**: APPROVED FOR IMPLEMENTATION  
**Theme**: Royal Botanical Heirloom (Vintage Islamic Botanical Stationery)

---

## 1. Philosophical Vision & Subject Matter Grounding

Weddings in royal Islamic tradition are sacred, joyous milestones steeped in warmth, modesty, and exquisite craftsmanship. They are not tech demos, mobile dashboards, or neon SaaS interfaces.

The physical invitation cards for **Hafsha & Zeeshan** embody this dignity:

- Fine, hand-milled ivory cotton cardstock with deckled edges.
- Deep forest green and emerald silk textures.
- Soft antique gold foil stamping with delicate metallic luster.
- Classical Mughal and Islamic architectural archways framing the sacred announcement.
- Vintage hand-drawn botanical flora: sage foliage, olive branches, and delicate peach blossoms.
- The sacred Bismillah in authentic Arabic calligraphy opening the ceremony.

Our digital manifestation must honor this heritage. The guest should not feel like they are visiting a "website"; they should feel as though a royal messenger has hand-delivered an imperial emerald envelope sealed with molten wax and stamped with gold. When opened, it reveals an heirloom keepsake card that breathes with understated luxury.

---

## 2. Core Color Palette & Design Tokens

| Token Name                   | Hex Code  | Role & Usage                                                             |
| :--------------------------- | :-------- | :----------------------------------------------------------------------- |
| `--color-royal-emerald-noir` | `#081310` | The deepest atmospheric shadow; foundation for the environmental canvas. |
| `--color-royal-emerald`      | `#10251E` | Primary deep emerald; envelope velvet body, outer framing.               |
| `--color-forest-green`       | `#19392B` | Rich forest green accent; botanical silhouette shading, envelope flaps.  |
| `--color-warm-ivory`         | `#F8F2E7` | Card surface; textured heavy paper background, soft and warm.            |
| `--color-pure-parchment`     | `#FFFDF9` | Arched inner panel; luminous, pristine paper stock.                      |
| `--color-antique-champagne`  | `#C6A15B` | Antique champagne gold; borders, filigree, foiled headings, accents.     |
| `--color-burnished-gold`     | `#A68037` | Deeper gold; accessible borders, secondary icons, fine hairlines.        |
| `--color-muted-sage`         | `#919780` | Botanical leaves and vine stems; organic foliage layer.                  |
| `--color-botanical-peach`    | `#C79B79` | Soft floral blossoms and petal accents; romantic botanical touch.        |
| `--color-deep-espresso`      | `#493426` | Primary high-contrast body typography on ivory (meets WCAG 2.1 AA 7:1+). |
| `--color-carmine-wax`        | `#7A1C28` | Molten imperial carmine wax for the dimensional seal.                    |

---

## 3. Typography Hierarchy & Font System

All fonts are locally bundled in `apps/guest-web/public/fonts/` for zero external network calls, zero GDPR/privacy leaks, and reliable offline rendering.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ                         │
│                  [Noto Naskh Arabic - 1.5rem / 600 weight]             │
├────────────────────────────────────────────────────────────────────────┤
│                       IN THE NAME OF ALLAH                             │
│               THE MOST COMPASSIONATE, THE MOST MERCIFUL                │
│             [Cinzel / Cormorant Garamond - 0.72rem / 700 / 2.5px]      │
├────────────────────────────────────────────────────────────────────────┤
│                 Together with their families and cherished elders,     │
│                 cordially invite you to the wedding ceremony of        │
│                    [Noto Serif - 0.92rem / Italic / 400]               │
├────────────────────────────────────────────────────────────────────────┤
│                           Hafsha Khatoon                               │
│                                weds                                    │
│                            Zeeshan Khan                                │
│       [Playfair Display / Cormorant Infant - 2.4rem / Italic / Gold Foil]│
├────────────────────────────────────────────────────────────────────────┤
│                       HONORED GUEST & FAMILY                           │
│                 [Playfair Display - 1.4rem / Bold / Deep Bronze]       │
├────────────────────────────────────────────────────────────────────────┤
│               Thursday, 24th December 2026 • 8:00 PM                   │
│                    The Grand Imperial Ballroom                         │
│                    [Noto Serif / Noto Sans - 0.9rem]                   │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Arabic Sacred Script**: `Noto Naskh Arabic` (Regular & Bold). Authentic Arabic shaping for Bismillah and Islamic du'a.
2. **Formal Display & Royal Titles**: `Cinzel`, `Playfair Display`, `Cormorant Garamond`.
3. **Couple Names (Centerpiece)**: Large italic serif with warm antique gold foil metallic shimmer (`gold-foil-text`).
4. **Body & Invitation Prose**: `Noto Serif` in `#493426` (Deep Espresso) for effortless readability and high contrast.
5. **Operational Metadata (Timings, Addresses)**: `Noto Sans` for crisp legibility on small phone screens.

---

## 4. Architectural Composition Principles

1. **Bespoke, Not Generic**: Abolish the repetitive rounded-card SaaS pattern. Content flows as an editorial, multi-leaf royal wedding keepsake.
2. **Layered Depth**:
   - Level 0: Atmospheric deep emerald environment with subtle botanical branch silhouettes and gentle ambient lighting.
   - Level 1: Velvet emerald envelope sleeve with realistic paper fold geometry, satin ribbon, and dimensional 3D wax seal.
   - Level 2: Warm ivory invitation keepsake card emerging with an arched Islamic architectural frame.
   - Level 3: Intricate botanical floral corners, antique gold filigree, and gold foil text.
3. **Intentional Negative Space**: Breathing room between couple names, guest greetings, and schedule details. Every word holds weight.
4. **Touch & Ergonomics**: All buttons, links, and audio toggles have minimum $44 \times 44$px touch targets, comfortable on one-handed mobile use.

---

## 5. The Cinematic 8-Scene Guest Journey

### Scene 1 — Royal Arrival

- Atmospheric deep emerald velvet backdrop (`#10251E`).
- Gentle, ambient golden illumination centered on the card area.
- Subtle botanical branch silhouettes softly visible in the background.
- Clean header displaying the couple monogram crest `H❦Z`.

### Scene 2 — Envelope Presentation

- A dimensional emerald envelope rests gracefully in the center.
- Satin gold ribbon wraps across the envelope flap.
- A 3D carmine wax seal with the embossed `H & Z` monogram forms the tactile center.
- Clear, welcoming prompt: _"Touch Seal to Open Invitation"_.
- Accessible "Skip to Invitation" link for immediate access.

### Scene 3 — Opening Ceremony

- **On Touch/Click**:
  1. The wax seal slightly depresses (tactile feedback).
  2. The seal fractures along an organic fissure, accompanied by a crystalline acoustic Santoor arpeggio.
  3. The satin gold ribbon splits and sweeps outwards.
  4. The top flap folds open with 3D perspective (`rotateX(-180deg)`), revealing a golden arabesque interior pattern.
  5. The keepsake invitation card emerges gracefully upward from inside the envelope pocket.

### Scene 4 — Sacred Invitation Card

- Opens with authentic Arabic Bismillah calligraphy (`بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ`) and poetic English translation.
- Elegant family invitation wording.
- Personalized guest greeting badge: _"Exclusively Presented to Dear [Guest Name]"_.
- Majestic couple names: **Hafsha** _weds_ **Zeeshan** in antique gold foil shimmer.
- Quranic verse on love and companionship (Surah Ar-Rum 30:21).

### Scene 5 — Wedding Schedule & Programme

- Refined countdown timer with elegant serif numbers (no clunky timer boxes).
- Date badge: Day, Date, Month, Year.
- Chronological celebration itinerary (Arrival, Grand Entrance, Solemnization, Banquet).

### Scene 6 — Venue Presentation

- Elegant hall name, address, and city pin.
- One-tap _"Get Directions"_ (opens Google Maps).
- One-tap _"Add to Calendar"_ (Google Calendar & downloadable universal `.ics` file).

### Scene 7 — Family Contacts & Warm Blessings

- Clear, dignified contact cards for Groom's family and Bride's family.
- Direct _"Call"_ and _"WhatsApp Blessings"_ actions with pre-composed cordial wedding congratulations.
- Closing Islamic du'a blessing for the union.

### Scene 8 — Keepsake Card Keepsake

- Seamless, zero-lag download of the high-resolution portrait keepsake card:
  - **Download PDF Card** (300 DPI print-ready binary PDF).
  - **Save as JPG** (instant mobile gallery image).
- Clean confirmation toast upon successful download.

---

## 6. Motion & Sound Standards

1. **Audio**: Muted by default. Gentle, soothing Santoor melody synthesized via the Web Audio API on seal open or audio toggle.
2. **Animation**: 60 FPS CSS transforms (`translate3d`, `scale3d`, `rotate3d`) and opacity. No heavy 3D rendering libraries.
3. **Reduced Motion**: Full support for `prefers-reduced-motion: reduce`. Disables 3D rotations, glints, and particle movement, providing immediate cross-fade transitions.
