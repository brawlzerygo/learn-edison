// The Buy pages (Zack, 2026-12-02: "lets go with A"; web-design's SPEC-buy-page-2026-12-02.md): learnretro.com/buy/ (three
// doors: Edison decks, Goat decks, the card marketplace) and /buy/cards/ (the card marketplace). Run after the daily
// price refresh: `node build/build_market.mjs`. It writes build/buy-site/ (index.html, cards/index.html, cards/market.js);
// build/assemble.mjs --preview copies that folder to /buy/. Preview only until the TCGplayer affiliate is approved.
//
// market.js holds, per format, every legal card (not Forbidden) that TCGplayer sells: its deck
// share, kind and, for each build (Budget, Tournament, Collector), the price and the exact Mass Entry line. Those come
// from the same rules as Build & buy (prPrice/defPrint in js/app.js), so a card costs the same on both pages and lands in
// the TCGplayer cart the same way.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';
import { footer, hubHeader, addBuy } from './rewind/site-chrome.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'build/buy-site');

const load = (file, name) => { const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx); return ctx.window[name]; };
const TCGNAME = { 'Stardust Dragon Assault Mode': 'Stardust Dragon/Assault Mode', 'B. Skull Dragon (Archfiend)': 'B. Skull Dragon', 'Flying Kamakiri 1': 'Flying Kamakiri #1' };
// 'all' (Zack, 2026-12-08: an All builds option, the default): each card at its cheapest copy of any print
const TIERS = ['budget', 'tournament', 'collector', 'all'];
const CAPS = [5, 10, 15, 20, 25, 30, 0]; // the Tournament price caps, as in js/app.js (0 = no cap); $10 is the default
const RTIER = [/Starlight/, /Ghost/, /Quarter Century/, /Platinum Secret/, /Prismatic (Secret|Ultimate|Collector)/, /Pharaoh/, /Secret/, /Ultimate/, /Gold/, /Ultra/];
const rtier = r => { const i = RTIER.findIndex(x => x.test(r || '')); return i < 0 ? 99 : i; };
// Rarity groups for the marketplace filter (Zack, 2026-12-08): rb on each card is a bit per group it has a print in. Keep in step with RGRP in buy-site/cards/app.js
const rgrp = r => /Starlight/i.test(r) ? 6 : /Quarter Century/i.test(r) ? 5 : /Secret/i.test(r) ? 4 : /Ultra/i.test(r) && !/Ultimate/i.test(r) ? 3 : /Super/i.test(r) ? 2 : /Common|Short Print/i.test(r) ? 0 : /Gold|Ghost|Ultimate|Collector|Platinum Rare/i.test(r) ? 7 : 1;
const HIRAR = /Ultra|Secret|Ultimate|Gold|Ghost|Starlight|Platinum|Collector|Pharaoh/i;
const BUDGETX = new Set(['Stardust Dragon', 'Black Rose Dragon', 'Brionac, Dragon of the Ice Barrier', 'Goyo Guardian', 'Colossal Fighter', 'Ally of Justice Catastor', 'Chimeratech Fortress Dragon', 'Thought Ruler Archfiend', 'Red Dragon Archfiend']); // Edison's, as in js/app.js
// Same as prPrice in js/app.js (keep in step)
const prPrice = (pr, tier) => { const m = [pr[4], pr[5]].filter(x => x != null); const best = m.length ? Math.min(...m) : pr[6];
  if (tier === 'all') { const xs = [pr[4], pr[5], pr[6]].filter(x => x != null); return xs.length ? Math.min(...xs) : null; }
  return tier === 'budget' ? (pr[6] != null && best != null ? (pr[6] + best) / 2 : (pr[6] ?? best)) : tier === 'collector' ? (pr[5] ?? pr[4] ?? pr[6]) : (best != null && pr[6] != null ? Math.max(best, pr[6]) : best ?? pr[6]); };
