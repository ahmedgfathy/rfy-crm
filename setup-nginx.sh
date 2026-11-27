
#!/usr/bin/env bash
set -Eeuo pipefail

# ==========================================
# RFY - Next.js + Nginx WSL Setup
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

# Check project
if [[ ! -f "$PROJECT_DIR/package.json" ]]; then
    echo "ERROR: package.json not found."
    echo "Run this script inside your Next.js project."
    exit 1
fi

# Load NVM if installed
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"

if [[ -s "$NVM_DIR/nvm.sh" ]]; then
    source "$NVM_DIR/nvm.sh"
fi

# Check Node and pnpm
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

# Install Nginx
echo "[1/6] Installing Nginx..."

sudo apt-get update
sudo apt-get install -y nginx curl

# Install project dependencies
echo "[2/6] Installing project dependencies..."

cd "$PROJECT_DIR"
pnpm install

# Configure Next.js for local development
echo "[3/6] Configuring Next.js..."

# Create Nginx reverse proxy configuration
echo "[4/6] Configuring Nginx..."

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

        # WebSocket / Next.js development HMR
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_buffering off;
        proxy_read_timeout 300s;
    }
}
EOF

# Enable site
sudo ln -sfn \
    "/etc/nginx/sites-available/$PROJECT_NAME" \
    "/etc/nginx/sites-enabled/$PROJECT_NAME"

# Disable default site
sudo rm -f /etc/nginx/sites-enabled/default

# Validate configuration
sudo nginx -t

# Configure Next.js startup service
echo "[5/6] Configuring Next.js startup..."

if [[ -d /run/systemd/system ]] && command -v systemctl >/dev/null 2>&1; then

    sudo tee "/etc/systemd/system/${SERVICE_NAME}.service" > /dev/null <<EOF
[Unit]
Description=RFY Next.js Development Server
After=network.target

[Service]
Type=simple
User=${USER}
WorkingDirectory=${PROJECT_DIR}
Environment=HOME=${HOME}
Environment=NVM_DIR=${NVM_DIR}
Environment=PATH=${PATH}
ExecStart=/bin/bash -lc 'source "\$NVM_DIR/nvm.sh" && cd "${PROJECT_DIR}" && pnpm dev --hostname 127.0.0.1 --port ${APP_PORT}'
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

    nohup bash -lc \
        'source "$HOME/.nvm/nvm.sh" && cd "'"$PROJECT_DIR"'" && pnpm dev --hostname 127.0.0.1 --port '"$APP_PORT"'' \
        > "$LOG_FILE" 2>&1 &

    echo $! > "$PID_FILE"
fi

# Start/reload Nginx
echo "[6/6] Starting Nginx..."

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
echo ""
echo "Project: $PROJECT_DIR"
echo "Node: $(node -v)"
echo "pnpm: $(pnpm -v)"
echo ""
echo "Next.js: http://127.0.0.1:${APP_PORT}"
echo "Nginx:   http://localhost"
echo ""
echo "Open: http://localhost"
echo ""
echo "======================================"
