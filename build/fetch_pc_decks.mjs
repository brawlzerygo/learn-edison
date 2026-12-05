// Perfect Circle tournament deck lists from Format Library (formatlibrary.com; perfect-circle-engine, 2026-12-04). Zack approved the
// decks the same day: credit the source, linked, with a tooltip of who ran each list, the event and the placement.
// TopDeck.gg has no Perfect Circle events (checked 2026-12-04), so Format Library is the source. Credit: "Deck lists from Format Library".
// Reads build/raw/pc/decks/fl-decks-meta.json (every Perfect Circle deck Format Library lists: /api/decks?filter=formatName:eq:Perfect Circle),
// fetches each event's size and, per deck type, the best-placed lists (up to PER), and writes build/raw/pc/decks/fl-lists.json.
// Then run build/curate_pc.mjs.   node build/fetch_pc_decks.mjs [per=8]
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' ')), '..'), DIR = path.join(ROOT, 'build/raw/pc/decks');
const PER = +process.argv[2] || 8, API = 'https://formatlibrary.com/api/', wait = ms => new Promise(r => setTimeout(r, ms));
const get = async u => { const r = await fetch(API + u); if (!r.ok) throw new Error(`${u}: ${r.status}`); await wait(300); return r.json(); };
const meta = JSON.parse(fs.readFileSync(path.join(DIR, 'fl-decks-meta.json'), 'utf8')).filter(d => d.origin === 'event' && d.eventAbbreviation);
const events = {};
for (const ab of [...new Set(meta.map(d => d.eventAbbreviation))]) {
  try { const e = (await get('events/' + encodeURIComponent(ab))).event; events[ab] = { name: e.name, size: e.size || null, date: (e.startedAt || e.endDate || '').slice(0, 10), url: e.referenceUrl || null }; }
  catch (err) { events[ab] = { name: ab, size: null, date: null }; console.warn('event', ab, err.message); }
}
const ydk = t => { const z = { main: [], extra: [], side: [] }; let cur = null;
  for (const l of String(t || '').split(/\r?\n/)) { const s = l.trim(); if (s === '#main') cur = 'main'; else if (s === '#extra') cur = 'extra'; else if (s === '!side') cur = 'side'; else if (cur && /^\d+$/.test(s)) z[cur].push(+s); }
  return z; };
const byType = {}; for (const d of meta) (byType[d.deckTypeName] = byType[d.deckTypeName] || []).push(d);
const out = { source: 'Format Library (formatlibrary.com), Perfect Circle event decks', fetched: new Date().toISOString().slice(0, 10), decks: meta.length, events, types: {} };
for (const [type, ds] of Object.entries(byType)) {
  ds.sort((a, b) => (a.placement || 99) - (b.placement || 99) || ((events[b.eventAbbreviation] || {}).size || 0) - ((events[a.eventAbbreviation] || {}).size || 0));
  const lists = [];
  for (const d of ds.slice(0, PER)) {
    const full = await get('decks/' + d.id), z = ydk(full.ydk), e = events[d.eventAbbreviation] || {};
    lists.push({ fl: d.id, player: (d.builderName || '').trim(), event: e.name || d.eventAbbreviation, date: e.date || (d.publishDate || '').slice(0, 10), players: e.size, standing: d.placement, ...z });
  }
  out.types[type] = { count: ds.length, lists };
  console.log(type, ds.length, 'decks,', lists.length, 'lists fetched');
}
fs.writeFileSync(path.join(DIR, 'fl-lists.json'), JSON.stringify(out));
