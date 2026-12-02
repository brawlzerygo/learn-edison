#!/bin/sh
# Daily Build & buy price refresh (Zack, 2026-12-01: "yes we should do a daily price scheduled update").
# Pulls tcgcsv.com's daily copy of TCGplayer prices once (their rule: at most one full sync a day, never from a browser),
# rebuilds data/prices.js and data/prints/, and, once Build & buy is live, publishes only those price files to
# learnretro.com/edison/ (--site hub-staged), so nothing else in progress goes out with them.
# Run by a daily scheduled job in the website session. Log: build/price-refresh.log. By hand: sh build/price-refresh.sh
cd "$(dirname "$0")/.." || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
LOG=build/price-refresh.log
exec >>"$LOG" 2>&1
echo "== $(date '+%Y-%m-%d %H:%M %Z')"
mkdir -p build/raw/tcgcsv
python3 -I build/build_prices.py build/raw/tcgcsv edison || { echo "Stopped: the price build failed. Nothing published."; exit 1; }
# Goat reuses the same download (2026-12-02)
python3 -I build/build_prices.py build/raw/tcgcsv goat --no-download || { echo "Stopped: the Goat price build failed. Nothing published."; exit 1; }

if [ ! -f hub/edison/data/prices.js ]; then echo "Build & buy isn't live yet: prices refreshed here only."; exit 0; fi
if [ -n "$(git -C hub diff --cached --name-only)" ]; then echo "Stopped: hub/ already has staged changes. Nothing published."; exit 1; fi
cp data/prices.js hub/edison/data/prices.js
mkdir -p hub/edison/data/prints && cp data/prints/*.json hub/edison/data/prints/
git -C hub add edison/data/prices.js edison/data/prints
if [ -f hub/goat/data/prices.js ]; then
  cp goat/data/prices.js hub/goat/data/prices.js
  mkdir -p hub/goat/data/prints && cp goat/data/prints/*.json hub/goat/data/prints/
  git -C hub add goat/data/prices.js goat/data/prints
fi
if [ -z "$(git -C hub diff --cached --name-only)" ]; then echo "Prices unchanged. Nothing to publish."; exit 0; fi
DATE=$(sed -n 's/.*date:"\([0-9-]*\)".*/\1/p' data/prices.js | head -1)
sh build/publish.sh --site hub-staged "Build & buy prices of $DATE" || { echo "Stopped: publish failed."; exit 1; }
echo "Published prices of $DATE."
