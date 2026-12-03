/* The card marketplace, learnretro.com/buy/cards/ (Zack, 2026-12-02: "lets go with A", the card grid; web-design's
   SPEC-buy-page-2026-12-02.md). Handwritten; its data, market.js, is built by build/build_market.mjs with Build & buy's own
   print and price rules. Browse a format's cards most-played first, filter, add singles, then send the cart to TCGplayer's
   Mass Entry with the same two-step Optimize pop-up as Build & buy. Cards from both formats can share one cart. */
(function () {
  var M = window.LR_MARKET, host = document.getElementById('mkt');
  if (!M || !host) return;
  // One cart shared with Build & buy, or this page's own (still Zack's call, 2026-12-02). Flip this one switch:
  // false keeps the marketplace's own cart; true uses the shared key 'lr:cart', which Build & buy has to read and write
  // too before the switch means anything there.
  var SHARED_CART = false;
  var KEY = SHARED_CART ? 'lr:cart' : 'lr:mkt';
  var TIERS = [
    { id: 'budget', name: 'Budget', tag: 'Play it for less', tip: 'Tip: on TCGplayer, tick Lightly Played and Moderately Played to keep the cost down.' },
    { id: 'tournament', name: 'Tournament', tag: 'Bling it out', tip: 'Tip: Near Mint is the usual pick for tournament play.' },
    { id: 'collector', name: 'Collector', tag: 'The original prints', tip: 'Tip: on TCGplayer, tick only 1st Edition under Printing.' }];
  var SHOW = [['st', 'Staples'], ['m', 'Monsters'], ['s', 'Spells'], ['t', 'Traps'], ['x', 'Extra Deck']];
  var PAGE = 30;
  var get = function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  // Tournament price cap (Zack, 2026-12-02): each card's flashiest modern print at or under it; market.js has the price and
  // TCGplayer line for each cap in c.t, in this order
  var CAPS = [5, 10, 15, 20, 25, 30, 0];
  var saved = get();
  var S = { fmt: saved.fmt === 'goat' ? 'goat' : 'edison', show: 'st', q: '', tier: TIERS.some(function (t) { return t.id === saved.tier; }) ? saved.tier : 'tournament',
    items: Array.isArray(saved.items) ? saved.items.filter(function (x) { return x && M[x.f] && x.q > 0; }) : [], limit: PAGE, sent: null,
    cap: CAPS.indexOf(saved.cap) > -1 ? saved.cap : 10 };
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify({ fmt: S.fmt, tier: S.tier, cap: S.cap, items: S.items })); } catch (e) {} };
  var BY = { edison: {}, goat: {} };
  ['edison', 'goat'].forEach(function (f) { M[f].cards.forEach(function (c) { BY[f][c.i] = c; }); });
  var pr = function (c, k) { return k === 1 ? c.t[CAPS.indexOf(S.cap)][0] : c.p[k]; };
  var ln = function (c, k) { return k === 1 ? c.t[CAPS.indexOf(S.cap)][1] : c.l[k]; };
  var ti = function () { return TIERS.findIndex(function (t) { return t.id === S.tier; }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var money = function (n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fmtDate = function (d) { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  var img = function (f, id) { return '/' + f + '/img/' + id + '.webp'; };
  // Same estimate as Build & buy: about 0.65 sellers per different card at $1.02 a package
  // same as buyShip in Build & buy: about $1 a package on small orders, less on bigger ones
  var ship = function (its, v) { var k = its.length; if (!k) return 0; var pk = Math.max(1, Math.round(k * 0.65)), avg = v / pk; return pk * (avg < 5 ? 1.02 : avg < 8 ? 0.6 : 0.34); };
  var lines = function () { return S.items.map(function (x) { return { x: x, c: BY[x.f][x.i] }; }).filter(function (o) { return o.c; }); };
  var inCart = function (f, id) { return S.items.find(function (x) { return x.f === f && x.i === id; }); };
  function totals() {
    var t = 0, n = 0, miss = 0, k = ti(), its = lines();
    its.forEach(function (o) { var p = pr(o.c, k); n += o.x.q; if (p == null) miss += o.x.q; else t += p * o.x.q; });
    return { t: t, n: n, miss: miss, ship: ship(its, t), its: its };
  }
  function url() {
    var k = ti(), m = new Map();
    lines().forEach(function (o) { var l = ln(o.c, k); m.set(l, (m.get(l) || 0) + o.x.q); });
    return 'https://www.tcgplayer.com/massentry?productline=YuGiOh&c=' + Array.from(m).map(function (e) { return encodeURIComponent(e[1] + ' ' + e[0]); }).join('||');
  }
  function shown() {
    var q = S.q.trim().toLowerCase(), list = M[S.fmt].cards;
    return list.filter(function (c) {
      if (q.length >= 2) return c.n.toLowerCase().indexOf(q) > -1;
      return S.show === 'st' ? c.s >= 25 : c.k === S.show;
    });
  }
  function render() {
    var T = TIERS[ti()], k = ti(), tot = totals(), list = shown(), more = list.length > S.limit, fname = S.fmt === 'edison' ? 'Edison' : 'Goat';
    var heading = S.q.trim().length >= 2 ? 'Matching ' + fname + ' cards' : S.show === 'st' ? fname + ' staples' : fname + ' ' + SHOW.find(function (s) { return s[0] === S.show; })[1].toLowerCase();
    var tile = function (c) {
      var p = pr(c, k), on = !!inCart(S.fmt, c.i);
      return '<div class="it"><img loading="lazy" src="' + img(S.fmt, c.i) + '" alt=""><small>IN ' + c.s + '% OF DECKS</small><b>' + esc(c.n) + '</b>'
        + '<div class="pr"><span>' + (p == null ? '–' : money(p)) + '</span><button type="button" class="btn primary add' + (on ? ' in' : '') + '" data-add="' + c.i + '">' + (on ? '&#10003; In cart' : '+ Add') + '</button></div></div>';
    };
    var cl = function (o) {
      var p = pr(o.c, k);
      return '<div class="cl"><img src="' + img(o.x.f, o.c.i) + '" alt=""><span class="cn">' + esc(o.c.n) + '<small>' + (o.x.f === 'edison' ? 'EDISON' : 'GOAT') + '</small></span>'
        + '<span class="qty"><button type="button" data-minus="' + o.x.f + ':' + o.c.i + '" aria-label="One fewer">&minus;</button><b>' + o.x.q + '</b><button type="button" data-plus="' + o.x.f + ':' + o.c.i + '" aria-label="One more">+</button></span>'
        + '<span class="p">' + (p == null ? '–' : money(p * o.x.q)) + '</span></div>';
    };
    host.innerHTML = '<div class="buy"><div class="buymain">'
      + '<section class="bpanel"><div class="bfield"><label>Format</label><div class="chips">'
      + ['edison', 'goat'].map(function (f) { return '<button type="button" class="k2' + (S.fmt === f ? ' on' : '') + '" data-fmt="' + f + '" aria-pressed="' + (S.fmt === f) + '">' + (f === 'edison' ? 'Edison' : 'Goat') + '</button>'; }).join('') + '</div></div>'
      + '<div class="bfield"><label>Show</label><div class="chips">' + SHOW.map(function (s) { var on = S.show === s[0] && S.q.trim().length < 2; return '<button type="button" class="k2' + (on ? ' on' : '') + '" data-show="' + s[0] + '" aria-pressed="' + on + '">' + s[1] + '</button>'; }).join('') + '</div></div>'
      + '<div class="bfield"><label for="mq">Find a card</label><input type="search" id="mq" placeholder="Search a card name" autocomplete="off" value="' + esc(S.q) + '"></div></section>'
      + '<h2 class="bh">Pick your build</h2><div class="btiers">' + TIERS.map(function (t) { return '<button type="button" class="btier' + (t.id === S.tier ? ' on' : '') + '" data-tier="' + t.id + '" aria-pressed="' + (t.id === S.tier) + '"><span class="bn">' + t.name + '</span><span class="bp"><em>' + t.tag + '</em></span></button>'; }).join('') + '</div>'
      + '<div class="bcapsel"><label for="mcap">Tournament: highest rarity up to</label><select id="mcap">' + CAPS.map(function (c) { return '<option value="' + c + '"' + (c === S.cap ? ' selected' : '') + '>' + (c ? '$' + c + ' a card' : 'No cap') + '</option>'; }).join('') + '</select><small>Each card gets its flashiest modern print at or under this price.</small></div>'
      + '<section class="bpanel"><div class="bhead"><h2>' + esc(heading) + ' <span>' + (S.q.trim().length >= 2 ? list.length + ' found' : 'most-played first') + '</span></h2></div>'
      + (list.length ? '<div class="grid5">' + list.slice(0, S.limit).map(tile).join('') + '</div>' + (more ? '<div class="more"><button type="button" class="btn" id="mmore">Show more (' + (list.length - S.limit) + ')</button></div>' : '')
        : '<p class="note" style="margin:0">No ' + fname + ' card by that name that TCGplayer sells.</p>')
      + '</section></div>'
      + '<aside class="bpanel buysum"><h2>Your cart</h2>'
      + (tot.its.length ? tot.its.map(cl).join('') + '<button type="button" class="linkish" id="mclr" style="justify-self:start">Clear cart</button>' : '<p class="note" style="margin:0">Your cart is empty. Tap + Add on any card.</p>')
      + '<div class="bline"><span>Cards</span><b>' + tot.n + '</b></div><div class="bline"><span>Build</span><b>' + T.name + '</b></div>'
      + (tot.n ? '<div class="bline"><span>Card prices</span><b>' + money(tot.t) + '</b></div><div class="bline"><span>Shipping (est.)</span><b>' + money(tot.ship) + '</b></div><div class="btot"><span>Estimated total</span><b>' + money(tot.t + tot.ship) + '</b></div>' : '')
      + '<p class="bcapo"><em>Save on shipping</em>After Add to Cart, tap <b>Optimize my cart</b>. TCGplayer moves your cards to fewer sellers.</p>'
      + '<button type="button" class="btn primary bgo" id="mgo"' + (tot.n ? '' : ' disabled') + '>1. Send to TCGplayer &#8599;</button>'
      + (tot.n ? '<a class="btn bopt" data-out href="https://www.tcgplayer.com/cart/optimizer" target="_blank" rel="noopener">2. Optimize my cart &#8599;</a>' : '')
      + '<p class="note" style="margin:0;font-size:13px">' + T.tip + '</p>'
      + '<p class="note" style="margin:0;font-size:12.5px"><b>Estimate only.</b> TCGplayer prices from ' + fmtDate(M.date) + '. Your cart may differ, even after Optimize.</p></aside></div>'
      + '<div class="buybar"><div><b>' + (tot.n ? money(tot.t + tot.ship) : tot.n + ' cards') + '</b><small>' + (tot.n ? 'est. · ' + tot.n + ' cards · ' + T.name : T.name) + '</small></div><button type="button" class="btn primary" id="mgo2"' + (tot.n ? '' : ' disabled') + '>1. Send to TCGplayer &#8599;</button></div>';
    banner();
  }
  host.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.fmt) { S.fmt = b.dataset.fmt; S.limit = PAGE; save(); render(); return; }
    if (b.dataset.show) { S.show = b.dataset.show; S.q = ''; S.limit = PAGE; render(); return; }
    if (b.dataset.tier) { S.tier = b.dataset.tier; save(); render(); return; }
    if (b.dataset.add) { var id = +b.dataset.add, it = inCart(S.fmt, id); if (it) S.items = S.items.filter(function (x) { return x !== it; }); else S.items.push({ f: S.fmt, i: id, q: 1 }); save(); render(); return; }
    var pm = b.dataset.plus || b.dataset.minus;
    if (pm) { var a = pm.split(':'), x = inCart(a[0], +a[1]); if (x) { x.q = Math.max(0, Math.min(9, x.q + (b.dataset.plus ? 1 : -1))); S.items = S.items.filter(function (y) { return y.q > 0; }); save(); render(); } return; }
    if (b.id === 'mmore') { S.limit += PAGE; render(); return; }
    if (b.id === 'mclr') { S.items = []; save(); render(); return; }
    if (b.id === 'mgo' || b.id === 'mgo2') { if (totals().n) nudge(); }
  });
  var qt;
  host.addEventListener('change', function (e) { if (e.target.id === 'mcap') { S.cap = +e.target.value; save(); render(); } });
  host.addEventListener('input', function (e) {
    if (e.target.id !== 'mq') return;
    S.q = e.target.value; S.limit = PAGE; clearTimeout(qt);
    qt = setTimeout(function () { var pos = e.target.selectionStart; render(); var q = document.getElementById('mq'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (er) {} } }, 150);
  });
  // The two-step pop-up and the return banner, the same as Build & buy (Zack, 2026-12-02, option A)
  function nudge() {
    var t = totals(), tot = money(t.t + t.ship);
    var o = document.createElement('div'); o.className = 'bkov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'bkh');
    o.innerHTML = '<div class="bkbox"><h2 id="bkh">Two steps on TCGplayer</h2><p class="bksub">Your cart opens in a new tab.</p>'
      + '<div class="bkstep"><i>1</i><div><b>Tap Add to Cart</b><span>Tick the conditions you want first. They apply to every card.</span></div></div>'
      + '<div class="bkstep"><i>2</i><div><b>Tap Optimize my cart</b><span>It moves your cards to fewer sellers.</span></div></div>'
      + '<p class="bkwarn"><b>Don\'t skip step 2.</b> Before Optimize, shipping alone can cost more than our whole ' + esc(tot) + ' estimate.</p>'
      + '<p class="bksub bkfine">Our total is an estimate. Your optimized cart can still come out higher or lower.</p>'
      + '<button type="button" class="btn primary" id="bkgo">Got it, open TCGplayer &#8599;</button><button type="button" class="linkish bkno" id="bkno">Cancel</button></div>';
    document.body.appendChild(o);
    var onKey = function (e) { if (e.key === 'Escape') shut(); }, shut = function () { o.remove(); document.removeEventListener('keydown', onKey); };
    document.addEventListener('keydown', onKey); o.onclick = function (e) { if (e.target === o) shut(); };
    document.getElementById('bkno').onclick = shut;
    document.getElementById('bkgo').onclick = function () { window.open(url(), '_blank', 'noopener'); S.sent = tot; shut(); banner(); scrollTo(0, 0); };
    document.getElementById('bkgo').focus();
  }
  function banner() {
    if (!S.sent || document.getElementById('bkban')) return; var h = host.querySelector('.buy'); if (!h) return;
    var b = document.createElement('div'); b.id = 'bkban'; b.className = 'bkban'; b.setAttribute('role', 'status');
    b.innerHTML = '<div><b>Step 2: Optimize your cart</b><span>Back from TCGplayer? Tap Optimize to get close to our ' + esc(S.sent) + ' estimate. Skipping it can double what you pay.</span></div><a data-out href="https://www.tcgplayer.com/cart/optimizer" target="_blank" rel="noopener">Optimize my cart &#8599;</a><button type="button" aria-label="Close">&times;</button>';
    h.before(b); b.querySelector('button').onclick = function () { S.sent = null; b.remove(); };
  }
  render();
})();
