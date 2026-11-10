# Product Requirements Document (PRD)

## Project: Self-Hosted Wedding Invitation Platform

**Couple**: Hafsha & Zeeshan  
**Architecture Classification**: Zero-Cost, Self-Hosted TypeScript Monorepo

---

## 1. Executive Summary

The platform provides a dignified, modern, and zero-cost digital wedding invitation experience for the wedding celebration of **Hafsha & Zeeshan**. It bridges the gap between elderly, non-technical parents (who need an effortless mobile interface to generate and send invitations via WhatsApp) and honored guests (who receive an upscale, personalized digital wedding card that can be saved as a keepsake).

---

## 2. User Roles & Personas

### 2.1 The Host / Parents (Non-Technical)

- **Goal**: Quickly create a personalized link for a family member or friend and share it via WhatsApp in under 15 seconds.
- **Pain Points**: Complex form fields, complicated logins, remembering credentials, tiny buttons.
- **Solution**: High-contrast, large-button mobile app with only two inputs (Guest Name, Baraat/Walima toggle), zero login barrier on the mobile app, and instant one-tap native share.

### 2.2 The Guest

- **Goal**: Receive a respectful, personalized wedding invitation on their phone, view celebration dates/timings, and download an invitation card.
- **Pain Points**: Cluttered interfaces, broken links, having to install apps, privacy invasion.
- **Solution**: Fast web page loading in $< 1$ second on mobile networks, elegant royal Islamic aesthetic, clear personalized greeting, and one-tap download.

### 2.3 The Family Administrator

- **Goal**: Monitor guest invitation coverage, ensure nobody was forgotten, track Baraat vs. Walima headcounts, and export data for venue seating.
- **Solution**: Real-time web admin dashboard with search, filtering, view/download counters, and CSV export.

---

## 3. Detailed Interface Requirements

### 3.1 Parent Mobile Application (`apps/mobile`)

- **Technology**: React Native, Expo, TypeScript.
- **Platform**: Android-first, compatible with iOS.
- **Features**:
  1. Header with Arabic Bismillah and couple names.
  2. Single text input for "Guest Name" with hint encouraging Gboard voice-to-text.
  3. Two-button toggle for event selection: `Baraat` (burgundy theme) vs. `Walima` (emerald theme).
  4. Primary button: "Create Invitation Link".
  5. Action card displaying the generated link with:
     - "Share (WhatsApp / Messages)" button triggering native Android `Share.share()`.
     - "Copy Link Only" button.
     - "Create Another Invitation" reset button.
  6. Resilient offline fallback: If the self-hosted API is temporarily unreachable, the app generates a cryptographically valid token locally so parent workflows are never blocked.
- **Permissions Policy**:
  - `android.permission.INTERNET` only.
  - No access to contacts, storage, camera, microphone, or background location.

### 3.2 Guest Invitation Website (`apps/guest-web`)

- **Technology**: React, Vite, TypeScript.
- **Routing**: Canonical route `/invite/:token`.
- **Features**:
  1. Elegant royal wedding theme (Champagne Gold `#C5A059`, Emerald Green `#1C3B2B`, Burgundy `#591B26`, Ivory Parchment `#FAF7F2`).
  2. Islamic Bismillah calligraphy heading: بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ.
  3. Personalized greeting: "Cordially Inviting [Guest Name]".
  4. Event distinction: Clearly highlights whether the invitation is for the **Baraat** or **Walima**.
  5. Event schedule details: Date, time, venue name, address.
  6. "Save Invitation Card" button: Downloads the digital invitation card and records a download event in the backend.
  7. Graceful 404/Invalid Token view for expired or mistyped links.

### 3.3 Private Admin Dashboard (`apps/admin-web`)

- **Technology**: React, Vite, TypeScript.
- **Features**:
  1. Summary statistics cards:
     - Total Invitations Generated
     - Baraat Guests Count
     - Walima Guests Count
     - Cumulative Link Views
     - Cumulative Card Downloads
  2. Search & Filter Bar:
     - Live search by guest name
     - Filter by event type (`All`, `Baraat`, `Walima`)
  3. Data Table:
     - Columns: Guest Name, Event Type, Status (`created`, `viewed`, `downloaded`), Allocated Seats, Views, Downloads, Created At, Actions.
     - Actions: Copy Invitation URL, Open Guest View in new tab, Delete Invitation.
  4. "New Invitation" modal for creating invitations directly from the desktop browser.
  5. Single-click CSV Export for venue caterers and family elders.
  6. Protected by `x-admin-token` header.

---

## 4. Non-Functional Requirements

| Metric                   | Target                            | Rationale                                                     |
| ------------------------ | --------------------------------- | ------------------------------------------------------------- |
| **Cost**                 | \$0.00 / month                    | Self-hosted on home/office Ubuntu hardware, open-source stack |
| **Initial Page Load**    | $< 800\text{ ms}$ on 4G           | Fast mobile performance for guests                            |
| **API Response Time**    | $< 20\text{ ms}$ (P95)            | SQLite WAL mode provides near-instant in-process reads        |
| **Token Entropy**        | $> 10^{21}$ combinations          | Prevents link brute-forcing and unauthorized crawling         |
| **Mobile Bundle Size**   | $< 2\text{ MB}$ (Hermes bytecode) | Quick downloads, battery-friendly                             |
| **Database Reliability** | WAL mode + automated live backup  | Prevents database lockups or write corruption                 |
