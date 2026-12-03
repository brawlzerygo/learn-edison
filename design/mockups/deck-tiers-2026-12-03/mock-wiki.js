// Decks with a wiki-style list on the left (website-dev, 2026-12-03, Zack: "a left navigation wiki style... in order by category").
// mockWiki('home') = the Decks home (intro, search and filters, tiles); mockWiki('deck') = a deck page in layout F with the list.
window.mockWiki = function (view) {
  const NAVW = 270, mono = 'font:700 11px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase';
  const groups = [['Top 5', TDECKS.filter(d => d.tier === 'Top 5')], ['Competitive', TDECKS.filter(d => d.tier === 'Competitive')], ['Rogue', TDECKS.filter(d => d.tier === 'Rogue')],
    ['Casual', TDECKS.filter(d => d.tier === 'Casual')], ['Starter', SDECKS]];
  const thumb = id => { const r = BYID.get(id); return r ? `<i style="background-image:url('${new URL(artURL(r), document.baseURI).href}')"></i>` : '<i></i>'; };
  const nav = `<nav class="wk-nav" aria-label="All decks"><a class="wk-home${view === 'home' ? ' on' : ''}">Decks home</a><input type="search" placeholder="Find a deck" aria-label="Find a deck">
    ${groups.map(([t, ds], gi) => `<details ${gi < 2 || (view === 'deck' && gi === 0) ? 'open' : ''}><summary>${t}<small>${ds.length}</small></summary><ul>${ds.map(d => `<li><a class="${view === 'deck' && d.name === 'Blackwing' ? 'on' : ''}">${thumb(d.poster)}<span>${esc(d.name)}</span></a></li>`).join('')}</ul></details>`).join('')}</nav>`;
  const css = `<style id="mkwiki">
  html #app{max-width:none!important;margin:8px 8px 12px!important;padding:6px 16px 16px 0!important}
  .wk{display:grid;grid-template-columns:${NAVW - 16}px minmax(0,1fr);gap:16px;align-items:start}
  .wk-nav{position:sticky;top:8px;max-height:calc(100vh - 150px);overflow:auto;border-right:1px solid var(--line);padding:8px 12px 12px 14px;display:grid;gap:4px;align-content:start}
  .wk-nav input{min-height:34px;font-size:13.5px;margin:4px 0 6px}
  .wk-home{${mono};color:var(--accent);padding:6px 2px}.wk-home.on{color:var(--ink)}
  .wk-nav summary{${mono};color:var(--muted);padding:8px 2px 4px;cursor:pointer;display:flex;justify-content:space-between;list-style:none}.wk-nav summary::-webkit-details-marker{display:none}
  .wk-nav summary::before{content:"▸";margin-right:6px;color:var(--accent)}.wk-nav details[open] summary::before{content:"▾"}.wk-nav summary small{font:inherit;opacity:.7;margin-left:auto}
  .wk-nav ul{list-style:none;margin:0;padding:0;display:grid;gap:1px}
  .wk-nav li a{display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:6px;font-size:13.5px;color:var(--ink);cursor:pointer}
  .wk-nav li a:hover{background:#f3ead9}.wk-nav li a.on{background:#211a15;color:#fff}
  .wk-nav li i{width:22px;height:22px;border-radius:4px;background-size:142% auto;background-position:50% 36.5%;flex:none}
  .wk-hero{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px;align-items:end;margin:8px 0 14px}
  .wk-hero h1{font-size:34px;margin:0 0 6px}.wk-hero p{margin:0;color:var(--muted);line-height:1.55;max-width:680px}
  .wk-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.wk-stats div{background:#f3ead9;border-radius:10px;padding:10px;text-align:center}.wk-stats b{display:block;font:700 22px "Space Mono",monospace;color:var(--accent)}.wk-stats span{font-size:12px;color:var(--muted)}
  .wk-start{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 8px}
  .wk-start a{display:grid;gap:4px;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:12px 14px;color:var(--ink)}.wk-start b{font-size:15px}.wk-start span{font-size:13.5px;color:var(--muted)}.wk-start em{${mono};font-style:normal;color:var(--accent)}
  .wk .tdrows{grid-template-columns:repeat(4,minmax(0,1fr))!important}
  @media(max-width:860px){html #app{padding:6px 10px 16px!important}.wk{display:block}.wk-nav{display:none}.wk-bar{display:flex!important}.wk-hero,.wk-start{grid-template-columns:1fr}.wk .tdrows{grid-template-columns:1fr!important}}
  .wk .bb .back{display:none}.wk .bb .cr{display:none}.wk .bb{flex-wrap:wrap;row-gap:6px}@media(max-width:1600px){.wk .bb .ev{display:none}}
  .wk-credit{font:700 10px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-top:8px}.wk-credit a{color:var(--accent)}
  .wk-bar{display:none;align-items:center;gap:8px;border:1.5px solid var(--line);border-radius:10px;padding:8px 12px;margin:6px 0 10px;background:var(--surface);${mono};color:var(--ink)}.wk-bar b{margin-left:auto;color:var(--accent)}
  </style>`;
  if (view === 'deck') { window.__navW = NAVW; mockBig('F'); app.querySelector('.bb .btn.primary').textContent = 'Deck Builder'; app.querySelector('.qbx').insertAdjacentHTML('afterend', '<p class="wk-credit">Deck lists from <a>TopDeck.gg</a></p>'); }
  else {
    window.__navW = 0; renderDecks();
    const tdk = app.querySelector('.tdk'); tdk.querySelector('.crumbs')?.remove(); tdk.querySelector('.tdh1')?.remove(); tdk.querySelector('.tdlead')?.remove(); tdk.querySelector('.tdcredit')?.remove();
    tdk.insertAdjacentHTML('afterbegin', `<div class="wk-hero"><div><h1>Edison decks</h1><p>Every Edison deck worth knowing: what's winning tournaments right now, the rogue picks, fun casual builds and simple Starter decks for learning. Pick one on the left, or search and filter below.</p>
      <p class="tdcredit" style="margin-top:8px">Deck lists from <a>TopDeck.gg</a> · last ${TDAYS} days</p></div>
      <div class="wk-stats"><div><b>${TDECKS.length}</b><span>tournament decks</span></div><div><b>${SDECKS.length}</b><span>Starter decks</span></div><div><b>${TOUR.events}</b><span>events counted</span></div></div></div>
      <div class="wk-start"><a><em>New to Edison?</em><b>Start with a Starter deck</b><span>Simple 40-card lists with one line on how each plays.</span></a><a><em>Going to locals?</em><b>Play a Top 5 deck</b><span>The decks most players are winning with right now.</span></a><a><em>Want something different?</em><b>Try a Rogue deck</b><span>Less played, still placing at real events.</span></a></div>`);
  }
  const kids = [...app.childNodes]; app.innerHTML = css;
  const wrap = document.createElement('div'); wrap.className = 'wk'; wrap.innerHTML = nav + '<div class="wk-main"><button class="wk-bar">Browse all decks <b>▾</b></button></div>';
  app.appendChild(wrap); const main = wrap.querySelector('.wk-main'); kids.forEach(k => main.appendChild(k));
  if (view === 'deck') { const bx = app.querySelector('.qbx'), G = 3; let w = parseFloat(bx.style.getPropertyValue('--w'));
    const set = w => { bx.style.setProperty('--w', w + 'px'); bx.style.setProperty('--w2', ((10 * w + 9 * G) - 14 * G) / 15 + 'px'); };
    const avail = () => innerHeight - bx.getBoundingClientRect().top - 34; while (w > 30 && bx.getBoundingClientRect().height > avail()) set(--w); }
  return 'ok ' + document.documentElement.scrollWidth + '/' + innerWidth;
};
'loaded';
