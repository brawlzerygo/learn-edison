// Pool wave 2, cards group C (2026-11-29): one guard per fixed card, playing the case. node build/test_w2_c.js
const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const { E, C } = require('./load')();
// Goat: its own card list and engine context
const goat = () => {
  const ctx = { window: {}, console, Math }; vm.createContext(ctx); ctx.self = ctx.window;
  const files = ['data/cards.js', 'goat/data/cards.js', 'play/data/classic-cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const W = ctx.window, G = W.EdisonEngine, GC = [...W.GOAT_CARDS, ...(W.CLASSIC_CARDS || []).filter(c => !W.GOAT_CARDS.some(x => x.n === c.n))].map(c => ({ ...c }));
  G.init(GC, { format: 'goat' }); return { G, C: GC };
};
const FILL = 'Gene-Warped Warwolf';
const mkDuel = (G, cards) => (board, o = {}) => {
  const id = n => { const c = cards.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
  const deck = () => ({ name: 't', main: Array(40).fill(id(o.fill || FILL)), extra: [] });
  const g = G.newDuel({ decks: [deck(), deck()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board });
  return g;
};
const duel = mkDuel(E, C);
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (n, f) => { try { console.log('# ' + n); f(); } catch (e) { fails++; console.log('FAIL ' + n + ': ' + e.stack.split('\n').slice(0, 3).join(' ')); } };
const refresh = (g, P = E) => { if (g.prompt && g.prompt.type === 'idle') { g.seq++; g.prompt = { ...g.prompt, opts: P.idleOpts(g) }; } };
const opt = (g, re) => g.prompt && g.prompt.opts.find(o => re.test(o.label + ' ' + o.key));
const act = (g, re, P = E) => { const o = opt(g, re); if (!o) throw new Error(`no option ${re} in ${g.prompt && g.prompt.type} "${g.prompt && g.prompt.text}": ${g.prompt && g.prompt.opts.map(o => o.label + '[' + o.key + ']').join(', ')}`); P.act(g, [o.key]); };
// answer until the open state; pick(pr) returns keys, or null for the default
const run = (g, pick, P = E) => { for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle' && g.winner == null; i++) { const pr = g.prompt, k = pick && pick(pr); if (k) P.act(g, [].concat(k)); else if (pr.type === 'respond') P.act(g, ['pass']); else if (pr.type === 'yesno') P.act(g, ['y']); else P.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
const can = (g, c, P = E) => { refresh(g, P); return !!(g.prompt && g.prompt.opts.some(o => o.key.startsWith('a:' + c.u + ':'))); };
const use = (g, c, pick, P = E) => { refresh(g, P); act(g, new RegExp('a:' + c.u + ':'), P); run(g, pick, P); };
const by = (z, n, P = E) => z.find(c => c && P.name(c) === n);
const on = (g, p, n, P = E) => by([...g.p[p].m, ...g.p[p].st], n, P);
const inz = (g, p, z, n, P = E) => !!by(g.p[p][z], n, P);
const resp = (c) => pr => { if (pr.type !== 'respond') return null; const o = pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')); return o && o.key; };
const attack = (g, a, t, pick, P = E) => { refresh(g, P); if (g.phase !== 'battle') { act(g, / bp$/, P); for (let i = 0; i < 8 && g.prompt && g.prompt.type === 'respond'; i++) P.act(g, ['pass']); } act(g, new RegExp('atk:' + a.u + ':' + (t ? t.u : 'd')), P); run(g, pick, P); };
const endTurn = (g, P = E) => { refresh(g, P); act(g, / end$/, P); run(g, null, P); };
const pickName = (re) => pr => { if (pr.type !== 'pick') return null; const o = pr.opts.find(o => re.test(o.label)); return o ? [o.key] : null; };

T('Apprentice Magician (Edison): its original owner Summons (site ruling)', () => {
  const g = duel([{ m: ['Dark Magician'], turn: 3 }, { m: ['Apprentice Magician'] }], { fill: 'Old Vindictive Magician' });
  const a = on(g, 1, 'Apprentice Magician'); a.owner = 0;   // B controls A's Apprentice
  attack(g, on(g, 0, 'Dark Magician'), a);
  ok(g.p[0].m.some(c => c && c.pos === 'set') && !g.p[1].m.some(c => c && c.pos === 'set'), 'A Special Summoned from A\'s Deck');
});
T('Backfire: a monster FIRE only through Scroll of Bewitchment does not burn', () => {
  const g = duel([{ hand: ['Dark Hole'], m: [FILL], st: [{ n: 'Backfire', pos: 'up' }, 'Scroll of Bewitchment'] }, {}]);
  const sc = on(g, 0, 'Scroll of Bewitchment'), m = on(g, 0, FILL); sc.pos = 'up'; sc.equipTo = m.u; sc.flags.f27attr = 'FIRE'; g.seq++;
  ok(E.lib.attr(m) === 'FIRE', 'Warwolf is FIRE'); use(g, hand(g, 'Dark Hole'));
  ok(g.p[1].lp === 8000, `no damage (${g.p[1].lp})`);
});
function hand(g, n, p = 0) { return g.p[p].hand.find(c => E.name(c) === n); }
T('Bite Shoes may pick itself', () => {
  const g = duel([{ m: [{ n: 'Bite Shoes', pos: 'set' }, FILL] }, {}]); g.turnNo = 3; refresh(g); let n = 0;
  act(g, /flip:/); run(g, pr => { if (pr.type === 'pick') n = pr.opts.length; return null; });
  ok(n === 2, `2 face-up monsters offered (${n})`);
});
T('Chosen One: cards chosen at activation; one that left the hand stops it', () => {
  const g = duel([{ hand: ['Chosen One', FILL, 'Pot of Greed', 'Dark Hole'] }, { st: ['Jar of Greed'] }]); refresh(g);
  act(g, new RegExp('a:' + hand(g, 'Chosen One').u + ':'));
  for (let i = 0; i < 5 && g.prompt && g.prompt.type === 'pick'; i++) E.act(g, g.prompt.opts.slice(0, g.prompt.min || 1).map(o => o.key));
  ok(g.log.some(l => /chose /.test(l)) && !g.log.some(l => /at random/.test(l)), 'chosen before resolution');
  ok(!!hand(g, 'Pot of Greed'), 'still in hand at the response window'); E.lib.move(g, hand(g, 'Pot of Greed'), 'ban', {}); run(g);
  ok(!g.p[0].m.some(Boolean) && inz(g, 0, 'hand', 'Dark Hole'), 'nothing happened');
});
T('Crass Clown returns a monster when Flip Summoned', () => {
  const g = duel([{ m: [{ n: 'Crass Clown', pos: 'set' }] }, { m: [FILL] }]); g.turnNo = 3; refresh(g);
  act(g, /flip:/); run(g);
  ok(!on(g, 1, FILL), 'returned');
});
T('Cross Counter with Stone Statue of the Aztecs doubles once; the destroy is no chain link', () => {
  const g = duel([{ m: ['Kuriboh'] }, { m: [{ n: 'Stone Statue of the Aztecs', pos: 'def' }], st: ['Cross Counter'] }]); g.turnNo = 3;
  const cc = on(g, 1, 'Cross Counter'); attack(g, on(g, 0, 'Kuriboh'), on(g, 1, 'Stone Statue of the Aztecs'), resp(cc));
  ok(g.p[0].lp === 8000 - 2 * 1700, `damage doubled once (${g.p[0].lp})`);
  ok(inz(g, 0, 'gy', 'Kuriboh'), 'attacker destroyed');
});
T('Diffusion Wave-Motion: a destroyed Flip monster\'s effect is negated', () => {
  const g = duel([{ hand: ['Diffusion Wave-Motion'], m: ['Dark Magician'] }, { m: [{ n: 'Man-Eater Bug', pos: 'set' }] }]); g.turnNo = 3;
  use(g, hand(g, 'Diffusion Wave-Motion')); attack(g, on(g, 0, 'Dark Magician'), on(g, 1, 'Man-Eater Bug'));
  ok(on(g, 0, 'Dark Magician') && inz(g, 1, 'gy', 'Man-Eater Bug'), 'Dark Magician survives');
});
T('Diffusion Wave-Motion is not activatable under Swords of Revealing Light', () => {
  const g = duel([{ hand: ['Diffusion Wave-Motion'], m: ['Dark Magician'] }, { m: [FILL], st: [{ n: 'Swords of Revealing Light', pos: 'up' }] }]); g.turnNo = 3;
  ok(!can(g, hand(g, 'Diffusion Wave-Motion')), 'not offered');
});
T('Dummy Golem cannot be given a monster whose control cannot switch', () => {
  const g = duel([{ m: [{ n: 'Dummy Golem', pos: 'set' }] }, { m: ['Blindly Loyal Goblin', FILL] }]); g.turnNo = 3; refresh(g); let n = 0;
  act(g, /flip:/); run(g, pr => { if (pr.type === 'pick' && pr.p === 1) n = pr.opts.length; return null; });
  ok(on(g, 0, FILL) && on(g, 1, 'Blindly Loyal Goblin') && on(g, 1, 'Dummy Golem'), `the Warwolf is given, not the Goblin`);
});
T('Ekibyo Drakmord stays when Heart of Clear Water saves the monster', () => {
  const g = duel([{ st: ['Ekibyo Drakmord'] }, { m: ['Kuriboh'], st: ['Heart of Clear Water'] }]); g.turnNo = 2;
  const e = on(g, 0, 'Ekibyo Drakmord'), h = on(g, 1, 'Heart of Clear Water'), m = on(g, 1, 'Kuriboh');
  for (const x of [e, h]) { x.pos = 'up'; x.equipTo = m.u; } e.flags.f21eki = { t: 1, ctrl: 1, u: m.u, n: 1 }; g.seq++;
  refresh(g); endTurn(g); endTurn(g);
  ok(on(g, 1, 'Kuriboh') && e.zone === 'st' && e.equipTo === m.u, `still equipped (${e.zone})`);
});
T('Gather Your Mind (Goat): activatable with none left in the Deck', () => {
  const { G, C: GC } = goat(); const gd = mkDuel(G, GC); const g = gd([{ hand: ['Gather Your Mind'] }, {}], { fill: 'Sangan' });
  ok(can(g, g.p[0].hand.find(c => G.name(c) === 'Gather Your Mind'), G), 'offered');
});
T('Getsu Fuhma does not trigger against a non-Fiend, non-Zombie', () => {
  const g = duel([{ m: ['Getsu Fuhma'] }, { m: [{ n: 'Mystical Elf', pos: 'def' }] }]); g.turnNo = 3;
  attack(g, on(g, 0, 'Getsu Fuhma'), on(g, 1, 'Mystical Elf'));
  ok(!g.log.some(l => /Getsu Fuhma's effect|activated Getsu/.test(l)), 'no effect');
});
T('Hino-Kagu-Tsuchi\'s discard cannot be responded to', () => {
  const g = duel([{ m: ['Hino-Kagu-Tsuchi'] }, { hand: [FILL], st: ['Jar of Greed'] }]); g.turnNo = 3;
  attack(g, on(g, 0, 'Hino-Kagu-Tsuchi'), null); let asked = false;
  run(g); if (g.phase === 'battle') { act(g, /endbp/); run(g); } refresh(g); act(g, / end$/);
  run(g, pr => { if (pr.type === 'respond' && pr.p === 1 && /Hino/.test(pr.text || '')) asked = true; return null; });
  ok(g.log.some(l => /B discarded/.test(l)) && !asked, 'discarded with no response window');
});
T('Jigen Bakudan: mandatory, and a face-down monster counts with its ATK', () => {
  const g = duel([{ m: [{ n: 'Jigen Bakudan', pos: 'set' }, { n: 'Dark Magician', pos: 'set' }] }, {}]); g.turnNo = 3; refresh(g);
  act(g, /flip:/); run(g); endTurn(g); refresh(g); act(g, / end$/); run(g, pr => pr.type === 'yesno' ? 'n' : null);
  ok(g.p[1].lp === 8000 - 1250, `half of 2500 (${g.p[1].lp})`);
});
T('Kaminote Blow destroys the monster even when the fighter dies', () => {
  const g = duel([{ hand: ['Kaminote Blow'], m: ['Monk Fighter'] }, { m: [FILL] }]); g.turnNo = 3;
  use(g, hand(g, 'Kaminote Blow')); attack(g, on(g, 0, 'Monk Fighter'), on(g, 1, FILL));
  ok(inz(g, 1, 'gy', FILL), 'Warwolf destroyed');
});
T('Kozaky\'s Self-Destruct Button still burns when banished instead', () => {
  const g = duel([{ hand: ['Heavy Storm'], m: ['Banisher of the Light'] }, { st: ["Kozaky's Self-Destruct Button"] }]);
  use(g, hand(g, 'Heavy Storm'));
  ok(g.p[0].lp === 7000, `1000 damage (${g.p[0].lp})`);
});
T('Major Riot not offered in the Damage Step', () => {
  const g = duel([{ m: [FILL] }, { m: [{ n: 'Penguin Soldier', pos: 'set' }] }, ]); const g2 = duel([{ m: [FILL], st: ['Major Riot'] }, { m: [{ n: 'Penguin Soldier', pos: 'set' }] }]);
  g2.turnNo = 3; const mr = on(g2, 0, 'Major Riot'); let off = false;
  attack(g2, on(g2, 0, FILL), on(g2, 1, 'Penguin Soldier'), pr => { if (pr.opts.some(o => o.key.startsWith('a:' + mr.u + ':')) || /Major Riot/.test(pr.text || '')) off = true; return pr.type === 'yesno' ? 'y' : null; });
  ok(inz(g2, 0, 'hand', FILL) && !off && mr.zone === 'st', 'not offered');
});
T('Mega Ton Magical Cannon: needs a target card; you choose the counters that stay', () => {
  const mk = (opp) => { const g = duel([{ m: ['Royal Magical Library', 'Breaker the Magical Warrior'], st: ['Mega Ton Magical Cannon'] }, opp]); g.turnNo = 3;
    E.lib.addCtr(g, on(g, 0, 'Royal Magical Library'), 'spell', 11); E.lib.addCtr(g, on(g, 0, 'Breaker the Magical Warrior'), 'spell', 1); g.seq++; return g; };
  let g = mk({}); ok(!can(g, on(g, 0, 'Mega Ton Magical Cannon')), 'not offered with no cards to destroy');
  g = mk({ m: [FILL] }); let asked = 0;
  use(g, on(g, 0, 'Mega Ton Magical Cannon'), pr => { if (pr.type === 'choose') { asked++; return [pr.opts.find(o => /Library/.test(o.label)).key]; } return null; });
  ok(asked === 2 && E.lib.ctr(on(g, 0, 'Royal Magical Library'), 'spell') === 3 && inz(g, 1, 'gy', FILL), `chose (${asked})`);
});
T('Ninjitsu Art of Transformation: a monster summoned again later is not destroyed with it', () => {
  const g = duel([{ m: ['Strike Ninja'], st: ['Ninjitsu Art of Transformation'], deckTop: ['Giant Rat'], hand: ['Mystical Space Typhoon'] }, {}]);
  const n = on(g, 0, 'Ninjitsu Art of Transformation');
  g.p[0].hand.push(...g.p[0].deck.splice(g.p[0].deck.findIndex(c => E.name(c) === 'Giant Rat'), 1)); const rat = hand(g, 'Giant Rat'); if (rat) rat.zone = 'hand';
  use(g, n, pickName(/Giant Rat|Ninja/));
  const m = on(g, 0, 'Giant Rat'); if (!m) throw new Error('rat not summoned');
  E.lib.move(g, m, 'hand', {}); E.lib.move(g, m, 'm', { ctrl: 0, pos: 'atk' }); refresh(g);
  use(g, hand(g, 'Mystical Space Typhoon'), pickName(/Ninjitsu/));
  ok(on(g, 0, 'Giant Rat') && inz(g, 0, 'gy', 'Ninjitsu Art of Transformation'), 'Giant Rat stays');
});
T('Nitro Unit is destroyed at once, with no chain link, when the monster comes to your side', () => {
  const g = duel([{ hand: ['Change of Heart'], st: ['Nitro Unit'] }, { m: [FILL] }]);
  const nu = on(g, 0, 'Nitro Unit'); nu.pos = 'up'; nu.equipTo = on(g, 1, FILL).u; nu.flags.f25eq = on(g, 1, FILL).u; g.seq++;
  use(g, hand(g, 'Change of Heart'));
  ok(inz(g, 0, 'gy', 'Nitro Unit') && !g.log.some(l => /Nitro Unit's effect|activated Nitro/.test(l)), 'destroyed, no activation');
});
T('Ominous Fortunetelling is mandatory', () => {
  const g = duel([{ st: [{ n: 'Ominous Fortunetelling', pos: 'up' }] }, { hand: [FILL] }]); let asked = false;
  run(g); endTurn(g); refresh(g); act(g, / end$/);
  run(g, pr => { if (pr.type === 'yesno') { asked = true; return 'n'; } return null; });
  ok(g.log.some(l => /called /.test(l)) && !asked, 'called without asking');
});
T('Order to Charge cannot Tribute a monster that cannot be Tributed', () => {
  const g = duel([{ m: [FILL], hand: ['Order to Charge'] }, { m: ['Kuriboh'] }], {}); on(g, 0, FILL).flags.noTribute = true; g.seq++;
  ok(!can(g, hand(g, 'Order to Charge')), 'not offered');
});
T('Goat Paladin of White Dragon: only the summoned Blue-Eyes cannot attack', () => {
  const { G, C: GC } = goat(); const gd = mkDuel(G, GC);
  const g = gd([{ m: ['Paladin of White Dragon', 'Blue-Eyes White Dragon'], hand: ['Blue-Eyes White Dragon'] }, {}], { fill: 'Sangan' }); g.turnNo = 3;
  const old = g.p[0].m.find(c => c && G.name(c) === 'Blue-Eyes White Dragon');
  use(g, g.p[0].m.find(c => c && G.name(c) === 'Paladin of White Dragon'), null, G);
  const nw = g.p[0].m.find(c => c && c !== old && G.name(c) === 'Blue-Eyes White Dragon');
  ok(nw && !G.lib.forbid(g, { type: 'attack', c: old }) && G.lib.forbid(g, { type: 'attack', c: nw }), 'old one may attack, new one may not');
});
for (const fmt of ['Edison', 'Goat']) {
  const P = fmt === 'Goat' ? goat() : { G: E, C }; const G = P.G, fill = fmt === 'Goat' ? 'Sangan' : FILL; const mk = mkDuel(G, P.C), gd = b => mk(b, { fill });
  T(`${fmt} Parasite Paracide: destroyed by the battle that flipped it, it stays out of the Deck`, () => {
    const g = gd([{ m: ['Blue-Eyes White Dragon'] }, { m: [{ n: 'Parasite Paracide', pos: 'set' }] }]); g.turnNo = 3;
    attack(g, on(g, 0, 'Blue-Eyes White Dragon', G), on(g, 1, 'Parasite Paracide', G), null, G);
    ok(inz(g, 1, 'gy', 'Parasite Paracide', G), 'in the GY');
  });
  T(`${fmt} Parasite Paracide: the drawer's monsters become Insects; with no room it is destroyed`, () => {
    for (const full of [false, true]) {
      const g = gd([{ m: [{ n: 'Parasite Paracide', pos: 'set' }] }, { m: full ? Array(5).fill(fill) : [fill] }]); g.turnNo = 3; refresh(g, G);
      act(g, /flip:/, G); run(g, null, G);
      const i = g.p[1].deck.findIndex(c => G.name(c) === 'Parasite Paracide'); const [x] = g.p[1].deck.splice(i, 1); g.p[1].deck.push(x);
      endTurn(g, G);
      if (!full) ok(g.p[1].m.filter(Boolean).every(m => G.lib.race(m) === 'Insect') && g.p[1].lp === 7000, 'Insects, 1000 damage');
      else ok(x.zone === 'gy' && g.p[1].lp === 8000, `destroyed (${x.zone})`);
    }
  });
}
T('Ready for Intercepting not under Light of Intervention', () => {
  const g = duel([{ m: ['Dark Magician'], st: ['Ready for Intercepting', { n: 'Light of Intervention', pos: 'up' }] }, {}]);
  ok(!can(g, on(g, 0, 'Ready for Intercepting')), 'not offered');
});
T('Restructer Revolution needs a card in the opponent\'s hand', () => {
  const g = duel([{ hand: ['Restructer Revolution'] }, { hand: [] }]);
  ok(!can(g, hand(g, 'Restructer Revolution')), 'not offered');
});
T('Smoke Grenade of the Thief does nothing under Imperial Order', () => {
  const g = duel([{ st: ['Smoke Grenade of the Thief'], m: [FILL] }, { hand: [FILL], st: [{ n: 'Imperial Order', pos: 'up' }] }]);
  const s = on(g, 0, 'Smoke Grenade of the Thief'); s.pos = 'up'; s.equipTo = on(g, 0, FILL).u; s.flags.smoke = s.equipTo; g.seq++;
  E.lib.destroy(g, [s], { by: 1 }); refresh(g); act(g, / end$/); run(g);
  ok(!g.log.some(l => /discarded/.test(l)), 'no discard');
});
T('Spiral Spear Strike: a defending Champion reflecting damage does not draw', () => {
  const g = duel([{ m: [FILL] }, { m: [{ n: 'Gaia the Dragon Champion', pos: 'def' }], st: [{ n: 'Spiral Spear Strike', pos: 'up' }] }]); g.turnNo = 3;
  attack(g, on(g, 0, FILL), on(g, 1, 'Gaia the Dragon Champion'));
  ok(g.p[0].lp < 8000 && !g.log.some(l => /B drew|activated Spiral/.test(l)), 'no draw');
});
T('White Ninja may destroy itself', () => {
  const g = duel([{ m: ['Kuriboh'] }, { m: [{ n: 'White Ninja', pos: 'set' }] }]); g.turnNo = 3;
  attack(g, on(g, 0, 'Kuriboh'), on(g, 1, 'White Ninja'));
  ok(inz(g, 1, 'gy', 'White Ninja'), 'its own effect destroyed it');
});

console.log(fails ? `\n${fails} failed` : '\nAll group C guards passed.');
process.exit(fails ? 1 : 0);
