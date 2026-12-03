// Deck page mock-ups round 2 (website-dev, 2026-12-03, Zack: "the main deck, extra deck, side deck, that has to be the star of the show").
// mockBig('D'|'E'|'F'): no side panel, every button in the top bar, cards close together, card viewer as a hover pop-up.
// D: Extra and Side side by side under the Main Deck (one row each), sized so all of it fits the window.
// E: Main Deck as wide as the page allows; Extra and Side side by side under it (may scroll a little on short screens).
// F: Extra and Side each one full-width row under the Main Deck, sized to fit the window.
window.mockBig = function (variant) {
  const d = TDECKS.find(x => x.name === 'Blackwing'), v = d.versions[0];
  const flat = ids => grouped(ids).flatMap(x => Array(x.n).fill(x.r));
  const main = flat(v.main), extra = flat(v.extra), side = flat(v.side);
  const card = r => `<button type="button" class="d10c" data-rid="${r.id}"><img src="${artURL(r)}" alt="">${r.b ? limTag(r.b) : ''}</button>`;
  const g = grouped(v.main), n = f => g.filter(x => f(x.r)).reduce((s, x) => s + x.n, 0);
  const mono = 'font:700 11px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase';
  const INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  const css = `<style id="mkbig">
  html #app{max-width:none!important;margin:8px 8px 12px!important;padding:6px 16px 16px!important}
  .bb{display:flex;align-items:center;gap:10px;padding:6px 0 8px;border-bottom:1px solid var(--line);margin-bottom:10px;white-space:nowrap}
  .bb .back{${mono};color:var(--accent)}.bb h1{font-size:22px;margin:0}
  .bb .seg{flex:none;display:inline-flex;border:1.5px solid var(--line);border-radius:8px;overflow:hidden}.bb .seg button{border:0;border-left:1px solid var(--line);background:var(--surface);padding:0 10px;height:32px;${mono};font-size:10.5px;color:var(--ink)}.bb .seg button:first-child{border-left:0}.bb .seg button.on{background:#e8561c;color:#fff}
  .bb .ev{font-size:13.5px;overflow:hidden;text-overflow:ellipsis;min-width:60px;flex:0 1 auto}.bb .ev b{font:700 12.5px "Space Mono",monospace;color:var(--accent)}
  .bb .ib{width:32px;height:32px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;background:var(--surface);flex:none}.bb .ib svg{width:17px;height:17px}
  .bb .sp{flex:1}.bb .btn{min-height:32px;padding:0 11px;font-size:11px}.bb .cr{${mono};font-size:9.5px;color:var(--muted)}.bb .cr a{color:var(--accent)}
  .qbx{--g:3px;display:grid;justify-content:center}
  .qbx .qlbl{${mono};font-size:10.5px;color:var(--muted);display:flex;gap:8px;align-items:baseline;margin:0 0 4px}.qbx .qlbl b{font:700 14px "Space Grotesk",sans-serif;letter-spacing:0;text-transform:none;color:var(--ink)}
  .qbx .qr{display:grid;gap:var(--g);margin-bottom:var(--g)}
  .qbx .qm{grid-template-columns:repeat(10,var(--w))}.qbx .qx{grid-template-columns:repeat(15,var(--w2))}
  .qbx .d10c img{border-radius:3px;box-shadow:0 1px 4px rgba(0,0,0,.35)}
  .qbx .qbelow{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px}.qbx .qone{margin-top:8px}
  .pop{position:fixed;z-index:300;width:460px;display:grid;grid-template-columns:190px 1fr;gap:14px;background:#211a15;color:#f3ead9;border-radius:12px;padding:12px;box-shadow:0 18px 40px -10px rgba(0,0,0,.7);pointer-events:none}
  .pop img{width:100%;border-radius:6px}.pop b{display:block;font-size:16px;margin-bottom:6px}.pop p{margin:0;font-size:13px;line-height:1.45;color:#e8dccb}
  </style>`;
  const tabs = `<div class="seg"><button>All</button>${d.versions.map((x, i) => `<button class="${i ? '' : 'on'}">${ordn(x.standing)} · ${dShort(x.date)}</button>`).join('')}</div>`;
  const bar = `<div class="bb"><a class="back">‹ All Decks</a><h1>Blackwing</h1>${tdTag(d.tier)}${tabs}<span class="ev"><b>${ordn(v.standing)}</b> ${esc(shortEv(v.event))} · ${v.record}</span><span class="ib">${INFO}</span>
    <span class="sp"></span><span class="cr">Lists: <a>TopDeck.gg</a></span><button class="btn small primary">Open in Deck Builder</button><button class="btn small">Test hand</button><button class="btn small">.ydk</button></div>`;
  const rows = a => { let h = ''; for (let i = 0; i < a.length; i += 10) h += `<div class="qr qm">${a.slice(i, i + 10).map(card).join('')}</div>`; return h; };
  const mainB = `<div><div class="qlbl"><b>Main Deck · ${main.length}</b>${n(isMonR)} monsters · ${n(r => r.k === 'spell')} spells · ${n(r => r.k === 'trap')} traps</div>${rows(main)}</div>`;
  const xB = (t, a) => `<div><div class="qlbl"><b>${t} · ${a.length}</b></div><div class="qr qx">${a.map(card).join('')}</div></div>`;
  const lower = variant === 'F' ? `<div class="qone">${xB('Extra Deck', extra)}</div><div class="qone">${xB('Side Deck', side)}</div>` : `<div class="qbelow">${xB('Extra Deck', extra)}${xB('Side Deck', side)}</div>`;
  app.innerHTML = css + bar + `<div class="qbx"><div class="qinner">${mainB}${lower}</div></div>`;
  const bx = app.querySelector(".qbx"), inner = bx.querySelector('.qinner'), G = 3;
  const cs = getComputedStyle(app), cw = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (window.__navW || 0);
  // F: Extra/Side rows are 15 cards across the Main Deck's width. D/E: each is 15 cards across half of it.
  const set = w => { bx.style.setProperty('--w', w + 'px'); const W = 10 * w + 9 * G; bx.style.setProperty('--w2', (variant === 'F' ? (W - 14 * G) / 15 : ((W - 14) / 2 - 14 * G) / 15) + 'px'); };
  let w = Math.floor((cw - 9 * G) / 10); set(w);
  if (variant !== 'E') { const avail = innerHeight - bx.getBoundingClientRect().top - 10; while (w > 30 && bx.getBoundingClientRect().height > avail) set(--w); }
  else { w = Math.min(w, 150); set(w); }
  // hover pop-up card viewer
  const pop = document.createElement('div'); pop.className = 'pop'; pop.hidden = true; document.body.appendChild(pop);
  const showPop = (b) => { const r = BYID.get(+b.dataset.rid); if (!r) return; pop.innerHTML = `<img src="${artURL(r)}" alt=""><div><b>${esc(r.n)}</b><p>${esc(r.ps || r.tx || '')}</p></div>`; pop.hidden = false;
    const k = b.getBoundingClientRect(); let x = k.right + 10; if (x + 470 > innerWidth) x = k.left - 470; pop.style.left = Math.max(8, x) + 'px'; pop.style.top = Math.max(8, Math.min(k.top, innerHeight - 300)) + 'px'; };
  app.querySelectorAll('.qbx .d10c').forEach(b => { b.onmouseenter = () => showPop(b); b.onmouseleave = () => { pop.hidden = true; }; });
  window.__mkpop = showPop;
  return 'card ' + w + 'px, bottom ' + Math.round(bx.getBoundingClientRect().bottom) + '/' + innerHeight + ', page ' + document.documentElement.scrollWidth + '/' + innerWidth;
};
'loaded';