// shipping by order size, as buyShip in js/app.js (keep in step)
const buyShip = (ids, v) => { const k = new Set(ids).size; if (!k) return 0; const pk = Math.max(1, Math.round(k * 0.65)), avg = v / pk; return pk * (avg < 5 ? 1.02 : avg < 8 ? 0.6 : 0.34); };
const r2 = n => Math.round(n * 100) / 100;
// Price change (Zack, 2026-12-08: "price change yes"): each card's cheapest price now against about a week ago, read from
// the preview repo's history of <fmt>/data/prices.js (pushed with every price refresh); the oldest copy when there is no
// week yet. Only moves of 5% or more on cards over a quarter are kept, so pennies don't show as big swings.
const { execFileSync } = await import('node:child_process');
function oldPrices(fmt) {
  try {
    const repo = path.join(ROOT, 'site-preview'), file = `${fmt}/data/prices.js`;
    const log = execFileSync('git', ['-C', repo, 'log', '--format=%H %ad', '--date=short', '--', file], { encoding: 'utf8' }).trim().split('\n').filter(Boolean).map(l => l.split(' '));
    if (!log.length) return null;
    const cut = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
    const pick = log.find(([, d]) => d <= cut) || log[log.length - 1];
    const ctx = { window: {} }; vm.runInNewContext(execFileSync('git', ['-C', repo, 'show', `${pick[0]}:${file}`], { encoding: 'utf8', maxBuffer: 64 << 20 }), ctx);
    return ctx.window[fmt.toUpperCase() + '_PRICES'] || null;
  } catch (e) { return null; }
}

function format(fmt) {
  const dir = fmt === 'edison' ? '' : 'goat/', P = fmt.toUpperCase();
  const cards = load(dir + 'data/cards.js', P + '_CARDS'), decks = load(dir + 'data/decks.js', P + '_DECKS');
  const sets = load(dir + 'data/sets.js', P + '_SETS') || {}, prices = load(dir + 'data/prices.js', P + '_PRICES');
  const prints = {}; for (let b = 0; b < 64; b++) { const f = path.join(ROOT, dir + `data/prints/${b}.json`); if (fs.existsSync(f)) Object.assign(prints, JSON.parse(fs.readFileSync(f, 'utf8'))); }
  const byId = new Map(cards.map(c => [c.id, c]));
  const buyPrice = (id, tier) => { const a = prices.p[id]; if (!a) return null; return tier === 'budget' || tier === 'all' ? a[0] : tier === 'collector' ? (a[2] != null ? a[2] : a[1]) : a[1]; };
  // Same rules as defPrint in js/app.js (keep in step): Budget the cheapest print; Tournament the highest rarity
  // under the cap, outside the original set; Collector the original set's print
  const defPrint = (id, tier, cap = 10) => { const rows = prints[id]; if (!rows || !rows.length) return null;
    if (tier === 'collector') { const s = sets[id]; if (!s) return null; const c = String(s[0]).toUpperCase(); let best = null, bp = Infinity;
      for (const pr of rows) { if (pr[1] !== c) continue; const p = prPrice(pr, tier); if (p != null && p < bp) { bp = p; best = pr; } } return best; }
    const s = sets[id], orig = s ? String(s[0]).toUpperCase() : null;
    const cand = rows.filter(pr => pr[1] && prPrice(pr, tier) != null), cheap = (a, b) => prPrice(a, tier) - prPrice(b, tier), first = (xs, f) => xs.slice().sort(f)[0] || null;
    if (tier === 'budget' || tier === 'all') return first(cand, cheap);
    const modern = cand.filter(pr => pr[1] !== orig && HIRAR.test(pr[3]));
    return first(modern.filter(pr => !cap || prPrice(pr, tier) <= cap), (a, b) => rtier(a[3]) - rtier(b[3]) || cheap(a, b)) || first(modern, cheap) || first(cand, cheap); };
  const tcgName = r => (prices.n || {})[r.id] || TCGNAME[r.n] || r.n;
  const price = (id, tier, cap) => { const d = defPrint(id, tier, cap); return d ? prPrice(d, tier) : buyPrice(id, tier); };
  const line = (r, tier, cap) => { const d = defPrint(r.id, tier, cap); return d ? `${d[0]} [${d[1]}]` : tcgName(r); };
  // deck share: a card counts once per deck that runs it anywhere (Main, Extra or Side), like the Staples page
  const runs = new Map(); for (const d of decks) for (const id of new Set([...d.main, ...(d.extra || []), ...(d.side || [])])) runs.set(id, (runs.get(id) || 0) + 1);
  const kind = r => r.k === 'spell' ? 's' : r.k === 'trap' ? 't' : r.k === 'synchro' || r.k === 'fusion' ? 'x' : 'm';
  const list = [], old = oldPrices(fmt);
  const change = id => { const a = old && old.p[id], b = prices.p[id]; if (!a || !b || a[0] == null || b[0] == null || a[0] < 0.25 || b[0] < 0.25) return 0; const c = Math.round(100 * (b[0] - a[0]) / a[0]); return Math.abs(c) >= 5 ? c : 0; };
  // Every card legal in the format (Zack, 2026-12-08: "need to add all legal cards in the format"): the whole card
  // list minus Forbidden cards and tokens, as long as TCGplayer sells it. Cards no deck runs get a 0% deck share.
  for (const r of cards) { const id = r.id, n = runs.get(id) || 0; if (r.k === 'token' || r.b === 'F' || !prices.p[id]) continue;
    list.push({ i: id, n: r.n, k: kind(r), s: Math.round(100 * n / decks.length), p: TIERS.map(t => { const v = price(id, t); return v == null ? null : r2(v); }), l: TIERS.map(t => line(r, t)), t: CAPS.map(c => { const v = price(id, 'tournament', c); const d = defPrint(id, 'tournament', c); return [v == null ? null : r2(v), line(r, 'tournament', c), d ? d[3] + ' · ' + d[1] : '']; }),
      d: TIERS.map(t => { const d = defPrint(id, t); return d ? d[3] + ' · ' + d[1] : ''; }), rb: (prints[id] || []).reduce((m, pr) => m | (1 << rgrp(pr[3])), 0), ch: change(id) }); }
  list.sort((a, b) => b.s - a.s || a.n.localeCompare(b.n));
  // "From $X": the cheapest deck at Budget prices with estimated shipping, the Budget tile's total on Build & buy (Main
  // Deck plus, in Edison, only the staple Extra Deck monsters). Since 2026-12-02 Tournament is the high-rarity build.
  let from = Infinity, fromDeck = '';
  for (const d of decks) { const ids = [...d.main, ...(d.extra || []).filter(id => fmt !== 'edison' || BUDGETX.has((byId.get(id) || {}).n))].filter(id => prices.p[id]); let t = 0; for (const id of ids) t += price(id, 'budget') || 0; t += buyShip(ids, t); if (t && t < from) { from = t; fromDeck = d.name; } }
  const dl = decks.map(d => { const q = new Map(); for (const id of [...d.main, ...(d.extra || [])]) if (prices.p[id]) q.set(id, (q.get(id) || 0) + 1); return { n: d.name, t: d.tier, c: [...q] }; });
  const text = {}; for (const r of cards) if (list.length && prices.p[r.id]) text[r.id] = [r.ps || r.tx || '', r.k + (r.sub ? ' · ' + r.sub : '')];
  return { list, dl, text, since: old ? old.date : null, date: prices.date, decks: decks.length, from: Math.floor(from), fromDeck, cards };
}

