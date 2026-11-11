# Royal Botanical Heirloom — Frontend Visual Audit

**Date**: November 2026  
**Auditor**: Creative Design Lead & Senior Frontend Engineer  
**Status**: COMPLETE (Baseline Discovery & Architectural Critique)  
**Subject**: Guest Web Experience (`apps/guest-web`)

---

## 1. Executive Summary

This visual audit evaluates the existing implementation of the public guest web invitation (`apps/guest-web`) against the artistic brief: **"Royal Botanical Heirloom — Premium Wedding Frontend Overhaul"**.

While the previous Phase 3 implementation successfully integrated the centralized backend API, zero-dependency canvas PDF generator, and offline audio synthesizer, its visual design and user experience exhibit severe aesthetic, composition, and interaction deficiencies. The current web interface feels like a **generic web developer template or SaaS dashboard kit** wrapped in thin gold borders, rather than a bespoke, handcrafted, heirloom Islamic wedding invitation designed by an award-winning luxury stationery atelier.

Below is an exhaustive, evidence-based audit based on the existing screenshots (`docs/audits/screenshots/01-*.png` through `09-*.png`) and component source code.

---

## 2. Visual & Composition Problems

### 2.1 The "SaaS Card Kit" Syndrome & Monotonous Nesting

- **Current Problem**: Content is chopped into repetitive, isolated rounded rectangles (`border-radius: 14px-18px`, `border: 1.5px solid rgba(197, 160, 89, 0.4)`). In `03-desktop-invitation-card.png`, the page nests:
  1. Outer container box
  2. Outer ivory card
  3. Arched inner border
  4. Event badge pill
  5. Honored guest rounded box
  6. Date snippet border
  7. Keepsake download card box
- **Impact**: It feels like an admin dashboard or e-commerce summary rather than a continuous, luxurious invitation card printed on heavy, tactile cotton paper.
- **Recommendation**: Discard nested card boxes. Transition to an **editorial luxury stationery composition** where visual hierarchy is established through typography, deliberate white space, graceful gold hairline rules, and intricate botanical framing.

### 2.2 Background Atmosphere: Night-Sky Disconnect

- **Current Problem**: In `01-desktop-royal-envelope.png`, `GoldDustCanvas.tsx` generates floating 4-pointed micro-stars and random twinkling embers across a dark gradient.
- **Impact**: It produces a generic sci-fi galaxy or starry night-sky effect that contradicts the warm, grounded, earthly botanical aesthetic of traditional royal Islamic wedding stationery.
- **Recommendation**: Replace the starry galaxy canvas with a deep, layered emerald environment (`#10251E` to `#19392B`) accented with very subtle botanical vine silhouettes, ambient warm parchment lighting, and soft, non-distracting golden illumination.

### 2.3 Developer Clutter in Public Experience

- **Current Problem**: Directly above the envelope and invitation card sits a prominent capsule badge:
  `Template Preview Mode • Open personalized link /invite/:token`
- **Impact**: Breaks the romantic, ceremonial atmosphere for guests. Guests feel like they are looking at an unconfigured test page or software wireframe.
- **Recommendation**: Eliminate this developer banner entirely from the public guest presentation.

---

## 3. Decorative Artwork Deficiencies

### 3.1 Oversimplified & Cliché Decorative Elements

- **Current Problem**:
  - The apex of the arched card features a simplified vector ribbon bow (`RibbonBow` in `FloralOrnaments.tsx`) that looks like a flat graphic clipart rather than a real embroidered satin ribbon.
  - The corner flourishes (`CornerFlourish`) are minimal 2-path geometric curves that look sterile.
  - The floral header (`BotanicalFloralHeader`) uses simple repeated circles and bezier curves that fail to convey the organic delicacy of hand-painted Mughal or Victorian botanical floristry.
  - The wax seal (`RoyalEnvelope.tsx`) is a flat red circle with a dashed border that looks like a stamp icon rather than a molten, stamped lacquer wax seal.
