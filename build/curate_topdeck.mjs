// Picks the tournament decks for the deck tiers (Zack, 2026-12-03: "we shouldn't just take all the decks... I don't want it to be
// overly polluted"; a competitive player's feedback: Top 5 / Competitive / Rogue / Casual from recent tournament tops, Starter for our
// older lists). Reads build/raw/topdeck/edison.json and archetypes.json, writes build/raw/topdeck/edison-curated.json.
// Quality bar: a list placed well (top 8, or a winning record at an event of 16+ players); it really is its archetype (its signature
// cards, and not the same list filed under another archetype); its versions differ (under 90% the same cards); the archetype had 4+
// decks this month. node build/curate_topdeck.mjs
// More decks (Zack, 2026-12-03: "add as many Edison decks as possible... as long as we have the top end of them categorized correctly"):
// Top 5 and Competitive keep the bar above; every other archetype with a real list joins Rogue (a list with an even or winning record)
// or Casual (real lists without one). The data covers the last 90 days.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..');
const RAW = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/raw/topdeck/edison.json'), 'utf8'));
const META = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'build/raw/topdeck/archetypes.json'), 'utf8')).map(a => [a.name, a]));
globalThis.window = globalThis; await import(path.join(ROOT, 'data/cards.js'));
// event names as the organizer typed them, with obvious typos fixed for display (game-design, 2026-12-03)
const EVENT_FIX = { 'Inaugral Edison Tournament': 'Inaugural Edison Tournament' };
const NAME = new Map(globalThis.EDISON_CARDS.map(c => [c.id, c.n]));
// another print's number for a card Edison lists under one id (TopDeck keeps the art the player picked): mapped to Edison's id; any other
// unknown number stops the run, so a non-Edison card can't slip into a deck
const ALT = { 80604092: 80604091 };   // Ultimate Offering
for (const a of Object.values(RAW.archetypes)) for (const l of a.lists) for (const z of ['main', 'extra', 'side']) l[z] = (l[z] || []).map(id => {
  const n = ALT[id] || id; if (!NAME.has(n)) throw new Error(`card ${id} in a ${l.event} list isn't an Edison card: add it to ALT if it's another print`); return n; });
// Each deck's thumbnail: one poster card, art only (Zack via game-design, 2026-12-03; web-design's picks). The site and the game both read
// `poster` (a card id). A new archetype needs a line here, or the run stops.
const POSTER = { 'Blackwing': 'Blackwing - Gale the Whirlwind', 'Vayu Turbo': 'Blackwing - Vayu the Emblem of Honor', 'Hero Frog': 'Elemental HERO Absolute Zero',
  'Gladiator Beasts': 'Gladiator Beast Gyzarus', 'Diva Hero': 'Elemental HERO Stratos', 'Lightsworn': 'Judgment Dragon', 'Jinzo OTK': 'Jinzo',
  'Twilightsworn': 'Lyla, Lightsworn Sorceress', 'Machina Gadget': 'Green Gadget', 'KristyaSworn': 'Archlord Kristya',
  'Ancient Gear Machina': 'Ancient Gear Gadjiltron Dragon', 'Frog Monarch': 'Raiza the Storm Monarch', 'Poly Frogs': 'Des Frog',
  'Zombie Turbo': 'Goblin Zombie', 'Hybrid Blackwings': 'Dark Grepher', 'Quickdraw Machina Hero': 'Quickdraw Synchron', 'Hero Beat': 'Elemental HERO Ocean', 'Plants': 'Lonefire Blossom',
  'Disaster Dragon': 'Red-Eyes Darkness Metal Dragon', 'Quickdraw Machina': 'Machina Fortress', 'GK': "Gravekeeper's Commandant",
  // the 90-day additions (game-engine, 2026-12-03): each deck's own signature monster, no two decks the same picture
  'Frog OTK': 'Des Frog', 'GigaVise': 'Gigaplant', 'Valhalla Fairy': 'Hecatrice', 'Quickdraw Dandy': 'Dandylion', 'Machina Hero': 'Machina Gearframe', 'Machina Cat': 'Rescue Cat',
  'Machina': 'Machina Force', 'Six Samurai': 'Grandmaster of the Six Samurai', 'X-Saber': 'X-Saber Airbellum',
  'Chaosworn': 'Wulf, Lightsworn Beast', 'Ojama': 'Ojama Blue', 'Chaos Fairies': 'Herald of Orange Light', 'Monster Mash': 'Magical Merchant',
  'Kitchen Sink Dragons': 'Red-Eyes Wyvern', 'Quickdraw Turbo': 'Cyber Valley', 'Chain Burn': 'Des Koala', 'Wu Wings': 'Blackwing - Sirocco the Dawn',
  'Counter Trap Dragon': "Van'Dalgyon the Dark Dragon Lord", 'Dragon Turbo': 'Blue-Eyes White Dragon', 'Crystal Casino': 'Crystal Beast Sapphire Pegasus',
  'Psychic': 'Krebons', 'Volcanic Alien': 'Alien Ammonite', 'Anti-Meta': 'Thunder King Rai-Oh', 'Flamvell Stardust': 'Stardust Dragon Assault Mode',
  'Gemini': 'Dark Valkyria', 'Spaceships': 'Blue Thunder T-45', 'DEI/HRC Dragons': "Koa'ki Meiru Drago", 'Exodia': 'Exodia the Forbidden One' };
