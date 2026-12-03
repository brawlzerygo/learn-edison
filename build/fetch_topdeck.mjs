// Edison tournament results from TopDeck.gg's free API (Zack, 2026-12-03: "update our Edison deck list"; the key is TOPDECK_API_KEY in
// .env). Writes build/raw/topdeck/archetypes.json (each archetype's share, decks, win % and top-cut %, as TopDeck's metagame page shows
// them) and build/raw/topdeck/edison.json (each archetype's best-finishing lists, up to PER, with event, placing and record). Then run
// build/curate_topdeck.mjs. Credit: "Deck lists from TopDeck.gg", linked (their API terms; Zack OK'd the link).
//   node build/fetch_topdeck.mjs [days=90] [per=6]      TD_OUT=<folder> writes somewhere else (a wider look without touching the live data)
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..');
const DAYS = +process.argv[2] || 90, PER = +process.argv[3] || 6;   // 90 days (Zack, 2026-12-03: "add as many Edison decks as possible")
const KEY = ((fs.readFileSync(path.join(ROOT, '.env'), 'utf8').match(/^TOPDECK_API_KEY=(.*)$/m) || [])[1] || '').trim();
if (!KEY) { console.error('TOPDECK_API_KEY is missing from .env'); process.exit(1); }
const r = await fetch('https://topdeck.gg/api/v2/tournaments', { method: 'POST', headers: { Authorization: KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify({ game: 'Yu-Gi-Oh', format: 'Edison', last: DAYS, columns: ['name', 'decklist', 'wins', 'losses', 'draws'] }) });
if (!r.ok) { console.error('TopDeck API', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
const events = await r.json();
const list = o => Object.values(o || {}).flatMap(c => Array(c.count || 1).fill(+c.id));
const A = {}; let decks = 0;
for (const e of events) {
  const S = e.standings || [], cut = e.topCut || 0;
  S.forEach((s, i) => {
    if (!s.archetype || !s.deckObj) return; decks++;
    const a = A[s.archetype] = A[s.archetype] || { decks: 0, w: 0, l: 0, d: 0, cut: 0, lists: [] };
    a.decks++; a.w += s.wins || 0; a.l += s.losses || 0; a.d += s.draws || 0; if (cut && i < cut) a.cut++;
    a.lists.push({ player: (s.name || '').trim(), event: e.tournamentName, date: new Date(e.startDate * 1000).toISOString().slice(0, 10), players: S.length, standing: i + 1,
      record: `${s.wins || 0}-${s.losses || 0}-${s.draws || 0}`, main: list(s.deckObj.Deck), extra: list(s.deckObj.Extra), side: list(s.deckObj.Side) });
  });
}
const pct = (a, b) => b ? Math.round(1000 * a / b) / 10 : null;
const meta = Object.entries(A).map(([name, a]) => ({ name, share: pct(a.decks, decks), decks: a.decks, win: pct(a.w, a.w + a.l + a.d), cut: pct(a.cut, a.decks) })).sort((x, y) => y.decks - x.decks);
const raw = { source: `TopDeck.gg API, Yu-Gi-Oh Edison, last ${DAYS} days`, fetched: new Date().toISOString().slice(0, 10), events: events.length, decks, archetypes: {} };
for (const [name, a] of Object.entries(A)) {
  a.lists.sort((x, y) => x.standing - y.standing || y.players - x.players);
  raw.archetypes[name] = { decksInMeta: a.decks, lists: a.lists.slice(0, Math.max(PER, 6)) };   // a few spare lists, since the curator drops some
}
const OUT = process.env.TD_OUT || 'build/raw/topdeck'; fs.mkdirSync(path.join(ROOT, OUT), { recursive: true });
fs.writeFileSync(path.join(ROOT, OUT, 'archetypes.json'), JSON.stringify(meta, null, 1));
fs.writeFileSync(path.join(ROOT, OUT, 'edison.json'), JSON.stringify(raw, null, 1));
console.log(`${events.length} events, ${decks} decks with lists, ${meta.length} archetypes; top: ${meta.slice(0, 6).map(m => `${m.name} ${m.share}%`).join(', ')}`);