const E = format('edison'), G = format('goat');
// Each format's card prices for its deck and card pages (website-dev, 2026-12-11, Zack: "Yes, both" to a price box on every
// deck and card page): [Budget, Tournament at the $10 cap, Collector] per card, the same numbers as the marketplace and
// Build & buy's default builds. The pages add up a deck from these, with the same shipping estimate.
for (const [F, dir, V] of [[E, '', 'EDISON_COST'], [G, 'goat/', 'GOAT_COST']]) {
  const c = {}; for (const x of F.list) c[x.i] = x.p.slice(0, 3);
  fs.writeFileSync(path.join(ROOT, dir + 'data/cost.js'), `/* Built by build/build_market.mjs (TCGplayer prices of ${F.date}): per card [Budget, Tournament, Collector] in USD, the marketplace's default prints. */\nwindow.${V}={date:${JSON.stringify(F.date)},p:${JSON.stringify(c)}};\n`);
}
fs.mkdirSync(path.join(OUT, 'cards'), { recursive: true });
for (const [f, X] of [['edison', E], ['goat', G]]) fs.writeFileSync(path.join(OUT, `cards/text-${f}.json`), JSON.stringify(X.text));
const DATE = E.date > G.date ? E.date : G.date;
fs.writeFileSync(path.join(OUT, 'cards/market.js'), `/* Built by build/build_market.mjs from each format's data/prices.js and data/prints/ (TCGplayer prices of ${DATE}). Per card: d [rarity · set] of each build's default print, rb rarity groups (bits: Common, Rare, Super, Ultra, Secret, Quarter Century, Starlight, other), i id, n name, k kind (m monster, s spell, t trap, x Extra Deck), s % of decks that run it, p [budget, tournament at $10, collector] USD, l the Mass Entry line per build, t [price, line, rarity · set] for Tournament at each cap in CAPS (5 to 30 by 5, none). */\nwindow.LR_MARKET=${JSON.stringify({ date: DATE, edison: { decks: E.decks, dl: E.dl, since: E.since, cards: E.list }, goat: { decks: G.decks, dl: G.dl, since: G.since, cards: G.list } })};\n`);

