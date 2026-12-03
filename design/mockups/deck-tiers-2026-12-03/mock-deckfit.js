// Deck page mock-ups (website-dev, 2026-12-03, for Zack: "someone needs to click this and not need to scroll and see the entire deck").
// mockFit('A'|'B'): A = one slim bar on top; B = the deck on the left, details in a panel on the right.
// Main Deck in rows of 10, Extra Deck and Side Deck one row each at the same width, cards sized from the window height.
window.mockFit = function (variant) {
  const d = TDECKS.find(x => x.name === 'Blackwing'), v = d.versions[0];
  const flat = ids => grouped(ids).flatMap(x => Array(x.n).fill(x.r));
  const main = flat(v.main), extra = flat(v.extra), side = flat(v.side);
  const card = r => `<button type="button" class="d10c" data-rid="${r.id}"><img src="${artURL(r)}" alt="">${r.b ? limTag(r.b) : ''}</button>`;
  const g = Array(10).fill(0).map((_, i) => main.slice(i * 10, i * 10 + 10)).filter(a => a.length);
  const mono = 'font:700 11px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase';
  const css = `<style id="mkfit">
  main{max-width:none!important;padding:0 18px 24px!important}
  .fx{--g:6px}
  .fx .lbl{${mono};color:var(--muted);display:flex;gap:10px;align-items:baseline;margin:0 0 5px}.fx .lbl b{font:700 15px "Space Grotesk",sans-serif;letter-spacing:0;text-transform:none;color:var(--ink)}
  .fx .r{display:grid;gap:var(--g);margin-bottom:var(--g)}
  .fx .r10m{grid-template-columns:repeat(10,var(--w))}.fx .r15{grid-template-columns:repeat(15,var(--w2))}
  .fx .d10c img{border-radius:3px;box-shadow:0 2px 5px rgba(0,0,0,.35)}
  .fx .blk{margin-top:10px}.fx .blk:first-child{margin-top:0}
  .fbar{display:flex;align-items:center;gap:14px;flex-wrap:nowrap;padding:10px 0 10px;border-bottom:1px solid var(--line);margin-bottom:12px}
  .fbar h1{font-size:24px;margin:0;white-space:nowrap}.fbar .crumb{${mono};color:var(--muted);white-space:nowrap}.fbar .crumb a{color:var(--accent)}
  .seg{display:inline-flex;border:1.5px solid var(--line);border-radius:8px;overflow:hidden;flex:none}.seg button{border:0;background:var(--surface);padding:0 12px;height:36px;${mono};font-size:11.5px;color:var(--ink);border-left:1px solid var(--line);cursor:pointer}.seg button:first-child{border-left:0}.seg button.on{background:#e8561c;color:#fff}
  .ev{font-size:14px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.ev b{font:700 13px "Space Mono",monospace;color:var(--accent)}
  .ib{width:36px;height:36px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;background:var(--surface);flex:none}.ib svg{width:18px;height:18px}
  .acts{display:flex;gap:8px;margin-left:auto;flex:none}.acts .btn{min-height:36px;padding:0 12px;font-size:11.5px}
  .cr{${mono};font-size:10px;color:var(--muted);white-space:nowrap}.cr a{color:var(--accent)}
  .fC{display:grid;grid-template-columns:auto minmax(320px,1fr);gap:24px;align-items:start}
  .side{display:grid;gap:10px;align-content:start;border-left:1px solid var(--line);padding-left:24px}
  .side .k{${mono};color:var(--muted)}
  .cv{display:grid;grid-template-columns:minmax(150px,42%) 1fr;gap:16px;align-items:start;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px}
  .cv img{width:100%;border-radius:6px;box-shadow:0 6px 16px rgba(0,0,0,.35)}
  .cvt b{display:block;font-size:18px;margin-bottom:6px}.cvt p{margin:8px 0 0;font-size:14px;line-height:1.5;color:var(--ink)}
  .cvl{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700}.cvl .lim{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;gap:1px;color:#fff;font:700 11px 'Space Grotesk'}.cvl .lim svg{fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;width:11px;height:11px}.cvl .lim.F{background:#c2261e}.cvl .lim.L{background:#e07b0f}.cvl .lim.S{background:#2f6fb3}
  .side .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.side .stats div{background:#f3ead9;border-radius:8px;padding:10px;text-align:center}.side .stats b{display:block;font:700 19px "Space Mono",monospace;color:var(--accent)}.side .stats span{font-size:12px;color:var(--muted)}
  .side .facts{display:flex;flex-wrap:wrap;gap:8px}.side .facts span{border:1px solid var(--line);border-radius:7px;padding:6px 10px;font-size:13.5px;background:var(--surface)}.side .facts b{font-family:"Space Mono",monospace;color:var(--accent)}
  .fB{display:grid;grid-template-columns:auto minmax(320px,1fr);gap:28px;align-items:start;padding-top:14px}
  .rail{position:sticky;top:96px;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:18px 22px;display:grid;gap:14px}
  .rail h1{font-size:30px;margin:0}.rail .vlist{display:grid;gap:6px}
  .rail .vo{display:grid;grid-template-columns:auto 1fr auto;gap:2px 10px;align-items:center;text-align:left;border:1.5px solid var(--line);border-radius:9px;padding:8px 10px;background:#fffaf1;cursor:pointer;font:inherit;color:var(--ink)}
  .rail .vo.on{border-color:#e8561c;box-shadow:inset 3px 0 0 #e8561c}.rail .vo b{font:700 14px "Space Mono",monospace;color:var(--accent)}.rail .vo span{font-size:13.5px}.rail .vo small{grid-column:2;font:12px "Space Mono",monospace;color:var(--muted)}
  .rail .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.rail .stats div{background:#f3ead9;border-radius:8px;padding:8px;text-align:center}.rail .stats b{display:block;font:700 16px "Space Mono",monospace;color:var(--accent)}.rail .stats span{font-size:11.5px;color:var(--muted)}
  .rail .acts{margin:0;flex-wrap:wrap}.rail .acts .btn{flex:1 1 auto}
  @media(max-width:860px){main{padding:0 10px 20px!important}.fB{display:block}.rail{display:none}.fbar{flex-wrap:wrap;gap:8px;padding:8px 0 10px}.fbar h1{font-size:22px}.fbar .crumb{display:none}.fbar .seg{order:4;flex:1 1 100%;max-width:100%;overflow-x:auto}.fbar .seg button{flex:1}.acts .btn{white-space:nowrap;min-height:38px}.fbar .seg button{padding:0 9px;font-size:10px;height:34px;white-space:nowrap}.fbar .ev{order:5;flex:1 1 0;font-size:13px}.fbar .ib{order:6}.acts{margin-left:0;order:7;flex:1 1 100%}.acts .btn{flex:1;padding:0 6px;font-size:10px}.fx .lbl{font-size:9.5px;flex-wrap:wrap;gap:2px 8px}.fx{--g:3px}.fx .lbl b{font-size:13px}.fbar .cr{display:none}}
  </style>`;
  const INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  const n = f => grouped(v.main).filter(x => f(x.r)).reduce((s, x) => s + x.n, 0);
  const deck = `<div class="fx"><div class="blk"><div class="lbl"><b>Main Deck · ${main.length}</b>${n(isMonR)} monsters · ${n(r => r.k === 'spell')} spells · ${n(r => r.k === 'trap')} traps</div>${g.map(a => `<div class="r r10m">${a.map(card).join('')}</div>`).join('')}</div>
    <div class="blk"><div class="lbl"><b>Extra Deck · ${extra.length}</b></div><div class="r r15">${extra.map(card).join('')}</div></div>
    <div class="blk"><div class="lbl"><b>Side Deck · ${side.length}</b></div><div class="r r15">${side.map(card).join('')}</div></div></div>`;
  const tabs = `<div class="seg"><button>All</button>${d.versions.map((x, i) => `<button class="${i ? '' : 'on'}">${ordn(x.standing)} · ${dShort(x.date)}</button>`).join('')}</div>`;
  const acts = `<div class="acts"><button class="btn small primary">${innerWidth<861?'Deck Builder':'Open in Deck Builder'}</button><button class="btn small">Test hand</button><button class="btn small">.ydk</button></div>`;
  let html;
  const pc = BYID.get(d.poster), txt = r => esc(r.ps || r.tx || '').replace(/\n/g, '<br>');
  const viewer = r => `<div class="cv"><img src="${artURL(r)}" alt=""><div class="cvt"><b>${esc(r.n)}</b>${r.b ? `<span class="cvl">${limTag(r.b)}${LIMNAME[r.b]}</span>` : ''}<p>${txt(r)}</p></div></div>`;
  if (variant === 'C') {
    html = `<div class="fbar"><span class="crumb"><a href="#">All Decks</a> · Top 5</span><h1>Blackwing</h1>${tdTag(d.tier)}${tabs}
      <span class="ev"><b>${ordn(v.standing)}</b> ${esc(shortEv(v.event))} · ${v.record}</span><span class="ib">${INFO}</span><span class="cr">Lists: <a>TopDeck.gg</a></span>${acts}</div>
      <div class="fC">${deck}<aside class="side"><div class="k">Hover or tap a card to read it</div><div id="cvbox">${viewer(pc)}</div>
      <div class="k">Blackwing this month</div><div class="stats"><div><b>${d.share}%</b><span>of the meta</span></div><div><b>${d.win}%</b><span>win rate</span></div><div><b>${d.cut}%</b><span>make top cut</span></div></div>
      <div class="k">This version</div><div class="facts"><span><b>${n(isMonR)}</b> Monsters</span><span><b>${n(r => r.k === 'spell')}</b> Spells</span><span><b>${n(r => r.k === 'trap')}</b> Traps</span><span><b>${extra.length}</b> Extra</span><span><b>${side.length}</b> Side</span></div></aside></div>`;
  } else if (variant === 'A') {
    html = `<div class="fbar"><span class="crumb"><a href="#">All Decks</a> · Top 5</span><h1>Blackwing</h1>${tdTag(d.tier)}${tabs}
      <span class="ev"><b>${ordn(v.standing)}</b> ${esc(shortEv(v.event))} · ${v.record}</span><span class="ib">${INFO}</span><span class="cr">Lists: <a>TopDeck.gg</a></span>${acts}</div>${deck}`;
  } else {
    html = `<div class="fB">${deck}<aside class="rail"><span class="cr"><a href="#">All Decks</a> · Top 5</span><div style="display:flex;gap:10px;align-items:center"><h1>Blackwing</h1>${tdTag(d.tier)}</div>
      <div class="vlist"><button class="vo"><b>All</b><span>Every version side by side</span></button>${d.versions.map((x, i) => `<button class="vo${i ? '' : ' on'}"><b>${ordn(x.standing)}</b><span>${esc(shortEv(x.event))}</span><span class="ib" style="width:28px;height:28px">${INFO}</span><small>${dShort(x.date)} · ${x.record}</small></button>`).join('')}</div>
      <div class="stats"><div><b>${d.share}%</b><span>of the meta</span></div><div><b>${d.win}%</b><span>win rate</span></div><div><b>${d.cut}%</b><span>top cut</span></div></div>
      ${acts}<span class="cr">Deck lists from <a>TopDeck.gg</a></span></aside></div>`;
  }
  document.querySelector('.tdk')?.parentNode && (app.innerHTML = css + html);
  // size the cards so the whole deck fits the window: Main 10 wide, Extra and Side 15 wide at the same total width
  const fx = app.querySelector('.fx'), G = parseFloat(getComputedStyle(fx).getPropertyValue('--g')) || 6;
  const top = fx.getBoundingClientRect().top + scrollY - scrollY, avail = innerHeight - fx.getBoundingClientRect().top - 14;
  const cs = getComputedStyle(app), cw = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), maxW = (variant === 'B' || variant === 'C') && innerWidth > 860 ? cw - 24 - Math.max(420, cw * .3) : cw;
  let w = Math.floor((maxW - 9 * G) / 10);
  const H = w => { fx.style.setProperty('--w', w + 'px'); fx.style.setProperty('--w2', ((10 * w + 9 * G - 14 * G) / 15) + 'px'); return fx.getBoundingClientRect().height; };
  while (w > 20 && H(w) > avail) w--;
  app.querySelectorAll('.fx .d10c').forEach(b => { const show = () => { const r = BYID.get(+b.dataset.rid); const x = document.getElementById('cvbox'); if (r && x) x.innerHTML = viewer(r); }; b.onmouseenter = show; b.onfocus = show; });
  return 'card ' + w + 'px, deck ' + Math.round(fx.getBoundingClientRect().height) + ' of ' + Math.round(avail) + ' px, page ' + document.documentElement.scrollWidth + '/' + innerWidth;
};
'loaded';
