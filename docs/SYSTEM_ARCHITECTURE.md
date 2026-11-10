# System Architecture Document

## 1. Architectural Philosophy & Constraints

The system is built as a **zero-cost, self-hosted, edge-resilient monorepo**.
Unlike typical enterprise systems hosted on expensive multi-tenant clouds (AWS, Vercel, Supabase), this architecture operates reliably on a modest self-hosted Ubuntu Linux machine.

Key design constraints:

1. **Zero External Billing**: No recurring cloud bills.
2. **Deterministic Performance**: In-process database engine (SQLite) with zero network roundtrip hops between API and DB.
3. **High Privacy**: Cryptographic token isolation preventing data leakage.
4. **Resilient Local Execution**: Parent mobile app gracefully handles transient network unreachability.

---

## 2. Component Diagram & Topology

```mermaid
graph TD
    subgraph Clients ["Client Applications"]
        Mobile["Parent Mobile App<br/>(React Native / Expo)"]
        GuestBrowser["Guest Web Browser<br/>(React / Vite)"]
        AdminBrowser["Admin Web Browser<br/>(React / Vite)"]
    end

    subgraph ReverseProxy ["Edge & Reverse Proxy"]
        Caddy["Caddy Server<br/>• Auto Let's Encrypt HTTPS<br/>• Gzip / Zstandard<br/>• Security Headers"]
    end

    subgraph ApplicationServer ["Ubuntu Host Application Runtime"]
        API["Hono REST API (Port 3001)<br/>• Node.js 24 LTS<br/>• Zod Validation<br/>• CORS & Rate Limiting"]
        GuestStatic["Static File Server (Port 5173 / Nginx)"]
        AdminStatic["Static File Server (Port 5174 / Nginx)"]
    end

    subgraph DataStorage ["Local Persistent Storage"]
        DB[("SQLite 3 Engine<br/>• WAL Mode<br/>• File: data/wedding.db")]
        BackupStorage["Gzip Compressed Backups<br/>• Retention: 14 days<br/>• Path: backups/"]
    end

    Mobile -->|REST API (JSON)| Caddy
    GuestBrowser -->|HTTP GET /invite/:token| Caddy
    AdminBrowser -->|HTTP GET/POST /api/admin| Caddy

    Caddy -->|Proxy :3001| API
    Caddy -->|Proxy :5173| GuestStatic
    Caddy -->|Proxy :5174| AdminStatic

    API <-->|In-Process better-sqlite3| DB
    DB -.->|Live Online Backup| BackupStorage
```

---

## 3. Detailed Data Flows

### 3.1 Invitation Creation Flow

```mermaid
sequenceDiagram
    autonumber
    actor Parent as Parent (Mobile App)
    participant API as Hono API
    participant DB as SQLite DB

    Parent->>API: POST /api/admin/invitations<br/>{ guestName, eventType: "baraat" }
    API->>API: Validate with Zod schema
    API->>API: Generate 12-char CSPRNG Base62 Token
    API->>DB: INSERT INTO invitations (id, token, guestName, eventType, ...)
    DB-->>API: Row persisted
    API-->>Parent: HTTP 201 Created<br/>{ token, guestName, eventType }
    Parent->>Parent: Build URL: https://domain/invite/{token}
    Parent->>Parent: Open Android Native Share Sheet (WhatsApp)
```

### 3.2 Guest View & Engagement Flow

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Honored Guest
    participant Web as Guest Web App
    participant API as Hono API
    participant DB as SQLite DB

    Guest->>Web: Opens link https://domain/invite/{token}
    Web->>API: GET /api/invitations/{token}
    API->>API: Validate token format (regex)
    API->>DB: SELECT * FROM invitations WHERE token = ?
    DB-->>API: Invitation Record
    API->>DB: UPDATE invitations SET view_count = view_count + 1
    API->>DB: INSERT INTO invitation_activities (type: "view", ip_hash, ...)
    API-->>Web: HTTP 200 OK (Public Safe View DTO)
    Web-->>Guest: Render Animated Royal Invitation Card
```

### 3.3 Card Download Flow

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Honored Guest
    participant Web as Guest Web App
    participant API as Hono API
    participant DB as SQLite DB

    Guest->>Web: Clicks "Save Invitation Card"
    Web->>API: POST /api/invitations/{token}/download
    API->>DB: UPDATE invitations SET download_count = download_count + 1, status = 'downloaded'
    API->>DB: INSERT INTO invitation_activities (type: "download", ...)
    API-->>Web: HTTP 200 OK { downloadCount }
    Web-->>Guest: Triggers local browser card download
```

---

## 4. Key Architectural Decisions

1. **Monorepo Architecture**: Managed via `pnpm` with workspaces. Code contracts (`@wedding/contracts`) and utilities (`@wedding/shared`) are shared across mobile, frontend web, and backend API with zero code duplication.
2. **In-Process SQLite vs External DB**: Traditional cloud databases incur latency (20-100ms per query over network) and recurring charges. In-process SQLite via `better-sqlite3` runs synchronously in sub-millisecond execution times and requires zero maintenance.
3. **Write-Ahead Logging (WAL)**: Configured with `PRAGMA journal_mode = WAL;` and `PRAGMA synchronous = NORMAL;`. Readers never block writers, and writers never block readers.
4. **Hermes Engine for Mobile**: Expo is configured to compile JavaScript directly to Hermes bytecode (`.hbc`), providing instant app launch on budget Android devices.
