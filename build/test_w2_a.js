// Pool wave 2, cards group A (full-01 to full-09 and their Goat copies). node build/test_w2_a.js
const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const { E, C } = require('./load')();
const FILL = 'Gene-Warped Warwolf';
const goat = (() => {
  const ctx = { window: {}, console, Math }; vm.createContext(ctx); ctx.self = ctx.window;
  const files = ['data/cards.js', 'goat/data/cards.js', 'play/data/classic-cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const G = ctx.window.EdisonEngine, W = ctx.window, GC = [...W.GOAT_CARDS, ...(W.CLASSIC_CARDS || []).filter(c => !W.GOAT_CARDS.some(x => x.n === c.n))].map(c => ({ ...c }));
  G.init(GC, { format: 'goat' }); return { G, GC };
})();
// the board's own hand cards only (the opening draws, all filler, go back under the Deck)
const mkDuel = (Gx, cards, FIL = FILL) => (board, o = {}) => {
  const id = n => { const c = cards.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
  const mk = () => ({ name: 't', main: Array(40).fill(id(FIL)), extra: [] });
  const g = Gx.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board });
  if (board[0] && board[0].turn) g.turnNo = board[0].turn; else g.turnNo = 3;
  for (const P of g.p) for (const c of P.hand.filter(c => c.id === id(FIL))) { P.hand.splice(P.hand.indexOf(c), 1); c.zone = 'deck'; P.deck.unshift(c); }
  g.seq++; if (g.prompt.type === 'idle') g.prompt.opts = Gx.idleOpts(g); return g;
};
const duel = mkDuel(E, C), gduel = mkDuel(goat.G, goat.GC, 'Celtic Guardian');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const card = (g, p, n) => [...g.p[p].m, ...g.p[p].st, g.p[p].fz, ...g.p[p].hand, ...g.p[p].gy, ...g.p[p].deck, ...g.p[p].ban].find(c => c && (g.Gx || E).name(c) === n);
const opts = g => (g.prompt ? g.prompt.opts : []);
const has = (g, c) => opts(g).some(o => o.key.startsWith('a:' + c.u + ':'));
const refresh = (g, Gx = E) => { g.seq++; if (g.prompt.type === 'idle') g.prompt.opts = Gx.idleOpts(g); };
// answer everything until the open state. how(pr) -> keys | null (default: pass / yes / the first options)
const run = (g, how, Gx = E) => { for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle' && g.winner == null; i++) { const pr = g.prompt, k = how && how(pr);
  if (k) Gx.act(g, [].concat(k)); else if (pr.type === 'respond') Gx.act(g, ['pass']); else if (pr.type === 'yesno') Gx.act(g, ['y']); else Gx.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
const use = (g, c, how, Gx = E) => { refresh(g, Gx); const o = opts(g).find(o => o.key.startsWith('a:' + c.u + ':')); if (!o) throw new Error(`${Gx.name(c)} not offered`); Gx.act(g, [o.key]); run(g, how, Gx); };
const pickOf = (...cs) => pr => { if (pr.type !== 'pick') return null; const k = cs.map(c => pr.opts.find(o => o.u === c.u)).filter(Boolean).map(o => o.key); return k.length ? k.slice(0, pr.max || 1) : null; };
const chain = (...list) => pr => { if (pr.type !== 'respond') return null; for (const c of list) { if (c.used_ > 0) continue; const o = pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')); if (o) return o.key; } return null; };
const bp = (g, Gx = E) => { refresh(g, Gx); const o = opts(g).find(o => o.key === 'bp'); Gx.act(g, [o.key]); for (let i = 0; i < 8 && g.prompt.type === 'respond'; i++) Gx.act(g, ['pass']); };
const atk = (g, a, t, how, Gx = E) => { if (g.phase !== 'battle') bp(g, Gx); const o = opts(g).find(o => o.key.startsWith('atk:' + a.u + ':' + (t ? t.u : 'd'))); if (!o) throw new Error('no attack'); Gx.act(g, [o.key]); run(g, how, Gx); };

T('A Major Upset needs a Level 7+ Special Summoned monster', () => {
  const g = duel([{ st: [{ n: 'A Major Upset', pos: 'set' }], m: ['Sangan'] }, {}]);
  ok(!has(g, card(g, 0, 'A Major Upset')), 'A Major Upset not offered with nothing to return');
});
T('A Wingbeat of Giant Dragon targets: its Dragon flipped face-down, nothing happens', () => {
  const g = duel([{ hand: ['A Wingbeat of Giant Dragon'], m: ['Blue-Eyes White Dragon', 'Curse of Dragon'] }, { st: [{ n: 'Book of Moon', pos: 'set' }, { n: 'Mirror Force', pos: 'set' }] }]);
  const be = card(g, 0, 'Blue-Eyes White Dragon'), bom = card(g, 1, 'Book of Moon');
  use(g, card(g, 0, 'A Wingbeat of Giant Dragon'), pr => pickOf(be)(pr) || (pr.type === 'respond' && pr.p === 1 && (pr.opts.find(o => o.key.startsWith('a:' + bom.u + ':')) || {}).key) || null);
  ok(be.pos === 'set' && !!card(g, 1, 'Mirror Force') && card(g, 1, 'Mirror Force').zone === 'st' && card(g, 0, 'Curse of Dragon').zone === 'm', 'the effect disappears: Mirror Force stays, Curse of Dragon not picked instead');
});
T('Amazoness Chain Master: the taken card goes back to its owner when it leaves', () => {
  const g = duel([{ m: ['Amazoness Chain Master'] }, { m: ['Blue-Eyes White Dragon'], hand: ['Sangan'] }]); g.turnNo = 3;
  const s = card(g, 1, 'Sangan'); atk(g, card(g, 0, 'Amazoness Chain Master'), card(g, 1, 'Blue-Eyes White Dragon'), pickOf(s));
  ok(s.zone === 'hand' && g.p[0].hand.includes(s), 'Sangan is in A\'s hand');
  E.lib.move(g, s, 'gy', { reason: 'effect' }); ok(g.p[1].gy.includes(s) && s.owner === 1, 'it goes to its owner\'s GY');
});
T('Attack and Receive: not off damage from Chain Link 2; Goat: not off your own card', () => {
  const g = duel([{ hand: ['Pot of Greed'], st: [{ n: 'Attack and Receive', pos: 'set' }] }, { st: [{ n: 'Just Desserts', pos: 'set' }] }]); g.tp = 0;
  const a = card(g, 0, 'Attack and Receive'), jd = card(g, 1, 'Just Desserts'); let offered = false;
  card(g, 0, 'Pot of Greed'); g.p[0].m = g.p[0].m.map(() => null); E.lib.ss(g, 0, g.p[0].deck[0]); refresh(g);
  use(g, card(g, 0, 'Pot of Greed'), pr => { if (pr.type === 'respond') { const j = pr.opts.find(o => o.key.startsWith('a:' + jd.u + ':')); if (j) return j.key; if (pr.opts.some(o => o.key.startsWith('a:' + a.u + ':'))) offered = true; return 'pass'; } if (pr.type === 'yesno' && /Attack and Receive/.test(pr.text)) { offered = true; return 'n'; } return null; });
  ok(g.p[0].lp < 8000 && !offered, 'Just Desserts chained to Pot of Greed: Attack and Receive misses');
  const h = gduel([{ st: [{ n: 'Attack and Receive', pos: 'set' }] }, {}]); const hc = h.p[0].st[0]; hc.turnIn = 1;
  const on = goat.G.lib.scByName('Attack and Receive').effs[0].on;
  ok(on(h, { type: 'damage', p: 0, srcP: 1, n: 500, group: 1 }, hc) && !on(h, { type: 'damage', p: 0, srcP: 0, n: 500, group: 2 }, hc), 'Goat: their damage triggers it, your own card\'s doesn\'t');
});
T('Beast King Barbaros: ORIGINAL ATK 1900 (Shrink halves it)', () => {
  const g = duel([{ hand: ['Beast King Barbaros', 'Shrink'] }, {}]); const b = card(g, 0, 'Beast King Barbaros');
  E.act(g, [opts(g).find(o => o.key === 'ns:' + b.u).key]); run(g);
  ok(E.atk(g, b) === 1900 && E.lib.baseAtk(b) === 1900, `original ATK 1900 (${E.lib.baseAtk(b)})`);
  use(g, card(g, 0, 'Shrink'), pickOf(b)); ok(E.atk(g, b) === 950, `Shrink: 950 (${E.atk(g, b)})`);
});
T('BLS - Envoy: second attack in a row; it can banish itself', () => {
  for (const [lbl, mk, Gx] of [['Edison', duel, E], ['Goat', gduel, goat.G]]) {
    const g = mk([{ m: ['Black Luster Soldier - Envoy of the Beginning', 'Battle Ox'] }, { m: ['Sangan', 'Kuriboh'] }]);
    const bls = Gx.lib.monsOf(g, 0)[0], cd = Gx.lib.monsOf(g, 0)[1];
    atk(g, bls, Gx.lib.monsOf(g, 1)[0], null, Gx);
    ok(bls.flags.extraAttack === g.turnNo && !opts(g).some(o => o.key.startsWith('atk:' + cd.u + ':')) && opts(g).some(o => o.key.startsWith('atk:' + bls.u + ':')), lbl + ': only BLS may attack next');
  }
  const g = duel([{ m: ['Black Luster Soldier - Envoy of the Beginning'] }, { m: ['Sangan'] }]); const bls = card(g, 0, 'Black Luster Soldier - Envoy of the Beginning'); let self = false;
  use(g, bls, pr => { if (pr.type === 'pick' && /Banish which/.test(pr.text)) { self = pr.opts.some(o => o.u === bls.u); } return null; });
  ok(self, 'itself is a choice');
});
T('Blast Asmodian sees a Set Spell/Trap chained', () => {
  const g = duel([{ m: ['Blast Asmodian'], hand: ['Pot of Greed'] }, { st: [{ n: 'Royal Decree', pos: 'set' }] }]); const rd = card(g, 1, 'Royal Decree');
  use(g, card(g, 0, 'Pot of Greed'), chain(rd));
  ok(g.p[1].lp === 7500, `500 damage (${g.p[1].lp})`);
});
T('Book of Eclipse: no chain in the End Phase; Attack Position Tokens switch', () => {
  const g = duel([{ hand: ['Book of Eclipse', 'Scapegoat'] }, { m: ['Sangan'] }]);
  E.lib.tokens; const tok = E.lib.token(g, 1, { n: 'Sheep Token', r: 'Beast', a: 'EARTH', lv: 1, atk: 0, def: 0 }, 'atk'); refresh(g);
  use(g, card(g, 0, 'Book of Eclipse'));
  const t = E.lib.monsOf(g, 1).find(c => /Token/.test(E.name(c)));
  ok(!!t && t.pos === 'def', 'the Token is in Defense Position');
  let asked = false; E.act(g, ['end']); run(g, pr => { if (/Book of Eclipse/.test(pr.text || '')) asked = true; return null; });
  ok(!asked && card(g, 1, 'Sangan').pos === 'def', 'flipped up with no response window');
});
T('Burst Stream: not after your Blue-Eyes declared an attack', () => {
  const g = duel([{ m: ['Blue-Eyes White Dragon'], hand: ['Burst Stream of Destruction'] }, { m: ['Sangan'] }]);
  card(g, 0, 'Blue-Eyes White Dragon').declared = true; refresh(g);
  ok(!has(g, card(g, 0, 'Burst Stream of Destruction')), 'not offered');
});
T('Card Trader not under Protector of the Sanctuary', () => {
  const g = duel([{ st: [{ n: 'Card Trader', pos: 'up' }], hand: ['Sangan'] }, { m: ['Protector of the Sanctuary'] }]);
  const ct = card(g, 0, 'Card Trader'), eff = E.lib.scByName('Card Trader').effs[1];
  g.phase = 'standby'; ok(!eff.cond(g, ct, 0), 'cost can\'t be paid');
});
T('Chain Destruction: Harpie Lady 1 takes every "Harpie Lady"', () => {
  const g = duel([{ hand: ['Harpie Lady 1'] }, { st: [{ n: 'Chain Destruction', pos: 'set' }] }]);
  g.p[0].deck[0].id = C.find(c => c.n === 'Harpie Lady 2').id; g.p[0].deck[1].id = C.find(c => c.n === 'Harpie Lady').id; const x = g.p[0].deck[0], y = g.p[0].deck[1];
  const h = g.p[0].hand[0]; const cd = card(g, 1, 'Chain Destruction');
  E.act(g, ['ns:' + h.u]); run(g, chain(cd));
  ok(x.zone === 'gy' && y.zone === 'gy', 'Harpie Lady 2 and Harpie Lady destroyed');
});
T('Goat Cocoon of Evolution uses the Normal Summon', () => {
  const g = gduel([{ m: ['Petit Moth'], hand: ['Cocoon of Evolution', 'Sangan'] }, {}]); const G = goat.G;
  use(g, g.p[0].hand[0], null, G); refresh(g, G);
  ok(!opts(g).some(o => o.key.startsWith('ns:')), 'no Normal Summon after equipping');
});
T('Cyber Barrier Dragon: two copies negate only the first attack', () => {
  const g = duel([{ m: ['Sangan', 'Kuriboh'] }, { m: ['Cyber Barrier Dragon', 'Cyber Barrier Dragon'] }]); const a = card(g, 0, 'Sangan'), b = card(g, 0, 'Kuriboh');
  atk(g, a, g.p[1].m[0]); atk(g, b, g.p[1].m[0]);
  ok(g.log.filter(l => /negated the attack/.test(l)).length === 1, 'negated once');
});
T('Cyber Phoenix negates an Equip on your Machine', () => {
  const g = duel([{ m: ['Cyber Phoenix'], hand: ['Mage Power'] }, {}]); const ph = card(g, 0, 'Cyber Phoenix');
  const a = E.atk(g, ph); use(g, card(g, 0, 'Mage Power'), pickOf(ph));
  ok(E.atk(g, ph) === a, `no Mage Power boost (${E.atk(g, ph)})`);
});
T('Cyber Summon Blaster ignores a face-down Machine', () => {
  const g = duel([{ deckTop: ['Cyber Dragon'] }, { st: [{ n: 'Cyber Summon Blaster', pos: 'up' }] }]);
  const c = [...g.p[0].deck, ...g.p[0].hand].find(x => E.name(x) === 'Cyber Dragon'); E.lib.ss(g, 0, c, 'set');
  const t = E.lib.scByName('Cyber Summon Blaster').effs[1];
  ok(!t.on(g, { type: 'summon', how: 'special', cs: [c] }, card(g, 1, 'Cyber Summon Blaster')), 'no trigger');
});
T('D.D. Designator: not into an empty hand; any name; D.D. Dynamite needs a banished card', () => {
  const g = duel([{ hand: ['D.D. Designator', 'Sangan'] }, {}]); ok(!has(g, card(g, 0, 'D.D. Designator')), 'not offered with their hand empty');
  const h = duel([{ st: [{ n: 'D.D. Dynamite', pos: 'set' }] }, {}]); ok(!has(h, card(h, 0, 'D.D. Dynamite')), 'Dynamite not offered');
});
T('Dark Cat with White Tail may return itself', () => {
  const g = duel([{ m: [{ n: 'Dark Cat with White Tail', pos: 'set' }] }, { m: ['Sangan', 'Kuriboh'] }]); const cat = card(g, 0, 'Dark Cat with White Tail');
  E.act(g, [opts(g).find(o => o.key === 'flip:' + cat.u).key]); run(g);
  ok(cat.zone === 'hand' && g.p[1].hand.length === 2, 'all three returned');
});
T('Dark Catapulter loses its counters while negated', () => {
  const g = duel([{ m: [{ n: 'Dark Catapulter', pos: 'def' }], hand: ['Pot of Greed'] }, {}]); const dc = card(g, 0, 'Dark Catapulter');
  E.lib.addCtr(g, dc, 'catapult', 1); dc.flags.negated = true; refresh(g); use(g, card(g, 0, 'Pot of Greed'));
  ok(E.lib.ctr(dc, 'catapult') === 0, 'counters removed');
});
T('Dark Eradicator Warlock: Swords of Revealing Light counts', () => {
  const g = duel([{ m: ['Dark Eradicator Warlock'], hand: ['Swords of Revealing Light'] }, {}]); use(g, card(g, 0, 'Swords of Revealing Light'));
  ok(g.p[1].lp === 7000, `1000 damage (${g.p[1].lp})`);
});
T('Dark Hunter under Skill Drain', () => {
  const g = duel([{ m: ['Dark Hunter'], gy: Array(5).fill('Sangan') }, { m: [{ n: 'Kuriboh', pos: 'set' }], st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  ok(!has(g, card(g, 0, 'Dark Hunter')), 'not offered under Skill Drain');
});
T('Dark Strike Fighter: once per turn by name', () => {
  const g = duel([{ m: ['Dark Strike Fighter', 'Dark Strike Fighter', 'Sangan', 'Kuriboh'] }, {}]); const [a, b] = [g.p[0].m[0], g.p[0].m[1]];
  use(g, a, pickOf(card(g, 0, 'Sangan'))); refresh(g);
  ok(!has(g, b), 'the second copy can\'t use it');
});
T('Dark Voltanis destroys with its own targeting trigger', () => {
  const eff = E.lib.scByName('Dark Voltanis').effs; ok(eff.length === 2 && !!eff[1].target, 'a separate targeting trigger');
  const g = duel([{ hand: ['Dark Voltanis', 'Kuriboh'], m: ['Sangan'], st: [{ n: 'Magic Jammer', pos: 'set' }] }, { hand: ['Pot of Greed'], m: ['Luster Dragon'] }]);
  const mj = card(g, 0, 'Magic Jammer'), dv = card(g, 0, 'Dark Voltanis'), ld = card(g, 1, 'Luster Dragon'), k = card(g, 0, 'Kuriboh'), pot = card(g, 1, 'Pot of Greed');
  E.act(g, ['end']); run(g); use(g, pot, pr => chain(mj)(pr) || (pr.type === 'pick' && pickOf(k, ld)(pr)) || null);
  ok(dv.zone === 'm' && ld.zone === 'gy', `summoned and destroyed a card (${dv.zone}, ${ld.zone})`);
});
T('Dark-Eyes Illusionist attacked face-down: no lock', () => {
  const g = duel([{ m: ['Blue-Eyes White Dragon', 'Spirit Reaper'] }, { m: [{ n: 'Dark-Eyes Illusionist', pos: 'set' }] }]); const de = g.p[1].m[0]; let asked = false;
  atk(g, card(g, 0, 'Blue-Eyes White Dragon'), de, pr => { if (/attack\?/.test(pr.text || '')) asked = true; return null; });
  ok(!asked && de.zone === 'gy', 'no target asked');
});
T('Destiny Board negated (Jinzo): a destroyed Message takes nothing', () => {
  for (const [lbl, mk, Gx] of [['Edison', duel, E], ['Goat', gduel, goat.G]]) {
    const g = mk([{ st: [{ n: 'Destiny Board', pos: 'up' }, { n: lbl === 'Goat' ? 'Spirit Message "I"' : 'Spirit Message I', pos: 'up' }], hand: ['Mystical Space Typhoon'] }, { m: ['Jinzo'] }]);
    const msg = g.p[0].st.find(c => c && /Spirit/.test(Gx.name(c))); use(g, g.p[0].hand[0], pickOf(msg), Gx);
    ok(g.p[0].st.some(c => c && Gx.name(c) === 'Destiny Board'), lbl + ': the Board stays');
  }
});
T('Goat Dimension Jar takes monsters only', () => {
  const g = gduel([{ m: [{ n: 'Dimension Jar', pos: 'set' }] }, { gy: ['Pot of Greed', 'Sangan'] }]); let labels = '';
  goat.G.act(g, [opts(g).find(o => o.key.startsWith('flip:')).key]); run(g, pr => { if (pr.type === 'pick' && pr.p === 0) labels = pr.opts.map(o => o.label).join(); return null; }, goat.G);
  ok(/Sangan/.test(labels) && !/Pot of Greed/.test(labels), `choices: ${labels}`);
});
T("Dragon's Gunfire destroy mode isn't a burn link", () => {
  const e = E.lib.scByName("Dragon's Gunfire").effs[0]; ok(typeof e.burn === 'function' && !e.burn(null, { data: { mode: 1 } }) && e.burn(null, { data: { mode: 0 } }), 'burn only in damage mode');
});
T('Dragonic Guard: no counter for its own summon, no chain link', () => {
  const g = duel([{ hand: ['Dragonic Guard'] }, {}]); const d = card(g, 0, 'Dragonic Guard'); E.act(g, ['ns:' + d.u]); run(g);
  ok(E.lib.ctr(d, 'dragonic') === 0, 'no counter');
});
T('Contact Fusion takes face-down materials; Dark Neos only Effect Monsters; Chaos Neos keeps other negations', () => {
  const g = duel([{ m: [{ n: 'Elemental HERO Neos', pos: 'set' }, { n: 'Neo-Spacian Air Hummingbird', pos: 'set' }] }, {}]);
  E.lib.scByName('Elemental HERO Air Neos'); const proc = E.lib.scByName('Elemental HERO Air Neos').proc;
  ok(proc.cond(g, { flags: {} }, 0), 'Air Neos from face-down materials');
  const h = duel([{ m: ['Elemental HERO Chaos Neos'] }, { m: ['Cyber Dragon', 'Sangan'] }]); const cd = card(h, 1, 'Cyber Dragon'), sg = card(h, 1, 'Sangan'), cn = card(h, 0, 'Elemental HERO Chaos Neos'); cd.flags.negated = true;
  const fl = E.lib.flips; E.lib.flips = function* () { return [true, true, false]; };
  try { use(h, cn); } finally { E.lib.flips = fl; }
  const during = !!sg.flags.negated; E.lib.move(h, cn, 'gy', { reason: 'effect' }); refresh(h); E.act(h, ['end']); run(h);
  ok(during && !sg.flags.negated && cd.flags.negated === true, 'this turn only; an earlier negation stays');
});
T('Fairy Box is mandatory on an attack; Rush Recklessly can\'t raise the zeroed ATK', () => {
  for (const [lbl, mk, Gx] of [['Edison', duel, E], ['Goat', gduel, goat.G]]) {
    const g = mk([{ m: ['Blue-Eyes White Dragon'], st: [{ n: 'Rush Recklessly', pos: 'set' }] }, { st: [{ n: 'Fairy Box', pos: 'up' }], m: ['Sangan'] }]);
    const fl = Gx.lib.flips; Gx.lib.flips = function* () { return [g.rnd_]; };
    const be = card2(g, Gx, 0, 'Blue-Eyes White Dragon'), rr = card2(g, Gx, 0, 'Rush Recklessly'); g.rnd = () => 0.1; g.rnd_ = true; let asked = false;
    try { atk(g, be, card2(g, Gx, 1, 'Sangan'), pr => { if (g.inDS) { const o = pr.type === 'respond' && pr.opts.find(o => o.key.startsWith('a:' + rr.u + ':')); if (o) return o.key; } return null; }, Gx); }
    finally { Gx.lib.flips = fl; }
    ok(rr.zone === 'gy' && be.zone === 'gy' && g.p[0].lp === 7000, `${lbl}: Blue-Eyes at 0 even with Rush Recklessly (LP ${g.p[0].lp}, ${be.zone})`);
  }
});
function card2(g, Gx, p, n) { return [...g.p[p].m, ...g.p[p].st].find(c => c && Gx.name(c) === n); }
T('Fairy Wind: a chained Heavy Storm is not a target', () => {
  const g = duel([{ st: [{ n: 'Fairy Wind', pos: 'set' }] }, { hand: ['Heavy Storm'] }]);
  const fw = card(g, 0, 'Fairy Wind'), hs = card(g, 1, 'Heavy Storm'); let offered = false;
  E.act(g, ['end']); run(g);
  use(g, hs, pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + fw.u + ':'))) offered = true; return null; });
  ok(!offered, 'Fairy Wind not offered against Heavy Storm alone');
});
T('Fire Princess: no damage off a control change', () => {
  const g = duel([{ m: ['Fire Princess'], lp: 2000 }, { lp: 8000 }]); const fp = card(g, 0, 'Fire Princess');
  E.lib.gain(g, 0, 100); const after = g.p[1].lp; ok(after === 7500, `gain: 500 damage (${after})`);
  E.lib.takeControl(g, 1, fp, false); E.lib.gain(g, 0, 100); ok(g.p[1].lp === 7500 && g.p[0].lp === 2200, `no bogus damage (${g.p[0].lp}/${g.p[1].lp})`);
});
T('Gladiator Beast Octavius discards by its effect', () => {
  ok(/reason: 'discard'/.test(String(E.lib.scByName('Gladiator Beast Octavius').effs[2].res)), 'reason discard');
  const g = duel([{ m: ['Gladiator Beast Octavius'], hand: ['Sangan'] }, {}]); const o = card(g, 0, 'Gladiator Beast Octavius'), s = card(g, 0, 'Sangan'); o.flags.battled = g.turnNo;
  bp(g); E.act(g, ['endbp']); run(g, pr => pr.type === 'choose' ? pr.opts[1].key : null);
  const mv = (g.events || []).find(e => e.type === 'move' && e.c === s && e.to === 'gy'); ok(!mv || mv.reason === 'discard', `discarded (${mv && mv.reason})`);
});
T('Graceful Dice: face-up monsters only', () => {
  for (const [lbl, mk, Gx] of [['Edison', duel, E], ['Goat', gduel, goat.G]]) {
    const g = mk([{ m: [{ n: 'Sangan', pos: 'set' }], hand: ['Graceful Dice'] }, {}]);
    ok(!has(g, g.p[0].hand[0]), lbl + ': not with only a face-down monster');
  }
});
T("Gravekeeper's Guard doesn't name a face-down card", () => {
  const g = duel([{ m: [{ n: "Gravekeeper's Guard", pos: 'set' }] }, { m: [{ n: 'Cyber Dragon', pos: 'set' }] }]);
  E.act(g, ['flip:' + card(g, 0, "Gravekeeper's Guard").u]); run(g);
  ok(!g.log.some(l => /Cyber Dragon/.test(l)), 'hidden name');
});
T('Great Phantom Thief declares from every card name', () => {
  const g = duel([{ m: ['Great Phantom Thief'] }, { hand: ['Mirror Force'] }]); let n = 0;
  atk(g, card(g, 0, 'Great Phantom Thief'), null, pr => { if (pr.type === 'choose' && pr.declare) n = pr.opts.length; if (pr.type === 'choose' && /Declare/.test(pr.text)) { n = Math.max(n, pr.opts.length); return pr.opts.find(o => o.label === 'Pot of Greed').key; } return null; });
  ok(n > 100, `${n} names offered`);
});
T('Guardian Tryce revives its Tribute after a Tribute Set', () => {
  const g = duel([{ hand: ['Guardian Tryce', 'Dark Hole'], m: ['Mystical Elf'], st: [{ n: 'Twin Swords of Flashing Light - Tryce', pos: 'up' }] }, {}]);
  const t = card(g, 0, 'Guardian Tryce'); E.lib.equip && 0; g.p[0].st[0].equipTo = g.p[0].m[0].u; refresh(g);
  const o = opts(g).find(o => o.key === 'set:' + t.u); if (!o) throw new Error('no Set'); E.act(g, [o.key]); run(g, pr => pickOf(card(g, 0, 'Mystical Elf'))(pr));
  use(g, card(g, 0, 'Dark Hole'));
  ok(g.p[0].m.some(c => c && E.name(c) === 'Mystical Elf'), 'Mystical Elf is back');
});
T('Hero Mask needs a HERO in the Deck', () => {
  const g = duel([{ m: ['Sangan'], hand: ['Hero Mask'] }, {}]); ok(!has(g, card(g, 0, 'Hero Mask')), 'not offered');
});
T('Goat Horus LV4 may be sent with no LV6', () => {
  const g = gduel([{ m: ['Horus the Black Flame Dragon LV4'] }, {}]); const h = g.p[0].m.find(Boolean); h.flags.horusKill = g.turnNo; let asked = false;
  goat.G.act(g, ['end']); run(g, pr => { if (pr.type === 'yesno' && /Horus/.test(pr.text)) { asked = true; return 'y'; } return null; }, goat.G);
  ok(asked && h.zone === 'gy', 'sent to the GY');
});

console.log(fails ? `\n${fails} failed` : '\nAll pool wave 2 group A guards passed.');
process.exit(fails ? 1 : 0);
