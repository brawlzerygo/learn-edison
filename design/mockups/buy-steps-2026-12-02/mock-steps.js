// Mock-up injector for Build & buy: numbered steps + optional Step 3 "Fine-tune". mock(variant, tier)
window.mock = function (v, tier) {
  if (!document.getElementById('mkcss')) {
    const st = document.createElement('style'); st.id = 'mkcss';
    st.textContent = `
.mkn{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:7px;background:var(--accent,#e8561c);color:#fff;font:700 13px "Space Mono",monospace;flex:none}
.mkstep{display:flex;align-items:center;gap:10px;margin:18px 0 10px}.mkstep h2{margin:0;font-size:20px}.mkstep small{font:700 11px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-left:4px}
.mk3{display:grid;gap:14px}.mk3 .mkhd{display:flex;align-items:center;gap:10px}.mk3 .mkhd h2{margin:0;font-size:20px;flex:1}.mk3 .mkhd small{font:700 11px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-left:6px}
.mkf{display:grid;gap:7px}.mkf>label{font-weight:700;font-size:15px}.mkf>label small{font-weight:400;color:var(--muted);font-size:13px;margin-left:6px}.mkf>small{color:var(--muted);font-size:13px;line-height:1.45}
.mkc{display:flex;flex-wrap:wrap;gap:7px}.mkc span{font:700 12px "Space Mono",monospace;letter-spacing:.04em;border:1.5px solid var(--line,#ddd);border-radius:8px;padding:8px 11px;background:var(--surface,#fff);min-height:38px;display:inline-flex;align-items:center;gap:6px}
.mkc span.on{background:var(--accent,#e8561c);border-color:var(--accent,#e8561c);color:#fff}.mkc.ck span::before{content:"";width:13px;height:13px;border-radius:3px;border:1.5px solid currentColor}.mkc.ck span.on::before{background:#fff;box-shadow:inset 0 0 0 2px var(--accent,#e8561c)}
.mkbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.mkbar .mksum{flex:1;min-width:0;color:var(--muted);font-size:14px}.mkbar .mksum b{color:var(--ink)}
.mktag{font:700 10.5px "Space Mono",monospace;letter-spacing:.1em;background:#f59e0b;color:#140a04;border-radius:5px;padding:3px 8px;justify-self:start}
.mkcap{grid-column:1/-1;margin-top:8px;border-top:1px dashed var(--line,#ddd);padding-top:10px;display:grid;gap:6px;text-align:left}`;
    document.head.appendChild(st);
  }
  document.querySelectorAll('.mkx').forEach(e => e.remove());
  const app = document.querySelector('.buy'); if (!app) return 'no page';
  // pick the build
  const tb = document.querySelector(`[data-tier=${tier}]`); if (tb && !tb.classList.contains('on')) { tb.click(); }
  const cs = document.querySelector('.bcapsel'); if (cs) cs.style.display = 'none';
  // Step 1 and 2 headings
  const lab = document.getElementById('dplab'); if (lab && !lab.dataset.mk) { lab.dataset.mk = 1; lab.innerHTML = '<span class="mkn" style="width:22px;height:22px;font-size:12px;margin-right:8px">1</span>Start from a deck'; lab.style.display = 'flex'; lab.style.alignItems = 'center'; }
  const h = [...document.querySelectorAll('h2.bh')].find(x => /Pick your build/.test(x.textContent));
  if (h) { h.outerHTML = '<div class="mkstep mkx-keep"><span class="mkn">2</span><h2>Pick your build</h2></div>'; }
  const tiers = document.querySelector('.btiers');
  const chips = (arr, on, ck) => `<div class="mkc${ck ? ' ck' : ''}">${arr.map(x => `<span class="${on.includes(x) ? 'on' : ''}">${x}</span>`).join('')}</div>`;
  const RAR = ['Common', 'Rare', 'Super', 'Ultra', 'Secret', 'Quarter Century', 'Starlight', 'Other foils'];
  const COND = ['Near Mint', 'Lightly Played', 'Moderately Played', 'Heavily Played', 'Damaged'];
  const rarOn = tier === 'budget' ? RAR : tier === 'tournament' ? ['Ultra', 'Secret', 'Quarter Century', 'Starlight', 'Other foils'] : RAR;
  const condOn = tier === 'budget' ? ['Lightly Played', 'Moderately Played'] : ['Near Mint'];
  const capF = tier === 'tournament'
    ? `<div class="mkf"><label>Highest rarity up to</label>${chips(['$5', '$10', '$20', '$30', 'No cap'], ['$10'])}<small>Each card gets its flashiest modern print at or under this price.</small></div>`
    : tier === 'collector'
      ? `<div class="mkf"><label>Original print up to</label>${chips(['$10', '$25', '$50', '$100', 'No cap'], ['No cap'])}<small>A card whose original print costs more gets its cheapest high-rarity reprint instead.</small></div>` : '';
  const rarF = `<div class="mkf"><label>Rarities <small>${tier === 'budget' ? 'all on: the cheapest copy wins' : ''}</small></label>${chips(RAR, rarOn, 1)}<small>We only pick prints in the rarities you tick. A card with none of them keeps its cheapest print.</small></div>`;
  const condF = `<div class="mkf"><label>Condition <small>you tick these on TCGplayer</small></label>${chips(COND, condOn, 1)}<small>TCGplayer asks for condition when you add to cart. We'll remind you which ones to tick.</small></div>`;
  let html = '';
  if (v === 'A') html = `<section class="bpanel mk3 mkx"><div class="mkhd"><span class="mkn">3</span><h2>Fine-tune<small>Optional</small></h2><button type="button" class="linkish">Hide</button></div>${capF}${rarF}${condF}</section>`;
  if (v === 'B') {
    const sum = tier === 'tournament' ? '<b>Up to $10 a card</b> · Ultra and up · Near Mint' : tier === 'collector' ? '<b>Original prints, no cap</b> · all rarities · Near Mint' : '<b>Cheapest copy</b> · all rarities · Lightly or Moderately Played';
    html = `<section class="bpanel mkx"><div class="mkbar"><span class="mkn">3</span><div style="flex:1;min-width:0"><h2 style="margin:0;font-size:20px">Fine-tune <small style="font:700 11px 'Space Mono',monospace;letter-spacing:.1em;color:var(--muted)">OPTIONAL</small></h2><div class="mksum">${sum}</div></div><button type="button" class="btn small">Change ▾</button></div></section>`;
  }
  if (v === 'C') {
    // cap inside the Tournament tile only; Step 3 keeps rarities and condition
    const t = document.querySelector('[data-tier=tournament]');
    if (t && tier === 'tournament') { const d = document.createElement('div'); d.className = 'mkcap mkx'; d.innerHTML = `<b style="font-size:14px">Highest rarity up to</b>${chips(['$5', '$10', '$20', '$30', 'No cap'], ['$10'])}`; t.appendChild(d); }
    html = `<section class="bpanel mk3 mkx"><div class="mkhd"><span class="mkn">3</span><h2>Fine-tune<small>Optional</small></h2><button type="button" class="linkish">Hide</button></div>${tier === 'collector' ? capF : ''}${rarF}${condF}</section>`;
  }
  tiers.insertAdjacentHTML('afterend', html);
  const tag = document.createElement('div'); tag.className = 'mktag mkx'; tag.textContent = 'MOCK-UP ' + v + ' · ' + tier.toUpperCase();
  document.querySelector('.pagehead').after(tag);
  return 'ok';
};
'loaded';
