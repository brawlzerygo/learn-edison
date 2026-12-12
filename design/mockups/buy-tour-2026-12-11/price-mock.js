// Mock-up only (2026-12-11): a price box for deck pages and card pages, injected into the preview for screenshots.
window.PRICEMOCK = async function (kind) {
  if (!window.EDISON_PRICES && !window.GOAT_PRICES) await new Promise(r => { const s = document.createElement('script'); s.src = 'data/prices.js?mock=1'; s.onload = s.onerror = r; document.head.appendChild(s); });
  const P = window.EDISON_PRICES || window.GOAT_PRICES, fmt = window.GOAT_PRICES ? 'Goat' : 'Edison';
  const date = new Date(P.date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const st = document.createElement('style'); st.textContent = `
  .pbx{border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:12px 14px;margin-top:12px}
  .pbx h4{margin:0 0 8px;font:700 10.5px "Space Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);display:flex;justify-content:space-between}
  .pbx h4 span{letter-spacing:.06em}
  .pbr{display:grid;grid-template-columns:1fr auto;gap:2px 10px;font-size:14px;padding:5px 0;border-bottom:1px solid var(--line)}.pbr:last-of-type{border-bottom:0}
  .pbr b{font-weight:700}.pbr small{grid-column:1/-1;color:var(--muted);font-size:12px}
  .pbx .btn{margin-top:10px;width:100%;justify-content:center}`;
  document.head.appendChild(st);
  const money = v => '$' + v.toFixed(2);
  if (kind === 'deck') {
    const d = DECKS.find(x => location.pathname.includes('/' + slugify(x.name) + '/')) || DECKS[0];
    const ids = [...d.main, ...d.extra], sum = t => ids.reduce((s, id) => s + ((P.p[id] || [])[t] || (P.p[id] || [])[0] || 0), 0);
    const b = deckLow(d), t = sum(1), c = sum(2);
    const box = document.createElement('div'); box.className = 'pbx';
    box.innerHTML = `<h4>What this deck costs<span>${date}</span></h4>
      <div class="pbr"><span>Budget</span><b>from ${money(b)}</b><small>Cheapest copy of every card, with shipping</small></div>
      <div class="pbr"><span>Tournament</span><b>about ${money(t)}</b><small>Near Mint modern prints</small></div>
      <div class="pbr"><span>Collector</span><b>about ${money(c)}</b><small>Original ${fmt === 'Goat' ? '2005' : '2010'} prints</small></div>
      <a class="btn small primary">Build &amp; buy this deck</a>`;
    const r = document.querySelector('.dkframe'); r.after(box);
  } else {
    const id = DB.find(r => location.pathname.includes('/cards/' + slugify(r.n) + '/')).id;
    const p = P.p[id] || [];
    const box = document.createElement('div'); box.className = 'pbx'; box.style.maxWidth = '520px';
    box.innerHTML = `<h4>Price on TCGplayer<span>${date}</span></h4>
      <div class="pbr"><span>Cheapest copy</span><b>${p[0] != null ? money(p[0]) : '-'}</b></div>
      <div class="pbr"><span>Near Mint modern print</span><b>${p[1] != null ? money(p[1]) : '-'}</b></div>
      ${p[2] != null ? `<div class="pbr"><span>Original ${fmt === 'Goat' ? '2005' : '2010'} print</span><b>${money(p[2])}</b></div>` : ''}`;
    const l = document.querySelector('#app .links'); l.before(box);
  }
  return 'ok';
};
