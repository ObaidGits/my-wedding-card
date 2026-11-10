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

Used by the Guest Web Portal to load customized event details. Automatically records a view event and increments `viewCount`.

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

Called when a guest clicks "Save Invitation Card".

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

## 2. Protected Administration Endpoints

> **Authentication**: All endpoints under `/api/admin/*` require the `x-admin-token` header or `Authorization: Bearer <token>` matching `ADMIN_TOKEN_SECRET`.

### 2.1 List All Invitations

`GET /api/admin/invitations`

**Query Parameters**:

- `search` (optional): Case-insensitive substring match on `guestName`.
- `eventType` (optional): Filter by `baraat` or `walima`.

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": [
    {
      "id": "e5b8d234-c782-411a-8e2b-1029384756ab",
      "token": "4x9Km2LpQw8Z",
      "guestName": "Uncle Tariq & Family",
      "eventType": "baraat",
      "maxGuests": 4,
      "status": "viewed",
      "viewCount": 3,
      "downloadCount": 1,
      "lastViewedAt": "2026-11-10T13:45:00.000Z",
      "notes": "Maternal uncle",
      "createdAt": "2026-11-10T12:00:00.000Z",
      "updatedAt": "2026-11-10T13:45:00.000Z"
    }
  ],
  "meta": {
    "total": 1
  }
}
```

---

### 2.2 Create New Invitation

`POST /api/admin/invitations`

Generates a new invitation with a collision-resistant 12-character token.

**Request Body**:

```json
{
  "guestName": "Uncle Tariq & Family",
  "eventType": "baraat",
  "maxGuests": 4,
  "notes": "Maternal uncle"
}
```

**Response (HTTP 201)**:

```json
{
  "success": true,
  "data": {
    "id": "e5b8d234-c782-411a-8e2b-1029384756ab",
    "token": "4x9Km2LpQw8Z",
    "guestName": "Uncle Tariq & Family",
    "eventType": "baraat",
    "maxGuests": 4,
    "status": "created",
    "viewCount": 0,
    "downloadCount": 0,
    "lastViewedAt": null,
    "notes": "Maternal uncle",
    "createdAt": "2026-11-10T14:10:00.000Z",
    "updatedAt": "2026-11-10T14:10:00.000Z"
  }
}
```

---

### 2.3 Dashboard Statistics

`GET /api/admin/stats`

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "totalInvitations": 142,
    "baraatCount": 78,
    "walimaCount": 64,
    "totalViews": 215,
    "totalDownloads": 98,
    "recentCreatedCount": 14
  }
}
```

---

### 2.4 Export Invitations CSV

`GET /api/admin/export`

Returns a CSV file stream: `Content-Type: text/csv`.

```csv
Token,Guest Name,Event Type,Max Guests,Status,Views,Downloads,Created At
4x9Km2LpQw8Z,"Uncle Tariq & Family",baraat,4,viewed,3,1,2026-11-10T12:00:00.000Z
```

---

### 2.5 Delete Invitation

`DELETE /api/admin/invitations/:id`

**Response (HTTP 200)**:

```json
{
  "success": true,
  "data": {
    "id": "e5b8d234-c782-411a-8e2b-1029384756ab",
    "deleted": true
  }
}
```
