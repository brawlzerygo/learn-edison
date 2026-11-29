// Guards for pool wave 2, cards group D (full-28 to full-34). node build/test_w2_d.js
const { E, C } = require('./load')();
const id = n => { const c = C.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
const FILL = 'Gene-Warped Warwolf';
function duel(board) {
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  return E.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board });
}
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const idle = (g, P = E) => { g.seq++; g.prompt = { ...g.prompt, opts: P.idleOpts(g) }; return g; };
const fld = (g, p, n) => E.fieldOf(g, p).find(c => E.name(c) === n);
const hnd = (g, n, p = 0) => g.p[p].hand.find(c => E.name(c) === n);
const offered = (g, c) => g.prompt.opts.some(o => o.key.startsWith('a:' + c.u + ':'));
const act = (g, re) => { const o = g.prompt.opts.find(o => re.test(o.key + ' ' + o.label)); if (!o) throw new Error(`no option ${re} in ${g.prompt.type}: ${g.prompt.opts.map(o => o.key).join(', ')}`); E.act(g, [o.key]); };
// answer everything until the open state; returns the yes/no questions asked. pick(pr) may return keys.
function run(g, pick) {
  const asked = [];
  for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle' && g.winner == null; i++) {
    const pr = g.prompt; if (pr.type === 'yesno') asked.push(pr.text);
    const k = pick && pick(pr);
    E.act(g, k ? [].concat(k) : pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key));
  }
  return asked;
}
const use = (g, c, pick) => { idle(g); act(g, new RegExp('^a:' + c.u + ':')); return run(g, pick); };
const attack = (g, a, t, pick) => { if (g.phase !== 'battle') { idle(g); act(g, /^bp /); run(g); } act(g, new RegExp('^atk:' + a.u + ':' + (t ? t.u : 'd') + ' ')); return run(g, pick); };
const endTurn = (g, pick) => { idle(g); act(g, /^end /); return run(g, pick); };
const pickU = c => pr => pr.type === 'pick' && pr.opts.filter(o => o.u === c.u).map(o => o.key)[0];
const inGY = (g, p, n) => g.p[p].gy.some(c => E.name(c) === n);

