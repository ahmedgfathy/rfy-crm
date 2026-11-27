#!/usr/bin/env bash
set -Eeuo pipefail

# ==========================================
# RFY - Next.js + Nginx production setup (WSL)
# URL: http://localhost
# ==========================================

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="rfy"
APP_PORT=3000
NGINX_PORT=80
SERVICE_NAME="rfy-nextjs"

echo "======================================"
echo "  RFY Next.js + Nginx Setup"
echo "======================================"

if [[ ! -f "$PROJECT_DIR/package.json" ]]; then
    echo "ERROR: package.json not found."
    echo "Run this script inside your Next.js project."
    exit 1
fi

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ -s "$NVM_DIR/nvm.sh" ]]; then
    source "$NVM_DIR/nvm.sh"
fi

if ! command -v node >/dev/null 2>&1; then
    echo "ERROR: Node.js is not installed."
    exit 1
fi

if ! command -v pnpm >/dev/null 2>&1; then
    echo "ERROR: pnpm is not installed."
    exit 1
fi

echo "Node: $(node -v)"
echo "pnpm: $(pnpm -v)"

cd "$PROJECT_DIR"

echo "[1/7] Installing Nginx..."
sudo apt-get update
sudo apt-get install -y nginx curl

echo "[2/7] Installing project dependencies..."
pnpm install --frozen-lockfile

echo "[3/7] Backing up the database (if present)..."
if [[ -f "$PROJECT_DIR/prisma/dev.db" ]]; then
    "$PROJECT_DIR/scripts/backup-db.sh" "$PROJECT_DIR/backups"
else
    echo "No database yet; it will be created by migrations."
fi

echo "[4/7] Applying migrations and syncing permissions..."
pnpm prisma generate
pnpm prisma migrate deploy
pnpm db:sync-rbac

if [[ -z "${ADMIN_EMAIL:-}" ]]; then
    echo "NOTE: ADMIN_EMAIL is not set. If this is a fresh install, create the"
    echo "      first administrator afterwards with:"
    echo "      ADMIN_EMAIL=... ADMIN_PASSWORD=... pnpm db:seed"
fi

echo "[5/7] Building the production bundle..."
pnpm build

echo "[6/7] Configuring Nginx..."
sudo tee "/etc/nginx/sites-available/$PROJECT_NAME" > /dev/null <<EOF
server {
    listen 127.0.0.1:${NGINX_PORT};
    server_name localhost;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};

        proxy_http_version 1.1;

        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        proxy_buffering off;
        proxy_read_timeout 300s;
    }
}
EOF

sudo ln -sfn \
    "/etc/nginx/sites-available/$PROJECT_NAME" \
    "/etc/nginx/sites-enabled/$PROJECT_NAME"
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t

echo "[7/7] Configuring the Next.js service..."
if [[ -d /run/systemd/system ]] && command -v systemctl >/dev/null 2>&1; then
    sudo tee "/etc/systemd/system/${SERVICE_NAME}.service" > /dev/null <<EOF
[Unit]
Description=RFY Next.js Production Server
After=network.target

[Service]
Type=simple
User=${USER}
WorkingDirectory=${PROJECT_DIR}
Environment=NODE_ENV=production
Environment=HOME=${HOME}
Environment=NVM_DIR=${NVM_DIR}
Environment=PATH=${PATH}
EnvironmentFile=-${PROJECT_DIR}/.env
ExecStart=/bin/bash -lc 'source "\$NVM_DIR/nvm.sh" && cd "${PROJECT_DIR}" && pnpm start --hostname 127.0.0.1 --port ${APP_PORT}'
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

    sudo systemctl daemon-reload
    sudo systemctl enable "$SERVICE_NAME"
    sudo systemctl restart "$SERVICE_NAME"
else
    echo "Systemd is not enabled. Using background startup."

    PID_FILE="$HOME/.${SERVICE_NAME}.pid"
    LOG_FILE="$HOME/.${SERVICE_NAME}.log"

    if [[ -f "$PID_FILE" ]]; then
        OLD_PID="$(cat "$PID_FILE")"
        if kill -0 "$OLD_PID" 2>/dev/null; then
            kill "$OLD_PID" || true
        fi
    fi

    NODE_ENV=production nohup bash -lc \
        'source "$HOME/.nvm/nvm.sh" && cd "'"$PROJECT_DIR"'" && NODE_ENV=production pnpm start --hostname 127.0.0.1 --port '"$APP_PORT"'' \
        > "$LOG_FILE" 2>&1 &

    echo $! > "$PID_FILE"
fi

if command -v systemctl >/dev/null 2>&1 && [[ -d /run/systemd/system ]]; then
    sudo systemctl enable nginx
    sudo systemctl restart nginx
else
    sudo service nginx restart
fi

echo ""
echo "======================================"
echo "  SETUP COMPLETE"
echo "======================================"
echo "Project: $PROJECT_DIR"
echo "Next.js: http://127.0.0.1:${APP_PORT} (production)"
echo "Nginx:   http://localhost"
echo "Backups: $PROJECT_DIR/backups"
echo "======================================"
