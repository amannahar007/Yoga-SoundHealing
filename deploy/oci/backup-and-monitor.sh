#!/usr/bin/env bash
set -euo pipefail

# Periodic OCI host health check, resource telemetry, and Supabase members backup export.
# Example crontab for user ojaswani:
#   */5 * * * * /opt/ojaswani/app/deploy/oci/backup-and-monitor.sh --health >> /var/log/ojaswani-monitor.log 2>&1
#   30 20 * * * /opt/ojaswani/app/deploy/oci/backup-and-monitor.sh --backup >> /var/log/ojaswani-backup.log 2>&1

APP_DIR="/opt/ojaswani/app"
MODE="${1:---health}"
TS="$(date -u '+%Y-%m-%dT%H:%M:%SZ')"

if [ "$MODE" = "--health" ]; then
  if ! curl -fsS --max-time 5 http://127.0.0.1:3000/healthz >/dev/null; then
    echo "[$TS] ERROR: /healthz failed; restarting ojaswani-web"
    sudo systemctl restart ojaswani-web
    exit 1
  fi
  DISK_PCT="$(df -P "$APP_DIR" | awk 'NR==2 {gsub("%",""); print $5}')"
  MEM_USED_PCT="$(free | awk '/Mem:/ {printf("%.0f", ($3/$2)*100)}')"
  echo "[$TS] OK healthz=200 disk_pct=${DISK_PCT}% mem_pct=${MEM_USED_PCT}%"
  if [ "$DISK_PCT" -ge 85 ]; then
    echo "[$TS] WARNING: Disk usage >= 85% ($DISK_PCT%)" >&2
  fi
  exit 0
fi

if [ "$MODE" = "--backup" ]; then
  cd "$APP_DIR"
  set -a
  # shellcheck disable=SC1091
  source /opt/ojaswani/.env.production
  set +a

  npm run backup:members
  mkdir -p /opt/ojaswani/backups
  cp -f backups/members-*.json backups/members-*.xlsx /opt/ojaswani/backups/ 2>/dev/null || true
  # Keep last 30 days of local backup files
  find /opt/ojaswani/backups -type f -mtime +30 -delete
  echo "[$TS] Backup export completed."
  exit 0
fi

echo "Usage: $0 [--health|--backup]" >&2
exit 1