- **Impact**: Fails the "handcrafted heirloom" standard.
- **Recommendation**: Build an original, bespoke SVG asset library:
  1. Multi-layered botanical corner ornaments with authentic olive sprigs, sage leaves, and peach flora.
  2. Authentic Arabic Thuluth/Naskh Bismillah calligraphy vector with gold foil sheen.
  3. Realistic 3D dimensional wax seal with tactile rim, organic edges, and embossed monogram.
  4. Elegant satin ribbon with natural draping and soft highlights.
  5. Symmetrical ornamental arabesque dividers.

---

## 4. Typography & Arabic Calligraphy Problems

### 4.1 Missing Authentic Arabic Calligraphy

- **Current Problem**: The invitation card currently renders Bismillah in English only:
  `IN THE NAME OF THE DIVINE / In the name of the Divine, the Most Compassionate, the Most Merciful`
  Even though `NotoNaskhArabic` fonts are bundled in `public/fonts/`, they are neither imported via `@font-face` in `index.css` nor utilized in the invitation heading!
- **Impact**: Islamic wedding cards traditionally open with the sacred Bismillah in exquisite Arabic calligraphy. Leaving this out strips the invitation of its cultural dignity.
- **Recommendation**:
  - Register `Noto Naskh Arabic` in `index.css` via `@font-face`.
  - Include both an authentic, vector-crafted Arabic Bismillah (`بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ`) and its poetic English meaning.

### 4.2 Typographic Hierarchy & Contrast Issues

- **Current Problem**:
  - Couple names ("Hafsha weds Zeeshan") use a low-contrast yellow/gold shimmer text that washes out against the `#FFFDFB` ivory background.
  - Generic uppercase tracking (`letter-spacing: 2.5px-3px`) is overused across every single label ("ROYAL WEDDING CELEBRATION", "IN THE NAME OF THE DIVINE", "BARAAT CEREMONY & SOLEMNIZATION", "HONORED GUEST").
  - Too many competing font sizes and styles without a cohesive typographic scale.
- **Recommendation**:
  - Establish a strict typographic system: Classical Naskh for Bismillah; Cormorant Garamond / Noto Serif for formal prose; Elegant high-contrast serif/script for couple names; Noto Sans for practical metadata.
  - Ensure all metallic gold accents on light ivory maintain a minimum contrast ratio of 4.5:1 (using deep antique gold `#8C6D33` and `#5A4B3A` for readable text, and gold foil gradients for display titles).

---

## 5. Interaction & Motion Shortcomings

### 5.1 Fragmented Tab Bar Navigation

- **Current Problem**: In `03-desktop-invitation-card.png`, navigation is implemented as generic pill-shaped browser tabs:
  `[ Invitation Card ] [ Schedule & Venue ] [ RSVP & Blessings ]`
  Clicking a tab replaces the content of the single card in-place.
- **Impact**: Swapping out content inside the same card frame destroys the feeling of a physical wedding invitation. Guests have to click through multiple tabs like a web dashboard to see where and when the wedding is happening.
- **Recommendation**: Redesign navigation into a **cohesive chaptered wedding story or elegant multi-page keepsake scroll**. Allow guests to smoothly glide from the formal invitation announcement to the itinerary, venue map, and family blessings seamlessly, with discreet chapter controls.

### 5.2 Envelope Opening Sequence Realism

- **Current Problem**:
  - The envelope opening animation consists of a basic 1-second CSS transition where a triangular flap rotates `rotateX(-165deg)` while the envelope fades to 35% opacity.
  - The wax seal doesn't feel like it cracks or separates; it merely scales up with a radial gradient flash.
  - The envelope has no paper flap thickness, no inner pocket depth, and no liner texture.
