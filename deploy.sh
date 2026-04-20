#!/usr/bin/env bash
# ==========================================================================
# CPAx — Deploy static site to Namecheap shared hosting (cpax.us)
# Reads credentials from .env, uploads over SFTP (port 21098) via lftp.
# Usage: ./deploy.sh
# Requires: lftp  (install via `brew install lftp` on macOS)
# ==========================================================================

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"

if [[ ! -f .env ]]; then
    echo "ERROR: .env not found in $HERE" >&2
    exit 1
fi

if ! command -v lftp >/dev/null 2>&1; then
    echo "ERROR: lftp not installed. Run: brew install lftp" >&2
    exit 1
fi

# Load credentials
set -a
# shellcheck disable=SC1091
source ./.env
set +a

: "${CPAX_SFTP_HOST:?missing in .env}"
: "${CPAX_SFTP_PORT:?missing in .env}"
: "${CPAX_SFTP_USER:?missing in .env}"
: "${CPAX_SFTP_PASSWORD:?missing in .env}"
: "${CPAX_REMOTE_DIR:=public_html}"

echo "Deploying site to sftp://$CPAX_SFTP_HOST:$CPAX_SFTP_PORT/$CPAX_REMOTE_DIR/"
echo

# lftp mirror -R uploads every file in the local dir to the remote, creating
# subdirs as needed. Excludes are explicit: credentials, welcome PDF, the deploy
# script itself, and macOS metadata.
lftp -u "$CPAX_SFTP_USER,$CPAX_SFTP_PASSWORD" -p "$CPAX_SFTP_PORT" "sftp://$CPAX_SFTP_HOST" <<EOF
set sftp:auto-confirm yes
set ssl:verify-certificate no
set mirror:use-pget-n 3
mirror --reverse \
       --verbose \
       --parallel=4 \
       --exclude-glob .env \
       --exclude-glob .env.* \
       --exclude-glob .gitignore \
       --exclude-glob .DS_Store \
       --exclude-glob deploy.sh \
       --exclude-glob namecheap.pdf \
       --exclude-glob '*.md' \
       ./ $CPAX_REMOTE_DIR/
bye
EOF

echo
echo "Done. Visit ${CPAX_DOMAIN:-https://cpax.us}"
