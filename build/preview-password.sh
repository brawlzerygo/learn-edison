#!/bin/sh
# Change the preview password (preview.learnretro.com and preview-play.learnretro.com) in one step.
# Zack, 2026-12-15: "whats the best way to easily change the preview password without prompting you every time?"
# Run from anywhere:  sh "build/preview-password.sh"
# It asks for the new password twice (hidden), puts only its SHA-256 hash in build/preview-gate/gate.js (the password
# itself is never saved or printed), then republishes both previews. Every browser asks for the new password once.
set -e
cd "$(dirname "$0")/.."
GATE=build/preview-gate/gate.js

printf 'New preview password: '; stty -echo; read -r P1; stty echo; echo
printf 'Type it again: '; stty -echo; read -r P2; stty echo; echo
[ -n "$P1" ] || { echo "Empty password. Nothing changed."; exit 1; }
[ "$P1" = "$P2" ] || { echo "The two didn't match. Nothing changed."; exit 1; }

H=$(printf '%s' "$P1" | shasum -a 256 | cut -d' ' -f1)
P1=; P2=
sed -i '' "s/var HASH = '[0-9a-f]*'/var HASH = '$H'/" "$GATE"
grep -q "var HASH = '$H'" "$GATE" || { echo "Couldn't write the new hash. Nothing published."; exit 1; }
echo "Password updated. Publishing both previews..."

sh build/publish.sh --site site-preview "New preview password"
sh build/publish.sh --site play-preview "New preview password"
echo "Done. Both previews now ask for the new password."
