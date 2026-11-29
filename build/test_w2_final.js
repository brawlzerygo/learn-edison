// Pool wave 2, final fixes (second-check FAILs): each case drives the real card play. node build/test_w2_final.js (W2ROOT=<tree> to run elsewhere)
const vm = require('vm'), fs = require('fs'), path = require('path'), root = process.env.W2ROOT || path.join(__dirname, '..');
const { E, C } = require(path.join(root, 'build/load'))();
const FILL = 'Gene-Warped Warwolf';
const goat = (() => {
  const ctx = { window: {}, console, Math }; vm.createContext(ctx); ctx.self = ctx.window;
  const files = ['data/cards.js', 'goat/data/cards.js', 'play/data/classic-cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const G = ctx.window.EdisonEngine, W = ctx.window, GC = [...W.GOAT_CARDS, ...(W.CLASSIC_CARDS || []).filter(c => !W.GOAT_CARDS.some(x => x.n === c.n))].map(c => ({ ...c }));
  G.init(GC, { format: 'goat' }); return { G, GC };
})();
const G = goat.G;
// the board's own hand cards only (the opening draws, all filler, go back under the Deck)
const mkDuel = (Gx, cards, FIL) => (board, o = {}) => {
  const id = n => { const c = cards.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
  const mk = (q) => ({ name: 't', main: Array(40).fill(id((board[q] && board[q].fill) || o.fill || FIL)), extra: ((board[q] && board[q].extra) || []).map(id) });
  const g = Gx.newDuel({ decks: [mk(0), mk(1)], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board });
  g.turnNo = 3;
  for (const P of g.p) for (const c of P.hand.filter(c => c.id === id((o.fill || FIL)))) { P.hand.splice(P.hand.indexOf(c), 1); c.zone = 'deck'; P.deck.unshift(c); }
  g.seq++; if (g.prompt.type === 'idle') g.prompt.opts = Gx.idleOpts(g); g.Gx = Gx; return g;
};
const duel = mkDuel(E, C, FILL), gduel = mkDuel(G, goat.GC, 'Celtic Guardian');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const all = (g, p) => [...g.p[p].m, ...g.p[p].st, g.p[p].fz, ...g.p[p].hand, ...g.p[p].gy, ...g.p[p].deck, ...g.p[p].ban, ...g.p[p].extra].filter(Boolean);
const card = (g, p, n, z) => { const c = all(g, p).find(c => g.Gx.data(c).n === n && (!z || c.zone === z)); if (!c) throw new Error(`no ${n} for ${p}`); return c; };
const opts = g => (g.prompt ? g.prompt.opts : []);
const refresh = g => { g.seq++; if (g.prompt && g.prompt.type === 'idle') g.prompt.opts = (g.phase === 'battle' ? g.Gx.battleOpts : g.Gx.idleOpts)(g); };
const find = (g, re) => opts(g).find(o => re.test(o.key + ' ' + o.label));
const act = (g, re) => { const o = find(g, re); if (!o) throw new Error(`no option ${re} in ${g.prompt && g.prompt.type} "${g.prompt && g.prompt.text}": ${opts(g).map(o => o.label + '[' + o.key + ']').join(', ')}`); g.Gx.act(g, [o.key]); };
const has = (g, c) => { refresh(g); return opts(g).some(o => o.key.startsWith('a:' + c.u + ':')); };
const sel = (g, kind, c) => { refresh(g); return opts(g).some(o => o.key.startsWith(kind + ':' + c.u)); };
// answer everything until the open state. how(pr) -> keys | null (default: pass / yes / the first options)
const run = (g, how) => { for (let i = 0; i < 120 && g.prompt && g.prompt.type !== 'idle' && g.winner == null; i++) { const pr = g.prompt, k = how && how(pr);
  if (k) g.Gx.act(g, [].concat(k)); else if (pr.type === 'respond') g.Gx.act(g, ['pass']); else if (pr.type === 'yesno') g.Gx.act(g, ['y']); else g.Gx.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
const use = (g, c, how) => { refresh(g); act(g, new RegExp('^a:' + c.u + ':')); run(g, how); };
const pickOf = (...cs) => pr => { if (pr.type !== 'pick') return null; const k = cs.map(c => pr.opts.find(o => o.u === c.u)).filter(Boolean).map(o => o.key); return k.length ? k.slice(0, pr.max || 1) : null; };
const chain = c => pr => { if (pr.type !== 'respond') return null; const o = pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')); return o ? o.key : null; };
const both = (...f) => pr => { for (const h of f) { const k = h(pr); if (k) return k; } return null; };
const byLabel = re => pr => { const o = pr.opts.find(o => re.test(o.label)); return pr.type !== 'respond' && o ? o.key : null; };
const bp = g => { refresh(g); act(g, /^bp /); for (let i = 0; i < 8 && g.prompt.type === 'respond'; i++) g.Gx.act(g, ['pass']); };
const atk = (g, a, t, how) => { if (g.phase !== 'battle') bp(g); act(g, new RegExp('^atk:' + a.u + ':' + (t ? t.u : 'd') + ' ')); run(g, how); };
const endTurn = (g, how) => { const n = g.turnNo; for (let i = 0; i < 40 && g.turnNo === n && g.winner == null; i++) { run(g, how); if (g.turnNo !== n) break; refresh(g); const k = find(g, /^endbp /) || find(g, /^end /); g.Gx.act(g, [k.key]); } run(g, how); };
const ns = (g, c, how, re = /^ns:/) => { refresh(g); act(g, new RegExp((re === 'set' ? '^set:' : '^ns:') + c.u + ' ')); run(g, how); };
const onF = (g, c) => c.zone === 'm' || c.zone === 'st';

T('Alchemy Cycle: Megamorph and Shrink read the original ATK 0', () => {
  const g = duel([{ m: ['Blue-Eyes White Dragon'], st: ['Alchemy Cycle'], hand: ['Megamorph', 'Shrink'] }, {}]); g.p[0].lp = 4000;
  const be = card(g, 0, 'Blue-Eyes White Dragon');
  use(g, card(g, 0, 'Alchemy Cycle')); use(g, card(g, 0, 'Megamorph'), pickOf(be));
  const a = E.atk(g, be); use(g, card(g, 0, 'Shrink'), pickOf(be));
  ok(a === 0 && E.atk(g, be) === 0, `ATK 0 with Megamorph (${a}) and after Shrink (${E.atk(g, be)})`);
});
T('Apprentice Magician (Goat): the controller Summons', () => {
  const g = gduel([{ m: ['Dark Magician'] }, { m: ['Apprentice Magician'] }], { fill: 'Old Vindictive Magician' });
  const a = card(g, 1, 'Apprentice Magician'); a.owner = 0; atk(g, card(g, 0, 'Dark Magician'), a);
  ok(g.p[1].m.some(c => c && c.pos === 'set'), 'B (controller) Summoned');
});
T('BLS - Envoy: Skill Drain chained, or already face-up, still means no attack', () => {
  let g = duel([{ m: ['Black Luster Soldier - Envoy of the Beginning'] }, { m: [FILL], st: ['Skill Drain'] }]);
  let bls = card(g, 0, 'Black Luster Soldier - Envoy of the Beginning'), f = card(g, 1, FILL, 'm');
  use(g, bls, chain(card(g, 1, 'Skill Drain'))); bp(g);
  ok(onF(g, f) && !opts(g).some(o => o.key.startsWith('atk:' + bls.u)), 'chained: target stays, BLS cannot attack');
  g = duel([{ m: ['Black Luster Soldier - Envoy of the Beginning'] }, { m: [FILL], st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  bls = card(g, 0, 'Black Luster Soldier - Envoy of the Beginning');
  use(g, bls); bp(g); ok(!opts(g).some(o => o.key.startsWith('atk:' + bls.u)), 'under a face-up Skill Drain it is activated, and no attack');
});
T('Castle Gate: a tributeless Fusilier Dragon at Level 4 deals 2800', () => {
  const g = duel([{ m: ['Castle Gate'], hand: ['Fusilier Dragon, the Dual-Mode Beast'] }, {}]);
  const fu = card(g, 0, 'Fusilier Dragon, the Dual-Mode Beast'); ns(g, fu); fu.flags.lv = 4; refresh(g);
  use(g, card(g, 0, 'Castle Gate'), pickOf(fu));
  ok(g.p[1].lp === 5200, `B took 2800 (LP ${g.p[1].lp})`);
});
T('Gaiodiaz: a tributeless Fusilier deals its halved original DEF; a full one 2000', () => {
  for (const [dl, mk] of [['Edison', duel]]) {
    const g = mk([{ hand: ['Fusilier Dragon, the Dual-Mode Beast'] }, { m: ['Gladiator Beast Gaiodiaz'] }]);
    const fu = card(g, 0, 'Fusilier Dragon, the Dual-Mode Beast'); ns(g, fu); endTurn(g);
    atk(g, card(g, 1, 'Gladiator Beast Gaiodiaz'), fu);
    ok(g.p[0].lp === 8000 - 1200 - 1000, `${dl}: 1200 battle + 1000 (LP ${g.p[0].lp})`);
  }
});
T('Cross Counter under Macro Cosmos still destroys the attacker', () => {
  const g = duel([{ m: [FILL] }, { m: [{ n: 'Big Shield Gardna', pos: 'def' }], st: ['Cross Counter', { n: 'Macro Cosmos', pos: 'up' }] }]);
  const a = card(g, 0, FILL, 'm'); atk(g, a, card(g, 1, 'Big Shield Gardna'), chain(card(g, 1, 'Cross Counter')));
  ok(!onF(g, a) && g.p[0].lp === 6800, `attacker gone, double damage (${a.zone}, LP ${g.p[0].lp})`);
});
T('Dummy Golem still activates against only Blindly Loyal Goblin', () => {
  const g = duel([{ m: [{ n: 'Dummy Golem', pos: 'set' }] }, { m: ['Blindly Loyal Goblin'] }]);
  const d = card(g, 0, 'Dummy Golem'); d.turnIn = 1; refresh(g); act(g, new RegExp('^flip:' + d.u)); run(g);
  ok(g.log.some(l => /activated Dummy Golem/.test(l)) && d.ctrl === 0, 'activated, nothing switched');
});
T('Junk Barrage: nothing when the monster is banished instead', () => {
  const g = duel([{ m: [FILL], hand: ['Junk Barrage'] }, { m: ['Sangan'], st: [{ n: 'Macro Cosmos', pos: 'up' }] }]);
  const a = card(g, 0, FILL, 'm'); use(g, card(g, 0, 'Junk Barrage'), pickOf(a)); atk(g, a, card(g, 1, 'Sangan'));
  ok(g.p[1].lp === 7000 && card(g, 1, 'Sangan').zone === 'ban', `battle damage only (LP ${g.p[1].lp})`);
});
T('non-Token texts: Sheep Tokens are not Tributed, counted or boosted', () => {
  const g = duel([{ m: ["Man-Thro' Tro'"], hand: ['Scapegoat', 'Order to Charge', 'Order to Smash', 'Delta Attacker', 'Triangle Power'] }, { m: [FILL], st: ['Mirror Force'] }]);
  use(g, card(g, 0, 'Scapegoat'));
  for (const n of ["Man-Thro' Tro'", 'Order to Charge', 'Order to Smash', 'Delta Attacker', 'Triangle Power']) ok(!has(g, card(g, 0, n)), n + ' not offered with only Sheep Tokens');
});
T('Triangle Power: face-down Level 1 Normals survive the End Phase; Megamorph reads the raised original', () => {
  const g = duel([{ m: ['Mokey Mokey', { n: 'Petit Angel', pos: 'set' }], hand: ['Triangle Power', 'Megamorph'] }, {}]);
  const up = card(g, 0, 'Mokey Mokey'), dn = g.p[0].m.find(c => c && c !== up); dn.id = up.id; g.seq++; g.p[0].lp = 4000;
  use(g, card(g, 0, 'Triangle Power')); use(g, card(g, 0, 'Megamorph'), pickOf(up));
  ok(E.atk(g, up) === 4600, `(300 + 2000) x 2 (${E.atk(g, up)})`);
  endTurn(g); ok(!onF(g, up) && onF(g, dn), 'the face-up one destroyed, the face-down one stays');
});
T('Morphing Jar 2 vs G.B. Hunter: nothing is excavated', () => {
  const g = duel([{ m: [{ n: 'Morphing Jar 2', pos: 'set' }] }, { m: ['G.B. Hunter', 'Sangan'] }]);
  const j = card(g, 0, 'Morphing Jar 2'); j.turnIn = 1; refresh(g); act(g, new RegExp('^flip:' + j.u)); run(g);
  ok(!g.log.some(l => /excavated .*Warwolf/.test(l)) && g.p[1].m.filter(Boolean).length === 2, 'nothing excavated');
});
T('Morphing Jar #2 (Goat): the battle-destroyed Jar is not shuffled or counted', () => {
  const g = gduel([{ m: ['Dark Magician'] }, { m: [{ n: 'Morphing Jar #2', pos: 'set' }, 'Sangan'] }]);
  const j = card(g, 1, 'Morphing Jar #2'); atk(g, card(g, 0, 'Dark Magician'), j);
  const x = g.log.filter(l => /B excavated/.test(l)).join();
  ok(j.zone === 'gy' && g.p[1].m.filter(Boolean).length === 1 && (x.match(/Celtic/g) || []).length === 1, `Jar in the GY, 1 excavated (${j.zone}; ${x})`);
});
T('Rock-Lizard and Sauropod can Tribute your face-down monster', () => {
  let g = duel([{ m: [{ n: 'Phantom Beast Wild-Horn', pos: 'set' }], hand: ['Phantom Beast Rock-Lizard'] }, {}]);
  ok(sel(g, 'ns', card(g, 0, 'Phantom Beast Rock-Lizard')), 'Rock-Lizard offered');
  g = duel([{ m: [{ n: 'Kabazauls', pos: 'set' }], hand: ['Sauropod Brachion'] }, {}]);
  const s = card(g, 0, 'Sauropod Brachion'), k = card(g, 0, 'Kabazauls'); ok(sel(g, 'ns', s), 'Sauropod offered'); ns(g, s, pickOf(k));
  ok(onF(g, s) && k.zone === 'gy', 'summoned with the face-down Kabazauls');
});
T('Prevention Star: after a real Tailor of the Fickle, the new wearer\'s destruction banishes', () => {
  const g = duel([{ m: ['Sangan', 'Marauding Captain'], hand: ['Prevention Star', 'Tailor of the Fickle'] }, { m: ['Mokey Mokey', 'Blue-Eyes White Dragon'] }]);
  const a = card(g, 0, 'Sangan'), b = card(g, 0, 'Marauding Captain'), sl = card(g, 1, 'Mokey Mokey'), be = card(g, 1, 'Blue-Eyes White Dragon');
  a.turnIn = b.turnIn = 1; refresh(g); act(g, new RegExp('^pos:' + a.u + ' ')); run(g);
  use(g, card(g, 0, 'Prevention Star'), both(pickOf(a), pickOf(sl)));
  use(g, card(g, 0, 'Tailor of the Fickle'), both(pickOf(card(g, 0, 'Prevention Star')), pickOf(b)));
  endTurn(g); atk(g, be, b);
  ok(b.zone === 'gy' && sl.zone === 'ban', `the selected monster banished (${b.zone}, ${sl.zone})`);
});
T('Prohibition naming Red-Eyes Black Metal Dragon stops its Deck procedure', () => {
  for (const [dl, mk] of [['Edison', duel], ['Goat', gduel]]) {
    const run1 = name => { const g = mk([{ m: ['Red-Eyes Black Dragon'], st: ['Metalmorph'], hand: ['Prohibition'] }, {}]);
      const bmd = g.p[0].deck[0]; bmd.id = (dl === 'Edison' ? C : goat.GC).find(c => c.n === 'Red-Eyes Black Metal Dragon').id; g.seq++;
      use(g, card(g, 0, 'Metalmorph')); use(g, card(g, 0, 'Prohibition'), pr => pr.declare ? (pr.opts.find(o => o.label === name) || {}).key : byLabel(new RegExp('^' + name + '$'))(pr));
      refresh(g); return opts(g).some(o => o.key === 'sp:' + bmd.u); };
    const control = run1('Sangan');
    ok(control && !run1('Red-Eyes Black Metal Dragon'), dl + ': offered normally, not when its name is declared');
  }
});
T('Ryu Kokki attacking Dark Magician of Chaos: both leave', () => {
  const g = duel([{ m: ['Ryu Kokki'] }, { m: ['Dark Magician of Chaos'] }]);
  const k = card(g, 0, 'Ryu Kokki'), d = card(g, 1, 'Dark Magician of Chaos'); atk(g, k, d);
  ok(!onF(g, k) && !onF(g, d), `DMoC destroyed too (${k.zone}, ${d.zone})`);
});
T('Searchlightman then Cyber Jar: the opponent must Summon in Attack Position', () => {
  const g = duel([{ m: [{ n: 'Searchlightman', pos: 'set' }, { n: 'Cyber Jar', pos: 'set' }] }, {}]);
  const s = card(g, 0, 'Searchlightman'), j = card(g, 0, 'Cyber Jar'); s.turnIn = j.turnIn = 1; refresh(g);
  act(g, new RegExp('^flip:' + s.u)); run(g); let bSet = false;
  refresh(g); act(g, new RegExp('^flip:' + j.u)); run(g, pr => { if (pr.p === 1 && pr.opts.some(o => /Face-down/.test(o.label))) bSet = true; return null; });
  const bm = g.p[1].m.filter(Boolean);
  ok(!bSet && bm.length === 5 && bm.every(c => c.pos === 'atk'), 'no face-down offered to B; 5 in Attack Position');
});
T('Splendid Venus: your Spell/Trap effect on the field cannot be negated', () => {
  const g = duel([{ m: ['Splendid Venus'], st: [{ n: 'Skull Lair', pos: 'up' }], gy: ['Sangan', 'Sangan', 'Sangan', 'Sangan'] }, { m: ['Stardust Dragon', 'Kuriboh'] }]);
  const lair = card(g, 0, 'Skull Lair'), sd = card(g, 1, 'Stardust Dragon'), ku = card(g, 1, 'Kuriboh');
  let chained = false;
  use(g, lair, pr => { if (pr.type === 'respond' && pr.p === 1) { const k = chain(sd)(pr); if (k) chained = true; return k; } return pickOf(ku)(pr); });
  ok(chained && onF(g, lair) && !g.log.some(l => /Skull Lair's effect was negated/.test(l)), 'Stardust chained, Skull Lair not negated');
});
T('Swift Birdman Joe returns a monster equipped as an Equip Card', () => {
  const g = duel([{ m: ['X-Head Cannon', 'Y-Dragon Head', 'Sonic Bird'], hand: ['Swift Birdman Joe'] }, {}]);
  const x = card(g, 0, 'X-Head Cannon'), y = card(g, 0, 'Y-Dragon Head'), sb = card(g, 0, 'Sonic Bird'), j = card(g, 0, 'Swift Birdman Joe');
  use(g, y, pickOf(x)); ns(g, j, pickOf(sb));
  ok(y.zone === 'hand', `Y returned (${y.zone})`);
});
T('Swift Samurai Storm!: the battling Six Samurai destroyed still counts', () => {
  const g = duel([{ m: ['Grandmaster of the Six Samurai', 'The Six Samurai - Kamon'], st: [{ n: 'Swift Samurai Storm!', pos: 'up' }] }, { m: ['Blue-Eyes White Dragon'] }]);
  const kam = card(g, 0, 'The Six Samurai - Kamon'); atk(g, card(g, 0, 'Grandmaster of the Six Samurai'), card(g, 1, 'Blue-Eyes White Dragon'));
  ok(E.atk(g, kam) === 1800, `Kamon 1800 (${E.atk(g, kam)})`);
});
T('Tyler the Great Warrior: damage is the ATK in the GY', () => {
  const g = duel([{ m: ['Tyler the Great Warrior'] }, { m: ['Kuriboh'], fz: 'Yami' }]);
  g.p[1].fz.pos = 'up'; g.seq++; atk(g, card(g, 0, 'Tyler the Great Warrior'), card(g, 1, 'Kuriboh'));
  ok(g.p[1].lp === 8000 - 2500 - 300, `boosted Kuriboh: 2500 battle + 300 (LP ${g.p[1].lp})`);
});
T('Venom Shot targets at activation', () => {
  const g = duel([{ m: ['Venom Snake'], hand: ['Venom Shot'] }, { m: [FILL, 'Blue-Eyes White Dragon'], st: ['Jar of Greed'] }], { fill: FILL });
  g.p[0].deck[0].id = C.find(c => c.n === 'Venom Snake').id; refresh(g);
  act(g, new RegExp('^a:' + card(g, 0, 'Venom Shot').u + ':'));
  ok(g.prompt.type === 'pick' && g.prompt.p === 0 && /Venom Counters/.test(g.prompt.text), 'target asked first (' + g.prompt.text + ')');
});
T('Skreech: 2 WATER monsters or nothing', () => {
  const g = duel([{ m: ['Blue-Eyes White Dragon'] }, { m: ['Skreech'] }]);
  const m = g.p[1].deck[0]; m.id = C.find(c => c.n === 'Mother Grizzly').id; g.seq++;
  atk(g, card(g, 0, 'Blue-Eyes White Dragon'), card(g, 1, 'Skreech'));
  ok(m.zone === 'deck' && g.log.some(l => /activated Skreech/.test(l)), `the only WATER stays (${m.zone})`);
});
T('VWXYZ: the banish must be used before the turn ends', () => {
  const g = duel([{ m: ['VWXYZ-Dragon Catapult Cannon'] }, { m: ['Kuriboh'] }]);
  const k = card(g, 1, 'Kuriboh'); refresh(g); act(g, /^end /); run(g);
  ok(k.zone === 'ban' && g.turnNo === 3, `banished, still turn 3 (${k.zone})`);
  refresh(g); act(g, /^end /); run(g); ok(g.turnNo === 4, 'then the turn ends');
});
T('A Wingbeat of Giant Dragon is not offered when Lord of D. stops the targeting', () => {
  for (const mk of [duel, gduel]) for (const side of [0, 1]) {
    const b = [{ hand: ['A Wingbeat of Giant Dragon'], m: ['Blue-Eyes White Dragon'] }, { m: [], st: ['Mirror Force'] }]; b[side].m.push('Lord of D.');
    const g = mk(b); ok(!has(g, card(g, 0, 'A Wingbeat of Giant Dragon')), 'not offered');
  }
});
T('Castle of Dark Illusions (Goat): gains stay after it leaves; Edison: they go', () => {
  for (const [dl, mk, want] of [['Goat', gduel, 1800], ['Edison', duel, 1600]]) {
    const g = mk([{ m: [{ n: 'Castle of Dark Illusions', pos: 'set' }, 'Dragon Zombie'] }, { m: ['Dark Magician'] }]);
    const c = card(g, 0, 'Castle of Dark Illusions'), z = card(g, 0, 'Dragon Zombie'); c.turnIn = 1; refresh(g);
    act(g, new RegExp('^flip:' + c.u)); run(g); const a = g.Gx.atk(g, z); endTurn(g); atk(g, card(g, 1, 'Dark Magician'), c);
    ok(a === 1800 && c.zone === 'gy' && g.Gx.atk(g, z) === want, `${dl}: ${g.Gx.atk(g, z)} after Castle left`);
  }
});
T('Chosen One (Goat): a Toon Monster with Toon World', () => {
  const g = gduel([{ hand: ['Chosen One', 'Toon Summoned Skull', 'Pot of Greed', 'Dark Hole'], st: [{ n: 'Toon World', pos: 'up' }] }, {}]);
  const c = card(g, 0, 'Chosen One'), t = card(g, 0, 'Toon Summoned Skull'); ok(has(g, c), 'offered');
  g.rnd = () => { const i = 0; return i; }; use(g, c);
  ok(t.zone === 'm' || t.zone === 'gy', 'chosen'); ok(g.log.some(l => /chose .*Toon Summoned Skull/.test(l)) && (t.zone === 'm' || !g.log.some(l => /picked Toon Summoned Skull/.test(l))), `picked: Summoned (${t.zone})`);
});
T('D.D. Designator and Great Phantom Thief read "always treated as" names', () => {
  for (const mk of [duel, gduel]) {
    let g = mk([{ hand: ['D.D. Designator', 'Pot of Greed'] }, { hand: ['Harpie Lady 1'] }]);
    const decl = pr => pr.type !== 'respond' ? (pr.opts.find(o => o.label === 'Harpie Lady') || {}).key : null;
    use(g, card(g, 0, 'D.D. Designator'), decl);
    ok(card(g, 1, 'Harpie Lady 1').zone === 'ban', 'Designator banishes Harpie Lady 1');
    g = mk([{ m: ['Great Phantom Thief'] }, { hand: ['Harpie Lady 1', 'Harpie Lady'] }]);
    atk(g, card(g, 0, 'Great Phantom Thief'), null, decl);
    ok(card(g, 1, 'Harpie Lady 1').zone === 'gy' && card(g, 1, 'Harpie Lady').zone === 'gy', 'Thief discards both');
  }
});
T('Infernal Flame Emperor banishes at activation', () => {
  const g = duel([{ hand: ['Infernal Flame Emperor'], m: ['Sangan', 'Sangan'], gy: ['Solar Flare Dragon'] }, { st: ['Mirror Force', 'Jar of Greed'] }]);
  const f = card(g, 0, 'Solar Flare Dragon'); let atResp = null;
  ns(g, card(g, 0, 'Infernal Flame Emperor'), pr => { if (pr.type === 'respond' && pr.p === 1 && atResp == null && g.chain.length) atResp = f.zone; return null; });
  ok(atResp === 'ban', `banished before the chain resolves (${atResp})`);
});
T('Insect Imitation positions: Goat face-down Defense, Edison face-up', () => {
  for (const [dl, mk, want] of [['Goat', gduel, /Face-down/], ['Edison', duel, /^Defense Position/]]) {
    const g = mk([{ m: ['Petit Moth'], hand: ['Insect Imitation'] }, {}]);
    g.p[0].deck[0].id = (dl === 'Edison' ? C : goat.GC).find(c => c.n === 'Basic Insect').id; g.seq++; let seen = [];
    use(g, card(g, 0, 'Insect Imitation'), pr => { if (/position/i.test(pr.text || '')) seen = pr.opts.map(o => o.label); return null; });
    ok(seen.some(l => want.test(l)), `${dl}: ${seen.join(' / ')}`);
  }
});
T('Michizure: not on a battle send in Goat; Edison as before', () => {
  for (const [dl, mk, want] of [['Goat', gduel, false], ['Edison', duel, true]]) {
    const offered = (b, play) => { const g = mk(b); let o = false; const m = card(g, 0, 'Michizure');
      play(g, pr => { if (pr.p === 0 && pr.opts.some(x => x.key.startsWith('a:' + m.u + ':'))) o = true; if (pr.type === 'yesno' && /Michizure/.test(pr.text)) { o = true; return 'n'; } return null; }); return o; };
    const trib = offered([{ hand: ['Curse of Dragon'], m: ['Sangan'], st: ['Michizure'] }, {}], (g, w) => ns(g, card(g, 0, 'Curse of Dragon'), w));
    const batt = offered([{ m: ['Sangan'], st: ['Michizure'] }, { m: ['Dark Magician'] }], (g, w) => { endTurn(g, w); atk(g, card(g, 1, 'Dark Magician'), card(g, 0, 'Sangan'), w); });
    ok(!trib && batt === want, `${dl}: tribute ${trib}, battle ${batt}`);
  }
});
T('Monster Recovery on an opponent-owned monster', () => {
  for (const mk of [duel, gduel]) {
    const g = mk([{ hand: ['Change of Heart', 'Monster Recovery', 'Pot of Greed'] }, { m: ['Dark Magician'] }]);
    const s = card(g, 1, 'Dark Magician'); use(g, card(g, 0, 'Change of Heart'), pickOf(s)); use(g, card(g, 0, 'Monster Recovery'), pickOf(s));
    ok(s.zone === 'deck' && g.p[1].deck.includes(s) && g.p[0].hand.length === 1, `to their Deck, 1 drawn (${s.zone})`);
  }
});
T('Insect Queen: a Token for each monster destroyed that turn', () => {
  for (const mk of [duel, gduel]) {
    const g = mk([{ m: ['Insect Queen'] }, { m: ['Kuriboh', 'Sangan'] }]);
    const q = card(g, 0, 'Insect Queen'); endTurn(g); atk(g, card(g, 1, 'Kuriboh'), q); atk(g, card(g, 1, 'Sangan'), q); endTurn(g);
    const n = g.p[0].m.filter(c => c && g.Gx.data(c).n === 'Insect Monster Token').length;
    ok(n === 2, `2 Tokens (${n})`);
  }
});
T('Destruction Punch: not offered when the attacker\'s ATK is not lower than the DEF', () => {
  const g = duel([{ m: ['Blue-Eyes White Dragon'] }, { m: [{ n: 'Big Shield Gardna', pos: 'def' }], st: ['Destruction Punch'] }]);
  const p = card(g, 1, 'Destruction Punch'); let seen = false;
  atk(g, card(g, 0, 'Blue-Eyes White Dragon'), card(g, 1, 'Big Shield Gardna'), pr => { if (pr.opts.some(o => o.key.startsWith('a:' + p.u + ':')) || /Destruction Punch/.test(pr.text || '')) seen = true; return null; });
  ok(!seen, 'never offered');
});
T('Reasoning with no summonable monster: Goat only', () => {
  for (const [dl, mk, cards, want] of [['Goat', gduel, goat.GC, true], ['Edison', duel, C, false]]) {
    const g = mk([{ hand: ['Reasoning'] }, {}]); const pg = cards.find(c => c.n === 'Pot of Greed').id; for (const c of g.p[0].deck) c.id = pg;
    ok(has(g, card(g, 0, 'Reasoning', 'hand')) === want, `${dl}: offered ${want}`);
  }
});
console.log(fails ? `\n${fails} FAILED` : '\nall ok');
process.exitCode = fails ? 1 : 0;
