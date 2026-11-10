# Local Development Guide

## 1. Quick Launch Workflow

To run the entire platform locally, open a terminal in the project root and execute:

```bash
# 1. Bootstrap dependencies and database
bash scripts/setup.sh

# 2. Run backend API, Guest Web, and Admin Web concurrently
pnpm dev
```

This launches:

- **Hono REST API**: [http://localhost:3001](http://localhost:3001)
- **Guest Web Portal**: [http://localhost:5173](http://localhost:5173)
- **Admin Dashboard**: [http://localhost:5174](http://localhost:5174)

---

## 2. Running Individual Workspaces

You can also run workspaces independently in separate terminal windows:

### Backend REST API (`apps/api`)

```bash
pnpm dev:api
```

- Listens on `http://localhost:3001`.
- Live file reload enabled via `tsx watch`.
- Automatically executes migrations on startup.

### Guest Invitation Portal (`apps/guest-web`)

```bash
pnpm dev:guest
```

- Available at `http://localhost:5173`.
- Test public route: `http://localhost:5173/invite/<token>`.
- If opened without a token, displays interactive preview mode.

### Admin Dashboard (`apps/admin-web`)

```bash
pnpm dev:admin
```

- Available at `http://localhost:5174`.
- Proxies `/api/*` requests to port `3001`.

### Parent Mobile App (`apps/mobile`)

```bash
pnpm dev:mobile
```

- Starts the Expo Metro bundler.
- Scan the QR code using the **Expo Go** app on your Android or iOS device.
- Ensure your mobile device is on the same local Wi-Fi network as your computer.
- Set `EXPO_PUBLIC_API_URL=http://<your-local-ip>:3001` in your `.env` file for physical device communication.

---

## 3. Verification & Quality Gates

Run these commands before committing any code:

```bash
# Run unit and integration tests
pnpm test

# Run TypeScript typechecks across all 7 projects
pnpm typecheck

# Run ESLint
pnpm lint

# Run Prettier code formatting check
pnpm format:check

# Run Expo doctor
pnpm doctor
```
