// The computer levels against each other: node build/test_levels.js [games per pair] [edison|goat] [levels led, e.g. advanced,tournament]
// Each level plays the level below it, seats and decks swapped every game. Runs on the YGOPro engine, the one players run since 1.84
// (2026-12-01), through play/engine-ygo/tests/levels.mjs; the old engine's version is in git history (before 2026-12-01).
const { execFileSync } = require('child_process'), path = require('path');
const N = +process.argv[2] || 10, FMT = process.argv[3] || 'edison', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const L = ['beginner', 'intermediate', 'advanced', 'tournament'];
for (let i = 1; i < L.length; i++) { const hi = L[i], lo = L[i - 1]; if (ONLY && !ONLY.includes(hi)) continue;
  const out = execFileSync('node', [path.join(__dirname, '../play/engine-ygo/tests/levels.mjs'), hi, lo, String(N), FMT], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const j = JSON.parse(out.trim().split('\n').pop()); console.log(`${hi} vs ${lo}: ${hi} won ${j.won}/${j.done} (${j.pct}%), errors ${j.errs}, ms per decision ${j.msHi} vs ${j.msLo}`); }
