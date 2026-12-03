// Mock-ups of the build tiles before a deck is picked, at the loaded tiles' size. mockEmpty(variant, loadedHeight)
// A: a hand of format staples per tile; B: five card backs; C: card backs with one staple face up in the middle.
window.mockEmpty = function (v, h) {
  const fmt = location.pathname.split('/')[1];
  const IDS = fmt === 'goat'
    ? { budget: [19613556, 79571449, 5318639, 41420027, 44095762], tournament: [71413901, 9596126, 18036057, 73915051, 72989439], collector: [63519819, 40737112, 8131171, 14261867, 53582587] }
    : { budget: [5318639, 19613556, 14087893, 87910978, 41420027], tournament: [65192027, 9748752, 2009101, 70095154, 72714392], collector: [73580471, 44508094, 50321796, 9748752, 65192027] };
  document.querySelectorAll('.mkhand').forEach(e => e.remove());
  if (!document.getElementById('mkecss')) {
    const st = document.createElement('style'); st.id = 'mkecss';
    st.textContent = '.btier .bpe{display:block;font:600 15px/1.35 var(--body,inherit);color:var(--ink);margin-bottom:2px}.mkcap{font:700 10.5px "Space Mono",monospace;letter-spacing:.12em;color:var(--muted);text-transform:uppercase;text-align:center;margin-top:-10px}';
    document.head.appendChild(st);
  }
  document.querySelectorAll('.btier').forEach((b, ti) => {
    const id = b.dataset.tier, ids = IDS[id];
    const src = (k, i) => v === 'A' || (v === 'C' && i === 2) ? 'img/' + k + '.webp' : 'img/back.webp';
    const hand = document.createElement('span'); hand.className = 'bfan bhand mkhand';
    hand.innerHTML = ids.map((k, i) => `<img src="${src(k, i)}" alt="" style="--k:${i};--i:${i - 2};--a:${Math.abs(i - 2)};z-index:${5 - Math.abs(i - 2)}">`).join('');
    b.querySelector('.bn').after(hand);
    if (v === 'A') { const c = document.createElement('div'); c.className = 'mkcap mkhand'; c.textContent = 'Example staples'; hand.after(c); }
    b.style.minHeight = h + 'px';
  });
  return 'ok';
};
'loaded';