const IDOF = new Map(globalThis.EDISON_CARDS.map(c => [c.n, c.id]));
const AUTO = [];   // decks with no POSTER line yet: their most-run signature monster stands in, listed at the end so a person picks
const posterId = (arch, keep) => { const n = POSTER[arch], id = n && IDOF.get(n); if (id) return id; if (n) throw new Error(`poster card not found for ${arch}: ${n}`);
  const c = new Map(); for (const l of keep || []) for (const x of l.main) { const r = globalThis.EDISON_CARDS.find(k => k.id === x); if (r && /monster|effect|normal|flip|tuner|ritual/i.test(r.k || '') && isArch(arch, { main: [x] })) c.set(x, (c.get(x) || 0) + 1); }
  const best = [...c].sort((a, b) => b[1] - a[1])[0]; if (!best) throw new Error(`no poster card for ${arch}`); AUTO.push(`${arch}: ${NAME.get(best[0])}`); return best[0]; };
// tiers: Zack's OK'd shape (2026-12-03), from meta share and top-cut rate; Casual comes from our existing lists
// Tiers (Zack, 2026-12-03, "we can go ahead and move forward with that"): a competitive tester's top 15, synthesized from 3 or 4 top
// players' tier lists. 1-5 Top 5, 6-10 Competitive, 11-15 lead Rogue; "order isn't as important, but 1-5 6-10 11-15 is probably close".
// Not on TopDeck under any name, so not listed: Nitro Vayu (#10, no list runs a Nitro card) and Dream Frogs (#13).
const TIER = { 'Vayu Turbo': 'Top 5', 'Blackwing': 'Top 5', 'Frog OTK': 'Top 5', 'Gladiator Beasts': 'Top 5', 'Hero Frog': 'Top 5',
  'Twilightsworn': 'Competitive', 'Jinzo OTK': 'Competitive', 'Dragon Turbo': 'Competitive', 'Hybrid Blackwings': 'Competitive',
  // Daniel's follow-up calls, queued by Zack 2026-12-04: Lightsworn, Zombie Turbo, Frog Monarch, GigaVise and Wu Wings up to Competitive;
  // Gemini, DEI/HRC Dragons and Anti-Meta up from Casual to Rogue (Diva Hero, Ancient Gear Machina and Machina stay Rogue)
  'Lightsworn': 'Competitive', 'GigaVise': 'Competitive', 'Zombie Turbo': 'Competitive', 'Frog Monarch': 'Competitive', 'Wu Wings': 'Competitive',
  'Gemini': 'Rogue', 'DEI/HRC Dragons': 'Rogue', 'Anti-Meta': 'Rogue',
  // a Discord #deck-suggestions post, built on Zack's Start building 2026-12-11: Diva Hero (6.4% of the meta), Machina Gadget (53.8% wins, a 2nd place)
  // and Machina (the Machina Fortress control deck) up to Competitive. Quickdraw Dandy ("maybe") stays Rogue: best finish 24th, no top cuts
  'Diva Hero': 'Competitive', 'Machina Gadget': 'Competitive', 'Machina': 'Competitive' };
