# Self-Hosted Ubuntu Deployment Guide

## 1. Overview & Architecture

This guide details how to self-host the Wedding Invitation Platform on an existing Ubuntu machine at zero recurring cost.

---

## 2. Option A: Bare-Metal Ubuntu Deployment (Recommended for Lightest Overhead)

### Step 1: Install Node.js & Caddy

```bash
# Install Node.js 22/24 LTS
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs caddy sqlite3

# Install pnpm
sudo npm install -g pnpm@12.11.2
```

### Step 2: Build the Application

```bash
cd /home/obaid/Downloads/hafsha-zeeshan-wedding
pnpm install
pnpm build
```

### Step 3: Configure Systemd Service

Copy `infra/self-host/systemd/wedding-api.service` to `/etc/systemd/system/`:

```bash
sudo cp infra/self-host/systemd/wedding-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now wedding-api
sudo systemctl status wedding-api
```

### Step 4: Configure Caddy Reverse Proxy

Edit `/etc/caddy/Caddyfile` using the template in `infra/caddy/Caddyfile`:

```caddy
wedding.yourdomain.com {
    encode gzip zstd
    root * /home/obaid/Downloads/hafsha-zeeshan-wedding/apps/guest-web/dist
    file_server
    try_files {path} /index.html
}

api.yourdomain.com {
    encode gzip zstd
    reverse_proxy 127.0.0.1:3001
}

admin.yourdomain.com {
    encode gzip zstd
    root * /home/obaid/Downloads/hafsha-zeeshan-wedding/apps/admin-web/dist
    file_server
    try_files {path} /index.html
}
```

Reload Caddy:

```bash
sudo systemctl reload caddy
```

Caddy will automatically request and renew free TLS/SSL certificates from Let's Encrypt!

---

## 3. Option B: Docker Compose Deployment

If you prefer containerized management:

```bash
cd infra/docker
docker compose up -d --build
```

This launches:

- `wedding-api` on port `3001`
- `wedding-guest-web` on port `5173`
- `wedding-admin-web` on port `5174`
- Persistent SQLite storage mapped to `../../data`.

---

## 4. Overcoming Home Networking & CGNAT Constraints (Zero-Cost)

Many home residential internet connections do not have public IPv4 addresses and are behind **Carrier-Grade NAT (CGNAT)** or blocked by ISP port 80/443 restrictions.

### Free Solution: Cloudflare Tunnels (`cloudflared`)

Cloudflare Tunnel creates an encrypted outbound connection from your Ubuntu machine to Cloudflare's edge network, completely bypassing CGNAT, dynamic IPs, and router port-forwarding requirements for free:

1. Create a free Cloudflare account and add your domain (or free domain).
2. Install `cloudflared` on Ubuntu:
   ```bash
   curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
   sudo dpkg -i cloudflared.deb
   ```
3. Authenticate and create a tunnel:
   ```bash
   cloudflared tunnel login
   cloudflared tunnel create wedding-platform
   ```
4. Map your subdomains to local ports (`3001` for API, `5173` for guest web, `5174` for admin web).
5. Run the tunnel as a system service:
   ```bash
   sudo cloudflared service install
   ```

---

## 5. Automated Daily SQLite Backups

Add the backup script to crontab:

```bash
crontab -e
```

Add the line:

```cron
# Run live SQLite backup every day at 3:00 AM
0 3 * * * /home/obaid/Downloads/hafsha-zeeshan-wedding/infra/self-host/backup-sqlite.sh >> /home/obaid/Downloads/hafsha-zeeshan-wedding/logs/backup.log 2>&1
```

---

## 6. Disaster Recovery & Rollback

If a bad migration or corruption occurs:

```bash
# Restore from the latest verified backup:
bash infra/self-host/restore-sqlite.sh backups/wedding_backup_YYYYMMDD_HHMMSS.db.gz
```

The script creates a pre-restore safety copy and verifies integrity before replacing the live database.