- **Recommendation**:
  - Choreograph a realistic 4-step ceremony:
    1. **Hover/Focus**: Gentle wax seal depression and golden glow.
    2. **Interaction**: Acoustic chime sounds; wax seal physically cleaves along a fissure line with subtle particle release.
    3. **Ribbon & Flap**: Satin ribbon parts; top triangular flap swings upward with realistic 3D perspective (`rotateX(-180deg)`) revealing the deep gold foil patterned interior liner.
    4. **Card Emergence**: The ivory keepsake invitation emerges vertically from inside the envelope sleeve with natural ease-out timing and settles into viewing position.
  - Include an immediate "Skip Intro" option for guests in a hurry, and keep "Replay Ceremony" subtle and unobtrusive.

---

## 6. Mobile Usability Problems

### 6.1 Viewport Overhead & Above-the-Fold Crowding

- **Current Problem**: On mobile (`04-mobile-invitation-card.png`), before seeing the invitation card, the viewport is occupied by:
  1. Top header ("ROYAL WEDDING CELEBRATION / Hafsha & Zeeshan")
  2. Floating audio toggle button
  3. Developer preview pill
  4. "Replay Royal Envelope Ceremony" button
  5. 3-button pill tab bar
     This consumes over 45% of vertical screen space on iPhone SE / small Android screens before the guest even reads the invitation!
- **Recommendation**:
  - Unify the mobile header: slim down the couple crest, integrate chapter progress smoothly, and remove extraneous debug pills.
  - Prioritize the physical card: ensure the guest name, couple names, and event date are immediately visible above the fold on mobile viewports (360px - 414px).
  - Guarantee touch targets are $\ge 44 \times 44$px for all interactive elements (directions, calendar, audio, WhatsApp blessing).

---

## 7. Accessibility & Performance Concerns

| Dimension          | Current Finding                                                                                                        | Risk                                                          | Required Fix                                                                                                   |
| :----------------- | :--------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------- |
| **Color Contrast** | Light gold text (`#C5A059`, `#D4AF37`) on `#FAF7F2` ivory backgrounds tests at 2.4:1 contrast ratio.                   | WCAG 2.1 AA violation (minimum 4.5:1 required for body text). | Replace light gold body text with deep bronze `#5A4B3A` and antique gold `#8C6D33`.                            |
| **Keyboard Nav**   | Wax seal interaction uses `div` with `tabIndex={0}` and basic `onKeyDown`.                                             | Inconsistent focus indicators across browsers.                | Use semantic button or explicit `:focus-visible` styling with 2px gold outline.                                |
| **Reduced Motion** | Current `GoldDustCanvas` checks `prefers-reduced-motion`, but envelope animations could cause vertigo.                 | Vestibular motion sensitivity.                                | Wrap all 3D rotations and zooms in `@media (prefers-reduced-motion: reduce)` with instant opacity transitions. |
| **Asset Overhead** | Currently loads Google Fonts over the network (`fonts.googleapis.com`) while also having TTF files in `public/fonts/`. | Network latency, external dependency, privacy risk.           | Bundle all fonts locally; eliminate external Google font network requests.                                     |

---

## 8. Summary of Action Items

1. **Art Direction & Design System**: Establish the "Royal Botanical Heirloom" visual identity, tokens, and chapter journey in `docs/design/ART_DIRECTION.md`.
2. **Bespoke Botanical SVG Artwork**: Build modular, reusable vector illustrations (arched Islamic frame, botanical corners, floral borders, Arabic Bismillah, 3D wax seal, satin ribbon).
3. **Frontend Re-composition**: Overhaul `apps/guest-web` components to discard dashboard-style card boxes and present a singular, breathless royal invitation experience.
4. **Cinematic Opening Choreography**: Upgrade the envelope opening with multi-stage 3D perspective, physical seal break, and card emergence.
5. **Mobile & A11y Optimization**: Ensure flawless display on 320px–1920px viewports, $\ge 44$px touch targets, and WCAG AA compliance.
6. **Visual Quality Verification**: Capture before-and-after Playwright screenshots and independently critique the outcome.