// that list's order, kept within each tier (it leads the tier; the rest follow by meta share)
const RANK = ['Vayu Turbo', 'Blackwing', 'Frog OTK', 'Gladiator Beasts', 'Hero Frog', 'Twilightsworn', 'Jinzo OTK', 'Dragon Turbo', 'Hybrid Blackwings',
  'Lightsworn', 'GigaVise', 'Zombie Turbo', 'Frog Monarch', 'Wu Wings'];
const MAXV = 5;   // Zack, 2026-12-03: "let's for right now cap the deck versions at 5"
const PICKED = new Set(['Frog OTK', 'Dragon Turbo', 'Hybrid Blackwings', 'Lightsworn', 'GigaVise', 'Zombie Turbo', 'Frog Monarch', 'Wu Wings', 'Gemini', 'DEI/HRC Dragons', 'Anti-Meta', 'Diva Hero', 'Machina Gadget', 'Machina']);
const FIRST = Object.fromEntries(RANK.map((n, i) => [n, 100 - i]));   // the game and site sort a higher `first` higher within a tier   // tiers Zack set himself: their lists use the open rule (won games), not the placing bar
const count = L => { const m = new Map(); for (const x of L) m.set(x, (m.get(x) || 0) + 1); return m; };
const overlap = (a, b) => { const A = count(a), B = count(b); let s = 0; for (const [k, v] of A) s += Math.min(v, B.get(k) || 0); return s / Math.max(a.length, b.length); };
const wl = l => (l.record || '0-0').split('-').map(Number), wonAny = l => wl(l)[0] > 0, evenOrBetter = l => { const [w, lo] = wl(l); return w > 0 && w >= lo; };
const placedWell = l => { const [w, lo] = (l.record || '0-0').split('-').map(Number); return l.standing <= 8 || (w > lo && (l.players || 16) >= 16); };
// signature: a list filed under an archetype has to run that archetype's own cards (TopDeck's labels are sometimes wrong: its #1
// "Quickdraw Vayu" list runs no Quickdraw Synchron and is the same list as a "Blackwing" one)
const SIG = { 'Blackwing': /^Blackwing - /, 'Vayu Turbo': /Vayu the Emblem of Honor/, 'Hero Frog': /Frog|^Elemental HERO /, 'Gladiator Beasts': /^Gladiator Beast /,
  'Diva Hero': /^Elemental HERO |Destiny HERO - Diamond Dude|Diva/, 'Lightsworn': /Lightsworn/,  'Twilightsworn': /Lightsworn/,
  'Twilight': /Lightsworn|Chaos Sorcerer|Black Luster|Dark Armed/, 'Ancient Gear Machina': /^Ancient Gear |^Machina /, 'Machina Gadget': /^Machina |Gadget/, 'Poly Frogs': /Frog/,
  'Frog Monarch': /Frog/, 'Frog OTK': /Frog/, 'GigaVise': /Gigaplant|Vise|Plant/, 'Hero Beat': /^Elemental HERO |^Destiny HERO /, 'Plants': /Plant|Lonefire|Spore|Glow-Up/,
  'Disaster Dragon': /Dragon/, 'Instant Zombie': /Zombie|Mezuki|Goblin Zombie/, 'KristyaSworn': /Kristya|Lightsworn|Honest/, 'Quickdraw Dandy': /^Quickdraw Synchron$|Dandylion/,
  'Quickdraw Machina Hero': /^Quickdraw Synchron$/, 'Zombie Turbo': /Zombie|Mezuki/, 'Hybrid Blackwings': /^Blackwing - /, 'Zombies': /Zombie|Mezuki/, 'Dragon Turbo': /Dragon/, 'Machina Cat': /^Machina |Rescue Cat/,
  'GK': /^Gravekeeper's /, 'Quickdraw Machina': /^Quickdraw Synchron$/, 'Six Samurai': /Six Samurai|Shien|Shi En/, 'Machina Hero': /^Machina |HERO/, 'X-Saber': /Saber/, 'Machina': /^Machina /, 'Jinzo OTK': /Jinzo/,
  'Ojama': /Ojama/, 'Chaosworn': /Lightsworn|Chaos/, 'Chaos Fairies': /Chaos|Honest|Kristya|Fairy/, 'Wu Wings': /Blackwing/, 'Kitchen Sink Dragons': /Dragon/,
  'Counter Trap Dragon': /Dragon/, 'Quickdraw Turbo': /^Quickdraw Synchron$/, 'Crystal Casino': /Crystal Beast/, 'Quickdraw Plasma': /Quickdraw|Plasma/,
  'Flamvell Stardust': /Flamvell|Stardust/, 'Spaceships': /Spaceship|Space Fighter/, 'DEI/HRC Dragons': /Dragon/, 'Zombie Monarch': /Zombie|Mezuki|Monarch/,
  'Volcanic Alien': /Volcanic|Alien/, 'Exodia': /Exodia|Forbidden One/, 'Valhalla Fairy': /Valhalla|Fairy|Shine Palace|Hecatrice|Splendid Venus|Athena/ };