T('Dark Ruler', () => {
  const g = duel([{ turn: 3, m: ['Arcana Force EX - The Dark Ruler'], hand: ['Dark Hole'] }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  fld(g, 0, 'Arcana Force EX - The Dark Ruler').flags.arc = 'T'; use(g, hnd(g, 'Dark Hole'));
  ok(inGY(g, 0, 'Arcana Force EX - The Dark Ruler') && !!fld(g, 1, 'Skill Drain'), 'Dark Ruler: tails does nothing under Skill Drain');
});
T('Ghost Fog / Poison Cloud', () => {
  let g = duel([{ turn: 3, m: [FILL] }, { m: ['Cloudian - Ghost Fog'], st: [{ n: 'Dimensional Fissure', pos: 'up' }] }]);
  const w = fld(g, 0, FILL); attack(g, w, fld(g, 1, 'Cloudian - Ghost Fog'));
  ok(E.lib.ctr(w, 'fog') > 0, 'Ghost Fog: Fog Counters when it is banished instead');
  g = duel([{ turn: 3, m: [FILL] }, { m: ['Cloudian - Poison Cloud'], st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  attack(g, fld(g, 0, FILL), fld(g, 1, 'Cloudian - Poison Cloud'));
  ok(inGY(g, 0, FILL), 'Poison Cloud: its GY effect works under Skill Drain');
});
T('Core cards', () => {
  let g = duel([{ turn: 3, m: ["Koa'ki Meiru Sea Panther"], st: [{ n: 'Core Blaster', pos: 'up' }], hand: ['Book of Moon'] }, {}]);
  const k = fld(g, 0, "Koa'ki Meiru Sea Panther"), cb = fld(g, 0, 'Core Blaster'); cb.equipTo = k.u; cb.f30eqU = k.u;
  const asked = use(g, hnd(g, 'Book of Moon'), pickU(k));
  ok(!asked.some(t => /Core Blaster/.test(t)) && inGY(g, 0, 'Core Blaster'), 'Core Blaster: no return when the monster is turned face-down');
  g = duel([{ turn: 3, m: ["Koa'ki Meiru Sea Panther"], st: [{ n: 'Core Blaster', pos: 'up' }] }, { m: [{ n: 'Spirit of the Harp', pos: 'set' }] }]);
  const k2 = fld(g, 0, "Koa'ki Meiru Sea Panther"); fld(g, 0, 'Core Blaster').equipTo = k2.u;
  attack(g, k2, g.p[1].m[0]);
  ok(g.p[1].m.some(Boolean), 'Core Blaster: a face-down monster is not destroyed before it flips');
  g = duel([{ turn: 3, hand: ['Core Compression', "Iron Core of Koa'ki Meiru", "Koa'ki Meiru Sea Panther"] }, { m: ['Ceremonial Bell'] }]); idle(g);
  ok(!offered(g, hnd(g, 'Core Compression')), 'Core Compression: not while the hand is revealed');
  g = duel([{ turn: 3, st: ['Counter Gem'], gy: ['Crystal Beast Ruby Carbuncle'] }, {}]); idle(g);
  ok(!offered(g, g.p[0].st[0]), 'Counter Gem: not as the only card in the Spell & Trap Zone');
});
T('D - Time / Damage Condenser', () => {
  let g = duel([{ turn: 3, m: ['Elemental HERO Avian'], st: ['D - Time'], hand: ['Dark Hole'] }, {}]);
  ok(!use(g, hnd(g, 'Dark Hole')).some(t => /D - Time/.test(t)), 'D - Time: not with no Destiny HERO in the Deck');
  g = duel([{ turn: 3, m: ['Sangan'], st: ['Damage Condenser'], hand: ['Pot of Greed'] }, { m: [FILL] }]);
  ok(!attack(g, fld(g, 0, 'Sangan'), fld(g, 1, FILL)).some(t => /Damage Condenser/.test(t)), 'Damage Condenser: not with nothing to summon');
});
T('Diamond Dude', () => {
  const g = duel([{ turn: 3, m: ['Destiny HERO - Diamond Dude'], deckTop: [FILL, 'Pot of Greed'] }, { st: ['Divine Wrath'], hand: [FILL] }]);
  const dd = fld(g, 0, 'Destiny HERO - Diamond Dude'); use(g, dd);
  for (const e of g.f31dd) e.turn = g.turnNo;
  const wrath = g.p[1].st[0]; let wrathOffered = false; const h = g.p[0].hand.length;
  use(g, dd, pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + wrath.u + ':'))) wrathOffered = true; return null; });
  ok(!wrathOffered && g.p[0].hand.length === h + 2, 'Diamond Dude: the borrowed Spell is not a monster effect (no Divine Wrath)');
});
T('Northwemko', () => {
  const g = duel([{ turn: 3, m: ['Divine Grace - Northwemko', FILL] }, {}]); const n = fld(g, 0, 'Divine Grace - Northwemko'), w = fld(g, 0, FILL);
  n.flags.nw = [w.u]; E.lib.move(g, w, 'hand', { reason: 'effect' }); E.lib.ss(g, 0, w, 'atk'); g.seq++;
  ok(!E.lib.has(g, n, 'noEffectDestroy'), 'Northwemko: a selected card that left is let go');
});
T('Speeder', () => { ok(E.lib.scByName("Koa'ki Meiru Speeder").effs[1].each === true, 'Speeder: one activation for each Iron Core drawn'); });
T('Lucky Chance', () => {
  const g = duel([{ turn: 3, hand: ['Arcana Force I - The Magician'], st: [{ n: 'Lucky Chance', pos: 'up' }, { n: 'Second Coin Toss', pos: 'up' }] }, {}]);
  const seq = [0.1, 0.9]; g.rnd = () => seq.length ? seq.shift() : 0.5; const lc = g.p[0].st[0];
  idle(g); act(g, new RegExp('^ns:' + hnd(g, 'Arcana Force I - The Magician').u)); const h = g.p[0].hand.length;
  run(g, pr => pr.type === 'respond' ? (pr.opts.find(o => o.key.startsWith('a:' + lc.u + ':')) || {}).key || 'pass' : pr.type === 'choose' ? pr.opts[0].key : null);
  ok(g.p[0].hand.length === h, `Lucky Chance: the redone toss is the one compared (hand ${g.p[0].hand.length})`);
});
T('Lucky Cloud', () => {
  const g = duel([{ turn: 3, hand: ['Lucky Cloud'] }, {}]); use(g, hnd(g, 'Lucky Cloud'));
  g.f32cs = { turn: g.turnNo, n: [{ 'Cloudian - Acid Cloud': 2 }, {}] }; endTurn(g);
  ok(!g.log.some(l => /activated Lucky Cloud's effect/.test(l)) && g.p[0].hand.length === 3, 'Lucky Cloud: the draw starts no chain');
});
T('Mist Valley Shaman', () => {
  const g = duel([{ turn: 3, m: ['Mist Valley Shaman', FILL], st: [{ n: 'Degenerate Circuit', pos: 'up' }] }, {}]); idle(g);
  ok(!offered(g, fld(g, 0, 'Mist Valley Shaman')), 'Mist Valley Shaman: not under Degenerate Circuit');
});
T('Marine Dolphin', () => {
  const g = duel([{ turn: 3, m: ['Neo-Spacian Marine Dolphin'], hand: [FILL] }, { hand: ['Maju Garzett'] }]);
  use(g, fld(g, 0, 'Neo-Spacian Marine Dolphin'));
  ok(inGY(g, 1, 'Maju Garzett'), 'Marine Dolphin: "?" ATK in the hand is 0');
});
T('Thunder-Pegasus', () => {
  const g = duel([{ turn: 3, m: [FILL], gy: ['Phantom Beast Thunder-Pegasus'] }, { m: [FILL] }]); const w = fld(g, 0, FILL), peg = g.p[0].gy[0];
  peg.f33peg = { u: w.u, turn: g.turnNo }; w.flags.noBattleDestroy = true;
  E.lib.emit(g, { type: 'attack', a: fld(g, 1, FILL), t: w, p: 1 });
  ok(!w.flags.noBattleDestroy, 'Thunder-Pegasus: the protection does not carry over to a later attack');
});
T('Phantom Dragon', () => {
  let g = duel([{ turn: 3, m: [FILL, FILL, FILL, FILL, FILL], hand: ['Phantom Dragon'] }, {}]); idle(g);
  ok(!g.prompt.opts.some(o => o.key === 'ns:' + hnd(g, 'Phantom Dragon').u), 'Phantom Dragon: no Summon without 2 zones to lock');
  g = duel([{ turn: 3, m: ['Phantom Dragon'] }, {}]); g.seq++;
  ok(E.lib.lockedM(g, 0) && E.lib.lockedM(g, 0).size === 2, 'Phantom Dragon: 2 real Monster Zones are locked');
});
T('Psychic Jumper / Vaskii', () => {
  let g = duel([{ turn: 3, m: ['Psychic Jumper', 'Krebons'] }, { m: [FILL] }]); fld(g, 1, FILL).flags.cantBeTargeted = true; idle(g);
  ok(!offered(g, fld(g, 0, 'Psychic Jumper')), 'Psychic Jumper: both monsters are targets');
  g = duel([{ turn: 3, m: ['Marshmallon', 'Sheep Token'], hand: ['Reptilianne Vaskii'] }, {}]);
  for (const x of g.p[0].m.filter(Boolean)) E.lib.addMod(g, x, { set: 0, which: 'atk' }); g.p[0].m[0].flags.noTribute = true; idle(g);
  ok(!g.prompt.opts.some(o => o.key === 'sp:' + hnd(g, 'Reptilianne Vaskii').u), 'Vaskii: "can\'t be Tributed" monsters are not Tributed');
  g = duel([{ turn: 3, m: ['Reptilianne Vaskii'] }, {}]); idle(g);
  ok(offered(g, fld(g, 0, 'Reptilianne Vaskii')), 'Vaskii: may target itself');
});
T('Summon Reactor SK', () => {
  const g = duel([{ turn: 3, m: [FILL], hand: ['Sangan'] }, { m: ['Summon Reactor SK'] }]); idle(g);
  act(g, new RegExp('^ns:' + hnd(g, 'Sangan').u)); run(g);
  const sk = fld(g, 1, 'Summon Reactor SK'), a = attack(g, fld(g, 0, FILL), sk), b = attack(g, fld(g, 0, 'Sangan'), sk, pr => pr.type === 'yesno' ? 'n' : null);
  ok(a.some(t => /Summon Reactor/.test(t)) && !b.some(t => /Summon Reactor/.test(t)), 'Summon Reactor SK: negates one attack per turn');
});
T('Summoner of Illusions', () => {
  const g = duel([{ turn: 3, m: [{ n: 'Summoner of Illusions', pos: 'set' }, FILL], extra: ['Fiend Skull Dragon (Archfiend)'] }, {}]); idle(g);
  act(g, /^flip:/); run(g); endTurn(g);
  ok(!!fld(g, 0, 'Fiend Skull Dragon (Archfiend)'), 'Summoner of Illusions: Fiend Skull Dragon is not destroyed');
});
T('Supply', () => {
  const g = duel([{ turn: 3, m: [{ n: 'Supply', pos: 'set' }], gy: [FILL, FILL] }, { st: ['Mystical Space Typhoon', 'Mirror Force'] }]);
  for (const x of g.p[0].gy) x.f28fusMat = true; idle(g); let tn = -1;
  act(g, /^flip:/); run(g, pr => { if (pr.type === 'respond' && g.chain.length) tn = g.chain[0].t.length; return null; });
  ok(tn === 2, `Supply: the 2 monsters are targeted at activation (${tn})`);
});
T('Swift Samurai Storm', () => {
  const g = duel([{ turn: 3, m: ['The Six Samurai - Irou', 'The Six Samurai - Yariza'], st: [{ n: 'Swift Samurai Storm!', pos: 'up' }] }, {}]);
  const irou = fld(g, 0, 'The Six Samurai - Irou'), y = fld(g, 0, 'The Six Samurai - Yariza');
  E.lib.move(g, y, 'hand', { reason: 'effect' }); E.lib.emit(g, { type: 'dsEnd', a: irou, t: null });
  const a0 = E.lib.atk(g, irou); E.lib.ss(g, 0, y, 'atk'); const y0 = E.lib.atk(g, y); E.lib.emit(g, { type: 'dsEnd', a: irou, t: null });
  ok(E.lib.atk(g, y) === y0 + 300 && E.lib.atk(g, irou) === a0, 'Swift Samurai Storm!: a later Six Samurai gains after the next battle, once each');
});
T('Theinen', () => {
  const g = duel([{ turn: 3, hand: ['Theinen the Great Sphinx'], m: [FILL, FILL] }, {}]); const [a, b] = g.p[0].m;
  const mv = (c, n) => ({ type: 'move', c, destroyed: true, wasField: true, prevCtrl: 0, group: 999, snap: { name: n } });
  const e1 = mv(a, 'Andro Sphinx'), e2 = mv(b, 'Sphinx Teleia'); g.events.push(e1, e2);
  ok(E.lib.scByName('Theinen the Great Sphinx').effs[1].on(g, e1, hnd(g, 'Theinen the Great Sphinx')), 'Theinen: the names on the field count');
});
T('Thestalos', () => {
  const g = duel([{ turn: 3, m: [FILL], hand: ['Thestalos the Firestorm Monarch'], st: [{ n: 'Banisher of the Light', pos: 'up' }] }, { hand: [FILL] }]);
  g.p[0].st[0] = null; const b = g.p[0].deck[0]; b.id = id('Banisher of the Light'); E.lib.move(g, b, 'm', { pos: 'atk' });
  idle(g); act(g, new RegExp('^ns:' + hnd(g, 'Thestalos the Firestorm Monarch').u)); run(g, pr => pr.type === 'pick' && /Tribute/.test(pr.text) ? pr.opts.filter(o => o.u !== b.u)[0].key : null);
  ok(g.p[1].ban.length === 1 && g.p[1].lp === 8000, `Thestalos: no damage when the card is banished (LP ${g.p[1].lp})`);
});
T('Tribute Doll', () => {
  const g = duel([{ turn: 3, m: [FILL], hand: ['Tribute Doll', 'Dark Magician'] }, {}]); use(g, hnd(g, 'Tribute Doll'));
  const dm = fld(g, 0, 'Dark Magician'); ok(E.lib.forbid(g, { type: 'attack', c: dm }), 'Tribute Doll: the monster cannot attack');
  E.lib.move(g, dm, 'gy', { reason: 'effect' }); E.lib.ss(g, 0, dm, 'atk');
  ok(!E.lib.forbid(g, { type: 'attack', c: dm }), 'Tribute Doll: it may attack after coming back');
});
T('Turbo Synchron', () => {
  const g = duel([{ turn: 3, m: ['Turbo Synchron'], hand: ['Kuriboh'] }, { m: ['Luster Dragon'] }]);
  const asked = attack(g, fld(g, 0, 'Turbo Synchron'), fld(g, 1, 'Luster Dragon'), pr => pr.type === 'yesno' && /Defense/.test(pr.text) ? 'n' : null);
  ok(inGY(g, 0, 'Turbo Synchron') && !fld(g, 0, 'Kuriboh'), `Turbo Synchron: no summon once destroyed by battle (${asked.length} asked)`);
});
T('Tyrant Dragon', () => {
  const g = duel([{ turn: 3, m: ['Luster Dragon'], gy: ['Tyrant Dragon'], hand: ['Monster Reborn'] }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  use(g, hnd(g, 'Monster Reborn'), pr => pr.type === 'pick' && (pr.opts.find(o => /Tyrant/.test(o.label)) || {}).key);
  ok(!!fld(g, 0, 'Tyrant Dragon') && inGY(g, 0, 'Luster Dragon'), 'Tyrant Dragon: the Dragon is Tributed under Skill Drain');
});
T('Volcanic Slicer / Hammerer', () => {
  const g = duel([{ turn: 3, m: ['Volcanic Slicer'] }, {}]); attack(g, fld(g, 0, 'Volcanic Slicer'), null); act(g, /^endbp /); run(g); idle(g);
  ok(g.phase === 'main2', 'in Main Phase 2');
  ok(!offered(g, fld(g, 0, 'Volcanic Slicer')), 'Volcanic Slicer: not after it attacked');
});
T('Volcanic Queen', () => {
  let g = duel([{ turn: 3, m: [FILL, FILL, FILL, FILL, FILL], hand: ['Volcanic Queen'] }, { m: [FILL] }]); idle(g);
  const q = hnd(g, 'Volcanic Queen'), sp = g.prompt.opts.find(o => o.key === 'sp:' + q.u);
  ok(!!sp, 'Volcanic Queen: offered with your zones full');
  if (sp) { E.act(g, [sp.key]); run(g); idle(g); ok(q.ctrl === 1 && q.zone === 'm' && E.lib.forbid(g, { type: 'ns', p: 0, c: g.p[0].m[0] }), 'Volcanic Queen: on their field, and your Normal Summon is locked'); }
  g = duel([{ turn: 3, m: ['Volcanic Queen', FILL] }, { st: [{ n: 'Mask of Restrict', pos: 'up' }] }]); endTurn(g);
  ok(g.p[0].lp === 7000, `Volcanic Queen: 1000 damage under Mask of Restrict (LP ${g.p[0].lp})`);
});
T('XY-Dragon Cannon / XZ-Tank Cannon', () => {
  const g = duel([{ turn: 3, ban: ['XY-Dragon Cannon'] }, { st: [{ n: 'Mirror Force', pos: 'up' }] }]); const x = g.p[0].ban[0]; idle(g);
  E.lib.emit(g, { type: 'none' });
  ok(!E.lib.forbid(g, { type: 'ss', c: x, how: 'special', p: 0 }), 'XY-Dragon Cannon: a banished one can come back');
  const up = g.p[1].st[0]; const r = E.lib.scByName('XZ-Tank Cannon').effs[1].res(g, x, 0, { t: [up] }); while (!r.next().done);
  ok(up.zone === 'st', 'XZ-Tank Cannon: a target now face-up is not destroyed');
});
T('Yubel', () => {
  let g = duel([{ turn: 3, m: ['Yubel', FILL] }, { st: [{ n: 'Mask of Restrict', pos: 'up' }] }]); endTurn(g, pr => pr.type === 'yesno' ? 'n' : null);
  ok(!fld(g, 0, 'Yubel') && !!fld(g, 0, FILL), 'Yubel: destroyed at the End Phase under Mask of Restrict');
  g = duel([{ turn: 3, m: ['Yubel - The Ultimate Nightmare'] }, { m: [FILL] }]); const w = fld(g, 1, FILL); w.owner = 0;
  attack(g, fld(g, 0, 'Yubel - The Ultimate Nightmare'), w);
  ok(g.p[1].lp < 8000,`Ultimate Nightmare: works on your monster the opponent controls (LP ${g.p[1].lp})`);
});

console.log(fails ? `\n${fails} failed` : '\nAll pool wave 2 group D guards passed.');
process.exit(fails ? 1 : 0);
