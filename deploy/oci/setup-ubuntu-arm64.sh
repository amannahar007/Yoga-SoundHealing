#!/usr/bin/env bash
set -euo pipefail

# Oracle Cloud Always Free (Ubuntu ARM64 / VM.Standard.A1.Flex) bootstrap script.
# Run once with sudo on a fresh Ubuntu 22.04/24.04 ARM64 VM before deploying the app.

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this script with sudo." >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get upgrade -y
apt-get install -y curl git nginx ufw fail2ban unattended-upgrades ca-certificates gnupg logrotate

# Install Node.js 22 LTS (ARM64 verified)
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs
node -v
npm -v

# Create dedicated non-root application user and directories
if ! id -u ojaswani >/dev/null 2>&1; then
  useradd --system --create-home --shell /bin/bash ojaswani
fi
mkdir -p /opt/ojaswani/app /opt/ojaswani/backups /etc/ssl/cloudflare
chown -R ojaswani:ojaswani /opt/ojaswani

# Firewall: only SSH (22), HTTP (80), HTTPS (443). Keep app port 3000 bound to 127.0.0.1 only.
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# Log rotation for application and backup logs
cat >/etc/logrotate.d/ojaswani <<'EOF'
/var/log/ojaswani-*.log {
  daily
  rotate 14
  compress
  delaycompress
  missingok
  notifempty
  copytruncate
}
EOF

# Automatic OS security updates
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "Base OCI ARM64 setup finished. Next:"
echo "1. Clone repository into /opt/ojaswani/app as user ojaswani."
echo "2. Copy Cloudflare Origin CA cert/key to /etc/ssl/cloudflare/origin.{pem,key} (chmod 600 origin.key)."
echo "3. Create /opt/ojaswani/.env.production (chmod 600, owned by ojaswani)."
echo "4. Install deploy/oci/nginx-ojaswani.conf and deploy/oci/ojaswani-web.service."
