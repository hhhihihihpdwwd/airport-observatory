#!/usr/bin/env bash
set -euo pipefail
version='2024.1.5+dfsg-1'
url="https://deb.debian.org/debian/pool/main/f/flightgear-data/flightgear-data-ai_${version}_all.deb"
sha='3fbbe86a1e7e9f41a16119e92c74ebea2e6e48d92181e032658abd59b163e2e4'
mkdir -p .flightgear
if ! test -f .flightgear/aircraft.deb || ! echo "$sha  .flightgear/aircraft.deb" | sha256sum --check --status; then
 curl --fail --location --retry 3 --max-time 300 "$url" -o .flightgear/aircraft.deb
fi
echo "$sha  .flightgear/aircraft.deb" | sha256sum --check
dpkg-deb -x .flightgear/aircraft.deb .flightgear
node scripts/import-flightgear.cjs .flightgear
