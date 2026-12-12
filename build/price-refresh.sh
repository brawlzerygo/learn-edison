#!/bin/sh
# Daily Build & buy price refresh (Zack, 2026-12-01: "yes we should do a daily price scheduled update").
# Pulls tcgcsv.com's daily copy of TCGplayer prices once (their rule: at most one full sync a day, never from a browser),
# rebuilds data/prices.js and data/prints/, and, once Build & buy is live, publishes only those price files to
# learnretro.com/edison/ (--site hub-staged), so nothing else in progress goes out with them.
# Run by a daily scheduled job in the website-dev agent at about 3 pm Central (Zack, 2026-12-02: tcgcsv posts each day's
# prices around 2 pm Central, so a morning run only ever got yesterday's; "whenever we pull updated prices, it should
# update the website automatically right then"). Log: build/price-refresh.log. By hand: sh build/price-refresh.sh
cd "$(dirname "$0")/.." || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
LOG=build/price-refresh.log
exec >>"$LOG" 2>&1
echo "== $(date '+%Y-%m-%d %H:%M %Z')"
mkdir -p build/raw/tcgcsv
# Nothing new yet? tcgcsv's one-line date file (not a sync) says when its data last changed; skip unless it's newer
# than the prices we have. FORCE=1 rebuilds anyway.
HAVE=$(sed -n 's/.*date:"\([0-9-]*\)".*/\1/p' data/prices.js | head -1)
NEW=$(curl -fsS --max-time 30 https://tcgcsv.com/last-updated.txt | cut -c1-10)
if [ -z "$FORCE" ] && [ -n "$NEW" ] && [ -n "$HAVE" ] && ! [ "$NEW" \> "$HAVE" ]; then echo "tcgcsv still has $NEW (we have $HAVE). Nothing new; skipped."; exit 0; fi
python3 -I build/build_prices.py build/raw/tcgcsv edison || { echo "Stopped: the price build failed. Nothing published."; exit 1; }
# Goat reuses the same download (2026-12-02)
python3 -I build/build_prices.py build/raw/tcgcsv goat --no-download || { echo "Stopped: the Goat price build failed. Nothing published."; exit 1; }
# The Buy page and card marketplace (build/buy-site/) use the same prices.
node build/build_market.mjs || { echo "Stopped: the marketplace build failed. Nothing published."; exit 1; }

DATE=$(sed -n 's/.*date:"\([0-9-]*\)".*/\1/p' data/prices.js | head -1)
# Until Build & buy is live, the new prices go to the preview right away: Build & buy on Edison and Goat, /buy/ and
# /buy/cards/ (their "From $X" totals and "prices from <date>" lines come from these files).
# Build & buy counts as live only when its price file is committed in the hub repo (not just present on disk: the live
# site build leaves an untracked copy there, which wrongly sent prices live on 2026-12-04).
if [ -z "$(git -C hub ls-files edison/data/prices.js)" ] || [ -z "$(git -C hub log -1 --format=%h -- edison/buy 2>/dev/null)" ]; then
  sh build/publish.sh --site site-preview "Prices of $DATE (daily refresh)" || { echo "Stopped: the preview publish failed."; exit 1; }
  echo "Prices of $DATE are on the preview. Build & buy isn't live yet."; exit 0
fi
if [ -n "$(git -C hub diff --cached --name-only)" ]; then echo "Stopped: hub/ already has staged changes. Nothing published."; exit 1; fi
# The card marketplace and /buy/ (live since 2026-12-11) carry the same prices: rebuild hub/buy/ and stage it too.
node build/assemble.mjs --live-buy || { echo "Stopped: the /buy/ build failed. Nothing published."; exit 1; }
git -C hub add buy
cp data/prices.js hub/edison/data/prices.js
cp data/cost.js hub/edison/data/cost.js && git -C hub add edison/data/cost.js
mkdir -p hub/edison/data/prints && cp data/prints/*.json hub/edison/data/prints/
git -C hub add edison/data/prices.js edison/data/prints
if [ -f hub/goat/data/prices.js ]; then
  cp goat/data/prices.js hub/goat/data/prices.js
  cp goat/data/cost.js hub/goat/data/cost.js && git -C hub add goat/data/cost.js
  mkdir -p hub/goat/data/prints && cp goat/data/prints/*.json hub/goat/data/prints/
  git -C hub add goat/data/prices.js goat/data/prints
fi
if [ -z "$(git -C hub diff --cached --name-only)" ]; then echo "Prices unchanged. Nothing to publish."; exit 0; fi
sh build/publish.sh --site hub-staged "Build & buy prices of $DATE" || { echo "Stopped: publish failed."; exit 1; }
echo "Published prices of $DATE."
