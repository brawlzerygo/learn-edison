// Mock-ups of option B's open Fine-tune panel in three control styles (D soft chips, E slider + rarity swatches,
// F settings list). mockFT(style, tier) on a loaded Build & buy page.
window.mockFT = function (v, tier) {
  if (!document.getElementById('ftcss')) {
    const st = document.createElement('style'); st.id = 'ftcss';
    st.textContent = `
.mkn{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:7px;background:var(--accent,#e8561c);color:#fff;font:700 13px "Space Mono",monospace;flex:none}
.mkstep{display:flex;align-items:center;gap:10px;margin:18px 0 10px}.mkstep h2{margin:0;font-size:20px}
.ft{display:grid;gap:16px}.ft .fthd{display:flex;align-items:center;gap:10px}.ft .fthd h2{margin:0;font-size:20px;flex:1}.ft .fthd small{font:700 11px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-left:6px}
.ft .ftsum{color:var(--muted);font-size:14px;margin-top:2px}.ft .ftsum b{color:var(--ink)}
.ftf{display:grid;gap:8px}.ftf>.lb{display:flex;align-items:baseline;gap:8px;font-weight:700;font-size:15px}.ftf>.lb small{font-weight:400;color:var(--muted);font-size:13px}.ftf>.lb em{margin-left:auto;font-style:normal;font:700 14px "Space Mono",monospace;color:var(--accent)}
.ftf>.hint{color:var(--muted);font-size:13px;line-height:1.45}
.ftdone{justify-self:end}
/* D soft chips */
.seg{display:inline-flex;background:rgba(28,20,15,.06);border-radius:10px;padding:3px;gap:2px;flex-wrap:wrap}.seg span{padding:7px 13px;border-radius:8px;font:600 14px var(--body,inherit);color:var(--muted)}.seg span.on{background:var(--surface,#fff);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.15)}
.sc{display:flex;flex-wrap:wrap;gap:7px}.sc span{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid var(--line,#ddd);font-size:14px;color:var(--muted);background:transparent}
.sc span.on{background:rgba(232,86,28,.1);border-color:rgba(232,86,28,.55);color:var(--ink)}.sc span.on::before{content:"✓";font-weight:700;color:var(--accent)}
/* E slider + swatches */
.sl{position:relative;padding:6px 4px 22px}.sl .tr{height:6px;border-radius:3px;background:rgba(28,20,15,.12)}.sl .fi{position:absolute;left:4px;top:6px;height:6px;border-radius:3px;background:var(--accent)}
.sl .th{position:absolute;top:-1px;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid var(--accent);box-shadow:0 2px 6px rgba(0,0,0,.2);transform:translateX(-50%)}
.sl .tk{position:absolute;top:22px;white-space:nowrap;font:12px "Space Mono",monospace;color:var(--muted);transform:translateX(-50%)}.sl .tk.on{color:var(--ink);font-weight:700}
.sw{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.sw span{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;border:1px solid var(--line,#ddd);font-size:13.5px;color:var(--muted);opacity:.6}
.sw span.on{opacity:1;color:var(--ink);border-color:rgba(28,20,15,.35);background:var(--surface,#fff)}.sw i{width:16px;height:22px;border-radius:3px;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.cd{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid var(--line,#ddd);border-radius:9px;overflow:hidden}.cd span{text-align:center;padding:8px 2px;font:700 13px "Space Mono",monospace;color:var(--muted);border-left:1px solid var(--line,#ddd)}.cd span:first-child{border-left:0}.cd span.on{background:rgba(232,86,28,.1);color:var(--ink)}
/* F settings list */
.sl2{display:grid;border:1px solid var(--line,#ddd);border-radius:12px;overflow:hidden;background:var(--surface,#fff)}.sl2>div{display:flex;align-items:center;gap:12px;padding:12px 14px;border-top:1px solid var(--line,#ddd);min-height:52px}.sl2>div:first-child{border-top:0}
.sl2 b{font-size:15px}.sl2 small{display:block;color:var(--muted);font-size:12.5px}.sl2 .v{margin-left:auto;display:flex;align-items:center;gap:6px;color:var(--muted);font-size:14px}.sl2 .v select{width:auto}
.sl2 .grp{font:700 11px "Space Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);background:rgba(28,20,15,.04);min-height:0;padding:8px 14px}
.tg{width:42px;height:24px;border-radius:12px;background:rgba(28,20,15,.18);position:relative;flex:none;margin-left:auto}.tg::after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.tg.on{background:#2f8f5b}.tg.on::after{left:21px}

/* deck max */
.dm{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.dm .in{display:flex;align-items:center;border:1px solid var(--line,#ddd);border-radius:9px;background:var(--surface,#fff);padding:0 12px;height:44px;min-width:150px}
.dm .in b{color:var(--muted);font:700 16px "Space Mono",monospace;margin-right:4px}.dm .in span{font:700 17px "Space Mono",monospace;color:var(--ink)}
.dm .qp{display:flex;gap:6px;flex-wrap:wrap}.dm .qp span{padding:8px 12px;border-radius:9px;border:1px solid var(--line,#ddd);font:700 13px "Space Mono",monospace;color:var(--muted)}.dm .qp span.on{border-color:rgba(28,20,15,.45);color:var(--ink);background:var(--surface,#fff)}
.fit{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:9px;background:rgba(47,143,91,.1);color:#1f6b43;font-size:14px}.fit b{font:700 15px "Space Mono",monospace}
.fitbar{height:6px;border-radius:3px;background:rgba(28,20,15,.1);position:relative;overflow:hidden;margin-top:2px}.fitbar i{position:absolute;left:0;top:0;bottom:0;background:#2f8f5b;border-radius:3px}
@media(max-width:600px){.sw{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
    document.head.appendChild(st);
  }
  document.querySelectorAll('.mkx').forEach(e => e.remove());
  const tb = document.querySelector(`[data-tier=${tier}]`); if (tb && !tb.classList.contains('on')) tb.click();
  const cs = document.querySelector('.bcapsel'); if (cs) cs.style.display = 'none';
  const lab = document.getElementById('dplab'); if (lab && !lab.dataset.mk) { lab.dataset.mk = 1; lab.innerHTML = '<span class="mkn" style="width:22px;height:22px;font-size:12px;margin-right:8px">1</span>Start from a deck'; lab.style.display = 'flex'; lab.style.alignItems = 'center'; }
  const h = [...document.querySelectorAll('h2.bh')].find(x => /Pick your build/.test(x.textContent)); if (h) h.outerHTML = '<div class="mkstep"><span class="mkn">2</span><h2>Pick your build</h2></div>';
  const RAR = [['Common', '#d9d4cc'], ['Rare', 'linear-gradient(135deg,#e9e9ef,#b9bcc7)'], ['Super', 'linear-gradient(135deg,#9fd0ff,#e6f3ff,#7fb6ef)'], ['Ultra', 'linear-gradient(135deg,#f6d77a,#fff3c4,#d9a93a)'],
    ['Secret', 'linear-gradient(135deg,#ffb3c7,#b3f0ff,#d6b3ff,#fff2a8)'], ['Quarter Century', 'linear-gradient(135deg,#c9a24a,#fff,#c0c0c8)'], ['Starlight', 'linear-gradient(135deg,#fff,#b3e5ff,#ffc2f0,#fff7b3,#fff)'], ['Other foils', 'linear-gradient(135deg,#ddd,#fff,#ccc)']];
  const on = tier === 'tournament' ? ['Ultra', 'Secret', 'Quarter Century', 'Starlight', 'Other foils'] : RAR.map(r => r[0]);
  const COND = [['NM', 'Near Mint'], ['LP', 'Lightly Played'], ['MP', 'Moderately Played'], ['HP', 'Heavily Played'], ['DMG', 'Damaged']];
  const con = tier === 'budget' ? ['LP', 'MP'] : ['NM'];
  const capVals = tier === 'collector' ? ['$10', '$25', '$50', '$100', 'No cap'] : ['$5', '$10', '$20', '$30', 'No cap'], capOn = tier === 'collector' ? 'No cap' : '$10';
  const capLabel = tier === 'collector' ? 'Original print up to' : 'Highest rarity up to';
  const capHint = tier === 'collector' ? 'A card whose original print costs more gets its cheapest high-rarity reprint.' : 'Each card gets its flashiest modern print at or under this price.';
  const sum = tier === 'tournament' ? (v === 'E2' ? '<b>Up to $10 a card · deck under $250</b> · Ultra and up · Near Mint' : '<b>Up to $10 a card</b> · Ultra and up · Near Mint') : tier === 'collector' ? '<b>Original prints, no cap</b> · all rarities · Near Mint' : '<b>Cheapest copy</b> · all rarities · LP or MP';
  const condHint = 'You set condition on TCGplayer; we remind you which to tick.';
  const hd = `<div class="fthd"><span class="mkn">3</span><div style="flex:1;min-width:0"><h2>Fine-tune<small>Optional</small></h2><div class="ftsum">${sum}</div></div></div>`;
  let body = '';
  if (v === 'D') {
    body = (tier !== 'budget' ? `<div class="ftf"><div class="lb">${capLabel}</div><div class="seg">${capVals.map(c => `<span class="${c === capOn ? 'on' : ''}">${c}</span>`).join('')}</div><div class="hint">${capHint}</div></div>` : '')
      + `<div class="ftf"><div class="lb">Rarities</div><div class="sc">${RAR.map(r => `<span class="${on.includes(r[0]) ? 'on' : ''}">${r[0]}</span>`).join('')}</div></div>`
      + `<div class="ftf"><div class="lb">Condition <small>set on TCGplayer</small></div><div class="sc">${COND.map(c => `<span class="${con.includes(c[0]) ? 'on' : ''}">${c[1]}</span>`).join('')}</div><div class="hint">${condHint}</div></div>`;
  }
  if (v === 'E2') {
    v = 'E';
    window.__dm = `<div class="ftf"><div class="lb">Keep my deck under <small>optional</small></div>
      <div class="dm"><div class="in"><b>$</b><span>250</span></div><div class="qp"><span>$150</span><span>$200</span><span class="on">$250</span><span>$300</span></div></div>
      <div class="fit"><span>✓</span><span><b>$248.70</b> with shipping · 34 of 55 cards in their top rarity, the rest one step down</span></div>
      <div class="hint">This deck starts at $96 (every card's cheapest print) and tops out at $314 at your $10 cap. We upgrade the cards that look best for the least money until the next upgrade would go over.</div></div>`;
  }
  if (v === 'E') {
    const i = capVals.indexOf(capOn), pct = i / (capVals.length - 1) * 100;
    body = (tier !== 'budget' ? `<div class="ftf"><div class="lb">${capLabel}<em>${capOn === 'No cap' ? 'No cap' : capOn + ' a card'}</em></div><div class="sl"><div class="tr"></div><div class="fi" style="width:calc(${pct}% - 8px)"></div><div class="th" style="left:calc(4px + (100% - 8px) * ${pct / 100})"></div>${capVals.map((c, k) => `<span class="tk${c === capOn ? ' on' : ''}" style="left:calc(4px + (100% - 8px) * ${k / (capVals.length - 1)})">${c}</span>`).join('')}</div><div class="hint">${capHint}</div></div>` : '') + (window.__dm || '')
      + `<div class="ftf"><div class="lb">Rarities</div><div class="sw">${RAR.map(r => `<span class="${on.includes(r[0]) ? 'on' : ''}"><i style="background:${r[1]}"></i>${r[0]}</span>`).join('')}</div></div>`
      + `<div class="ftf"><div class="lb">Condition <small>set on TCGplayer</small></div><div class="cd">${COND.map(c => `<span class="${con.includes(c[0]) ? 'on' : ''}" title="${c[1]}">${c[0]}</span>`).join('')}</div><div class="hint">${condHint}</div></div>`;
  }
  if (v === 'F') {
    body = `<div class="sl2">${tier !== 'budget' ? `<div><span><b>${capLabel}</b><small>${capHint}</small></span><span class="v"><select><option>${capOn === 'No cap' ? 'No cap' : capOn + ' a card'}</option></select></span></div>` : ''}
      <div class="grp">Rarities</div>${RAR.map(r => `<div><span><b>${r[0]}</b></span><span class="tg${on.includes(r[0]) ? ' on' : ''}"></span></div>`).join('')}
      <div class="grp">Condition · set on TCGplayer</div>${COND.map(c => `<div><span><b>${c[1]}</b></span><span class="tg${con.includes(c[0]) ? ' on' : ''}"></span></div>`).join('')}</div>`;
  }
  const html = `<section class="bpanel ft mkx">${hd}${body}<button type="button" class="btn small ftdone">Done</button></section>`;
  document.querySelector('.btiers').insertAdjacentHTML('afterend', html);
  return 'ok';
};
'loaded';
