// Marketplace layout mock-ups (Zack, 2026-12-08): build picker smaller, search + filters + sort in one place,
// a rarity dropdown and condition on every card, a smaller cart so more cards fit. Real cards and prints from the site data.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.dirname(fileURLToPath(import.meta.url));
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'site-preview/buy/cards/market.js'), 'utf8'), ctx);
const M = ctx.window.LR_MARKET.edison.cards.slice(0, 28);
const PR = {}; for (const f of fs.readdirSync(path.join(ROOT, 'data/prints'))) Object.assign(PR, JSON.parse(fs.readFileSync(path.join(ROOT, 'data/prints', f), 'utf8')));
for (const c of M) { const s = path.join(ROOT, 'img', c.i + '.webp'); if (fs.existsSync(s)) fs.copyFileSync(s, path.join(OUT, 'img', c.i + '.webp')); }
const money = v => v == null ? '—' : '$' + v.toFixed(2);
const prints = c => { const seen = new Set(); return (PR[c.i] || []).map(p => ({ r: p[3], set: p[1], v: p[5] ?? p[4] ?? p[6] })).filter(p => p.v != null && !seen.has(p.r + p.set) && seen.add(p.r + p.set)).sort((a, b) => a.v - b.v); };
const pick = (c, t) => { const ps = prints(c); if (!ps.length) return { r: 'Any print', set: '', v: c.p[1] }; const cap = 10; const ok = ps.filter(p => p.v <= cap); return t === 'budget' ? ps[0] : t === 'collector' ? ps[ps.length - 1] : (ok.filter(p => p.r !== 'Common').pop() || ok[ok.length - 1] || ps[0]); };
const kind = { m: 'Monster', s: 'Spell', t: 'Trap', x: 'Extra Deck' };
const CART = [M[0], M[1], M[6]];
const CSS = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Space+Mono:wght@400;700&display=swap');
*{box-sizing:border-box}body{margin:0;font:15px/1.4 'Space Grotesk',sans-serif;color:#1c1712;background:#efe6d6}
.top{background:#16110e;color:#fbfaf7;height:64px;display:flex;align-items:center;padding:0 32px;border-bottom:4px solid #e2602a;gap:24px}
.top b{font-size:22px;letter-spacing:.02em}.top b i{color:#e2602a;font-style:normal}.top nav{margin-left:auto;display:flex;gap:10px}
.top nav span{font:700 12px 'Space Mono';border:1px solid #3a2f27;padding:8px 12px;border-radius:6px;letter-spacing:.08em}
.wrap{margin:14px 0;padding:0 16px}.sheet{background:#fbf7ee;border:1px solid #e5d9c3;border-radius:14px;padding:18px 22px}
h1{font-size:26px;margin:0}.lead{margin:2px 0 0;color:#6b5f52;font-size:14px}
.lbl{font:700 11px 'Space Mono';letter-spacing:.12em;text-transform:uppercase;color:#6b5f52}
.seg{display:inline-flex;border:1px solid #d8cab2;border-radius:8px;overflow:hidden;background:#fff}.seg span{font:700 12px 'Space Mono';letter-spacing:.06em;padding:8px 12px;text-transform:uppercase;border-right:1px solid #e5d9c3;white-space:nowrap}.seg span:last-child{border:0}.seg .on{background:#c2410c;color:#fff}
.sel{border:1px solid #d8cab2;border-radius:8px;background:#fff;padding:8px 30px 8px 11px;font-size:14px;position:relative;white-space:nowrap}.sel:after{content:'▾';position:absolute;right:10px;color:#8a7a68}
.srch{flex:1;min-width:200px;border:1px solid #d8cab2;border-radius:8px;background:#fff;padding:8px 12px;color:#8a7a68;font-size:14px}
.btn{background:#e2602a;color:#fff;border-radius:7px;font:700 12px 'Space Mono';letter-spacing:.06em;padding:8px 12px;text-transform:uppercase;white-space:nowrap;box-shadow:0 3px 0 #a63d12}
.card{min-width:0;background:#fff;border:1px solid #e5d9c3;border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:5px}
.card img{width:100%;aspect-ratio:421/614;object-fit:cover;border-radius:5px}
.card .nm{font-weight:700;font-size:13.5px;line-height:1.2;min-height:2.4em}.pct{font:700 10px 'Space Mono';color:#8a7a68;letter-spacing:.06em}
.rsel{font-size:12px;border:1px solid #d8cab2;border-radius:6px;padding:5px 22px 5px 7px;position:relative;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#fffdf8}.rsel:after{content:'▾';position:absolute;right:7px;color:#8a7a68}
.cond{font-size:11px;font-weight:700;color:#1c7a46;background:#e3f3e8;border-radius:5px;padding:2px 6px;align-self:flex-start}
.row2{display:flex;align-items:center;justify-content:space-between;gap:6px}.price{font:700 14px 'Space Mono'}
.menu{position:absolute;z-index:5;left:0;right:-40px;top:100%;margin-top:4px;background:#fff;border:1px solid #d8cab2;border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,.18);padding:4px;font-size:12px}
.menu div{display:flex;justify-content:space-between;gap:10px;padding:6px 8px;border-radius:5px}.menu div b{font-family:'Space Mono'}.menu .on{background:#fde9dc}.menu small{color:#8a7a68}
@media(max-width:700px){.top{padding:0 14px}.top nav span:not(:last-child){display:none}.card .nm{font-size:13px}}
.note{font-size:12px;color:#6b5f52}.cartline{display:flex;justify-content:space-between;font-size:13px;padding:5px 0;border-bottom:1px solid #eee3d1}
`;
const rarSel = (c, t, open) => { const p = pick(c, t); return `<div class="rsel" style="${open ? 'overflow:visible' : ''}">${p.r}${p.set ? ' · ' + p.set : ''}${open ? `<div class="menu">${(()=>{const a=prints(c),k=Math.max(0,a.findIndex(q=>q.r===p.r&&q.set===p.set)-3);return a.slice(k,k+7)})().map(x => `<div class="${x.r===p.r&&x.set===p.set ? "on" : ""}"><span>${x.r} <small>${x.set}</small></span><b>${money(x.v)}</b></div>`).join('')}</div>` : ''}</div>`; };
const card = (c, t = 'tournament', open = false) => `<div class="card"><img src="img/${c.i}.webp"><span class="pct">IN ${c.s}% OF DECKS</span><span class="nm">${c.n}</span>${rarSel(c, t, open)}<div class="row2"><span class="sel" style="font-size:11.5px;padding:4px 22px 4px 7px">Near Mint</span><span class="price">${money(pick(c, t).v)}</span></div><span class="btn" style="text-align:center">+ Add</span></div>`;
const cartTot = CART.reduce((t, c) => t + pick(c, 'tournament').v, 0);
const head = (t, extra = '') => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><style>${CSS}${extra}</style></head><body><div class="top"><b>LEARN<i>RETRO</i></b><nav><span>FORMATS ▾</span><span>COMMUNITY ▾</span><span>BUY ▾</span></nav></div>`;
// A: one toolbar row + slim cart rail
const A = head('A: Toolbar + slim cart', `
.tb{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px;border:1px solid #e5d9c3;border-radius:10px;background:#fff;margin:12px 0;position:sticky;top:0}
.lay{display:grid;grid-template-columns:1fr 270px;gap:18px;align-items:start}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:12px}
.rail{position:sticky;top:12px;background:#fff;border:1px solid #e5d9c3;border-radius:10px;padding:12px}
@media(max-width:700px){.wrap{padding:0 8px}.sheet{padding:12px}.lay{grid-template-columns:1fr}.rail{display:none}.grid{grid-template-columns:1fr 1fr;gap:8px}.tb{gap:8px;padding:8px}.tb .hide{display:none}.srch{min-width:100%;order:-1}
.bar{display:flex!important}}
.bar{display:none;position:fixed;left:0;right:0;bottom:0;background:#16110e;color:#fff;padding:10px 14px;justify-content:space-between;align-items:center}`)
 + `<div class="wrap"><div class="sheet"><h1>Card marketplace</h1><p class="lead">Goat and Edison singles at today's TCGplayer prices. Pick the print and condition on each card, then send your cart to TCGplayer.</p>
<div class="tb"><div class="seg"><span class="on">Edison</span><span>Goat</span></div><div class="srch">🔍 Search a card name</div><span class="sel">Staples</span><span class="sel">Sort: Most played</span><span class="lbl hide">Build</span><div class="seg"><span>Budget</span><span class="on">Tournament</span><span>Collector</span></div><span class="sel hide">Up to $10 a card</span></div>
<div class="lay"><div><p class="note" style="margin:0 0 8px">28 Edison staples · most played first</p><div class="grid">${M.slice(0, 18).map((c, i) => card(c, 'tournament', i === 1)).join('')}</div></div>
<aside class="rail"><div class="row2"><b>Your cart</b><span class="pct">3 CARDS</span></div>${CART.map(c => `<div class="cartline"><span>1× ${c.n}</span><b>${money(pick(c, 'tournament').v)}</b></div>`).join('')}<div class="row2" style="margin:8px 0"><b>Estimated</b><b class="price">${money(cartTot)}</b></div><span class="btn" style="display:block;text-align:center">Send to TCGplayer ↗</span><p class="note">Affiliate link. Tap Optimize on TCGplayer to save on shipping.</p></aside></div></div></div>
<div class="bar"><span><b>3 cards</b> · ${money(cartTot)}</span><span class="btn">View cart</span></div></body></html>`;
// B: filter sidebar + cart drawer button
const B = head('B: Filter sidebar + cart button', `
.lay{display:grid;grid-template-columns:230px 1fr;gap:18px;align-items:start}.side{background:#fff;border:1px solid #e5d9c3;border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:12px;position:sticky;top:12px}
.side .opt{display:flex;justify-content:space-between;font-size:14px;padding:3px 0}.side .opt i{font-style:normal;color:#8a7a68;font-size:12px}.chk{display:inline-block;width:14px;height:14px;border:1.5px solid #b9a88f;border-radius:3px;margin-right:7px;vertical-align:-2px}.chk.on{background:#c2410c;border-color:#c2410c}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px}.hd{display:flex;gap:10px;align-items:center;margin-bottom:10px}
.cartbtn{position:fixed;right:28px;bottom:28px;background:#16110e;color:#fff;border-radius:999px;padding:12px 18px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;gap:12px;align-items:center}
.ph{display:none}@media(max-width:700px){.wrap{padding:0 8px}.sheet{padding:12px}.lay{grid-template-columns:1fr}.side{display:none}.grid{grid-template-columns:1fr 1fr;gap:8px}.ph{display:flex;gap:8px;margin-bottom:8px}.hd .sel{display:none}.cartbtn{left:12px;right:12px;bottom:12px;justify-content:space-between}}`)
 + `<div class="wrap"><div class="sheet"><h1>Card marketplace</h1><p class="lead">Goat and Edison singles at today's TCGplayer prices.</p></div>
<div class="lay" style="margin-top:14px"><aside class="side"><div><span class="lbl">Format</span><div class="seg" style="margin-top:6px;width:100%"><span class="on" style="flex:1;text-align:center">Edison</span><span style="flex:1;text-align:center">Goat</span></div></div>
<div><span class="lbl">Build</span><div style="margin-top:6px"><div class="opt"><span>○ Budget</span><i>cheapest copy</i></div><div class="opt"><span>● Tournament</span><i>up to $10</i></div><div class="opt"><span>○ Collector</span><i>originals</i></div></div></div>
<div><span class="lbl">Show</span><div style="margin-top:6px">${['Staples', 'Monsters', 'Spells', 'Traps', 'Extra Deck'].map((x, i) => `<div class="opt"><span><b class="chk ${i ? '' : 'on'}"></b>${x}</span><i>${[28, 640, 410, 380, 120][i]}</i></div>`).join('')}</div></div>
<div><span class="lbl">Rarity</span><div style="margin-top:6px">${['Common', 'Rare', 'Super Rare', 'Ultra Rare', 'Secret Rare', 'Quarter Century', 'Starlight'].map(x => `<div class="opt"><span><b class="chk"></b>${x}</span></div>`).join('')}</div></div>
<div><span class="lbl">Condition</span><span class="sel" style="display:block;margin-top:6px">Near Mint</span></div></aside>
<main><div class="hd"><div class="srch">🔍 Search a card name</div><span class="sel">Sort: Most played</span><span class="sel">Grid ▦</span></div><div class="ph"><span class="sel" style="flex:1">⚙ Filters · Tournament · Staples</span><span class="sel">Most played</span></div>
<div class="grid">${M.slice(0, 21).map((c, i) => card(c, 'tournament', i === 2)).join('')}</div></main></div></div>
<div class="cartbtn">🛒 Cart · 3 cards <span class="price" style="color:#ffb48a">${money(cartTot)}</span><span class="btn">Send ↗</span></div></body></html>`;
// C: dense list with grid/list toggle + bottom cart bar
const C = head('C: Dense list + cart bar', `
.tb{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e5d9c3;border-radius:10px;overflow:hidden}
th{font:700 11px 'Space Mono';letter-spacing:.1em;text-transform:uppercase;color:#6b5f52;text-align:left;padding:9px 10px;background:#f6efe2;border-bottom:1px solid #e5d9c3;white-space:nowrap}
td{padding:6px 10px;border-bottom:1px solid #f0e7d8;font-size:14px;vertical-align:middle}td img{width:40px;height:58px;object-fit:cover;border-radius:3px;display:block}
td .rsel{max-width:300px}.qty{display:inline-flex;border:1px solid #d8cab2;border-radius:6px;overflow:hidden}.qty span{padding:4px 9px;font-family:'Space Mono'}.qty span:nth-child(2){border:solid #e5d9c3;border-width:0 1px}
.bar{position:sticky;bottom:0;margin-top:12px;background:#16110e;color:#fff;border-radius:10px;padding:12px 18px;display:flex;align-items:center;gap:18px}
.mob{display:none}@media(max-width:700px){.wrap{padding:0 8px}.sheet{padding:12px}table{display:none}.mob{display:block}.tb .hide{display:none}.srch{min-width:100%;order:-1}
.mrow{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;background:#fff;border-bottom:1px solid #f0e7d8;padding:7px}.mrow img{width:44px;height:64px;object-fit:cover;border-radius:3px}
.bar{position:fixed;left:8px;right:8px;bottom:8px}.bar .hide{display:none}}`)
 + `<div class="wrap"><div class="sheet"><h1>Card marketplace</h1><p class="lead">Goat and Edison singles at today's TCGplayer prices.</p>
<div class="tb"><div class="seg"><span class="on">Edison</span><span>Goat</span></div><div class="srch">🔍 Search a card name</div><span class="sel">Staples</span><span class="sel hide">All rarities</span><span class="sel">Sort: Most played</span><div class="seg hide"><span>Budget</span><span class="on">Tournament</span><span>Collector</span></div><div class="seg hide"><span>▦</span><span class="on">☰</span></div></div>
<table><tr><th></th><th>Card</th><th>Type</th><th>In decks</th><th>Print and rarity</th><th>Condition</th><th>Price</th><th>Qty</th></tr>
${M.slice(0, 14).map((c, i) => `<tr><td><img src="img/${c.i}.webp"></td><td><b>${c.n}</b></td><td>${kind[c.k]}</td><td>${c.s}%</td><td>${rarSel(c, 'tournament', i === 3)}</td><td><span class="sel" style="font-size:13px;padding:5px 26px 5px 9px">Near Mint</span></td><td class="price">${money(pick(c, 'tournament').v)}</td><td>${CART.includes(c) ? '<span class="qty"><span>−</span><span>1</span><span>+</span></span>' : '<span class="btn">+ Add</span>'}</td></tr>`).join('')}</table>
<div class="mob">${M.slice(0, 9).map((c, i) => `<div class="mrow"><img src="img/${c.i}.webp"><div><b style="font-size:14px">${c.n}</b><div class="pct">IN ${c.s}% OF DECKS</div><div style="display:flex;gap:5px;margin-top:4px"><span class="rsel" style="flex:1;max-width:150px">${pick(c, 'tournament').r}</span><span class="rsel">NM</span></div></div><div style="text-align:right"><div class="price">${money(pick(c, 'tournament').v)}</div><span class="btn" style="display:inline-block;margin-top:5px">+</span></div></div>`).join('')}</div>
<div class="bar"><b>🛒 3 cards</b><span class="hide">${CART.map(c => c.n).join(', ')}</span><span style="margin-left:auto" class="price">${money(cartTot)}</span><span class="btn">Send to TCGplayer ↗</span></div></div></div></body></html>`;
for (const [k, v] of Object.entries({ A, B, C })) fs.writeFileSync(path.join(OUT, k + '.html'), v);
console.log('ok', M.length, 'cards;', prints(M[1]).length, 'prints for', M[1].n);