const isArch = (arch, l) => { const re = SIG[arch]; return !re || l.main.some(id => re.test(NAME.get(id) || '')); };
// TopDeck's names that don't match the deck (edison-engine read the lists, 2026-12-03): its "Quickdraw Vayu" runs no Quickdraw Synchron
// and no Blackwing engine; it is Vayu Turbo, the name our site's deck guides use
const RENAME = { 'Quickdraw Vayu': 'Vayu Turbo', 'Six samurai': 'Six Samurai', 'Wuwings': 'Wu Wings', 'Counter Trap dragon': 'Counter Trap Dragon',
  'QuickDraw Plasma': 'Quickdraw Plasma', 'Anti-meta': 'Anti-Meta', 'DEI Dragons': 'DEI/HRC Dragons',
  'Hero': 'Hero Beat' };   // TopDeck's "Hero" is HERO Beat (Neos Alius, Miracle Fusion, Captain Gold), our Starter deck's name (Discord #deck-suggestions, 2026-12-11)
// the same deck filed under two names on TopDeck: joined (their lists and counts added together) before anything else
const MERGE = { 'Poly Frogs': 'Frog OTK', 'Zombie Tele-DAD': 'Zombie Turbo', 'Zombies': 'Zombie Turbo', 'Instant Zombie': 'Zombie Turbo', 'Zombie Monarch': 'Zombie Turbo', 'Twilight': 'Twilightsworn', 'twilight': 'Twilightsworn', 'Vayu': 'Quickdraw Vayu', 'Forgs': 'Frog OTK', 'Fraiser Frogs': 'Frog OTK',
  'Machina Jinzo': 'Jinzo OTK', 'Jizzno': 'Jinzo OTK', 'Jinzo Otk Italia': 'Jinzo OTK', 'Gigaplant': 'GigaVise', 'Aliens': 'Volcanic Alien', 'Dark Valhalla': 'Valhalla Fairy',
  'Demise Fairy': 'Valhalla Fairy', 'Fairy': 'Valhalla Fairy', 'Chaos': 'Chaosworn' };
