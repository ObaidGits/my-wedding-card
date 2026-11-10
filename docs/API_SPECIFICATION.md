# REST API Specification

**Base URL**: `http://localhost:3001` (Development) / `https://api.yourdomain.com` (Production)  
**Standard Response Formats**: JSON (`application/json`) / CSV (`text/csv`)

---

## 1. Public Endpoints

### 1.1 System Health Check

`GET /health`

Returns service health, database connectivity, and uptime.

**Response (HTTP 200)**:

```json
{
  "status": "ok",
  "uptime": 124.52,
  "timestamp": "2026-11-10T14:00:00.000Z",
  "version": "1.0.0",
  "database": "connected"
}
```

---

### 1.2 Get Personalized Invitation by Token

`GET /api/invitations/:token`

Used by the Guest Web Portal to load customized event details.

**Crawler Bot Filtering & Analytics Invariant**:

- Real human browser visits increment `viewCount`, record a `guest_view` activity, and advance invitation status to `'viewed'`.
- Preview link crawlers (WhatsApp, Facebook `facebookexternalhit`, Twitterbot, TelegramBot, LinkedInBot, etc.) are detected via User-Agent. Crawlers are logged as `bot_crawl` activity for auditability, but **strictly do not increment `viewCount`** and do not change status.

**Parameters**:

- `token` (path, required): 8–32 character Base62 string.

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "token": "4x9Km2LpQw8Z",
    "guestName": "Uncle Tariq & Family",
    "eventType": "baraat",
    "eventTitle": "Baraat Celebration",
    "coupleNames": "Hafsha & Zeeshan",
    "status": "viewed",
    "viewCount": 3,
    "downloadCount": 1,
    "createdAt": "2026-11-10T12:00:00.000Z"
  }
}
```

**Errors**:

- `400 Bad Request`: `{ "success": false, "error": { "code": "INVALID_TOKEN", "message": "The invitation token format is invalid." } }`
- `404 Not Found`: `{ "success": false, "error": { "code": "NOT_FOUND", "message": "Invitation not found." } }`

---

### 1.3 Record Invitation Card Download

`POST /api/invitations/:token/download`

Called when a guest clicks "Save Invitation Card" / "Download Keepsake". Increments `downloadCount` and sets status to `'downloaded'`.

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "downloadCount": 2,
    "status": "downloaded"
  }
}
```

---

## 2. Mobile Device Authentication & Outbox Endpoints

Mobile devices authenticate via a revocable device token generated during a one-time pairing exchange.

### 2.1 Redeem Pairing Code & Register Device

`POST /api/auth/pair`

Exchanges a 15-minute one-time pairing code (issued by the admin) for a revocable device credential.

**Request Body**:

```json
{
  "code": "4K8P-9XY2",
  "deviceName": "Abba's Samsung S23"
}
```

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "deviceId": "b6a8f102-1324-4f01-9f21-7bc28549d410",
    "deviceToken": "dt_8f93a7491203...",
    "deviceName": "Abba's Samsung S23"
  }
}
```

**Errors**:

- `400 Bad Request`: Missing or invalid pairing code format.
- `410 Gone`: Pairing code has expired or was already used.

---

### 2.2 Verify Device Credentials

`GET /api/auth/verify`

**Headers**:

- `x-device-token: dt_8f93a7491203...`

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "id": "b6a8f102-1324-4f01-9f21-7bc28549d410",
    "name": "Abba's Samsung S23",
    "status": "active"
  }
}
```

**Errors**:

- `401 Unauthorized`: Token missing or device revoked (`DEVICE_REVOKED`).

---

### 2.3 Create Invitation from Mobile (Synchronized)

`POST /api/mobile/invitations`

Called by the mobile app's outbox synchronizer when the phone is online. Emits the public invitation token only after database persistence.

**Headers**:

- `x-device-token: dt_8f93a7491203...`

**Request Body**:

```json
{
  "guestName": "Zubair Bhai",
  "eventType": "baraat",
  "maxGuests": 2,
  "notes": "Colleague",
  "allowDuplicate": false
}
```

**Response (HTTP 201)**:

```json
{
  "success": true,
  "data": {
    "id": "c109f291-b384-4829-9e81-79b8a0114092",
    "token": "9mK2L0pQw8Za",
    "guestName": "Zubair Bhai",
    "eventType": "baraat",
    "status": "created",
    "viewCount": 0,
    "downloadCount": 0,
    "createdAt": "2026-11-10T14:20:00.000Z"
  }
}
```

**Duplicate Prevention (HTTP 409 Conflict)**:
If an invitation already exists for the same guest and event type, the API returns:

```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_INVITATION",
    "message": "An invitation for \"Zubair Bhai\" (baraat) already exists.",
    "existing": {
      "id": "...",
      "token": "...",
      "guestName": "Zubair Bhai",
      "eventType": "baraat",
      "status": "created",
      "createdAt": "..."
    }
  }
}
```

---

### 2.4 Record Android Native Share Sheet Invocation

`POST /api/mobile/invitations/:id/shared`

Called immediately after the parent opens Android's native share sheet (`Share.share()`). Advances status to `'share_opened'`.

**Headers**:

- `x-device-token: dt_8f93a7491203...`

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "id": "c109f291-b384-4829-9e81-79b8a0114092",
    "status": "share_opened"
  }
}
```

---

## 3. Protected Administration Endpoints

> **Authentication**: All endpoints under `/api/admin/*` require the `x-admin-token` header or `Authorization: Bearer <token>` matching `ADMIN_TOKEN_SECRET`.

### 3.1 List All Invitations

`GET /api/admin/invitations`

**Query Parameters**:

- `search` (optional): Case-insensitive substring match on `guestName`.
- `eventType` (optional): Filter by `baraat` or `walima`.

---

### 3.2 Create New Invitation (Admin Direct)

`POST /api/admin/invitations`

Generates a new invitation with a collision-resistant 12-character token and duplicate check.

---

### 3.3 Dashboard Statistics

`GET /api/admin/stats`

Returns aggregated counts for Baraat, Walima, guest views, card downloads, and recent activity.

---

### 3.4 Export Invitations CSV

`GET /api/admin/export`

Returns CSV file stream with columns: `Token,Guest Name,Event Type,Max Guests,Status,Views,Downloads,Created At`.

---

### 3.5 Generate Device Pairing Code

`POST /api/admin/devices/pairing-code`

Generates an 8-character single-use pairing code (`XXXX-XXXX`) expiring in 15 minutes.

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "code": "7M3K-9P2A",
    "expiresAt": "2026-11-10T14:45:00.000Z"
  }
}
```

---

### 3.6 List Paired Devices

`GET /api/admin/devices`

Lists all registered mobile devices, statuses, and last seen timestamps.

---

### 3.7 Revoke Device Access

`POST /api/admin/devices/:id/revoke`

Immediately invalidates the device token; the phone will be rejected on all subsequent requests with `401 DEVICE_REVOKED`.
