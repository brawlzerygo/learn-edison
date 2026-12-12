// Picks the Perfect Circle decks for the game's tiers from Format Library's event lists (perfect-circle-engine, 2026-12-04; Zack approved
// the decks the same day). Built the way build/curate_topdeck.mjs builds Edison's: tiers by how often each deck type is played, up to 5
// named versions per deck, each with who ran it, the event and the placement (shown only in the deck's info tooltip), plus a few Starter decks.
// Reads build/raw/pc/decks/fl-lists.json (build/fetch_pc_decks.mjs) and play/data/pc.js; writes build/raw/pc/decks/pc-curated.json.
// Every list must be legal under the September 2007 list: every card in the Perfect Circle pool, Forbidden 0, Limited 1, Semi-Limited 2
// (Main + Side), Main 40 to 60, Fusion Deck and Side Deck 15 at most. A list that isn't is dropped and named in `dropped`.
//   node build/curate_pc.mjs
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..'), DIR = path.join(ROOT, 'build/raw/pc/decks');
const RAW = JSON.parse(fs.readFileSync(path.join(DIR, 'fl-lists.json'), 'utf8'));
const GAL = JSON.parse(fs.readFileSync(path.join(DIR, 'fl-gallery.json'), 'utf8')).deckTypes;
const ctx = {}; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'play/data/pc.js'), 'utf8'), ctx);
const CARDS = ctx.FORMATS.pc.cards, BYID = new Map(CARDS.map(c => [+c.id, c])), BYN = new Map(CARDS.map(c => [c.n, c]));
// Format Library's number for a card we list under another print's id: mapped by the pool record (pool.json keeps both)
const POOL = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/raw/pc/pool.json'), 'utf8')).cards, FLID = new Map(POOL.map(p => [+p.code, +p.id]));
// an alternate-art number (Cyber Dragon 70095155) plays as its original card: YGOPro's data gives the alias
vm.runInContext(fs.readFileSync(path.join(ROOT, 'play/engine-ygo/data.js'), 'utf8'), ctx); const ALIAS = id => { const d = ctx.YGO_DATA.D[id]; return d && d[0] ? +d[0] : null; };
// alternate prints YGOPro's data doesn't list: mapped by hand to the original (same card, same name)
const ALT = new Map([[70828913, 70828912 /* Premature Burial */], [76922030, 76922029 /* Don Zaloog */], [29228530, 29228529 /* Spell Reproduction */]]);
const ours0 = id => BYID.has(id) ? id : FLID.has(id) && BYID.has(FLID.get(id)) ? FLID.get(id) : ALIAS(id) && BYID.has(ALIAS(id)) ? ALIAS(id) : ALIAS(id) && FLID.has(ALIAS(id)) ? FLID.get(ALIAS(id)) : null;
const ours = id => ours0(ALT.get(id) || id);
const LIM = c => c.b === 'F' ? 0 : c.b === 'L' ? 1 : c.b === 'S' ? 2 : 3;
const MAXV = 5, TOTAL = RAW.decks;
const out = { source: 'Format Library (formatlibrary.com), Perfect Circle event decks', url: 'https://formatlibrary.com/formats/perfect-circle', fetched: RAW.fetched, decks: [], dropped: [] };
function legal(l) {
  const z = {}; for (const k of ['main', 'extra', 'side']) { z[k] = []; for (const id of l[k] || []) { const o = ours(id); if (o == null) return `card ${id} isn't in the Perfect Circle pool`; z[k].push(o); } }
  if (z.main.length < 40 || z.main.length > 60) return `Main Deck ${z.main.length}`; if (z.extra.length > 15) return `Fusion Deck ${z.extra.length}`; if (z.side.length > 15) return `Side Deck ${z.side.length}`;
  const n = new Map(); for (const id of [...z.main, ...z.extra, ...z.side]) n.set(id, (n.get(id) || 0) + 1);
  // copies count by name (two prints of one card share the limit)
  const byName = new Map(); for (const [id, k] of n) { const c = BYID.get(id); byName.set(c.n, (byName.get(c.n) || 0) + k); }
  for (const [nm, k] of byName) { const lim = LIM(BYN.get(nm)); if (k > lim) return `${k} ${nm} (limit ${lim})`; }
  Object.assign(l, z); return null;
}
const overlap = (a, b) => { const m = new Map(); a.forEach(x => m.set(x, (m.get(x) || 0) + 1)); let s = 0; b.forEach(x => { if (m.get(x) > 0) { s++; m.set(x, m.get(x) - 1); } }); return s / Math.max(a.length, b.length); };
// tiers by how often the deck type was played (its share of Format Library's Perfect Circle event decks): Top 5 the five most played,
// Competitive the next ones with 5+ lists, Rogue 2 to 4 lists, Casual a single list
const types = Object.entries(RAW.types).sort((a, b) => b[1].count - a[1].count);
const tierOf = (i, n) => i < 5 ? 'Top 5' : n >= 5 ? 'Competitive' : n >= 2 ? 'Rogue' : 'Casual';
const usedPoster = new Set();
for (const [i, [type, t]] of types.entries()) {
  const keep = [];
  for (const l of t.lists) {
    if (keep.length >= MAXV) break;
    const why = legal(l); if (why) { out.dropped.push(`${type}: ${l.standing} at ${l.event}: ${why}`); continue; }
    if (keep.some(k => overlap(k.main, l.main) > 0.9)) { out.dropped.push(`${type}: ${l.standing} at ${l.event}: over 90% the same as a version already kept`); continue; }
    keep.push(l);
  }
  if (!keep.length) { out.dropped.push(`${type}: no legal list`); continue; }
  out.decks.push({ name: type, tier: tierOf(i, t.count), share: Math.round(1000 * t.count / TOTAL) / 10, decksInMeta: t.count, poster: poster(type, keep),
    versions: nameVersions(keep).map(l => ({ name: l.vname, label: `${ordinal(l.standing)} at ${l.event}${l.date ? ', ' + fmtDate(l.date) : ''}`, player: l.player, event: l.event, date: l.date, players: l.players || null, standing: l.standing, main: l.main, extra: l.extra, side: l.side })) });
}
// each deck's thumbnail: Format Library's own picture for the deck type when it's in the pool and not already used, else the deck's most-run monster
function poster(type, keep) {
  const g = GAL.find(x => x.name === type), c = g && ours(+g.centerCardArtworkId);
  if (c && !usedPoster.has(c)) { usedPoster.add(c); return c; }
  const n = new Map(); for (const l of keep) for (const id of l.main) if (BYID.get(id).atk != null) n.set(id, (n.get(id) || 0) + 1);
  const pick = [...n].sort((a, b) => b[1] - a[1]).map(x => x[0]).find(id => !usedPoster.has(id)); if (pick) usedPoster.add(pick); return pick || c;
}
// version names as for Edison: the card a version runs most that the deck's core doesn't
function nameVersions(keep) {
  const nm = id => BYID.get(id).n, sets = keep.map(l => new Set([...l.main, ...l.extra].map(nm))), core = new Set();
  for (const n of new Set(sets.flatMap(x => [...x]))) if (sets.filter(x => x.has(n)).length * 2 >= keep.length) core.add(n);
  const used = new Set();
  for (const l of keep) { const c = new Map(); for (const id of l.main) { const n = nm(id); if (!core.has(n)) c.set(n, (c.get(n) || 0) + 1); }
    const pick = [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]).find(n => !used.has(n));
    l.vname = keep.length === 1 ? 'Tournament list' : pick ? `${pick} build` : used.has('Core list') ? `${ordinal(l.standing)} place list` : 'Core list'; used.add(pick || l.vname); }
  return keep;
}
function ordinal(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function fmtDate(d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
// Starter decks: four easy-to-play strategies, each the deck's first kept tournament list, with a plain line on how it plays
// (written from the cards the list runs and their 2007 text)
const STARTERS = {
  'Gadget': 'Every Gadget you summon adds the next Gadget from your Deck to your hand, so you always have a monster to play, backed by Traps that stop big plays.',
  'Six Samurai': 'Grandmaster of the Six Samurai comes out free when you control a Six Samurai, so the field fills fast, and Command Knight powers up your Warriors.',
  'Gravekeeper': "Necrovalley powers up your Gravekeeper's monsters and shuts down cards that use the Graveyard, and Gravekeeper's Spy brings out a second monster when it flips.",
  'Zombie': 'Pyramid Turtle and Zombie Master bring more Zombies onto the field, and Book of Life brings one back from the Graveyard while banishing one of the opponent\'s monsters.',
};
out.starters = Object.entries(STARTERS).map(([name, line]) => { const d = out.decks.find(x => x.name === name), v = d.versions[0];
  return { name, tier: 'Starter', line, poster: d.poster, player: v.player, event: v.event, date: v.date, players: v.players, standing: v.standing, main: v.main, extra: v.extra, side: v.side }; });
fs.writeFileSync(path.join(DIR, 'pc-curated.json'), JSON.stringify(out, null, 1));
const t = {}; out.decks.forEach(d => t[d.tier] = (t[d.tier] || 0) + 1);
console.log(out.decks.length, 'decks,', out.decks.reduce((n, d) => n + d.versions.length, 0), 'versions;', JSON.stringify(t), ';', out.dropped.length, 'dropped');
for (const d of out.decks) console.log(`  ${d.tier.padEnd(11)} ${d.name} (${d.share}%, ${d.versions.length} versions: ${d.versions.map(v => v.name).join(' / ')})`);
for (const x of out.dropped) console.log('  dropped', x);