// not a deck name ("Every Card I Like"), too generic to label ("Dragon"), or a one-off mix of two decks we already carry
const JUNK = new Set(['Every Card I Like', 'Dragon', 'Quickdraw Hero Frog']);
for (const j of JUNK) { delete RAW.archetypes[j]; delete META[j]; }
for (const [n, a] of Object.entries(RAW.archetypes)) for (const l of a.lists) l.td = l.td || n;   // the name TopDeck filed it under
// Hybrid Blackwings: the Blackwing lists built on the DARK engine (Dark Grepher, Armageddon Knight); the rest stay Blackwing (the tester's #2 and #9)
{ const bw = RAW.archetypes['Blackwing'], hy = l => l.main.some(id => /^(Dark Grepher|Armageddon Knight)$/.test(NAME.get(id) || ''));
  if (bw) { const H = bw.lists.filter(hy); RAW.archetypes['Hybrid Blackwings'] = { decksInMeta: Math.round(bw.decksInMeta * H.length / Math.max(1, bw.lists.length)), lists: H }; bw.lists = bw.lists.filter(l => !hy(l));
    const m = META['Blackwing'], f = H.length / Math.max(1, H.length + bw.lists.length);   // the share splits as the fetched lists do (an estimate)
    if (m) { META['Hybrid Blackwings'] = { ...m, name: 'Hybrid Blackwings', share: Math.round(10 * m.share * f) / 10, decks: Math.round(m.decks * f) };
      META['Blackwing'] = { ...m, share: Math.round(10 * m.share * (1 - f)) / 10, decks: Math.round(m.decks * (1 - f)) }; bw.decksInMeta = META['Blackwing'].decks; RAW.archetypes['Hybrid Blackwings'].decksInMeta = META['Hybrid Blackwings'].decks; } } }
for (const [from, to] of Object.entries(MERGE)) { const f = RAW.archetypes[from]; if (!f) continue;
  const t = RAW.archetypes[to] = RAW.archetypes[to] || { decksInMeta: 0, lists: [] }; t.decksInMeta += f.decksInMeta; t.lists.push(...f.lists); t.lists.sort((x, y) => x.standing - y.standing || y.players - x.players); delete RAW.archetypes[from];
  const fm = META[from] || {}, tm = META[to] = META[to] || { name: to, share: 0, decks: 0, win: null, cut: null };
  const wsum = (tm.win || 0) * tm.decks + (fm.win || 0) * (fm.decks || 0), csum = (tm.cut || 0) * tm.decks + (fm.cut || 0) * (fm.decks || 0);
  tm.decks += fm.decks || 0; tm.share = Math.round(10 * ((tm.share || 0) + (fm.share || 0))) / 10; tm.win = tm.decks ? Math.round(10 * wsum / tm.decks) / 10 : null; tm.cut = tm.decks ? Math.round(10 * csum / tm.decks) / 10 : null; delete META[from]; }