// ---- page shell: the light Build & buy look (Edison's base and theme CSS) under the hub's header and footer ----
const V = { base: 'gw', theme: 'f2', rw: 20, rwjs: 9, mon: 7, page: 48 };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function page({ url, title, desc, main, extraHead = '', tail = '' }) {
  return addBuy(`<!DOCTYPE html>
<html lang="en" data-theme="index">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://learnretro.com${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://learnretro.com${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Learn Retro">
<meta property="og:image" content="https://learnretro.com/img/icon-d4-512.png">
<meta name="twitter:card" content="summary">
<meta name="twitter:site" content="@LearnRetro">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Learn Retro", "/"], ["Build & buy", "/buy/"], ...(url === "/buy/cards/" ? [["Card marketplace", "/buy/cards/"]] : [])].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: "https://learnretro.com" + u })) })}</script>
<meta name="theme-color" content="#16110e">
<link rel="icon" href="/img/icon-d4-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/img/icon-d4-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/edison/themes/base.css?v=${V.base}">
<link rel="stylesheet" href="/edison/themes/index.css?v=${V.theme}">
<link rel="stylesheet" href="/buy/buy.css?v=${V.page}">
<script src="/consent.js" defer></script>
<script src="/bg-monsters.js?v=${V.mon}" defer></script>
${extraHead}<link rel="stylesheet" href="/rewind.css?v=${V.rw}">
<script src="/rewind.js?v=${V.rwjs}"></script>
</head>
<body>
${hubHeader()}
<main id="app" class="mz">
${main}
</main>
${footer('hub')}
${tail}</body>
</html>
`);
}

// Same fan as the home page's format tiles (hub/index.html .fan/.card: positions, angles and spacing), without the deal-in animation.
const fan = (ids, f) => '<div class="fan">' + ids.map(([id, ff]) => `<div class="card"><img src="/${ff || f}/img/${id}.webp" alt="" width="421" height="614"></div>`).join('') + '</div>';
const TILE_JS = `<script>/* Each Buy tile shows a blurred monster from its era, a new one each day (Zack, 2026-12-02, option B "art header"), picked from bg-monsters.js pools.
   Rule (Zack, 2026-12-02): three different monsters, none of them one of today's background monsters. */
document.addEventListener('DOMContentLoaded',function(){var P=window.LR_MON_POOLS;if(!P)return;var n=new Date(),d=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);
var used={};(window.LR_MON_TODAY||[]).forEach(function(u){var m=/(\\d+)\\.webp/.exec(u);if(m)used[m[1]]=1});
function take(f,start){var L=P[f];for(var i=0;i<L.length;i++){var id=L[(start+i)%L.length];if(!used[id]){used[id]=1;return '/'+f+'/img/'+id+'.webp'}}return ''}
var pick={edison:take('edison',d*7),goat:take('goat',d*7+3)};pick.market=take(d%2?'goat':'edison',d*13+5);
document.querySelectorAll('.tbg[data-f]').forEach(function(t){var u=pick[t.dataset.f];if(u)t.style.setProperty('--art','url('+u+')')})});</script>
`;
// FAQ written for search (Zack, 2026-12-08: "super seo rich about building cheap competitive yugioh decks... most likely
// questions of people searching to build goat and edison decks"). Every answer stays true to what the site does and its data;
// the prices come from this build, so they move with TCGplayer's daily prices. Also sent as FAQPage structured data.
// Evergreen FAQ (Zack, 2026-12-08: "remove date stamps on FAQs that will get outdated quick, just long tail seo questions
// and sensible answers"): no prices, dates or counts that change; live prices stay on the deck and card pages.
const FAQ = [
  ['How much does a competitive Goat format Yu-Gi-Oh! deck cost?', 'It depends on the deck and the build. Most Goat format Yu-Gi-Oh! decks cost far less on the Budget build, which uses the cheapest reprints, than with the original 2005 prints. Every Goat deck on Learn Retro shows its full price for Budget, Tournament and Collector builds before you buy, so you can compare decks by cost.'],
  ['How much does a competitive Edison format Yu-Gi-Oh! deck cost?', 'It depends on the deck and the build. Each Edison format Yu-Gi-Oh! deck on Learn Retro shows its full price, Main Deck and Extra Deck, for every build before you buy. The Budget build is the cheapest way in, since most Edison staples have been reprinted.'],
  ['What is the cheapest way to build a retro Yu-Gi-Oh! deck?', 'Pick the Budget build. It uses the cheapest English print of every card, usually a common or a recent reprint, so a full competitive Goat or Edison Yu-Gi-Oh! deck costs far less than buying the original prints. If you already own part of the deck, buy only the missing Yu-Gi-Oh! cards from the card marketplace.'],
  ['Can I use Yu-Gi-Oh! reprints to play Goat or Edison format?', 'Goat and Edison are defined by their card pool and banlist, not by which printing you own, so a reprint of a legal card is the same card. Yu-Gi-Oh! tournament organizers set their own rules, so check with your event if you are unsure.'],
  ['What is Goat format in Yu-Gi-Oh!?', 'Goat format is Yu-Gi-Oh! played with the cards and banlist of April 2005. It is named after Scapegoat, a card that shows up in many of its decks. Learn Retro has a free Goat course, card search, banlist and deck lists.'],
  ['What is Edison format in Yu-Gi-Oh!?', 'Edison format is Yu-Gi-Oh! played with the cards and banlist of April 2010, the early Synchro era. It is named after the 2010 Shonen Jump Championship in Edison, New Jersey. Learn Retro has a free Edison course, card search, banlist and deck lists.'],
  ['What are the best Goat and Edison Yu-Gi-Oh! decks to buy?', 'Learn Retro lists 100+ Goat and Edison Yu-Gi-Oh! decks, grouped from the top competitive decks down to rogue and casual picks, each with its full card list and price. Not sure which to pick? Duel the computer with any of them for free at play.learnretro.com before you spend anything.'],
  ['What is a good Goat format deck for beginners?', 'A straightforward deck that uses the format\'s staple cards teaches you the most, since you will see those cards in every Goat format Yu-Gi-Oh! match. Try a few decks against the computer for free at play.learnretro.com, then buy the one you enjoy.'],
  ['What is a good Edison format deck for beginners?', 'Pick a deck whose game plan you can follow turn by turn, then learn the Synchro staples it shares with the rest of the format. The free Edison course on Learn Retro walks through the top Edison Yu-Gi-Oh! decks, and you can play any of them against the computer first.'],
  ['How many cards do I need for a Goat or Edison Yu-Gi-Oh! deck?', 'A Yu-Gi-Oh! Main Deck has 40 to 60 cards, with up to 3 copies of a card unless the banlist limits it, plus a Side Deck of up to 15 cards and an Extra Deck of up to 15. Our deck lists show the exact cards and how many of each, and Build &amp; buy sends the whole list to TCGplayer at once.'],
  ['Can I buy single Yu-Gi-Oh! cards for Goat or Edison?', 'Yes. The card marketplace lists every Yu-Gi-Oh! card legal in each format that TCGplayer sells, sorted by how many decks play it. Add the staples you need to one cart for both formats and send it to TCGplayer.'],
  ['Which Yu-Gi-Oh! staples should I buy first for retro formats?', 'Start with the cards most decks play, like the format\'s best Spell and Trap cards. The card marketplace sorts by Most played and has a Staples filter, so the cards that go in almost every Goat or Edison Yu-Gi-Oh! deck come first.'],
  ['Does Learn Retro sell Yu-Gi-Oh! cards?', 'No. We build the list and send it to TCGplayer, where real sellers fill your order. TCGplayer sets the final prices and shipping.'],
  ['Where do the prices come from?', "TCGplayer's price data, refreshed every day. Prices on TCGplayer can change after that, so your cart may differ a little from our estimate."],
  ['Which Yu-Gi-Oh! card printings do I get?', "It depends on the build you pick. Budget gets the cheapest copy of each card, usually a common or a reprint. Tournament gets each card's flashiest modern print, up to a price per card you choose. Collector gets the original print of every card. You can also pick a different print for any single card."],
  ['How do I pay less for shipping on Yu-Gi-Oh! cards?', 'Buy everything in one order. After Add to Cart on TCGplayer, use Optimize my cart, which moves your cards to fewer sellers.'],
];
const faqLD = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
const buyMain = `<div class="pagehead"><div><h1>Buy retro <span class="nw">Yu-Gi-Oh!</span> decks and cards</h1><p class="blead">Your deck, in your hands. Pick any Goat or Edison deck, choose your build, and send the whole list to TCGplayer in one tap. Or fill the gaps with single cards.</p></div></div>
<section class="fastdeck" aria-label="A full competitive deck in a few clicks"><span class="fdbadge" aria-hidden="true"><img src="/img/icon-t4-512.png" alt=""></span>
<div class="fdtx"><small class="fdk">Build &amp; buy</small><h2>A full competitive deck, in a few clicks</h2>
<ol class="fdsteps"><li><i>1</i>Pick a top deck</li><li><i>2</i>Pick your build</li><li><i>3</i>Send it to TCGplayer</li></ol></div>
<div class="fdgo"><a class="btn primary fdg" href="/goat/buy/">Goat deck &rarr;</a><a class="btn primary fde" href="/edison/buy/">Edison deck &rarr;</a></div></section>
<div class="doors">
<a class="btier door" style="--c:#1c8f47;--c2:#7bd39a" href="/goat/buy/"><span class="tbg" data-f="goat" aria-hidden="true"></span>${fan([[71413901], [9596126], [72989439], [73915051], [63519819]], 'goat')}<span class="bn">Goat decks</span><span class="bp"><span class="from">From $${G.from}</span><em>50+ prebuilt decks from April 2005</em></span><ul><li>Budget, Tournament or Collector</li><li>The whole deck's price before you buy</li></ul><span class="btn primary">Build &amp; buy a Goat deck</span></a>
<a class="btier door" href="/edison/buy/"><span class="tbg" data-f="edison" aria-hidden="true"></span>${fan([[73580471], [44508094], [65192027], [50321796], [9748752]], 'edison')}<span class="bn">Edison decks</span><span class="bp"><span class="from">From $${E.from}</span><em>50+ prebuilt decks from April 2010</em></span><ul><li>Budget, Tournament or Collector</li><li>The whole deck's price before you buy</li></ul><span class="btn primary">Build &amp; buy an Edison deck</span></a>
<a class="btier door" style="--c:#f59e0b;--c2:#ffd56b" href="/buy/cards/"><span class="tbg" data-f="market" aria-hidden="true"></span>${fan([[44095762, 'edison'], [63519819, 'goat'], [44508094, 'edison'], [9596126, 'goat'], [5318639, 'edison']])}<span class="bn">Card marketplace</span><span class="bp"><span class="from">Goat &amp; Edison</span><em>Staples and single cards</em></span><ul><li>Cards from both formats in one cart</li><li>Today's TCGplayer prices</li></ul><span class="btn primary">Shop single cards</span></a>
</div>
<section class="bpanel hiw"><h2 class="bh">How it works</h2><div class="hline">
<div class="hst"><span class="hic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="11" height="15" rx="2"/><path d="M9 21h9a2 2 0 0 0 2-2V8"/></svg></span><small>STEP 1</small><b>Pick a deck or cards</b><p>Start from a prebuilt deck, one you saved in the Deck Builder, or single cards.</p></div>
<div class="hst"><span class="hic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg></span><small>STEP 2</small><b>Choose your build</b><p>Budget is the cheapest copy of each card. Tournament is the flashiest modern print of each card, up to a price cap you set. Collector is the original prints.</p></div>
<div class="hst"><span class="hic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h11L21 7H6.2"/></svg></span><small>STEP 3</small><b>Send it to TCGplayer</b><p>Every card lands in your TCGplayer cart. Tap Optimize my cart to save on shipping, then check out.</p></div></div></section>
<section class="bpanel faqs"><h2 class="bh">FAQs about building cheap competitive Goat and Edison Yu-Gi-Oh! decks</h2><div class="acc">
${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}<i aria-hidden="true"></i></summary><p>${a}</p></details>`).join('\n')}</div>
<p class="disc">Learn Retro may earn a small commission from TCGplayer when you buy through these links, at no extra cost to you.</p></section>`;
fs.writeFileSync(path.join(OUT, 'index.html'), page({
  url: '/buy/', title: 'Buy Retro Yu-Gi-Oh! Decks and Cards: Goat and Edison | Learn Retro',
  desc: `Build a cheap competitive Goat or Edison Yu-Gi-Oh! deck, from $${Math.min(E.from, G.from)}. Pick from 100+ retro decks, see the full price, and send the whole list to your TCGplayer cart in one click.`,
  main: buyMain, extraHead: `<script type="application/ld+json">${JSON.stringify(faqLD)}</script>\n`, tail: TILE_JS,
}));

// A plain, crawlable price list of each format's most played staples under the marketplace (website-dev, 2026-12-11, Zack:
// "lets get these pages crushing on seo and search"): the shop grid is drawn in the browser, so search engines saw almost
// no cards. Each name links to its card page (slugs made the same way as js/app.js slugify and card keys).
const slugify = x => String(x).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function cardPaths(F, fmt) { const m = new Map(), seen = new Set(); for (const r of F.cards) { if (r.k === 'token') continue; let x = slugify(r.n) || String(r.id); if (seen.has(x)) x += '-' + r.id; seen.add(x); m.set(r.id, `/${fmt}/cards/${x}/`); } return m; }
const SEO_N = 40;
function topStaples(F, fmt) { const paths = cardPaths(F, fmt); return F.list.filter(c => c.s > 0 && c.p[0] != null).sort((a, b) => b.s - a.s || a.n.localeCompare(b.n)).slice(0, SEO_N).map(c => ({ ...c, u: paths.get(c.i), lo: c.p[0] })); }
let STAPLE_LD = null;
function staplePrices() {
  const fmtD = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const col = (F, fmt, name) => { const t = topStaples(F, fmt); return { t, html: `<div class="spcol"><h3>${name} staples</h3><ol class="spl">${t.map(c => `<li><a href="${c.u}">${esc(c.n)}</a><span class="sps">in ${c.s}% of decks</span><span class="spp">from <b>$${c.lo.toFixed(2)}</b></span></li>`).join('')}</ol></div>` }; };
  const e = col(E, 'edison', 'Edison'), g = col(G, 'goat', 'Goat');
  STAPLE_LD = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Most played Goat and Edison Yu-Gi-Oh! staples', itemListElement: [...g.t.map(c => ['Goat', c]), ...e.t.map(c => ['Edison', c])].map(([f, c], i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.n} (${f})`, url: 'https://learnretro.com' + c.u })) };
  return `<section class="spseo"><h2>Prices of the most played Goat and Edison staples</h2><p class="note">The ${SEO_N} cards each format's decks run most, with the cheapest Lightly or Moderately Played copy on TCGplayer as of ${fmtD(DATE)}. Tap a card for its text, rulings and banlist status.</p><div class="spgrid">${g.html}${e.html}</div></section>`;
}
// Page header C (Zack, 2026-12-08: "i like C but need to find a more sensible place for the back button"): the logo tile,
// and the way back to Build & buy as the breadcrumb right above the title
const mktMain = `<div class="pagehead"><div><div class="hmC"><span class="tile" aria-hidden="true"><img src="/img/icon-t4-512.png" alt=""></span><div><p class="crumb"><a class="hback" href="/buy/">&larr; Build &amp; buy</a><span>/ Card marketplace</span></p><h1>Goat and Edison card marketplace</h1></div></div><p class="blead">Staples and single cards for Goat and Edison at today's TCGplayer prices. Add what you need, then send your cart to TCGplayer in one tap.</p></div></div>
<div id="mkt"><p class="note">Loading cards…</p></div>
${staplePrices()}`;
fs.writeFileSync(path.join(OUT, 'cards/index.html'), page({
  url: '/buy/cards/', title: 'Buy Goat and Edison Yu-Gi-Oh! Singles and Staples | Learn Retro',
  desc: "Shop Goat and Edison Yu-Gi-Oh! staples and single cards at today's TCGplayer prices, then send your whole cart to TCGplayer in one tap.",
  main: mktMain, extraHead: `<script type="application/ld+json">${JSON.stringify(STAPLE_LD).replace(/</g, '\\u003c')}</script>\n`, tail: `<script src="/buy/cards/market.js?v=${DATE}"></script>\n<script src="/tour.js?v=1"></script>\n<script src="/buy/cards/app.js?v=${V.page}"></script>\n`,
}));
console.log(`build/buy-site: Buy page (Edison from $${E.from}, ${E.fromDeck}; Goat from $${G.from}, ${G.fromDeck}), marketplace ${E.list.length} Edison and ${G.list.length} Goat cards, prices of ${DATE}.`);