for (const [from, to] of Object.entries(RENAME)) { if (RAW.archetypes[from]) { RAW.archetypes[to] = RAW.archetypes[from]; delete RAW.archetypes[from]; } if (META[from]) { META[to] = { ...META[from], name: to, tdName: from }; delete META[from]; } }
const out = { source: RAW.source, fetched: RAW.fetched, decks: [], dropped: [] };
// a list identical to a better-placed list of another archetype is filed wrong: keep it where it placed better
const all = []; for (const [arch, a] of Object.entries(RAW.archetypes)) for (const l of a.lists) all.push({ arch, l });
for (const [arch, a] of Object.entries(RAW.archetypes)) {
  const strict = !!TIER[arch] && !PICKED.has(arch);   // Top 5 and Competitive keep the full bar, except Zack's own picks
  const keep = [];
  for (const l of a.lists) {
    if (keep.length >= MAXV) break;   // up to MAXV versions per deck (Zack, 2026-12-03: "add even more variations of these decks... Can do even more than 3")
    if (!isArch(arch, l)) { out.dropped.push(`${arch}: ${l.standing} at ${l.event}: runs none of its archetype's cards (filed under the wrong deck)`); continue; }
    if (strict ? !placedWell(l) : !wonAny(l)) { out.dropped.push(`${arch}: ${l.standing} at ${l.event} (${l.record}): ${strict ? "didn't place well" : 'won no games'}`); continue; }
    const twin = all.find(x => x.arch !== arch && isArch(x.arch, x.l) && overlap(x.l.main, l.main) > 0.97 && (x.l.standing < l.standing || (x.l.standing === l.standing && x.arch < arch)));
    if (twin) { out.dropped.push(`${arch}: ${l.standing} at ${l.event}: the same list as ${twin.arch} (filed twice)`); continue; }
    if (keep.some(k => overlap(k.main, l.main) > 0.9)) { out.dropped.push(`${arch}: ${l.standing} at ${l.event}: over 90% the same as a version already kept`); continue; }
    keep.push(l);
  }
  if (!keep.length) { out.dropped.push(`${arch}: no list passed`); continue; }
  // Competitive and Rogue need a top-32 finish among their versions, so the tabs stay short and every deck there has proven itself
  const tier = TIER[arch] || (keep.some(evenOrBetter) ? 'Rogue' : 'Casual');
  const m = META[arch] || {};
  out.decks.push({ name: arch, ...(FIRST[arch] ? { first: 1 } : {}), poster: posterId(arch, keep), tier, share: m.share, decksInMeta: m.decks, winRate: m.win, topCut: m.cut,
    versions: nameVersions(keep).map(l => ({ name: l.vname, td: l.td, label: `${ordinal(l.standing)} at ${(EVENT_FIX[l.event] || l.event).replace(/ - Day \d.*$| - Season.*$/, '')}, ${fmtDate(l.date)}`, player: l.player, event: EVENT_FIX[l.event] || l.event, date: l.date, players: l.players, standing: l.standing, record: l.record, main: l.main, extra: l.extra, side: l.side })) });
}
/* each version's name (Zack, 2026-12-03: "one core deck... multiple variations... we can just use the names of that version"): the deck's core is
   every card in at least half its versions; a version is named for the card it runs most that the core doesn't ("Legacy of Yata-Garasu
   build"). The best finish is "Core list" when nothing sets it apart. Two versions never share a name (the next card down is used). */
function nameVersions(keep) {
  const has = l => new Set([...l.main, ...l.extra].map(id => NAME.get(id))), sets = keep.map(has), core = new Set();
  for (const n of new Set(sets.flatMap(x => [...x]))) if (sets.filter(x => x.has(n)).length * 2 >= keep.length) core.add(n);
  const used = new Set();
  for (const l of keep) { const c = new Map(); for (const id of l.main) { const n = NAME.get(id); if (!core.has(n)) c.set(n, (c.get(n) || 0) + 1); }
    const pick = [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]).find(n => !used.has(n));
    l.vname = keep.length === 1 ? 'Tournament list' : pick ? `${pick} build` : used.has('Core list') ? `${ordinal(l.standing)} place list` : 'Core list'; used.add(pick || l.vname); }
  return keep;
}
function ordinal(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function fmtDate(d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
// within a tier decks sort by meta share; FIRST puts a deck at the top of its tier (a competitive tester, 2026-12-03, agreeing with Zack's
// Top 5: Twilightsworn is the 6th best deck)
const order = { 'Top 5': 0, Competitive: 1, Rogue: 2, Casual: 3 }; out.decks.sort((a, b) => order[a.tier] - order[b.tier] || (FIRST[b.name] || 0) - (FIRST[a.name] || 0) || b.share - a.share);
fs.writeFileSync(path.join(ROOT, 'build/raw/topdeck/edison-curated.json'), JSON.stringify(out, null, 1));
for (const d of out.decks) console.log(`${d.tier.padEnd(11)} ${d.name.padEnd(24)} ${String(d.share).padStart(4)}%  ${d.versions.length} version(s): ${d.versions.map(v => v.label).join(' | ')}`);
console.log('\ndropped:\n' + out.dropped.join('\n'));
if (AUTO.length) console.log('\nposter picked automatically (add a POSTER line):\n' + AUTO.join('\n'));
