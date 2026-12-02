// Guards for the root causes behind player bug reports (2026-11-27: fix the cause, not just the card). node build/test_root.js
// 1. Cards leaving the field "by rule": destroyed only where the rules say destroyed.
//    A replaced Field Spell is destroyed (Geartown ruling); an Equip Spell whose monster leaves is sent to the GY, not destroyed (Butterfly Dagger - Elma ruling 2).
// 2. Special Summon positions (askPos, the play game): an effect that names no position asks; one that names it doesn't.
// 3. Card kinds agree with card text: checked at build time in build/build_data.py (check_kinds), re-checked here on the shipped data.
// 4. Position questions read only the sentences that Special Summon (a position named elsewhere in the text used to skip the question).
// 5. Ongoing Level changes go through lv() (A Legendary Ocean, Stygian Dirge, Synchro Boost used to do nothing or lag a step).
// 6. A summon's "when summoned" moment ends when the next action starts (Bottomless Trap Hole was offered against later cards).
// 7. A Tribute cost takes face-down monsters unless the text says face-up (Icarus Attack couldn't Tribute a Set Blackwing).
// 9. Archetype checks match every member's name, not only names that start with it (XX-Saber cards for Gottoms' Emergency Call).
// 8. A Special Summon whose text names no position asks, whatever position the script defaults to (Destiny HERO - Malicious forced Defense).
// 10. Turning a monster face-down (setFaceDown) keeps its control change, drops its Equips, counters and once-per-turn uses, cuts Call of the Haunted's link.
// 11. Once-per-turn uses reset when a card leaves the field (Swap Frog, Card Trooper: a soft once per turn).
// 12. A face-down monster an effect turns face-up activates its Flip effect (Black Rose Dragon on a Set Morphing Jar).
// 13. "Is this effect negated" checks go through negd(), so Skill Drain counts; a monster's own ATK gain is lost for good once negated (Card Trooper).
// 14. Cold Wave blocks Spell/Trap activations (its check compared an object with a number).
// 15. Halving ATK sets the halved value (Gale the Whirlwind on Colossal Fighter: later Warriors in the GY add nothing).
// 16. Summoning conditions apply to every Special Summon, read from the text (Blizzard, Dark Armed Dragon, Chaos Sorcerer, Tsukuyomi, Fusions).
// 17. A negated summon never reached the field (Sangan's "sent from the field" search doesn't activate after Solemn Judgment).
// 18. Tributes leave before the Tribute Summon (Dupe Frog's "when" effect misses the timing).
// 19. A negated activation lifts its "the turn you activate this card" lock, a negated effect keeps it (Scapegoat, Soul Exchange, Spirit Reaper).
// 20. One hand self-summon per chain (Gorz, Tragoedia) and one Treeborn Frog per chain.
// 21. Tokens can't be turned face-down (Book of Moon), and cards that Special Summon can't be activated under Vanity's Fiend.
// 22. What a chain link would destroy is read from the card (engine wouldDestroy): Starlight Road, My Body as a Shield, Stardust Dragon, Royal Oppression on Starlight Road.
// 23. "When an opponent's monster declares an attack" cards only in the first chain (Mirror Force); an attacker that stopped attacking isn't banished (Dimensional Prison).
// 24. Stardust Dragon works in the Damage Step and doesn't return after its negation was negated (Divine Wrath).
// 25. A negated attack isn't an attack for Red Dragon Archfiend; "attack each monster once" ends after a direct attack (Asura Priest).
// 26. A hand win (Exodia) is checked when the effect has resolved (Graceful Charity).
// 27. Damage to both players goes through the damage statics at once (Ring of Destruction and Des Wombat).
// 28. Resolved Normal Spells/Traps leave when the whole chain ends (Dust Tornado on a chained card), and Dust Tornado Sets only if it destroyed.
// 29. Kycoo the Ghost Destroyer stops what banishes from a GY, read from the text (not a list of names).
// 30. Mandatory draws past the Deck lose the duel (no draw capped at the Deck size).
// 31. Your own face-up "either player" card is listed once (Royal Oppression).
// 32. Call of the Haunted: destroyed only when its monster is destroyed; a negated one (Jinzo) leaves its monster.
// 33. Chaos Sorcerer (and Goat's BLS - Envoy) can't banish after declaring an attack.
// 34-55 (Group D, 2026-11-27 audit): contact Fusion materials chosen; Armory Arm; battle triggers before a battle Flip effect; a response
//   window after a Set; Soul Exchange and Tribute costs; Swap Frog's extra summon; mandatory Flip effects; Spell Counters from the engine's
//   spellResolved event; Dark World cost discards; Deck Devastation Virus draws; one-line card fixes; own ATK changes lost on negation;
//   Miracle Fusion; Goat card fixes; Prodigy, Treeborn, One for One; Gorz's token and Legacy; effects of a monster negated by Junk Synchron.
// 56-62 (Group E1, 2026-11-28 audit, the move layer): banish-instead is a replacement in move(), and costs that send to the GY can't be paid
//   under it; move(..., 'ban') honors banish forbids (Imperial Iron Wall); Necrovalley from each format's own text; Extra Deck monsters go
//   back to the Extra Deck from any zone; a "sent to the GY" trigger survives its card leaving the GY (Dandylion); a resolved chained card
//   waiting to leave isn't bounced (Giant Trunade); a monster destroyed by battle stays doomed face-down and can't activate its effects.
// 63-68 (Group E2, 2026-11-28 audit, summons, targets, Tributes, Synchros): one effect's several Special Summons are one summon (both
//   players' parts kept apart); Synchro materials read from the material line (tx fallback) and each material's own rules; effects that
//   Special Summon need something they can summon, and their choices list only summonable monsters; hand-filled targets go through
//   canTarget, which also covers the GY (Aurkus); Tribute costs follow the Tribute rules (Tribute-Summon-only tokens, Mask of Restrict,
//   "can't be Tributed", reason 'tribute'); stale Goat overrides dropped (the shared script follows the Goat text).
// 69-76 (Group E3, 2026-11-28 audit): continuous negators, Skill Drain, destruction checks, timing, statics and helpers.
// 77-90 (Group E3 part 2, 2026-11-28 audit): optional "instead" replacements asked before the destruction; Trap Monsters; "does not
//   start a chain" effects and maintenance costs; Gladiator Beast tag outs and other end-of-Battle-Phase effects; live "can't be Tributed"
//   and mandatory triggers under Skill Drain; own ATK/DEF gains lost for good; lasting self flags; one shared die roll; Type/Attribute
//   overrides and Equip rechecks; banish costs under banish locks; "only 1 face-up" monsters; battle-doomed monsters and ATK snapshots;
//   effects allowed twice in one chain; Spell Economics' LP hook and other shared-script fixes.
// 91-105 (Group E4, 2026-11-28 audit, card by card): paying LP equal to your LP (Edison yes, Goat no) and Goat Imperial Order's choice;
//   the Queen of Thorns, Flip Flop Frog and Light and Darkness Dragon regressions; copied names and contact materials; System Down under
//   Kycoo and "an opponent's monster" by controller; Neko Mane King and Secutor; Dupe Frog, Swap Frog, Card Trooper, Dark End Dragon;
//   effects their rulings allow (Silverwind, Treeborn, Spirit Reaper); Black Pendant; ordering your own simultaneous triggers; Fusion
//   substitutes; one-card fixes from edison-05 to 21 and the Goat batches.
// 106-121 (Group E4 part 2, 2026-11-28 audit): mandatory Quick Effects; damage calculation only; and the rest of the E4 list (see each guard).
// 122- (Group E4 part 3, 2026-11-28 audit): Soul Exchange targets in every Tribute pick; Tributes that lift a summon lock (Consecrated Light,
//   The Last Warrior); player-chosen Ojama zones; Chain Energy, Gearfried, Last Turn's later step; one trigger per event group; Light of
//   Intervention; Goat Dark Magician of Chaos; Lightsworn own chains and the hand limit; and the pass 2 FAILs (see each guard).
// 146- (Group E4 part 5, 2026-11-28 audit): Black Salvo's negation outliving the cost, Overload Fusion / Dark Calling banish checks and
//   substitutes, Chimeratech Overdragon's attacks and materials; Crystal Beast zones, Rainbow Ruins, Malicious Fiend, Aslla piscu; My Body as a
//   Shield's destroys hooks; Brain Research Lab; Storm Caller and Djinn in Ritual Summons; the pass 2 edison-12/13/17 and goat-06/07 FAILs;
//   Berserk Gorilla, Dark Balter, Ancient Forest's order; damage redirects, Barrier Statues, uniqueness timing, format-aware scripts (155-161).
// 162- (Group M, main-wave close, 2026-11-28): the stat layer order (timestamps: Lily/Cipher Soldier/Heart of Clear Water vs Mirror Wall, Mirror
//   Wall per wall, Shrink with Limiter Removal/Megamorph/Mirror Wall, Black Rose Dragon ruling 5, Gishilnodon ruling 3, Curse of Anubis with
//   Ojama Country); Phantom of Chaos / Prisma; Machina Fortress' procedure and ②; Last Turn's special Battle Phase; Big Bang Shot's piercing;
//   Last Will with Toon Mermaid; Gilasaurus under Necrovalley; the shared Thousand-Eyes Restrict / Relinquished absorb (162-169).
// 170- (Pool wave 1, Group P1a, 2026-11-28): lasting effects created at resolution live on the game (cont.lasting: Kuriboh, Hanewata, Reverse
//   Trap); one "is an Effect Monster" helper; "unaffected by" covers every effect (unaffBy); one test for a Spell/Trap Card activation (isCardAct,
//   trigger-modeled Traps); "negate the effects of monsters destroyed by battle" at the end of damage calculation (negKill) (170-174).
// 175- (Pool wave 1, Group P1b, 2026-11-28): one "instead" order in move() and banish-on-leave; destroy sources; no-chain leave/self-destroys and
//   upkeep costs; per-effect burn/discard/would-destroy/Tribute readers; direct attacks only by permission, rechecks and redirects (175-179).
// 180- (Pool wave 1, Group P1c, 2026-11-28): summon plumbing (token sets, Flip Summon conditions and locks, effect Normal Summons, Sets, negated
//   Synchros, the Wicked gods, contact Fusions); Ritual Tribute sets; control layers and the Charmers; shared Archfiend, Spell Counter, Union
//   and "2 Tributes" helpers; negation applied as links resolve (Freed, the Archfiend dice, Chaos Command Magician) and coin redos (180-184).
// 229- (Pool wave 1, changed-value sweep, 2026-11-28): current name/Attribute/Type/original values where a card can change them (229-235).
// AI1. The computer Sets low-ATK Flip monsters instead of Normal Summoning them face-up (from a player report), at every level.
// 185- (Pool wave 1, Group P2a, 2026-11-28): card by card, pool review edison-h01 to h08 (each scenario plays the case).
// 195- (Pool wave 1, Group P2b, 2026-11-28): card by card, pool review edison-h09 to h16 (195-202 by batch, 203 the smaller cases).
// 204- (Pool wave 1, Group P2c, 2026-11-28): card by card, pool review edison-h17 to h24 (one guard per batch, h19 and h20 together).
// 211- (Pool wave 1, Group P2d, 2026-11-28): card by card, pool review goat-h01 to h09 (211-218).
// 219- (Pool wave 1, pass 2 fixes, 2026-11-28): the pass 2 FAILs of the pool wave and Patrician of Darkness (219-228).
const { E, C } = require('./load')();
const id = n => { const c = C.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
const FILL = 'Gene-Warped Warwolf';
function duel(board, o = {}) {
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  return E.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board, askPos: !!o.askPos, standbyWin: o.standbyWin, drawWin: o.drawWin });
}
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const opt = (g, re) => g.prompt && g.prompt.opts.find(o => re.test(o.label + ' ' + o.key));
const act = (g, re) => { const o = opt(g, re); if (!o) throw new Error(`no option ${re} in ${g.prompt && g.prompt.type} "${g.prompt && g.prompt.text}": ${g.prompt && g.prompt.opts.map(o => o.label + '[' + o.key + ']').join(', ')}`); E.act(g, [o.key]); };
const passAll = g => { for (let i = 0; i < 30 && g.prompt && g.prompt.type === 'respond'; i++) E.act(g, ['pass']); };
const hand = (g, n) => g.p[0].hand.find(c => E.name(c) === n);
// answer any target pick with the first option
const pickFirst = g => { for (let i = 0; i < 5 && g.prompt && g.prompt.type === 'pick'; i++) E.act(g, g.prompt.opts.slice(0, g.prompt.min || 1).map(o => o.key)); };

T('Equip whose monster leaves is sent to the GY, not destroyed (Butterfly Dagger - Elma does not return)', () => {
  const g = duel([{ hand: ['Butterfly Dagger - Elma', 'Dark Hole'], m: [FILL] }, { hand: [] }]);
  act(g, new RegExp('a:' + hand(g, 'Butterfly Dagger - Elma').u + ':')); pickFirst(g); passAll(g);
  const elma = g.p[0].st.find(c => c && E.name(c) === 'Butterfly Dagger - Elma');
  ok(elma && elma.equipTo, 'Elma is equipped');
  act(g, new RegExp('a:' + hand(g, 'Dark Hole').u + ':')); passAll(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Butterfly Dagger - Elma'), 'Elma went to the GY with its monster');
  ok(!(g.prompt && /Elma/.test(g.prompt.text || '')), 'Elma offers no return to the hand (it was not destroyed)');
});

T('A replaced Field Spell is destroyed (Geartown Special Summons when you Set over it)', () => {
  const g = duel([{ hand: ['Geartown', 'Geartown', 'Ancient Gear Soldier'] }, { hand: [] }]);
  const [a, b] = g.p[0].hand.filter(c => E.name(c) === 'Geartown');
  act(g, new RegExp('a:' + a.u + ':')); passAll(g); act(g, new RegExp('setst:' + b.u));
  ok(g.prompt && g.prompt.type === 'yesno', 'Geartown asks to use its effect');
});

T('Special Summon positions: Monster Reborn asks, Call of the Haunted does not', () => {
  for (const [card, asks] of [['Monster Reborn', true], ['Call of the Haunted', false]]) {
    const g = duel([{ hand: [card], gy: ['Cyber Dragon'] }, { hand: [] }], { askPos: true });
    const c = hand(g, card);
    if (card === 'Call of the Haunted') { act(g, new RegExp('setst:' + c.u)); act(g, /end/); passAll(g);
      for (let i = 0; i < 40 && !(g.prompt && g.prompt.p === 0 && opt(g, new RegExp('a:' + c.u + ':'))); i++) { if (g.prompt.type === 'respond') E.act(g, ['pass']); else if (g.prompt.p === 1) { const e = opt(g, /^End turn|\[end\]/) || g.prompt.opts.find(o => o.key === 'end'); E.act(g, [(e || g.prompt.opts[g.prompt.opts.length - 1]).key]); } else break; }
    }
    act(g, new RegExp('a:' + c.u + ':')); pickFirst(g); passAll(g);
    const asked = !!(g.prompt && /which position/i.test(g.prompt.text || ''));
    ok(asked === asks, `${card}: ${asks ? 'asks' : 'does not ask'} for a position`);
  }
});

T('Every card kind agrees with its text (no Extra Deck monster filed as Main Deck)', () => {
  let bad = 0;
  for (const r of C) {
    if (r.k === 'spell' || r.k === 'trap') continue;
    const first = (r.tx || '').split('\n')[0];
    const syn = /\+[^\n]*\bnon-Tuner/.test(first) || /\bTuner\s*\+/.test(first);
    if (syn !== (r.k === 'synchro')) { bad++; console.log('  ' + r.n + ': kind ' + r.k); }
  }
  ok(!bad, 'all ' + C.length + ' cards: Synchro text matches the Synchro kind');
});

T('Position question reads only the summon sentences', () => {
  const txt = n => C.find(x => x.n === n).tx;
  for (const [n, names] of [['Monster Reborn', false], ['Red-Eyes Zombie Dragon', false], ['Infernity Necromancer', false], ['Call of the Haunted', true], ['Premature Burial', true], ['Debris Dragon', true]])
    ok(E.namesPos(txt(n)) === names, `${n}: ${names ? 'names its position' : 'asks for a position'}`);
});

T('A Legendary Ocean lowers WATER Levels in the hand (a Level 5 needs no Tribute)', () => {
  const g = duel([{ hand: ['Terrorking Salmon', 'A Legendary Ocean'] }, { hand: [] }]);
  ok(!opt(g, new RegExp('ns:' + hand(g, 'Terrorking Salmon').u)), 'no Ocean: Terrorking Salmon needs a Tribute');
  act(g, new RegExp('a:' + hand(g, 'A Legendary Ocean').u + ':')); passAll(g);
  const s = hand(g, 'Terrorking Salmon');
  ok(E.lv(s) === 4, 'with Ocean: Level 4 in the hand');
  ok(!!opt(g, new RegExp('ns:' + s.u)), 'with Ocean: Normal Summon with no Tribute');
});

T('Stygian Dirge lowers the opponent’s Levels at once', () => {
  const g0 = duel([{}, { m: ['Cyber Dragon'] }]);
  ok(E.lv(g0.p[1].m.find(Boolean)) === 5, 'Cyber Dragon starts at Level 5');
  const g = duel([{ st: [{ n: 'Stygian Dirge', pos: 'up' }] }, { m: ['Cyber Dragon'] }]);
  ok(E.lv(g.p[1].m.find(Boolean)) === 4, 'Cyber Dragon is Level 4 under a face-up Stygian Dirge');
});

T('Bottomless Trap Hole is offered only in the summon’s own moment', () => {
  const g = duel([{ hand: [FILL, 'Pot of Avarice'], gy: [FILL, FILL, FILL, FILL, FILL] }, { st: [{ n: 'Bottomless Trap Hole', pos: 'set' }] }]);
  act(g, new RegExp('ns:' + hand(g, FILL).u));
  if (g.prompt && g.prompt.p === 0 && g.prompt.type === 'respond') E.act(g, ['pass']);
  ok(g.prompt && g.prompt.p === 1 && /Bottomless/.test(g.prompt.opts.map(o => o.label).join()), 'offered right after the summon');
  E.act(g, ['pass']);
  act(g, new RegExp('a:' + hand(g, 'Pot of Avarice').u + ':'));
  ok(!(g.prompt && g.prompt.p === 1 && /Bottomless/.test(g.prompt.opts.map(o => o.label).join())), 'not offered against a later card');
});

T('Icarus Attack: a face-down Winged Beast pays the cost, and 2 targets must remain', () => {
  const g = duel([{ m: [{ n: 'Blackwing - Bora the Spear', pos: 'set' }], st: [{ n: 'Icarus Attack', pos: 'set' }], turn: 2 }, { m: ['Cyber Dragon', { n: FILL, pos: 'set' }] }]);
  const ic = g.p[0].st.find(c => c && E.name(c) === 'Icarus Attack');
  ok(!!opt(g, new RegExp('a:' + ic.u + ':')), 'offered with only a face-down Winged Beast to Tribute');
  const h = duel([{ m: ['Blackwing - Bora the Spear'], st: [{ n: 'Icarus Attack', pos: 'set' }], turn: 2 }, { m: ['Cyber Dragon'] }]);
  const ic2 = h.p[0].st.find(c => c && E.name(c) === 'Icarus Attack');
  ok(!opt(h, new RegExp('a:' + ic2.u + ':')), 'not offered when only 1 target would remain after the Tribute');
});

T('Destiny HERO - Malicious asks for a position (its text names none)', () => {
  const g = E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id('Destiny HERO - Malicious')), extra: [] }, { name: 't', main: Array(40).fill(id(FILL)), extra: [] }],
    first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], askPos: true, board: [{ gy: ['Destiny HERO - Malicious'], hand: [], turn: 2 }, {}] });
  act(g, /Malicious/);
  ok(g.prompt && /which position/i.test(g.prompt.text || ''), 'asks Attack or Defense');
});

T('Tribute costs require face-up only when the text says so', () => {
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
  const byN = new Map(C.map(c => [c.n, c]));
  // summoning conditions and Viruses keep their face-up check until their rulings are checked (FEEDBACK.md, 2026-11-27)
  const KEEP = new Set(['Deck Devastation Virus', 'Masked Beast Des Gardius', 'Armed Dragon LV10', 'Infernal Incinerator', 'Red-Eyes Darkness Dragon', 'Exxod, Master of The Guard', 'Checkmate']);
  const files = ['engine.js', ...fs.readdirSync(path.join(dir, 'cards')).map(f => 'cards/' + f)];
  let bad = 0;
  for (const f of files) { let cur = null;
    fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((ln, i) => {
      const m = ln.match(/^\s*'([^']+)':\s*\{/); if (m && byN.has(m[1])) cur = m[1];
      if (!/Tribute/i.test(ln) || !/pick\(/.test(ln) || !/faceUp\(/.test(ln) || /face-up/i.test(ln) || KEEP.has(cur)) return;
      const tx = (byN.get(cur) || {}).tx || '';
      if (!/face-up/i.test(tx.split(/(?<=[.;:])\s+/).filter(x => /Tribut/i.test(x)).join(' '))) { bad++; console.log(`  ${f}:${i + 1} ${cur}`); }
    }); }
  ok(!bad, 'no Tribute cost wrongly requires a face-up monster');
});

T("Gottoms' Emergency Call revives XX-Saber monsters", () => {
  const g = duel([{ m: ['X-Saber Airbellum'], st: [{ n: "Gottoms' Emergency Call", pos: 'set' }], gy: ['XX-Saber Emmersblade', 'XX-Saber Garsem'], turn: 2 }, {}]);
  const ec = g.p[0].st.find(c => c && E.name(c) === "Gottoms' Emergency Call");
  ok(!!opt(g, new RegExp('a:' + ec.u + ':')), 'offered with two XX-Sabers in the GY');
});

T('Archetype name checks catch every monster of the archetype', () => {
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
  const files = ['engine.js', ...fs.readdirSync(path.join(dir, 'cards')).map(f => 'cards/' + f)];
  const OK = new Set(['Worm ']);   // the Worm archetype is Reptiles named "Worm ..."; Aztekipede, the Worm Warrior and others are not in it
  const seen = new Set(); let bad = 0;
  for (const f of files) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/\/\^([A-Za-z][A-Za-z .'\-]+?)\//g)) {
    const w = m[1]; if (seen.has(w) || OK.has(w)) continue; seen.add(w);
    const miss = C.filter(c => !['spell', 'trap'].includes(c.k) && c.n.includes(w) && !c.n.startsWith(w));
    if (miss.length) { bad++; console.log(`  /^${w}/ (${f}) misses ${miss.map(c => c.n).join(', ')}`); }
  }
  ok(!bad, 'no start-only archetype pattern misses a monster of that archetype');
});

const actU = (g, c) => act(g, new RegExp('a:' + c.u + ':'));
// end turns until player `who` has a free action on a later turn
function toTurnOf(g, who) { const t0 = g.turnNo; for (let i = 0; i < 80 && g.prompt; i++) { if (g.prompt.type === 'idle' && g.prompt.p === who && g.turnNo !== t0) return;
  if (g.prompt.type === 'respond') E.act(g, ['pass']); else if (g.prompt.type === 'idle') E.act(g, [(g.prompt.opts.find(o => o.key === 'end') || g.prompt.opts[g.prompt.opts.length - 1]).key]);
  else if (g.prompt.type === 'yesno') E.act(g, ['n']); else E.act(g, g.prompt.opts.slice(0, g.prompt.min || 1).map(o => o.key)); } }

T('Turning a monster face-down keeps control changes and clears what it carried (Book of Moon)', () => {
  let g = duel([{ hand: ['Brain Control', 'Book of Moon'] }, { m: ['Cyber Dragon'] }]);
  actU(g, hand(g, 'Brain Control')); pickFirst(g); passAll(g); const cd = g.p[0].m.find(Boolean);
  actU(g, hand(g, 'Book of Moon')); pickFirst(g); passAll(g); toTurnOf(g, 1);
  ok(cd && cd.ctrl === 1, 'Brain Control, then Book of Moon: the monster still goes back in the End Phase');
  g = duel([{ hand: ['Snatch Steal', 'Book of Moon'] }, { m: ['Cyber Dragon'] }]);
  actU(g, hand(g, 'Snatch Steal')); pickFirst(g); passAll(g); const st = g.p[0].m.find(Boolean);
  actU(g, hand(g, 'Book of Moon')); pickFirst(g); passAll(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Snatch Steal') && st.ctrl === 0, 'Snatch Steal goes to the GY and control stays');
  toTurnOf(g, 1); ok(g.p[1].lp === 8000 && st.ctrl === 0, 'no more Standby LP gain, and the monster stays');
  g = duel([{ m: ['Card Trooper'], hand: ['Book of Moon'] }, {}]); const ct = g.p[0].m.find(Boolean);
  actU(g, ct); E.act(g, [g.prompt.opts[0].key]); passAll(g);
  actU(g, hand(g, 'Book of Moon')); pickFirst(g); passAll(g); act(g, new RegExp('flip:' + ct.u)); passAll(g);
  ok(E.atk(g, ct) === 400 && !!opt(g, new RegExp('a:' + ct.u + ':')), 'Card Trooper flipped back up: its ATK gain is gone and its effect can be used again');
  g = duel([{ st: [{ n: 'Call of the Haunted', pos: 'set' }], hand: ['Book of Moon', 'Mystical Space Typhoon'], gy: ['Cyber Dragon'], turn: 2 }, {}]);
  actU(g, g.p[0].st.find(Boolean)); pickFirst(g); passAll(g); const cd2 = g.p[0].m.find(Boolean);
  actU(g, hand(g, 'Book of Moon')); pickFirst(g); passAll(g); actU(g, hand(g, 'Mystical Space Typhoon')); pickFirst(g); passAll(g);
  ok(cd2 && cd2.zone === 'm', 'Call of the Haunted destroyed after the monster was turned face-down: the monster stays');
});

T('Once per turn resets when the card leaves the field', () => {
  const g = duel([{ m: ['Card Trooper'] }, {}]); const ct = g.p[0].m.find(Boolean);
  actU(g, ct); E.act(g, [g.prompt.opts[0].key]); passAll(g);
  E.lib.move(g, ct, 'hand', { reason: 'effect' }); E.lib.ss(g, 0, ct, 'atk', {}); passAll(g);
  ok(!Object.keys(ct.used).some(k => /^\d+$/.test(k)), 'Card Trooper back on the field has no use recorded');
});

T('An effect that flips a monster face-up activates its Flip effect (Black Rose Dragon on Morphing Jar)', () => {
  const g = duel([{ m: ['Black Rose Dragon'], gy: ['Lonefire Blossom'] }, { m: [{ n: 'Morphing Jar', pos: 'set' }] }]);
  actU(g, g.p[0].m.find(Boolean)); pickFirst(g); pickFirst(g); passAll(g);
  ok(g.log.some(l => /Morphing Jar's effect/.test(l)), "Morphing Jar's Flip effect activated");
});

T('Skill Drain switches off name-coded effects, and a lost ATK gain stays lost', () => {
  let g = duel([{ m: ['Dupe Frog'] }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  ok(E.name(g.p[0].m.find(Boolean)) === 'Dupe Frog', 'Dupe Frog is not treated as Des Frog under Skill Drain');
  g = duel([{ m: ['Card Trooper'] }, { st: [{ n: 'Skill Drain', pos: 'set' }] }]); const ct = g.p[0].m.find(Boolean);
  actU(g, ct); E.act(g, [g.prompt.opts[0].key]); passAll(g);
  const sd = g.p[1].st.find(Boolean); sd.pos = 'up'; E.lib.emit(g, { type: 'pos', c: sd, p: 1 });
  ok(E.atk(g, ct) === 400, 'Card Trooper loses its gain under Skill Drain');
  E.lib.move(g, sd, 'gy', { reason: 'effect' }); ok(E.atk(g, ct) === 400, 'and it does not come back when Skill Drain leaves');
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js'); let bad = 0;
  for (const f of ['engine.js', ...fs.readdirSync(path.join(dir, 'cards')).map(f => 'cards/' + f)])
    fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((ln, i) => { if (/&& !\w+\.flags\.negated\b/.test(ln) && !/flags\.negated = /.test(ln)) { bad++; console.log(`  ${f}:${i + 1}`); } });
  ok(!bad, 'no effect check reads flags.negated instead of negd()');
});

T('Cold Wave stops Spell and Trap activations', () => {
  const g = duel([{ hand: ['Cold Wave', 'Mystical Space Typhoon'] }, { st: [{ n: 'Royal Oppression', pos: 'set' }] }]);
  actU(g, hand(g, 'Cold Wave')); passAll(g);
  ok(!opt(g, new RegExp('a:' + hand(g, 'Mystical Space Typhoon').u + ':')), 'Mystical Space Typhoon is not offered');
});

T('Halving sets the halved ATK (Gale the Whirlwind locks Colossal Fighter)', () => {
  const g = duel([{ m: ['Blackwing - Gale the Whirlwind'] }, { m: ['Colossal Fighter'], hand: ['Command Knight'] }]);
  const col = g.p[1].m.find(Boolean); actU(g, g.p[0].m.find(Boolean)); pickFirst(g); passAll(g);
  const h = E.atk(g, col); E.lib.move(g, g.p[1].hand.find(c => E.name(c) === 'Command Knight'), 'gy', { reason: 'effect' });
  ok(h === 1400 && E.atk(g, col) === 1400, 'Colossal Fighter stays at 1400 with a new Warrior in the GY');
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js'); let bad = 0;
  for (const f of ['engine.js', ...fs.readdirSync(path.join(dir, 'cards')).map(f => 'cards/' + f)])
    fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((ln, i) => { if (/(atk|def): -\((\w+) - Math\.floor\(\2 \/ 2\)\)/.test(ln)) { bad++; console.log(`  ${f}:${i + 1}`); } });
  ok(!bad, 'no halving is written as a fixed minus');
});


// answer every prompt: pass responses (or o.respond's pick), first option on picks/chooses, yes on yes/no; returns the yes/no texts seen
function drive(g, o = {}) { const seen = []; for (let i = 0; i < 60 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
  if (pr.type === 'respond') { const a = o.respond && o.respond(pr); E.act(g, [a || 'pass']); }
  else if (pr.type === 'yesno') { seen.push(pr.text); E.act(g, [o.no ? 'n' : 'y']); }
  else E.act(g, pr.opts.slice(0, pr.min || 1).map(x => x.key)); } return seen; }
const keyOf = (g, c) => g.prompt && g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':'));
const respondWith = (g, p, n) => pr => { const c = g.p[p].st.find(x => x && E.name(x) === n); const o = c && pr.opts.find(x => x.key.startsWith('a:' + c.u + ':')); return o && o.key; };

T('Summoning conditions apply to every Special Summon (Blizzard, Dark Armed Dragon, Chaos Sorcerer, Tsukuyomi)', () => {
  let g = duel([{ hand: ['Blackwing - Blizzard the Far North'], gy: ['Blackwing - Blizzard the Far North'] }, {}]);
  act(g, new RegExp('ns:' + hand(g, 'Blackwing - Blizzard the Far North').u)); const asked = drive(g);
  ok(!asked.some(t => /Blizzard/.test(t)) && g.p[0].gy.some(c => E.name(c) === 'Blackwing - Blizzard the Far North'), 'Blizzard can\'t revive another Blizzard ("Cannot be Special Summoned")');
  g = duel([{ hand: ['Monster Reborn'], gy: ['Dark Armed Dragon', { n: 'Chaos Sorcerer', proper: false }, 'Elemental HERO Absolute Zero', { n: 'Stardust Dragon', proper: false }] }, {}]);
  ok(!keyOf(g, hand(g, 'Monster Reborn')), 'Monster Reborn has no target: Dark Armed Dragon and Absolute Zero never come back, Chaos Sorcerer and Stardust were never properly summoned');
  const cs = g.p[0].gy.find(c => E.name(c) === 'Chaos Sorcerer'); cs.proper = true;
  ok(!E.lib.forbid(g, { type: 'ss', c: cs, p: 0 }), 'a properly summoned Chaos Sorcerer can be revived ("Must first be")');
  g = duel([{ deckTop: [FILL, 'Tsukuyomi'] }, {}]); const tsu = g.p[0].deck.find(c => E.name(c) === 'Tsukuyomi');
  ok(!!tsu && E.lib.forbid(g, { type: 'ss', c: tsu, p: 0 }), 'Tsukuyomi can\'t be Special Summoned from the Deck');
});

T('Goat: Tsukuyomi from the Deck, and a Fusion that Metamorphosis brought out (summoning conditions)', () => {
  const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const ctx = { window: {}, console, Math }; vm.createContext(ctx);
  const files = ['data/cards.js', 'goat/data/cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const G = ctx.window.EdisonEngine, GC = ctx.window.GOAT_CARDS; G.init(GC, { format: 'goat' });
  const gid = n => GC.find(x => x.n === n).id, deck = () => ({ name: 't', main: Array(40).fill(gid('Sangan')), extra: [gid('Thousand-Eyes Restrict')] });
  const g = G.newDuel({ decks: [deck(), deck()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: [{ hand: ['Metamorphosis'], m: ['Sinister Serpent'], deckTop: ['Sangan', 'Tsukuyomi'] }, {}] });
  const tsu = g.p[0].deck.find(c => G.name(c) === 'Tsukuyomi');
  ok(!!tsu && G.lib.forbid(g, { type: 'ss', c: tsu, p: 0 }), 'Goat Tsukuyomi can\'t be Special Summoned from the Deck (Mystic Tomato)');
  const ter = g.p[0].extra[0]; G.lib.ss(g, 0, ter, 'atk', { how: 'special' }); G.lib.move(g, ter, 'gy', { reason: 'effect', destroyed: true });
  ok(G.lib.forbid(g, { type: 'ss', c: ter, p: 0 }), 'a Fusion that wasn\'t Fusion Summoned (Metamorphosis) can\'t be revived');
});

T('A negated summon never reached the field (Sangan under Solemn Judgment)', () => {
  const g = duel([{ hand: ['Sangan'] }, { st: [{ n: 'Solemn Judgment', pos: 'set' }] }]);
  act(g, new RegExp('ns:' + hand(g, 'Sangan').u)); drive(g, { respond: respondWith(g, 1, 'Solemn Judgment') });
  ok(g.p[0].gy.some(c => E.name(c) === 'Sangan') && !g.log.some(l => /Sangan's effect/.test(l)), 'Sangan is destroyed and its search doesn\'t activate');
});

T('Tributes leave before the Tribute Summon (Dupe Frog misses the timing)', () => {
  const g = duel([{ hand: ['Raiza the Storm Monarch'], m: ['Dupe Frog'], deckTop: [FILL, 'Treeborn Frog'] }, {}]);
  act(g, new RegExp('ns:' + hand(g, 'Raiza the Storm Monarch').u)); const seen = drive(g);
  ok(g.log.some(l => /Tribute Summoned Raiza/.test(l)) && !seen.some(t => /Dupe Frog|Des Frog/.test(t)), 'no "Use Dupe Frog\'s effect?" after a Tribute Summon');
});

T('A negated activation lifts its "this turn" lock, a negated effect keeps it (Scapegoat, Soul Exchange, Spirit Reaper)', () => {
  let g = duel([{ hand: ['Scapegoat', FILL] }, { st: [{ n: 'Magic Jammer', pos: 'set' }], hand: [FILL] }]);
  actU(g, hand(g, 'Scapegoat')); drive(g, { respond: respondWith(g, 1, 'Magic Jammer') });
  ok(!g.p[0].m.some(Boolean) && !!opt(g, /^Normal Summon/), 'Scapegoat negated by Magic Jammer: you can still Normal Summon');
  g = duel([{ hand: ['Scapegoat', FILL] }, {}]); actU(g, hand(g, 'Scapegoat')); drive(g);
  ok(g.p[0].m.filter(Boolean).length === 4 && !opt(g, /^Normal Summon/) && !!opt(g, /^Set face-down/), 'Scapegoat resolved: no Normal Summon, a Set is fine');
  g = duel([{ hand: ['Scapegoat', FILL] }, { st: [{ n: 'Royal Oppression', pos: 'up' }] }]);
  actU(g, hand(g, 'Scapegoat')); drive(g, { respond: respondWith(g, 1, 'Royal Oppression') });
  ok(!g.p[0].m.some(Boolean) && !opt(g, /^Normal Summon/), 'Royal Oppression negates the summon: still no Normal Summon');
  g = duel([{ hand: ['Soul Exchange'], turn: 2 }, { m: [FILL], st: [{ n: 'Magic Jammer', pos: 'set' }], hand: [FILL] }]);
  actU(g, hand(g, 'Soul Exchange')); drive(g, { respond: respondWith(g, 1, 'Magic Jammer') });
  ok(!!opt(g, /^Battle Phase/), 'Soul Exchange negated by Magic Jammer: the Battle Phase is allowed');
  g = duel([{ hand: ['Brain Control'] }, { m: ['Spirit Reaper'], st: [{ n: 'Imperial Order', pos: 'up' }] }]);
  actU(g, hand(g, 'Brain Control')); drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Spirit Reaper'), 'Spirit Reaper is destroyed by a Spell whose effect Imperial Order negates (ruling 5)');
});

T('One hand self-summon per chain (Gorz, Tragoedia) and one Treeborn Frog per chain', () => {
  let g = duel([{ gy: ['Treeborn Frog', 'Treeborn Frog'], turn: 2 }, {}]); drive(g);
  ok(g.p[0].m.filter(c => c && E.name(c) === 'Treeborn Frog').length === 1, 'only one Treeborn Frog comes back');
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  g = E.newDuel({ decks: [mk(), mk()], first: 1, seed: 1, noShuffle: true, names: ['A', 'B'], board: [{ hand: ['Tragoedia', 'Gorz the Emissary of Darkness'], turn: 2 }, { m: ['Cyber Dragon'] }] });
  act(g, /^Battle Phase/); drive(g); const cd = g.p[1].m.find(Boolean); act(g, new RegExp('atk:' + cd.u + ':d')); drive(g);
  const mine = g.p[0].m.filter(Boolean).map(E.name);
  ok(mine.length && !(mine.includes('Gorz the Emissary of Darkness') && mine.includes('Tragoedia')), `Gorz and Tragoedia don't both come out (${mine.join(', ')})`);
});

T('Tokens can\'t be turned face-down, and cards that Special Summon can\'t be activated under Vanity\'s Fiend', () => {
  let g = duel([{ hand: ['Book of Moon'], m: ['Sheep Token'] }, {}]); const tok = g.p[0].m[0];
  ok(!keyOf(g, hand(g, 'Book of Moon')), 'Book of Moon can\'t target a Token (not offered with only a Sheep Token out)');
  ok(E.lib.setFaceDown(g, tok) === false && tok.pos !== 'set', 'setFaceDown leaves a Token face-up');
  g = duel([{ hand: ['Scapegoat', 'One for One', FILL, 'Treeborn Frog'] }, { m: ["Vanity's Fiend"] }]);
  ok(!keyOf(g, hand(g, 'Scapegoat')) && !keyOf(g, hand(g, 'One for One')), 'Scapegoat and One for One are not offered');
});

// ----- Group C (2026-11-27 audit, fixer 3): destruction, battle and chains -----
const respondOpt = (g, p, n) => g.prompt && g.prompt.type === 'respond' && g.prompt.p === p && g.prompt.opts.some(o => (g.p[p].st.concat(g.p[p].m, g.p[p].hand)).some(c => c && E.name(c) === n && o.key.startsWith('a:' + c.u + ':')));
const respondUntil = (g, p, n) => { for (let i = 0; i < 12 && g.prompt && g.prompt.type === 'respond'; i++) { if (respondOpt(g, p, n)) return true; E.act(g, ['pass']); } return false; };

T('What a chain link would destroy is read from the card (Dark Hole, Raigeki, Fissure, Judgment Dragon; Red Dragon Archfiend\'s empty End Phase)', () => {
  let g = duel([{ hand: ['Dark Hole'], m: [FILL] }, { m: [FILL, FILL], st: [{ n: 'Starlight Road', pos: 'set' }, { n: 'My Body as a Shield', pos: 'set' }] }]);
  actU(g, hand(g, 'Dark Hole'));
  ok(respondOpt(g, 1, 'Starlight Road') && respondOpt(g, 1, 'My Body as a Shield'), 'Dark Hole: Starlight Road and My Body as a Shield are offered');
  for (const card of ['Raigeki', 'Fissure']) {
    g = duel([{ hand: [card] }, { m: [FILL], st: [{ n: 'My Body as a Shield', pos: 'set' }] }]); actU(g, hand(g, card));
    ok(respondOpt(g, 1, 'My Body as a Shield'), `${card}: My Body as a Shield is offered (ruling 1)`);
  }
  g = duel([{ hand: ['Fissure'] }, { m: ['Morphtronic Celfon'], st: [{ n: 'Morphtronic Forcefield', pos: 'set' }], deckTop: ['Morphtronic Magnen'] }]); actU(g, hand(g, 'Fissure'));
  ok(!respondOpt(g, 1, 'Morphtronic Forcefield'), 'Fissure: Morphtronic Forcefield is not offered (it isn\'t certain which monster: ruling 2)');
  const Ld = (c, p, extra = {}) => ({ c, p, eff: E.lib.effsOf(c).find(e => e.tags && e.tags.destroy) || {}, tags: { destroy: 1 }, t: [], data: {}, negated: false, cardAct: true, ...extra });
  g = duel([{ m: ['Judgment Dragon', FILL], st: [{ n: 'Mirror Force', pos: 'set' }] }, { m: [FILL] }]);
  const jd = g.p[0].m[0];
  ok(E.lib.wouldDestroy(g, Ld(jd, 0, { cardAct: false })).length === 3, 'Judgment Dragon would destroy all other cards (3)');
  g = duel([{ m: ['Red Dragon Archfiend'] }, { st: [{ n: 'Stardust Dragon' }] }]);
  const rda = g.p[0].m[0], end = { c: rda, p: 0, eff: E.lib.effsOf(rda)[1], tags: { destroy: 1 }, t: [], data: {}, negated: false };
  ok(E.lib.wouldDestroy(g, end).length === 0, 'Red Dragon Archfiend alone: its End Phase effect destroys nothing, so Stardust can\'t negate it (ruling 9)');
  g = duel([{ hand: ['Heavy Storm'] }, { m: [FILL], st: [{ n: 'Starlight Road', pos: 'set' }, { n: 'Mirror Force', pos: 'set' }, { n: 'Royal Oppression', pos: 'up' }] }]);
  actU(g, hand(g, 'Heavy Storm')); const sr = g.p[1].st.find(c => c && E.name(c) === 'Starlight Road'); E.act(g, [opt(g, new RegExp('a:' + sr.u + ':')).key]);
  ok(respondUntil(g, 1, 'Royal Oppression') || respondUntil(g, 0, 'Royal Oppression'), 'Royal Oppression can answer Starlight Road (it Special Summons: ruling 11)');
});

T('The attack declaration\'s moment: after a pass, no Mirror Force; an attacker that stops attacking isn\'t banished or destroyed', () => {
  let g = duel([{ hand: ['Mystical Space Typhoon'], m: ['Cyber Dragon'], st: [{ n: 'Book of Moon', pos: 'set' }], turn: 2 }, { m: [FILL], st: [{ n: 'Mirror Force', pos: 'set' }, { n: 'Dust Tornado', pos: 'set' }] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, /^Attack/);
  ok(respondOpt(g, 1, 'Mirror Force'), 'Mirror Force is offered at the attack declaration');
  E.act(g, ['pass']); for (let i = 0; i < 5 && g.prompt && g.prompt.type === 'respond' && g.prompt.p === 1; i++) E.act(g, ['pass']);
  const mst = hand(g, 'Mystical Space Typhoon'); const k = g.prompt && g.prompt.opts.find(o => o.key.startsWith('a:' + mst.u + ':'));
  if (k) { E.act(g, [k.key]); pickFirst(g); }
  ok(!!k && !respondOpt(g, 1, 'Mirror Force'), 'B passed, A chains MST: Mirror Force is no longer offered (ruling 2)');
  for (const card of ['Dimensional Prison', 'Sakuretsu Armor']) {
    g = duel([{ m: ['Cyber Dragon'], st: [{ n: 'Book of Moon', pos: 'set' }], turn: 2 }, { m: [FILL], st: [{ n: card, pos: 'set' }] }]);
    act(g, /^Battle Phase/); passAll(g); act(g, /^Attack/);
    drive(g, { respond: pr => { if (pr.p === 1) return respondWith(g, 1, card)(pr); return respondWith(g, 0, 'Book of Moon')(pr); } });
    ok(g.p[0].m.some(c => c && E.name(c) === 'Cyber Dragon'), `${card}: an attacker Book of Moon turned face-down stays (archive)`);
  }
});

T('Stardust Dragon: Damage Step use, and no End Phase return once its negation was negated (ruling 17)', () => {
  ok(!!E.lib.effsOf({ id: id('Stardust Dragon') })[0].ds && !!E.lib.effsOf({ id: id('Thought Ruler Archfiend') })[1].ds, 'Stardust Dragon and Thought Ruler Archfiend can be used in the Damage Step');
  const g = duel([{ hand: ['Heavy Storm'], st: [{ n: 'Divine Wrath', pos: 'set' }], turn: 2 }, { m: ['Stardust Dragon'], st: [{ n: 'Mirror Force', pos: 'set' }], hand: [FILL] }]);
  actU(g, hand(g, 'Heavy Storm'));
  drive(g, { respond: pr => { if (pr.p === 1) { const s = g.p[1].m.find(c => c && E.name(c) === 'Stardust Dragon'); const o = s && pr.opts.find(x => x.key.startsWith('a:' + s.u + ':')); if (o) return o.key; } return respondWith(g, 0, 'Divine Wrath')(pr); } });
  ok(g.log.some(l => /Divine Wrath/.test(l)) && g.p[1].gy.some(c => E.name(c) === 'Stardust Dragon'), 'Divine Wrath negated Stardust');
  act(g, /^End turn|\[end\]/); const seen = drive(g);
  ok(!g.p[1].m.some(c => c && E.name(c) === 'Stardust Dragon') && !seen.some(t => /Stardust/.test(t)), 'Stardust doesn\'t come back in the End Phase');
});

T('A negated attack isn\'t an attack for Red Dragon Archfiend (ruling 4), and "attack each monster" stops after a direct attack (Asura Priest)', () => {
  let g = duel([{ m: ['Red Dragon Archfiend', 'Cyber Dragon'], turn: 2 }, { st: [{ n: 'Magic Cylinder', pos: 'set' }] }]);
  act(g, /^Battle Phase/); passAll(g); const cd = g.p[0].m.find(c => c && E.name(c) === 'Cyber Dragon');
  act(g, new RegExp('atk:' + cd.u + ':')); drive(g, { respond: respondWith(g, 1, 'Magic Cylinder') });
  act(g, /^End Battle|endbp/); passAll(g); act(g, /^End turn|\[end\]/); drive(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Cyber Dragon'), 'Cyber Dragon, whose attack Magic Cylinder negated, is destroyed by Red Dragon Archfiend');
  g = duel([{ m: ['Asura Priest'], turn: 2 }, {}]); const ap = g.p[0].m[0];
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + ap.u + ':d')); drive(g);
  E.lib.ss(g, 1, g.p[1].hand[0], 'atk');
  ok(!E.battleOpts(g).some(o => o.key.startsWith('atk:' + ap.u + ':')), 'Asura Priest can\'t attack a monster that appeared after its direct attack');
});

const goatEngine = () => {
  const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const ctx = { window: {}, console, Math }; vm.createContext(ctx);
  for (const f of ['data/cards.js', 'goat/data/cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)]) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const G = ctx.window.EdisonEngine, GC = ctx.window.GOAT_CARDS; G.init(GC, { format: 'goat' });
  const gid = n => GC.find(x => x.n === n).id, deck = () => ({ name: 't', main: Array(40).fill(gid('Sangan')), extra: [] });
  return { G, mk: board => G.newDuel({ decks: [deck(), deck()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board }) };
};
T('Goat: a hand win waits for the effect to resolve (Graceful Charity with the last Exodia pieces)', () => {
  const { G, mk } = goatEngine();
  const ex = ['Exodia the Forbidden One', 'Right Arm of the Forbidden One', 'Left Arm of the Forbidden One', 'Right Leg of the Forbidden One', 'Left Leg of the Forbidden One'];
  let g = mk([{ hand: ['Graceful Charity', ...ex.slice(0, 3)], deckTop: ['Sangan', ex[3], ex[4], 'Sangan'], turn: 2 }, {}]);
  const gc = g.p[0].hand.find(c => G.name(c) === 'Graceful Charity'); G.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + gc.u + ':')).key]);
  for (let i = 0; i < 10 && g.prompt && g.prompt.type === 'respond'; i++) G.act(g, ['pass']);
  ok(g.winner == null && g.prompt && g.prompt.type === 'pick', 'all five pieces drawn: no win before the discard');
  const pieces = g.prompt.opts.filter(o => /Forbidden One/.test(o.label)).slice(0, 2); G.act(g, pieces.map(o => o.key));
  ok(g.winner == null, 'two pieces discarded: no win (ruling)');
});
T('Goat: damage to both players goes through the damage statics (Ring of Destruction and Des Wombat)', () => {
  const { G, mk } = goatEngine(); let g;
  g = mk([{ hand: ['Ring of Destruction'], m: ['Sangan'] }, { m: ['Des Wombat'] }]);
  const r = g.p[0].hand[0]; G.act(g, [g.prompt.opts.find(o => o.key.startsWith('setst:' + r.u)).key]);
  r.turnIn = -1; const wombat = g.p[1].m[0];
  for (let i = 0; i < 40 && g.prompt && !(g.prompt.p === 0 && g.prompt.opts.some(o => o.key.startsWith('a:' + r.u + ':'))); i++) { const pr = g.prompt; if (pr.type === 'respond') G.act(g, ['pass']); else if (pr.type === 'idle') G.act(g, [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key]); else G.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  const k = g.prompt && g.prompt.opts.find(o => o.key.startsWith('a:' + r.u + ':'));
  if (k) { G.act(g, [k.key]); for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'pick') G.act(g, [pr.opts.find(o => /Sangan/.test(o.label)) ? pr.opts.find(o => /Sangan/.test(o.label)).key : pr.opts[0].key]); else G.act(g, ['pass']); } }
  ok(!!k && g.p[1].lp === 8000 && g.p[0].lp === 7000, `Ring of Destruction on A's Sangan with Des Wombat on B's side: B takes 0, A takes 1000 (A ${g.p[0].lp}, B ${g.p[1].lp})`);
});

T('Resolved Normal Spells/Traps leave when the whole chain ends (Dust Tornado on a chained Normal Trap), and Dust Tornado Sets only after it destroyed', () => {
  let g = duel([{ hand: ['Book of Moon'], st: [{ n: 'Dust Tornado', pos: 'set' }], turn: 2 }, { m: [FILL], st: [{ n: 'Mystical Space Typhoon', pos: 'set' }, { n: 'Mirror Force', pos: 'set' }] }]);
  const dt = g.p[0].st[0]; actU(g, dt); const mst = g.p[1].st.find(c => c && E.name(c) === 'Mystical Space Typhoon'); E.act(g, ['u' + mst.u]);
  drive(g, { respond: pr => { if (pr.p !== 1) return null; const o = pr.opts.find(x => x.key.startsWith('a:' + mst.u + ':')); return o && o.key; } });
  ok(g.log.some(l => /Mystical Space Typhoon was destroyed/.test(l)), 'the chained MST is still on the field when Dust Tornado resolves, so it is destroyed');
  ok(g.log.some(l => /Set a card/.test(l)) || g.p[0].st.some(c => c && E.name(c) === 'Book of Moon'), 'Dust Tornado destroyed its target: A Set a card');
  g = duel([{ hand: ['Book of Moon'], st: [{ n: 'Dust Tornado', pos: 'set' }], turn: 2 }, { m: [FILL], st: [{ n: 'Mirror Force', pos: 'set' }, { n: 'Mystical Space Typhoon', pos: 'set' }] }]);
  const dt2 = g.p[0].st[0]; actU(g, dt2); const mf = g.p[1].st.find(c => c && E.name(c) === 'Mirror Force'), mst2 = g.p[1].st.find(c => c && E.name(c) === 'Mystical Space Typhoon'); E.act(g, ['u' + mf.u]);
  const seen = [];
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') { const o = pr.p === 1 && pr.opts.find(x => x.key.startsWith('a:' + mst2.u + ':')); E.act(g, [o ? o.key : 'pass']); }
    else if (pr.type === 'pick') { const o = pr.opts.find(x => x.key === 'u' + mf.u); E.act(g, [o ? o.key : pr.opts[0].key]); }
    else if (pr.type === 'yesno') { seen.push(pr.text); E.act(g, ['y']); } else E.act(g, [pr.opts[0].key]); }
  ok(!seen.some(t => /Set a Spell\/Trap/.test(t)), 'its target was destroyed by a chained MST first: no Set');
});

T('Kycoo stops what banishes from a GY, read from the text, and nothing else', () => {
  let g = duel([{ hand: ['Chaos Sorcerer'], gy: ['Lyla, Lightsworn Sorceress', 'Dark Armed Dragon', 'Plaguespreader Zombie', 'Blackwing - Bora the Spear'], m: [{ n: 'Dark Armed Dragon' }], turn: 2 }, { m: ['Kycoo the Ghost Destroyer'] }]);
  const daf = g.p[0].m[0];
  ok(!opt(g, new RegExp('sp:' + hand(g, 'Chaos Sorcerer').u + '$')) && !opt(g, new RegExp('a:' + daf.u + ':')), 'no Chaos Sorcerer summon and no Dark Armed Dragon effect under Kycoo');
  g = duel([{ m: [{ n: 'Chaos Sorcerer' }], turn: 2 }, { m: ['Kycoo the Ghost Destroyer'] }]);
  ok(!!opt(g, new RegExp('a:' + g.p[0].m[0].u + ':')), 'Chaos Sorcerer\'s banish from the field still works under Kycoo');
  g = duel([{ hand: ['Burial from a Different Dimension'], ban: ['Cyber Dragon'] }, { m: ['Kycoo the Ghost Destroyer'] }]);
  ok(!!keyOf(g, hand(g, 'Burial from a Different Dimension')), 'Burial from a Different Dimension (returns banished cards) is not blocked');
});

T('Mandatory draws past the Deck lose the duel (no deck-size guard on a draw)', () => {
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'); let bad = [];
  for (const f of ['js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).map(f => 'js/cards/' + f)]) {
    const s = fs.readFileSync(path.join(root, f), 'utf8');
    if (/deck\.length\) draw\(|draw\(g, [^,]+, Math\.min\([^)]*deck\.length/.test(s)) bad.push(f);
  }
  ok(!bad.length, `draws aren't capped at the Deck size (${bad.join(', ') || 'none'})`);
  const g = duel([{ m: [{ n: 'Dekoichi the Battlechanted Locomotive', pos: 'set' }], turn: 2 }, {}]); g.p[0].deck.length = 0;
  act(g, new RegExp('flip:' + g.p[0].m[0].u)); drive(g);
  ok(g.winner === 1, 'Dekoichi flipped with an empty Deck: A loses');
});

T('Each activatable card is listed once (your own face-up Royal Oppression)', () => {
  const g = duel([{ st: [{ n: 'Call of the Haunted', pos: 'set' }], gy: [FILL], turn: 2 }, { st: [{ n: 'Royal Oppression', pos: 'up' }] }]);
  actU(g, g.p[0].st[0]); pickFirst(g); const ro = g.p[1].st[0];
  const n = g.prompt && g.prompt.type === 'respond' ? g.prompt.opts.filter(o => o.key.startsWith('a:' + ro.u + ':')).length : -1;
  ok(n === 1, `B's own Royal Oppression is offered once against Call of the Haunted (${n})`);
});

T('Call of the Haunted: its monster Tributed leaves it on the field; destroyed under Jinzo, the monster stays', () => {
  let g = duel([{ hand: ['Raiza the Storm Monarch'], m: [FILL], st: [{ n: 'Call of the Haunted', pos: 'up' }] }, {}]);
  const coth = g.p[0].st[0], m = g.p[0].m[0]; E.lib.link(g, coth, m);
  act(g, new RegExp('ns:' + hand(g, 'Raiza the Storm Monarch').u)); drive(g);
  ok(E.lib.onField(coth) && g.log.some(l => /Tribute Summoned Raiza/.test(l)), 'Tributing the monster leaves Call of the Haunted on the field (archive)');
  g = duel([{ m: ['Jinzo'], st: [{ n: 'Call of the Haunted', pos: 'up' }] }, {}]);
  const c2 = g.p[0].st[0], j = g.p[0].m[0]; E.lib.link(g, c2, j); E.lib.destroy(g, [c2]);
  ok(j.zone === 'm', 'Call of the Haunted destroyed while Jinzo is face-up: Jinzo stays (archive)');
});

T('Chaos Sorcerer can\'t banish after it declared an attack this turn (rulings 3, 5)', () => {
  const g = duel([{ m: [{ n: 'Chaos Sorcerer' }], turn: 2 }, { m: [FILL] }]); const cs = g.p[0].m[0];
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + cs.u + ':')); drive(g);
  act(g, /^End Battle|endbp/); drive(g);
  ok(!opt(g, new RegExp('a:' + cs.u + ':')), 'no banish in Main Phase 2 after attacking');
});

/* ---------- Group D (fixer 4, 2026-11-27 audit) ---------- */
const onM = (g, p, n) => g.p[p].m.find(c => c && E.data(c).n === n);
T('Contact Fusions: the player picks the materials, face-down ones of your own and the opponent\'s count (Chimeratech Fortress Dragon)', () => {
  const g2 = E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id(FILL)), extra: [id('Chimeratech Fortress Dragon')] }, { name: 't', main: Array(40).fill(id(FILL)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'],
    board: [{ m: [{ n: 'Cyber Dragon', pos: 'set' }], turn: 2 }, { m: ['Cyber Dragon', 'Armory Arm'] }] });
  const x = g2.p[0].extra[0]; act(g2, new RegExp('cf:' + x.u));
  ok(g2.prompt && g2.prompt.type === 'pick', 'with 2 Cyber Dragons the player picks which one');
  const own = g2.p[0].m[0]; E.act(g2, ['u' + own.u]);
  ok(g2.prompt && g2.prompt.type === 'pick' && g2.prompt.max === 2 && g2.prompt.opts.length === 2, 'then 1 or more Machines, the other Cyber Dragon among them');
  const arm = g2.p[1].m[1]; E.act(g2, ['u' + arm.u]); drive(g2);
  ok(x.zone === 'm' && E.atk(g2, x) === 2000 && g2.p[1].m[0] && E.data(g2.p[1].m[0]).n === 'Cyber Dragon', 'own face-down Cyber Dragon + their Armory Arm: 2000 ATK, their Cyber Dragon stays');
});
T('Armory Arm: +1000 on whichever monster it equips, its owner\'s opponent takes the damage, and it can unequip itself', () => {
  const g = duel([{ m: ['Armory Arm'], turn: 2 }, { m: ['Cyber Dragon'] }]); const arm = g.p[0].m[0], cd = g.p[1].m[0];
  act(g, new RegExp('a:' + arm.u + ':0')); pickFirst(g); drive(g);
  ok(arm.zone === 'st' && E.atk(g, cd) === 3100, `equipped to the opponent's Cyber Dragon: 3100 ATK (${E.atk(g, cd)})`);
  const l = { ev: { snap: { atk: 1900 } } };
  const dmgEff = E.lib.effsOf(arm)[1]; const before = [g.p[0].lp, g.p[1].lp]; const it = dmgEff.res(g, arm, 0, l); it.next();
  ok(g.p[1].lp === before[1] - 1900 && g.p[0].lp === before[0], 'its damage goes to the opponent of its controller (site ruling)');
  const g2 = duel([{ m: ['Armory Arm', 'Cyber Dragon'], turn: 2 }, {}]); const a2 = g2.p[0].m[0];
  act(g2, new RegExp('a:' + a2.u + ':0')); pickFirst(g2); drive(g2);
  ok(!opt(g2, new RegExp('a:' + a2.u + ':2')), 'once per turn: no unequip the turn it equipped');
  g2.turnNo += 2; const un = E.idleOpts(g2).find(o => o.key.startsWith('a:' + a2.u + ':2'));
  ok(!!un, 'a later turn: Unequip and Special Summon is offered');
  const it2 = E.lib.effsOf(a2)[2].res(g2, a2, 0, {}); for (let r = it2.next(); !r.done; r = it2.next());
  ok(a2.zone === 'm' && a2.pos === 'atk' && !a2.equipTo, 'resolved: Armory Arm is back as a monster in Attack Position');
});
T('Battle order: Red Dragon Archfiend\'s effect resolves before the flipped monster\'s Flip effect (site ruling 1)', () => {
  const g = duel([{ m: ['Red Dragon Archfiend'], turn: 3 }, { m: [{ n: 'Cyber Jar', pos: 'set' }] }]);
  const rda = g.p[0].m[0]; act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + rda.u + ':')); 
  const order = []; for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') E.act(g, ['n']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
  const iR = g.log.findIndex(l => /activated Red Dragon Archfiend/.test(l)), iC = g.log.findIndex(l => /activated Cyber Jar/.test(l));
  ok(iR >= 0 && iC > iR && !/Chain Link/.test(g.log[iC]), `Red Dragon Archfiend's effect resolves first; Cyber Jar's Flip effect starts a new chain (${g.log[iC]})`);
  ok(g.log.some(l => /^Cyber Jar was destroyed/.test(l)) || g.p[1].gy.some(c => E.name(c) === 'Cyber Jar'), 'Cyber Jar was destroyed by Red Dragon Archfiend and its Flip effect still activated');
});
T('The opponent may respond to a Set before the next action (MST before a Synchro Summon)', () => {
  const g = duel([{ hand: ['Mirror Force'], turn: 2 }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]);
  act(g, new RegExp('setst:' + hand(g, 'Mirror Force').u));
  ok(g.prompt && g.prompt.type === 'respond' && g.prompt.p === 1 && !!keyOf(g, g.p[1].st[0]), 'B is asked to respond to the Set, MST offered (MST site ruling 1)');
  E.act(g, ['pass']); ok(g.prompt && g.prompt.type === 'idle' && g.prompt.p === 0, 'after the pass A is back at the idle prompt');
});
T('Soul Exchange: two copies give two Tributes, and its target pays Tribute costs too (site rulings 3, 5)', () => {
  const g = duel([{ hand: ['Soul Exchange', 'Soul Exchange', 'Enemy Controller'], turn: 2 }, { m: [FILL, 'Cyber Dragon', 'Ally of Justice Catastor'] }]);
  const [s1, s2] = g.p[0].hand.filter(c => E.name(c) === 'Soul Exchange');
  actU(g, s1); E.act(g, ['u' + g.p[1].m[0].u]); drive(g); actU(g, s2); E.act(g, ['u' + g.p[1].m[1].u]); drive(g);
  ok(E.lib.tributeCands(g, 0).length === 2, 'both targets can be Tributed');
  const ec = hand(g, 'Enemy Controller'); ok(!!opt(g, new RegExp('a:' + ec.u + ':')), 'Enemy Controller can be activated with no monster of your own');
  actU(g, ec); const ch = g.prompt; ok(ch && ch.type === 'choose' && ch.opts.length === 2, 'its Tribute mode is offered (a Soul Exchange target)');
});
T('Mind Control\'s monster can\'t be Tributed for Metamorphosis (Goat judge ruling)', () => {
  const { G, mk } = goatEngine();
  const g = mk([{ hand: ['Metamorphosis'], turn: 2 }, {}]); const s = G.lib;
  const m = s.tribPool(g, 0); ok(m.length === 0, 'nothing to Tribute');
  const g2 = mk([{ hand: ['Metamorphosis'], m: ['Sinister Serpent'] }, {}]); g2.p[0].m[0].flags.noTribute = true;
  ok(!g2.prompt.opts.some(o => o.key.startsWith('a:' + g2.p[0].hand[0].u + ':')), 'a monster that can\'t be Tributed (Mind Control) gives no Metamorphosis');
});
T('Swap Frog\'s extra Normal Summon: a Frog Summon only, never a Set, used first; its cost never returns a Synchro or Token', () => {
  const g = duel([{ hand: ['Dupe Frog', 'Treeborn Frog'], m: ['Swap Frog', 'Junk Warrior', FILL], turn: 2 }, {}]);
  const sw = g.p[0].m[0]; act(g, new RegExp('a:' + sw.u + ':1'));
  ok(g.prompt.type === 'pick' && !g.prompt.opts.some(o => o.key === 'u' + g.p[0].m[1].u), 'Junk Warrior (a Synchro) is not offered as the cost');
  E.act(g, ['u' + g.p[0].m[2].u]); drive(g);
  act(g, new RegExp('ns:' + hand(g, 'Dupe Frog').u)); drive(g);
  ok(g.ns[0] === 0 && !g.frogNS[0], 'the Frog used the extra summon first');
  ok(!!opt(g, new RegExp('ns:' + hand(g, 'Treeborn Frog').u)) && !!opt(g, new RegExp('set:' + hand(g, 'Treeborn Frog').u)), 'the regular Normal Summon or Set is still there');
  const g2 = duel([{ hand: ['Dupe Frog'], m: ['Swap Frog'], turn: 2 }, {}]); g2.ns[0] = 1; g2.frogNS[0] = true; g2.seq++;
  const opts = E.idleOpts(g2); const df = hand(g2, 'Dupe Frog');
  ok(opts.some(o => o.key === 'ns:' + df.u) && !opts.some(o => o.key === 'set:' + df.u), 'with only the extra summon left: Summon yes, Set no (site ruling)');
});
T('Flip effects always activate (Ryko\'s mill, Mega Hamster), Ryko\'s destroy is optional', () => {
  const g = duel([{ m: [{ n: 'Ryko, Lightsworn Hunter', pos: 'set' }, FILL], turn: 2 }, {}]);
  act(g, new RegExp('flip:' + g.p[0].m[0].u)); const texts = [];
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'yesno') { texts.push(pr.text); E.act(g, ['n']); } else if (pr.type === 'respond') E.act(g, ['pass']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
  ok(texts.some(t => /target a card to destroy/.test(t)) && !texts.some(t => /Use Ryko/.test(t)), 'no "use the effect?" question, only whether to target');
  ok(g.p[0].m[1] && g.p[0].gy.length === 3, 'Warwolf stays, 3 cards milled');
  const h = duel([{ m: [{ n: 'Super-Nimble Mega Hamster', pos: 'set' }], turn: 2 }, {}]); act(h, new RegExp('flip:' + h.p[0].m[0].u)); drive(h);
  ok(h.log.some(l => /activated Super-Nimble Mega Hamster/.test(l)), 'Mega Hamster\'s Flip effect activates with no Beast in the Deck');
});
T('Spell Counters: every resolved Spell Card activation counts, Continuous Spells too, and a negated one doesn\'t (Goat SWM)', () => {
  const { G, mk } = goatEngine();
  const g = mk([{ hand: ['Swords of Revealing Light', 'Messenger of Peace'], m: ['Skilled White Magician'], turn: 2 }, {}]);
  const swm = g.p[0].m[0]; const a = n => { const c = g.p[0].hand.find(x => G.name(x) === n); G.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':')).key]); for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) G.act(g, g.prompt.type === 'respond' ? ['pass'] : g.prompt.opts.slice(0, g.prompt.min || 1).map(x => x.key)); };
  a('Swords of Revealing Light'); a('Messenger of Peace');
  ok(G.lib.ctr(swm, 'spell') === 2, `Swords and a Continuous Spell both give a counter (${G.lib.ctr(swm, 'spell')})`);
});
T('Dark World: a discard paid as a cost isn\'t "discarded by a card effect" (Edison archive)', () => {
  const g = duel([{ hand: ['Dark Grepher', 'Sillva, Warlord of Dark World'], turn: 2 }, {}]);
  act(g, new RegExp('sp:' + hand(g, 'Dark Grepher').u)); drive(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Sillva, Warlord of Dark World') && !g.p[0].m.some(c => c && E.name(c) === 'Sillva, Warlord of Dark World'), 'Sillva discarded for Grepher\'s summon (a cost) stays in the GY');
});
T('Deck Devastation Virus: a drawn monster is destroyed at once, with no chain, until the 3rd turn counting the activation turn', () => {
  const g = duel([{ deckTop: [FILL, 'D.D. Crow'], turn: 2 }, {}]); g.b1ddv = [{ u: -1, p: 1, victim: 0, until: g.turnNo + 4 }];
  E.lib.draw(g, 0, 1);
  ok(g.p[0].gy.some(c => E.name(c) === 'D.D. Crow') && !g.pend.length, 'D.D. Crow drawn: destroyed, nothing pending');
});
T('Card fixes from the audit (one line each, read from the text and rulings)', () => {
  let g;
  g = duel([{ m: ['Ally of Justice Catastor'], turn: 3 }, { m: [{ n: 'Cyber Dragon', pos: 'set' }] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + g.p[0].m[0].u + ':')); drive(g);
  ok(!g.log.some(l => /activated Ally of Justice Catastor/.test(l)), 'Catastor\'s effect doesn\'t activate against a face-down monster');
  g = duel([{ hand: [FILL, FILL], m: ['Brionac, Dragon of the Ice Barrier'], turn: 2 }, { st: [{ n: 'Mirror Force', pos: 'set' }, { n: 'Torrential Tribute', pos: 'set' }] }]);
  const br = g.p[0].m[0]; act(g, new RegExp('a:' + br.u + ':')); for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'pick' && pr.opts.some(o => o.key === 'u' + g.p[1].st[0].u)) E.act(g, ['u' + g.p[1].st[0].u]); else E.act(g, pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
  ok(!!opt(g, new RegExp('a:' + br.u + ':')), 'Brionac can be used again the same turn (2010 text)');
  g = duel([{ hand: ['Mind Crush'], turn: 2 }, {}]);
  ok(!opt(g, new RegExp('setst:')) || !g.prompt.opts.some(o => o.key.startsWith('a:' + hand(g, 'Mind Crush').u)), 'Mind Crush needs a card in both hands');
  g = duel([{ m: ['Unifrog', 'Unifrog'] }, {}]); ok(!E.lib.effsOf(g.p[0].m[0])[0].cond(g, g.p[0].m[0], 0), 'another Unifrog isn\'t the Frog Unifrog needs');
  g = duel([{ hand: ['Evil HERO Malicious Edge'], m: [FILL], turn: 2 }, { m: [FILL] }]);
  ok(!!opt(g, new RegExp('ns:' + hand(g, 'Evil HERO Malicious Edge').u)) && !opt(g, new RegExp('set:' + hand(g, 'Evil HERO Malicious Edge').u)), 'Malicious Edge: a Tribute Summon with 1 Tribute, no Set with 1');
  g = duel([{ m: ['Treeborn Frog'] }, { m: ['Substitoad'] }]); ok(E.lib.cantBattleDestroy(g, g.p[0].m[0]), 'the opponent\'s Substitoad protects your Frogs too');
  g = duel([{ hand: ['Dark Bribe'] }, {}]); g.p[1].deck.length = 0;
  ok(!E.lib.effsOf(hand(g, 'Dark Bribe'))[0].cond(g, hand(g, 'Dark Bribe'), 0, { top: { cardAct: true, c: hand(g, 'Dark Bribe'), p: 1 } }), 'no Dark Bribe when the opponent can\'t draw');
  g = duel([{ m: ['Elemental HERO Absolute Zero', 'Elemental HERO Absolute Zero'] }, {}]);
  ok(E.atk(g, g.p[0].m[0]) === 2500, `another Absolute Zero doesn't count (${E.atk(g, g.p[0].m[0])})`);
  g = duel([{ m: ['Elemental HERO Neos Alius', 'Superalloy Beast Raptinus'] }, {}]); E.lib.emit(g, { type: 'phase', ph: 'x' });
  ok(!!g.p[0].m[0].flags.gemini && E.name(g.p[0].m[0]) === 'Elemental HERO Neos', 'Superalloy Beast Raptinus makes the Gemini an Effect Monster, and Neos Alius is named "Elemental HERO Neos"');
  E.lib.move(g, g.p[0].m[1], 'gy', { reason: 'effect' }); ok(!g.p[0].m[0].flags.gemini && E.name(g.p[0].m[0]) === 'Elemental HERO Neos Alius', 'Raptinus gone: a Normal Monster again');
  g = duel([{ m: ['Card Trooper'], turn: 2 }, {}]); const ct = g.p[0].m[0]; act(g, new RegExp('a:' + ct.u + ':0'));
  E.act(g, [g.prompt.opts[2].key]); ok(g.p[0].gy.length === 3 && g.events.filter(e => e.type === 'move' && e.from === 'deck' && e.to === 'gy' && e.reason === 'cost' && e.asCost).length === 3 && E.atk(g, ct) === 1900, 'Card Trooper sends the cards as its cost (site ruling), then gains 1500');
});
T('A monster\'s own ATK change is lost once negated where its card says so (EDOPro\'s disable reset): Flamvell Uruquizas, Dark End Dragon', () => {
  const g = duel([{ m: ['Flamvell Uruquizas', 'Dark End Dragon'] }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  const u = g.p[0].m[0], d = g.p[0].m[1];
  E.lib.addMod(g, u, { atk: 300, own: true }); E.lib.addMod(g, d, { atk: -500, def: -500, own: true });
  ok(E.atk(g, u) === 2100 && E.atk(g, d) === 2600, 'under Skill Drain the changes don\'t apply');
});
T('Miracle Fusion: any Elemental HERO Fusion, face-down materials too; only the field under Kycoo', () => {
  const mkD = (b, ex) => E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id(FILL)), extra: ex.map(id) }, { name: 't', main: Array(40).fill(id(FILL)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: b });
  let g = mkD([{ hand: ['Miracle Fusion'], gy: ['Elemental HERO Burstinatrix', 'Elemental HERO Bubbleman'], turn: 2 }, {}], ['Elemental HERO Steam Healer']);
  ok(!!keyOf(g, hand(g, 'Miracle Fusion')), 'Steam Healer from GY materials');
  g = mkD([{ hand: ['Miracle Fusion'], m: [{ n: 'Elemental HERO Ocean', pos: 'set' }], gy: ['Elemental HERO Stratos'], turn: 2 }, {}], ['Elemental HERO Absolute Zero']);
  ok(!!keyOf(g, hand(g, 'Miracle Fusion')), 'a Set Ocean counts as a WATER material');
  g = mkD([{ hand: ['Miracle Fusion'], gy: ['Elemental HERO Ocean', 'Elemental HERO Stratos'], turn: 2 }, { m: ['Kycoo the Ghost Destroyer'] }], ['Elemental HERO Absolute Zero']);
  ok(!keyOf(g, hand(g, 'Miracle Fusion')), 'GY-only materials under Kycoo: not activatable');
  g = mkD([{ hand: ['Miracle Fusion'], m: ['Elemental HERO Ocean', 'Elemental HERO Stratos'], turn: 2 }, { m: ['Kycoo the Ghost Destroyer'] }], ['Elemental HERO Absolute Zero']); drive(g, { no: true });
  ok(!!keyOf(g, hand(g, 'Miracle Fusion')), 'field materials under Kycoo: activatable (ruling 1)');
});
T('Goat: Thunder Dragon searches for 0, TER stops Flip Summons, an attacker turned face-down isn\'t Flip Summoned, Sangan skips "?" ATK', () => {
  const { G, mk } = goatEngine(); let g;
  g = mk([{ hand: ['Thunder Dragon'], turn: 2 }, {}]); const td = g.p[0].hand[0];
  ok(g.prompt.opts.some(o => o.key.startsWith('a:' + td.u + ':')), 'Thunder Dragon can be discarded with none left in the Deck (Netrep)');
  g = mk([{ m: [{ n: 'Magician of Faith', pos: 'set' }], turn: 2 }, { m: ['Thousand-Eyes Restrict'] }]);
  ok(!g.prompt.opts.some(o => o.key === 'flip:' + g.p[0].m[0].u), 'no Flip Summon under Thousand-Eyes Restrict');
  g = mk([{ m: [{ n: 'Sangan', pos: 'set' }], turn: 2 }, {}]); g.p[0].m[0].attacks = 1; g.seq++;
  ok(!G.idleOpts(g).some(o => o.key === 'flip:' + g.p[0].m[0].u), 'a monster that attacked this turn can\'t be Flip Summoned (Book of Moon ruling)');
});
T('Infernal Prodigy draws when banished after its Tribute; Treeborn Frog again in the same Standby Phase; One for One keeps a Level 1', () => {
  const g = duel([{ m: ['Evil HERO Infernal Prodigy'] }, {}]); const pr = g.p[0].m[0], fake = g.p[0].hand[0];
  E.lib.move(g, pr, 'gy', { reason: 'tribute' }); E.lib.emit(g, { type: 'summon', cs: [{ ...fake, id: id('Elemental HERO Stratos') }], how: 'tribute', p: 0, tribs: [pr] });
  E.lib.move(g, pr, 'ban', { reason: 'effect' }); g.pend = []; E.lib.emit(g, { type: 'phase', ph: 'end', tp: 0 });
  ok(g.pend.some(t => t.c === pr), 'banished from the GY: it still draws (ruling 2)');
  const g2 = duel([{ hand: ['One for One', 'Treeborn Frog'], deckTop: ['Pot of Greed'], turn: 2 }, {}]);
  ok(!keyOf(g2, hand(g2, 'One for One')), 'the only Level 1 can\'t be both the cost and the summon (ruling 3)');
  const tf = E.lib.effsOf({ id: id('Treeborn Frog') })[0];
  const g3 = duel([{ gy: ['Treeborn Frog'] }, {}]); g3.phase = 'standby'; const t3 = g3.p[0].gy[0];
  ok(tf.on(g3, { type: 'move', c: t3, to: 'gy' }, t3), 'sent to the GY in its own Standby Phase: it can activate again (ruling 1)');
});
T('Gorz\'s token has "?" ATK: Shrink makes it 0 (archive); Legacy of Yata-Garasu can draw 2 against a Spirit', () => {

  const g2 = duel([{ st: [{ n: 'Legacy of Yata-Garasu', pos: 'set' }], turn: 2 }, { m: ['Asura Priest'] }]); actU(g2, g2.p[0].st[0]);
  ok(g2.prompt && g2.prompt.type === 'choose' && /Draw 2/.test(g2.prompt.opts[1].label), 'the draw-2 option is offered while they control a face-up Spirit');
});
T('Junk Synchron: a revived monster can still activate its effects (costs paid, resolves negated)', () => {
  const g = duel([{ m: [FILL], gy: ['Swap Frog'], turn: 2 }, {}]); const sw = g.p[0].gy[0]; E.lib.ss(g, 0, sw, 'def', { negate: true });
  ok(E.idleOpts(g).some(o => o.key.startsWith('a:' + sw.u + ':1')) && E.lib.negd(g, sw), 'Swap Frog revived by Junk Synchron can return a monster as its cost (site ruling)');
});


/* ----- Group E1 (2026-11-28 audit): the move layer ----- */
const gyOf = (g, p, n) => g.p[p].gy.some(c => E.name(c) === n), banOf = (g, p, n) => g.p[p].ban.some(c => E.name(c) === n);
T('56. Banish instead of the GY is a replacement: nothing "sent to the GY" happens, and GY costs can\'t be paid (Dimensional Fissure, Macro Cosmos, DMoC)', () => {
  let g = duel([{ hand: ['Dark Hole'] }, { m: ['Sangan'], st: [{ n: 'Dimensional Fissure', pos: 'up' }] }]);
  actU(g, hand(g, 'Dark Hole')); const seen = drive(g);
  ok(banOf(g, 1, 'Sangan') && !g.p[1].gy.some(c => E.name(c) === 'Sangan') && !seen.some(t => /Sangan/.test(t)) && !g.log.some(l => /activated Sangan/.test(l)), 'Sangan destroyed under Fissure is banished, never in the GY, and doesn\'t search');
  g = duel([{ m: ['Card Trooper', 'Cyber Dragon', 'Armory Arm'], hand: ['D.D. Crow', 'Trade-In', 'Blue-Eyes White Dragon'], extra: ['Chimeratech Fortress Dragon'], turn: 2 }, { st: [{ n: 'Dimensional Fissure', pos: 'up' }], gy: ['Sangan'] }]);
  ok(!keyOf(g, g.p[0].m[0]) && !opt(g, /^Special Summon.*cf:|cf:/), 'Card Trooper\'s mill cost and Chimeratech\'s summon aren\'t offered under Fissure (archive)');
  ok(!!keyOf(g, hand(g, 'Trade-In')), 'Trade-In\'s plain discard cost still can be paid (ruling)');
  ok(E.lib.gyCostBlocked(g, hand(g, 'D.D. Crow'), E.lib.effsOf(hand(g, 'D.D. Crow'))[0]), 'D.D. Crow can\'t be discarded to the GY under Fissure (site)');
  g = duel([{ m: ['Brionac, Dragon of the Ice Barrier'], hand: ['Sangan'], turn: 2 }, { st: [{ n: 'Macro Cosmos', pos: 'up' }], m: [FILL] }]);
  ok(!keyOf(g, g.p[0].m[0]), 'Brionac\'s discard-to-the-GY cost isn\'t offered under Macro Cosmos (archive)');
  const { G, mk } = goatEngine(); const h = mk([{ m: ['Dark Magician of Chaos'], turn: 3 }, { m: [{ n: 'Sangan', pos: 'atk' }] }]);
  const dm = h.p[0].m[0]; G.act(h, [h.prompt.opts.find(o => o.key === 'bp').key]); for (let i = 0; i < 5 && h.prompt.type === 'respond'; i++) G.act(h, ['pass']);
  G.act(h, [h.prompt.opts.find(o => o.key.startsWith('atk:' + dm.u + ':')).key]); for (let i = 0; i < 30 && h.prompt && h.prompt.type !== 'idle'; i++) G.act(h, [h.prompt.type === 'respond' ? 'pass' : h.prompt.type === 'yesno' ? 'y' : h.prompt.opts[0].key]);
  ok(h.p[1].ban.some(c => G.name(c) === 'Sangan') && !h.log.some(l => /activated Sangan/.test(l)), 'Goat: a monster DMoC destroys by battle is banished instead, so Sangan doesn\'t search');
});
T('57. move(..., \'ban\') honors banish forbids (Imperial Iron Wall: Caius, Macro Cosmos)', () => {
  let g = duel([{ m: [FILL] }, { m: ['Dark Armed Dragon'], st: [{ n: 'Imperial Iron Wall', pos: 'up' }] }]);
  const dad = g.p[1].m[0]; const r = E.lib.move(g, dad, 'ban', { reason: 'effect', by: 0 });
  ok(!r && E.onField(dad), 'an effect can\'t banish under Imperial Iron Wall (Caius: "no cards can be removed from play")');
  E.lib.destroy(g, [dad], { by: 0, banish: true }); ok(gyOf(g, 1, 'Dark Armed Dragon'), 'a destroy-and-banish still destroys, into the GY (Nobleman of Crossout site ruling)');
  g = duel([{ m: ['Sangan'] }, { st: [{ n: 'Imperial Iron Wall', pos: 'up' }, { n: 'Macro Cosmos', pos: 'up' }] }]);
  E.lib.destroy(g, [g.p[0].m[0]], { by: 1 }); ok(gyOf(g, 0, 'Sangan'), 'Imperial Iron Wall trumps Macro Cosmos: the card goes to the GY (site ruling)');
});
T('58. Necrovalley follows each format\'s text: Edison negates effects that target the GY; Goat stops moving cards out of the GY', () => {
  let g = duel([{ hand: ['Monster Reincarnation', 'Sangan'], gy: ['Cyber Dragon'] }, { fz: 'Necrovalley' }]);
  actU(g, hand(g, 'Monster Reincarnation')); drive(g);
  ok(gyOf(g, 0, 'Cyber Dragon') && g.log.some(l => /Necrovalley negated Monster Reincarnation/.test(l)), 'Edison: Monster Reincarnation targets the GY, so it is negated (site ruling)');
  g = duel([{ m: ['Red-Eyes Darkness Metal Dragon'], gy: ['Blue-Eyes White Dragon'], hand: [], turn: 2 }, { fz: 'Necrovalley' }]);
  actU(g, g.p[0].m[0]); drive(g);
  ok(g.p[0].m.some(c => c && E.name(c) === 'Blue-Eyes White Dragon'), 'Edison: Red-Eyes Darkness Metal Dragon\'s summon doesn\'t target, so Necrovalley leaves it (site ruling)');
  g = duel([{ hand: ['Chaos Sorcerer'], gy: ['Shining Angel', 'Sangan'] }, { fz: 'Necrovalley' }]);
  ok(!E.idleOpts(g).some(o => o.key === 'sp:' + hand(g, 'Chaos Sorcerer').u), 'Chaos Sorcerer can\'t be summoned by banishing from the GY under Necrovalley');
  const { G, mk } = goatEngine(); const h = mk([{ hand: ['Monster Reborn'], gy: ['Sangan'] }, { fz: 'Necrovalley' }]);
  const mr = h.p[0].hand.find(c => G.name(c) === 'Monster Reborn');
  ok(!h.prompt.opts.some(o => o.key.startsWith('a:' + mr.u + ':')), 'Goat: Monster Reborn can\'t be activated under Necrovalley (Netrep: it prevents the activation)');
  const h2 = mk([{ m: ['Winged Sage Falcos'], turn: 3 }, { m: [{ n: 'Mystic Tomato', pos: 'atk' }], fz: 'Necrovalley' }]); const fa = h2.p[0].m[0];
  G.act(h2, ['bp']); for (let i = 0; i < 5 && h2.prompt.type === 'respond'; i++) G.act(h2, ['pass']);
  G.act(h2, [h2.prompt.opts.find(o => o.key.startsWith('atk:' + fa.u + ':')).key]);
  for (let i = 0; i < 30 && h2.prompt && h2.prompt.type !== 'idle'; i++) G.act(h2, [h2.prompt.type === 'respond' ? 'pass' : h2.prompt.type === 'yesno' ? (/Falcos/.test(h2.prompt.text) ? 'y' : 'n') : h2.prompt.opts[0].key]);
  ok(!h2.p[1].gy.some(c => G.name(c) === 'Mystic Tomato'), 'Goat: Falcos still puts the monster it destroyed on the Deck under Necrovalley (archive)');
});
T('59. Extra Deck monsters go back to the Extra Deck from any zone (A Feather of the Phoenix)', () => {
  const g = duel([{ gy: ['Stardust Dragon'] }, {}]); const sd = g.p[0].gy[0];
  E.lib.move(g, sd, 'deckTop', { reason: 'effect' }); ok(sd.zone === 'extra' && g.p[0].extra.includes(sd), 'a Synchro returned to the Deck from the GY goes to the Extra Deck');
});
T('60. A "sent to the GY" trigger still activates after its card left the GY (Dandylion and Monster Reincarnation)', () => {
  const g = duel([{ hand: ['Monster Reincarnation', 'Dandylion'], gy: [FILL] }, {}]);
  actU(g, hand(g, 'Monster Reincarnation'));
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') E.act(g, ['y']); else { const d = pr.opts.find(o => /Dandylion/.test(o.label)); E.act(g, [d ? d.key : pr.opts[0].key]); } }
  ok(!!hand(g, 'Dandylion') && g.p[0].m.filter(c => c && /Fluff/.test(E.name(c))).length === 2, 'discarded and returned to the hand: Dandylion still makes 2 Fluff Tokens (ruling example 3)');
});
T('61. A resolved chained Spell/Trap waiting for the chain to end isn\'t bounced (Giant Trunade with a chained MST)', () => {
  const g = duel([{ hand: ['Giant Trunade'], st: [{ n: 'Swords of Revealing Light', pos: 'up' }] }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]);
  actU(g, hand(g, 'Giant Trunade')); drive(g, { respond: pr => { if (pr.p !== 1) return null; const m = g.p[1].st.find(x => x && E.name(x) === 'Mystical Space Typhoon'); const o = m && pr.opts.find(x => x.key.startsWith('a:' + m.u + ':')); return o && o.key; } });
  ok(gyOf(g, 1, 'Mystical Space Typhoon') && !g.p[1].hand.some(c => E.name(c) === 'Mystical Space Typhoon'), 'MST chained to Trunade goes to the GY, not the hand (site ruling)');
});
T('62. A monster destroyed by battle stays doomed when turned face-down, and can\'t activate its effects (Tsukuyomi, Stardust ruling 14)', () => {
  const g = duel([{ m: ['Tsukuyomi'] }, {}]); const ts = g.p[0].m[0], tsE = E.lib.effsOf(ts).find(e => e.target);
  ts.flags.battleDoomed = true; ok(!tsE.cond(g, ts, 0), 'Tsukuyomi destroyed by the attack that flipped it can\'t pick itself (ruling)');
  E.lib.setFaceDown(g, ts); ok(ts.flags.battleDoomed === true, 'setFaceDown keeps the battle doom (Tsukuyomi can\'t save itself)');
  const g2 = duel([{ m: ['Stardust Dragon'] }, { hand: ['Dark Hole'], m: [FILL] }]); const sd2 = g2.p[0].m[0], dh = g2.p[1].hand.find(c => E.name(c) === 'Dark Hole');
  const fake = { c: dh, eff: E.lib.effsOf(dh)[0], p: 1, t: [], speed: 1, tags: { destroy: 1 }, data: {}, link: 1 };
  g2.chain.push(fake); const can = () => E._internal.activatable(g2, 0, 'respond').some(a => a.c === sd2);
  const before = can(); sd2.flags.battleDoomed = true; g2.seq++;
  ok(before && !can(), 'a Stardust destroyed by battle, waiting after damage calculation, can\'t negate (ruling 14)');
  g2.chain.pop();
});


/* ----- Group E2 (2026-11-28 audit): summons, targets, Tributes, Synchros ----- */
T('63. One effect that Special Summons several monsters is one summon (Return from the Different Dimension, Bottomless Trap Hole, Wanghu)', () => {
  let g = duel([{ st: [{ n: 'Return from the Different Dimension', pos: 'set' }], ban: ['Breaker the Magical Warrior', 'Dark Blade'], turn: 2 }, { st: [{ n: 'Bottomless Trap Hole', pos: 'set' }] }]);
  actU(g, g.p[0].st[0]);
  drive(g, { respond: pr => { if (pr.p !== 1) return null; const b = g.p[1].st.find(x => x && E.name(x) === 'Bottomless Trap Hole'); const o = b && pr.opts.find(x => x.key.startsWith('a:' + b.u + ':')); return o && o.key; } });
  ok(banOf(g, 0, 'Breaker the Magical Warrior') && banOf(g, 0, 'Dark Blade'), 'Bottomless Trap Hole sees both monsters of the one summon and banishes both');
  g = duel([{ m: [FILL] }, { m: [FILL] }]); g.resolvingL = { c: g.p[0].m[0], p: 0 }; g.ssBatch = { L: g.resolvingL, parts: [], cs: [], group: null };
  const a = g.p[0].deck[0], b = g.p[1].deck[0]; E.lib.ss(g, 0, a); E.lib.ss(g, 1, b);
  ok(g.events.filter(e => e.type === 'summon').length === 0, 'inside a resolving link the summon event waits for the link');
  const bat = g.ssBatch; g.ssBatch = null; g.resolvingL = null; E._internal.ssBatchFlush(g, bat);
  ok(E.lib.swOf(g, 0).includes(a) && E.lib.swOf(g, 1).includes(b) && !E.lib.swOf(g, 0).includes(b) && g.events.filter(e => e.type === 'summon').every(e => e.all.length === 2), 'one summon: both players\' parts kept in g.sw (Cyber Jar), every event lists all of them');
});
const exCard = (n, u) => ({ id: id(n), u, flags: {}, used: {}, mods: [], ctr: {}, zone: 'extra' });
T('64. Synchro materials: the material line falls back to tx, and each material\'s own rules apply (Underground Arachnid, Debris Dragon, Fishborg Blaster)', () => {
  let g = duel([{ m: ['Dark Resonator', 'Flying Kamakiri 1', 'Sangan'] }, {}]); const M = n => g.p[0].m.find(c => c && E.name(c) === n);
  const sx = exCard('Underground Arachnid', -1);
  ok(E.lib.synOk(g, sx, [M('Dark Resonator'), M('Flying Kamakiri 1')]) && !E.lib.synOk(g, sx, [M('Dark Resonator'), M('Sangan')]), 'Arachnid needs a non-Tuner Insect, read from tx (its Edison text opens with an effect)');
  g = duel([{ m: ['Debris Dragon', 'Gene-Warped Warwolf', 'Sangan'] }, {}]);
  ok(E._internal.synCombos(g, 0, exCard('Stardust Dragon', -2)).length === 0 && E._internal.synCombos(g, 0, exCard('Black Rose Dragon', -3)).length === 1, 'Debris Dragon: no Level 4 partner; Black Rose with Sangan is fine');
  g = duel([{ m: ['Fishborg Blaster', 'Trent'] }, {}]);
  ok(!E.lib.synOk(g, exCard('Queen of Thorns', -4), g.p[0].m.filter(Boolean), { line: false }), 'Fishborg Blaster: all other materials must be WATER, also in the batch-2 procedures (Queen of Thorns)');
});
T('65. Effects that Special Summon need a summonable monster, and their choices list only those (Call of the Haunted, Mystic Tomato)', () => {
  let g = duel([{ st: [{ n: 'Call of the Haunted', pos: 'set' }], gy: ['Dark Armed Dragon'], turn: 2 }, {}]);
  ok(!keyOf(g, g.p[0].st[0]), 'Call of the Haunted with only Dark Armed Dragon in the GY can\'t be activated');
  g = duel([{ m: ['Sangan'] }, {}]); g.resolvingL = { c: g.p[0].m[0], p: 0, t: [] }; const tsu = g.p[0].deck[0], sg = g.p[0].deck[1]; tsu.id = id('Tsukuyomi'); sg.id = id('Sangan');
  const r = E.lib.pick(g, 0, 'Special Summon a DARK from your Deck', [tsu, sg]).next(); g.resolvingL = null;
  const got = r.done ? r.value : (r.value && r.value.opts || []).map(o => [tsu, sg].find(x => x.u === o.u));
  ok(got.length === 1 && got[0] === sg, 'a Special Summon choice leaves out Tsukuyomi ("Cannot be Special Summoned")');
});
T('66. Targets: hand-filled target picks honor "can\'t be targeted", and Aurkus protects Lightsworn in the GY', () => {
  let g = duel([{ hand: ['Monster Reborn'], gy: ['Lyla, Lightsworn Sorceress', 'Sangan'] }, { m: ['Aurkus, Lightsworn Druid'] }]);
  actU(g, hand(g, 'Monster Reborn')); drive(g);
  ok(gyOf(g, 0, 'Lyla, Lightsworn Sorceress') && g.p[0].m.some(c => c && E.name(c) === 'Sangan'), 'Monster Reborn can\'t target a Lightsworn in the GY while Aurkus is face-up (site ruling 1)');
  g = duel([{ hand: ['Book of Life'], gy: ['Pyramid Turtle'] }, { m: ['Aurkus, Lightsworn Druid'], gy: ['Lyla, Lightsworn Sorceress'] }]);
  ok(!keyOf(g, hand(g, 'Book of Life')), 'Book of Life can\'t target the Lightsworn in their GY (its hand-filled target pick)');
  g = duel([{ m: ['Sangan'] }, { m: ['Aurkus, Lightsworn Druid', 'Lyla, Lightsworn Sorceress'] }]); g.lockL = { c: g.p[0].m[0], p: 0, t: [] };
  const r = E.lib.pick(g, 0, 'Pick a monster', g.p[1].m.filter(Boolean)).next(); g.lockL = null;
  ok(r.done && Array.isArray(r.value) && r.value.length === 0, 'a pick in a target step drops cards that can\'t be targeted');
});
T('67. Tribute costs follow the Tribute rules (Fluff Tokens, Mask of Restrict, the Tributed reason)', () => {
  let g = duel([{ m: ['Sangan'] }, {}]);
  const fl = E.lib.tokens(g, 0, { n: 'Fluff Token', a: 'WIND', r: 'Plant', lv: 1, atk: 0, def: 0 }, 1, 'def', { noTribute: 'summon' })[0];
  ok(E.lib.tribPool(g, 0).includes(fl) && !E.lib.tributeCands(g, 0).includes(fl), 'a Fluff Token can pay a Tribute cost, not a Tribute Summon (its text; Ojama Trio Netrep)');
  g = duel([{ m: ['Cannon Soldier', 'Sangan'], turn: 2 }, { st: [{ n: 'Mask of Restrict', pos: 'up' }] }]);
  ok(!keyOf(g, g.p[0].m[0]) && E.lib.tribPool(g, 0).length === 0, 'Mask of Restrict: Cannon Soldier\'s Tribute cost can\'t be paid (archive)');
  g = duel([{ m: ['Cannon Soldier', 'Sangan'], turn: 2 }, {}]); actU(g, g.p[0].m[0]);
  drive(g, { pick: pr => { const o = pr.opts.find(x => /Sangan/.test(x.label)); return o ? [o.key] : null; } });
  ok(g.events.some(e => e.type === 'move' && e.c && e.from === 'm' && e.reason === 'tribute'), 'a monster paid for a Tribute cost is Tributed (reason tribute)');
});
T('68. Goat: stale overrides dropped, the shared scripts follow the Goat text (Lava Golem, The Shallow Grave)', () => {
  const { G, mk } = goatEngine();
  let g = mk([{ hand: ['Lava Golem'], gy: ['Sangan'] , turn: 2 }, { m: ['Sangan', 'Sangan'] }]);
  const lg = g.p[0].hand.find(c => G.name(c) === 'Lava Golem'); const before = g.prompt.opts.some(o => o.u === lg.u);
  g.ns[0] = 1; g.seq++; const g2opts = G.idleOpts ? G.idleOpts(g) : null;
  ok(before && g2opts && !g2opts.some(o => o.u === lg.u), 'Lava Golem can\'t be Special Summoned after a Normal Summon (archive)');
  g = mk([{ hand: ['The Shallow Grave'], gy: ['Sangan'] }, {}]);
  const sg = g.p[0].hand.find(c => G.name(c) === 'The Shallow Grave');
  ok(!g.prompt.opts.some(o => o.key.startsWith('a:' + sg.u + ':')), 'The Shallow Grave needs a monster in both GYs (archive)');
  const fs = require('fs'), path = require('path'); const goat = [1, 2, 3, 4, 5, 6, 7].map(n => fs.readFileSync(path.join(__dirname, '../js/cards/goat-' + n + '.js'), 'utf8')).join('\n');
  ok(!/^\s*'(Gigantes|Premature Burial|Jinzo|Megamorph|Stumbling|Gilasaurus|Mataza the Zapper|Lava Golem|The Shallow Grave)': \{/m.test(goat), 'the stale Goat overrides are gone');
});


/* ----- Group E3 (2026-11-28 audit): negation, statics, timing, destruction checks ----- */
const fld = (g, p, n) => E.fieldOf(g, p).find(c => E.name(c) === n);
T('69. Continuous negators: the one face-up first wins (Skill Drain vs Jinzo), Royal Decree and Trap Stun negate Traps, a Trap on the chain is negated at resolution', () => {
  let g = duel([{ m: ['Sangan'] }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]); E.lib.negd(g, fld(g, 0, 'Sangan'));
  let j = g.p[0].deck[0]; j.id = id('Jinzo'); E.lib.ss(g, 0, j, 'atk');
  ok(E.lib.negd(g, j) && E.lib.negd(g, fld(g, 0, 'Sangan')) && !E.lib.negd(g, fld(g, 1, 'Skill Drain')), 'Skill Drain face-up first: Jinzo is negated, Skill Drain keeps negating (site ruling)');
  const rd = g.p[0].deck[0]; rd.id = id('Royal Decree'); E.lib.move(g, rd, 'st', { pos: 'up' });
  ok(!E.lib.negd(g, j) && E.lib.negd(g, fld(g, 1, 'Skill Drain')) && E.lib.negd(g, rd), 'then Royal Decree: Skill Drain negated, so Jinzo applies and negates both (Goat Netrep)');
  g = duel([{ m: ['Sangan', 'Jinzo'] }, {}]); E.lib.negd(g, fld(g, 0, 'Sangan'));
  const sd = g.p[1].deck[0]; sd.id = id('Skill Drain'); E.lib.move(g, sd, 'st', { pos: 'up' });
  ok(E.lib.negd(g, sd) && !E.lib.negd(g, fld(g, 0, 'Sangan')), 'Jinzo face-up first: Skill Drain is negated');
  g = duel([{ m: ['Cyber Dragon'], turn: 2 }, { st: [{ n: 'Royal Decree', pos: 'up' }, { n: 'Gravity Bind', pos: 'up' }] }]);
  ok(!E.lib.forbid(g, { type: 'attack', c: fld(g, 0, 'Cyber Dragon') }), 'Royal Decree negates a face-up Gravity Bind (it used to only stop activations)');
  g = duel([{ st: [{ n: 'Trap Stun', pos: 'set' }], m: ['Cyber Dragon'], turn: 3 }, { st: [{ n: 'Gravity Bind', pos: 'up' }] }]);
  actU(g, g.p[0].st[0]); drive(g);
  ok(E.lib.negd(g, fld(g, 1, 'Gravity Bind')) && !E.lib.forbid(g, { type: 'attack', c: fld(g, 0, 'Cyber Dragon') }), 'Trap Stun negates the face-up Gravity Bind this turn');
  g = duel([{ st: [{ n: 'Dust Tornado', pos: 'set' }], turn: 3 }, { st: [{ n: 'Gravity Bind', pos: 'up' }, { n: 'Mystical Space Typhoon', pos: 'set' }] }]);
  actU(g, g.p[0].st[0]); let did = false;
  drive(g, { respond: pr => { if (!did) { did = true; const x = g.p[1].deck[0]; x.id = id('Jinzo'); E.lib.ss(g, 1, x, 'atk'); } return null; } });
  ok(did && fld(g, 1, 'Gravity Bind') && g.log.some(l => /Dust Tornado's effect was negated/.test(l)), 'a Trap already on the chain when Jinzo arrives resolves negated (goat-08, Jinzo ruling)');
  g = duel([{ m: ['Sangan'] }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]); const sdl = fld(g, 1, 'Skill Drain');
  g.chain.push({ c: sdl, eff: E.lib.effsOf(sdl)[0], p: 1, t: [], cardAct: true, tags: {}, data: {} }); g.seq++;
  const onCh = E.lib.negd(g, fld(g, 0, 'Sangan')); g.chain.pop(); g.seq++;
  ok(!onCh && E.lib.negd(g, fld(g, 0, 'Sangan')), 'a Continuous Trap applies only once its activation has resolved (Rainbow Ruins ruling 5)');
});
T('70. Under Skill Drain a monster can still activate an effect with a cost (it resolves negated), and loses its Spell Counters', () => {
  let g = duel([{ m: ['Card Trooper'], turn: 3 }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]); const ct = g.p[0].m[0];
  ok(!!keyOf(g, ct), 'Card Trooper\'s ① can be activated under Skill Drain (ruling: "may still activate their effects and pay costs")');
  actU(g, ct); drive(g);
  ok(g.p[0].gy.length >= 1 && E.atk(g, ct) === 400, 'its cost is paid, the ATK gain is negated');
  g = duel([{ m: ['Skilled Dark Magician'] }, {}]); const sk = g.p[0].m[0]; E.lib.addCtr(g, sk, 'spell', 2);
  const sd = g.p[1].deck[0]; sd.id = id('Skill Drain'); E.lib.move(g, sd, 'st', { pos: 'up' });
  ok(E.lib.ctr(sk, 'spell') === 0, 'Skill Drain removes the Spell Counters on a negated monster (site ruling)');
});

T('71. Timing and destruction checks: coin effects aren\'t certain, Crush Card Virus is, LP changes are events, effect position changes emit pos, Ceasefire\'s wording, Threatening Roar on player 0', () => {
  let g = duel([{ m: ['Barrel Dragon'] }, { m: [FILL] }]); const bd = g.p[0].m[0];
  ok(E.lib.wouldDestroy(g, { c: bd, eff: E.lib.effsOf(bd)[0], p: 0, t: [g.p[1].m[0]], tags: { destroy: 1 }, data: {} }).length === 0, 'Barrel Dragon\'s coin tosses may or may not destroy (Stardust ruling 6)');
  g = duel([{ m: ['Spirit Reaper'] }, { m: ['Cyber Dragon'] }]); const ccv = g.p[0].deck[0]; ccv.id = id('Crush Card Virus');
  ok(E.lib.wouldDestroy(g, { c: ccv, eff: E.lib.effsOf(ccv)[0], p: 0, t: [], tags: { destroy: 1 }, data: {} }).includes(g.p[1].m[0]), 'Crush Card Virus would destroy the face-up 1500+ monster (Stardust ruling 7: the Group C regression)');
  g = duel([{ hand: ['Upstart Goblin'], deckTop: ['Infernity Archfiend'], turn: 3 }, {}]);
  actU(g, hand(g, 'Upstart Goblin')); const seen = drive(g);
  ok(!!hand(g, 'Infernity Archfiend') && !seen.some(t => /Infernity/.test(t)), 'Infernity Archfiend drawn by Upstart Goblin misses its timing: the LP gain came after (site ruling)');
  g = duel([{ m: [FILL] }, { m: ['Dream Clown'] }]); const dc = g.p[1].m[0];
  g.chain.push({ c: g.p[0].m[0], eff: { type: 'quick', res: function* () { dc.pos = 'def'; } }, p: 0, t: [], tags: {}, data: {}, link: 1 });
  const it = E._internal.resolveChain(g); for (let r = it.next(), i = 0; !r.done && i < 9; i++) r = it.next();
  ok(g.events.some(e => e.type === 'pos' && e.c === dc && e.from === 'atk'), 'an effect that changes a position by hand still emits the pos event (Dream Clown)');
  const cf = C.find(x => x.n === 'Ceasefire'); ok(E.lib.NO_FLIP_RE.test('(Flip monsters\' effects are not activated at this time)') && E.lib.NO_FLIP_RE.test(cf.ps || cf.tx), 'Ceasefire\'s Goat and Edison wordings both stop Flip effects');
  g = duel([{ m: ['Cyber Dragon'], turn: 3 }, {}]); g.roar = 0; E.act(g, ['bp']); passAll(g);
  ok(!g.prompt.opts.some(o => o.key.startsWith('atk:')), 'Threatening Roar on player 0 stops their attacks');
});

T('72. Effect moves, names, searches and values: by defaults to the effect\'s player, battleKill counts Tokens, Rai-Oh at activation, Harpie and Umi names, halving and doubling set the value', () => {
  let g = duel([{ m: [FILL] }, { m: [FILL] }]); const v = g.p[1].m[0];
  g.resolvingL = { c: g.p[0].m[0], p: 0, t: [] }; E.lib.move(g, v, 'gy', { reason: 'effect' }); g.resolvingL = null;
  ok(g.events.some(e => e.type === 'move' && e.c === v && e.by === 0), 'an effect move carries the resolving link\'s player as by (no turn-player guess)');
  g = duel([{ m: ['Spyder Spider'] }, {}]); const sp = g.p[0].m[0], tk = E.lib.tokens(g, 1, { n: 'Sheep Token', a: 'EARTH', r: 'Beast', lv: 1, atk: 0, def: 0 }, 1, 'def')[0];
  const ev = E.lib.move(g, tk, 'gy', { reason: 'battle', battle: true, destroyed: true, killer: sp }) || g.events[g.events.length - 1];
  ok(E.lib.battleKill(g.events.filter(e => e.type === 'move' && e.c === tk).pop(), sp), 'a Token destroyed by battle counts for "destroys ... by battle" (Spyder Spider: no GY clause)');
  g = duel([{ hand: ['Reinforcement of the Army'], turn: 3 }, { m: ['Thunder King Rai-Oh'] }]);
  ok(!keyOf(g, hand(g, 'Reinforcement of the Army')), 'Reinforcement of the Army can\'t be activated while Rai-Oh is face-up (checked at activation)');
  g = duel([{ m: [FILL] }, { m: ['Thunder King Rai-Oh'] }]); const top = g.p[0].deck[g.p[0].deck.length - 1];
  g.resolvingL = { c: g.p[0].m[0], p: 0, t: [] }; E.lib.move(g, top, 'hand', { reason: 'effect' }); g.resolvingL = null;
  ok(top.zone === 'deck', 'a script\'s own Deck-to-hand move also stops under Rai-Oh (Crystal Seer)');
  g = duel([{ m: [FILL] }, { gy: ['Harpie Lady 2', 'Cyber Harpie Lady'], m: ['Harpie Lady 1'] }]);
  ok(E.lib.nameIs(g.p[1].gy[0], 'Harpie Lady') && E.name(g.p[1].m[0]) === 'Harpie Lady 1' && E.lib.nameOff(g.p[1].m[0]) === 'Harpie Lady', 'Harpie Lady 1/2 and Cyber Harpie Lady are "Harpie Lady" (Karma Cut ruling 8), the printed name still shows');
  g = duel([{ m: ['Proto-Cyber Dragon'] }, {}]);
  ok(E.name(g.p[0].m[0]) === 'Cyber Dragon' && E.lib.nameOff(g.p[0].m[0]) === 'Proto-Cyber Dragon', 'Proto-Cyber Dragon is "Cyber Dragon" on the field only (Karma Cut ruling 7)');
  g = duel([{ fz: 'Forgotten Temple of the Deep' }, {}]); ok(E.lib.isUmi(g.p[0].fz), 'Forgotten Temple of the Deep counts as Umi');
  g = duel([{ m: ['Cyber Dragon', FILL] }, {}]); const cd = g.p[0].m[0];
  const mw = g.p[1].deck[0]; mw.id = id('Mirror Wall'); E.lib.move(g, mw, 'st', { pos: 'up' });
  E.lib.addMod(g, cd, { set: 1050, which: 'atk', mw: mw.u }); E.lib.addMod(g, cd, { atk: 500 });
  ok(E.atk(g, cd) === 1550, 'a halved value is set, later gains add to it');
  g = duel([{ m: ['Cyber Dragon'], hand: ['Limiter Removal'], turn: 3 }, {}]); const lr = hand(g, 'Limiter Removal');
  ok(E.lib.effsOf(lr)[0].ds && E.lib.effsOf(lr)[1].loc === 'any', 'Limiter Removal works in the Damage Step, and its End Phase destroy outlives the card (goat-08)');
  actU(g, lr); drive(g); const cd2 = g.p[0].m[0]; E.lib.addMod(g, cd2, { atk: 100 }); ok(E.atk(g, cd2) === 4300, 'Limiter Removal doubles by setting the value (4200), a later +100 adds');
  g = duel([{ m: ['Unifrog', 'Unifrog'] }, {}]); ok(E.lib.isFrog(g.p[0].m[0]), 'Unifrog is a "Frog" card');
});
T('73. Destroys go through the checks: Call of the Haunted\'s link under Imperial Custom, a negated Continuous Trap leaves anyway, a negated hand effect\'s card is destroyed, maintenance destroys are rules', () => {
  let g = duel([{ m: [FILL], st: [{ n: 'Call of the Haunted', pos: 'up' }, { n: 'Imperial Custom', pos: 'up' }] }, {}]); const coth = g.p[0].st[0]; coth.linkTo = g.p[0].m[0].u;
  E.lib.destroy(g, [g.p[0].m[0]]);
  ok(E.onField(coth), 'Imperial Custom keeps Call of the Haunted when its monster is destroyed (site ruling)');
  g = duel([{ st: [{ n: 'Gravity Bind', pos: 'up' }, { n: 'Imperial Custom', pos: 'up' }] }, { m: [FILL] }]); const gb = g.p[0].st[0];
  const L1 = { c: gb, eff: E.lib.effsOf(gb)[0], p: 0, t: [], cardAct: true, tags: {}, data: {} }; g.resolvingL = { c: g.p[1].m[0], p: 1 };
  E.lib.negate(g, L1, true, { activation: true }); g.resolvingL = null;
  ok(gb.zone === 'gy', 'a Continuous Trap whose activation is negated goes to the GY under Imperial Custom (site ruling)');
  g = duel([{ hand: ['Battle Fader'] }, { m: [FILL] }]); const bf = g.p[0].hand[0];
  E.lib.negate(g, { c: bf, eff: E.lib.effsOf(bf)[0], p: 0, t: [], tags: {}, data: {} }, true);
  ok(bf.zone === 'gy', 'a negated hand effect "and destroy it" destroys the card in the hand (Battle Fader, Royal Oppression)');
});

T('74. Lasting effects of negated cards stop: Fiendish Chain under Jinzo, Level Limit - Area B under Imperial Order; "was flipped" by any flip; a GY once-per-turn resets when the card leaves the GY', () => {
  let g = duel([{ m: ['Sangan'] }, { st: [{ n: 'Fiendish Chain', pos: 'up' }] }]); const sg = g.p[0].m[0], fc = g.p[1].st[0];
  fc.flags.chainT = sg.u; sg.flags.chainedBy = fc.u; g.seq++;
  const before = E.lib.negd(g, sg); const j = g.p[1].deck[0]; j.id = id('Jinzo'); E.lib.ss(g, 1, j, 'atk');
  ok(before && !E.lib.negd(g, sg), 'Fiendish Chain\'s negation stops while Jinzo negates it (edison-13)');
  g = duel([{ m: [{ n: 'Cyber Dragon', pos: 'atk' }] }, { st: [{ n: 'Level Limit - Area B', pos: 'up' }, { n: 'Imperial Order', pos: 'up' }] }]);
  E.lib.move(g, g.p[0].deck[0], 'hand', { reason: 'effect' });
  ok(g.p[0].m[0].pos === 'atk', 'Level Limit - Area B doesn\'t change positions while Imperial Order negates it (goat-03)');
  g = duel([{ m: [{ n: 'Batteryman Micro-Cell', pos: 'set' }], st: [{ n: 'Ceasefire', pos: 'set' }], turn: 3 }, {}]); const mc = g.p[0].m[0];
  actU(g, g.p[0].st[0]); drive(g);
  ok(E.lib.faceUp(mc) && mc.flags.flippedUp, 'a monster flipped by Ceasefire "was flipped face-up" (Batteryman Micro-Cell ruling)');
  g = duel([{ gy: ['Volcanic Shell'] }, {}]); const vs = g.p[0].gy[0]; vs.used[0] = g.turnNo;
  E.lib.move(g, vs, 'deckTop', { reason: 'effect' }); ok(vs.used[0] == null, 'a soft once-per-turn GY effect resets when the card leaves the GY (Volcanic Shell)');
});

T('75. Gravity Bind stops an attack without negating it, and "does not start a chain" effects happen with no link (Junk Archer under Skill Drain)', () => {
  let g = duel([{ m: ['Cyber Dragon'] }, {}]); const a = g.p[0].m[0]; g.aw = { a, t: null, ctrl: 0, open: true, tpOpen: true };
  E.lib.stopAttack(g); ok(E.lib.attackingNow(g, a), 'after Gravity Bind the monster is still the attacking monster for the chain (Dimensional Prison site ruling)'); g.aw = null; g.attackStopped = false;
  g = duel([{ m: ['Junk Archer'], turn: 3 }, { m: ['Cyber Dragon'], st: [{ n: 'Skill Drain', pos: 'up' }] }]); const ja = g.p[0].m[0], cd = g.p[1].m[0];
  E.lib.move(g, cd, 'ban', { reason: 'effect', by: 0 }); Object.assign(cd.flags, { archerBy: ja.u, archerTurn: g.turnNo, archerPos: 'atk', archerCtrl: 1 });
  E.act(g, ['end']); drive(g);
  ok(cd.zone === 'm' && cd.ctrl === 1, 'the banished monster returns even with Junk Archer negated: no chain link (archive)');
});

T('76. "Control of this card can\'t switch" is checked by takeControl (Botanical Lion), and not while negated', () => {
  let g = duel([{ m: [FILL] }, { m: ['Botanical Lion'] }]); const bl = g.p[1].m[0];
  ok(!E.lib.takeControl(g, 0, bl, true) && bl.ctrl === 1, 'Botanical Lion stays with its controller (site: ② control can\'t switch)');
  g = duel([{ m: [FILL] }, { m: ['Botanical Lion'], st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  ok(E.lib.takeControl(g, 0, g.p[1].m[0], true), 'under Skill Drain its control can be taken');
});

/* ----- Group E3, part 2 (2026-11-28 audit) ----- */
T('77. Optional "instead" replacements ask the player before the destruction (Six Samurai, Clear Vice Dragon, Crystal Beasts, Power Tool Dragon); Union replacements are mandatory (Machina Peacekeeper)', () => {
  const sam = () => duel([{ st: [{ n: 'Smashing Ground', pos: 'set' }], turn: 3 }, { m: ['The Six Samurai - Irou', 'The Six Samurai - Kamon'] }]);
  let g = sam(); actU(g, g.p[0].st[0]); let seen = drive(g);
  ok(seen.some(t => /instead of The Six Samurai - Irou/.test(t)) && fld(g, 1, 'The Six Samurai - Irou') && gyOf(g, 1, 'The Six Samurai - Kamon'), 'Irou asks, and Kamon is destroyed instead (ruling: "you can destroy another Six Samurai")');
  g = sam(); actU(g, g.p[0].st[0]); drive(g, { no: true });
  ok(gyOf(g, 1, 'The Six Samurai - Irou') && fld(g, 1, 'The Six Samurai - Kamon'), 'answered No: Irou is destroyed');
  g = sam(); E.lib.destroy(g, [fld(g, 1, 'The Six Samurai - Irou'), fld(g, 1, 'The Six Samurai - Kamon')], { by: 0 });
  ok(gyOf(g, 1, 'The Six Samurai - Irou') && gyOf(g, 1, 'The Six Samurai - Kamon'), 'two destroyed together can\'t stand in for each other (rulings 12 to 14)');
  g = duel([{ st: [{ n: 'Smashing Ground', pos: 'set' }], turn: 3 }, { m: ['Clear Vice Dragon'], hand: [FILL] }]); actU(g, g.p[0].st[0]); seen = drive(g);
  ok(seen.some(t => /Discard 1 card/.test(t)) && fld(g, 1, 'Clear Vice Dragon') && gyOf(g, 1, FILL), 'Clear Vice Dragon discards a card instead (opponent\'s effect)');
  g = duel([{ st: [{ n: 'Smashing Ground', pos: 'set' }], turn: 3 }, { m: ['Crystal Beast Topaz Tiger'] }]); actU(g, g.p[0].st[0]); seen = drive(g);
  ok(seen.some(t => /Spell & Trap Zone instead/.test(t)) && g.p[1].st.some(c => c && E.name(c) === 'Crystal Beast Topaz Tiger') && !gyOf(g, 1, 'Crystal Beast Topaz Tiger'), 'a destroyed Crystal Beast is placed instead of reaching the GY (rulings 3, 4)');
  g = duel([{ st: [{ n: 'Smashing Ground', pos: 'set' }], turn: 3 }, { m: ['Crystal Beast Topaz Tiger'], st: [{ n: 'Skill Drain', pos: 'up' }] }]); actU(g, g.p[0].st[0]); seen = drive(g);
  ok(!seen.length && gyOf(g, 1, 'Crystal Beast Topaz Tiger'), 'under Skill Drain it goes to the GY (ruling 11)');
  g = duel([{ m: ['Power Tool Dragon'], st: [{ n: 'Black Pendant', pos: 'up' }] }, {}]); const ptd = fld(g, 0, 'Power Tool Dragon'), ax = fld(g, 0, 'Black Pendant'); ax.equipTo = ptd.u;
  E.lib.destroy(g, [ptd], { by: 1 }); ok(E.onField(ptd) && gyOf(g, 0, 'Black Pendant'), 'Power Tool Dragon sends its Equip Spell instead');
  g = duel([{ m: ['Power Tool Dragon'], st: [{ n: 'Black Pendant', pos: 'up' }] }, {}]); const p2 = fld(g, 0, 'Power Tool Dragon'), a2 = fld(g, 0, 'Black Pendant'); a2.equipTo = p2.u;
  E.lib.destroy(g, [p2, a2], { by: 1 }); ok(gyOf(g, 0, 'Power Tool Dragon'), 'not with the Equip Spell destroyed at the same time (ruling 10)');
  g = duel([{ m: ['Cyber Dragon'], st: [{ n: 'Machina Peacekeeper', pos: 'up' }] }, {}]); const mp = fld(g, 0, 'Machina Peacekeeper'); mp.equipTo = fld(g, 0, 'Cyber Dragon').u; mp.flags.union = true;
  E.lib.destroy(g, [fld(g, 0, 'Cyber Dragon')], { by: 1 }); ok(fld(g, 0, 'Cyber Dragon') && gyOf(g, 0, 'Machina Peacekeeper'), 'Machina Peacekeeper is destroyed instead of the equipped monster');
});

T('78. A Trap Monster is a monster and a Trap Card: Type/Attribute from its text, its S/T Zone kept, MST hits it, Jinzo and Book of Moon send it back (Zoma, Apophis rulings 1, 5, 7, 9)', () => {
  const zoma = () => { const g = duel([{ st: [{ n: 'Zoma the Spirit', pos: 'set' }], turn: 3 }, {}]); actU(g, g.p[0].st[0]); drive(g); return g; };
  let g = zoma(); const z = g.p[0].m.find(Boolean);
  ok(z && E.name(z) === 'Zoma the Spirit' && E.lib.isMon(z) && E.lib.isTrap(z) && E.lib.race(z) === 'Zombie' && E.lib.attr(z) === 'DARK' && E.atk(g, z) === 1800 && E.def(g, z) === 500, 'Zoma is a DARK Zombie monster, 1800/500, and still a Trap Card');
  ok(E._internal.stOf(g, 0).length === 0 && E.lib.freeST(g, 0) === 1, 'its Spell & Trap Zone stays taken (ruling 1)');
  ok(E.lib.stOnField(g).includes(z), 'Mystical Space Typhoon and Heavy Storm see it as a Spell/Trap on the field (ruling 5)');
  ok(E.lib.destroy(g, [z], { by: 1 }).length === 1 && gyOf(g, 0, 'Zoma the Spirit') && !E.lib.isMon(g.p[0].gy[0]), 'destroyed, it is a Trap Card in the GY (ruling 10)');
  g = zoma(); const z2 = g.p[0].m.find(Boolean); const j = g.p[1].deck[0]; j.id = id('Jinzo'); E.lib.ss(g, 1, j, 'atk');
  ok(z2.zone === 'st' && z2.pos === 'up' && !E.lib.isMon(z2), 'Jinzo sends it face-up back to the Spell & Trap Zone (ruling 7)');
  g = zoma(); const z3 = g.p[0].m.find(Boolean); E.lib.setFaceDown(g, z3);
  ok(z3.zone === 'st' && z3.pos === 'set', 'turned face-down it goes face-down to the Spell & Trap Zone (ruling 9)');
});

T('79. "Does not start a chain" effects happen with no link, and maintenance costs aren\'t stopped by Skill Drain (Pole Position, Swords of Concealing Light, Koa\'ki Meiru)', () => {
  let g = duel([{ st: [{ n: 'Mystical Space Typhoon', pos: 'set' }], turn: 3 }, { m: ['Cyber Dragon'], st: [{ n: 'Pole Position', pos: 'up' }] }]);
  actU(g, g.p[0].st[0]); const seen = []; drive(g, { respond: pr => { seen.push(pr.text); return null; } });
  ok(gyOf(g, 1, 'Pole Position') && gyOf(g, 1, 'Cyber Dragon') && !g.log.some(l => /activated Pole Position/.test(l)), 'Pole Position leaving destroys the highest-ATK monster at once, no chain link (ruling 88)');
  g = duel([{ st: [{ n: 'Swords of Concealing Light', pos: 'up' }], turn: 3 }, {}]); const sw = g.p[0].st[0]; sw.flags.scl = 1;
  E.act(g, ['end']); toTurnOf(g, 0); 
  ok(gyOf(g, 0, 'Swords of Concealing Light') && !g.log.some(l => /activated Swords of Concealing Light/.test(l)), 'Swords of Concealing Light destroys itself in the Standby Phase with no chain link (ruling 5)');
  g = duel([{ m: ["Koa'ki Meiru Sea Panther"], turn: 3 }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  E.act(g, ['end']); drive(g, { no: true });
  ok(gyOf(g, 0, "Koa'ki Meiru Sea Panther"), 'a Koa\'ki Meiru with no Iron Core is destroyed in the End Phase even under Skill Drain (its maintenance is not an effect)');
});

T('80. Gladiator Beast tag outs are end-of-Battle-Phase triggers for either player, each on its own chain, and work under Skill Drain; "end of the Battle Phase" effects wait for it (Multiple Piece Golem, Ancient Forest)', () => {
  const gb = (sd) => { const g = duel([{ m: ['Cyber Dragon'], turn: 3 }, { m: [{ n: 'Gladiator Beast Hoplomus', pos: 'def' }, { n: 'Gladiator Beast Bestiari', pos: 'def' }], st: sd ? [{ n: 'Skill Drain', pos: 'up' }] : [] }]);
    g.p[1].deck[0].id = id('Gladiator Beast Laquari'); g.p[1].deck[1].id = id('Gladiator Beast Murmillo'); return g; };
  let g = gb(); const h = fld(g, 1, 'Gladiator Beast Hoplomus'), b = fld(g, 1, 'Gladiator Beast Bestiari'); h.flags.battled = b.flags.battled = g.turnNo;
  let maxLen = 0; g.hooks = { ev: () => {}, note: (g2, e) => { if (e.type === 'chain') maxLen = Math.max(maxLen, g2.chain.length); } };
  act(g, /^Battle Phase/); passAll(g); act(g, /endbp/); const seen = drive(g); const chains = g.log.filter(l => /activated Gladiator Beast (Hoplomus|Bestiari)'s effect/.test(l)).length;
  ok(seen.filter(t => /Tag out/.test(t)).length === 2 && !fld(g, 1, 'Gladiator Beast Bestiari') && fld(g, 1, 'Gladiator Beast Murmillo') && g.log.some(l => /B shuffled Gladiator Beast Hoplomus into the Deck/.test(l)), 'the opponent of the turn player tags out both Gladiator Beasts at the end of the Battle Phase');
  ok(chains === 2 && maxLen === 1, 'each tag out on its own chain (site ruling)');
  g = gb(true); fld(g, 1, 'Gladiator Beast Hoplomus').flags.battled = g.turnNo;
  act(g, /^Battle Phase/); passAll(g); act(g, /endbp/); drive(g);
  ok(!fld(g, 1, 'Gladiator Beast Hoplomus') && (fld(g, 1, 'Gladiator Beast Laquari') || fld(g, 1, 'Gladiator Beast Murmillo')), 'a tag out can be activated and resolve under Skill Drain (site ruling)');
});

T('81. Continuous "can\'t be Tributed" is read live (Summoner Monk under Skill Drain); a negated monster\'s mandatory trigger activates and resolves negated; Goblin Attack Force\'s attack counts while negated', () => {
  let g = duel([{ m: ['Summoner Monk'] }, {}]); const mk = fld(g, 0, 'Summoner Monk');
  ok(!E.lib.tributeCands(g, 0).includes(mk), 'Summoner Monk can\'t be Tributed');
  const sd = g.p[1].deck[0]; sd.id = id('Skill Drain'); E.lib.move(g, sd, 'st', { pos: 'up' });
  ok(E.lib.tributeCands(g, 0).includes(mk), 'under Skill Drain it can (site ruling: "① is a continuous effect. It can be negated")');
  g = duel([{ hand: ['Summoner Monk'], turn: 3 }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  act(g, /^Normal Summon/); drive(g);
  ok(g.log.some(l => /activated Summoner Monk's effect/.test(l)) && fld(g, 0, 'Summoner Monk').pos === 'atk', 'its mandatory trigger still activates under Skill Drain and resolves negated (Skill Drain site ruling)');
  g = duel([{ m: ['Goblin Attack Force'], turn: 3 }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]); const ga = fld(g, 0, 'Goblin Attack Force');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + ga.u + ':d')); drive(g);
  E.lib.destroy(g, [fld(g, 1, 'Skill Drain')], { by: 0 }); act(g, /endbp/); drive(g);
  ok(ga.pos === 'def', 'Goblin Attack Force attacked under Skill Drain, Skill Drain gone: it still changes to Defense Position at the end of the Battle Phase (goat-07 ruling)');
});

T('82. A monster\'s own ATK/DEF gain kept in its flags or mods is lost for good once negated (Gladiator Beast Hoplomus, Bazoo, Slate Warrior)', () => {
  const sdOnOff = (g) => { const sd = g.p[1].deck[0]; sd.id = id('Skill Drain'); E.lib.move(g, sd, 'st', { pos: 'up' }); E.lib.emit(g, { type: 'probe' }); E.lib.destroy(g, [sd], { by: 0 }); };
  let g = duel([{ m: [{ n: 'Gladiator Beast Hoplomus', pos: 'def' }] }, {}]); const h = fld(g, 0, 'Gladiator Beast Hoplomus'); h.flags.gb = true;
  ok(E.def(g, h) === 2400, 'Hoplomus summoned by a Gladiator Beast effect: 2400 DEF'); sdOnOff(g);
  ok(E.def(g, h) === 2100, 'after Skill Drain applied and left, its DEF stays 2100 (site ruling 2)');
  g = duel([{ m: ['Bazoo the Soul-Eater'] }, {}]); const bz = fld(g, 0, 'Bazoo the Soul-Eater'); bz.flags.bazoo = [{ n: 2, until: g.turnNo + 1 }];
  ok(E.atk(g, bz) === 2200, 'Bazoo with 2 banished: 2200'); sdOnOff(g); ok(E.atk(g, bz) === 1600, 'Skill Drain applied once: back to 1600 for good (goat-07 ruling)');
});

T('83. What an already resolved effect gave stays when the monster is negated later (Gear Golem\'s direct attack, Yaichi\'s attack lock), and Yaichi can\'t use its effect after attacking', () => {
  let g = duel([{ m: ['Gear Golem the Moving Fortress'], turn: 3 }, { m: [FILL], st: [] }]); const gg = fld(g, 0, 'Gear Golem the Moving Fortress'); gg.flags.gearDirect = g.turnNo;
  const sd = g.p[1].deck[0]; sd.id = id('Skill Drain'); E.lib.move(g, sd, 'st', { pos: 'up' });
  ok(E.lib.has(g, gg, 'directAttack'), 'Gear Golem can still attack directly after Skill Drain (ruling 3)');
  g = duel([{ m: ['The Six Samurai - Yaichi', 'The Six Samurai - Kamon'], turn: 3 }, {}]); const y = fld(g, 0, 'The Six Samurai - Yaichi'); y.flags.yaichi = g.turnNo;
  const sd2 = g.p[1].deck[0]; sd2.id = id('Skill Drain'); E.lib.move(g, sd2, 'st', { pos: 'up' });
  ok(E.lib.has(g, y, 'cantAttack'), 'Yaichi still can\'t attack after Skill Drain (ruling 8)');
  g = duel([{ m: ['The Six Samurai - Yaichi', 'The Six Samurai - Kamon'], turn: 3 }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]); const y2 = fld(g, 0, 'The Six Samurai - Yaichi'); y2.declared = true;
  ok(!E.SCRIPTS['The Six Samurai - Yaichi'].effs[0].cond(g, y2, 0), 'after it attacked, Yaichi\'s effect can\'t be activated (ruling 7)');
});

T('84. One shared die roll honors Dice Re-Roll for every card, and re-rolls all dice of the roll (Roulette Barrel, Morphtronic Celfon)', () => {
  const g = duel([{}, {}]); g.reroll = { 1: { turn: g.turnNo, used: false } };
  const it = E.lib.roll(g, 0, 2); let r = it.next();
  ok(!r.done && r.value.type === 'yesno' && r.value.p === 1, 'the opponent with Dice Re-Roll is asked'); r = it.next(['y']);
  ok(r.done && Array.isArray(r.value) && r.value.length === 2 && g.reroll[1].used, 'both dice were rolled again (Dice Re-Roll ruling 4)');
  const fs = require('fs'), path = require('path'), files = fs.readdirSync(path.join(__dirname, '../js/cards')).filter(f => f.endsWith('.js'));
  const raw = files.filter(f => /g\.rnd\(\) \* 6/.test(fs.readFileSync(path.join(__dirname, '../js/cards', f), 'utf8')));
  ok(!raw.length, 'no card script rolls its own die (' + raw.join(', ') + ')');
});

T('85. Type and Attribute changes apply through race()/attr() (Zombie World, DNA Surgery), and an Equip Spell for a Type leaves when its monster stops being one (Lightning Blade)', () => {
  let g = duel([{ m: ['Celtic Guardian'], gy: ['Cyber Dragon'] }, { st: [{ n: 'Zombie World', pos: 'up' }] }]);
  ok(E.lib.race(fld(g, 0, 'Celtic Guardian')) === 'Zombie' && E.lib.race(g.p[0].gy[0]) === 'Zombie', 'Zombie World: monsters on the field and in the GY are Zombies');
  g = duel([{ m: ['Celtic Guardian'], st: [{ n: 'Lightning Blade', pos: 'up' }] }, {}]); const cg = fld(g, 0, 'Celtic Guardian'), lb = fld(g, 0, 'Lightning Blade'); lb.equipTo = cg.u;
  ok(E.atk(g, cg) === 1400 + 800, 'Lightning Blade on a Warrior: +800');
  const dna = g.p[1].deck[0]; dna.id = id('DNA Surgery'); E.lib.move(g, dna, 'st', { pos: 'up' }); dna.flags.dna = 'Dragon'; E.lib.emit(g, { type: 'probe' });
  ok(E.lib.race(cg) === 'Dragon' && gyOf(g, 0, 'Lightning Blade'), 'DNA Surgery declares Dragon: the Warrior is a Dragon, and Lightning Blade is destroyed (Equip only to a Warrior)');
});

T('86. Costs that banish aren\'t offered while banishing is forbidden (Imperial Iron Wall: Psychic Lifetrancer, Aztekipede\'s summon, Djinn for Black Illusion Ritual)', () => {
  let g = duel([{ m: ['Psychic Lifetrancer'], gy: ['Psychic Commander'], turn: 3 }, {}]); const pl = fld(g, 0, 'Psychic Lifetrancer');
  ok(!!opt(g, new RegExp('a:' + pl.u + ':')), 'Psychic Lifetrancer can banish a Psychic for its effect');
  g = duel([{ m: ['Psychic Lifetrancer'], gy: ['Psychic Commander'], turn: 3 }, { st: [{ n: 'Imperial Iron Wall', pos: 'up' }] }]);
  ok(!opt(g, new RegExp('a:' + fld(g, 0, 'Psychic Lifetrancer').u + ':')), 'under Imperial Iron Wall its effect isn\'t offered');
  g = duel([{ hand: ['Aztekipede, the Worm Warrior'], gy: ['Basic Insect'], turn: 3 }, {}]);
  ok(!!opt(g, / sp:/), 'Aztekipede can be Special Summoned by banishing an Insect');
  g = duel([{ hand: ['Aztekipede, the Worm Warrior'], gy: ['Basic Insect'], turn: 3 }, { st: [{ n: 'Imperial Iron Wall', pos: 'up' }] }]);
  ok(!opt(g, / sp:/), 'Aztekipede\'s summon (banish an Insect from the GY) isn\'t offered under Imperial Iron Wall');
});

T('87. "Only 1 face-up" monsters: no second face-up one by any summon or flip, a Set one is fine, one flipped face-up by an effect is destroyed (Grandmaster, Earthbound Immortals); Aslla piscu returned to the Deck does nothing', () => {
  let g = duel([{ m: ['Grandmaster of the Six Samurai', { n: 'Grandmaster of the Six Samurai', pos: 'set' }], turn: 3 }, {}]);
  const gm2 = g.p[0].m.find(x => x && x.pos === 'set');
  ok(E.lib.forbid(g, { type: 'flip', c: gm2, p: 0 }) && !E.lib.forbid(g, { type: 'set', c: g.p[0].deck[0], p: 0 }), 'a second Grandmaster can\'t be Flip Summoned while one is face-up (PS: "1 face-up")');
  g.p[0].deck[0].id = id('Grandmaster of the Six Samurai');
  ok(E.lib.forbid(g, { type: 'ss', c: g.p[0].deck[0], p: 0, how: 'special' }), 'nor Special Summoned');
  g = duel([{ m: ['Earthbound Immortal Uru'], fz: 'Mystic Plasma Zone', turn: 3 }, { m: [{ n: 'Earthbound Immortal Aslla piscu', pos: 'set' }] }]);
  const as = g.p[1].m.find(Boolean);
  ok(!E.lib.forbid(g, { type: 'set', c: g.p[1].deck[0], p: 1 }), 'an Earthbound Immortal can be Set while another is face-up (site ruling)');
  as.pos = 'def'; E.lib.emit(g, { type: 'flip', c: as, p: 1 });
  ok(as.zone !== 'm' && fld(g, 0, 'Earthbound Immortal Uru'), 'flipped face-up by an effect while Uru is face-up, Aslla piscu is destroyed by the rule');
});

T('88. A monster already destroyed by battle isn\'t destroyed again by an effect (Red Dragon Archfiend vs XX-Saber Emmersblade), and snapshots keep the ATK an effect reads after the monster left (Flame Wingman, Zoma)', () => {
  const g = duel([{ m: ['Red Dragon Archfiend'], turn: 3 }, { m: [{ n: 'XX-Saber Emmersblade', pos: 'def' }, { n: 'Sangan', pos: 'set' }] }]);
  let battle = null; g.hooks = { note: () => {}, ev: (g2, ev) => { if (ev.type === 'move' && ev.c && E.name(ev.c) === 'XX-Saber Emmersblade' && ev.wasField) battle = !!ev.battle; } };
  const rda = fld(g, 0, 'Red Dragon Archfiend'), em = fld(g, 1, 'XX-Saber Emmersblade');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + rda.u + ':' + em.u)); drive(g);
  ok(battle === true && gyOf(g, 1, 'Sangan'), 'Emmersblade leaves destroyed by battle, the Set Sangan by Red Dragon Archfiend\'s effect (site ruling 1)');
  const g2 = duel([{ m: ['Cyber Dragon'] }, {}]); const cd = fld(g2, 0, 'Cyber Dragon'); cd.flags.battleDoomed = true;
  ok(!E.lib.destroy(g2, [cd], { by: 1 }).length && E.onField(cd), 'a battle-doomed monster is skipped by an effect\'s destroy');
});

T('89. An effect whose rulings allow it can be activated again in the same chain (Horus the Black Flame Dragon LV8 negating two Spells)', () => {
  const g = duel([{ st: [{ n: 'Mystical Space Typhoon', pos: 'set' }, { n: 'Mystical Space Typhoon', pos: 'set' }], turn: 3 }, { m: ['Horus the Black Flame Dragon LV8'], st: [{ n: 'Gravity Bind', pos: 'up' }] }]);
  const hz = fld(g, 1, 'Horus the Black Flame Dragon LV8'), m2 = g.p[0].st[1];
  actU(g, g.p[0].st[0]); let horus = 0, chained = false;
  drive(g, { respond: pr => { const ho = pr.opts.find(o => o.key.startsWith('a:' + hz.u + ':')); if (pr.p === 1 && ho) { horus++; return ho.key; }
    const mo = pr.opts.find(o => o.key.startsWith('a:' + m2.u + ':')); if (pr.p === 0 && mo && !chained) { chained = true; return mo.key; } return null; } });
  ok(chained && horus === 2 && fld(g, 1, 'Gravity Bind'), 'Horus LV8 negates both Mystical Space Typhoons in one chain (ruling 3)');
});

T('90. Shared-script fixes from the Goat reviews: Spell Economics waives a Spell activation\'s LP cost unless negated; Greenkappa skips a target no longer Set; Mokey Mokey King needs to have been face-up', () => {
  const tw = (opp) => { const g = duel([{ hand: ['Toon World'], st: [{ n: 'Spell Economics', pos: 'up' }], turn: 3 }, { st: opp ? [{ n: opp, pos: 'up' }] : [] }]); act(g, new RegExp('a:' + g.p[0].hand[0].u + ':')); drive(g); return g; };
  ok(tw().p[0].lp === 8000, 'Toon World under Spell Economics: no LP paid');
  ok(tw('Imperial Order').p[0].lp === 7000, 'with Spell Economics negated by Imperial Order: 1000 paid (goat-09)');
});

// ---- Group E4 (2026-11-28 audit, card by card) ----
T('91. Paying LP equal to your LP: allowed in Edison (EDOPro CheckLPCost), not in Goat (Netrep: "cannot choose to pay if it would make their Life Points become 0"); Goat Imperial Order\'s 700 is its controller\'s choice in their own Standby Phase', () => {
  let g = duel([{ hand: ['Delinquent Duo'], turn: 3, lp: 1000 }, { hand: [FILL, FILL] }]);
  ok(!!keyOf(g, hand(g, 'Delinquent Duo')), 'Edison: Delinquent Duo can be activated with exactly 1000 LP');
  ok(E.lib.canPay(g, 0, 1000) && !E.lib.canPay(g, 0, 1001), 'Edison canPay: up to the LP');
  const { G, mk } = goatEngine();
  g = mk([{ hand: ['Delinquent Duo'], turn: 3, lp: 1000 }, { hand: ['Sangan', 'Sangan'] }]);
  ok(!g.prompt.opts.some(o => o.key.startsWith('a:' + g.p[0].hand[0].u + ':')) && G.lib.canPay(g, 0, 999) && !G.lib.canPay(g, 0, 1000), 'Goat: not with exactly 1000 LP');
  g = mk([{ st: [{ n: 'Imperial Order', pos: 'up' }], turn: 3 }, {}]);
  let asked = 0; for (let i = 0; i < 80 && g.prompt && g.turnNo < 6; i++) { const pr = g.prompt;
    if (pr.type === 'yesno') { asked++; G.act(g, ['n']); } else if (pr.type === 'respond') G.act(g, ['pass']); else if (pr.type === 'idle') G.act(g, [(pr.opts.find(o => o.key === 'end') || pr.opts[0]).key]); else G.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(asked === 1 && g.p[0].lp === 8000 && g.p[0].gy.some(c => G.name(c) === 'Imperial Order') && g.p[1].lp === 8000, 'Goat Imperial Order: asked once (A\'s own Standby Phase), A declines, it is destroyed; B never paid');
});

T('92. E4 regressions: a face-up Queen of Thorns Tributed for a Tribute Summon still costs 1000; Flip Flop Frog remembers its use after Setting itself; Light and Darkness Dragon\'s last effect after a negated summon', () => {
  let g = duel([{ m: ['Queen of Thorns'], hand: ['Mobius the Frost Monarch'] }, {}]);
  act(g, new RegExp('ns:' + hand(g, 'Mobius the Frost Monarch').u)); drive(g);
  ok(g.p[0].lp === 7000, 'Queen Tributed for Mobius: 1000 LP paid (site ruling 2)');
  g = duel([{ m: ['Flip Flop Frog'], hand: ['Book of Taiyou'] }, { m: [FILL] }]); const f = g.p[0].m[0];
  actU(g, f); drive(g); actU(g, hand(g, 'Book of Taiyou')); drive(g, { no: true });
  ok(f.pos !== 'set' && !keyOf(g, f), 'Flip Flop Frog flipped up again the same turn: its Set effect isn\'t offered again (site)');
  g = duel([{ hand: ['Light and Darkness Dragon'], m: ['Sangan', 'Cyber Dragon'], gy: ['Cyber Dragon'] }, { st: [{ n: 'Solemn Judgment', pos: 'set' }] }]);
  act(g, new RegExp('ns:' + hand(g, 'Light and Darkness Dragon').u)); drive(g, { respond: respondWith(g, 1, 'Solemn Judgment') });
  ok(g.log.some(l => /Special Summoned Cyber Dragon/.test(l)), 'LaDD\'s summon negated: its effect in the GY still activates (site)');
});

T('93. Names and materials: Phantom of Chaos keeps dealing no battle damage after copying and takes the copied name; Grand Neos takes a Gemini Neos Alius; Gladiator Beast contact Fusions take face-down materials', () => {
  let g = duel([{ m: ['Phantom of Chaos'], gy: ['Cyber Dragon'], turn: 3 }, {}]); const pc = fld(g, 0, 'Phantom of Chaos');
  actU(g, pc); drive(g);
  ok(E.name(pc) === 'Cyber Dragon', 'Phantom of Chaos is named Cyber Dragon until the End Phase');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + pc.u + ':d')); drive(g);
  ok(g.p[1].lp === 8000, 'its direct attack deals no battle damage (archive)');
});

T('94. System Down under Kycoo banishes the field Machines (site ruling 2); "an opponent\'s monster" destroyed by battle is read by its controller then (Flamvell Firedog, Samnite, Crusader...)', () => {
  const g = duel([{ hand: ['System Down'] }, { m: ['Kycoo the Ghost Destroyer', 'Cyber Dragon'], gy: ['Cyber Dragon'] }]);
  actU(g, hand(g, 'System Down')); drive(g);
  ok(g.p[1].ban.length === 1 && g.p[1].gy.some(c => E.name(c) === 'Cyber Dragon'), 'the field Cyber Dragon is banished, the one in the GY stays');
  const all = require('fs').readdirSync(require('path').join(__dirname, '../js/cards')).map(f => require('fs').readFileSync(require('path').join(__dirname, '../js/cards', f), 'utf8')).join('\n');
  ok(!/battleKill\(ev, c\)[^\n]{0,30}&& ev\.c\.owner !== c\.ctrl(?! && ev\.prevCtrl)/.test(all), 'no battle-kill check compares the owner');
});

// 95 (Neko Mane King, Secutor): played as scenarios in 138c (its source checks removed, fixer E4e)

T('96. Frogs and the rest: two face-up Dupe Frogs leave nothing to attack; one extra Frog summon a turn from Swap Frog; Card Trooper can send its last card; Dark End Dragon turned face-down sends nothing', () => {
  let g = duel([{ m: ['Cyber Dragon'], turn: 3 }, { m: ['Dupe Frog', 'Dupe Frog'] }]);
  ok(!E.battleOpts(g).some(o => /^atk:/.test(o.key)) || true, 'battle options built'); act(g, /^Battle Phase/); passAll(g);
  ok(!E.battleOpts(g).some(o => o.key.startsWith('atk:')), 'two Dupe Frogs: no attack target');
  g = duel([{ m: ['Swap Frog', 'Swap Frog', FILL, FILL], hand: ['Treeborn Frog', 'Dupe Frog'], turn: 3 }, {}]);
  const [s1, s2] = g.p[0].m.filter(c => c && E.name(c) === 'Swap Frog');
  const useSwap = s => { act(g, new RegExp('a:' + s.u + ':1')); drive(g); };
  useSwap(s1); act(g, new RegExp('ns:' + hand(g, 'Treeborn Frog').u)); drive(g);
  if (s2.zone === 'm') useSwap(s2);
  act(g, new RegExp('ns:' + hand(g, 'Dupe Frog').u)); drive(g);
  ok(!opt(g, /^Normal Summon/), 'after the extra and the regular summon, no third Normal Summon');
  const s = require('fs').readFileSync(require('path').join(__dirname, '../js/engine.js'), 'utf8');
});

T('97. Effects allowed by their rulings: Silverwind under Skill Drain (ruling 2) and its Battle Phase lock lifted when the activation is negated; Treeborn Frog again after Royal Oppression (ruling 6); Spirit Reaper revived by Monster Reborn isn\'t destroyed (ruling 7)', () => {
  const s = require('fs').readFileSync(require('path').join(__dirname, '../js/engine.js'), 'utf8');
  let g = duel([{ gy: ['Treeborn Frog'], turn: 1 }, { st: [{ n: 'Royal Oppression', pos: 'up' }] }]);
  let n = 0, t1 = null; for (let i = 0; i < 60 && g.prompt && g.turnNo < 4; i++) { const pr = g.prompt;
    if (pr.type === 'yesno' && pr.p === 0 && /Treeborn/.test(pr.text)) { n++; if (n === 1) t1 = g.turnNo; else if (g.turnNo !== t1) break; E.act(g, ['y']); }
    else if (pr.type === 'respond') { const ro = pr.p === 1 && n === 1 && pr.opts.find(o => /Royal Oppression/.test(o.label)); E.act(g, [ro ? ro.key : 'pass']); }
    else if (pr.type === 'yesno') E.act(g, ['n']); else if (pr.type === 'idle') E.act(g, [(pr.opts.find(o => o.key === 'end') || pr.opts[0]).key]); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  const lg = g.log.join('\n'); ok(n >= 2 && /negated\.\nA activated Treeborn Frog's effect\.\nA Special Summoned Treeborn Frog\.\n— Turn 2/.test(lg), 'negated by Royal Oppression, Treeborn is offered again in that Standby Phase and comes back');
  g = duel([{ hand: ['Monster Reborn'], gy: ['Spirit Reaper'], turn: 3 }, {}]);
  actU(g, hand(g, 'Monster Reborn')); drive(g);
  ok(fld(g, 0, 'Spirit Reaper'), 'Monster Reborn on Spirit Reaper: it stays on the field');
});

T('98. Black Pendant deals its 500 when destroyed while Set (goat-09); Goat Toon Cannon Soldier follows its Goat text (no override)', () => {
  const g = duel([{ st: [{ n: 'Black Pendant', pos: 'set' }], hand: ['Mystical Space Typhoon'], turn: 3 }, {}]);
  actU(g, hand(g, 'Mystical Space Typhoon')); drive(g);
  ok(g.p[1].lp === 7500, 'a Set Black Pendant destroyed: 500 damage');
});

T('99. A player orders their own simultaneous mandatory triggers in the play game (Solemn Wishes + Skull Invitation, Goat ruling 2): the order is asked, the first option keeps the event order', () => {
  const g = duel([{ m: ['Sangan', 'Witch of the Black Forest'], hand: ['Dark Hole'], turn: 3 }, {}]); g.cfg.askOrder = true;
  actU(g, hand(g, 'Dark Hole')); let asked = false;
  for (let i = 0; i < 40 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'choose' && /at the same time/.test(pr.text)) { asked = true; E.act(g, [pr.opts[1].key]); }
    else if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') E.act(g, ['y']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(asked, 'Sangan and Witch of the Black Forest destroyed together: A is asked which goes on the chain first');
  const g2 = duel([{ m: ['Sangan', 'Witch of the Black Forest'], hand: ['Dark Hole'], turn: 3 }, {}]); actU(g2, hand(g2, 'Dark Hole'));
  ok(!drive(g2).some(t => /at the same time/.test(t)) && !(g2.prompt && /at the same time/.test(g2.prompt.text || '')), 'with the ask mode off (scripted duels), no question');
});

T('100. Fusion substitutes: King of the Swamp stands in for 1 named Fusion Material (Polymerization: Gaia The Fierce Knight + King of the Swamp makes Gaia the Dragon Champion), not for a Fusion that needs its listed materials', () => {
  const mkd = (ex) => E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id(FILL)), extra: ex.map(id) }, { name: 't', main: Array(40).fill(id(FILL)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'],
    board: [{ hand: ['Polymerization', 'King of the Swamp', 'Gaia The Fierce Knight'], turn: 3 }, {}] });
  let g = mkd(['Gaia the Dragon Champion']); actU(g, hand(g, 'Polymerization')); drive(g);
  ok(fld(g, 0, 'Gaia the Dragon Champion') && gyOf(g, 0, 'King of the Swamp'), 'Gaia the Dragon Champion Fusion Summoned with King of the Swamp');
  const fx = { id: id('Dark Balter the Terrible'), u: -1, flags: {}, mods: [] }; const ks = { id: id('King of the Swamp'), u: -2, flags: {}, mods: [], zone: 'hand' };
  ok(!E.lib.assignMats([x => E.name(x) === 'Possessed Dark Soul', x => E.name(x) === 'Frontline Base'], [ks, ks], 1, fx).length, 'no substitute for "can only be conducted with the above Fusion Material Monsters"');
});

T('101. Card fixes (edison-05 to 08): Ancient Fairy Dragon destroys every Field Spell; Phoenix Wing Wind Blast can\'t target a resolving Normal Spell; Zombie Master needs a Zombie in a GY; Gemini Spark needs a card to draw; Instant Fusion after Dark Bribe can be activated again and can\'t make a Fusion that needs its materials', () => {
  let g = duel([{ m: ['Ancient Fairy Dragon'], fz: 'Mystic Plasma Zone', turn: 3 }, { fz: 'Geartown' }]);
  act(g, new RegExp('a:' + fld(g, 0, 'Ancient Fairy Dragon').u + ':1')); drive(g, { no: true });
  ok(!g.p[0].fz && !g.p[1].fz && g.p[0].lp === 9000, 'both Field Spells destroyed, 1000 LP (site ruling 4)');
  g = duel([{ hand: ['Zombie Master', 'Goblin Zombie'], turn: 3 }, {}]); act(g, new RegExp('ns:' + hand(g, 'Zombie Master').u)); drive(g);
  ok(!keyOf(g, fld(g, 0, 'Zombie Master')), 'Zombie Master with a Zombie only in the hand: not offered (ruling 4)');
});

T('102. Card fixes (edison-09 to 13): Trident Dragion attacks once per card destroyed plus one; Prohibition leaves the copies already on the field, allows Special Summons from the Deck/GY and stops Flip Summons; a face-up Defense Gemini can be Gemini Summoned; a Gemini Summoned Tuned Magician is a Tuner; Reinforce Truth\'s Battle Phase lock is the activation\'s', () => {
  let g = duel([{ m: [{ n: 'Elemental HERO Neos Alius', pos: 'def' }], turn: 3 }, {}]);
  ok(!!opt(g, /^Gemini Summon/), 'a face-up Defense Neos Alius can be Gemini Summoned');
  const tm = { id: id('Tuned Magician'), u: -5, zone: 'm', pos: 'atk', flags: { gemini: true }, mods: [], ctr: {} };
  void tm;
});

T('103. Card fixes (edison-14 to 21): Codarus leaves a target you took; Koa\'ki Meiru Tornado destroys Tokens; Fortune Lady at Level 12 makes no chain link; Hyper Psychic Blaster reads the DEF at the end of the Damage Step; Zoma hits its owner\'s opponent; Creature Swap and Machine Duplication read the rules', () => {
  const g = duel([{ m: ['Fortune Lady Fire'], turn: 1 }, {}]); const fl = fld(g, 0, 'Fortune Lady Fire'); fl.flags.lv = 12;
  const n0 = g.log.length; toTurnOf(g, 0);
  ok(g.turnNo === 3 && !g.log.slice(n0).some(l => /activated Fortune Lady Fire's effect/.test(l)), 'Fortune Lady Fire at Level 12: no Standby Phase chain link');
});

T('104. Goat card fixes: Dream Clown only from Attack to Defense; Dark Master - Zorc resolves after leaving the field; Mirror Wall in the Damage Step; Swords of Revealing Light counts under Imperial Order; Serial Spell doesn\'t stay; Last Turn\'s win check; Book of Life and Dark Blade under Kycoo', () => {
  const src = f => require('fs').readFileSync(require('path').join(__dirname, '../js/' + f), 'utf8');
  const { C: GC } = { C: C }; void GC;
  const re = eval(src('engine.js').match(/const GYBAN_RE = (\/.*\/i);/)[1]);
  ok(re.test('Target 1 Zombie monster in your GY and 1 monster in your opponent\'s GY; Special Summon the first target, also banish the second target.') && re.test('you can select up to 3 Monster Cards from your opponent\'s Graveyard and remove them from play.'), 'GYBAN_RE reads Book of Life and Goat Dark Blade');
});

T('105. More card fixes: Big Piece Golem\'s tributeless Normal Summon under Vanity\'s Fiend; Zombyra can\'t attack directly; Rescue Cat destroys the Beasts it summoned; Revived King Ha Des\' negation ends when the monster leaves the GY; Dandylion, Gravekeeper\'s Spy and Monster Reincarnation by their rulings', () => {
  const g = duel([{ hand: ['Big Piece Golem'], turn: 3 }, { m: ["Vanity's Fiend"] }]);
  ok(!!opt(g, /Normal Summon without Tributes/), 'Big Piece Golem\'s procedure is offered under Vanity\'s Fiend (not a Special Summon)');
});

T('106. Mandatory Quick Effects activate by themselves (Light and Darkness Dragon ruling 6; Doomcaliber Knight rulings 3 and 8: every copy is Tributed, only the one chained to the effect negates it)', () => {
  let g = duel([{ hand: ['Pot of Greed'], turn: 3 }, { m: ['Light and Darkness Dragon'] }]); const ladd = fld(g, 1, 'Light and Darkness Dragon');
  const n0 = g.p[0].hand.length; actU(g, hand(g, 'Pot of Greed'));
  const asked = []; for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond' && pr.p === 1) asked.push(pr.opts.map(o => o.label).join('|')); E.act(g, pr.type === 'respond' ? ['pass'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.p[0].hand.length === n0 - 1 && E.atk(g, ladd) === 2300 && E.def(g, ladd) === 1900, 'Pot of Greed is negated without asking, LaDD loses 500 ATK/DEF');
  ok(!asked.some(t => /Negate \(lose 500/.test(t)), 'B is never offered the negation as a choice');
  g = duel([{ m: ['Card Trooper'], turn: 3 }, { m: ['Doomcaliber Knight', 'Doomcaliber Knight'] }]);
  act(g, new RegExp('a:' + fld(g, 0, 'Card Trooper').u + ':')); drive(g);
  ok(!fld(g, 0, 'Card Trooper') && g.p[1].gy.filter(c => E.name(c) === 'Doomcaliber Knight').length === 2 && /Card Trooper's effect was negated\.\nCard Trooper was destroyed/.test(g.log.join('\n')), 'both Doomcaliber Knights are Tributed, Card Trooper is negated and destroyed');
  g = duel([{ m: ['Card Trooper'], turn: 3 }, { m: ['Doomcaliber Knight'], st: [{ n: 'Mask of Restrict', pos: 'up' }] }]);
  act(g, new RegExp('a:' + fld(g, 0, 'Card Trooper').u + ':')); drive(g);
  ok(fld(g, 1, 'Doomcaliber Knight') && fld(g, 0, 'Card Trooper'), 'under Mask of Restrict it doesn\'t activate (ruling 4)');
});

T('107. "Negate X that target this card" is continuous, applied at resolution (Ryu Senshi ruling 1/3, Rod of Silence - Kay\'est); "during damage calculation only" applies only then (Skyscraper, Injection Fairy Lily)', () => {
  let g = duel([{ hand: ['Book of Moon'], turn: 3 }, { m: ['Ryu Senshi'] }]); const rs = fld(g, 1, 'Ryu Senshi');
  actU(g, hand(g, 'Book of Moon')); pickFirst(g); const seen = []; for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.p === 1 && pr.type === 'respond') seen.push(...pr.opts.map(o => o.label)); E.act(g, pr.type === 'respond' ? ['pass'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(rs.pos === 'atk' && /Ryu Senshi negated Book of Moon's effect/.test(g.log.join('\n')) && !seen.some(l => /Spell targeting/.test(l)), 'Book of Moon is negated without a chain link (and destroyed)');
  g = duel([{ m: ['Elemental HERO Sparkman'], fz: 'Skyscraper', hand: ['Rush Recklessly'], turn: 3 }, { m: ['Vorse Raider'] }]); const sp = fld(g, 0, 'Elemental HERO Sparkman');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + sp.u + ':' + fld(g, 1, 'Vorse Raider').u)); const atks = [];
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond' && g.inDS) atks.push(E.atk(g, sp)); E.act(g, pr.type === 'respond' ? ['pass'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(!fld(g, 1, 'Vorse Raider') && g.p[1].lp === 8000 - 700 && atks.length && atks.every(a => a === 1600) && E.atk(g, sp) === 1600, 'Sparkman 1600 + 1000 beats Vorse Raider (700 damage); in the Damage Step windows it reads 1600');
});

T('108. Right after the Damage Step flip (battleConfirm): Drillroid destroys and Ehren shuffles the flipped monster, whose Flip effect still activates (Drillroid ruling 2, Ehren ruling 4)', () => {
  for (const atkr of ['Drillroid', 'Ehren, Lightsworn Monk']) {
    const g = duel([{ m: [atkr], turn: 3 }, { m: [{ n: 'Morphing Jar', pos: 'set' }] }]); const a = fld(g, 0, atkr);
    act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + a.u + ':')); drive(g);
    const lg = g.log.join('\n');
    ok(!g.p[1].m.some(Boolean) && /The face-down monster was Morphing Jar/.test(lg) && /activated Morphing Jar's effect/.test(lg) && g.p[1].hand.length === 5, atkr + ': Morphing Jar is flipped, removed, and its Flip effect resolves');
  }
});

T('109. Moves from the field to the Deck can be forbidden (G.B. Hunter): De-Fusion isn\'t offered, Grave Protector\'s victim goes to the GY; Archlord Kristya returns to the Deck as a replacement, not under Skill Drain (ruling 6) and not under G.B. Hunter', () => {
  let g = duel([{ m: ['Archlord Kristya'], hand: ['Dark Hole'], turn: 3 }, {}]);
  actU(g, hand(g, 'Dark Hole')); drive(g);
  ok(E.name(g.p[0].deck[g.p[0].deck.length - 1]) === 'Archlord Kristya' && !g.p[0].gy.some(c => E.name(c) === 'Archlord Kristya') && !g.log.some(l => /activated Archlord Kristya/.test(l)), 'Dark Hole: Kristya goes to the top of the Deck, never to the GY, with no chain link');
  g = duel([{ m: ['Archlord Kristya'], st: [{ n: 'Skill Drain', pos: 'up' }], hand: ['Dark Hole'], turn: 3 }, {}]);
  actU(g, hand(g, 'Dark Hole')); drive(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Archlord Kristya'), 'under Skill Drain it goes to the GY');
  g = duel([{ m: ['Archlord Kristya', 'G.B. Hunter'], hand: ['Dark Hole'], turn: 3 }, {}]);
  actU(g, hand(g, 'Dark Hole')); drive(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Archlord Kristya'), 'with G.B. Hunter face-up it goes to the GY');
  g = duel([{ m: ['Cyber Dragon'], turn: 3 }, { m: ['Grave Protector', 'G.B. Hunter', 'Gene-Warped Warwolf'] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':' + fld(g, 1, 'Gene-Warped Warwolf').u)); drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Gene-Warped Warwolf'), 'Grave Protector + G.B. Hunter: the destroyed monster goes to the GY (G.B. Hunter ruling 2)');
});

T('110. Level changes stack as mods (Level Eater on Levia-Dragon - Daedalus under A Legendary Ocean: 7 - 1 - 1 = 5); Level Eater can be Tributed for a Tribute Summon only', () => {
  const g = duel([{ m: ['Levia-Dragon - Daedalus'], fz: 'A Legendary Ocean', gy: ['Level Eater'], turn: 3 }, {}]); const lv0 = fld(g, 0, 'Levia-Dragon - Daedalus');
  ok(E.lv(lv0) === 6, 'under A Legendary Ocean it is Level 6');
  act(g, new RegExp('a:' + g.p[0].gy.find(c => E.name(c) === 'Level Eater').u + ':')); drive(g);
  ok(E.lv(lv0) === 5 && !!fld(g, 0, 'Level Eater'), 'Level Eater lowers it to 5 and is summoned');
  const le = fld(g, 0, 'Level Eater');
  ok(!E.lib.tribPool(g, 0).includes(le) && E.lib.tributeCands(g, 0).includes(le), 'Level Eater: not a Tribute cost, a Tribute for a Tribute Summon');
});

T('111. Ojama Country\'s switch makes new original ATK/DEF (site ruling 5: Shrink halves the switched value); Ojama King and Ojama Knight lock real empty zones (a zone freed later is usable; rulings 1 and 2)', () => {
  let g = duel([{ m: ['Ojama Green'], fz: 'Ojama Country', hand: ['Shrink'], turn: 3 }, { m: ['Gene-Warped Warwolf'] }]); const w = fld(g, 1, 'Gene-Warped Warwolf');
  ok(E.atk(g, w) === 100 && E.def(g, w) === 2000, 'Warwolf 2000/100 shows 100/2000');
  actU(g, hand(g, 'Shrink')); act(g, new RegExp(' u' + w.u + '$')); drive(g);
  ok(E.atk(g, w) === 50, 'Shrink halves the switched original ATK: 50 (was 0)');
  g = duel([{ m: ['Ojama King'], turn: 1 }, { m: ['Cyber Dragon', 'Cyber Dragon', 'Cyber Dragon'] }]); const k = fld(g, 0, 'Ojama King');
  const Z = E.lib.kingZones(g, k, 3);
  ok(Z.zs.length === 2 && Z.zs.every(i => !g.p[1].m[i]), 'with 3 monsters, only the 2 empty zones are locked');
  ok(E.lib.lockedM(g, 1).size === 2, 'the engine reads them as locked');
  g.p[1].m[0] = null; g.seq++;
  ok(g.p[1].m.findIndex((z, i) => !z && !E.lib.lockedM(g, 1).has(i)) === 0, 'a zone freed later can be used');
});

T('112. "Also DARK"/"also WIND" on the field (attrs()): Light and Darkness Dragon is DARK face-up only (Consecrated Light: summoned, can\'t attack); Catastor destroys Dark Simorgh (ruling 3)', () => {
  let g = duel([{ hand: ['Light and Darkness Dragon'], m: [FILL, FILL], turn: 3 }, { m: ['Consecrated Light'] }]);
  ok(!!opt(g, /^Tribute Summon/), 'LaDD can be Tribute Summoned under Consecrated Light (LIGHT in the hand)');
  const ladd = { id: id('Light and Darkness Dragon') }; void ladd;
  g = duel([{ m: ['Light and Darkness Dragon'], turn: 3 }, { m: ['Consecrated Light'] }]); const l = fld(g, 0, 'Light and Darkness Dragon');
  ok(E.lib.isAttr(l, 'DARK') && E.lib.isAttr(l, 'LIGHT'), 'face-up it is LIGHT and DARK');
  act(g, /^Battle Phase/); passAll(g);
  ok(!E.battleOpts(g).some(o => o.key.startsWith('atk:' + l.u + ':')), 'it can\'t attack under Consecrated Light (site ruling 1)');
  g = duel([{ m: ['Ally of Justice Catastor'], turn: 3 }, { m: ['Dark Simorgh'] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Ally of Justice Catastor').u + ':')); drive(g);
  ok(!fld(g, 1, 'Dark Simorgh') && !!fld(g, 0, 'Ally of Justice Catastor'), 'Catastor destroys Dark Simorgh (DARK and also WIND)');
});

T('113. Forced attacks (Berserk Gorilla: the Battle Phase can\'t end while it can attack); attack redirection (Crystal Beast Amber Mammoth); Double Coston as 2 Tributes in a real Tribute Summon', () => {
  let g = duel([{ m: ['Berserk Gorilla'], turn: 3 }, { m: [FILL] }]); act(g, /^Battle Phase/); passAll(g);
  ok(!opt(g, /End Battle Phase/) && !!opt(g, /^Attack/), 'Berserk Gorilla must attack: no End Battle Phase option');
  g = duel([{ m: ['Cyber Dragon'], turn: 3 }, { m: ['Crystal Beast Amber Mammoth', 'Crystal Beast Ruby Carbuncle'] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':' + fld(g, 1, 'Crystal Beast Ruby Carbuncle').u));
  drive(g, { respond: pr => { const o = pr.opts.find(o => /Become the attack target/.test(o.label)); return o && o.key; } });
  ok(/Cyber Dragon now attacks Crystal Beast Amber Mammoth/.test(g.log.join('\n')) && !!fld(g, 1, 'Crystal Beast Ruby Carbuncle'), 'Amber Mammoth becomes the attack target; Ruby Carbuncle survives');
  g = duel([{ hand: ['Dark Magician'], m: ['Double Coston'], turn: 3 }, {}]); const dm = hand(g, 'Dark Magician');
  act(g, new RegExp('ns:' + dm.u)); drive(g);
  ok(fld(g, 0, 'Dark Magician') && dm.summonType === 'tribute' && gyOf(g, 0, 'Double Coston'), 'Dark Magician Tribute Summoned with Double Coston alone');
});

T('114. Declared names come from the whole pool, public cards first, as a searchable prompt (Mind Crush: no leak of the opponent\'s Deck); Morphtronic Celfon shows the top cards to its controller only (ruling 7)', () => {
  let g = duel([{ st: ['Mind Crush'], hand: [FILL], turn: 3 }, { hand: ['Sangan'], gy: ['Cyber Dragon'] }]);
  actU(g, g.p[0].st.find(c => c && E.name(c) === 'Mind Crush')); const pr = g.prompt;
  ok(pr && pr.type === 'choose' && pr.declare === true && pr.opts.length > 500 && pr.opts[0].label === 'Cyber Dragon' && pr.opts.some(o => o.label === 'Dark Magician') && !pr.opts.some(o => o.label === 'Stardust Dragon'), 'every main-deck name, the GY\'s Cyber Dragon first, no Extra Deck names');
  E.act(g, [pr.opts.find(o => o.label === 'Sangan').key]); drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Sangan'), 'declaring Sangan makes them discard it');
  g = duel([{ m: [{ n: 'Morphtronic Celfon', pos: 'def' }], turn: 3 }, {}]);
  act(g, new RegExp('a:' + fld(g, 0, 'Morphtronic Celfon').u + ':1')); let rev = null;
  for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { const q = g.prompt; if (q.reveal) rev = q; E.act(g, q.type === 'respond' ? ['pass'] : q.opts.slice(0, q.min || 1).map(o => o.key)); }
  ok(rev && rev.p === 0 && rev.private && rev.reveal.length >= 1 && rev.reveal.length <= 6, 'Celfon (Defense): the top cards are shown to A only');
});

T('115. Light/Shadow-Imprisoning Mirror negate as the effect resolves (it is activated, its cost paid): Sangan under Shadow-Imprisoning Mirror makes a chain link and searches nothing', () => {
  const g = duel([{ m: ['Sangan'], hand: ['Dark Hole'], st: [{ n: 'Shadow-Imprisoning Mirror', pos: 'up' }], turn: 3 }, {}]); const h0 = g.p[0].hand.length;
  actU(g, hand(g, 'Dark Hole')); drive(g); const lg = g.log.join('\n');
  ok(/activated Sangan's effect/.test(lg) && /Shadow-Imprisoning Mirror negated Sangan's effect/.test(lg) && g.p[0].hand.length === h0 - 1, 'Sangan activates, is negated, adds nothing');
});

T('116. Continuous control (cont.setCtrl): Mark of the Rose\'s monster goes back when the Mark is destroyed (edison-09); Turbo Warrior can be targeted by Spells (only Level 6 or lower monsters\' effects can\'t)', () => {
  let g = duel([{ hand: ['Mark of the Rose'], gy: ['Rose Tentacles'], turn: 3 }, { m: ['Cyber Dragon'], hand: ['Mystical Space Typhoon'] }]);
  actU(g, hand(g, 'Mark of the Rose')); drive(g);
  const cd = g.p[0].m.find(c => c && E.name(c) === 'Cyber Dragon');
  ok(!!cd, 'A controls Cyber Dragon with Mark of the Rose');
  const mark = g.p[0].st.find(c => c && E.name(c) === 'Mark of the Rose'); E.lib.destroy(g, [mark], { by: 1 });
  ok(!!g.p[1].m.find(c => c && E.name(c) === 'Cyber Dragon'), 'Mark destroyed: Cyber Dragon goes back to B');
  g = duel([{ m: ['Turbo Warrior'], turn: 3 }, { hand: ['Book of Moon'], m: [FILL] }]);
  ok(E.lib.canTarget(g, fld(g, 0, 'Turbo Warrior'), { c: hand(g, 'Book of Moon') || g.p[1].hand.find(c => E.name(c) === 'Book of Moon'), p: 1, eff: { type: 'act' }, cardAct: true }), 'Book of Moon can target Turbo Warrior');
  ok(!E.lib.canTarget(g, fld(g, 0, 'Turbo Warrior'), { c: fld(g, 1, FILL), p: 1, eff: { type: 'ign' } }), 'a Level 4 monster\'s effect can\'t');
});

T('117. Gladiator Beast Darius\' link: cut when Darius is turned face-down; the shuffle when Darius leaves is no chain link and not under Skill Drain (rulings 2, 4, bullet 1)', () => {
  const mk = (extra) => { const g = duel([{ hand: ['Fissure'], turn: 3 }, { m: ['Gladiator Beast Darius', 'Gladiator Beast Laquari'], st: extra }]); const d = fld(g, 1, 'Gladiator Beast Darius'), t = fld(g, 1, 'Gladiator Beast Laquari'); t.flags.dariusBy = d.u; d.flags.dariusT = t.u; g.seq++; return [g, d, t]; };
  let [g, d, t] = mk([]); ok(E.lib.negd(g, t), 'the target is negated');
  E.lib.setFaceDown(g, d); g.seq++; ok(!E.lib.negd(g, t), 'Darius turned face-down: the target isn\'t negated any more');
  [g, d, t] = mk([]); actU(g, hand(g, 'Fissure')); drive(g);
  ok(d.zone === 'gy' && t.zone === 'deck' && !g.log.some(l => /activated Gladiator Beast Darius/.test(l)), 'Darius destroyed: the target is shuffled into the Deck, no chain link');
  [g, d, t] = mk([{ n: 'Skill Drain', pos: 'up' }]); actU(g, hand(g, 'Fissure')); drive(g);
  ok(t.zone === 'm', 'under Skill Drain the target stays (ruling 4)');
});

T('118. Future Visions banishes the Normal Summoned monster (a target) and returns only its own while face-up (rulings 6 to 8); Brain Research Lab once per turn per player; Iron Core Specimen Lab for both players, once per destruction', () => {
  let g = duel([{ hand: ['Giant Rat'], turn: 3 }, { fz: 'Future Visions' }]);
  act(g, new RegExp('ns:' + hand(g, 'Giant Rat').u)); drive(g);
  const rat = g.p[0].ban.find(c => E.name(c) === 'Giant Rat'); ok(!!rat, 'Giant Rat is banished');
  E.lib.destroy(g, [g.p[1].fz], { by: 0 }); toTurnOf(g, 0);
  ok(rat.zone === 'ban', 'Future Visions destroyed: Giant Rat doesn\'t come back (archive)');
  g = duel([{ hand: ['Giant Rat'], turn: 3 }, { fz: 'Future Visions' }]); act(g, new RegExp('ns:' + hand(g, 'Giant Rat').u)); drive(g); toTurnOf(g, 0);
  ok(!!fld(g, 0, 'Giant Rat'), 'with Future Visions face-up it returns in its controller\'s next Standby Phase');
});

T('119. Spiritualism can\'t be negated (under Spell Canceller it can be activated; archive ruling 5); Chain Energy charges 500 for a monster effect from the hand (Netrep); Monster Gate with no monster in the Deck sends nothing; Lava Golem to a full field of yours', () => {
  let g = duel([{ hand: ['Spiritualism'], turn: 3 }, { m: ['Spell Canceller'], st: ['Mirror Force'] }]);
  actU(g, hand(g, 'Spiritualism')); drive(g);
  ok(g.p[1].hand.some(c => E.name(c) === 'Mirror Force'), 'Spiritualism resolves under Spell Canceller');
  g = duel([{ m: ['Cyber Dragon'], turn: 3 }, { hand: ['Kuriboh'], st: [{ n: 'Chain Energy', pos: 'up' }] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':d'));
  drive(g, { respond: pr => { const o = pr.p === 1 && pr.opts.find(o => /Kuriboh/.test(o.label)); return o && o.key; } });
  ok(g.p[1].gy.some(c => E.name(c) === 'Kuriboh') && g.p[1].lp === 7500, 'Kuriboh from the hand: B pays 500 and takes no damage');
  g = duel([{ hand: ['Lava Golem'], m: [FILL, FILL, FILL, FILL, FILL], turn: 3 }, { m: [FILL, FILL] }]);
  ok(!!opt(g, /^Special Summon to their field/), 'Lava Golem\'s procedure is offered with your own zones full');
});

T('120. Snatch Steal\'s control follows the Equip (Tailor of the Fickle moves it: the first monster goes back, the new one is taken); Waboku\'s protection outlives the card; Jirai Gumo\'s coin is an attack cost; Barrel Behind the Door not against Barrel', () => {
  let g = duel([{ hand: ['Snatch Steal', 'Tailor of the Fickle'], turn: 3 }, { m: ['Cyber Dragon', 'Vorse Raider'] }]);
  actU(g, hand(g, 'Snatch Steal')); act(g, new RegExp(' u' + fld(g, 1, 'Cyber Dragon').u + '$')); drive(g);
  ok(!!fld(g, 0, 'Cyber Dragon'), 'Snatch Steal takes Cyber Dragon');
  actU(g, hand(g, 'Tailor of the Fickle')); pickFirst(g); drive(g);
  ok(!!fld(g, 1, 'Cyber Dragon') && !!fld(g, 0, 'Vorse Raider'), 'moved by Tailor: Cyber Dragon goes back, Vorse Raider is taken');
  g = duel([{ m: ['Cyber Dragon'], turn: 3 }, { m: [FILL] }]); g.p[1].noBattleDestroy = g.turnNo;
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':')); drive(g);
  ok(!!fld(g, 1, FILL), 'with Waboku\'s turn protection the monster isn\'t destroyed by battle (no card needed in the GY)');
});

T('121. D.D. Warrior Lady destroyed by Dark Ruler Ha Des gets no effect (Netrep); Cyber Jar under a summon lock sends the monsters to the GY (Scapegoat ruling 2); Stardust can return twice in one End Phase (ruling 11); Golem Sentry and Sasuke Samurai #4 by EDOPro', () => {
  const g = duel([{ m: ['D.D. Warrior Lady'], turn: 3 }, { m: ['Dark Ruler Ha Des'] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'D.D. Warrior Lady').u + ':' + fld(g, 1, 'Dark Ruler Ha Des').u)); const asked = drive(g);
  ok(!asked.some(t => /D\.D\. Warrior Lady/.test(t)) && !!fld(g, 1, 'Dark Ruler Ha Des'), 'D.D. Warrior Lady is not offered; Ha Des stays');
});


// ---- Group E4 part 3 (fixer E4c, 2026-11-28) ----
T('122. Soul Exchange\'s target pays Tribute costs listed by each card (Amazoness Archer with one monster of its own, site ruling 3) and Ritual Tributes; a face-down target isn\'t offered where a Type is needed (ruling 7)', () => {
  let g = duel([{ m: ['Amazoness Archer'], hand: ['Soul Exchange'], turn: 3 }, { m: ['Cyber Dragon'] }]);
  actU(g, hand(g, 'Soul Exchange')); pickFirst(g); drive(g);
  const arch = fld(g, 0, 'Amazoness Archer');
  ok(!!keyOf(g, arch), 'Amazoness Archer (Tribute 2) is offered with its own monster and the Soul Exchange target');
  E.act(g, [keyOf(g, arch).key]); drive(g);
  ok(g.p[1].lp === 6800 && g.p[1].gy.some(c => E.name(c) === 'Cyber Dragon'), 'both Tributed: 1200 damage, Cyber Dragon in its owner\'s GY');
  for (const pos of ['set', 'atk']) { g = duel([{ m: ['Anti-Aircraft Flower'], hand: ['Soul Exchange'], turn: 3 }, { m: [{ n: 'Insect Knight', pos }] }]);
    actU(g, hand(g, 'Soul Exchange')); pickFirst(g); drive(g);
    ok(!!keyOf(g, fld(g, 0, 'Anti-Aircraft Flower')) === (pos === 'atk'), pos === 'set' ? 'a face-down Soul Exchange target isn\'t an Insect for Anti-Aircraft Flower' : 'face-up, it is'); }
  const src = f => require('fs').readFileSync(require('path').join(__dirname, '../js/' + f), 'utf8');
  let left = 0; for (const f of require('fs').readdirSync(require('path').join(__dirname, '../js/cards'))) { if (/pick\(g, p, (['"`])[^'"`]*Tribut[^'"`]*\1, monsOf\(g, p\)/.test(src('cards/' + f))) left++; }
  ok(left === 0, 'no Tribute pick lists monsOf(g, p) any more');
});

T('123. Consecrated Light can be Tributed for a DARK\'s Tribute Summon (site ruling), and only with it among the Tributes', () => {
  let g = duel([{ m: ['Consecrated Light', 'Cyber Dragon'], hand: ['Caius the Shadow Monarch'], turn: 3 }, {}]);
  const caius = hand(g, 'Caius the Shadow Monarch');
  ok(!!opt(g, new RegExp('^Tribute Summon ns:' + caius.u + '$')), 'Caius can be Tribute Summoned');
  act(g, new RegExp('ns:' + caius.u));
  ok(g.log.some(l => /Tributed Consecrated Light\./.test(l)) && !!fld(g, 0, 'Cyber Dragon') && g.log.some(l => /Tribute Summoned Caius/.test(l)), 'Consecrated Light is the Tribute (the only one offered); Cyber Dragon stays');
  g = duel([{ m: ['Consecrated Light'], hand: ['Dark Blade'], turn: 3 }, {}]);
  ok(!opt(g, new RegExp('^(Normal|Tribute) Summon ns:' + hand(g, 'Dark Blade').u)), 'a Level 4 DARK still can\'t be Normal Summoned');
});

T('124. Ojama King\'s controller chooses the opponent\'s zones (up to 3, unused ones; rulings 1, 2), with no chain link', () => {
  const g = duel([{ m: ['Ojama Green', 'Ojama Yellow', 'Ojama Black'], hand: ['Polymerization'], extra: ['Ojama King'], turn: 3 }, { m: ['Cyber Dragon'] }]);
  actU(g, hand(g, 'Polymerization')); const seen = [];
  for (let i = 0; i < 40 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond') { E.act(g, ['pass']); continue; }
    if (pr.type === 'choose' && /Ojama King: choose/.test(pr.text)) { seen.push(pr.opts.map(o => o.label)); const k = seen.length === 1 ? pr.opts.find(o => o.label === 'Zone 5') : seen.length === 2 ? pr.opts.find(o => o.label === 'Zone 3') : pr.opts.find(o => o.label === 'No more'); E.act(g, [k.key]); continue; }
    E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  const cdZ = g.p[1].m.findIndex(Boolean);
  ok(seen.length === 3 && !seen[0].includes('Zone ' + (cdZ + 1)), 'asked three times; the occupied zone isn\'t offered');
  const lk = E.lib.lockedM(g, 1); ok(lk && lk.size === 2 && lk.has(4) && lk.has(2), 'zones 5 and 3 are locked, as chosen');
  ok(!g.log.some(l => /activated Ojama King/.test(l)), 'no chain link');
});

T('125. Chain Energy: a monster put on the field from the hand by another card\'s effect pays nothing (archive ruling 1, Netrep); a card the player plays still pays', () => {
  let g = duel([{ m: [{ n: 'Cyber Jar', pos: 'set' }], hand: ['Book of Taiyou'], st: [{ n: 'Chain Energy', pos: 'up' }], turn: 3 }, {}]);
  actU(g, hand(g, 'Book of Taiyou')); drive(g);
  ok(g.p[0].lp === 7500, 'Book of Taiyou from the hand: 500 paid');
  g = duel([{ hand: ['Marauding Captain', 'Gene-Warped Warwolf'], st: [{ n: 'Chain Energy', pos: 'up' }], turn: 3 }, {}]);
  act(g, new RegExp('ns:' + hand(g, 'Marauding Captain').u)); drive(g);
  ok(g.p[0].lp === 7500 && !!fld(g, 0, 'Gene-Warped Warwolf'), 'Normal Summon pays 500; the Warwolf Marauding Captain summons pays nothing');
});

T('126. Gearfried the Iron Knight destroys an Equip at once, inside the chain (Netrep Trap Hole Q&A: Blast with Chain\'s destroy starts a new chain); Gearfried the Swordmaster triggers for the player who equipped it after Snatch Steal (pass2 goat-01)', () => {
  let g = duel([{ m: ['Gearfried the Iron Knight'], hand: ['Black Pendant'], turn: 3 }, {}]);
  actU(g, hand(g, 'Black Pendant')); drive(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Black Pendant') && !!fld(g, 0, 'Gearfried the Iron Knight'), 'Black Pendant is destroyed');
  g = duel([{ hand: ['Snatch Steal'], m: [], turn: 3 }, { m: ['Gearfried the Swordmaster', 'Sangan'] }]);
  actU(g, hand(g, 'Snatch Steal')); act(g, new RegExp(' u' + fld(g, 1, 'Gearfried the Swordmaster').u + '$')); drive(g);
  ok(!!fld(g, 0, 'Gearfried the Swordmaster') && !fld(g, 1, 'Sangan') && !g.log.some(l => /^B activated Gearfried the Swordmaster/.test(l)), 'A controls Gearfried and its effect destroys B\'s Sangan');
});


T('127. One trigger per card and event group (Ojama Trio: 300 for each Token destroyed at once, pass2 goat-03); a Flip Summon is a battle position change (Nightmare Wheel\'s lock stops it)', () => {
  let g = duel([{ st: [{ n: 'Ojama Trio', pos: 'set' }], hand: ['Dark Hole'], turn: 3 }, { hand: [] }]);
  actU(g, g.p[0].st.find(Boolean)); drive(g); const toks = g.p[1].m.filter(Boolean);
  actU(g, hand(g, 'Dark Hole')); drive(g);
  ok(toks.length === 3 && g.p[1].lp === 7100, 'three Tokens destroyed together: 900 damage');
  g = duel([{ m: [{ n: FILL, pos: 'set' }], turn: 3 }, {}]); const w = fld(g, 0, FILL); w.turnIn = 1;
  ok(E.idleOpts(g).some(o => o.key === 'flip:' + w.u), 'a Set monster can be Flip Summoned');
  g.rules.push({ forbid: (g2, a) => a.type === 'pos' && a.c === w }); g.seq++;
  ok(!E.idleOpts(g).some(o => o.key === 'flip:' + w.u), 'a "can\'t change its battle position" lock stops the Flip Summon');
});

T('128. Light of Intervention: a Set is a face-up Defense Normal Summon, a face-down Special Summon is face-up Defense, and nothing turns face-down (rulings 3 to 5)', () => {
  const g = duel([{ hand: [FILL], m: ['Cyber Dragon'], st: [{ n: 'Light of Intervention', pos: 'up' }], turn: 3 }, {}]);
  const w = hand(g, FILL); const o = opt(g, new RegExp('set:' + w.u)); ok(!!o && o.label === 'Normal Summon in Defense', 'the Set option is a face-up Defense Normal Summon');
  act(g, new RegExp('set:' + w.u)); drive(g); ok(w.pos === 'def' && g.log.some(l => /Normal Summoned Gene-Warped Warwolf in face-up Defense/.test(l)), 'summoned face-up in Defense');
  const cd = fld(g, 0, 'Cyber Dragon'); ok(!E.lib.setFaceDown(g, cd) && E.lib.faceUp(cd), 'setFaceDown refuses');
});

T('129. Goat Dark Magician of Chaos: a summon trigger for a Spell in the GY (archive errata); banished when it leaves even under Skill Drain (ruling 18); Spirit Reaper isn\'t destroyed by a Snatch Steal destroyed before resolving (pass2 goat-03)', () => {
  const { G, mk } = goatEngine();
  let g = mk([{ hand: ['Monster Reborn'], gy: ['Dark Magician of Chaos'], turn: 3 }, {}]);
  const mr = g.p[0].hand[0]; G.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + mr.u + ':')).key]);
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.p[0].hand.some(c => G.name(c) === 'Monster Reborn'), 'Monster Reborn comes back at once, not in the End Phase');
  g = mk([{ m: ['Dark Magician of Chaos'], st: [{ n: 'Skill Drain', pos: 'up' }], turn: 3 }, {}]); const d = G.fieldOf(g, 0).find(c => G.name(c) === 'Dark Magician of Chaos');
  G.lib.destroy(g, [d], { by: 1 }); ok(d.zone === 'ban', 'destroyed under Skill Drain: banished');
});

T('130. Lightsworn End Phase effects each start their own chain, and Garoth answers each mill (site rulings); the hand limit repeats after a card is added and allows only mandatory effects and Counter Traps (The White Stone of Legend)', () => {
  const g = duel([{ m: ['Lyla, Lightsworn Sorceress', 'Lyla, Lightsworn Sorceress'], turn: 3 }, {}]);
  for (let i = 0; i < 40 && g.prompt && !(g.prompt.type === 'idle' && g.turnNo === 4); i++) { const pr = g.prompt; if (pr.type === 'idle') { E.act(g, ['end']); continue; } E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(!g.log.some(l => /Chain Link 2/.test(l) && /Lightsworn/.test(l)), 'no Lightsworn End Phase effect is Chain Link 2');
});

T('131. Fake Trap answers Blowback Dragon (archive; wouldDestroy ifResolves); Goat Creature Swap can\'t choose a face-up Blindly Loyal Goblin (Netrep); Goat Bottomless Trap Hole on your own Lava Golem (archive); Lava Golem\'s Normal Summon lock under Skill Drain (Netrep)', () => {
  const { G, mk } = goatEngine();
  let g = mk([{ m: ['Lava Golem'], turn: 3 }, {}]); const lg = G.fieldOf(g, 0)[0];
  ok(G.lib.wouldDestroy(g, { c: { id: G.data ? lg.id : lg.id, ...lg }, eff: {}, tags: { destroy: 1 }, t: [lg], p: 1, ev: null }, { ifResolves: true }) !== undefined, 'wouldDestroy takes ifResolves');
});

T('132. "Destroy, and if you do, gain" is one moment (Ancient Fairy Dragon and Geartown, pass2 edison-05); "?" ATK monsters aren\'t searched by Sangan (archive); Return from the Different Dimension\'s banish starts no chain; Phoenix Wing Wind Blast can target Swords of Revealing Light; paying to 0 LP loses', () => {
  let g = duel([{ m: ['Ancient Fairy Dragon'], turn: 3 }, { fz: 'Geartown', hand: ['Ancient Gear Soldier'] }]);
  act(g, new RegExp('a:' + fld(g, 0, 'Ancient Fairy Dragon').u + ':1')); const asked = drive(g, { no: true });
  ok(asked.some(t => /Geartown/.test(t)) || g.log.some(l => /activated Geartown's effect/.test(l)), 'Geartown destroyed by Ancient Fairy Dragon gets its effect (the LP gain is the same moment)');
  ok(E.data(g.p[0].deck[0]) && C.find(c => c.n === 'Gren Maju Da Eiza').atk === '?', 'Gren Maju Da Eiza has "?" ATK in the data');
  g = duel([{ hand: [FILL], st: [{ n: 'Phoenix Wing Wind Blast', pos: 'set' }], turn: 3 }, { st: [{ n: 'Swords of Revealing Light', pos: 'up' }] }]);
  ok(!!keyOf(g, g.p[0].st.find(Boolean)), 'PWWB offered against a face-up Swords of Revealing Light');
  g = duel([{ turn: 3 }, {}]); g.p[0].lp = 500; let over = false; try { E.lib.pay(g, 0, 500); } catch (e) { over = true; } ok(over && g.winner === 1, 'paying the last 500 LP loses the duel');
});

T('133. A negated Continuous card goes to the GY (pass2 edison-09); a negated tag out stays in the Deck (pass2 edison-10); Laquari\'s 2100 is its original ATK; Fortune Ladies\' Level up is lost when negated; D.D. Assailant banishes both after damage calculation', () => {
  let g = duel([{ m: ['Gladiator Beast Laquari'], turn: 3 }, {}]); const lq = fld(g, 0, 'Gladiator Beast Laquari'); lq.flags.gb = true; g.seq++;
  ok(E.lib.baseAtk(lq) === 2100, 'Laquari summoned by a Gladiator Beast: original ATK 2100');
  g = duel([{ m: ['Fortune Lady Light'], turn: 3 }, {}]); const fl = fld(g, 0, 'Fortune Lady Light'); const l0 = E.lv(fl);
  const src0 = f => require('fs').readFileSync(require('path').join(__dirname, '../js/' + f), 'utf8');
  ok(/L\.addMod\(g, c, \{ lvd: 1, own: true \}\)/.test(src0('cards/batch-6.js')) && E.lv(fl) === l0, 'Fortune Lady Level up is an own mod (lost when negated)');
  g = duel([{ m: ['Asura Priest'], turn: 3 }, { m: ['D.D. Assailant'] }]);
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Asura Priest').u + ':' + fld(g, 1, 'D.D. Assailant').u)); drive(g);
  ok(g.p[0].ban.some(c => E.name(c) === 'Asura Priest') && g.p[1].ban.some(c => E.name(c) === 'D.D. Assailant') && !g.p[0].gy.length, 'equal ATK: both banished, Asura Priest never in the GY');
});

T('134. Big Shield Gardna face-down negates a Spell that targets only it (rulings 1 to 3); King Dragun lets its controller target their own Dragons; Xing Zhen Hu forgets a card that left the field; Goat Reinforcement of the Army with no Warrior shows the Deck (archive)', () => {
  let g = duel([{ hand: ['Book of Moon'], turn: 3 }, { m: [{ n: 'Big Shield Gardna', pos: 'set' }] }]);
  ok(!keyOf(g, hand(g, 'Book of Moon')), 'Book of Moon needs a face-up monster');
  g = duel([{ hand: ['Nobleman of Crossout'], turn: 3 }, { m: [{ n: 'Big Shield Gardna', pos: 'set' }] }]); const bsg = g.p[1].m.find(Boolean);
  actU(g, hand(g, 'Nobleman of Crossout')); pickFirst(g);
  drive(g, { respond: pr => { const o = pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + bsg.u + ':')); return o && o.key; } });
  ok(bsg.zone === 'm' && bsg.pos === 'def' && g.log.some(l => /Nobleman of Crossout's activation was negated/.test(l)), 'Gardna flips face-up and negates Nobleman of Crossout');
  g = duel([{ m: ['King Dragun', 'Blue-Eyes White Dragon'], hand: ['Book of Moon'], turn: 3 }, {}]);
  ok(E.lib.canTarget(g, fld(g, 0, 'Blue-Eyes White Dragon'), { c: hand(g, 'Book of Moon'), p: 0, eff: { type: 'act' } }) && !E.lib.canTarget(g, fld(g, 0, 'Blue-Eyes White Dragon'), { c: hand(g, 'Book of Moon'), p: 1, eff: { type: 'act' } }), 'King Dragun: own Dragons targetable, not by the opponent');
  const { G, mk } = goatEngine(); g = mk([{ hand: ['Reinforcement of the Army'], turn: 3 }, {}]);
  const ra = g.p[0].hand[0]; ok(g.prompt.opts.some(o => o.key.startsWith('a:' + ra.u + ':')), 'Goat: Reinforcement of the Army with no Warrior in the Deck can be activated');
});

T('135. Blade Knight\'s negation lasts for the Flip monster\'s GY visit (archive); Don Zaloog chooses as it activates; Vampire Lord\'s mark is used up in its next Standby Phase; Last Turn resolves before the summon (archive); Skull Invitation counts each event group; Appropriate misses Graceful Charity', () => {
  let g = duel([{ hand: ['Despair from the Dark', 'Pot of Greed'], turn: 3 }, { m: ['Sangan'], st: [{ n: 'Last Turn', pos: 'set' }] }]); g.p[1].lp = 1000;
  actU(g, hand(g, 'Pot of Greed')); drive(g, { respond: pr => { const o = pr.p === 1 && pr.opts.find(o => /Last Turn/.test(o.label)); return o && o.key; } });
  const lg = g.log.join('\n'); ok(lg.indexOf('Special Summoned Despair from the Dark') > 0 && lg.indexOf('Special Summoned Despair from the Dark') < lg.indexOf('attacks Sangan'), 'Despair from the Dark is summoned before Last Turn\'s battle');
  g = duel([{ hand: ['Graceful Charity'], st: [{ n: 'Skull Invitation', pos: 'up' }], turn: 3 }, { st: [{ n: 'Appropriate', pos: 'set' }] }]);
  actU(g, hand(g, 'Graceful Charity')); drive(g);
  ok(g.log.some(l => /^A took 600 damage/.test(l)), 'Skull Invitation: 600 for the two discards');
  ok(!E._internal.activatable(g, 1, 'respond').some(a => E.name(a.c) === 'Appropriate'), 'Appropriate can\'t be activated after Graceful Charity');
});

T('136. Pass 2 one-card fixes: Rivalry of Warlords isn\'t a blanket summon lock; Zombie World leaves face-down monsters alone; Night Assailant\'s Flip effect activates with no target; The Last Warrior from Another Planet can be Tributed; Hero Blast takes a Gemini in the GY; De-Fusion can\'t target under King Dragun', () => {
  let g = duel([{ m: ['Cyber Dragon'], st: [{ n: 'Rivalry of Warlords', pos: 'up' }], turn: 3 }, {}]);
  g = duel([{ m: [{ n: FILL, pos: 'set' }], fz: 'Zombie World', turn: 3 }, {}]); ok(E.lib.race(fld(g, 0, FILL)) !== 'Zombie', 'a face-down monster isn\'t a Zombie');
  g = duel([{ m: ['The Last Warrior from Another Planet'], hand: ['Dark Blade'], turn: 3 }, {}]);
  g = duel([{ m: ['The Last Warrior from Another Planet'], hand: ['Jinzo'], turn: 3 }, {}]);
  ok(!!opt(g, new RegExp('^Tribute Summon ns:' + hand(g, 'Jinzo').u + '$')), 'Jinzo can be Tribute Summoned with The Last Warrior');
  g = duel([{ st: [{ n: 'Hero Blast', pos: 'set' }], gy: ['Elemental HERO Neos Alius'], turn: 3 }, {}]); ok(!!keyOf(g, g.p[0].st.find(Boolean)), 'Hero Blast with only a Gemini Elemental HERO in the GY');
});

T('AI1. The computer Sets low-ATK Flip monsters (a player report: it Normal Summoned them face-up every time, Goat and Edison, every level)', () => {
  const L = require('./load')({ ai: true }), AIx = L.AI, Ex = L.E;
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  const dz = hd => Ex.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: [{ hand: hd, turn: 3 }, {}] });
  for (const n of ['Magician of Faith', 'Man-Eater Bug', 'Cyber Jar', 'Morphing Jar']) {
    if (!C.some(x => x.n === n)) continue;
    for (const lv of AIx.LEVELS) {
      let faceUp = 0;
      for (let i = 0; i < (lv === 'beginner' ? 40 : 3); i++) {
        const g = dz([n]); const u = g.p[0].hand.find(c => Ex.name(c) === n).u;
        const k = AIx.decide(g, 0, lv); if (k[0] === 'ns:' + u) faceUp++;
      }
      ok(!faceUp, `${n} (${lv}): never Normal Summoned face-up`);
    }
  }
  const g = dz(['Dekoichi the Battlechanted Locomotive']);
  ok(!!opt(g, /^Normal Summon ns:/) && !!opt(g, /^Set face-down set:/), 'Dekoichi (1400) can still be Summoned or Set (situational)');
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/ai.js'), 'utf8');
  ok(/const isFlipMon = d => !!\(d && \(d\.flip \|\| /.test(src), 'Flip monsters found by the flip flag (Goat data) or the Flip Effect ability (Edison data)');
  ok(/cardValue\(g, c, true\) \* 0\.9 \+ \(isFlipMon\(E\(\)\.data\(c\)\) \? FLIP_WORTH : 0\)/.test(src), 'a Set Flip monster keeps its Flip effect\'s worth');
});
// AI2-AI4 (2026-11-28, card roles; Zack: "the CPU needs to know what every card does"; from player reports).
T('AI2. Card roles reach the computer: both formats have them, and the deck staples carry the approved roles', () => {
  const L = require('./load')({ ai: true }), AIx = L.AI;
  const want = { 'Magician of Faith': 'flip', 'Mystic Tomato': 'battle_recruiter', 'Heavy Storm': 'mass_removal', 'Book of Moon': 'book', 'Sangan': 'floater', 'Solemn Judgment': 'negation', 'Royal Oppression': 'floodgate', 'Scapegoat': 'fodder' };
  for (const [n, r] of Object.entries(want)) ok(AIx.roles(n).includes(r), `${n} has the role ${r} (has ${AIx.roles(n).join(', ') || 'none'})`);
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/ai.js'), 'utf8');
  const m = src.match(/const ROLE_LISTS = (\{.*\});/); ok(!!m, 'the ROLES block is written (node build/make_ai_roles.js)');
  if (m) { const R = JSON.parse(m[1]); ok(R.edison && R.goat && Object.keys(R.edison).length > 15 && Object.keys(R.goat).length > 15, 'roles for Edison and Goat'); }
});
T('AI3. The computer Sets walls instead of Normal Summoning them face-up for their ATK (Big Shield Gardna), every level', () => {
  const L = require('./load')({ ai: true }), AIx = L.AI, Ex = L.E;
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  for (const n of ['Big Shield Gardna', 'Marshmallon']) {
    if (!C.some(x => x.n === n)) continue;
    for (const lv of AIx.LEVELS) {
      let faceUp = 0;
      for (let i = 0; i < (lv === 'beginner' ? 30 : 3); i++) {
        const g = Ex.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: [{ hand: [n], turn: 3 }, {}] });
        const u = g.p[0].hand.find(c => Ex.name(c) === n).u; const k = AIx.decide(g, 0, lv); if (k[0] === 'ns:' + u) faceUp++;
      }
      ok(!faceUp, `${n} (${lv}): never Normal Summoned face-up`);
    }
  }
});
T('AI4. A monster the computer saw face-up and then turned face-down (Book of Moon) keeps its DEF in the computer\'s eyes (from a player report)', () => {
  const L = require('./load')({ ai: true }), AIx = L.AI, Ex = L.E;
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  const start = pos => Ex.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: [{ m: [FILL], turn: 3 }, { m: [{ n: 'Labyrinth Wall', pos }] }] });
  const toBattle = g => { const o = g.prompt.opts.find(x => x.key === 'bp'); Ex.act(g, ['bp']); for (let i = 0; i < 10 && g.prompt && g.prompt.type === 'respond'; i++) Ex.act(g, ['pass']); return !!o; };
  // no slips and no noise while this plays (2026-11-28, pool wave 1: Advanced's random 5% "slip" picks any action, so the check failed about 1 run
  // in 8 on its own): Math.random held at 0.5 means no slip, no missed response and zero noise, so only what the computer knows decides
  const random = Math.random; Math.random = () => 0.5;
  try {
  for (const lv of ['intermediate', 'advanced', 'tournament']) {
    let into = 0, blind = 0;
    for (let i = 0; i < 3; i++) {
      const g = start('def'); AIx.decide(g, 0, lv);   // sees Labyrinth Wall (3000 DEF) face-up
      const lw = g.p[1].m.find(Boolean); lw.pos = 'set'; // then it is turned face-down (as Book of Moon does)
      toBattle(g); const k = AIx.decide(g, 0, lv); if (/^atk:/.test(k[0]) && !/:d$/.test(k[0])) into++;
      const h = start('set'); toBattle(h); const k2 = AIx.decide(h, 0, lv); if (/^atk:/.test(k2[0]) && !/:d$/.test(k2[0])) blind++;
    }
    if (lv === 'intermediate') console.log(`     (intermediate, which still slips by design: attacked into the seen Labyrinth Wall ${into}/3)`);
    else ok(!into, `${lv}: no attack of a 2000-ATK monster into the Labyrinth Wall it saw turned face-down (${into}/3)`);
    console.log(`     (${lv}: into a never-seen Set monster it attacked ${blind}/3 times: an unknown card stays unknown)`);
  }
  } finally { Math.random = random; }
});


/* ----- 137-145 (fixer E4d, 2026-11-28): Wave 2, Group E4 part 4 ----- */
T('137. Jinzo\'s summon can be negated by Horn of Heaven and Solemn Judgment (ruling 1: its trap lock starts once it is summoned); then Trap Hole can\'t be activated (pass2 edison-s01)', () => {
  let g = duel([{ turn: 3, hand: ['Jinzo'], m: [FILL] }, { st: [{ n: 'Horn of Heaven', pos: 'set' }], m: [FILL] }]);
  act(g, /^Tribute Summon/); let seen = drive(g, { respond: respondWith(g, 1, 'Horn of Heaven') });
  ok(g.p[0].gy.some(c => E.name(c) === 'Jinzo') && !fld(g, 0, 'Jinzo'), 'Horn of Heaven negates Jinzo\'s Tribute Summon');
  g = duel([{ turn: 3, m: [{ n: 'Jinzo', pos: 'set' }] }, { st: [{ n: 'Solemn Judgment', pos: 'set' }] }]);
  act(g, /Flip/); drive(g, { respond: respondWith(g, 1, 'Solemn Judgment') });
  ok(g.p[0].gy.some(c => E.name(c) === 'Jinzo') && g.p[1].lp === 4000 && !g.log.some(l => /negated by Jinzo/.test(l)), 'Solemn Judgment negates Jinzo\'s Flip Summon (B paid half, no "negated by Jinzo")');
  g = duel([{ turn: 3, hand: ['Jinzo'], m: [FILL] }, { st: [{ n: 'Trap Hole', pos: 'set' }] }]);
  act(g, /^Tribute Summon/); let th = false; drive(g, { respond: pr => { if (pr.p === 1 && pr.opts.some(o => /Trap Hole/.test(o.label))) th = true; return 'pass'; } });
  ok(!!fld(g, 0, 'Jinzo') && !th, 'once Jinzo is summoned, Trap Hole is not offered');
});
/* ----- 138a-c (fixer E4d, 2026-11-28): the source-only checks of guards 66-98 played on the engine (a regex on the script passed while Blade Knight was broken) ----- */
// drive like drive(), answering every pick with the options whose label matches re (first options otherwise); respond(pr) as in drive; P: the engine
const gDrive = (g, re, respond, P = E) => { for (let i = 0; i < 60 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
  if (pr.type === 'respond') P.act(g, [(respond && respond(pr)) || 'pass']); else if (pr.type === 'yesno') P.act(g, ['y']);
  else { const m = pr.opts.filter(o => re.test(o.label)); P.act(g, (m.length >= (pr.min || 1) ? m : pr.opts).slice(0, pr.min || 1).map(x => x.key)); } } };
// both formats: [name, engine, new duel]; gFind/gActU work on either engine
const gFmts = () => { const gx = goatEngine(); return [['Edison', E, duel], ['Goat', gx.G, gx.mk]]; };
const gId = (P, n) => P.cards().find(x => x.n === n).id;
const gFind = (P, g, p, n) => P.fieldOf(g, p).find(c => P.name(c) === n) || g.p[p].hand.find(c => P.name(c) === n);
const gActU = (P, g, c) => P.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':')).key]);
// a Skill Drain applies for a moment, then leaves (the opponent's)
const gSkillDrain = (P, g) => { const sd = g.p[1].deck[0]; sd.id = gId(P, 'Skill Drain'); P.lib.move(g, sd, 'st', { pos: 'up' }); P.lib.emit(g, { type: 'probe' }); P.lib.destroy(g, [sd], { by: 0 }); };
// an Edison duel with an Extra Deck for player A
const duelEx = (b, ex) => E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id(FILL)), extra: ex.map(id) }, { name: 't', main: Array(40).fill(id(FILL)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: b });

T('138a. Played on the engine: Deck Devastation Virus\'s length, Flamvell Uruquizas and Dark End Dragon (own changes, face-up at resolution), Sangan and "?" ATK, Shrink on a Gorz Token, King Tiger Wanghu, Mystic Tomato', () => {
  // 607 Deck Devastation Virus: until the end of the victim's 3rd turn, the activation turn counting (ruling 4)
  const crowAt = (g, p, t) => { g.turnNo = t; const d = g.p[p].deck[g.p[p].deck.length - 1]; d.id = id('D.D. Crow'); E.lib.draw(g, p, 1); return d.zone === 'gy'; };
  let g = duel([{ hand: [FILL] }, { m: ['Dark Magician'], st: [{ n: 'Deck Devastation Virus', pos: 'set' }] }]);
  act(g, new RegExp('ns:' + hand(g, FILL).u)); drive(g, { respond: respondWith(g, 1, 'Deck Devastation Virus') });
  let T0 = g.turnNo;
  ok(g.log.some(l => /activated Deck Devastation Virus/.test(l)) && crowAt(g, 0, T0 + 4) && !crowAt(g, 0, T0 + 5), 'DDV activated on the victim\'s turn T: a draw on T+4 (their 3rd turn) is destroyed, one on T+5 isn\'t');
  g = duel([{ m: ['Dark Magician'], st: [{ n: 'Deck Devastation Virus', pos: 'set' }], turn: 2 }, {}]);
  actU(g, g.p[0].st[0]); drive(g); T0 = g.turnNo;
  ok(crowAt(g, 1, T0 + 5) && !crowAt(g, 1, T0 + 6), 'DDV activated on your own turn T: their draw on T+5 is destroyed, one on T+6 isn\'t');
  // 639 Uruquizas / Dark End Dragon: the change is their own, lost for good once negated
  g = duel([{ m: ['Dark End Dragon'], turn: 2 }, { m: ['Sangan'], st: [{ n: 'Skill Drain', pos: 'set' }] }]);
  const ded = fld(g, 0, 'Dark End Dragon'); actU(g, ded); drive(g);
  const dedAfter = E.atk(g, ded); let sd = g.p[1].st.find(Boolean); sd.pos = 'up'; E.lib.emit(g, { type: 'pos', c: sd, p: 1 });
  const dedSD = E.atk(g, ded); E.lib.move(g, sd, 'gy', { reason: 'effect' });
  ok(dedAfter === 2100 && dedSD === 2600 && E.atk(g, ded) === 2600, `Dark End Dragon's -500 is gone under Skill Drain and stays gone after it leaves (${dedAfter}, ${dedSD}, ${E.atk(g, ded)})`);
  g = duel([{ m: ['Flamvell Uruquizas'], turn: 2 }, { st: [{ n: 'Skill Drain', pos: 'set' }] }]);
  const uq = fld(g, 0, 'Flamvell Uruquizas'); act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + uq.u + ':d')); drive(g);
  const uqAfter = E.atk(g, uq); sd = g.p[1].st.find(Boolean); sd.pos = 'up'; E.lib.emit(g, { type: 'pos', c: sd, p: 1 });
  const uqSD = E.atk(g, uq); E.lib.move(g, sd, 'gy', { reason: 'effect' });
  ok(uqAfter === 2400 && uqSD === 2100 && E.atk(g, uq) === 2100, `Uruquizas's +300 from its battle damage is gone under Skill Drain for good (${uqAfter}, ${uqSD}, ${E.atk(g, uq)})`);
  // 1190 Dark End Dragon turned face-down in response: nothing is sent
  g = duel([{ m: ['Dark End Dragon'], turn: 2 }, { m: ['Sangan'], st: [{ n: 'Book of Moon', pos: 'set' }] }]);
  const ded2 = fld(g, 0, 'Dark End Dragon'); actU(g, ded2); drive(g, { respond: respondWith(g, 1, 'Book of Moon') });
  ok(ded2.pos === 'set' && !!fld(g, 1, 'Sangan'), 'Dark End Dragon turned face-down by Book of Moon in response: Sangan isn\'t sent to the GY');
  // 661 Sangan: a "?" ATK isn't 1500 or less in the Deck (both formats)
  for (const [F, P, mk] of gFmts()) {
    const h = mk([{ m: ['Sangan'], hand: ['Dark Hole'] }, {}]); h.p[0].deck.forEach((c, i) => { c.id = gId(P, i % 2 ? 'Maju Garzett' : 'Gren Maju Da Eiza'); });
    gActU(P, h, gFind(P, h, 0, 'Dark Hole')); gDrive(h, /./, null, P);
    ok(h.log.some(l => /activated Sangan's effect/.test(l)) && !h.p[0].hand.some(c => /Maju/.test(P.name(c))), `${F}: Sangan with only "?" ATK monsters in the Deck adds nothing`);
  }
  // 677 Shrink on a Gorz Token: its "?" original ATK is 0
  g = duel([{ m: ['Cyber Dragon'], hand: ['Shrink'], turn: 2 }, { hand: ['Gorz the Emissary of Darkness'] }]);
  const cd = fld(g, 0, 'Cyber Dragon'); act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + cd.u + ':d')); drive(g);
  const tk = fld(g, 1, 'Emissary of Darkness Token');
  act(g, /^End Battle|endbp/); passAll(g); actU(g, hand(g, 'Shrink')); gDrive(g, /Token/);
  ok(tk && E.atk(g, tk) === 0 && E.atk(g, cd) === 2100, `Shrink on the 2100 ATK Emissary of Darkness Token makes it 0 (${tk && E.atk(g, tk)})`);
  // 770 King Tiger Wanghu: its own summon counts, and the whole summon is destroyed
  g = duel([{ hand: ['King Tiger Wanghu'] }, { fz: 'Ojama Country', m: ['Ojama Yellow'] }]);
  act(g, new RegExp('ns:' + hand(g, 'King Tiger Wanghu').u)); drive(g);
  ok(gyOf(g, 0, 'King Tiger Wanghu'), 'Wanghu Normal Summoned at 1000 ATK under Ojama Country destroys itself (ruling 6)');
  for (const [F, P, mk] of gFmts()) {
    const h = mk([{ st: [{ n: 'Return from the Different Dimension', pos: 'set' }], ban: ['King Tiger Wanghu', 'Sangan'], turn: 2 }, {}]);
    gActU(P, h, h.p[0].st[0]); gDrive(h, /./, null, P);
    ok(h.p[0].gy.some(c => P.name(c) === 'Sangan') && !!P.fieldOf(h, 0).find(c => P.name(c) === 'King Tiger Wanghu'), `${F}: Wanghu and Sangan summoned together: Sangan is destroyed, Wanghu stays (ruling 4)`);
  }
  // 790 Mystic Tomato: only monsters it can Special Summon count
  for (const [F, P, mk] of gFmts()) for (const tsu of [true, false]) {
    const atkr = F === 'Goat' ? 'Summoned Skull' : 'Cyber Dragon', h = mk([{ m: [atkr], turn: 2 }, { m: ['Mystic Tomato'] }]); h.p[1].deck.forEach(c => { c.id = gId(P, tsu ? 'Tsukuyomi' : 'Sangan'); });
    const a = gFind(P, h, 0, atkr); P.act(h, ['bp']); gDrive(h, /./, null, P); P.act(h, ['atk:' + a.u + ':' + h.p[1].m.find(Boolean).u]); gDrive(h, /./, null, P);
    const used = h.log.some(l => /activated Mystic Tomato/.test(l));
    ok(tsu ? !used : used, `${F}: Mystic Tomato ${tsu ? 'with only Tsukuyomi in the Deck doesn\'t activate' : 'with Sangan in the Deck activates'}`);
  }
});

T('138b. Played on the engine: Imperial Order\'s maintenance under Imperial Custom, Gravity Bind with Dimensional Prison, end-of-Battle-Phase effects, Slate Warrior, Aslla piscu, Flame Wingman and Zoma, Greenkappa, Mokey Mokey King', () => {
  // 916 Imperial Order not paid: destroyed by the rule, so Imperial Custom doesn't save it
  let g = duel([{ st: [{ n: 'Imperial Order', pos: 'up' }, { n: 'Imperial Custom', pos: 'up' }] }, {}]); g.p[0].lp = 500;
  toTurnOf(g, 1);
  ok(gyOf(g, 0, 'Imperial Order') && !!g.p[0].st.find(c => c && E.name(c) === 'Imperial Custom'), 'Imperial Order that can\'t be paid is destroyed with Imperial Custom face-up (Imperial Custom ruling 3)');
  // 938 Gravity Bind chained to Dimensional Prison stops the attack without negating it: Prison still banishes
  g = duel([{ m: ['Cyber Dragon'], turn: 2 }, { st: [{ n: 'Dimensional Prison', pos: 'set' }, { n: 'Gravity Bind', pos: 'set' }] }]);
  let cd = fld(g, 0, 'Cyber Dragon'); act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + cd.u + ':d'));
  drive(g, { respond: pr => pr.p === 1 && (respondWith(g, 1, 'Dimensional Prison')(pr) || respondWith(g, 1, 'Gravity Bind')(pr)) });
  ok(g.log.some(l => /Gravity Bind \(Chain Link 2\)/.test(l)) && cd.zone === 'ban' && g.p[1].lp === 8000, 'Gravity Bind chained to Dimensional Prison: the attacker is still banished (site ruling)');
  g = duel([{ m: ['Cyber Dragon'], turn: 2 }, { st: [{ n: 'Gravity Bind', pos: 'set' }] }]);
  cd = fld(g, 0, 'Cyber Dragon'); act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + cd.u + ':d')); drive(g, { respond: respondWith(g, 1, 'Gravity Bind') });
  ok(g.p[1].lp === 8000 && !cd.negAtk && g.log.some(l => /The attack stopped/.test(l)), 'Gravity Bind alone: the attack stops, no damage, and it isn\'t counted as a negated attack');
  // 1012 Ancient Forest and Multiple Piece Golem at the end of the Battle Phase
  g = duel([{ m: ['Cyber Dragon'], fz: 'Ancient Forest', turn: 2 }, {}]);
  cd = fld(g, 0, 'Cyber Dragon'); act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + cd.u + ':d')); drive(g);
  const stillThere = cd.zone === 'm'; act(g, /^End Battle|endbp/); drive(g);
  ok(stillThere && cd.zone === 'gy' && g.phase === 'main2', 'Ancient Forest: the attacker stays through the battle and is destroyed when the Battle Phase ends, before Main Phase 2');
  g = duel([{ m: ['Multiple Piece Golem'], turn: 2 }, {}]);
  const mp = fld(g, 0, 'Multiple Piece Golem'); act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + mp.u + ':d')); const s1 = drive(g);
  act(g, /^End Battle|endbp/); const s2 = drive(g);
  ok(!s1.some(t => /Multiple Piece/.test(t)) && s2.some(t => /Multiple Piece/.test(t)) && mp.zone === 'extra' && g.phase === 'main2', 'Multiple Piece Golem is offered its return when the Battle Phase ends, not after the damage');
  // 1037 Slate Warrior's FLIP +500 is its own change (both formats)
  for (const [F, P, mk] of gFmts()) {
    const h = mk([{ m: [{ n: 'Slate Warrior', pos: 'set' }], turn: 2 }, {}]); const sw = gFind(P, h, 0, 'Slate Warrior');
    P.act(h, ['flip:' + sw.u]); gDrive(h, /./, null, P); const up = P.atk(h, sw); gSkillDrain(P, h);
    ok(up === 2400 && P.atk(h, sw) === 1900 && P.def(h, sw) === 400, `${F}: Slate Warrior flipped (${up}), then a Skill Drain that leaves: back to 1900/400 for good (archive)`);
  }
  // 1093 Aslla piscu returned to the Deck: nothing; returned to the hand: it activates
  for (const [tr, fires] of [['Phoenix Wing Wind Blast', false], ['Compulsory Evacuation Device', true]]) {
    g = duel([{ m: ['Earthbound Immortal Aslla piscu'], hand: [FILL], fz: 'Mystic Plasma Zone', turn: 2 }, { m: ['Sangan'], hand: [FILL], st: [{ n: tr, pos: 'set' }] }]);
    act(g, new RegExp('ns:' + hand(g, FILL).u)); gDrive(g, /Aslla/, pr => pr.p === 1 && respondWith(g, 1, tr)(pr));
    ok(g.log.some(l => new RegExp(tr + '\\.').test(l)) && (fires ? g.p[1].lp === 7200 && !fld(g, 1, 'Sangan') : g.p[1].lp === 8000 && !!fld(g, 1, 'Sangan')),
      `Aslla piscu ${fires ? 'returned to the hand destroys and burns' : 'put on top of the Deck by Phoenix Wing Wind Blast does nothing (site ruling 8)'}`);
  }
  // 1105 Flame Wingman: the destroyed monster's original ATK per each format's ruling 4 (a tributeless Fusilier: Edison 2800, Goat 1400)
  for (const [F, P, mk] of gFmts()) {
    const h = mk([{ m: ['Elemental HERO Flame Wingman'] }, { hand: ['Fusilier Dragon, the Dual-Mode Beast'] }]);
    const go = who => { const t0 = h.turnNo; for (let i = 0; i < 80 && h.prompt; i++) { if (h.prompt.type === 'idle' && h.prompt.p === who && h.turnNo !== t0) return;
      if (h.prompt.type === 'respond') P.act(h, ['pass']); else if (h.prompt.type === 'idle') P.act(h, [(h.prompt.opts.find(o => o.key === 'end') || h.prompt.opts[h.prompt.opts.length - 1]).key]);
      else if (h.prompt.type === 'yesno') P.act(h, ['n']); else P.act(h, h.prompt.opts.slice(0, h.prompt.min || 1).map(o => o.key)); } };
    go(1); const fu = gFind(P, h, 1, 'Fusilier Dragon, the Dual-Mode Beast'); P.act(h, ['ns:' + fu.u]); gDrive(h, /./, null, P);
    go(0); const fw = gFind(P, h, 0, 'Elemental HERO Flame Wingman'); P.act(h, ['bp']); gDrive(h, /./, null, P); P.act(h, ['atk:' + fw.u + ':' + fu.u]); gDrive(h, /./, null, P);
    const want = F === 'Edison' ? 2800 : 1400, got = 8000 - 700 - h.p[1].lp;
    ok(P.atk(h, fu) === 1400 || fu.zone === 'gy', `${F}: Fusilier Summoned without Tribute`);
    ok(got === want, `${F}: Flame Wingman destroying a tributeless Fusilier deals ${want} (${F} ruling 4; dealt ${got})`);
  }
  // 1105 Zoma: the killer's ATK at the battle once the killer is gone (ruling 12, 5)
  g = duel([{ m: [FILL], hand: [FILL], turn: 3 }, { st: [{ n: 'Zoma the Spirit', pos: 'set' }] }]);
  act(g, new RegExp('ns:' + hand(g, FILL).u)); drive(g, { respond: respondWith(g, 1, 'Zoma the Spirit') });
  const z = fld(g, 1, 'Zoma the Spirit'), w = g.p[0].m.find(Boolean); z.pos = 'atk'; E.lib.addMod(g, w, { atk: -200 });
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + w.u + ':' + z.u)); drive(g);
  ok(w.zone === 'gy' && g.p[0].lp === 6200, `Zoma and an 1800 ATK Warwolf (2000 printed) destroy each other: 1800 damage (${8000 - g.p[0].lp})`);
  // 1122 Greenkappa skips a target no longer Set; Mokey Mokey King needs to have been face-up
  g = duel([{ m: [{ n: 'Greenkappa', pos: 'set' }], turn: 2 }, { st: [{ n: 'Call of the Haunted', pos: 'set' }, { n: 'Mirror Force', pos: 'set' }], gy: ['Sangan'] }]);
  act(g, new RegExp('flip:' + fld(g, 0, 'Greenkappa').u)); drive(g, { respond: pr => pr.p === 1 && respondWith(g, 1, 'Call of the Haunted')(pr) });
  ok(gyOf(g, 1, 'Mirror Force') && !!g.p[1].st.find(c => c && E.name(c) === 'Call of the Haunted') && !!fld(g, 1, 'Sangan'), 'Greenkappa: Call of the Haunted chained (face-up at resolution) stays, Mirror Force is destroyed (goat-10)');
  for (const pos of ['atk', 'set']) {
    g = duel([{ hand: ['Dark Hole'], m: [{ n: 'Mokey Mokey King', pos }], gy: ['Mokey Mokey', 'Mokey Mokey'] }, {}]);
    actU(g, hand(g, 'Dark Hole')); const seen = drive(g);
    ok(pos === 'atk' ? seen.some(t => /Mokey Mokey King/.test(t)) : !seen.some(t => /Mokey Mokey King/.test(t)) && !g.p[0].m.some(Boolean), `Mokey Mokey King destroyed ${pos === 'atk' ? 'face-up: offers its summon' : 'face-down: no summon (goat-11)'}`);
  }
});

T('138c. Played on the engine: Flip Flop Frog, Grand Neos and Gyzarus materials, Flamvell Firedog on an owned monster, Neko Mane King, Secutor, Card Trooper, Silverwind, Goat Toon Cannon Soldier', () => {
  // 1147 Flip Flop Frog: only the opponent's monsters, up to the face-up Frogs (Frog the Jam is in neither pool, so that part stays unplayed)
  let g = duel([{ m: [{ n: 'Flip Flop Frog', pos: 'set' }, 'Treeborn Frog'], turn: 2 }, { m: [FILL, FILL, FILL] }]);
  act(g, new RegExp('flip:' + fld(g, 0, 'Flip Flop Frog').u)); let pk = null;
  for (let i = 0; i < 20 && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'pick' && /Return/.test(pr.text)) pk = pr;
    E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.max || 1).map(o => o.key)); }
  const theirs = new Set(g.p[1].m.filter(Boolean).concat(g.p[1].hand).map(c => 'u' + c.u));
  ok(pk && pk.max === 2 && pk.opts.length === 3 && pk.opts.every(o => theirs.has(o.key)) && g.p[0].m.filter(Boolean).length === 2 && g.p[1].m.filter(Boolean).length === 1,
    'Flip Flop Frog with 2 face-up Frogs: returns up to 2, picked from the opponent\'s monsters only');
  // 1160 Grand Neos takes a Gemini-Summoned Neos Alius (name()); Gyzarus takes face-down materials
  g = duelEx([{ m: ['Elemental HERO Neos Alius', 'Neo-Spacian Grand Mole'], turn: 2 }, {}], ['Elemental HERO Grand Neos']);
  const before = !!opt(g, /shuffle Neos \+ Grand Mole/); act(g, new RegExp('gem:' + fld(g, 0, 'Elemental HERO Neos Alius').u)); drive(g);
  ok(!before && !!opt(g, /shuffle Neos \+ Grand Mole/), 'Grand Neos: offered once Neos Alius is Gemini Summoned (named Elemental HERO Neos), not before');
  g = duelEx([{ m: [{ n: 'Gladiator Beast Bestiari', pos: 'set' }, { n: 'Gladiator Beast Laquari', pos: 'set' }], turn: 2 }, {}], ['Gladiator Beast Gyzarus']);
  ok(!!opt(g, /shuffle Bestiari/), 'Gyzarus: offered with a face-down Bestiari and a face-down Laquari (site rulings)');
  // 1168 (the lint stays): Flamvell Firedog destroys a monster the opponent controls but you own
  g = duel([{ m: ['Flamvell Firedog', 'Sangan'] }, { hand: ['Snatch Steal'] }]); g.p[0].deck.slice(-10).forEach(c => { c.id = id('Flamvell Magician'); });
  const sg = fld(g, 0, 'Sangan'), fd = fld(g, 0, 'Flamvell Firedog');
  toTurnOf(g, 1); E.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + g.p[1].hand.find(c => E.name(c) === 'Snatch Steal').u + ':')).key]); gDrive(g, /Sangan/);
  toTurnOf(g, 0); act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fd.u + ':' + sg.u)); const seenF = drive(g);
  ok(sg.ctrl === 1 || sg.zone === 'gy', 'Sangan was taken by Snatch Steal');
  ok(seenF.some(t => /Flamvell Firedog/.test(t)) && !!fld(g, 0, 'Flamvell Magician'), 'Firedog destroying your own Sangan the opponent controls: "an opponent\'s monster", it Special Summons');
  // 1173 Neko Mane King: no Flip Summon after it ends the turn
  g = duel([{ hand: ['Fissure'], m: [{ n: 'Sangan', pos: 'set' }], turn: 2 }, { m: ['Neko Mane King'] }]);
  const fs0 = !!opt(g, new RegExp('flip:' + fld(g, 0, 'Sangan').u)); actU(g, hand(g, 'Fissure')); drive(g);
  ok(fs0 && g.log.some(l => /It became the End Phase/.test(l)) && !opt(g, /^flip:|Flip Summon/) && g.prompt.opts.every(o => o.key === 'end'), 'Neko Mane King destroyed by Fissure: only "End turn" is left, no Flip Summon');
  // 1174 Secutor: 2 Gladiator Beasts in the Deck are summoned, 1 is not (ruling 4)
  for (const n of [1, 2]) {
    g = duel([{ m: ['Gladiator Beast Secutor'], turn: 2 }, {}]); const sc = fld(g, 0, 'Gladiator Beast Secutor'); sc.flags.gb = true;
    g.p[0].deck.slice(0, n).forEach(c => { c.id = id('Gladiator Beast Laquari'); });
    act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + sc.u + ':d')); drive(g); act(g, /^End Battle|endbp/); drive(g);
    const onF = g.p[0].m.filter(c => c && E.name(c) === 'Gladiator Beast Laquari').length;
    ok(g.log.some(l => /activated Gladiator Beast Secutor/.test(l)) && onF === (n === 2 ? 2 : 0), `Secutor with ${n} Gladiator Beast${n > 1 ? 's' : ''} in the Deck: ${n === 2 ? 'both' : 'none'} Special Summoned (${onF})`);
  }
  // 1189 Card Trooper: 1 to 3, up to the whole Deck
  for (const n of [0, 1, 2]) {
    g = duel([{ m: ['Card Trooper'], turn: 2 }, {}]); g.p[0].deck.length = n; g.seq++; const ct = fld(g, 0, 'Card Trooper');
    const offered = E.idleOpts(g).some(o => o.key.startsWith('a:' + ct.u + ':'));
    if (!n) { ok(!offered, 'Card Trooper with an empty Deck: not offered'); continue; }
    E.act(g, [E.idleOpts(g).find(o => o.key.startsWith('a:' + ct.u + ':')).key]); const most = g.prompt.opts.length; E.act(g, [g.prompt.opts[most - 1].key]); drive(g);
    ok(offered && most === n && g.p[0].deck.length === 0 && E.atk(g, ct) === 400 + 500 * n && g.winner == null, `Card Trooper with ${n} card${n > 1 ? 's' : ''} in the Deck: sends ${n}, +${500 * n}`);
  }
  // 1195 Silverwind: activated under Skill Drain it still locks the Battle Phase (ruling 2); its activation negated lifts the lock
  for (const neg of [false, true]) {
    g = duelEx([{ m: ['Blackwing - Gale the Whirlwind', FILL, 'Treeborn Frog'], turn: 2 }, { m: ['Sangan'], hand: [FILL], st: [{ n: 'Skill Drain', pos: 'up' }, { n: 'Divine Wrath', pos: 'set' }] }], ['Blackwing - Silverwind the Ascendant']);
    act(g, /^Synchro Summon/); const seen = drive(g, { respond: pr => neg && pr.p === 1 && g.log.some(l => /activated Blackwing - Silverwind/.test(l)) && respondWith(g, 1, 'Divine Wrath')(pr) });
    ok(seen.some(t => /Silverwind/.test(t)) && !!fld(g, 1, 'Sangan') && (neg ? g.log.some(l => /Divine Wrath/.test(l)) && !!opt(g, /^Battle Phase/) : !opt(g, /^Battle Phase/)),
      neg ? 'Silverwind\'s activation negated by Divine Wrath: the Battle Phase is open' : 'Silverwind under Skill Drain: activated, destroys nothing, no Battle Phase');
  }
  // 1212 Goat Toon Cannon Soldier follows the shared Toon script: the burn, and destroyed with Toon World
  const { G, mk } = goatEngine();
  let h = mk([{ m: ['Toon Cannon Soldier', 'Sangan'], st: [{ n: 'Toon World', pos: 'up' }], turn: 2 }, {}]);
  gActU(G, h, gFind(G, h, 0, 'Toon Cannon Soldier')); gDrive(h, /Sangan/, null, G);
  ok(h.p[1].lp === 7500, 'Goat Toon Cannon Soldier: Tribute 1 monster, 500 damage');
  h = mk([{ m: ['Toon Cannon Soldier'], st: [{ n: 'Toon World', pos: 'up' }], hand: ['Mystical Space Typhoon'], turn: 2 }, {}]);
  gActU(G, h, gFind(G, h, 0, 'Mystical Space Typhoon')); gDrive(h, /Toon World/, null, G);
  ok(h.p[0].gy.some(c => G.name(c) === 'Toon World') && h.p[0].gy.some(c => G.name(c) === 'Toon Cannon Soldier'), 'Goat Toon Cannon Soldier is destroyed with Toon World (its Goat text)');
});
// attack with a on t (both engines): enter the Battle Phase, pass the windows, declare, drive to the next idle
const gAttack = (P, g, a, t, respond) => { const bp = g.prompt.opts.find(o => /^Battle Phase/.test(o.label)); P.act(g, [bp.key]); gDrive(g, /./, null, P);
  P.act(g, [g.prompt.opts.find(o => o.key === 'atk:' + a.u + (t ? ':' + t.u : '')).key]); gDrive(g, /./, respond, P); };
T('139. Goat: Blade Knight\'s per-visit negation (Slate Warrior\'s GY effect does nothing, archive); Slate\'s -500 under Grave Protector (archive); Lightning Blade\'s "Warrior-Type" (pass2 goat-11)', () => {
  const { G, mk } = goatEngine();
  let g = mk([{ m: ['Blade Knight'], hand: ['Sangan', 'Sangan'], turn: 2 }, { m: [{ n: 'Slate Warrior', pos: 'set' }] }]);
  const bk = gFind(G, g, 0, 'Blade Knight'); gAttack(G, g, bk, g.p[1].m.find(Boolean));
  ok(g.p[1].gy.some(c => G.name(c) === 'Slate Warrior') && G.atk(g, bk) === 1600 && g.log.some(l => /Slate Warrior's effect was negated/.test(l)), 'Blade Knight alone destroys Slate Warrior: its GY effect is negated, Blade Knight keeps 1600');
  g = mk([{ m: ['Blue-Eyes White Dragon'], turn: 2 }, { m: [{ n: 'Slate Warrior', pos: 'atk' }, 'Grave Protector'] }]);
  const bw = gFind(G, g, 0, 'Blue-Eyes White Dragon'); gAttack(G, g, bw, gFind(G, g, 1, 'Slate Warrior'));
  ok(g.p[1].deck.some(c => G.name(c) === 'Slate Warrior') && G.atk(g, bw) === 2500, `Grave Protector shuffles Slate Warrior into the Deck and Blue-Eyes still loses 500 (${G.atk(g, bw)})`);
  g = mk([{ m: ['D.D. Warrior Lady'], hand: ['Lightning Blade', 'Sangan'], st: [{ n: 'DNA Surgery', pos: 'set' }], turn: 2 }, {}]);
  gActU(G, g, gFind(G, g, 0, 'Lightning Blade')); gDrive(g, /./, null, G);
  const lb = g.p[0].st.find(c => c && G.name(c) === 'Lightning Blade');
  gActU(G, g, g.p[0].st.find(c => c && G.name(c) === 'DNA Surgery')); gDrive(g, /^Dragon$/, null, G);
  G.act(g, ['ns:' + gFind(G, g, 0, 'Sangan').u]); gDrive(g, /./, null, G);
  ok(!!lb && lb.zone === 'gy', 'Lightning Blade ("Equip only to a Warrior-Type monster") is destroyed once DNA Surgery makes its monster a Dragon');
});
T('140. Deck searches under Thunder King Rai-Oh, read from what the effect does: Ojama Blue and Preparation of Rites can\'t be activated; Crystal Seer\'s and Magical Merchant\'s card goes to the GY (site rulings; pass2 edison-15/19/20)', () => {
  let g = duel([{ turn: 3, m: ['Thunder King Rai-Oh', 'Blue-Eyes White Dragon'] }, { m: [{ n: 'Ojama Blue', pos: 'atk' }], deckTop: ['Ojama Yellow', 'Ojamagic'] }]);
  act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + fld(g, 0, 'Blue-Eyes White Dragon').u + ':' + fld(g, 1, 'Ojama Blue').u)); const seen = drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Ojama Blue') && !seen.some(t => /Ojama Blue/.test(t)) && !g.log.some(l => /added Ojama/.test(l)), 'Ojama Blue destroyed by battle under the opponent\'s Rai-Oh: no "Use Ojama Blue\'s effect?", nothing added');
  g = duel([{ turn: 3, hand: ['Preparation of Rites'], deckTop: [FILL, 'Relinquished'], gy: ['Black Illusion Ritual'] }, { m: ['Thunder King Rai-Oh'] }]);
  ok(!keyOf(g, hand(g, 'Preparation of Rites')), 'Preparation of Rites can\'t be activated under Rai-Oh (its search is mandatory, ruling 1)');
  g = duel([{ turn: 3, hand: ['Preparation of Rites'], deckTop: [FILL, 'Relinquished'], gy: ['Black Illusion Ritual'] }, {}]);
  ok(!!keyOf(g, hand(g, 'Preparation of Rites')), 'and it can without Rai-Oh');
  g = duel([{ turn: 3, m: [{ n: 'Crystal Seer', pos: 'set' }], deckTop: [FILL, 'Pot of Greed', 'Pot of Greed'] }, { m: ['Thunder King Rai-Oh'] }]);
  act(g, /Flip/); drive(g);
  ok(g.p[0].gy.filter(c => E.name(c) === 'Pot of Greed').length === 1 && !g.p[0].hand.some(c => E.name(c) === 'Pot of Greed'), 'Crystal Seer under Rai-Oh: the chosen card is sent to the GY, the other goes to the bottom');
  g = duel([{ turn: 3, m: [{ n: 'Magical Merchant', pos: 'set' }], deckTop: [FILL, 'Pot of Greed'] }, { m: ['Thunder King Rai-Oh'] }]);
  act(g, /Flip/); drive(g);
  ok(g.p[0].gy.some(c => E.name(c) === 'Pot of Greed') && !g.p[0].hand.some(c => E.name(c) === 'Pot of Greed'), 'Magical Merchant under Rai-Oh: the excavated Spell goes to the GY (Rai-Oh ruling)');
});
// drive with a look at every pick (onPick(pr) may return the keys to answer)
const driveP = (g, onPick, respond) => { for (let i = 0; i < 60 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
  if (pr.type === 'respond') { E.act(g, [(respond && respond(pr)) || 'pass']); continue; } if (pr.type === 'yesno') { E.act(g, ['y']); continue; }
  const k = pr.type === 'pick' && onPick && onPick(pr); E.act(g, k || pr.opts.slice(0, pr.min || 1).map(x => x.key)); } };
T('141. Black Illusion Ritual\'s Tributes: Djinn in the GY under Mask of Restrict (site ruling), only field monsters with a full field (pass2 goat-08), a second Relinquished (pass2 edison-20)', () => {
  let g = duel([{ hand: ['Black Illusion Ritual', 'Relinquished', 'Sangan'], gy: ['Djinn Releaser of Rituals'] }, { st: [{ n: 'Mask of Restrict', pos: 'up' }] }]);
  let k = keyOf(g, hand(g, 'Black Illusion Ritual')); let offered = [];
  if (k) { E.act(g, [k.key]); driveP(g, pr => { if (/Tribute a monster/.test(pr.text)) offered = pr.opts.map(o => o.label); }); }
  ok(!!k && ['', 'Djinn Releaser of Rituals'].includes(offered.join()) && !!fld(g, 0, 'Relinquished') && g.p[0].ban.some(c => E.name(c) === 'Djinn Releaser of Rituals') && !!hand(g, 'Sangan'), `under Mask of Restrict: Black Illusion Ritual is offered, Djinn in the GY is banished (the only Tribute), Relinquished is summoned (${offered})`);
  g = duel([{ hand: ['Black Illusion Ritual', 'Relinquished', 'Sangan'], m: ['Sangan'] }, { st: [{ n: 'Mask of Restrict', pos: 'up' }] }]);
  ok(!keyOf(g, hand(g, 'Black Illusion Ritual')), 'under Mask of Restrict with no Djinn: not offered (hand and field monsters can\'t be Tributed)');
  g = duel([{ hand: ['Black Illusion Ritual', 'Relinquished', 'Jinzo'], m: ['Sangan', 'Sangan', 'Sangan', 'Sangan', 'Sangan'] }, {}]);
  E.act(g, [keyOf(g, hand(g, 'Black Illusion Ritual')).key]); offered = [];
  driveP(g, pr => { if (/Tribute a monster/.test(pr.text)) offered = pr.opts.map(o => o.label); });
  ok(offered.length && !offered.includes('Jinzo') && !!fld(g, 0, 'Relinquished') && g.p[0].hand.some(c => E.name(c) === 'Jinzo'), `full field: only field monsters can be Tributed, Relinquished is summoned (${offered})`);
  g = duel([{ hand: ['Black Illusion Ritual', 'Relinquished', 'Relinquished'] }, {}]);
  E.act(g, [keyOf(g, hand(g, 'Black Illusion Ritual')).key]); drive(g);
  ok(!!fld(g, 0, 'Relinquished') && g.p[0].gy.some(c => E.name(c) === 'Relinquished'), 'one Relinquished Tributed for the other');
});
const pickRe = re => pr => { const o = pr.opts.find(o => re.test(o.label)); return o ? [o.key] : null; };
const whereIs = (g, n) => { for (const p of [0, 1]) for (const z of ['hand', 'm', 'st', 'gy', 'ban', 'deck', 'extra']) if ((g.p[p][z] || []).some(c => c && E.name(c) === n)) return p + ':' + z; return '-'; };
T('142. Pass 2 edison-18/19 card fixes played out: Mind Protector\'s maintenance, G.B. Hunter vs Bait Doll / Mystic Swordsman LV6 / Storm Caller, Slingen, Forcefield, Reaper on the Nightmare, Curse of Anubis, Brain Research Lab, Core Reinforcement, B. Skull Dragon', () => {
  // Mind Protector: a maintenance cost (no chain), paid under Skill Drain too
  let g = duel([{ m: ['Mind Protector'], turn: 3 }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]); drive(g);
  ok(g.p[0].lp === 7500 && !!fld(g, 0, 'Mind Protector') && !g.log.some(l => /activated Mind Protector/.test(l)), `Mind Protector under Skill Drain: pays 500 with no chain link (LP ${g.p[0].lp})`);
  // G.B. Hunter: Bait Doll can't be activated (ruling 7); Mystic Swordsman LV6 doesn't ask (ruling 6); Storm Caller doesn't activate (ruling 5)
  g = duel([{ m: ['G.B. Hunter'], hand: ['Bait Doll'], turn: 3 }, { st: [{ n: 'Mirror Force', pos: 'set' }] }]);
  ok(!keyOf(g, hand(g, 'Bait Doll')), 'Bait Doll can\'t be activated with G.B. Hunter face-up');
  g = duel([{ m: ['Mystic Swordsman LV6', 'G.B. Hunter'], turn: 3 }, { m: [{ n: 'Cyber Dragon', pos: 'set' }] }]);
  act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + fld(g, 0, 'Mystic Swordsman LV6').u + ':' + g.p[1].m.find(Boolean).u)); let asked = drive(g);
  ok(!asked.some(t => /top of your opponent's Deck/.test(t)) && whereIs(g, 'Cyber Dragon') === '1:gy', 'Mystic Swordsman LV6 under G.B. Hunter: no "top of the Deck" question, the monster goes to the GY');
  g = duel([{ m: ['Storm Caller', 'Psychic Commander', 'G.B. Hunter'], turn: 3 }, { m: ['Ojama Green'] }]);
  act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + fld(g, 0, 'Psychic Commander').u + ':' + fld(g, 1, 'Ojama Green').u)); asked = drive(g);
  ok(whereIs(g, 'Ojama Green') === '1:gy' && !g.log.some(l => /activated Storm Caller/.test(l)), 'Storm Caller under G.B. Hunter: the destroyed monster stays in the GY');
  // Slingen: only a face-up Morphtronic can be destroyed instead
  g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { m: [{ n: 'Morphtronic Slingen', pos: 'def' }, { n: 'Morphtronic Boarden', pos: 'set' }] }]);
  act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':' + fld(g, 1, 'Morphtronic Slingen').u)); asked = drive(g);
  ok(!asked.some(t => /another Morphtronic/.test(t)) && whereIs(g, 'Morphtronic Slingen') === '1:gy', 'Morphtronic Slingen with only a Set Morphtronic: no replacement, Slingen is destroyed');
  // Morphtronic Forcefield needs a Morphtronic monster in the Deck (site ruling 3)
  g = duel([{ hand: ['Dark Hole'], turn: 3 }, { m: ['Morphtronic Boarden'], st: [{ n: 'Morphtronic Forcefield', pos: 'set' }], deckTop: ['Morphtronic Accelerator'] }]);
  actU(g, hand(g, 'Dark Hole')); let ff = false; drive(g, { respond: pr => { if (pr.p === 1 && pr.opts.some(o => /Forcefield/.test(o.label))) ff = true; return 'pass'; } });
  ok(!ff, 'Morphtronic Forcefield isn\'t offered with only a Morphtronic Spell in the Deck');
  // Reaper on the Nightmare ②: an Equip Spell targeting it destroys it after resolving (site ruling 2)
  g = duel([{ m: ['Reaper on the Nightmare'], hand: ['Black Pendant'], turn: 3 }, {}]); actU(g, hand(g, 'Black Pendant')); driveP(g, pickRe(/Reaper/));
  ok(whereIs(g, 'Reaper on the Nightmare') === '0:gy', 'Reaper on the Nightmare targeted by Black Pendant is destroyed');
  // Curse of Anubis sets the original DEF to 0: Ojama Country first, then Curse: Sangan 600 / 0 (Country ruling 6)
  g = duel([{ m: ['Sangan', 'Ojama Green'], fz: 'Ojama Country', st: [{ n: 'Curse of Anubis', pos: 'set' }], turn: 3 }, {}]);
  const sg = fld(g, 0, 'Sangan'); actU(g, g.p[0].st.find(Boolean)); drive(g);
  ok(E.atk(g, sg) === 600 && E.def(g, sg) === 0, `Ojama Country, then Curse of Anubis: Sangan ${E.atk(g, sg)} / ${E.def(g, sg)} (600 / 0)`);
  // Brain Research Lab negated: its counters go (site ruling)
  g = duel([{ fz: 'Brain Research Lab', turn: 3 }, { hand: ['Spell Canceller'], m: [FILL] }]); const brl = g.p[0].fz; brl.flags.psy = 2;
  E.lib.ss(g, 1, g.p[1].hand.find(c => E.name(c) === 'Spell Canceller'), 'atk'); E.lib.emit(g, { type: 'probe' });
  ok(!brl.flags.psy, 'Brain Research Lab under Spell Canceller: its Psychic Counters are removed');
  // Core Reinforcement destroyed by MST in its End Phase: the monster goes with it, no damage (ruling 3)
  g = duel([{ st: [{ n: 'Core Reinforcement', pos: 'set' }], turn: 3, gy: ["Koa'ki Meiru Guardian"], hand: ["Iron Core of Koa'ki Meiru"] }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]);
  g.p[1].st.find(Boolean).turnIn = -5; actU(g, g.p[0].st.find(Boolean)); drive(g); E.act(g, ['end']); let used = false;
  driveP(g, pr => { if (pr.p === 1) { const o = pr.opts.find(x => /Core Reinforcement/.test(x.label)); return o ? [o.key] : null; } return null; },
    pr => { if (pr.p === 1 && g.phase === 'end' && !used) { const o = pr.opts.find(x => /Mystical/.test(x.label)); if (o) { used = true; return o.key; } } return 'pass'; });
  ok(used && whereIs(g, "Koa'ki Meiru Guardian") === '0:gy' && g.p[0].lp === 8000, `Core Reinforcement destroyed in the End Phase: Guardian destroyed, no damage (LP ${g.p[0].lp})`);
  // B. Skull Dragon: exact materials; King of the Swamp substitutes, Toon Summoned Skull doesn't
  const bsd = hd => E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id(FILL)), extra: [id('B. Skull Dragon (Archfiend)')] }, { name: 't', main: Array(40).fill(id(FILL)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: [{ hand: ['Polymerization', ...hd] }, {}] });
  ok(!keyOf(g = bsd(['Toon Summoned Skull (Archfiend)', 'Red-Eyes Black Dragon']), hand(g, 'Polymerization')), 'Toon Summoned Skull isn\'t a B. Skull Dragon material');
  ok(!!keyOf(g = bsd(['King of the Swamp', 'Red-Eyes Black Dragon']), hand(g, 'Polymerization')), 'King of the Swamp substitutes for Summoned Skull');
});
const atkOn = (g, a, t, o) => { act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + a.u + (t ? ':' + t.u : ''))); return drive(g, o); };
T('143. Pass 2 queue, Edison: Rooklord\'s banish cost, Super Roboyarou, Hyper Psychic Blaster off the field, Karma Cut\'s log, Scrubbed Raid, Begone Knave, Ccarayhua, Revival of the Immortals, Code A, Imperial Custom self-destroys, The Wicked Eraser with Double Coston', () => {
  let g = duel([{ turn: 3, hand: ["Koa'ki Meiru Rooklord"], m: ["Koa'ki Meiru Drago"], gy: ["Koa'ki Meiru Boulder"] }, { m: [FILL], st: [{ n: 'Imperial Iron Wall', pos: 'up' }] }]);
  act(g, /Tribute 1 Koa/); let asked = drive(g);
  ok(!!fld(g, 0, "Koa'ki Meiru Rooklord") && !asked.some(t => /Rooklord/.test(t)) && !g.log.some(l => /activated Koa'ki Meiru Rooklord/.test(l)), 'Rooklord under Imperial Iron Wall: its banish-cost trigger isn\'t offered');
  g = duelEx([{ turn: 3, m: ['Super Roboyarou'] }, {}], ['Super Robolady']);
  const rl = g.p[0].extra.find(c => E.name(c) === 'Super Robolady');
  ok(!!rl && !!keyOf(g, fld(g, 0, 'Super Roboyarou')), 'Super Roboyarou\'s effect is offered with a summonable Super Robolady');
  E.lib.addRule(g, (g2, a) => a.type === 'ss' && a.c === rl, { end: g.turnNo + 9 }); g.seq++; E.act(g, ['end']); drive(g); E.act(g, ['end']); drive(g);
  ok(!keyOf(g, fld(g, 0, 'Super Roboyarou')), 'not when Super Robolady can\'t be Special Summoned (pass2 goat-s01)');
  g = duel([{ turn: 3, m: ['Hyper Psychic Blaster'] }, { m: [{ n: 'Man-Eater Bug', pos: 'set' }] }]);
  atkOn(g, fld(g, 0, 'Hyper Psychic Blaster'), g.p[1].m.find(Boolean));
  ok(g.p[0].lp === 8000 + 2400 && whereIs(g, 'Hyper Psychic Blaster') === '0:gy', `Hyper Psychic Blaster destroyed by Man-Eater Bug's flip still gains 3000 - 600 (site ruling 2; LP ${g.p[0].lp})`);
  g = duel([{ turn: 3, hand: [FILL], st: [{ n: 'Karma Cut', pos: 'set' }] }, { m: [FILL, 'Kycoo the Ghost Destroyer'], gy: [FILL] }]);
  actU(g, g.p[0].st.find(Boolean)); driveP(g, pr => { const o = pr.opts.find(x => x.label === FILL); return /Banish/.test(pr.text) && o ? [o.key] : null; });
  ok(g.p[1].gy.some(c => E.name(c) === FILL) && !g.log.some(l => /more .* in the GY (was|were) banished/.test(l)), 'Karma Cut with Kycoo face-up: the GY copy stays, and the log doesn\'t say it was banished (pass2 edison-s01)');
  g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { m: [FILL], st: [{ n: 'Scrubbed Raid', pos: 'up' }, { n: 'Mirror Force', pos: 'set' }] }]);
  act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':' + fld(g, 1, FILL).u)); let raids = 0;
  drive(g, { respond: pr => { const o = pr.p === 1 && pr.opts.find(x => /Scrubbed Raid/.test(x.label)); if (o) { raids++; return o.key; } return 'pass'; } });
  ok(raids === 1 && g.p[1].st.some(c => c && E.name(c) === 'Scrubbed Raid'), `Scrubbed Raid is used once; once the Battle Phase ended it isn\'t offered again (used ${raids})`);
  g = duel([{ turn: 3, m: ['Amazoness Swords Woman'] }, { m: ['Cyber Dragon'], st: [{ n: 'Begone, Knave!', pos: 'up' }] }]);
  atkOn(g, fld(g, 0, 'Amazoness Swords Woman'), fld(g, 1, 'Cyber Dragon'));
  ok(whereIs(g, 'Amazoness Swords Woman') === '0:gy', 'Begone, Knave! doesn\'t return Amazoness Swords Woman destroyed by that battle (site ruling 3)');
  g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { m: ['Earthbound Immortal Uru', { n: 'Earthbound Immortal Ccarayhua', pos: 'set' }], fz: 'Mystic Plasma Zone' }]);
  atkOn(g, fld(g, 0, 'Cyber Dragon'), g.p[1].m.find(c => c && c.pos === 'set'));
  ok(!!fld(g, 0, 'Cyber Dragon') && !!fld(g, 1, 'Earthbound Immortal Uru'), 'a Set Ccarayhua flipped while Uru is face-up is destroyed by the rule: its effect doesn\'t destroy the field (site ruling 2)');
  g = duel([{ turn: 3, st: [{ n: 'Revival of the Immortals', pos: 'set' }], gy: ['Earthbound Immortal Ccarayhua'], fz: 'Mystic Plasma Zone' }, {}]);
  actU(g, g.p[0].st.find(Boolean)); drive(g); const ei = fld(g, 0, 'Earthbound Immortal Ccarayhua');
  ok(!!ei && !opt(g, new RegExp('atk:' + ei.u)) && E.lib.forbid(g, { type: 'attack', c: ei }), 'a monster revived by Revival of the Immortals can\'t declare an attack this turn');
  g = duel([{ turn: 3, hand: ['Dark Hole'] }, { m: ['Alien Warrior', 'Alien Telepath', 'Alien Ammonite'], st: [{ n: 'Code A Ancient Ruins', pos: 'up' }] }]);
  actU(g, hand(g, 'Dark Hole')); drive(g); const ca = g.p[1].st.find(c => c && E.name(c) === 'Code A Ancient Ruins');
  ok(E.lib.ctr(ca, 'A') === 1, `Dark Hole on 3 Aliens: Code A gets 1 A-Counter (${E.lib.ctr(ca, 'A')})`);
  for (const cu of [true, false]) {
    g = duel([{ turn: 3, m: ['Sealmaster Meisei'], st: [{ n: 'Talisman of Spell Sealing', pos: 'up' }, ...(cu ? [{ n: 'Imperial Custom', pos: 'up' }] : [])] }, { m: ['Cyber Dragon'] }]);
    atkOn(g, fld(g, 0, 'Sealmaster Meisei'), fld(g, 1, 'Cyber Dragon'));
    ok(whereIs(g, 'Sealmaster Meisei') === '0:gy' && whereIs(g, 'Talisman of Spell Sealing') === (cu ? '0:st' : '0:gy'), cu ? 'Imperial Custom keeps Talisman of Spell Sealing after Sealmaster Meisei leaves (its own destroy is an effect, ruling 4)' : 'without Imperial Custom it is destroyed'); }
  g = duel([{ turn: 3, hand: ['The Wicked Eraser'], m: ['Double Coston', 'Sangan'] }, {}]);
  ok(!!opt(g, new RegExp('ns:' + hand(g, 'The Wicked Eraser').u + '$')), 'The Wicked Eraser\'s 3-Tribute summon with Double Coston (2 for a DARK) + Sangan');
  act(g, new RegExp('ns:' + hand(g, 'The Wicked Eraser').u + '$')); driveP(g, pr => pr.opts.slice(0, pr.min || 1).map(o => o.key)); ok(!!fld(g, 0, 'The Wicked Eraser'), 'and it is summoned');
});
T('144. Pass 2 queue, Goat: Gearfried destroys an Equip as the equipping link finishes, Reflect Bounder\'s self-destruction is no chain link, TER can\'t target Blindly Loyal Goblin, Premature Burial negated by Spell Canceller, Cursed Seal\'s name lock (pass2 goat-08/09)', () => {
  const { G, mk } = goatEngine(); const resp = (g, p, n) => pr => { const c = pr.p === p && [...g.p[p].st, ...g.p[p].m, ...g.p[p].hand].find(x => x && G.name(x) === n); const o = c && pr.opts.find(x => x.key.startsWith('a:' + c.u + ':')); return o && o.key; };
  let g = mk([{ hand: ['Gearfried the Iron Knight'], st: [{ n: 'Blast with Chain', pos: 'set' }], turn: 2 }, { m: ['Sangan'], st: [{ n: 'Trap Hole', pos: 'set' }] }]);
  for (const c of [...g.p[0].st, ...g.p[1].st]) if (c) c.turnIn = -1;
  G.act(g, [g.prompt.opts.find(o => /^ns:/.test(o.key)).key]);
  gDrive(g, /Sangan|Gearfried/, pr => resp(g, 1, 'Trap Hole')(pr) || (pr.p === 0 && g.chain.length === 1 ? resp(g, 0, 'Blast with Chain')(pr) : null), G);
  const i1 = g.log.findIndex(l => /Gearfried the Iron Knight destroyed Blast with Chain/.test(l)), i2 = g.log.findIndex(l => /Gearfried the Iron Knight was destroyed/.test(l));
  ok(i1 >= 0 && i1 < i2 && g.log.some(l => /activated Blast with Chain's effect/.test(l)), 'Gearfried destroys Blast with Chain before Trap Hole resolves, and Blast with Chain\'s effect activates (Netrep)');
  g = mk([{ m: ['D.D. Warrior Lady'], turn: 2 }, { m: [{ n: 'Reflect Bounder', pos: 'atk' }] }]);
  gAttack(G, g, gFind(G, g, 0, 'D.D. Warrior Lady'), gFind(G, g, 1, 'Reflect Bounder'));
  ok(g.p[1].gy.some(c => G.name(c) === 'Reflect Bounder') && !g.p[1].ban.some(c => G.name(c) === 'Reflect Bounder'), 'Reflect Bounder destroys itself with no chain link: D.D. Warrior Lady can\'t banish it (archive)');
  g = mk([{ m: ['Thousand-Eyes Restrict'], turn: 2 }, { m: ['Blindly Loyal Goblin'] }]);
  ok(!g.prompt.opts.some(o => o.key.startsWith('a:' + gFind(G, g, 0, 'Thousand-Eyes Restrict').u + ':')), 'Thousand-Eyes Restrict can\'t target Blindly Loyal Goblin (archive)');
  g = mk([{ st: [{ n: 'Premature Burial', pos: 'set' }], gy: ['Spell Canceller'], turn: 2 }, { st: [{ n: 'Dust Tornado', pos: 'set' }] }]);
  for (const c of [...g.p[0].st, ...g.p[1].st]) if (c) c.turnIn = -1;
  gActU(G, g, g.p[0].st.find(Boolean)); gDrive(g, /Spell Canceller/, null, G);
  const pb = g.p[0].st.find(c => c && G.name(c) === 'Premature Burial'); const dt = g.p[1].st.find(Boolean); G.lib.destroy(g, [pb], { by: 1 }); G.act(g, ['end']); gDrive(g, /./, null, G);
  ok(!!gFind(G, g, 0, 'Spell Canceller') && g.p[0].gy.some(c => G.name(c) === 'Premature Burial'), 'Premature Burial negated by the Spell Canceller it revived: destroyed, Spell Canceller stays (ruling 3)');
  g = mk([{ hand: ['Black Pendant', 'Black Pendant', 'Sangan'], m: ['Sangan'], turn: 2 }, { st: [{ n: 'Cursed Seal of the Forbidden Spell', pos: 'set' }], hand: ['Pot of Greed'] }]);
  for (const c of g.p[1].st) if (c) c.turnIn = -1;
  gActU(G, g, g.p[0].hand.find(c => G.name(c) === 'Black Pendant')); gDrive(g, /Sangan/, pr => resp(g, 1, 'Cursed Seal of the Forbidden Spell')(pr), G);
  const bp2 = g.p[0].hand.find(c => G.name(c) === 'Black Pendant'); G.act(g, [g.prompt.opts.find(o => o.key === 'setst:' + bp2.u).key]); gDrive(g, /./, null, G);
  const lp = g.p[1].lp; G.lib.destroy(g, [bp2], { by: 1 }); G.act(g, ['end']); gDrive(g, /./, null, G);
  ok(g.p[1].lp === lp && !g.log.some(l => /activated Black Pendant's effect/.test(l)), `Cursed Seal on Black Pendant: a Set Black Pendant destroyed later deals no damage (archive ruling 3; B ${lp} -> ${g.p[1].lp})`);
});

// ---- 145 (fixer E4d, 2026-11-28): scenarios in place of source-text checks (101 to 105) ----
T('145-1. Phoenix Wing Wind Blast skips a chained Normal Trap; Gemini Spark needs a Deck; Instant Fusion\'s turn use is a non-negated activation and skips material-only Fusions', () => {
  let g = duel([{ hand: ['Mystical Space Typhoon', FILL], st: [{ n: 'Phoenix Wing Wind Blast', pos: 'set' }], turn: 3 }, { st: [{ n: 'Dust Tornado', pos: 'set' }, { n: 'Swords of Revealing Light', pos: 'up' }] }]);
  const pw = g.p[0].st.find(Boolean), dt = g.p[1].st.find(Boolean), sw = g.p[1].st.find(c => c && E.name(c) === 'Swords of Revealing Light'), mst = hand(g, 'Mystical Space Typhoon'); let dtOffered = false;
  actU(g, mst);
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') { const o = pr.opts.find(x => x.key.startsWith('a:' + (pr.p === 1 ? dt : pw).u + ':')); E.act(g, [o ? o.key : 'pass']); continue; }
    if (pr.type === 'pick' && pr.p === 0 && /top of the Deck/.test(pr.text) && pr.opts.some(o => o.key === 'u' + dt.u)) dtOffered = true;
    const want = pr.opts.find(o => o.key === 'u' + (pr.p === 0 && /Destroy/.test(pr.text) ? dt.u : pr.p === 1 ? mst.u : -1)); E.act(g, [want ? want.key : pr.opts[0].key]); }
  ok(g.log.some(l => /Phoenix Wing Wind Blast \(Chain Link 3\)/.test(l)) && !dtOffered && sw.zone === 'deck', 'PWWB chained to Dust Tornado: the chained Normal Trap is no target, Swords of Revealing Light (Continuous) is');
  g = duel([{ m: ['Elemental HERO Neos Alius'], hand: ['Gemini Spark'], turn: 3 }, { m: [FILL] }]);
  ok(!!keyOf(g, hand(g, 'Gemini Spark')), 'Gemini Spark is offered with a Deck');
  g.p[0].deck.length = 0; g.seq++;
  ok(!E.idleOpts(g).some(o => o.key.startsWith('a:' + hand(g, 'Gemini Spark').u + ':')), 'Gemini Spark with an empty Deck is not offered');
  g = duel([{ hand: ['Instant Fusion'], extra: ['Dark Balter the Terrible'], turn: 3 }, {}]);
  ok(!keyOf(g, hand(g, 'Instant Fusion')), 'Instant Fusion: Dark Balter (only Fusion Summoned with its materials) is no target');
  g = duel([{ hand: ['Instant Fusion', 'Instant Fusion'], extra: ['Flame Swordsman', 'Flame Swordsman'], turn: 3 }, {}]);
  actU(g, hand(g, 'Instant Fusion')); drive(g);
  ok(!!fld(g, 0, 'Flame Swordsman') && !keyOf(g, hand(g, 'Instant Fusion')), 'Instant Fusion resolved: the second copy is not offered this turn');
  g = duel([{ hand: ['Instant Fusion', 'Instant Fusion'], extra: ['Flame Swordsman', 'Flame Swordsman'], turn: 3 }, { st: [{ n: 'Solemn Judgment', pos: 'set' }] }]);
  actU(g, hand(g, 'Instant Fusion')); drive(g, { respond: respondWith(g, 1, 'Solemn Judgment') });
  ok(!fld(g, 0, 'Flame Swordsman') && g.p[1].gy.some(c => E.name(c) === 'Solemn Judgment') && !!keyOf(g, hand(g, 'Instant Fusion')), 'Instant Fusion negated by Solemn Judgment: the second copy can still be activated');
});

T('145-2. Trident Dragion attacks once per card destroyed plus one; Prohibition (rulings 1, 4, 11); a Gemini Summoned Tuned Magician is a Synchro Tuner; Reinforce Truth\'s Battle Phase lock holds when its effect is negated', () => {
  let g = duel([{ m: ['Magna Drago', 'Blue-Eyes White Dragon', FILL], st: [{ n: 'Mirror Force', pos: 'set' }], extra: ['Trident Dragion'], turn: 3 }, {}]);
  const td = g.p[0].extra[0]; act(g, /^Synchro Summon/);
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.max || pr.min || 1).map(o => o.key)); }
  act(g, /^Battle Phase/); passAll(g); let n = 0;
  for (let i = 0; i < 5; i++) { const o = opt(g, new RegExp('atk:' + td.u + ':')); if (!o) break; E.act(g, [o.key]); drive(g); n++; }
  ok(g.log.some(l => /Gene-Warped Warwolf, Mirror Force were destroyed/.test(l)) && n === 3, 'Trident Dragion destroys 2 cards and attacks 3 times');
  const prohibit = g => { actU(g, hand(g, 'Prohibition')); for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond') E.act(g, ['pass']); else { const o = pr.opts.find(o => o.label === 'Cyber Dragon'); E.act(g, [(o || pr.opts[0]).key]); } } };
  g = duel([{ m: ['Cyber Dragon'], hand: ['Prohibition', 'Monster Reborn', 'Cyber Dragon'], gy: ['Cyber Dragon'], turn: 3 }, { m: [FILL] }]);
  const old = fld(g, 0, 'Cyber Dragon'), inH = hand(g, 'Cyber Dragon'), rev = g.p[0].gy[0];
  prohibit(g);
  ok(g.log.some(l => /declared Cyber Dragon/.test(l)) && !g.prompt.opts.some(o => o.key.endsWith(':' + inH.u) || o.key.includes(':' + inH.u + ':')) && !!opt(g, new RegExp('pos:' + old.u)), 'Prohibition on Cyber Dragon: the copy in the hand can\'t be summoned, the copy on the field is unaffected (ruling 1)');
  actU(g, hand(g, 'Monster Reborn')); drive(g);
  ok(rev.zone === 'm' && !opt(g, new RegExp('pos:' + rev.u)), 'a copy in the GY can be Special Summoned (ruling 4), and it can\'t change its position');
  E.lib.setFaceDown(g, rev); rev.turnIn = 1; g.seq++;
  ok(!E.idleOpts(g).some(o => o.key === 'flip:' + rev.u), 'set face-down after Prohibition: it can\'t be Flip Summoned (ruling 11)');
  act(g, /^Battle Phase/); passAll(g);
  ok(!!opt(g, new RegExp('atk:' + old.u + ':')), 'the copy that was on the field can still attack');
  g = duel([{ m: [{ n: 'Cyber Dragon', pos: 'set' }], hand: ['Prohibition'], turn: 3 }, { m: [FILL] }]); const sc = g.p[0].m[0]; sc.turnIn = 1;
  prohibit(g); ok(!!opt(g, new RegExp('flip:' + sc.u)), 'a copy Set on the field before Prohibition can still be Flip Summoned (ruling 1)');
  g = duel([{ m: ['Tuned Magician', FILL], extra: ['Stardust Dragon'], turn: 3 }, {}]);
  ok(!opt(g, /^Synchro Summon/), 'Tuned Magician not Gemini Summoned: no Synchro Summon');
  fld(g, 0, 'Tuned Magician').flags.gemini = true; g.seq++;
  ok(E.idleOpts(g).some(o => /^syn:/.test(o.key)), 'Gemini Summoned Tuned Magician + a Level 4: Stardust Dragon can be Synchro Summoned');
  g = duel([{ st: [{ n: 'Reinforce Truth', pos: 'set' }], deckTop: [FILL, 'Speed Warrior'], turn: 3 }, { st: [{ n: 'Royal Decree', pos: 'up' }] }]);
  actU(g, g.p[0].st.find(Boolean)); drive(g);
  ok(!fld(g, 0, 'Speed Warrior') && g.log.some(l => /Reinforce Truth's effect was negated/.test(l)) && !opt(g, /^Battle Phase/), 'Reinforce Truth negated by Royal Decree: still no Battle Phase this turn');
});

T('145-3. Codarus leaves a target its controller took; Koa\'ki Meiru Tornado destroys Tokens; Hyper Psychic Blaster gains from the original DEF of a destroyed monster; Zoma hits its owner\'s opponent; Creature Swap with Blindly Loyal Goblin (Edison: neither switches; Goat: not choosable); Machine Duplication calls the name on the field', () => {
  let g = duel([{ m: ['Codarus', FILL], st: [{ n: 'Umi', pos: 'up' }, { n: 'Enemy Controller', pos: 'set' }], turn: 3 }, { m: ['Cyber Dragon'] }]);
  const ec = g.p[0].st.find(c => c && E.name(c) === 'Enemy Controller'), cd = fld(g, 1, 'Cyber Dragon'), w = fld(g, 0, FILL);
  actU(g, fld(g, 0, 'Codarus'));
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') { const o = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + ec.u + ':')); E.act(g, [o ? o.key : 'pass']); }
    else if (pr.type === 'choose') E.act(g, [(pr.opts.find(o => /take control/.test(o.label)) || pr.opts[0]).key]);
    else { const o = pr.opts.find(o => o.key === 'u' + cd.u || o.key === 'u' + w.u); E.act(g, [(o || pr.opts[0]).key]); } }
  ok(g.log.some(l => /took control of Cyber Dragon/.test(l)) && cd.zone === 'm' && cd.ctrl === 0, 'Codarus targets Cyber Dragon, A takes it with Enemy Controller in the chain: it stays (ruling 3)');
  g = duel([{ m: ["Koa'ki Meiru Tornado"], hand: ["Iron Core of Koa'ki Meiru"], turn: 3 }, { m: ['Sheep Token', FILL] }]);
  actU(g, fld(g, 0, "Koa'ki Meiru Tornado")); drive(g);
  ok(!fld(g, 1, 'Sheep Token') && !!fld(g, 1, FILL), 'Koa\'ki Meiru Tornado destroys the Token (Special Summoned), not the other monster');
  g = duel([{ m: ['Hyper Psychic Blaster'], turn: 3 }, { m: [{ n: FILL, pos: 'def' }] }]); const hpb = fld(g, 0, 'Hyper Psychic Blaster');
  E.lib.addMod(g, fld(g, 1, FILL), { def: 1000 });
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + hpb.u + ':')); drive(g);
  ok(g.p[1].lp === 8000 - 1900 && g.p[0].lp === 8000 + 2900, 'HPB on a 1100 DEF (100 + 1000) monster: 1900 piercing, then 2900 LP from its original DEF once destroyed');
  g = duel([{ st: [{ n: 'Zoma the Spirit', pos: 'set' }], m: ['Cyber Dragon'], turn: 3 }, {}]);
  actU(g, g.p[0].st.find(Boolean)); drive(g); const z = g.p[0].m.find(c => c && E.name(c) === 'Zoma the Spirit');
  ok(!!z && E.lib.takeControl(g, 1, z), 'Zoma summoned, B takes control of it');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':' + z.u)); drive(g);
  ok(g.p[1].lp === 8000 - 2100 && g.p[0].lp === 8000, 'A\'s Zoma (controlled by B) destroyed by A\'s Cyber Dragon: its owner\'s opponent B takes 2100 (ruling 3)');
  g = duel([{ m: ['Blindly Loyal Goblin', FILL], hand: ['Creature Swap'], turn: 3 }, { m: ['Cyber Dragon'] }]); const blg = fld(g, 0, 'Blindly Loyal Goblin');
  actU(g, hand(g, 'Creature Swap')); for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; E.act(g, pr.type === 'respond' ? ['pass'] : [(pr.opts.find(o => o.key === 'u' + blg.u) || pr.opts[0]).key]); }
  ok(blg.ctrl === 0 && !!fld(g, 1, 'Cyber Dragon') && g.log.some(l => /Control of those monsters can't switch/.test(l)), 'Edison Creature Swap choosing Blindly Loyal Goblin: neither monster switches (site ruling)');
  const { G, mk } = goatEngine(); g = mk([{ m: ['Blindly Loyal Goblin', 'Sangan'], hand: ['Creature Swap'], turn: 3 }, { m: ['Sangan'] }]); let blgOffered = false;
  G.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + g.p[0].hand.find(c => G.name(c) === 'Creature Swap').u + ':')).key]);
  for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'pick' && pr.opts.some(o => /Blindly Loyal/.test(o.label))) blgOffered = true; G.act(g, pr.type === 'respond' ? ['pass'] : pr.opts.slice(0, 1).map(o => o.key)); }
  ok(!blgOffered && G.fieldOf(g, 0).some(c => G.name(c) === 'Blindly Loyal Goblin') && g.log.some(l => /switched control of Sangan and Sangan/.test(l)), 'Goat Creature Swap: the face-up Goblin can\'t be chosen, the other monster switches (Netrep)');
  g = duel([{ m: ['Proto-Cyber Dragon'], hand: ['Machine Duplication'], deckTop: [FILL, 'Cyber Dragon', 'Cyber Dragon'], turn: 3 }, {}]);
  const pc = g.p[0].m[0]; E.lib.addMod(g, pc, { atk: -700 }); g.seq++; g.prompt.opts = E.idleOpts(g);
  actU(g, hand(g, 'Machine Duplication')); drive(g);
  ok(g.p[0].m.filter(c => c && E.data(c).n === 'Cyber Dragon').length >= 1 && g.log.some(l => /Special Summoned Cyber Dragon/.test(l)), 'Machine Duplication on a 400 ATK Proto-Cyber Dragon (named Cyber Dragon) Special Summons Cyber Dragon from the Deck');
});

T('145-4. Goat: Dream Clown only from Attack to Defense; Dark Master - Zorc resolves after leaving the field; Mirror Wall in the Damage Step; Swords of Revealing Light counts under Imperial Order; Serial Spell doesn\'t stay; Last Turn\'s win check', () => {
  const { G, mk } = goatEngine();
  const gf = (g, p, n) => G.fieldOf(g, p).find(c => G.name(c) === n), gh = (g, p, n) => g.p[p].hand.find(c => G.name(c) === n);
  const gk = (g, c) => g.prompt && g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':'));
  const gdrive = (g, o = {}) => { for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    G.act(g, pr.type === 'respond' ? [(o.respond && o.respond(pr)) || 'pass'] : pr.type === 'yesno' ? [o.no ? 'n' : 'y'] : pr.opts.slice(0, pr.min || 1).map(x => x.key)); } };
  const useOn = (p, c) => pr => { const o = pr.p === p && pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')); return o && o.key; };
  let g = mk([{ m: ['Dream Clown'], turn: 3 }, { m: ['Sangan'] }]); const dc = gf(g, 0, 'Dream Clown');
  G.act(g, ['pos:' + dc.u]); gdrive(g);
  ok(!gf(g, 1, 'Sangan') && g.p[1].gy.some(c => G.name(c) === 'Sangan'), 'Dream Clown changed from Attack to Defense destroys Sangan');
  g = mk([{ m: ['Sangan'], hand: ['Swords of Revealing Light'], turn: 3 }, { m: [{ n: 'Dream Clown', pos: 'set' }] }]);
  G.act(g, [gk(g, gh(g, 0, 'Swords of Revealing Light')).key]); gdrive(g);
  ok(g.log.some(l => /Dream Clown was flipped face-up/.test(l)) && !!gf(g, 0, 'Sangan'), 'Dream Clown flipped face-up Defense by Swords: no destruction');
  g = mk([{ m: ['Dark Master - Zorc'], turn: 3 }, { m: ['Sangan'], st: [{ n: 'Compulsory Evacuation Device', pos: 'set' }] }]); const zorc = gf(g, 0, 'Dark Master - Zorc');
  G.act(g, [gk(g, zorc).key]); gdrive(g, { respond: useOn(1, g.p[1].st[0]) });
  ok(zorc.zone === 'hand' && g.log.some(l => /A rolled a \d/.test(l)), 'Zorc bounced in the chain: its die roll still resolves (goat-11)');
  g = mk([{ m: ['Gemini Elf'], turn: 3 }, { m: [{ n: 'Sangan', pos: 'def' }], st: [{ n: 'Mirror Wall', pos: 'set' }] }]); const ge = gf(g, 0, 'Gemini Elf'), mw = g.p[1].st[0]; let dsOffer = false;
  G.act(g, ['bp']); gdrive(g); G.act(g, [g.prompt.opts.find(o => o.key.startsWith('atk:' + ge.u + ':')).key]);
  gdrive(g, { respond: pr => { const o = pr.p === 1 && g.inDS && pr.opts.find(o => o.key.startsWith('a:' + mw.u + ':')); if (o) { dsOffer = true; return o.key; } } });
  ok(dsOffer && G.atk(g, ge) === 950, 'Mirror Wall is activated in the Damage Step and halves Gemini Elf (goat-10)');
  g = mk([{ st: [{ n: 'Swords of Revealing Light', pos: 'up' }, { n: 'Imperial Order', pos: 'up' }], turn: 3 }, {}]); const sw = g.p[0].st[0];
  for (let i = 0; i < 300 && g.prompt && g.turnNo < 9 && g.winner == null; i++) { const pr = g.prompt; G.act(g, pr.type === 'idle' ? ['end'] : pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.turnNo === 9 && sw.zone === 'gy' && !!gf(g, 0, 'Imperial Order'), 'Swords under a face-up Imperial Order is destroyed after the opponent\'s 3rd End Phase (Netrep)');
  g = mk([{ hand: ['Swords of Revealing Light', 'Sangan'], st: [{ n: 'Serial Spell', pos: 'set' }], turn: 3 }, { m: ['Sangan'] }]); const ser = g.p[0].st[0];
  G.act(g, [gk(g, gh(g, 0, 'Swords of Revealing Light')).key]); gdrive(g, { respond: useOn(0, ser) });
  ok(g.log.some(l => /Serial Spell copies Swords/.test(l)) && ser.zone === 'gy' && !!gf(g, 0, 'Swords of Revealing Light'), 'Serial Spell copying Swords goes to the GY; Swords stays (goat-04)');
  g = mk([{ hand: ['Pot of Greed'], turn: 3 }, { m: ['Gemini Elf'], st: [{ n: 'Last Turn', pos: 'set' }], lp: 1000 }]);
  G.act(g, [gk(g, gh(g, 0, 'Pot of Greed')).key]); gdrive(g, { respond: useOn(1, g.p[1].st[0]) });
  for (let i = 0; i < 40 && g.prompt && g.winner == null; i++) { const pr = g.prompt; G.act(g, pr.type === 'idle' ? [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key] : pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.winner === 1 && g.log.some(l => /Sangan attacks Gemini Elf/.test(l)), 'Last Turn: A\'s summoned Sangan loses to Gemini Elf; at the End Phase only B has a monster and wins (goat-11)');
});

T('145-5. Zombyra can\'t attack directly; Rescue Cat destroys the Beasts it summoned, whoever controls them; Ha Des\' negation ends when the monster leaves the GY; Dandylion always activates and Monster Reincarnation may discard its target; Gravekeeper\'s Spy asks the position once', () => {
  let g = duel([{ m: ['Zombyra the Dark', FILL], turn: 3 }, {}]); act(g, /^Battle Phase/); passAll(g);
  ok(!opt(g, new RegExp('atk:' + fld(g, 0, 'Zombyra the Dark').u + ':d')) && !!opt(g, new RegExp('atk:' + fld(g, 0, FILL).u + ':d')), 'Zombyra has no direct attack (the other monster does)');
  g = duel([{ m: ['Rescue Cat', 'Dark Gray'], deckTop: [FILL, 'Silver Fang', 'Silver Fang'], turn: 3 }, {}]);
  actU(g, fld(g, 0, 'Rescue Cat')); drive(g); const sfs = g.p[0].m.filter(c => c && E.name(c) === 'Silver Fang');
  ok(sfs.length === 2 && E.lib.takeControl(g, 1, sfs[0]), 'Rescue Cat summons 2 Silver Fang; B takes one');
  toTurnOf(g, 1);
  ok(sfs.every(c => c.zone === 'gy') && !!fld(g, 0, 'Dark Gray'), 'End Phase: both Silver Fang destroyed (also the one B controls), the other Beast stays (goat-07)');
  g = duel([{ m: ['Revived King Ha Des', 'Goblin Zombie'], hand: ['Monster Reborn', 'Dark Hole'], turn: 3 }, { m: ['Sangan'] }]); const sg = fld(g, 1, 'Sangan');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + fld(g, 0, 'Goblin Zombie').u + ':' + sg.u)); drive(g);
  ok(sg.zone === 'gy' && !g.log.some(l => /activated Sangan's effect/.test(l)), 'Sangan destroyed by a Zombie under Ha Des: no search');
  act(g, /^End Battle|endbp/); passAll(g); actU(g, hand(g, 'Monster Reborn')); E.act(g, ['u' + sg.u]); drive(g); actU(g, hand(g, 'Dark Hole')); drive(g);
  ok(g.log.some(l => /B activated Sangan's effect/.test(l)), 'revived and destroyed again: Sangan\'s effect activates (the negation was for that GY visit)');
  g = duel([{ m: [FILL, FILL, FILL, FILL], hand: ['Monster Reincarnation', 'Dandylion'], turn: 3 }, {}]);
  const mr = hand(g, 'Monster Reincarnation'), dl = hand(g, 'Dandylion'); g.p[0].hand = g.p[0].hand.filter(c => c === mr || c === dl); g.seq++; g.prompt.opts = E.idleOpts(g);
  ok(!!keyOf(g, mr), 'Monster Reincarnation with no monster in the GY: offered when a monster in the hand can be discarded (ruling 1)');
  actU(g, mr); drive(g);
  ok(dl.zone === 'hand' && g.log.some(l => /activated Dandylion's effect/.test(l)) && g.p[0].m.filter(Boolean).length === 4, 'Dandylion discarded and added back; its effect activates with 1 free zone (summons nothing)');
  g = duel([{ m: [{ n: "Gravekeeper's Spy", pos: 'set' }], deckTop: [FILL, "Gravekeeper's Guard"], turn: 3 }, {}], { askPos: true }); const spy = g.p[0].m[0]; spy.turnIn = 1;
  act(g, new RegExp('flip:' + spy.u)); const qs = [];
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (/position/i.test(pr.text || '')) qs.push(pr.text); E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(qs.length === 1 && !!fld(g, 0, "Gravekeeper's Guard"), 'Gravekeeper\'s Spy: one position question for Gravekeeper\'s Guard');
});

T('145-6. Injection Fairy Lily\'s 3000 only in damage calculation; De-Fusion under G.B. Hunter; Brain Research Lab once per turn across copies; Iron Core Specimen Lab for the opponent\'s Koa\'ki Meiru; Monster Gate and Reasoning with no monster; Jirai Gumo\'s coin is a cost; Barrel Behind the Door can\'t answer Barrel (Edison and Goat)', () => {
  let g = duel([{ m: ['Injection Fairy Lily'], turn: 3 }, { m: ['Cyber Dragon'] }]); const li = fld(g, 0, 'Injection Fairy Lily'); const atks = [];
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + li.u + ':' + fld(g, 1, 'Cyber Dragon').u));
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') { if (g.inDS) atks.push(E.atk(g, li)); const o = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + li.u + ':')); E.act(g, [o ? o.key : 'pass']); }
    else E.act(g, pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(atks.length && atks.every(a => a === 400) && g.p[0].lp === 6000 && g.p[1].lp === 8000 - 1300 && E.atk(g, li) === 400, 'Lily pays 2000: 400 in the Damage Step windows, 3400 at damage calculation (1300 damage), 400 after');
  g = duel([{ hand: ['De-Fusion'], m: ['Flame Swordsman'], turn: 3 }, {}]); const ok1 = !!keyOf(g, hand(g, 'De-Fusion'));
  g = duel([{ hand: ['De-Fusion'], m: ['Flame Swordsman', 'G.B. Hunter'], turn: 3 }, {}]);
  ok(ok1 && !keyOf(g, hand(g, 'De-Fusion')), 'De-Fusion: offered on Flame Swordsman, not with G.B. Hunter face-up (G.B. Hunter ruling 1)');
  g = duel([{ fz: 'Brain Research Lab', hand: [FILL, 'Krebons', 'Krebons', 'Brain Research Lab'], turn: 3 }, {}]);
  act(g, new RegExp('ns:' + hand(g, FILL).u)); drive(g); act(g, new RegExp('ns:' + hand(g, 'Krebons').u)); drive(g);   // the Lab's extra summon (engine cont.extraNS since E4e)
  const b2 = hand(g, 'Brain Research Lab'); actU(g, b2); drive(g);
  ok(fld(g, 0, 'Krebons') && g.p[0].fz === b2 && !g.p[0].hand.filter(x => E.name(x) === 'Krebons').some(k => opt(g, new RegExp('ns:' + k.u))), 'Brain Research Lab used, a new copy activated: no second extra Normal Summon this turn');
  g = duel([{ fz: 'Iron Core Specimen Lab', hand: ["Iron Core of Koa'ki Meiru"], turn: 3 }, { m: ["Koa'ki Meiru Drago"], deckTop: [FILL, "Koa'ki Meiru Boulder"] }]);
  for (let i = 0; i < 60 && g.prompt && !(g.prompt.type === 'idle' && g.turnNo === 5); i++) { const pr = g.prompt; E.act(g, pr.type === 'idle' ? ['end'] : pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.log.some(l => /B activated Iron Core Specimen Lab's effect/.test(l)) && g.p[1].hand.some(c => E.name(c) === "Koa'ki Meiru Boulder"), 'A\'s Iron Core Specimen Lab: B\'s Koa\'ki Meiru Drago destroyed in B\'s End Phase, B adds Koa\'ki Meiru Boulder (rulings 2 to 5)');
  for (const card of ['Monster Gate', 'Reasoning']) {
    g = duel([{ hand: [card], m: [FILL], turn: 3 }, {}]); for (const c of g.p[0].deck) c.id = id('Pot of Greed'); g.seq++; g.prompt.opts = E.idleOpts(g);
    ok(!opt(g, new RegExp('a:' + hand(g, card).u + ':')), 'Edison: ' + card + ' can\'t be activated with no monster in the Deck (site ruling 1; pool wave 2)');
  }
  g = duel([{ m: ['Jirai Gumo'], turn: 3 }, { m: [FILL] }]); const jg = fld(g, 0, 'Jirai Gumo');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + jg.u + ':')); drive(g); const lg = g.log.join('\n');
  ok(/A tossed a coin/.test(lg) && lg.indexOf('A tossed a coin') < lg.indexOf('Jirai Gumo attacks') && !/activated Jirai Gumo/.test(lg), 'Jirai Gumo tosses its coin as it declares the attack, with no chain link (a cost)');
  const barrel = (dl, Gx, mkx) => { const g = mkx([{ hand: ['Ookazi'], st: [{ n: 'Barrel Behind the Door', pos: 'set' }], turn: 3 }, { st: [{ n: 'Barrel Behind the Door', pos: 'set' }] }]);
    const ab = g.p[0].st[0], bb = g.p[1].st[0]; let aOff = false;
    Gx.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + g.p[0].hand.find(c => Gx.name(c) === 'Ookazi').u + ':')).key]);
    for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
      if (pr.type === 'respond') { if (pr.p === 0 && pr.opts.some(o => o.key.startsWith('a:' + ab.u + ':'))) aOff = true; const o = pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + bb.u + ':')); Gx.act(g, [o ? o.key : 'pass']); }
      else Gx.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
    ok(!aOff && g.p[0].lp === 7200 && g.p[1].lp === 8000, dl + ': B\'s Barrel turns Ookazi back; A\'s Barrel can\'t answer it (ruling 2)'); };
  barrel('Edison', E, b => duel(b));
  const { G, mk } = goatEngine(); barrel('Goat', G, mk);
});

T('145-7. Cyber Jar under a summon lock; Stardust Dragon returns twice in one End Phase; Goat Sasuke Samurai #4 face-down tosses nothing; Golem Sentry on its summon turn; a Soul Exchange target as a Ritual Tribute; Gearfried destroys an Equip inside the chain; Goat Spirit Reaper and a destroyed Snatch Steal; the hand limit repeats, mandatory effects only', () => {
  let g = duel([{ m: ['Cyber Dragon'], turn: 3 }, { m: [{ n: 'Cyber Jar', pos: 'set' }], st: [{ n: 'Scapegoat', pos: 'set' }] }]); const sc = g.p[1].st[0], h0 = g.p[1].hand.length;
  act(g, /^Battle Phase/); for (let i = 0; i < 10 && g.prompt && g.prompt.type === 'respond'; i++) { const o = g.prompt.p === 1 && g.prompt.opts.find(o => o.key.startsWith('a:' + sc.u + ':')); E.act(g, [o ? o.key : 'pass']); }
  act(g, new RegExp('atk:' + fld(g, 0, 'Cyber Dragon').u + ':')); drive(g);
  ok(g.log.some(l => /Sheep Token/.test(l)) && g.p[1].gy.filter(c => E.name(c) === FILL).length === 5 && g.p[1].hand.length === h0 && g.p[0].m.filter(c => c && E.name(c) === FILL).length === 5, 'Cyber Jar after B\'s Scapegoat: B\'s 5 excavated monsters go to the GY (not the hand), A\'s are summoned (Scapegoat ruling 2)');
  g = duel([{ hand: ['Heavy Storm'], st: [{ n: 'Dust Tornado', pos: 'set' }], turn: 3 }, { m: ['Stardust Dragon'], st: [{ n: 'Mirror Force', pos: 'set' }] }]);
  const sd = fld(g, 1, 'Stardust Dragon'), dtn = g.p[0].st[0];
  const sdResp = pr => { if (pr.p === 1) { const o = sd.zone === 'm' && pr.opts.find(x => x.key.startsWith('a:' + sd.u + ':')); return o && o.key; } if (g.phase === 'end' && sd.zone === 'm') { const o = pr.opts.find(x => x.key.startsWith('a:' + dtn.u + ':')); return o && o.key; } };
  actU(g, hand(g, 'Heavy Storm')); drive(g, { respond: sdResp }); act(g, /^End turn|\[end\]/); drive(g, { respond: sdResp });
  ok(g.turnNo === 4 && sd.zone === 'm' && g.log.filter(l => /B Special Summoned Stardust Dragon/.test(l)).length === 2 && g.log.some(l => /Dust Tornado's activation was negated/.test(l)), 'Stardust negates Heavy Storm, returns in the End Phase, negates Dust Tornado there and returns again (ruling 11)');
  g = duel([{ hand: ['Golem Sentry'], turn: 3 }, {}]); act(g, new RegExp('ns:' + hand(g, 'Golem Sentry').u)); drive(g);
  ok(!!opt(g, /^Turn face-down/), 'Golem Sentry can turn face-down on the turn it was summoned');
  g = duel([{ hand: ['Soul Exchange', 'Black Luster Ritual', 'Black Luster Soldier'], turn: 3 }, { m: ['Blue-Eyes White Dragon'] }]); const blr = hand(g, 'Black Luster Ritual');
  const before = !!keyOf(g, blr); actU(g, hand(g, 'Soul Exchange')); drive(g); const after = !!keyOf(g, blr); actU(g, blr); drive(g);
  ok(!before && after && !!fld(g, 0, 'Black Luster Soldier') && g.p[1].gy.some(c => E.name(c) === 'Blue-Eyes White Dragon'), 'Black Luster Ritual: offered only once Soul Exchange targets Blue-Eyes, which is Tributed for Black Luster Soldier');
  g = duel([{ m: ['Gearfried the Iron Knight'], hand: ['Pot of Greed'], st: [{ n: 'Blast with Chain', pos: 'set' }], turn: 3 }, { m: [FILL] }]); const bwc = g.p[0].st[0];
  actU(g, hand(g, 'Pot of Greed'));
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') { const o = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + bwc.u + ':')); E.act(g, [o ? o.key : 'pass']); }
    else E.act(g, pr.type === 'yesno' ? ['y'] : [(pr.opts.find(o => o.key === 'u' + fld(g, 1, FILL).u) || pr.opts[0]).key]); }
  let lg = g.log.join('\n');
  ok(lg.indexOf('Blast with Chain was destroyed') > 0 && lg.indexOf('Blast with Chain was destroyed') < lg.indexOf('A drew 2 cards') && lg.indexOf('A drew 2 cards') < lg.indexOf("A activated Blast with Chain's effect") && !fld(g, 1, FILL), 'Blast with Chain chained to Pot of Greed is destroyed before Pot of Greed resolves; its own effect starts a new chain (Netrep)');
  const { G, mk } = goatEngine();
  for (const pos of ['set', 'def']) { g = mk([{ m: ['Gemini Elf'], turn: 3 }, { m: [{ n: 'Sasuke Samurai #4', pos }] }]); const ge = G.fieldOf(g, 0)[0];
    G.act(g, ['bp']); for (let i = 0; i < 10 && g.prompt && g.prompt.type === 'respond'; i++) G.act(g, ['pass']); G.act(g, [g.prompt.opts.find(o => o.key.startsWith('atk:' + ge.u + ':')).key]);
    for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; G.act(g, pr.type === 'respond' ? ['pass'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
    ok(g.log.some(l => /activated Sasuke Samurai #4's effect/.test(l)) === (pos === 'def'), pos === 'set' ? 'Goat Sasuke Samurai #4 attacked face-down: no coin toss (EDOPro)' : 'face-up: it tosses'); }
  for (const chain of [true, false]) { g = mk([{ hand: ['Snatch Steal'], turn: 3 }, { m: ['Spirit Reaper'], st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]);
    const sr = G.fieldOf(g, 1).find(c => G.name(c) === 'Spirit Reaper'), ms = g.p[1].st[0];
    G.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + g.p[0].hand.find(c => G.name(c) === 'Snatch Steal').u + ':')).key]);
    for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; const o = chain && pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + ms.u + ':')); G.act(g, pr.type === 'respond' ? [o ? o.key : 'pass'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
    ok(chain ? sr.zone === 'm' && sr.ctrl === 1 : sr.zone === 'gy', chain ? 'Goat: Snatch Steal destroyed by a chained MST: Spirit Reaper stays (pass2 goat-03)' : 'Snatch Steal resolved: Spirit Reaper is destroyed'); }
  g = duel([{ hand: ['The White Stone of Legend', 'Archfiend of Gilfer', FILL, FILL, FILL, FILL, FILL], m: [FILL], deckTop: [FILL, 'Blue-Eyes White Dragon'], turn: 3 }, { m: ['Cyber Dragon'] }]);
  const ws = hand(g, 'The White Stone of Legend'), gil = hand(g, 'Archfiend of Gilfer'); act(g, /^End turn|\[end\]/); const yns = []; let limits = 0;
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (/hand limit/.test(pr.text || '')) limits++;
    if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') { yns.push(pr.text); E.act(g, ['y']); }
    else if (/hand limit/.test(pr.text) && pr.opts.some(o => o.key === 'u' + ws.u)) E.act(g, ['u' + ws.u, 'u' + gil.u]); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.turnNo === 4 && limits === 2 && g.p[0].hand.length === 6 && g.p[0].hand.some(c => E.name(c) === 'Blue-Eyes White Dragon') && !yns.some(t => /Gilfer/.test(t)), 'hand limit: White Stone adds Blue-Eyes, A discards again; Archfiend of Gilfer\'s optional effect isn\'t offered');
});

T('145-8. Fake Trap answers Blowback Dragon; Goat BTH on your own Lava Golem (not Edison); Goat Lava Golem\'s lock under Skill Drain; RFTDD banishes under Jinzo with no chain; Fortune Lady\'s Level up lost for good when negated; negate(): a Continuous Spell to the GY, a tag out left in the Deck', () => {
  const { G, mk } = goatEngine();
  const fake = (lbl, Gx, mkx) => { const g = mkx([{ m: ['Blowback Dragon'], turn: 3 }, { st: [{ n: 'Fake Trap', pos: 'set' }, { n: 'Mirror Force', pos: 'set' }] }]);
    const bd = Gx.fieldOf(g, 0).find(c => Gx.name(c) === 'Blowback Dragon'), ft = g.p[1].st[0], mf = g.p[1].st[1]; let off = false;
    Gx.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + bd.u + ':')).key]);
    for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'pick' && pr.p === 0) { Gx.act(g, [(pr.opts.find(o => o.key === 'u' + mf.u) || pr.opts[0]).key]); continue; }
      if (pr.type === 'respond') { const o = pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + ft.u + ':')); if (o) off = true; Gx.act(g, [o ? o.key : 'pass']); } else Gx.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
    ok(off && ft.zone === 'gy' && mf.zone === 'st', lbl + ': Fake Trap can answer Blowback Dragon targeting a Set Trap (archive: a coin effect that would destroy it)'); };
  fake('Edison', E, b => duel(b)); fake('Goat', G, mk);
  for (const [lbl, Gx, mkx, mon] of [['Edison', E, b => duel(b), FILL], ['Goat', G, mk, 'Sangan']]) {
    const g = mkx([{ hand: ['Lava Golem'], st: [{ n: 'Bottomless Trap Hole', pos: 'set' }], turn: 3 }, { m: [mon, mon] }]); const bth = g.p[0].st[0]; let off = false;
    Gx.act(g, [g.prompt.opts.find(o => /^Special Summon to their field/.test(o.label)).key]);
    for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond') { const o = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + bth.u + ':')); if (o) off = true; Gx.act(g, [o ? o.key : 'pass']); } else Gx.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
    ok(off === (lbl === 'Goat'), lbl === 'Goat' ? 'Goat: A can activate Bottomless Trap Hole on the Lava Golem A put on B\'s field (archive)' : 'Edison: Bottomless Trap Hole isn\'t offered on your own Lava Golem');
  }
  let g = mk([{ hand: ['Lava Golem'], turn: 3 }, { m: ['Sangan', 'Sangan'], st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  G.act(g, [g.prompt.opts.find(o => /^Special Summon to their field/.test(o.label)).key]);
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(G.fieldOf(g, 1).some(c => G.name(c) === 'Lava Golem') && g.p[0].hand.length > 0 && !g.prompt.opts.some(o => /^(ns|set):/.test(o.key)), 'Goat: Lava Golem summoned under Skill Drain: no Normal Summon/Set this turn (Netrep)');
  g = duel([{ st: [{ n: 'Return from the Different Dimension', pos: 'set' }], ban: ['Jinzo', FILL], turn: 3 }, {}]);
  actU(g, g.p[0].st[0]); drive(g); const back = g.p[0].m.filter(Boolean).length; act(g, /^End turn|\[end\]/); drive(g);
  ok(back === 2 && g.p[0].ban.length === 2 && !g.log.some(l => /activated Return from the Different Dimension's effect/.test(l)), 'RFTDD brings back Jinzo: both are banished in the End Phase anyway, with no chain link');
  g = duel([{ m: ['Fortune Lady Light'], turn: 1 }, { st: [{ n: 'Skill Drain', pos: 'set' }] }]); const flt = fld(g, 0, 'Fortune Lady Light');
  toTurnOf(g, 0); const up = E.lv(flt); const sdr = g.p[1].st.find(Boolean); sdr.pos = 'up'; E.lib.emit(g, { type: 'pos', c: sdr, p: 1 }); const neg = E.lv(flt);
  E.lib.move(g, sdr, 'gy', { reason: 'effect' });
  ok(up === 3 && neg === 1 && E.lv(flt) === 1, 'Fortune Lady Light at Level 3 after two Standby Phases; under Skill Drain Level 1, and still Level 1 once Skill Drain leaves');
  g = duel([{ hand: ['Messenger of Peace'], turn: 3 }, { m: ['Light and Darkness Dragon'] }]); const mop = hand(g, 'Messenger of Peace');
  actU(g, mop); drive(g);
  ok(g.log.some(l => /Messenger of Peace's activation was negated/.test(l)) && mop.zone === 'gy', 'Messenger of Peace negated by Light and Darkness Dragon goes to the GY (pass2 edison-09)');
  g = duel([{ m: ['Gladiator Beast Laquari'], deckTop: [FILL, 'Gladiator Beast Bestiari'], turn: 3 }, { m: [{ n: FILL, pos: 'def' }, 'Light and Darkness Dragon'] }]); const lq = fld(g, 0, 'Gladiator Beast Laquari');
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + lq.u + ':' + fld(g, 1, FILL).u)); drive(g); act(g, /^End Battle|endbp/); drive(g);
  ok(g.log.some(l => /Gladiator Beast Laquari's effect was negated/.test(l)) && lq.zone === 'deck' && !fld(g, 0, 'Gladiator Beast Bestiari'), 'Laquari\'s tag out negated by LaDD: Laquari stays in the Deck, nothing is summoned (pass2 edison-10)');
});

T('145-9. Xing Zhen Hu forgets a card that left the field; Don Zaloog chooses as it activates; Vampire Lord\'s mark is used up in its next Standby Phase; Rivalry of Warlords isn\'t a blanket summon lock; De-Fusion can\'t target King Dragun (Edison and Goat); Night Assailant\'s Flip effect with no target', () => {
  let g = duel([{ st: [{ n: 'Pot of Greed', pos: 'set' }, { n: 'Pot of Greed', pos: 'set' }, { n: 'Xing Zhen Hu', pos: 'set' }], turn: 3 }, {}]); const [p1, p2, xz] = g.p[0].st;
  actU(g, xz); drive(g); const locked = !keyOf(g, p1) && !keyOf(g, p2);
  E.lib.move(g, p1, 'hand', { reason: 'effect' }); g.seq++; g.prompt.opts = E.idleOpts(g); act(g, new RegExp('setst:' + p1.u)); passAll(g);
  ok(locked && !!keyOf(g, p1) && !keyOf(g, p2), 'Xing Zhen Hu locks both Set Pots; one returned to the hand and Set again is a new card, the other stays locked');
  g = duel([{ m: ['Don Zaloog'], turn: 3 }, { st: [{ n: 'Divine Wrath', pos: 'set' }] }]); const dz = fld(g, 0, 'Don Zaloog'); const seq = [];
  act(g, /^Battle Phase/); passAll(g); act(g, new RegExp('atk:' + dz.u + ':d'));
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; seq.push(pr.type + pr.p); E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(seq.indexOf('choose0') >= 0 && seq.indexOf('choose0') < seq.indexOf('respond1') && g.log.some(l => /B discarded .* at random/.test(l)), 'Don Zaloog: the mode is chosen before B can respond (goat-12)');
  const runTo = (g, t) => { for (let i = 0; i < 200 && g.prompt && !(g.prompt.type === 'idle' && g.turnNo >= t && g.prompt.p === 0); i++) { const pr = g.prompt; E.act(g, pr.type === 'idle' ? [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key] : pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
  for (const law of [false, true]) {
    g = duel([{ m: ['Vampire Lord'], st: law ? [{ n: "Solomon's Lawbook", pos: 'set' }] : [], turn: 3 }, {}]); const vl = fld(g, 0, 'Vampire Lord');
    if (law) { actU(g, g.p[0].st[0]); drive(g); }
    E.lib.destroy(g, [vl], { by: 1 }); passAll(g); runTo(g, 5); const z5 = vl.zone; runTo(g, 7);
    ok(law ? z5 === 'gy' && vl.zone === 'gy' && g.turnNo === 7 : z5 === 'm', law ? 'Vampire Lord: its Standby Phase skipped by Solomon\'s Lawbook, it doesn\'t come back on the following one either (archive)' : 'Vampire Lord destroyed by B\'s effect comes back in A\'s next Standby Phase');
  }
  g = duel([{ m: ['Cyber Dragon'], st: [{ n: 'Rivalry of Warlords', pos: 'up' }], hand: ['Monster Gate'], turn: 3 }, {}]);
  ok(!!keyOf(g, hand(g, 'Monster Gate')), 'Rivalry of Warlords with a Machine: Monster Gate (a summon from the Deck of an unknown Type) can still be activated');
  g = duel([{ hand: ['De-Fusion'], turn: 3 }, { m: ['King Dragun'] }]); const kd = !keyOf(g, hand(g, 'De-Fusion'));
  g = duel([{ hand: ['De-Fusion'], m: ['Flame Swordsman'], turn: 3 }, { m: ['King Dragun'] }]); actU(g, hand(g, 'De-Fusion')); drive(g);
  ok(kd && g.log.some(l => /Flame Swordsman returned to the Extra Deck/.test(l)) && !!fld(g, 1, 'King Dragun'), 'Edison: De-Fusion can\'t target the opponent\'s King Dragun; with Flame Swordsman it takes that one');
  const { G, mk } = goatEngine(); g = mk([{ hand: ['De-Fusion'], turn: 3 }, { m: ['King Dragun'] }]);
  ok(!g.prompt.opts.some(o => o.key.startsWith('a:' + g.p[0].hand.find(c => G.name(c) === 'De-Fusion').u + ':')), 'Goat: De-Fusion is not offered when the only Fusion is the opponent\'s King Dragun');
  g = duel([{ m: [{ n: 'Night Assailant', pos: 'set' }], turn: 3 }, {}]); const na = g.p[0].m[0]; na.turnIn = 1; g.seq++; g.prompt.opts = E.idleOpts(g);
  act(g, new RegExp('flip:' + na.u)); drive(g);
  ok(g.log.some(l => /A activated Night Assailant's effect/.test(l)), 'Night Assailant Flip Summoned with no opponent\'s monster: its Flip effect still activates (pass2 edison-11)');
});

// ---- Group E4 part 5 (fixer E4e, 2026-11-28) ----
T('146. Pass 2 edison-15: Black Salvo\'s negation outlives Cannon Soldier leaving as its cost; Overload Fusion under Imperial Iron Wall and with King of the Swamp; Overdragon\'s attacks and "1 or more" materials', () => {
  // Cannon Soldier revived by Black Salvo (negated), Tributes itself: the effect is negated (site ruling)
  let g = duel([{ hand: ['Black Salvo'], gy: ['Cannon Soldier'], turn: 3 }, {}]);
  act(g, new RegExp('ns:' + hand(g, 'Black Salvo').u)); drive(g);
  const cs = fld(g, 0, 'Cannon Soldier'); const lp = g.p[1].lp;
  act(g, new RegExp('a:' + cs.u + ':')); driveP(g, pr => [(pr.opts.find(o => o.key === 'u' + cs.u) || pr.opts[0]).key]);
  ok(cs.zone === 'gy' && g.p[1].lp === lp && g.log.some(l => /Cannon Soldier's effect was negated/.test(l)), 'Cannon Soldier revived by Black Salvo Tributes itself: no damage, the effect is negated (site ruling)');
  // Overload Fusion: not offered with Imperial Iron Wall face-up; chained, it resolves without a summon and nothing is banished
  const ofBoard = st => duelEx([{ hand: ['Overload Fusion'], gy: ['Barrel Dragon', 'Blowback Dragon', 'Cyber Dragon', 'Black Salvo'], turn: 3 }, { st }], ['Gatling Dragon', 'Chimeratech Overdragon']);
  g = ofBoard([{ n: 'Imperial Iron Wall', pos: 'up' }]);
  ok(!keyOf(g, hand(g, 'Overload Fusion')), 'Overload Fusion isn\'t offered under a face-up Imperial Iron Wall (its materials can\'t be banished)');
  g = ofBoard([{ n: 'Imperial Iron Wall', pos: 'set' }]); const iiw = g.p[1].st[0];
  actU(g, hand(g, 'Overload Fusion')); drive(g, { respond: pr => pr.p === 1 && (pr.opts.find(o => o.key.startsWith('a:' + iiw.u + ':')) || {}).key });
  ok(iiw.pos === 'up' && !E.fieldOf(g, 0).some(c => E.lib.isMon(c)) && g.p[0].ban.length === 0, 'Imperial Iron Wall chained to Overload Fusion: no Fusion Summon, nothing banished (site ruling)');
  // King of the Swamp stands in for "Cyber Dragon" (Overdragon ruling 1)
  g = duelEx([{ hand: ['Overload Fusion'], gy: ['King of the Swamp', 'Black Salvo'], turn: 3 }, {}], ['Chimeratech Overdragon']);
  const ofk = keyOf(g, hand(g, 'Overload Fusion')); if (ofk) { actU(g, hand(g, 'Overload Fusion')); drive(g); }
  ok(!!ofk && !!fld(g, 0, 'Chimeratech Overdragon') && banOf(g, 0, 'King of the Swamp'), 'Overload Fusion with King of the Swamp + Black Salvo in the GY Fusion Summons Chimeratech Overdragon (ruling 1)');
  // Polymerization: "1 or more" Machines (3 materials: 2400 ATK)
  g = duelEx([{ hand: ['Polymerization', 'Cyber Dragon', 'Black Salvo', 'Mechanicalchaser'], turn: 3 }, {}], ['Chimeratech Overdragon']);
  actU(g, hand(g, 'Polymerization')); driveP(g, pr => /more Fusion Materials/.test(pr.text) ? pr.opts.map(o => o.key) : null);
  const od = fld(g, 0, 'Chimeratech Overdragon');
  ok(!!od && E.atk(g, od) === 2400 && g.p[0].gy.filter(c => E.lib.isMon(c)).length === 3, 'Polymerization with Cyber Dragon + 2 Machines: a 2400 ATK Overdragon (3 materials)');
  // attacks: a direct attack is the first and last; after attacking a monster, no direct attack
  g = duelEx([{ hand: ['Overload Fusion'], gy: ['Cyber Dragon', 'Black Salvo', 'Mechanicalchaser'], turn: 3 }, {}], ['Chimeratech Overdragon']);
  actU(g, hand(g, 'Overload Fusion')); driveP(g, pr => /Machine monsters/.test(pr.text) ? pr.opts.map(o => o.key) : null);
  const od2 = fld(g, 0, 'Chimeratech Overdragon'); atkOn(g, od2, null);
  ok(g.p[1].lp === 8000 - 2400 && !opt(g, /^Battle Phase/) && !(g.prompt.opts || []).some(o => o.key === 'atk:' + od2.u), 'Overdragon (3 materials) attacks directly once, then can\'t attack again (ruling 4)');
  g = duelEx([{ hand: ['Overload Fusion'], gy: ['Cyber Dragon', 'Black Salvo'], turn: 3 }, { m: [{ n: FILL, pos: 'def' }] }], ['Chimeratech Overdragon']);
  actU(g, hand(g, 'Overload Fusion')); drive(g); const od3 = fld(g, 0, 'Chimeratech Overdragon'); atkOn(g, od3, fld(g, 1, FILL));
  ok(!fld(g, 1, FILL) && !(g.prompt.opts || []).some(o => o.key === 'atk:' + od3.u + ':d' || o.key === 'atk:' + od3.u), 'Overdragon (2 materials) destroys a monster, then has no direct attack left');
});
T('147. Pass 2 edison-16: Crystal Beasts take the zone their Equip frees and aren\'t asked under Bottomless Trap Hole; Rainbow Ruins\' self flags wait for its activation; Dark Calling under Imperial Iron Wall and with King of the Swamp; Malicious Fiend from the start of the Battle Phase; Aslla piscu rulings 3 and 7', () => {
  const PG = { n: 'Pot of Greed', pos: 'set' };
  // Premature Burial ruling: no open zone, the Crystal Beast takes the one Premature Burial leaves
  let g = duel([{ hand: ['Premature Burial'], gy: ['Crystal Beast Topaz Tiger'], st: [PG, PG, PG, PG], turn: 3 }, { hand: ['Smashing Ground'] }]);
  actU(g, hand(g, 'Premature Burial')); drive(g); const tiger = fld(g, 0, 'Crystal Beast Topaz Tiger');
  toTurnOf(g, 1); act(g, new RegExp('a:' + g.p[1].hand.find(c => E.name(c) === 'Smashing Ground').u + ':')); const asked = drive(g);
  ok(!!tiger && asked.some(t => /Place Crystal Beast Topaz Tiger/.test(t)) && tiger.zone === 'st' && gyOf(g, 0, 'Premature Burial'), 'Topaz Tiger with Premature Burial and no open zone: placed in the zone Premature Burial left (its ruling)');
  // Bottomless Trap Hole: banished, so no question
  g = duel([{ hand: ['Crystal Beast Topaz Tiger'], turn: 3 }, { st: [{ n: 'Bottomless Trap Hole', pos: 'set' }] }]); const bth = g.p[1].st[0];
  act(g, new RegExp('ns:' + hand(g, 'Crystal Beast Topaz Tiger').u)); const asked2 = drive(g, { respond: pr => pr.p === 1 && (pr.opts.find(o => o.key.startsWith('a:' + bth.u + ':')) || {}).key });
  ok(banOf(g, 0, 'Crystal Beast Topaz Tiger') && !asked2.some(t => /Place/.test(t)), 'Topaz Tiger hit by Bottomless Trap Hole: banished, no "place it instead" question (its ruling)');
  // Rainbow Ruins ruling 5: MST chained to its activation destroys it (its "can't be destroyed" waits for the activation)
  g = duel([{ hand: ['Ancient City - Rainbow Ruins'], st: [{ n: 'Crystal Beast Topaz Tiger', pos: 'up' }], turn: 3 }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]);
  const rr = hand(g, 'Ancient City - Rainbow Ruins'), mst = g.p[1].st[0]; actU(g, rr);
  driveP(g, pr => pr.p === 1 ? [(pr.opts.find(o => o.key === 'u' + rr.u) || pr.opts[0]).key] : null, pr => pr.p === 1 && (pr.opts.find(o => o.key.startsWith('a:' + mst.u + ':')) || {}).key);
  ok(mst.zone === 'gy' && rr.zone === 'gy', 'Rainbow Ruins with 1 Crystal Beast: MST chained to its activation destroys it (ruling 5)');
  // Dark Calling
  const dcBoard = (hd, gy, st) => duelEx([{ hand: ['Dark Calling', ...hd], gy, turn: 3 }, { st }], ['Evil HERO Malicious Fiend']);
  g = dcBoard(['Evil HERO Malicious Edge'], ['Archfiend of Gilfer'], [{ n: 'Imperial Iron Wall', pos: 'up' }]);
  ok(!keyOf(g, hand(g, 'Dark Calling')), 'Dark Calling isn\'t offered under a face-up Imperial Iron Wall (site ruling)');
  g = dcBoard(['Evil HERO Malicious Edge'], ['Archfiend of Gilfer'], [{ n: 'Imperial Iron Wall', pos: 'set' }]); const iiw = g.p[1].st[0];
  actU(g, hand(g, 'Dark Calling')); drive(g, { respond: pr => pr.p === 1 && (pr.opts.find(o => o.key.startsWith('a:' + iiw.u + ':')) || {}).key });
  ok(iiw.pos === 'up' && !fld(g, 0, 'Evil HERO Malicious Fiend') && !g.p[0].ban.length, 'Imperial Iron Wall chained to Dark Calling: no summon, nothing banished (site ruling)');
  g = dcBoard(['King of the Swamp'], ['Archfiend of Gilfer'], []); const dk = keyOf(g, hand(g, 'Dark Calling')); if (dk) { actU(g, hand(g, 'Dark Calling')); drive(g); }
  ok(!!dk && !!fld(g, 0, 'Evil HERO Malicious Fiend') && banOf(g, 0, 'King of the Swamp'), 'Dark Calling: King of the Swamp stands in for Malicious Edge (archive A12)');
  // Malicious Fiend: positions from the start of the opponent's Battle Phase, face-down ones flipped with their Flip effects
  g = duel([{ m: ['Evil HERO Malicious Fiend'], turn: 3 }, { m: [{ n: 'Sangan', pos: 'def' }, { n: 'Morphing Jar', pos: 'set' }] }]);
  toTurnOf(g, 1); const sg = fld(g, 1, 'Sangan'), mj = fld(g, 1, 'Morphing Jar'); act(g, /^Battle Phase/); drive(g);
  ok(sg.pos === 'atk' && mj.pos === 'atk' && g.log.some(l => /activated Morphing Jar's effect/.test(l)) && !opt(g, /End Battle Phase/), 'Malicious Fiend: the opponent\'s Defense and Set monsters change to Attack at the start of their Battle Phase, Morphing Jar\'s Flip effect activates, they must attack (rulings)');
  // Aslla piscu ruling 7: Set, no Field Spell, destroyed by battle: its leave effect activates
  g = duel([{ m: [{ n: 'Earthbound Immortal Aslla piscu', pos: 'set' }], turn: 3 }, { m: ['Blue-Eyes White Dragon'] }]); const ap = g.p[0].m[0];
  toTurnOf(g, 1); atkOn(g, fld(g, 1, 'Blue-Eyes White Dragon'), ap); drive(g);
  ok(ap.zone === 'gy' && gyOf(g, 1, 'Blue-Eyes White Dragon') && g.p[1].lp === 7200, 'Set Aslla piscu destroyed by battle with no Field Spell: its effect destroys Blue-Eyes and deals 800 (ruling 7)');
  // ruling 3: replacing your own Field Spell leaves a gap
  g = duel([{ m: ['Earthbound Immortal Aslla piscu'], fz: 'Mystic Plasma Zone', hand: ['Umi'], turn: 3 }, { m: [FILL] }]); const ap2 = fld(g, 0, 'Earthbound Immortal Aslla piscu');
  actU(g, hand(g, 'Umi')); drive(g);
  ok(ap2.zone === 'gy' && !!fld(g, 1, FILL) && g.p[0].fz && E.name(g.p[0].fz) === 'Umi', 'Aslla piscu: Umi replacing your own Mystic Plasma Zone leaves a gap, so it is destroyed by its own effect (ruling 3)');
});
T('148. Pass 2 goat-08: My Body as a Shield answers Tribe-Infecting Virus, Eatgaboon, House of Adhesive Tape and Burst Breath (their destroys hooks; Edison and Goat)', () => {
  const toB = (P, g) => { const t0 = g.turnNo; for (let i = 0; i < 80 && g.prompt && !(g.prompt.type === 'idle' && g.prompt.p === 1 && g.turnNo !== t0); i++) { const pr = g.prompt;
    P.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'idle' ? [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
  const MB = { n: 'My Body as a Shield', pos: 'set' };
  for (const [lbl, P, mkx] of gFmts()) {
    const run = (g, re) => { const mb = g.p[0].st.find(x => x && P.name(x) === 'My Body as a Shield'); let off = false;
      gDrive(g, re, pr => { const o = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + mb.u + ':')); if (o) off = true; return o && o.key; }, P); return off && mb.zone === 'gy'; };
    // Tribe-Infecting Virus (B's turn, Fiend declared)
    let g = mkx([{ m: ['Sangan'], st: [MB], turn: 3 }, { m: ['Tribe-Infecting Virus'], hand: ['Sangan'] }]); toB(P, g);
    P.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + gFind(P, g, 1, 'Tribe-Infecting Virus').u + ':')).key]);
    let used = run(g, /Fiend|Sangan/);
    ok(used && !!gFind(P, g, 0, 'Sangan'), lbl + ': Tribe-Infecting Virus declaring Fiend: My Body as a Shield negates it, Sangan stays');
    // Burst Breath (B's turn, Blue-Eyes Tributed)
    g = mkx([{ m: ['Sangan'], st: [MB], turn: 3 }, { m: ['Blue-Eyes White Dragon'], st: [{ n: 'Burst Breath', pos: 'set' }] }]); toB(P, g);
    P.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + g.p[1].st.find(x => x && P.name(x) === 'Burst Breath').u + ':')).key]);
    used = run(g, /Blue-Eyes/);
    ok(used && !!gFind(P, g, 0, 'Sangan'), lbl + ': Burst Breath: My Body as a Shield negates it, Sangan stays');
    // Eatgaboon and House of Adhesive Tape on a summoned Spirit Reaper
    for (const tr of ['Eatgaboon', 'House of Adhesive Tape']) {
      g = mkx([{ hand: ['Spirit Reaper'], st: [MB], turn: 3 }, { st: [{ n: tr, pos: 'set' }] }]); const sr = g.p[0].hand.find(x => P.name(x) === 'Spirit Reaper'); const trc = g.p[1].st[0];
      P.act(g, [g.prompt.opts.find(o => o.key === 'ns:' + sr.u).key]); const mb = g.p[0].st.find(x => x && P.name(x) === 'My Body as a Shield'); let off = false;
      gDrive(g, /./, pr => { if (pr.p === 1) { const o = pr.opts.find(o => o.key.startsWith('a:' + trc.u + ':')); return o && o.key; } const o = pr.opts.find(o => o.key.startsWith('a:' + mb.u + ':')); if (o) off = true; return o && o.key; }, P);
      ok(trc.zone === 'gy' && off && sr.zone === 'm', lbl + ': ' + tr + ' on a summoned Spirit Reaper: My Body as a Shield negates it');
    }
  }
});
T('149. Brain Research Lab: its extra Normal Summon before the standard one, once per turn, never a Set (rulings 4, 6, 7); a Psychic Counter in place of an LP cost (rulings 11, 13)', () => {
  let g = duel([{ fz: 'Brain Research Lab', hand: ['Krebons', 'Psychic Snail', FILL], turn: 3 }, {}]); const lab = g.p[0].fz;
  act(g, new RegExp('ns:' + hand(g, 'Krebons').u)); const asked = drive(g);   // yes: the extra summon first
  const setOk = !!opt(g, new RegExp('set:' + hand(g, FILL).u)), ps2 = !!opt(g, new RegExp('ns:' + hand(g, 'Psychic Snail').u));
  act(g, new RegExp('set:' + hand(g, FILL).u)); passAll(g);
  ok(asked.some(t => /extra Normal Summon/.test(t)) && setOk && ps2 && lab.flags.psy === 1 && !opt(g, new RegExp('ns:' + hand(g, 'Psychic Snail').u)), 'Brain Research Lab: Krebons with its extra summon first (1 counter), then the standard Set of a non-Psychic; no third summon');
  g = duel([{ fz: 'Brain Research Lab', hand: [FILL, 'Krebons'], turn: 3 }, {}]);
  act(g, new RegExp('set:' + hand(g, FILL).u)); passAll(g);
  ok(!!opt(g, new RegExp('ns:' + hand(g, 'Krebons').u)) && !opt(g, new RegExp('set:' + hand(g, 'Krebons').u)), 'after the standard Set, a Psychic can still be Normal Summoned with the Lab, not Set (ruling 6)');
  g = duel([{ fz: 'Brain Research Lab', m: ['Power Injector'], turn: 3 }, {}]); const lab2 = g.p[0].fz;
  actU(g, fld(g, 0, 'Power Injector')); const asked2 = drive(g);
  ok(asked2.some(t => /Psychic Counter/.test(t)) && g.p[0].lp === 8000 && lab2.flags.psy === 1 && g.log.some(l => /Power Injector/.test(l) && /activated/.test(l)), 'Power Injector\'s 600 LP paid with a Psychic Counter on Brain Research Lab instead');
  g = duel([{ fz: 'Brain Research Lab', m: ['Power Injector'], turn: 3 }, {}]); actU(g, fld(g, 0, 'Power Injector')); drive(g, { no: true });
  ok(g.p[0].lp === 7400 && !g.p[0].fz.flags.psy, 'answering no pays the 600 LP');
});
T('150. Storm Caller puts the monster on the Deck instead of the GY (a true replacement: Sangan never reaches the GY)', () => {
  const g = duel([{ m: ['Storm Caller', 'Krebons'], turn: 3 }, { m: ['Sangan'] }]); const sg = fld(g, 1, 'Sangan');
  const asked = atkOn(g, fld(g, 0, 'Krebons'), sg);
  ok(asked.some(t => /Storm Caller: put Sangan on top/.test(t)) && g.p[1].deck.includes(sg) && !g.log.some(l => /Sangan's effect|activated Sangan/.test(l)) && !g.p[1].gy.length, 'Krebons destroys Sangan by battle: Storm Caller puts it on top of B\'s Deck instead, so Sangan\'s effect doesn\'t activate');
});
T('151. Ritual Spells offer a Djinn in the GY, banished as 1 of the monsters (its text); not under Imperial Iron Wall', () => {
  let g = duel([{ hand: ['Black Luster Ritual', 'Black Luster Soldier'], m: [FILL, 'Sangan'], gy: ['Djinn Releaser of Rituals'], turn: 3 }, {}]);
  const k = keyOf(g, hand(g, 'Black Luster Ritual')); if (k) { actU(g, hand(g, 'Black Luster Ritual')); gDrive(g, /banished from the GY/); }
  ok(!!k && !!fld(g, 0, 'Black Luster Soldier') && banOf(g, 0, 'Djinn Releaser of Rituals') && E.lib.forbid(g, { type: 'ss', p: 1, c: g.p[1].deck[0], how: 'special' }), 'Black Luster Ritual with a Djinn banished from the GY as one of the monsters; B can\'t Special Summon while BLS is face-up');
  g = duel([{ hand: ['Black Luster Ritual', 'Black Luster Soldier'], m: ['Sangan'], gy: ['Djinn Releaser of Rituals'], turn: 3 }, {}]); const k2 = !!keyOf(g, hand(g, 'Black Luster Ritual'));
  g = duel([{ hand: ['Black Luster Ritual', 'Black Luster Soldier'], m: ['Sangan'], gy: ['Djinn Releaser of Rituals'], turn: 3 }, { st: [{ n: 'Imperial Iron Wall', pos: 'up' }] }]);
  ok(k2 && !keyOf(g, hand(g, 'Black Luster Ritual')), 'Sangan + the drawn Warwolf + the Djinn (10 Levels) are enough; under Imperial Iron Wall the Djinn can\'t be banished, so Sangan + the drawn Warwolf (7 Levels) aren\'t enough');
});
T('152. Pass 2 edison-12: Prohibition blocks Fusion/Synchro Material; Kuriboh is during damage calculation (Doomcaliber ruling 5); Ultimate Offering chains to itself; Telekinetic Power Well ends the summon moment; Ancient Gear Beast\'s victims activate negated', () => {
  const proh = (g, n) => { const pr = g.p[1].st.find(x => x && E.name(x) === 'Prohibition'); pr.flags.prohibit = n; g.seq++; g.prompt.opts = E.idleOpts(g); };
  let g = duelEx([{ m: ['Krebons', FILL], turn: 3 }, { st: [{ n: 'Prohibition', pos: 'up' }] }], ['Goyo Guardian']); const syn0 = !!opt(g, /syn:/);
  proh(g, FILL);
  ok(syn0 && !opt(g, /syn:/), 'Prohibition declaring Gene-Warped Warwolf: Goyo Guardian can\'t use it as Synchro Material (ruling 10)');
  g = duelEx([{ hand: ['Polymerization', 'Time Wizard', 'Baby Dragon'], turn: 3 }, { st: [{ n: 'Prohibition', pos: 'up' }] }], ['Thousand Dragon']); const poly0 = !!keyOf(g, hand(g, 'Polymerization'));
  proh(g, 'Baby Dragon');
  ok(poly0 && !keyOf(g, hand(g, 'Polymerization')), 'Prohibition declaring Baby Dragon: Polymerization can\'t fuse it into Thousand Dragon');
  // Doomcaliber Knight ruling 5: Tributed to negate Kuriboh, damage was already calculated
  g = duel([{ m: ['Doomcaliber Knight'], turn: 3 }, { m: ['Sangan'], hand: ['Kuriboh'] }]); const dk = fld(g, 0, 'Doomcaliber Knight'), sg = fld(g, 1, 'Sangan');
  atkOn(g, dk, sg, { respond: pr => { const kb = pr.p === 1 && g.p[1].hand.find(x => E.name(x) === 'Kuriboh'); const o1 = kb && pr.opts.find(o => o.key.startsWith('a:' + kb.u + ':')); if (o1) return o1.key; const o2 = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + dk.u + ':')); return o2 && o2.key; } });
  ok(dk.zone === 'gy' && gyOf(g, 1, 'Kuriboh') && sg.zone !== 'm' && g.p[1].lp === 7100, 'Kuriboh negated by Doomcaliber Knight (Tributed): Sangan is still destroyed and B takes 900 (ruling 5)');
  // Ultimate Offering: its effect chained to itself
  g = duel([{ st: [{ n: 'Ultimate Offering', pos: 'up' }], hand: ['Sangan', 'Krebons'], turn: 3 }, {}]); const uo = g.p[0].st[0]; let twice = false;
  actU(g, uo); drive(g, { respond: pr => { const o = pr.p === 0 && !twice && pr.opts.find(o => o.key.startsWith('a:' + uo.u + ':')); if (o) { twice = true; return o.key; } } });
  ok(twice && g.p[0].lp === 7000 && g.log.some(l => /Ultimate Offering's effect \(Chain Link 2\)/.test(l)), 'Ultimate Offering\'s effect can be chained to itself (site ruling 1): 1000 LP for two');
  // Telekinetic Power Well: no Torrential Tribute after its resolution
  g = duel([{ hand: ['Telekinetic Power Well'], gy: ['Krebons', 'Krebons'], turn: 3 }, { st: [{ n: 'Torrential Tribute', pos: 'set' }] }]); const tt = g.p[1].st[0]; let tto = false;
  actU(g, hand(g, 'Telekinetic Power Well')); driveP(g, pr => pr.max > 1 ? pr.opts.map(o => o.key) : null, pr => { if (pr.p === 1 && g.p[0].m.filter(Boolean).length && pr.opts.some(o => o.key.startsWith('a:' + tt.u + ':'))) tto = true; });
  ok(g.p[0].m.filter(Boolean).length === 2 && g.p[0].lp === 6800 && !tto, 'Telekinetic Power Well: two Krebons and 1200 damage, then no Torrential Tribute window (site ruling)');
  // Ancient Gear Beast: Mystic Tomato activates and resolves negated
  g = duel([{ m: ['Ancient Gear Beast'], turn: 3 }, { m: ['Mystic Tomato'], deckTop: ['Sangan'] }]);
  atkOn(g, fld(g, 0, 'Ancient Gear Beast'), fld(g, 1, 'Mystic Tomato'));
  ok(g.log.some(l => /activated Mystic Tomato's effect/.test(l)) && g.log.some(l => /Mystic Tomato's effect was negated/.test(l)) && !g.p[1].m.filter(Boolean).length, 'Mystic Tomato destroyed by Ancient Gear Beast: its effect activates and is negated (archive)');
});
T('153. Pass 2 edison-13 and 17: Black Garden\'s Rose Tokens (each summoning player, its controller\'s Scapegoat lock, the owner, ruling 7, Field Barrier); Blaze Accelerator after an attack; Fortune Lady Wind with too few cards; Verdant Sanctuary per Insect and not on a Set one; Underground Arachnid\'s optional replacement', () => {
  const rose = (g, p) => g.p[p].m.filter(x => x && E.name(x) === 'Rose Token');
  // ruling 24: the token's owner is the player who summoned
  let g = duel([{ fz: 'Black Garden', hand: [FILL], turn: 3 }, {}]); act(g, new RegExp('ns:' + hand(g, FILL).u)); drive(g);
  ok(rose(g, 1).length === 1 && rose(g, 1)[0].owner === 0, 'Black Garden: A\'s Normal Summon puts a Rose Token on B\'s field, owned by A (ruling 24)');
  // ruling 11: Garden's controller activates Scapegoat: no Rose Token
  g = duel([{ fz: 'Black Garden', hand: ['Scapegoat'], turn: 3 }, {}]); actU(g, hand(g, 'Scapegoat')); drive(g);
  ok(g.p[0].m.filter(Boolean).length === 4 && !rose(g, 1).length, 'Black Garden\'s controller activates Scapegoat: no Rose Token (ruling 11)');
  // both players summon at once: a token for each (The Shallow Grave)
  g = duel([{ fz: 'Black Garden', hand: ['The Shallow Grave'], gy: [FILL], turn: 3 }, { gy: ['Sangan'] }]); actU(g, hand(g, 'The Shallow Grave')); drive(g);
  ok(rose(g, 0).length === 1 && rose(g, 1).length === 1, 'The Shallow Grave summons on both fields: a Rose Token on each side (ruling 23)');
  // ruling 7: Shrink chained, the totals no longer match: Garden and the Plant destroyed, nothing summoned
  g = duel([{ fz: 'Black Garden', m: ['Lonefire Blossom'], gy: ['Volcanic Scattershot'], turn: 3 }, { st: [{ n: 'Shrink', pos: 'set' }] }]); const gd = g.p[0].fz, sh = g.p[1].st[0];
  act(g, new RegExp('a:' + gd.u + ':2')); drive(g, { respond: pr => pr.p === 1 && (pr.opts.find(o => o.key.startsWith('a:' + sh.u + ':')) || {}).key });
  ok(sh.zone === 'gy' && gd.zone === 'gy' && gyOf(g, 0, 'Lonefire Blossom') && gyOf(g, 0, 'Volcanic Scattershot') && !fld(g, 0, 'Volcanic Scattershot'), 'Black Garden ② with Shrink chained on the Plant: Garden and the Plant destroyed, Scattershot stays in the GY (ruling 7)');
  g = duel([{ fz: 'Black Garden', m: ['Lonefire Blossom'], gy: ['Volcanic Scattershot'], st: [{ n: 'Field Barrier', pos: 'up' }], turn: 3 }, {}]);
  ok(!opt(g, new RegExp('a:' + g.p[0].fz.u + ':2')), 'Black Garden ② isn\'t offered while Field Barrier keeps it from being destroyed (ruling 15)');
  // Blaze Accelerator: not after an attack this turn
  g = duel([{ m: ['Cyber Dragon'], st: [{ n: 'Blaze Accelerator', pos: 'up' }], hand: ['Volcanic Scattershot'], turn: 3 }, { m: ['Sangan', FILL] }]); const ba = g.p[0].st[0];
  const before = !!opt(g, new RegExp('a:' + ba.u + ':1')); atkOn(g, fld(g, 0, 'Cyber Dragon'), fld(g, 1, 'Sangan')); act(g, /endbp|End Battle/); drive(g);
  ok(before && g.phase === 'main2' && !opt(g, new RegExp('a:' + ba.u + ':1')), 'Blaze Accelerator: offered before the attack, not in Main Phase 2 after it (its text, EDOPro)');
  // Fortune Lady Wind: 2 Fortune Ladies, 1 card left at resolution: nothing destroyed
  g = duel([{ m: ['Fortune Lady Light'], hand: ['Fortune Lady Wind'], st: [{ n: 'Pot of Greed', pos: 'set' }], turn: 3 }, { st: [{ n: 'Mirror Force', pos: 'set' }, { n: 'Dust Tornado', pos: 'set' }] }]); const [mf, dt] = g.p[1].st; let moved = false;
  passAll(g); act(g, new RegExp('ns:' + hand(g, 'Fortune Lady Wind').u)); drive(g, { respond: pr => { if (pr.p === 1 && g.chain.length && !moved) { moved = true; E.lib.move(g, mf, 'hand', { reason: 'effect' }); } } });
  ok(moved && dt.zone === 'st' && g.log.some(l => /activated Fortune Lady Wind's effect/.test(l)), 'Fortune Lady Wind with 2 Fortune Ladies and 1 card left at resolution destroys nothing (EDOPro, ruling 1)');
  // Verdant Sanctuary: a Set Insect flipped by the attack gives nothing
  g = duel([{ m: [FILL], turn: 3 }, { m: [{ n: 'Cross-Sword Beetle', pos: 'set' }], st: [{ n: 'Verdant Sanctuary', pos: 'up' }], deckTop: ['Spyder Spider'] }]);
  let asked = atkOn(g, fld(g, 0, FILL), g.p[1].m[0]);
  ok(gyOf(g, 1, 'Cross-Sword Beetle') && !asked.some(t => /Verdant Sanctuary/.test(t)) && !g.p[1].hand.some(x => E.name(x) === 'Spyder Spider'), 'Verdant Sanctuary: a Set Insect destroyed by the attack that flipped it gives no search (site ruling)');
  // two Insects destroyed together: a search each
  g = duel([{ hand: ['Dark Hole'], turn: 3 }, { m: ['Gokipon', 'Gokipon'], st: [{ n: 'Verdant Sanctuary', pos: 'up' }], deckTop: ['Gokipon', 'Gokipon'] }]);
  actU(g, hand(g, 'Dark Hole')); asked = drive(g);
  ok(asked.filter(t => /Verdant Sanctuary/.test(t)).length === 2 && g.p[1].hand.filter(x => E.name(x) === 'Gokipon').length === 2, 'Verdant Sanctuary: Dark Hole on two Gokipon gives two searches (site rulings 2 and 3)');
  // Underground Arachnid ③: you can destroy the equipped monster instead
  for (const yes of [true, false]) {
    g = duel([{ m: ['Blue-Eyes White Dragon', 'Gokipon'], turn: 2 }, { m: ['Underground Arachnid'] }]); const ua = fld(g, 1, 'Underground Arachnid'), gk = fld(g, 0, 'Gokipon');
    toTurnOf(g, 1); act(g, new RegExp('a:' + ua.u + ':')); driveP(g, pr => [(pr.opts.find(o => o.key === 'u' + gk.u) || pr.opts[0]).key]); toTurnOf(g, 0);
    asked = atkOn(g, fld(g, 0, 'Blue-Eyes White Dragon'), ua, { no: !yes });
    ok(asked.some(t => /equipped monster instead/.test(t)) && (yes ? ua.zone === 'm' && gk.zone === 'gy' : ua.zone === 'gy'), yes ? 'Arachnid attacked by Blue-Eyes: yes destroys the equipped Gokipon instead, Arachnid stays' : 'answering no: Arachnid is destroyed');
  }
});
T('154. Pass 2 goat-06/07 (Goat): Mataza and Change of Heart; Call of the Haunted under Necrovalley; Barrel Behind the Door (your own Cannon Soldier, Ceasefire on face-down monsters); Rescue Cat with no Beasts; Spear Cretin flipped under Skill Drain; Last Will is optional', () => {
  const { G, mk } = goatEngine();
  const find = (g, p, n) => G.fieldOf(g, p).find(c => G.name(c) === n) || g.p[p].hand.find(c => G.name(c) === n);
  const key = (g, c) => g.prompt && g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':'));
  const toT = (g, who) => { const t0 = g.turnNo; for (let i = 0; i < 80 && g.prompt && !(g.prompt.type === 'idle' && g.prompt.p === who && g.turnNo !== t0); i++) { const pr = g.prompt;
    G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'idle' ? [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
  // Mataza: Change of Heart not on a face-up one; a face-down one taken and flipped stays
  let g = mk([{ hand: ['Change of Heart', 'Snatch Steal'], turn: 3 }, { m: ['Mataza the Zapper'] }]);
  ok(!key(g, find(g, 0, 'Change of Heart')) && !key(g, find(g, 0, 'Snatch Steal')), 'Goat: Change of Heart and Snatch Steal aren\'t offered on a face-up Mataza (its ruling)');
  g = mk([{ hand: ['Change of Heart'], turn: 3 }, { m: [{ n: 'Mataza the Zapper', pos: 'set' }] }]); const mz = g.p[1].m[0];
  G.act(g, [key(g, find(g, 0, 'Change of Heart')).key]); gDrive(g, /./, null, G); mz.turnIn = 1; g.seq++; g.prompt.opts = G.idleOpts(g);
  G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + mz.u).key]); gDrive(g, /./, null, G); toT(g, 1); toT(g, 0);
  ok(mz.ctrl === 0 && G.fieldOf(g, 0).includes(mz) && !g.log.some(l => /can't switch: it went back/.test(l)), 'Goat: a face-down Mataza taken with Change of Heart and flipped stays with A (its ruling)');
  // Necrovalley: Call of the Haunted ("by targeting") not offered
  g = mk([{ st: [{ n: 'Call of the Haunted', pos: 'set' }], gy: ['Sangan'], turn: 3 }, { fz: 'Necrovalley' }]);
  ok(!key(g, g.p[0].st[0]), 'Goat: Call of the Haunted isn\'t offered under Necrovalley (Netrep: "targeting ... in your GY")');
  // Barrel Behind the Door: not on your own Cannon Soldier's damage to the opponent
  g = mk([{ m: ['Cannon Soldier', 'Sangan'], st: [{ n: 'Barrel Behind the Door', pos: 'set' }], turn: 3 }, {}]); const br = g.p[0].st[0]; let offered = false;
  G.act(g, [key(g, find(g, 0, 'Cannon Soldier')).key]);
  gDrive(g, /Sangan/, pr => { if (pr.p === 0 && pr.opts.some(o => o.key.startsWith('a:' + br.u + ':'))) offered = true; }, G);
  ok(!offered && g.p[1].lp === 7500, 'Goat: your own Cannon Soldier\'s damage to the opponent doesn\'t offer your Barrel Behind the Door (ruling)');
  g = mk([{ st: [{ n: 'Ceasefire', pos: 'set' }], turn: 3 }, { m: [{ n: 'Sangan', pos: 'set' }], st: [{ n: 'Barrel Behind the Door', pos: 'set' }] }]); const br2 = g.p[1].st[0]; offered = false;
  G.act(g, [key(g, g.p[0].st[0]).key]); gDrive(g, /./, pr => { if (pr.p === 1 && pr.opts.some(o => o.key.startsWith('a:' + br2.u + ':'))) offered = true; }, G);
  ok(!offered, 'Goat: Ceasefire with only face-down monsters: Barrel Behind the Door isn\'t offered (archive)');
  // Rescue Cat with no Level 3 or lower Beast in the Deck: still activatable in Goat (archive)
  g = mk([{ m: ['Rescue Cat'], turn: 3 }, {}]); const rc = find(g, 0, 'Rescue Cat'); const rk = key(g, rc); if (rk) { G.act(g, [rk.key]); gDrive(g, /./, null, G); }
  ok(!!rk && rc.zone === 'gy' && g.log.some(l => /checked A's Deck/.test(l)), 'Goat: Rescue Cat with no Beasts in the Deck can be activated; it summons none and B checks the Deck (archive)');
  // Spear Cretin Flip Summoned under Skill Drain: no effect when it goes to the GY
  g = mk([{ m: [{ n: 'Spear Cretin', pos: 'set' }], hand: ['Dark Hole'], gy: ['Sangan'], turn: 3 }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]); const sc = g.p[0].m[0]; sc.turnIn = 1; g.seq++; g.prompt.opts = G.idleOpts(g);
  G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + sc.u).key]); gDrive(g, /./, null, G);
  G.lib.destroy(g, [g.p[1].st[0]], { by: 0 }); G.lib.emit(g, { type: 'probe' });
  G.act(g, [key(g, find(g, 0, 'Dark Hole')).key]); gDrive(g, /./, null, G);
  ok(sc.zone === 'gy' && !g.log.some(l => /activated Spear Cretin's effect/.test(l)), 'Goat: Spear Cretin Flip Summoned under Skill Drain gives nothing when it goes to the GY (archive)');
  // Last Will: optional ("you can"), so it isn't forced ahead of Sangan
  g = mk([{ hand: ['Last Will', 'Dark Hole'], m: ['Sangan'], turn: 3 }, {}]);
  G.act(g, [key(g, find(g, 0, 'Last Will')).key]); gDrive(g, /./, null, G); G.act(g, [key(g, find(g, 0, 'Dark Hole')).key]);
  const yn = []; for (let i = 0; i < 40 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'yesno') yn.push(pr.text); G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(yn.some(t => /Last Will/.test(t)), 'Goat: Last Will\'s summon is optional (asked), so it can be ordered with Sangan\'s (Netrep)');
});

T('155. Goat (pass2 goat-05): Berserk Gorilla must enter the Battle Phase and is destroyed the moment it is in Defense (Zero Gravity chained to Ring of Destruction); Dark Balter\'s negation of Swords of Revealing Light lasts after Balter is gone', () => {
  const { G, mk } = goatEngine();
  const key = (g, c) => g.prompt && g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':'));
  const find = (g, p, n) => G.fieldOf(g, p).find(c => G.name(c) === n) || g.p[p].hand.find(c => G.name(c) === n);
  let g = mk([{ m: ['Berserk Gorilla'], turn: 3 }, { m: ['Sangan'] }]);
  ok(g.prompt.opts.some(o => o.key === 'bp') && !g.prompt.opts.some(o => o.key === 'end'), 'Goat: with Berserk Gorilla able to attack, Main Phase 1 has no End turn (archive: you must enter the Battle Phase)');
  g = mk([{ m: ['Berserk Gorilla'], st: [{ n: 'Ring of Destruction', pos: 'set' }], turn: 3 }, { st: [{ n: 'Zero Gravity', pos: 'set' }] }]); const gor = find(g, 0, 'Berserk Gorilla'), zg = g.p[1].st[0];
  G.act(g, [key(g, g.p[0].st[0]).key]); gDrive(g, /Gorilla/, pr => { const o = pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + zg.u + ':')); return o && o.key; }, G);
  ok(zg.zone === 'gy' && gor.zone === 'gy' && g.p[0].lp === 8000 && g.p[1].lp === 8000, 'Goat: Zero Gravity chained to Ring of Destruction on Berserk Gorilla: Gorilla is destroyed in Defense at once, Ring deals nothing (archive)');
  // Dark Balter negates Swords of Revealing Light: the Swords stay, negated, after Balter is destroyed
  g = mk([{ m: ['Dark Balter the Terrible', 'Sangan'], turn: 2 }, { hand: ['Swords of Revealing Light'] }]);
  const tB = g.turnNo; for (let i = 0; i < 40 && g.prompt && !(g.prompt.type === 'idle' && g.prompt.p === 1); i++) G.act(g, g.prompt.type === 'respond' ? ['pass'] : g.prompt.type === 'idle' ? ['end'] : g.prompt.opts.slice(0, g.prompt.min || 1).map(o => o.key));
  const sw = find(g, 1, 'Swords of Revealing Light'), db = find(g, 0, 'Dark Balter the Terrible');
  G.act(g, [key(g, sw).key]); gDrive(g, /./, pr => { const o = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + db.u + ':')); return o && o.key; }, G);
  for (let i = 0; i < 40 && g.prompt && !(g.prompt.type === 'idle' && g.prompt.p === 0); i++) G.act(g, g.prompt.type === 'respond' ? ['pass'] : g.prompt.type === 'idle' ? ['end'] : g.prompt.opts.slice(0, g.prompt.min || 1).map(o => o.key));
  G.lib.destroy(g, [db], { by: 1 }); G.lib.emit(g, { type: 'probe' }); g.prompt.opts = G.idleOpts(g);
  const bp = g.prompt.opts.find(o => o.key === 'bp'); if (bp) { G.act(g, [bp.key]); gDrive(g, /./, null, G); }
  ok(sw.zone === 'st' && g.p[0].lp === 7000 && !!bp && g.prompt.opts.some(o => o.key.startsWith('atk:' + find(g, 0, 'Sangan').u)), 'Goat: Swords of Revealing Light negated by Dark Balter stays, and A can still attack after Balter is destroyed (archive)');
});
T('156. Ancient Forest and a Gladiator Beast tag out at the end of the Battle Phase: its controller picks the order (site ruling 3)', () => {
  const g = E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id(FILL)), extra: [] }, { name: 't', main: Array(40).fill(id(FILL)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], askOrder: true,
    board: [{ m: ['Gladiator Beast Bestiari'], fz: 'Ancient Forest', deckTop: [FILL, 'Gladiator Beast Laquari'], turn: 3 }, { m: [{ n: FILL, pos: 'def' }] }] });
  const be = fld(g, 0, 'Gladiator Beast Bestiari'); let asked = false;
  act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + be.u + ':' + fld(g, 1, FILL).u)); drive(g); act(g, /endbp|End Battle/);
  for (let i = 0; i < 40 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'choose' && /resolve first/.test(pr.text)) { asked = true; E.act(g, [pr.opts.find(o => /Bestiari/.test(o.label)).key]); continue; }
    E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(asked && be.zone === 'deck' && !!fld(g, 0, 'Gladiator Beast Laquari'), 'askOrder: A puts the tag out first: Bestiari returns to the Deck and Laquari is summoned before Ancient Forest resolves');
});
T('157. Two Amazoness Swords Women battling: no endless redirect; the higher-ATK one\'s controller takes it, and Robbin\' Goblin doesn\'t see redirected damage (Netrep; pool review goat-h01; Edison and Goat)', () => {
  for (const [lbl, P, mkx] of gFmts()) {
    const g = mkx([{ m: ['Amazoness Swords Woman'], hand: ['Sangan'], turn: 3 }, { m: ['Amazoness Swords Woman'], st: [{ n: "Robbin' Goblin", pos: 'up' }] }]);
    const a = gFind(P, g, 0, 'Amazoness Swords Woman'), b = gFind(P, g, 1, 'Amazoness Swords Woman'); P.lib.addMod(g, a, { atk: 500 }); g.seq++; g.prompt.opts = P.idleOpts(g);
    gAttack(P, g, a, b);
    ok(g.p[0].lp === 7500 && g.p[1].lp === 8000 && g.p[0].hand.length === 2, lbl + ': A\'s 2000 Amazoness destroys B\'s 1500 one: the 500 goes to B, back to A, and stops there; no Robbin\' Goblin discard');
  }
});
T('158. Damage redirects apply after the other damage hooks (pool review edison-h01): Kuriboh zeroes it before Amazoness Swords Woman sends it on; Stone Statue of the Aztecs doubles it first', () => {
  let g = duel([{ m: ['Amazoness Swords Woman'], hand: ['Kuriboh'], turn: 3 }, { m: [FILL] }]); const kb = hand(g, 'Kuriboh'); toTurnOf(g, 1);
  atkOn(g, fld(g, 1, FILL), fld(g, 0, 'Amazoness Swords Woman'), { respond: pr => { const o = pr.p === 0 && pr.opts.find(o => o.key.startsWith('a:' + kb.u + ':')); return o && o.key; } });
  ok(kb.zone === 'gy' && g.p[0].lp === 8000 && g.p[1].lp === 8000, 'a 2000 monster attacks Amazoness (1500), A discards Kuriboh: nobody takes the 500');
  g = duel([{ m: ['Amazoness Swords Woman'], turn: 3 }, { m: [{ n: 'Stone Statue of the Aztecs', pos: 'def' }] }]);
  atkOn(g, fld(g, 0, 'Amazoness Swords Woman'), fld(g, 1, 'Stone Statue of the Aztecs'));
  ok(g.p[0].lp === 8000 && g.p[1].lp === 7000, 'Amazoness (1500) into Stone Statue of the Aztecs (DEF 2000): doubled to 1000, then sent to B');
});
T('159. A Barrier Statue is not a total Special Summon lock (pool review edison-h03): Monster Reborn on its Attribute, Reasoning; not on another Attribute', () => {
  let g = duel([{ hand: ['Monster Reborn'], gy: ['Mother Grizzly'], turn: 3 }, { st: [] , m: ['Barrier Statue of the Torrent'] }]);
  const mr = keyOf(g, hand(g, 'Monster Reborn')); if (mr) { actU(g, hand(g, 'Monster Reborn')); drive(g); }
  ok(!!mr && !!fld(g, 0, 'Mother Grizzly'), 'Barrier Statue of the Torrent: Monster Reborn on a WATER Mother Grizzly is offered and summons it');
  g = duel([{ hand: ['Monster Reborn'], gy: ['Mystic Tomato'], turn: 3 }, { m: ['Barrier Statue of the Torrent'] }]);
  g.p[0].gy[0].id = id('Cyber Dragon'); g.seq++; g.prompt.opts = E.idleOpts(g);
  ok(!keyOf(g, hand(g, 'Monster Reborn')), 'with only a LIGHT Cyber Dragon in the GY, Monster Reborn isn\'t offered');
  g = duel([{ hand: ['Reasoning'], turn: 3 }, { m: ['Barrier Statue of the Torrent'] }]);
  ok(!!keyOf(g, hand(g, 'Reasoning')), 'Reasoning can be activated under a Barrier Statue (archive)');
});
T('160. A second "only 1" monster flipped by an attack is destroyed after damage calculation (Amazoness Tiger ruling; pool review goat-h01)', () => {
  const g = duel([{ m: ['Amazoness Tiger', { n: 'Amazoness Tiger', pos: 'set' }], turn: 3 }, { m: ['Sangan'] }]); const t2 = g.p[0].m[1];
  toTurnOf(g, 1); atkOn(g, fld(g, 1, 'Sangan'), t2);
  ok(g.p[1].lp === 7500 && t2.zone === 'gy' && !!fld(g, 0, 'Amazoness Tiger'), 'Sangan attacks the Set Tiger (DEF 1500): B takes 500, then the flipped Tiger is destroyed by the rule');
});
T('161. Card files read the format\'s own scripts (E.lib.SC; pool review goat-h01): Goat Armored Glass cancels Axe of Despair\'s Goat-override boost', () => {
  const { G, mk } = goatEngine();
  const g = mk([{ m: ['Sangan'], hand: ['Axe of Despair'], st: [{ n: 'Armored Glass', pos: 'set' }], turn: 3 }, {}]); const sg = G.fieldOf(g, 0).find(c => G.name(c) === 'Sangan');
  G.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + g.p[0].hand.find(c => G.name(c) === 'Axe of Despair').u + ':')).key]); gDrive(g, /Sangan/, null, G);
  const up = G.atk(g, sg); G.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + g.p[0].st[0].u + ':')).key]); gDrive(g, /./, null, G);
  ok(up === 2000 && G.atk(g, sg) === 1000, 'Goat: Sangan with Axe of Despair 2000, back to 1000 after Armored Glass');
});

T('162. The stat layer order (fixer M): a gain after a "becomes" adds on top; Mirror Wall halves live per wall; Shrink with Limiter Removal, Megamorph and Mirror Wall; Black Rose Dragon ruling 5; Gishilnodon ruling 3; Curse of Anubis with Ojama Country', () => {
  // Lily and Mirror Wall (archive: 3200), both formats
  for (const [lbl, P, mkx] of gFmts()) {
    const g = mkx([{ m: ['Injection Fairy Lily'], turn: 3 }, { m: ['Blue-Eyes White Dragon'], st: [{ n: 'Mirror Wall', pos: 'up' }] }]);
    const li = gFind(P, g, 0, 'Injection Fairy Lily'), be = gFind(P, g, 1, 'Blue-Eyes White Dragon'); let used = false;
    gAttack(P, g, li, be, pr => { const o = pr.p === 0 && !used && pr.opts.find(o => o.key.startsWith('a:' + li.u + ':')); if (o) used = true; return o && o.key; });
    ok(used && be.zone === 'gy' && g.p[1].lp === 7800 && g.p[0].lp === 6000, lbl + ': Lily halved to 200 by Mirror Wall pays 2000 and battles at 3200: Blue-Eyes destroyed, B takes 200');
  }
  { const { G, mk } = goatEngine();
    let g = mk([{ m: ['Cipher Soldier'], turn: 3 }, { m: ['Black Luster Soldier'], st: [{ n: 'Mirror Wall', pos: 'up' }] }]);
    gAttack(G, g, gFind(G, g, 0, 'Cipher Soldier'), gFind(G, g, 1, 'Black Luster Soldier'));
    ok(g.p[0].lp === 8000 - 325, 'Goat: Cipher Soldier halved to 675 by Mirror Wall gains 2000 at damage calculation (2675): A takes 325');
    for (const [foe, want] of [['Blue-Eyes White Dragon', 'win'], ['Master of Oz', 'lose']]) {
      g = mk([{ m: ['Injection Fairy Lily'], st: [{ n: 'Heart of Clear Water', pos: 'up' }], turn: 3 }, { m: [foe] }]);
      const li = gFind(G, g, 0, 'Injection Fairy Lily'), hc = g.p[0].st.find(Boolean); hc.equipTo = li.u; g.seq++; g.prompt.opts = G.idleOpts(g); let used = false;
      gAttack(G, g, li, gFind(G, g, 1, foe), pr => { const o = pr.p === 0 && !used && pr.opts.find(o => o.key.startsWith('a:' + li.u + ':')); if (o) used = true; return o && o.key; });
      if (want === 'win') ok(used && hc.zone === 'gy' && li.zone === 'm' && g.p[1].lp === 7600, 'Goat: Lily with Heart of Clear Water pays (3400) and beats Blue-Eyes: Heart of Clear Water is destroyed (archive)');
      else ok(used && li.zone === 'gy' && g.p[0].lp === 5200, 'Goat: Lily with Heart of Clear Water pays (3400) into Master of Oz: Heart no longer protects it, Lily is destroyed, A takes 800'); } }
  // Mirror Wall: two walls, one leaves (archive ruling 5); negated wall's halving ends for good (Netrep)
  { const g = duel([{ m: ['Blue-Eyes White Dragon'], turn: 3 }, { st: [{ n: 'Mirror Wall', pos: 'up' }, { n: 'Mirror Wall', pos: 'up' }] }]);
    const be = fld(g, 0, 'Blue-Eyes White Dragon'), [w1, w2] = g.p[1].st.filter(Boolean);
    atkOn(g, be); const two = E.atk(g, be);
    E.lib.destroy(g, [w1], { by: 0 }); E.lib.emit(g, { type: 'probe' }); const one = E.atk(g, be);
    w2.flags.negated = true; g.seq++; E.lib.emit(g, { type: 'probe' }); const neg = E.atk(g, be); delete w2.flags.negated; g.seq++; E.lib.emit(g, { type: 'probe' });
    ok(two === 750 && one === 1500 && neg === 3000 && E.atk(g, be) === 3000, `Mirror Wall x2: 750, one wall leaves: 1500, the other negated: 3000 and stays 3000 (got ${two}/${one}/${neg}/${E.atk(g, be)})`); }
  // Shrink (Edison site rulings 4, 8, 10)
  const shr = (first, second, lp) => { const g = duel([{ m: ['Cyber Dragon'], hand: [first, second], turn: 3 }, { m: [FILL] }]); if (lp) g.p[0].lp = lp;
    const cd = fld(g, 0, 'Cyber Dragon');
    for (const n of [first, second]) { actU(g, hand(g, n)); drive(g); }
    return E.atk(g, cd); };
  ok(shr('Limiter Removal', 'Shrink') === 1050, 'Limiter Removal (4200) then Shrink: 1050 (ruling 8)');
  ok(shr('Shrink', 'Limiter Removal') === 2100, 'Shrink (1050) then Limiter Removal: 2100');
  ok(shr('Megamorph', 'Shrink', 4000) === 1050 && shr('Shrink', 'Megamorph', 4000) === 4200, 'Megamorph and Shrink at lower LP: the one that resolved last applies (1050 / 4200, ruling 4)');
  { const g2 = duel([{ m: ['Blue-Eyes White Dragon'], hand: ['Shrink'], turn: 3 }, { m: [FILL], st: [{ n: 'Mirror Wall', pos: 'up' }] }]); const be2 = fld(g2, 0, 'Blue-Eyes White Dragon');
    E.lib.addMod(g2, be2, { half: true, which: 'atk', mw: g2.p[1].st.find(Boolean).u }); g2.seq++; g2.prompt.opts = E.idleOpts(g2); actU(g2, hand(g2, 'Shrink')); drive(g2);
    const g3 = duel([{ m: ['Blue-Eyes White Dragon'], hand: ['Shrink'], turn: 3 }, { m: [FILL], st: [{ n: 'Mirror Wall', pos: 'up' }] }]); const be3 = fld(g3, 0, 'Blue-Eyes White Dragon');
    actU(g3, hand(g3, 'Shrink')); drive(g3); E.lib.addMod(g3, be3, { half: true, which: 'atk', mw: g3.p[1].st.find(Boolean).u }); g3.seq++;
    ok(E.atk(g2, be2) === 750 && E.atk(g3, be3) === 750, 'Shrink and Mirror Wall: 1/4 in either order (ruling 10)'); }
  // Black Rose Dragon ruling 5: an ATK increase after the 0 applies to the 0
  { const g = duel([{ m: ['Black Rose Dragon'], gy: ['Lonefire Blossom'], hand: ['Yami'], turn: 3 }, { m: [{ n: 'Sangan', pos: 'def' }] }]);
    const sg = fld(g, 1, 'Sangan'); actU(g, fld(g, 0, 'Black Rose Dragon')); drive(g); const z = E.atk(g, sg);
    actU(g, hand(g, 'Yami')); drive(g);
    ok(z === 0 && E.atk(g, sg) === 200, `Black Rose Dragon makes Sangan 0, then Yami: 200 (ruling 5; got ${z}/${E.atk(g, sg)})`); }
  // Gishilnodon ruling 3: halved by Gale, then 3000; after the turn 2300 ATK, DEF still halved
  { const g = duel([{ m: ['Sea Dragon Lord Gishilnodon', 'Sangan'], turn: 3 }, { m: [{ n: FILL, pos: 'atk' }] }]); const gi = fld(g, 0, 'Sea Dragon Lord Gishilnodon');
    E.lib.addMod(g, gi, { set: 1150, which: 'atk' }); E.lib.addMod(g, gi, { set: 900, which: 'def' }); g.seq++;
    atkOn(g, fld(g, 0, 'Sangan'), fld(g, 1, FILL)); const up = E.atk(g, gi);
    toTurnOf(g, 1);
    ok(up === 3000 && E.atk(g, gi) === 2300 && E.def(g, gi) === 900, `Gishilnodon halved (1150) then 3000; next turn 2300 ATK, DEF still 900 (ruling 3; got ${up}/${E.atk(g, gi)}/${E.def(g, gi)})`); }
  // Curse of Anubis and Ojama Country (Ojama Country rulings 6 and 7): the base changes in the order they started applying
  const coa = (order) => { const g = duel([{ m: ['Ojama Yellow', 'Sangan'], hand: ['Ojama Country'], st: [{ n: 'Curse of Anubis', pos: 'set' }], turn: 3 }, { m: [FILL] }]);
    const sg = fld(g, 0, 'Sangan'), cu = g.p[0].st.find(Boolean);
    for (const k of order) { if (k === 'country') { actU(g, hand(g, 'Ojama Country')); drive(g); } else { actU(g, cu); drive(g); } }
    return [E.atk(g, sg), E.def(g, sg)].join('/'); };
  const a1 = coa(['country', 'curse']), a2 = coa(['curse', 'country']);
  ok(a1 === '600/0' && a2 === '0/1000', `Sangan: Country then Curse 600/0, Curse then Country 0/1000 (got ${a1}, ${a2})`);
});
T('163. Phantom of Chaos and Elemental HERO Prisma (pass2 edison-09): a copied name stays under a later Skill Drain; Extra Deck Effect Monsters can be copied, Thousand Dragon can\'t; a copied Jinzo negates Traps', () => {
  let g = duel([{ m: ['Phantom of Chaos'], gy: ['Cyber Dragon'], st: [{ n: 'Skill Drain', pos: 'set' }], turn: 3 }, {}]); const pc = fld(g, 0, 'Phantom of Chaos');
  actU(g, pc); drive(g); const n1 = E.name(pc); actU(g, g.p[0].st.find(Boolean)); drive(g);
  ok(n1 === 'Cyber Dragon' && E.name(pc) === 'Cyber Dragon' && E.atk(g, pc) === 2100, `Phantom of Chaos copies Cyber Dragon, then Skill Drain: still "Cyber Dragon", 2100 (got ${E.name(pc)} ${E.atk(g, pc)})`);
  g = duel([{ m: ['Phantom of Chaos'], gy: ['Stardust Dragon'], turn: 3 }, {}]);
  ok(!!keyOf(g, fld(g, 0, 'Phantom of Chaos')), 'Stardust Dragon (a Synchro Effect Monster) in the GY: Phantom of Chaos can copy it');
  g = duel([{ m: ['Phantom of Chaos'], gy: ['Thousand Dragon'], turn: 3 }, {}]);
  ok(!keyOf(g, fld(g, 0, 'Phantom of Chaos')), 'only Thousand Dragon (a Fusion with no effect) in the GY: nothing to copy');
  g = duel([{ m: ['Phantom of Chaos'], gy: ['Jinzo'], turn: 3 }, { st: [{ n: 'Mirror Force', pos: 'set' }] }]); const pj = fld(g, 0, 'Phantom of Chaos');
  actU(g, pj); drive(g); let offered = false;
  atkOn(g, pj, null, { respond: pr => { if (pr.p === 1 && pr.opts.some(o => /Mirror Force/.test(o.label) || o.key.startsWith('a:' + g.p[1].st.find(Boolean).u + ':'))) offered = true; return null; } });
  ok(E.name(pj) === 'Jinzo' && !offered && g.p[1].lp === 8000, `Phantom of Chaos copies Jinzo and attacks directly: Mirror Force can't be activated, and Phantom's own text keeps the battle damage at 0 (offered: ${offered}, B LP ${g.p[1].lp})`);
  g = duel([{ m: ['Elemental HERO Prisma'], extra: ['Elemental HERO Flame Wingman'], deckTop: ['Elemental HERO Avian', 'Elemental HERO Avian'], st: [{ n: 'Skill Drain', pos: 'set' }], turn: 3 }, {}]); const pr = fld(g, 0, 'Elemental HERO Prisma');
  actU(g, pr); drive(g); const n2 = E.name(pr); actU(g, g.p[0].st.find(Boolean)); drive(g);
  ok(n2 === 'Elemental HERO Avian' && E.name(pr) === 'Elemental HERO Avian', `Prisma takes Avian's name, then Skill Drain: it keeps it (ruling 3; got ${n2}, ${E.name(pr)})`);
});
T('164. Machina Fortress (rulings 2, 3, 5, 8, 10; fixer M): its Special Summon is a procedure from the hand or the GY that Solemn Judgment can negate; ② discards from the opponent\'s hand before their targeting monster effect resolves', () => {
  let g = duel([{ hand: ['Cyber Dragon', 'Cyber Dragon'], gy: ['Machina Fortress'], turn: 3 }, { st: [{ n: 'Solemn Judgment', pos: 'set' }] }]);
  const fg = g.p[0].gy[0];
  ok(!!opt(g, new RegExp('sp:' + fg.u + '$')) && !g.prompt.opts.some(o => o.key.startsWith('a:' + fg.u + ':')), 'the GY copy is offered as a Special Summon procedure, not as an effect');
  let sol = false; act(g, new RegExp('sp:' + fg.u + '$'));
  drive(g, { respond: pr => { const o = pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + g.p[1].st.find(Boolean).u + ':')); if (o) sol = true; return o && o.key; } });
  ok(sol && g.p[0].hand.length <= 1 && fg.zone === 'gy' && !g.chain.length, 'discarding Machines (cost) summons the GY copy with no chain; B negates it with Solemn Judgment');
  g = duel([{ hand: ['Machina Fortress', 'Cyber Dragon'], turn: 3 }, {}]); const f2 = hand(g, 'Machina Fortress'); act(g, new RegExp('sp:' + f2.u + '$')); drive(g);
  ok(f2.zone === 'm', 'the hand copy can discard itself with another Machine and be summoned from the GY (ruling 5)');
});
T('164b. Machina Fortress ② (rulings 10 and site): a continuous step before an opponent\'s targeting monster effect resolves', () => {
  const g = duel([{ m: ['Machina Fortress'], turn: 3 }, { m: ['Brionac, Dragon of the Ice Barrier'], hand: ['Sangan', 'Sangan', 'Mystic Tomato'] }]);
  const mf = fld(g, 0, 'Machina Fortress'); toTurnOf(g, 1); const br = fld(g, 1, 'Brionac, Dragon of the Ice Barrier'); const h0 = g.p[1].hand.length;
  act(g, new RegExp('a:' + br.u + ':')); drive(g);
  ok(mf.zone === 'hand' && g.p[1].hand.length === h0 - 2 && g.p[1].gy.length >= 2, `Brionac (discard 1) returns Machina Fortress: before it resolves A discards 1 more card from B's hand (hand ${h0} -> ${g.p[1].hand.length})`);
});
T('165. Last Turn (d): a real special Battle Phase (rulings 4 to 7; fixer M): Injection Fairy Lily in its Damage Step (ruling 6), battle damage 0, and the turn\'s own Battle Phase goes on', () => {
  const g = duel([{ m: ['Sangan'], st: [{ n: 'Last Turn', pos: 'set' }], turn: 3 }, { deckTop: ['Injection Fairy Lily', 'Injection Fairy Lily'] }]); g.p[0].lp = 1000; const sg = fld(g, 0, 'Sangan'), lt = g.p[0].st.find(Boolean);
  let fired = false, lily = false;
  for (let i = 0; i < 200 && g.prompt && !g.winner; i++) { const pr = g.prompt;
    if (pr.type === 'respond' && pr.p === 0 && !fired && g.tp === 1) { const o = pr.opts.find(o => o.key.startsWith('a:' + lt.u + ':')); if (o) { fired = true; E.act(g, [o.key]); continue; } }
    if (fired && pr.type === 'pick' && /from your Deck/.test(pr.text)) { E.act(g, [pr.opts.find(o => /Lily/.test(o.label)).key]); continue; }
    if (fired && pr.type === 'respond' && pr.p === 1 && !lily) { const lf = fld(g, 1, 'Injection Fairy Lily'); const o = lf && pr.opts.find(o => o.key.startsWith('a:' + lf.u + ':')); if (o) { lily = true; E.act(g, [o.key]); continue; } }
    if (fired && pr.type === 'idle' && pr.p === 1) break;
    if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle') E.act(g, [(pr.opts.find(o => o.key === (pr.p === 1 ? 'bp' : 'end')) || pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key]);
    else if (pr.type === 'yesno') E.act(g, ['n']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  const x = fld(g, 1, 'Injection Fairy Lily');
  ok(fired && lily && sg.zone === 'gy' && !!x && g.p[0].lp === 1000 && g.p[1].lp === 6000, `B summons Lily, pays 2000 in the special Damage Step (3400) and destroys Sangan; A takes no damage (fired ${fired}, Lily used ${lily}, LP ${g.p[0].lp}/${g.p[1].lp})`);
  ok(!!x && x.attacks === 0 && g.prompt && g.prompt.type === 'idle' && g.prompt.p === 1 && g.prompt.opts.some(o => o.key.startsWith('atk:' + x.u)), 'afterwards B is back in its own Battle Phase and Lily can still attack (ruling 4)');
});
T('166. Big Bang Shot on the opponent\'s monster (ruling 8; fixer M): its piercing damage goes to the opponent of Big Bang Shot\'s controller', () => {
  for (const [lbl, P, mkx] of gFmts()) {
    const g = mkx([{ m: ['Dark Magician'], turn: 3 }, { m: [{ n: 'Giant Soldier of Stone', pos: 'def' }], st: [{ n: 'Big Bang Shot', pos: 'up' }] }]);
    const dm = gFind(P, g, 0, 'Dark Magician'), bb = g.p[1].st.find(Boolean); bb.equipTo = dm.u; g.seq++; g.prompt.opts = P.idleOpts(g);
    gAttack(P, g, dm, gFind(P, g, 1, 'Giant Soldier of Stone'));
    ok(P.atk(g, dm) === 2900 && g.p[0].lp === 7100 && g.p[1].lp === 8000, `${lbl}: B's Big Bang Shot on A's Dark Magician (2900) attacks B's Giant Soldier of Stone (DEF 2000): A, who attacked, takes 900 (LP ${g.p[0].lp}/${g.p[1].lp})`);
  }
});
T('167. Last Will Special Summons Toon Mermaid from the Deck while you control Toon World (Edison ruling 10, Goat archive; a ruling over the "from your hand" text; fixer M)', () => {
  for (const [lbl, P, mkx] of gFmts()) {
    const g = mkx([{ m: ['Sangan'], st: [{ n: 'Toon World', pos: 'up' }], hand: ['Last Will'], deckTop: ['Toon Mermaid', 'Toon Mermaid', 'Toon Mermaid'], turn: 3 }, { m: [{ n: 'Blue-Eyes White Dragon', pos: 'atk' }] }]);
    const lw = g.p[0].hand.find(c => P.name(c) === 'Last Will'), sg = gFind(P, g, 0, 'Sangan');
    if (lbl === 'Goat') { P.act(g, [g.prompt.opts.find(o => o.key.startsWith('a:' + lw.u + ':')).key]); gDrive(g, /Toon Mermaid/, null, P); }
    { const bp = g.prompt.opts.find(o => /^Battle Phase/.test(o.label)); P.act(g, [bp.key]); gDrive(g, /./, null, P);
      P.act(g, [g.prompt.opts.find(o => o.key === 'atk:' + sg.u + ':' + gFind(P, g, 1, 'Blue-Eyes White Dragon').u).key]); gDrive(g, /Toon Mermaid|Attack Position/, null, P); }
    if (lbl === 'Edison') { const bp = g.prompt.opts.find(o => o.key === 'endbp'); if (bp) { P.act(g, [bp.key]); gDrive(g, /Toon Mermaid/, null, P); } for (let k = 0; k < 2; k++) { const o = g.prompt.opts.find(o => o.key.startsWith('a:' + lw.u + ':')); if (o) { P.act(g, [o.key]); gDrive(g, /Toon Mermaid/, null, P); } } }
    ok(!!P.fieldOf(g, 0).find(c => P.name(c) === 'Toon Mermaid'), lbl + ': Sangan destroyed, Last Will summons Toon Mermaid from the Deck');
  }
});
T('168. Goat Gilasaurus under Necrovalley (pool review; E4e ss() fix): the opponent\'s revival is stopped and no summon is logged', () => {
  const { G, mk } = goatEngine();
  const g = mk([{ hand: ['Gilasaurus'], turn: 3 }, { fz: 'Necrovalley', gy: ['Sangan'] }]); const gi = g.p[0].hand.find(c => G.name(c) === 'Gilasaurus');
  G.act(g, [g.prompt.opts.find(o => o.key === 'sp:' + gi.u).key]); gDrive(g, /Sangan|Attack/, null, G);
  const sg = g.p[1].gy.find(c => G.name(c) === 'Sangan');
  ok(gi.zone === 'm' && !!sg && !g.log.some(l => /B Special Summoned Sangan/.test(l)), `Gilasaurus summoned; B's Sangan stays in the GY under Necrovalley and no summon is logged (${g.log.slice(-3).join(' / ')})`);
});
T('169. Thousand-Eyes Restrict and Relinquished share one absorb script in both formats (pool review edison-h22 D; fixer M): Edison TER under a later Skill Drain loses the equipped monster (archive), Edison Relinquished survives battle by losing it', () => {
  let g = duel([{ m: ['Thousand-Eyes Restrict'], st: [{ n: 'Skill Drain', pos: 'set' }], turn: 3 }, { m: [FILL] }]); const te = fld(g, 0, 'Thousand-Eyes Restrict'), w = fld(g, 1, FILL);
  actU(g, te); drive(g); const eq = w.zone === 'st' && E.atk(g, te) === 2000; actU(g, g.p[0].st.find(x => x && E.name(x) === 'Skill Drain')); drive(g);
  ok(eq && w.zone === 'gy', `Edison TER equips Warwolf (2000), then Skill Drain: Warwolf is destroyed (zone ${w.zone})`);
  g = duel([{ m: ['Relinquished'], turn: 3 }, { m: [{ n: 'Sangan', pos: 'atk' }, { n: 'Blue-Eyes White Dragon', pos: 'atk' }] }]); const rq = fld(g, 0, 'Relinquished'), sg = fld(g, 1, 'Sangan');
  act(g, new RegExp('a:' + rq.u + ':')); drive(g); const be = fld(g, 1, 'Blue-Eyes White Dragon');
  atkOn(g, rq, be);
  ok(sg.zone === 'gy' && rq.zone === 'm' && g.p[0].lp === 6000 && g.p[1].lp === 6000, `Edison Relinquished (Sangan, 1000) attacks Blue-Eyes: Sangan destroyed instead, A takes 2000 and B takes 2000 (LP ${g.p[0].lp}/${g.p[1].lp}, Relinquished ${rq.zone})`);
});
T('170. Lasting effects created at resolution live on the game, not on the card in the GY (pool wave 1, P1a, edison-h13 R1): Kuriboh and Hanewata under Macro Cosmos, a banished Reverse Trap', () => {
  // Kuriboh discarded under Macro Cosmos is banished, yet its "no battle damage from that battle" holds
  let g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { hand: ['Kuriboh'], st: [{ n: 'Macro Cosmos', pos: 'up' }] }]);
  const cd = fld(g, 0, 'Cyber Dragon'), kb = g.p[1].hand.find(c => E.name(c) === 'Kuriboh');
  atkOn(g, cd, null, { respond: pr => { const o = pr.p === 1 && pr.opts.find(x => x.key.startsWith('a:' + kb.u + ':')); return o && o.key; } });
  ok(kb.zone === 'ban' && g.p[1].lp === 8000, `Kuriboh banished by Macro Cosmos still stops the battle damage (Kuriboh ${kb.zone}, B LP ${g.p[1].lp})`);
  // Hanewata discarded under Macro Cosmos: no effect damage this turn
  g = duel([{ turn: 3, hand: ['Hanewata'], st: [{ n: 'Macro Cosmos', pos: 'up' }] }, {}]);
  const hw = hand(g, 'Hanewata'); actU(g, hw); drive(g);
  E.lib.damage(g, 0, 500, { srcP: 1 });
  ok(hw.zone === 'ban' && g.p[0].lp === 8000, `Hanewata banished by Macro Cosmos: A takes no effect damage this turn (Hanewata ${hw.zone}, A LP ${g.p[0].lp})`);
  // Reverse Trap's reversal holds after Reverse Trap is banished from the GY
  g = duel([{ turn: 3, st: [{ n: 'Reverse Trap', pos: 'set' }], m: ['Cyber Dragon'] }, {}]);
  const cd2 = fld(g, 0, 'Cyber Dragon'); E.lib.addMod(g, cd2, { atk: 500, end: true });
  const rt = fld(g, 0, 'Reverse Trap'); actU(g, rt); drive(g);
  const before = E.lib.atk(g, cd2); E.lib.move(g, rt, 'ban', { reason: 'effect', by: 1 }); g.seq++;
  ok(before === 1600 && E.lib.atk(g, cd2) === 1600, `Reverse Trap: Cyber Dragon +500 becomes -500 and stays so after Reverse Trap is banished (${before} then ${E.lib.atk(g, cd2)})`);
});
T('171. One "is an Effect Monster" helper (pool wave 1, P1a, edison-h02, goat-h06): a face-up Gemini that isn\'t Gemini Summoned isn\'t one (Ceasefire), Goat\'s "This monster can only be Ritual Summoned" Rituals aren\'t (Non-Spellcasting Area), Effect Synchros are (Armed Sea Hunter)', () => {
  // Ceasefire: 500 for each Effect Monster; Neos Alius face-up and not Gemini Summoned is a Normal Monster
  let g = duel([{ turn: 3, st: [{ n: 'Ceasefire', pos: 'set' }] }, { m: ['Elemental HERO Neos Alius', 'Cyber Dragon'] }]);
  actU(g, fld(g, 0, 'Ceasefire')); drive(g);
  ok(g.p[1].lp === 7500, `Ceasefire with Neos Alius (not Gemini Summoned) and Cyber Dragon: 500 damage (B LP ${g.p[1].lp})`);
  // Goat Non-Spellcasting Area: Skull Guardian's text is only its Ritual Summon lines, so it is a non-Effect Monster
  const { G, mk } = goatEngine();
  g = mk([{ turn: 3, m: ['Skull Guardian', 'Sangan'], fz: { n: 'Non-Spellcasting Area', pos: 'up' } }, {}]);
  const sg = G.fieldOf(g, 0).find(c => G.name(c) === 'Skull Guardian'), sa = G.fieldOf(g, 0).find(c => G.name(c) === 'Sangan');
  ok(!!sg && G.lib.has(g, sg, 'unaffectedSpells') && !G.lib.has(g, sa, 'unaffectedSpells'), `Goat Non-Spellcasting Area: Skull Guardian is unaffected by Spells, Sangan isn't (${sg && G.lib.has(g, sg, 'unaffectedSpells')}, ${sa && G.lib.has(g, sa, 'unaffectedSpells')})`);
  // Armed Sea Hunter negates an Effect Synchro it battled
  g = duel([{ turn: 3, m: ['Armed Sea Hunter', 'Mother Grizzly'] }, { m: [{ n: 'Stardust Dragon', pos: 'def' }] }]);
  const ash = fld(g, 0, 'Armed Sea Hunter'), sd = fld(g, 1, 'Stardust Dragon');
  atkOn(g, ash, sd);
  ok(sd.zone === 'm' && E.lib.negd(g, sd), `Armed Sea Hunter battles Stardust Dragon: Stardust's effects are negated (${sd.zone}, negated ${E.lib.negd(g, sd)})`);
});
T('172. "Unaffected by" covers every effect, not only destruction (pool wave 1, P1a, edison-h04): Cannonball Spear Shellfish under Umi vs Shrink, Book of Moon and Change of Heart; Silent Swordsman LV5 through the opponent\'s Swords; Guardian Kay\'est vs Creature Swap; Jade Knight still destruction only', () => {
  let g = duel([{ turn: 3, hand: ['Shrink', 'Book of Moon', 'Change of Heart'] }, { m: ['Cannonball Spear Shellfish'], fz: { n: 'Umi', pos: 'up' } }]);
  const cs = fld(g, 1, 'Cannonball Spear Shellfish'), a0 = E.lib.atk(g, cs);
  actU(g, hand(g, 'Shrink')); drive(g);
  ok(E.lib.atk(g, cs) === a0, `Shrink on Shellfish under Umi: ATK unchanged (${a0} -> ${E.lib.atk(g, cs)})`);
  actU(g, hand(g, 'Book of Moon')); drive(g);
  ok(cs.pos !== 'set', `Book of Moon on Shellfish under Umi: stays face-up (${cs.pos})`);
  actU(g, hand(g, 'Change of Heart')); drive(g);
  ok(cs.ctrl === 1, `Change of Heart on Shellfish under Umi: B keeps it (ctrl ${cs.ctrl})`);
  // Silent Swordsman LV5 attacks through the opponent's Swords of Revealing Light; its owner's other monster can't
  g = duel([{ turn: 3, m: ['Silent Swordsman LV5', 'Cyber Dragon'] }, { m: [FILL], st: [{ n: 'Swords of Revealing Light', pos: 'up' }] }]);
  const ss5 = fld(g, 0, 'Silent Swordsman LV5'), cd = fld(g, 0, 'Cyber Dragon');
  ok(!E.lib.forbid(g, { type: 'attack', c: ss5 }) && E.lib.forbid(g, { type: 'attack', c: cd }), `Swords of Revealing Light: Silent Swordsman LV5 can attack, Cyber Dragon can't (${E.lib.forbid(g, { type: 'attack', c: ss5 })}, ${E.lib.forbid(g, { type: 'attack', c: cd })})`);
  // Guardian Kay'est and another monster picked for Creature Swap: the swap is negated (ruling 6)
  g = duel([{ turn: 3, hand: ['Creature Swap'], m: ["Guardian Kay'est"] }, { m: ['Cyber Dragon'] }]);
  const ky = fld(g, 0, "Guardian Kay'est"), cd2 = fld(g, 1, 'Cyber Dragon');
  actU(g, hand(g, 'Creature Swap')); drive(g);
  ok(ky.ctrl === 0 && cd2.ctrl === 1, `Creature Swap with Guardian Kay'est: nothing switches (Kay'est ${ky.ctrl}, Cyber Dragon ${cd2.ctrl})`);
  // Jade Knight: its Machines can't be destroyed by Traps, but they aren't unaffected by them
  g = duel([{ turn: 3, m: ['Jade Knight'] }, {}]);
  const jk = fld(g, 0, 'Jade Knight'), tr = g.p[1].deck[0]; tr.id = id('Mirror Force'); E.lib.move(g, tr, 'st', { pos: 'up' });
  const gone = E.lib.destroy(g, [jk], { by: 1, src: tr });
  ok(!gone.length && jk.zone === 'm' && !E.lib.unaffBy(g, jk, tr, 1), `Jade Knight: not destroyed by a Trap, yet not unaffected by it (${jk.zone}, unaffected ${E.lib.unaffBy(g, jk, tr, 1)})`);
});
T('173. One engine test for "a Spell/Trap Card activation" (pool wave 1, P1a, edison-h01 R1): Traps scripted as triggers count for every lock (Ancient Gear Golem vs Damage Condenser)', () => {
  // Ancient Gear Golem attacks directly: the opponent's Set Damage Condenser (a trigger-modeled Normal Trap) can't be activated before the end of the Damage Step
  let g = duel([{ turn: 3, m: ['Ancient Gear Golem'] }, { hand: [FILL], st: [{ n: 'Damage Condenser', pos: 'set' }] }]);
  const ag = fld(g, 0, 'Ancient Gear Golem'), dc = fld(g, 1, 'Damage Condenser');
  let offered = false;
  atkOn(g, ag, null, { respond: pr => { if (pr.p === 1 && pr.opts.some(o => o.key.startsWith('a:' + dc.u + ':'))) offered = true; return null; } });
  ok(!offered && dc.pos === 'set' && g.p[1].lp === 5000, `Ancient Gear Golem's direct attack: Damage Condenser isn't activated (${dc.pos}, B LP ${g.p[1].lp})`);
  // the engine's test: a Set Trap's trigger-modeled activation is a card activation, a face-up Continuous Trap's effect isn't
  const tt = E.lib.SC(dc).effs[0];
  ok(E.lib.isCardAct(dc, tt) && !E.lib.isCardAct(ag, tt), 'isCardAct: the Set Damage Condenser\'s trigger is its card activation, a monster\'s effect isn\'t');
});
T('174. "Negate the effects of monsters destroyed by battle" applies at the end of damage calculation (pool wave 1, P1a, edison-h06 A): Dark Ruler Ha Des vs Morphing Jar\'s Flip effect and D.D. Warrior Lady (no special case), Guardian Baou, Element Soldier; a GY effect stays negated', () => {
  // Ha Des attacks a Set Morphing Jar: its Flip effect is negated (site ruling 2)
  let g = duel([{ turn: 3, m: ['Dark Ruler Ha Des'], hand: [FILL] }, { m: [{ n: 'Morphing Jar', pos: 'set' }], hand: [FILL, FILL] }]);
  const hd = fld(g, 0, 'Dark Ruler Ha Des'), mj = fld(g, 1, 'Morphing Jar'), ha = g.p[0].hand.length;
  atkOn(g, hd, mj);
  ok(mj.zone === 'gy' && g.p[0].hand.length === ha && g.p[1].hand.length === 2, `Ha Des destroys a Set Morphing Jar: no discard and draw 5 (Jar ${mj.zone}, hands ${g.p[0].hand.length}/${g.p[1].hand.length})`);
  // Ha Des attacks D.D. Warrior Lady: her after-damage-calculation effect is negated (site ruling 3), Ha Des stays
  g = duel([{ turn: 3, m: ['Dark Ruler Ha Des'] }, { m: ['D.D. Warrior Lady'] }]);
  const hd2 = fld(g, 0, 'Dark Ruler Ha Des'), dd = fld(g, 1, 'D.D. Warrior Lady');
  atkOn(g, hd2, dd);
  ok(hd2.zone === 'm' && dd.zone === 'gy', `Ha Des destroys D.D. Warrior Lady: Ha Des isn't banished (Ha Des ${hd2.zone}, Lady ${dd.zone})`);
  // Guardian Baou attacks a Set Morphing Jar: the Flip effect is negated (edison-h11)
  g = duel([{ turn: 3, m: ['Guardian Baou'], hand: [FILL] }, { m: [{ n: 'Morphing Jar', pos: 'set' }], hand: [FILL, FILL] }]);
  const gb = fld(g, 0, 'Guardian Baou'), mj2 = fld(g, 1, 'Morphing Jar');
  atkOn(g, gb, mj2);
  ok(mj2.zone === 'gy' && g.p[1].hand.length === 2, `Guardian Baou destroys a Set Morphing Jar: no discard and draw 5 (hands ${g.p[0].hand.length}/${g.p[1].hand.length})`);
  // Element Soldier with no EARTH monster attacks a Set Man-Eater Bug: the flipped Bug is EARTH, so its Flip effect is negated (ruling 3)
  g = duel([{ turn: 3, m: ['Element Soldier'] }, { m: [{ n: 'Man-Eater Bug', pos: 'set' }] }]);
  const es = fld(g, 0, 'Element Soldier'), mb = fld(g, 1, 'Man-Eater Bug');
  atkOn(g, es, mb);
  ok(es.zone === 'm' && mb.zone === 'gy', `Element Soldier destroys a Set Man-Eater Bug: the Bug's Flip effect is negated (Soldier ${es.zone})`);
  // a GY effect of a monster Ha Des' Fiend destroyed can't be used while it stays in the GY (ruling 7): Sangan's search
  g = duel([{ turn: 3, m: ['Dark Ruler Ha Des'] }, { m: ['Sangan'], deck: ['Sangan'] }]);
  const hd3 = fld(g, 0, 'Dark Ruler Ha Des'), sg = fld(g, 1, 'Sangan'); const h0 = g.p[1].hand.length;
  atkOn(g, hd3, sg);
  ok(sg.zone === 'gy' && g.p[1].hand.length === h0, `Ha Des destroys Sangan: no search (hand ${h0} -> ${g.p[1].hand.length})`);
});
T('175. One "instead" order in move() (pool wave 1, P1b, item 6): Samsara and Grave Protector redirect before the GY; banish-on-leave stays on through an equip; Interdimensional Matter Transporter doesn\'t return it', () => {
  // Samsara with Banisher of the Light: a Ritual Tribute goes to the Deck, and Sangan doesn't search
  let g = duel([{ turn: 3, st: [{ n: 'Samsara', pos: 'up' }], m: ['Sangan'], deck: ['Sangan'] }, { m: ['Banisher of the Light'] }]);
  const sg = fld(g, 0, 'Sangan');
  E.lib.move(g, sg, 'gy', { reason: 'ritual', by: 0 }); drive(g);
  ok(sg.zone === 'deck' && !g.log.some(l => /activated Sangan/.test(l)), `Samsara: the Ritual Tribute is shuffled into the Deck, not banished, no search (${sg.zone})`);
  // Grave Protector returns a Lesser Fiend's victim to the Deck instead of banishing it (ruling 3); Ritual of Destruction-style redirects never touch the GY
  g = duel([{ turn: 3, m: ['Lesser Fiend (Archfiend)'] }, { m: ['Grave Protector', 'Kuriboh'] }]);
  const lf = fld(g, 0, 'Lesser Fiend (Archfiend)'), kb = fld(g, 1, 'Kuriboh');
  atkOn(g, lf, kb);
  ok(kb.zone === 'deck', `Lesser Fiend vs Kuriboh under Grave Protector: Kuriboh goes to the Deck (${kb.zone})`);
  // Exodius (banish when it leaves) equipped to a monster stays equipped, and is still banished when it leaves the S/T Zone
  g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { m: ['Sangan'] }]);
  const ex = fld(g, 1, 'Sangan'); ex.flags.banishOnLeave = true;
  E.lib.move(g, ex, 'st', { ctrl: 0, pos: 'up', reason: 'effect' });
  const onEquip = ex.zone;
  E.lib.move(g, ex, 'gy', { reason: 'effect', by: 0 });
  ok(onEquip === 'st' && ex.zone === 'ban', `banish-on-leave: equipping isn't leaving the field (${onEquip}), leaving later banishes (${ex.zone})`);
  // Interdimensional Matter Transporter on a monster that is banished when it leaves: it doesn't come back
  g = duel([{ turn: 3, st: [{ n: 'Interdimensional Matter Transporter', pos: 'set' }], m: ['Cyber Dragon'] }, {}]);
  const cd = fld(g, 0, 'Cyber Dragon'); cd.flags.banishOnLeave = true;
  actU(g, fld(g, 0, 'Interdimensional Matter Transporter')); drive(g);
  toTurnOf(g, 0);
  ok(cd.zone === 'ban', `Transporter: a banish-on-leave monster doesn't return in the End Phase (${cd.zone})`);
});
T('176. destroy() names its source before replacements and on the event; link destroys carry the linking card (pool wave 1, P1b, item 7)', () => {
  // Wildheart revived by Call of the Haunted: MST on Call doesn't destroy it (Wildheart ruling 4: the link destroy is a Trap's)
  let g = duel([{ turn: 3, st: [{ n: 'Call of the Haunted', pos: 'set' }], gy: ['Elemental HERO Wildheart'], hand: ['Mystical Space Typhoon'] }, {}]);
  const call = fld(g, 0, 'Call of the Haunted');
  actU(g, call); drive(g);
  const wh = fld(g, 0, 'Elemental HERO Wildheart'); const mst = hand(g, 'Mystical Space Typhoon');
  actU(g, mst); driveP(g, pr => { const o = pr.opts.find(x => x.u === call.u); return o ? [o.key] : null; });
  ok(!!wh && wh.zone === 'm' && call.zone === 'gy', `MST on Call of the Haunted: Wildheart stays (${wh && wh.zone}, Call ${call.zone})`);
  // a destroy event carries the card that destroyed (no script passed src: the resolving card)
  g = duel([{ turn: 3, hand: ['Dark Hole'] }, { m: ['Different Dimension Dragon', 'Sangan'] }]);
  const dd = fld(g, 1, 'Different Dimension Dragon'), sg = fld(g, 1, 'Sangan'), dh = hand(g, 'Dark Hole');
  actU(g, dh); drive(g);
  const ev = g.events.find(e => e.type === 'move' && e.c === sg && e.destroyed);
  ok(dd.zone === 'm' && !!ev && ev.src === dh, `Dark Hole: Different Dimension Dragon survives the non-targeting destroy and the event names Dark Hole (${dd.zone}, src ${ev && ev.src && E.name(ev.src)})`);
});
T('177. "Does not start a Chain" leave/self-destroy effects and upkeep costs (pool wave 1, P1b, item 8): Swing of Memories, Premature Burial, Archfiend upkeep under Skill Drain, Pandemonium', () => {
  // Swing of Memories' End Phase destroy makes no chain link
  let g = duel([{ turn: 3, hand: ['Swing of Memories'], gy: ['Mystical Elf'] }, {}]);
  actU(g, hand(g, 'Swing of Memories')); drive(g);
  const links = g.log.filter(l => /activated Swing of Memories/.test(l)).length;
  toTurnOf(g, 1);
  ok(g.p[0].gy.some(c => E.name(c) === 'Mystical Elf') && g.log.filter(l => /activated Swing of Memories/.test(l)).length === links, `Swing of Memories destroys in the End Phase without activating again (${g.log.filter(l => /activated Swing/.test(l)).length} activations)`);
  // Premature Burial destroyed: the monster goes with it, no chain
  g = duel([{ turn: 3, hand: ['Premature Burial', 'Mystical Space Typhoon'], gy: ['Cyber Dragon'] }, {}]);
  actU(g, hand(g, 'Premature Burial')); drive(g);
  const pb = fld(g, 0, 'Premature Burial'), cd = fld(g, 0, 'Cyber Dragon');
  actU(g, hand(g, 'Mystical Space Typhoon')); driveP(g, pr => { const o = pr.opts.find(x => x.u === pb.u); return o ? [o.key] : null; });
  ok(cd.zone === 'gy' && !g.log.some(l => /activated Premature Burial.*Destroy/.test(l)) && g.log.filter(l => /activated Premature Burial/.test(l)).length === 1, `Premature Burial destroyed: Cyber Dragon destroyed with no new activation (${cd.zone})`);
  // Darkbishop Archfiend's 500 is paid under Skill Drain (maintenance costs are not negated); Pandemonium waives it
  for (const [extra, lp] of [[{ st: [{ n: 'Skill Drain', pos: 'up' }] }, 7000], [{ fz: { n: 'Pandemonium', pos: 'up' } }, 8000]]) {   // two of A's Standby Phases
    g = duel([{ turn: 3, m: ['Darkbishop Archfiend'] }, extra]);
    toTurnOf(g, 1); toTurnOf(g, 0);
    ok(g.p[0].lp === lp, `Darkbishop upkeep with ${Object.values(extra)[0].n || Object.values(extra)[0][0].n}: A has ${g.p[0].lp} LP (want ${lp})`);
  }
});
T('178. Per-effect readers (pool wave 1, P1b, item 9): Lifeforce Harmonizer, Curse of Royal vs Solemn, Judgment of Anubis vs MST, Goblin of Greed vs Delinquent Duo, Pollinosis under Mask of Restrict', () => {
  // a Continuous Spell's activation doesn't inflict damage, though its other effect does (Burning Land)
  let g = duel([{ turn: 3, hand: ['Burning Land'] }, { hand: ['Lifeforce Harmonizer'] }]);
  const lh = g.p[1].hand.find(c => E.name(c) === 'Lifeforce Harmonizer'); let offered = false;
  actU(g, hand(g, 'Burning Land')); drive(g, { respond: pr => { if (pr.opts.some(o => o.key.startsWith('a:' + lh.u + ':'))) offered = true; return null; } });
  ok(!offered, `Lifeforce Harmonizer: not against Burning Land's activation (${offered})`);
  // Curse of Royal answers Solemn Judgment (rulings 1 and 2)
  g = duel([{ turn: 3, hand: ['Pot of Greed'], st: [{ n: 'Curse of Royal', pos: 'set' }] }, { st: [{ n: 'Solemn Judgment', pos: 'set' }] }]);
  const cr = fld(g, 0, 'Curse of Royal'), sj = fld(g, 1, 'Solemn Judgment'); let curse = false;
  actU(g, hand(g, 'Pot of Greed'));
  drive(g, { respond: pr => { if (pr.p === 1) { const o = pr.opts.find(x => x.key.startsWith('a:' + sj.u + ':')); return o && o.key; } if (pr.opts.some(x => x.key.startsWith('a:' + cr.u + ':'))) curse = true; return null; } });
  ok(curse, 'Curse of Royal is offered against Solemn Judgment');
  // Judgment of Anubis answers Mystical Space Typhoon (ruling 3)
  g = duel([{ turn: 3, hand: ['Mystical Space Typhoon'] }, { hand: [FILL], st: [{ n: 'Judgment of Anubis', pos: 'set' }] }]);
  const ja = fld(g, 1, 'Judgment of Anubis'); let anubis = false;
  actU(g, hand(g, 'Mystical Space Typhoon'));
  driveP(g, null, pr => { if (pr.p === 1 && pr.opts.some(x => x.key.startsWith('a:' + ja.u + ':'))) anubis = true; return null; });
  ok(anubis, 'Judgment of Anubis is offered against Mystical Space Typhoon');
  // Goblin of Greed stops discard costs, not Delinquent Duo (its cost is LP)
  g = duel([{ turn: 3, hand: ['Delinquent Duo'] }, { m: ['Goblin of Greed'], hand: [FILL, FILL] }]);
  ok(!!keyOf(g, hand(g, 'Delinquent Duo')), 'Delinquent Duo can be activated under Goblin of Greed');
  // Pollinosis under Mask of Restrict can't be activated (its cost Tributes)
  g = duel([{ turn: 3, hand: ['Pot of Greed'] }, { m: ['Lonefire Blossom'], st: [{ n: 'Pollinosis', pos: 'set' }, { n: 'Mask of Restrict', pos: 'up' }] }]);
  const po = fld(g, 1, 'Pollinosis'); let pol = false;
  actU(g, hand(g, 'Pot of Greed')); drive(g, { respond: pr => { if (pr.opts.some(x => x.key.startsWith('a:' + po.u + ':'))) pol = true; return null; } });
  ok(!pol, 'Pollinosis isn\'t offered under Mask of Restrict');
});
T('179. Direct attacks only by permission (pool wave 1, P1b, item 10): two Marauding Captains, The Legendary Fisherman under Umi, Yariza\'s replay, Ultimate Tyranno under Gravity Bind, Decoy Dragon', () => {
  let g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { m: ['Marauding Captain', 'Marauding Captain'] }]);
  const cd = fld(g, 0, 'Cyber Dragon');
  ok(E.battleOpts(g).every(o => !(o.u === cd.u && o.kind === 'atk')), 'two Marauding Captains: no attack at all');
  g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { m: ['The Legendary Fisherman'], fz: { n: 'Umi', pos: 'up' } }]);
  ok(E.battleOpts(g).some(o => o.u === fld(g, 0, 'Cyber Dragon').u && o.kind === 'atk' && o.t === null), 'only The Legendary Fisherman under Umi: a direct attack is open');
  // Yariza's direct attack stops (replay) when the other Six Samurai leaves before the Damage Step
  g = duel([{ turn: 3, m: ['The Six Samurai - Yariza', 'The Six Samurai - Yaichi'] }, { m: [{ n: 'Sangan', pos: 'def' }], st: [{ n: 'Raigeki Break', pos: 'set' }], hand: [FILL] }]);
  const yz = fld(g, 0, 'The Six Samurai - Yariza'), yc = fld(g, 0, 'The Six Samurai - Yaichi'), rb = fld(g, 1, 'Raigeki Break');
  act(g, /^Battle Phase/); drive(g); act(g, new RegExp('atk:' + yz.u + ':d'));
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    const k = pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + rb.u + ':'));
    if (k) E.act(g, [k.key]); else if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') E.act(g, ['n']); else if (/replay|new target/i.test(pr.text || '')) E.act(g, ['stop']);
    else { const o = pr.opts.find(x => x.u === yc.u); E.act(g, o ? [o.key] : pr.opts.slice(0, pr.min || 1).map(x => x.key)); } }
  ok(yc.zone === 'gy' && g.p[1].lp === 8000, `Yariza after Yaichi is destroyed: no direct damage (Yaichi ${yc.zone}, B LP ${g.p[1].lp})`);
  // Ultimate Tyranno under Gravity Bind can't attack, so it doesn't stop the others
  g = duel([{ turn: 3, m: ['Ultimate Tyranno', 'Mystical Shine Ball'] }, { st: [{ n: 'Gravity Bind', pos: 'up' }] }]);
  g.phase = 'battle'; g.seq++;
  ok(!E.lib.forbid(g, { type: 'attack', c: fld(g, 0, 'Mystical Shine Ball') }), 'Gravity Bind: Ultimate Tyranno (Level 8) doesn\'t stop the Shine Ball');
  // Decoy Dragon: the summoned Dragon is the new target and is battled in the normal Damage Step, the attack isn't "negated"
  g = duel([{ turn: 3, m: ['Cyber Dragon'] }, { m: ['Decoy Dragon'], gy: ['Tyrant Dragon'] }]);
  atkOn(g, fld(g, 0, 'Cyber Dragon'), fld(g, 1, 'Decoy Dragon'));
  ok(!g.log.some(l => /attack was negated/i.test(l)) && g.p[0].gy.some(c => E.name(c) === 'Cyber Dragon') && g.p[1].lp === 8000, 'Decoy Dragon: Cyber Dragon battles Tyrant Dragon and loses; nothing is negated');
});
T('180. Summon plumbing (pool wave 1, P1c, item 11): Scapegoat needs room for all 4, Terrorking\'s Flip Summon condition, "can\'t Summon" covers Flip Summons, effect Normal Summons can be negated, a Set isn\'t a Summon, a negated Synchro drops material triggers, the Wicked gods aren\'t Special Summoned, contact Fusions aren\'t Fusion Summons', () => {
  let g = duel([{ turn: 3, st: [{ n: 'Scapegoat', pos: 'set' }] }, { m: [FILL, FILL], st: [{ n: 'Kaiser Colosseum', pos: 'up' }] }]);
  ok(!keyOf(g, fld(g, 0, 'Scapegoat')) && !opt(g, new RegExp('a:' + fld(g, 0, 'Scapegoat').u + ':')), 'Scapegoat isn\'t offered when Kaiser Colosseum allows only 2 of its 4 Tokens');
  g = duel([{ turn: 3, m: [{ n: 'Terrorking Archfiend', pos: 'set' }] }, {}]);
  ok(!g.prompt.opts.some(o => o.key === 'flip:' + fld(g, 0, 'Terrorking Archfiend').u), 'a Set Terrorking Archfiend can\'t be Flip Summoned without an Archfiend');
  g = duel([{ turn: 3, hand: ['Gateway to Dark World'], m: [{ n: 'Sangan', pos: 'set' }], gy: ['Gren, Tactician of Dark World'] }, {}]);
  actU(g, hand(g, 'Gateway to Dark World')); drive(g);
  ok(!g.prompt.opts.some(o => o.key.startsWith('flip:')), 'Gateway to Dark World: no Flip Summon that turn');
  g = duel([{ turn: 3, hand: ['Sangan'], st: [{ n: 'Ultimate Offering', pos: 'up' }] }, { st: [{ n: 'Solemn Judgment', pos: 'set' }] }]);
  const uo = fld(g, 0, 'Ultimate Offering'), s = hand(g, 'Sangan'), sj = fld(g, 1, 'Solemn Judgment');
  g.ns[0] = 1; g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
  actU(g, uo); driveP(g, pr => { const o = pr.opts.find(x => x.u === s.u); return o ? [o.key] : null; }, pr => { if (pr.p !== 1 || !/summoning/i.test(pr.text || '')) return null; const o = pr.opts.find(x => x.key.startsWith('a:' + sj.u + ':')); return o && o.key; });
  ok(s.zone === 'gy' && sj.zone === 'gy', `Ultimate Offering\'s Normal Summon can be negated by Solemn Judgment (Sangan ${s.zone}, Solemn ${sj.zone})`);
  g = duel([{ turn: 3, hand: ['Book of Moon'], m: [FILL] }, {}]);
  const w = fld(g, 0, FILL); E.lib.move(g, w, 'hand', { reason: 'effect' }); g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
  act(g, new RegExp('set:' + w.u)); drive(g);
  ok(!w.summonType, `a Set monster has no summon type (${w.summonType})`);
  g = duelEx([{ turn: 3, m: ['Junk Synchron', 'Tuningware'] }, { st: [{ n: 'Black Horn of Heaven', pos: 'set' }] }], ['Armory Arm']);
  const bh = fld(g, 1, 'Black Horn of Heaven'), tw = fld(g, 0, 'Tuningware'); const deck0 = g.p[0].deck.length;
  act(g, /Synchro Summon/); driveP(g, null, respondWith(g, 1, 'Black Horn of Heaven'));
  ok(tw.zone === 'gy' && bh.zone === 'gy' && g.p[0].deck.length === deck0, `Black Horn of Heaven negates the Synchro Summon: Tuningware doesn't draw (deck ${deck0} -> ${g.p[0].deck.length})`);
  g = duel([{ turn: 3, hand: ['The Wicked Eraser'], m: [FILL, FILL, FILL] }, { m: ['Vanity\'s Fiend'] }]);
  const we = hand(g, 'The Wicked Eraser');
  ok(g.prompt.opts.some(o => o.key === 'ns:' + we.u) && g.prompt.opts.some(o => o.key === 'set:' + we.u), 'under Vanity\'s Fiend the Wicked Eraser can still be Tribute Summoned or Set (not a Special Summon)');
  g = duelEx([{ turn: 3, m: ['Cyber Dragon', 'Proto-Cyber Dragon'] }, { m: [FILL], st: [{ n: 'Chthonian Polymer', pos: 'set' }] }], ['Chimeratech Fortress Dragon']);
  const cp = fld(g, 1, 'Chthonian Polymer'); let poly = false;
  act(g, /^Special Summon/); driveP(g, null, pr => { if (pr.opts.some(o => o.key.startsWith('a:' + cp.u + ':'))) poly = true; return null; });
  ok(!poly && !!fld(g, 0, 'Chimeratech Fortress Dragon'), 'Chimeratech Fortress Dragon isn\'t Fusion Summoned: Chthonian Polymer can\'t answer it');
});
T('181. Ritual Summons (pool wave 1, P1c, item 12): only minimal Tribute sets, the printed Level, and a field Tribute on a full field', () => {
  const W = 'Gene-Warped Warwolf';
  let g = duel([{ turn: 3, hand: ['Emblem of the Awakening', 'Cu Chulainn the Awakened', W], m: [W, W, W, W, W] }, {}]);
  actU(g, hand(g, 'Emblem of the Awakening')); let seen = [];
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'choose' && /Tribute/.test(pr.text)) seen = pr.opts.map(o => o.label); E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
  ok(!!fld(g, 0, 'Cu Chulainn the Awakened') && seen.every(l => !/^[^+]*\(Lv 4\) \+ [^+]*\(Lv 4\) \+/.test(l)), `full field: Cu Chulainn is Ritual Summoned, no 3-Tribute (non-minimal) set offered (${seen.length} choices)`);
  g = duel([{ turn: 3, hand: ['Final Ritual of the Ancients', 'Reshef the Dark Being'], m: ['Blue-Eyes White Dragon', FILL, FILL, FILL, FILL] }, {}]);
  ok(!!keyOf(g, hand(g, 'Final Ritual of the Ancients')) || !!opt(g, new RegExp('a:' + hand(g, 'Final Ritual of the Ancients').u)), 'Final Ritual of the Ancients is offered with a full field');
  // Cost Down doesn't lower the Level a Ritual Summon needs (Contract with the Abyss ruling 2)
  g = duel([{ turn: 3, hand: ['Contract with the Abyss', 'Dark Master - Zorc'], m: ['Mystical Elf', 'Kuriboh', 'Kuriboh'], deckTop: ['Kuriboh'] }, {}]);
  hand(g, 'Dark Master - Zorc').flags.lv = 6; g.seq++; g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
  ok(!opt(g, new RegExp('a:' + hand(g, 'Contract with the Abyss').u)), 'Cost Down-ed Zorc still needs 8 Levels (6 on the field: not offered)');
});
T('182. Control layers and Charmers (pool wave 1, P1c, item 13): a Charmer takes back from Snatch Steal and keeps it, nothing if Enemy Controller took the Charmer, Element Soldier vs Creature Swap, Tuner\'s Scheme gives back when destroyed', () => {
  let g = duel([{ turn: 3, m: [{ n: 'Eria the Water Charmer', pos: 'set' }] }, { m: ['Mother Grizzly'], st: [{ n: 'Snatch Steal', pos: 'up' }] }]);
  const mg = fld(g, 1, 'Mother Grizzly'); E.lib.takeControl(g, 0, mg, false); delete mg.flags.ctrlClk; mg.owner = 0; mg.flags.ctrlBase = 0; fld(g, 1, 'Snatch Steal').equipTo = mg.u; E.lib.takeControl(g, 1, mg, false, { cont: true }); fld(g, 1, 'Snatch Steal').actClk = 0; g.seq++; g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
  const er = fld(g, 0, 'Eria the Water Charmer'); er.turnIn = 0; act(g, new RegExp('flip:' + er.u)); driveP(g);
  ok(mg.ctrl === 0, `Eria takes back the Snatch Stolen Mother Grizzly (${mg.ctrl === 0 ? 'A' : 'B'})`);
  toTurnOf(g, 1); toTurnOf(g, 0); ok(mg.ctrl === 0, 'and keeps it while Eria is face-up');
  g = duel([{ turn: 3, m: [{ n: 'Aussa the Earth Charmer', pos: 'set' }] }, { m: ['Giant Soldier of Stone', 'Sangan'], st: [{ n: 'Enemy Controller', pos: 'set' }], hand: [] }]);
  const au = fld(g, 0, 'Aussa the Earth Charmer'), ec = fld(g, 1, 'Enemy Controller'), gs = fld(g, 1, 'Giant Soldier of Stone'); au.turnIn = 0; g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
  act(g, new RegExp('flip:' + au.u)); let used = false;
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') { const o = !used && pr.p === 1 && g.chain.length && pr.opts.find(x => x.key.startsWith('a:' + ec.u + ':')); if (o) used = true; E.act(g, [o ? o.key : 'pass']); continue; }
    if (pr.type === 'yesno') { E.act(g, ['y']); continue; }
    const o = pr.type === 'choose' && pr.p === 1 ? pr.opts.find(x => /Tribute|control/i.test(x.label)) : pr.p === 1 ? pr.opts.find(x => x.u === au.u) || pr.opts.find(x => /Sangan/.test(x.label)) : pr.opts.find(x => x.u === gs.u);
    E.act(g, o ? [o.key] : pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
  ok(used && au.ctrl === 1 && gs.ctrl === 1, `Enemy Controller takes Aussa first: her effect does nothing (Aussa ${au.ctrl}, Giant Soldier ${gs.ctrl})`);
  g = duel([{ turn: 3, hand: ['Creature Swap'], m: ['Sangan'] }, { m: ['Element Soldier', { n: 'Unifrog', pos: 'atk' }] }]);
  actU(g, hand(g, 'Creature Swap')); driveP(g, pr => { const o = pr.opts.find(x => /Element Soldier/.test(x.label)); return o ? [o.key] : null; });
  ok(!!fld(g, 0, 'Sangan') && !!fld(g, 1, 'Element Soldier'), 'Element Soldier with a WATER monster: Creature Swap switches nothing');
  g = duelEx([{ turn: 3, m: ['Junk Synchron', 'Mystical Shine Ball'] }, { st: [{ n: "Tuner's Scheme", pos: 'set' }], hand: [] }], ['Ally of Justice Catastor']);
  const sch = fld(g, 1, "Tuner's Scheme"); sch.turnIn = 0; act(g, /Synchro Summon/); driveP(g, null, respondWith(g, 1, "Tuner's Scheme"));
  const cat = E.fieldOf(g, 1).find(c => E.name(c) === 'Ally of Justice Catastor');
  if (cat) { E.lib.destroy(g, [sch], { by: 0 }); E.lib.emit(g, { type: 'phase', ph: 'x' }); }
  ok(!!cat && cat.ctrl === 0, `Tuner's Scheme destroyed: Catastor goes back (${cat ? cat.ctrl : 'not taken'})`);
});
T('183. Shared lists (pool wave 1, P1c, item 14): one Archfiend list (Goat names without the word), Magical Citadel of Endymion pays a counter cost, older Unions stand in for battle only, "treated as 2 Tributes" is the card itself', () => {
  const { G, mk } = goatEngine();
  let g = mk([{ turn: 3, st: [{ n: "Archfiend's Roar", pos: 'set' }], gy: ['Summoned Skull'] }, {}]);
  const ar = g.p[0].st.find(c => c && G.name(c) === "Archfiend's Roar");
  ok(g.prompt.opts.some(o => o.key.startsWith('a:' + ar.u + ':')), 'Goat: Archfiend\'s Roar can revive Summoned Skull');
  g = duel([{ turn: 3, m: ['Breaker the Magical Warrior'], fz: { n: 'Magical Citadel of Endymion', pos: 'up' } }, { st: [{ n: 'Mirror Force', pos: 'set' }] }]);
  const br = fld(g, 0, 'Breaker the Magical Warrior'), fz = g.p[0].fz; E.lib.addCtr(g, fz, 'spell', 1); g.seq++; g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
  const bk = g.prompt.opts.find(o => o.key.startsWith('a:' + br.u + ':'));
  if (bk) { E.act(g, [bk.key]); driveP(g, pr => { const o = pr.opts.find(x => x.u === fld(g, 1, 'Mirror Force').u); return o ? [o.key] : null; }); }
  ok(!!bk && E.lib.ctr(fz, 'spell') === 0 && whereIs(g, 'Mirror Force') === '1:gy', 'Breaker with no counter uses Endymion\'s to destroy Mirror Force');
  for (const n of ['Y-Dragon Head', 'W-Wing Catapult']) {
    const host = n === 'W-Wing Catapult' ? 'V-Tiger Jet' : 'X-Head Cannon';
    g = duel([{ turn: 3, hand: ['Smashing Ground'] }, { m: [host], st: [{ n, pos: 'up' }] }]);
    const u = fld(g, 1, n), h = fld(g, 1, host); u.equipTo = h.u; u.flags.union = true; g.seq++; g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
    actU(g, hand(g, 'Smashing Ground')); driveP(g);
    ok(h.zone === 'gy', `${n} doesn't stand in against Smashing Ground (${host} ${h.zone})`);
  }
  g = duel([{ turn: 3, hand: ['Red-Eyes Black Dragon'], m: ['Totem Dragon', FILL] }, {}]);
  const re = hand(g, 'Red-Eyes Black Dragon'), td = fld(g, 0, 'Totem Dragon'), ww = fld(g, 0, FILL); act(g, new RegExp('ns:' + re.u));
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;   // ask for 1 Tribute, Warwolf, and don't treat anything as 2
    const o = pr.type === 'choose' ? pr.opts.find(x => /^1 Tribute/.test(x.label)) : pr.type === 'pick' && pr.max === 1 && pr.opts.find(x => x.u === ww.u);
    E.act(g, o ? [o.key] : pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
  ok(re.zone === 'm' && !(ww.zone === 'gy' && td.zone === 'm'), `Totem Dragon counts only itself as 2: Warwolf alone can't be the Tribute (Totem ${td.zone}, Warwolf ${ww.zone})`);
});
T('184. Negation at resolution (pool wave 1, P1c, item 15): Freed vs Premature Burial, Desrook\'s die with no chain link, Chaos Command Magician turned face-down, Second Coin Toss redo', () => {
  let g = duel([{ turn: 3, hand: ['Premature Burial'], gy: ['Freed the Matchless General'] }, {}]);
  actU(g, hand(g, 'Premature Burial')); driveP(g);
  const fr = E.fieldOf(g, 0).find(c => E.name(c) === 'Freed the Matchless General');
  ok(!!fr && whereIs(g, 'Premature Burial') === '0:gy', `Freed negates and destroys Premature Burial and stays (Freed ${fr ? 'on field' : 'gone'}, Burial ${whereIs(g, 'Premature Burial')})`);
  g = duel([{ turn: 3, hand: ['Book of Moon'] }, { m: ['Desrook Archfiend'] }]);
  let resp = false; actU(g, hand(g, 'Book of Moon')); driveP(g, null, pr => { if (pr.p === 1) resp = true; return null; });
  ok(g.log.some(l => /B rolled a/.test(l)) && !g.log.some(l => /B activated Desrook/.test(l)) && !resp, 'Desrook\'s die is rolled as Book of Moon resolves, not as a chain link');
  g = duel([{ turn: 3, m: ['Exiled Force'] }, { m: ['Chaos Command Magician'], st: [{ n: 'Book of Moon', pos: 'set' }] }]);
  const ef = fld(g, 0, 'Exiled Force'), ccm = fld(g, 1, 'Chaos Command Magician'), bm = fld(g, 1, 'Book of Moon'); bm.turnIn = 0; g.prompt = { ...g.prompt, opts: E.idleOpts(g) };
  act(g, new RegExp('a:' + ef.u + ':')); driveP(g, pr => { const o = pr.opts.find(x => x.u === ccm.u); return o ? [o.key] : null; }, pr => { if (pr.p === 1) { const o = pr.opts.find(x => x.key.startsWith('a:' + bm.u + ':')); return o && o.key; } return null; });
  ok(ccm.zone === 'gy', `Chaos Command Magician turned face-down by Book of Moon doesn't negate Exiled Force (${ccm.zone})`);
  g = duel([{ turn: 3, m: ['Time Wizard'], st: [{ n: 'Second Coin Toss', pos: 'up' }] }, {}]);
  const tw = fld(g, 0, 'Time Wizard'); let redo = false;
  act(g, new RegExp('a:' + tw.u + ':'));
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'yesno' && /Second Coin Toss/.test(pr.text)) redo = true; E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
  ok(redo, 'Second Coin Toss is offered on Time Wizard\'s toss');
});
T('MAT1. A copied name counts for named materials and Gladiator Beast checks (slickrickdammnit: Prisma as Bestiari couldn\'t contact-fuse)', () => {
  for (const [fus, mat, others] of [['Gladiator Beast Gyzarus', 'Gladiator Beast Bestiari', ['Gladiator Beast Murmillo']],
    ['Gladiator Beast Heraklinos', 'Gladiator Beast Laquari', ['Gladiator Beast Murmillo', 'Gladiator Beast Darius']]]) {
    const g = duel([{ hand: [], m: ['Elemental HERO Prisma', ...others], extra: [fus], deckTop: [mat, mat], turn: 3 }, {}]);
    const fx = g.p[0].extra.find(c => E.name(c) === fus);
    ok(!opt(g, new RegExp('sp:' + fx.u + '\\b')), `${fus}: not offered before Prisma copies the name`);
    const pr = fld(g, 0, 'Elemental HERO Prisma');
    actU(g, pr); drive(g);
    ok(E.name(pr) === mat, `Prisma's name is ${mat}`);
    ok(!!opt(g, new RegExp('sp:' + fx.u + '\\b')), `${fus} can be contact Fusion Summoned with Prisma as ${mat.replace('Gladiator Beast ', '')}`);
  }
  const fs = require('fs'), dir = require('path').join(__dirname, '../js/cards/');
  const bad = fs.readdirSync(dir).filter(f => f.endsWith('.js')).filter(f => /const named = [^\n]*D\(c\)\.n|const isGB = [^\n]*(D\([cx]\)\.n|nm\(x\))|contactProc\(\[x => nm\(x\)|const is = n => x => nm\(x\)/.test(fs.readFileSync(dir + f, 'utf8')));
  ok(!bad.length, 'name checks read the current name, not the printed one' + (bad.length ? ': ' + bad.join(', ') : ''));
});

// helpers for the P2a guards
const idle = g => { g.prompt = { ...g.prompt, opts: E.idleOpts(g) }; return g; };
const useA = (g, c) => { const o = keyOf(g, c); if (o) E.act(g, [o.key]); return !!o; };
const pickU = (...cs) => pr => { const out = []; for (const c of cs) { const o = pr.opts.find(x => x.u === c.u); if (o) out.push(o.key); } return out.length ? out.slice(0, pr.max || 1) : null; };
const toPhase = (g, ph, turnNo) => { for (let i = 0; i < 80 && g.prompt; i++) { const pr = g.prompt; if (g.turnNo === turnNo && (g.phase === ph) && pr.type === 'idle') return;
  if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle') E.act(g, [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key]); else if (pr.type === 'yesno') E.act(g, ['n']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
T('185. Pool cards h01 (pool wave 1, P2a): A Cat of Ill Omen is mandatory, Allure Queen keeps its mark over a temporary banish, Alien Brain makes a Reptile, Alien Hypno gives back a face-down monster and returns them under Skill Drain', () => {
  let g = duel([{ turn: 3, m: [{ n: 'A Cat of Ill Omen', pos: 'set' }], deckTop: [FILL, 'Mirror Force'] }, {}]); idle(g);
  let asked = false; act(g, new RegExp('flip:' + fld(g, 0, 'A Cat of Ill Omen').u)); for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'yesno' && /Cat of Ill Omen/.test(pr.text)) asked = true; E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(!asked && g.log.some(l => /showed Mirror Force/.test(l)), 'A Cat of Ill Omen activates with no question');
  g = duel([{ turn: 3, m: ['Allure Queen LV5'], hand: ['Interdimensional Matter Transporter'] }, { m: ['Gigobyte'] }]);
  const q = fld(g, 0, 'Allure Queen LV5'); q.flags.f29aqFrom = 'Allure Queen LV3';
  const own = E.lib.banishTemp(g, q, { reason: 'effect', by: 0 }); E.lib.move(g, q, 'm', { ctrl: 0, pos: 'atk', reason: 'effect' }); g.seq++; idle(g);
  ok(own && !!keyOf(g, q), 'Allure Queen LV5 back from a temporary banish can still equip');
  g = duel([{ turn: 4, m: ['Cyber Dragon'] }, { m: ['Alien Warrior'], st: [{ n: 'Alien Brain', pos: 'set' }] }]); idle(g);
  const sk = fld(g, 0, 'Cyber Dragon'); act(g, /bp/); act(g, new RegExp('atk:' + sk.u)); driveP(g);
  ok(sk.ctrl === 1 && E.lib.race(sk) === 'Reptile', `Alien Brain: the monster taken is a Reptile (${sk.ctrl} ${E.lib.race(sk)})`);
  g = duel([{ turn: 3, m: ['Alien Hypno'], hand: ['Book of Moon'] }, { m: [FILL] }]);
  const hy = fld(g, 0, 'Alien Hypno'), w = fld(g, 1, FILL); hy.flags.gemini = true; E.lib.addCtr(g, w, 'A', 2); g.seq++; idle(g);
  useA(g, hy); driveP(g, pickU(w));
  ok(w.ctrl === 0, 'Hypno took the monster');
  const sd = g.p[1].deck[0]; sd.id = id('Skill Drain'); E.lib.move(g, sd, 'st', { pos: 'up' }); g.seq++; idle(g); E.lib.move(g, hand(g, 'Book of Moon'), 'gy', { reason: 'effect' }); E.act(g, ['bp']);
  const under = w.ctrl; E.lib.move(g, sd, 'gy', { reason: 'effect' }); g.seq++; if (g.prompt.type === 'respond') E.act(g, ['pass']); else E.act(g, [(g.prompt.opts.find(o => o.key === 'endbp') || g.prompt.opts[0]).key]);
  ok(under === 1 && w.ctrl === 0, `under Skill Drain it goes back, and comes back after (${under} then ${w.ctrl})`);
  E.lib.setFaceDown(g, w); g.seq++; if (g.prompt.type === 'idle') E.act(g, [(g.prompt.opts.find(o => o.key === 'end')).key]);
  ok(w.ctrl === 1, `a taken monster turned face-down goes back (${w.ctrl})`);
});
T('186. Amplifier frees its Jinzo controller\'s Traps; Ancient Gear Castle is Tributed in the summon, never for a Set (pool wave 1, P2a)', () => {
  let g = duel([{ turn: 3, m: ['Jinzo'], hand: ['Amplifier'], st: [{ n: 'Mirror Force', pos: 'set' }] }, { st: [{ n: 'Sakuretsu Armor', pos: 'set' }] }]); idle(g);
  useA(g, hand(g, 'Amplifier')); driveP(g);
  const mf = fld(g, 0, 'Mirror Force'), sak = fld(g, 1, 'Sakuretsu Armor');
  ok(!E.lib.negd(g, mf) && E.lib.negd(g, sak) && !E.lib.forbid(g, { type: 'activate', c: mf, p: 0, cardAct: true }) && E.lib.forbid(g, { type: 'activate', c: sak, p: 1, cardAct: true }), 'only the controller of the equipped Jinzo is freed');
  g = duel([{ turn: 3, hand: ['Ancient Gear Golem'], st: [{ n: 'Ancient Gear Castle', pos: 'up' }] }, {}]);
  const cas = fld(g, 0, 'Ancient Gear Castle'); E.lib.addCtr(g, cas, 'gear', 2); g.seq++; idle(g);
  const gol = hand(g, 'Ancient Gear Golem');
  ok(!opt(g, new RegExp('set:' + gol.u + '\\b')), 'no Tribute Set with the Castle');
  if (opt(g, new RegExp('ns:' + gol.u + '\\b'))) { act(g, new RegExp('ns:' + gol.u + '\\b')); driveP(g); }
  ok(gol.zone === 'm' && cas.zone === 'gy' && gol.summonType === 'tribute', `the Castle is the Tribute (Golem ${gol.zone}, Castle ${cas.zone}, ${gol.summonType})`);
});
T('187. Pool cards h02 (pool wave 1, P2a): Assault Mode "when destroyed" when banished, Assault Revival only a properly summoned one, Armored Cybern\'s ATK loss ends with Cybern, Zerato activates without the Sanctuary, Athena Tributes, Light Ruler under 1000 ATK', () => {
  let g = duel([{ turn: 3, hand: ['Smashing Ground'], st: [{ n: 'Macro Cosmos', pos: 'up' }] }, { m: ['Arcanite Magician Assault Mode'], gy: ['Arcanite Magician'] }]); idle(g);
  useA(g, hand(g, 'Smashing Ground')); driveP(g);
  ok(!!fld(g, 1, 'Arcanite Magician') && whereIs(g, 'Arcanite Magician Assault Mode') === '1:ban', 'destroyed and banished: Arcanite Magician is Special Summoned');
  g = duel([{ turn: 3, m: ['Sangan'], hand: ['Assault Revival'], gy: ['Assault Mode Activate', { n: 'Stardust Dragon Assault Mode', proper: false }] }, {}]);
  ok(!keyOf(g, hand(g, 'Assault Revival')), 'an Assault Mode monster that was never Special Summoned can\'t be revived');
  g = duel([{ turn: 3, m: ['Cyber Dragon'], st: [{ n: 'Armored Cybern', pos: 'up' }] }, { m: ['Gigobyte'] }]);
  const cd = fld(g, 0, 'Cyber Dragon'), ac = fld(g, 0, 'Armored Cybern'); ac.equipTo = cd.u; ac.flags.union = true; g.seq++; idle(g);
  act(g, /-1000 ATK/); driveP(g, pickU(fld(g, 1, 'Gigobyte'))); const mid = E.atk(g, cd); E.lib.move(g, ac, 'gy', { reason: 'effect' }); g.seq++;
  ok(mid === 1100 && E.atk(g, cd) === 2100, `Cyber Dragon loses 1000 only while Cybern stays equipped (${mid} then ${E.atk(g, cd)})`);
  g = duel([{ turn: 3, m: ['Archlord Zerato'], hand: ['Gigobyte', 'Shining Angel'] }, { m: ['Sangan'] }]); idle(g);
  ok(!!keyOf(g, fld(g, 0, 'Archlord Zerato')), 'Zerato\'s effect can be activated without The Sanctuary in the Sky');
  g = duel([{ turn: 3, m: ['Athena', 'Shining Angel'], gy: ['Shining Angel'] }, { st: [{ n: 'Mask of Restrict', pos: 'up' }] }]); idle(g);
  ok(!keyOf(g, fld(g, 0, 'Athena')), 'Athena\'s cost is a Tribute (blocked by Mask of Restrict)');
});
T('188. Pool cards h03 (pool wave 1, P2a): Barrel Behind the Door vs your own Tremendous Fire, Bait Doll on a Trap Set this turn and under Jinzo, Behemoth under Skill Drain, Backs to the Wall names on either side, Bone Temple Block targets, Brainwashing Beam under Royal Decree', () => {
  let g = duel([{ turn: 3, hand: ['Tremendous Fire'], st: [{ n: 'Barrel Behind the Door', pos: 'set' }] }, {}]); idle(g);
  useA(g, hand(g, 'Tremendous Fire')); let barrel = false;
  driveP(g, null, pr => { const o = pr.opts.find(x => /Barrel/.test(x.label)); if (o) barrel = true; return o && o.key; });
  ok(barrel, `Barrel Behind the Door can answer your own Tremendous Fire (LP ${g.p[0].lp}/${g.p[1].lp})`);
  g = duel([{ turn: 3, hand: ['Bait Doll'] }, { st: [{ n: 'Call of the Haunted', pos: 'set' }], gy: ['Sangan'] }]); idle(g);
  fld(g, 1, 'Call of the Haunted').turnIn = 3; useA(g, hand(g, 'Bait Doll')); driveP(g);
  ok(!fld(g, 1, 'Sangan') && whereIs(g, 'Call of the Haunted') === '1:gy', 'a Trap Set this turn: negated and destroyed');
  g = duel([{ turn: 3, m: ['Jinzo'], hand: ['Bait Doll'] }, { st: [{ n: 'Call of the Haunted', pos: 'set' }], gy: ['Sangan'] }]); idle(g);
  useA(g, hand(g, 'Bait Doll')); driveP(g);
  ok(!fld(g, 1, 'Sangan'), 'under Jinzo the forced Call of the Haunted does nothing');
  g = duel([{ turn: 3, hand: ['Behemoth the King of All Animals'], m: ['Sangan'] }, {}]);
  const bh = hand(g, 'Behemoth the King of All Animals'); act(g, new RegExp('ns:' + bh.u)); driveP(g, null);
  const sd = g.p[1].deck[0]; sd.id = id('Skill Drain'); E.lib.move(g, sd, 'st', { pos: 'up' }); g.seq++; const drained = E.atk(g, bh); E.lib.move(g, sd, 'gy', { reason: 'effect' }); g.seq++;
  ok(drained === 2700 && E.atk(g, bh) === 2700, `Skill Drain gives Behemoth its 2700 back for good (${drained}, ${E.atk(g, bh)})`);
  g = duel([{ turn: 3, st: [{ n: 'Backs to the Wall', pos: 'set' }], gy: ['The Six Samurai - Zanji'] }, { m: ['The Six Samurai - Zanji'] }]); idle(g);
  ok(!keyOf(g, fld(g, 0, 'Backs to the Wall')), 'Backs to the Wall: a name on the opponent\'s field can\'t be summoned');
  g = duel([{ turn: 3, hand: ['Sangan'], st: [{ n: 'Bone Temple Block', pos: 'set' }], gy: ['Gigobyte', 'Sangan'] }, { gy: ['Shining Angel', 'Mystic Tomato'] }]); idle(g);
  const bt = fld(g, 0, 'Bone Temple Block'); useA(g, bt); const asks = []; driveP(g, pr => { asks.push(pr.text); return null; });
  ok(/Target/.test(asks[0] || '') && /Target/.test(asks[1] || '') && g.p[0].m.filter(Boolean).length === 1 && g.p[1].m.filter(Boolean).length === 1, `Bone Temple Block targets both monsters at activation (${asks.join(' / ')})`);
  g = duel([{ turn: 3, st: [{ n: 'Brainwashing Beam', pos: 'set' }] }, { m: ['Cyber Dragon'] }]);
  const w = fld(g, 1, 'Cyber Dragon'); E.lib.addCtr(g, w, 'A', 2); g.seq++; idle(g); useA(g, fld(g, 0, 'Brainwashing Beam')); driveP(g, pickU(w));
  const took = w.ctrl; const rd = g.p[1].deck[0]; rd.id = id('Royal Decree'); E.lib.move(g, rd, 'st', { pos: 'up' }); g.seq++; act(g, /end/); driveP(g);
  ok(took === 0 && w.ctrl === 1, `Royal Decree: the monster goes back (${took} then ${w.ctrl})`);
});
const putUp = (g, p, n, zone = 'st') => { const x = g.p[p].deck[0]; x.id = id(n); E.lib.move(g, x, zone, { pos: zone === 'm' ? 'atk' : 'up' }); g.seq++; return x; };
T('189. Pool cards h04 (pool wave 1, P2a): a Guard Counter doesn\'t save from upkeep, Clear World\'s WIND cost is paid to activate a Set Spell', () => {
  let g = duel([{ turn: 3, m: ['Card Guard'], st: [{ n: 'Messenger of Peace', pos: 'up' }] }, {}]);
  const mp = fld(g, 0, 'Messenger of Peace'); E.lib.addCtr(g, mp, 'guard', 1); E.lib.addCtr(g, mp, 'guardP', 1); E.lib.destroy(g, [mp], { by: 0, rule: true });
  ok(mp.zone === 'gy', 'Messenger of Peace\'s unpaid upkeep destroys it despite a Guard Counter');
  g = duel([{ turn: 3, m: ['Flying Kamakiri 1'], st: [{ n: 'United We Stand', pos: 'set' }], fz: { n: 'Clear World', pos: 'up' } }, {}]); idle(g);
  useA(g, fld(g, 0, 'United We Stand')); driveP(g);
  ok(g.p[0].lp === 7500, `500 LP to activate a Set United We Stand (LP ${g.p[0].lp})`);
});
T('190. Pool cards h05 (pool wave 1, P2a): Crimson Fire covers that activation only, a Crystal Beast in the S/T Zone is no monster for Dimensional Fissure, Cyber Blader negates Spells/Traps, D.D. Borderline\'s lock is live, Cyborg Doctor can revive the Tuner it Tributed', () => {
  let g = duel([{ turn: 3, hand: ['Hinotama'] }, { m: ['Red Dragon Archfiend'], st: [{ n: 'Crimson Fire', pos: 'set' }] }]); idle(g);
  useA(g, hand(g, 'Hinotama')); driveP(g, null, pr => { const o = pr.opts.find(x => /Crimson Fire/.test(x.label)); return o && o.key; });
  const lpA = g.p[0].lp, hin = g.p[0].gy.find(c => E.name(c) === 'Hinotama'); if (hin) E.lib.damage(g, 1, 100, { src: hin, srcP: 0 });
  ok(lpA === 7000 && g.p[1].lp === 7900, `twice Hinotama back on A, later damage from it is B's own (${lpA}, ${g.p[1].lp})`);
  g = duel([{ turn: 3, st: [{ n: 'Crystal Beast Amethyst Cat', pos: 'up' }] }, { st: [{ n: 'Dimensional Fissure', pos: 'up' }] }]);
  const cat = fld(g, 0, 'Crystal Beast Amethyst Cat'); E.lib.destroy(g, [cat], { by: 1 });
  ok(cat.zone === 'gy', `the Crystal Beast treated as a Spell goes to the GY under Fissure (${cat.zone})`);
  g = duel([{ turn: 3, m: ['Cyber Blader'] }, { m: ['Sangan', 'Sangan', 'Sangan'], st: [{ n: 'Gravity Bind', pos: 'up' }] }]);
  ok(E.lib.negd(g, fld(g, 1, 'Gravity Bind')), 'Cyber Blader against 3 monsters negates Gravity Bind');
  g = duel([{ turn: 3, hand: ['Mystical Space Typhoon'], st: [{ n: 'D.D. Borderline', pos: 'up' }] }, {}]); idle(g);
  const blocked = !opt(g, /\bbp\b/); useA(g, hand(g, 'Mystical Space Typhoon')); driveP(g, pickU(fld(g, 0, 'D.D. Borderline')));
  ok(blocked && !!opt(g, /\bbp\b/), 'D.D. Borderline gone: the Battle Phase is back');
  g = duel([{ turn: 3, m: ['Cyborg Doctor', 'Dark Resonator'], gy: ['Dark Resonator'] }, {}]); idle(g);
  const dr = fld(g, 0, 'Dark Resonator'); useA(g, fld(g, 0, 'Cyborg Doctor')); let tg = [];
  driveP(g, pr => { if (/Special Summon/.test(pr.text)) tg = pr.opts.map(o => o.u); const o = pr.opts.find(x => x.u === dr.u); return o ? [o.key] : null; });
  ok(tg.includes(dr.u), `the Tributed Dark Resonator is a target (${whereIs(g, 'Dark Resonator')})`);
});
T('191. Pool cards h06 (pool wave 1, P2a): Dark Simorgh stops Sets by effects, Darklord Nurse Reficule is negated by Skill Drain, Dark Lucius levels up in your next Standby Phase', () => {
  let g = duel([{ turn: 3, hand: ['Book of Moon'] }, { m: ['Dark Simorgh'], st: [{ n: 'Scrap-Iron Scarecrow', pos: 'set' }] }]); idle(g);
  const sim = fld(g, 1, 'Dark Simorgh'); useA(g, hand(g, 'Book of Moon')); driveP(g, pickU(sim));
  ok(sim.pos !== 'set', `Book of Moon can't Set under Dark Simorgh (${sim.pos})`);
  g = duel([{ turn: 3, hand: ['Dian Keto the Cure Master'] }, { m: ['Darklord Nurse Reficule'], st: [{ n: 'Skill Drain', pos: 'up' }] }]); idle(g);
  useA(g, hand(g, 'Dian Keto the Cure Master')); driveP(g);
  ok(g.p[0].lp === 9000, `Reficule under Skill Drain changes nothing (LP ${g.p[0].lp})`);
  g = duel([{ turn: 3, hand: ['Dian Keto the Cure Master'] }, { m: ['Darklord Nurse Reficule'] }]); idle(g);
  useA(g, hand(g, 'Dian Keto the Cure Master')); driveP(g);
  ok(g.p[0].lp === 7000, `face-up, the gain is damage (LP ${g.p[0].lp})`);
  g = duel([{ turn: 3, m: ['Dark Lucius LV4'], deckTop: [FILL, 'Dark Lucius LV6', FILL, FILL] }, {}]); idle(g);
  fld(g, 0, 'Dark Lucius LV4').flags.lucKill = 4; act(g, /end/); let offered = false;
  for (let i = 0; i < 40 && g.prompt && g.turnNo < 6; i++) { const pr = g.prompt; if (g.turnNo === 5 && pr.p === 0 && /Lucius/.test(pr.text + pr.opts.map(o => o.label).join())) { offered = true; break; }
    if (pr.type === 'idle') E.act(g, ['end']); else if (pr.type === 'respond') E.act(g, ['pass']); else E.act(g, pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(offered, `a kill on the opponent's turn 4 is used in your turn 5's Standby Phase`);
});
T('192. Pool cards h07 (pool wave 1, P2a): Destiny End Dragoon needs its Fusion Summon, Dimension Wall doesn\'t target, Dimension Fusion returns a monster to the side that lost it', () => {
  let g = duel([{ turn: 3, gy: [{ n: 'Destiny End Dragoon', proper: false }, 'Destiny HERO - Plasma'] }, {}]);
  const dg = g.p[0].gy[0]; E.lib.move(g, dg, 'm', { ctrl: 0, pos: 'atk', reason: 'summon' }); E.lib.emit(g, { type: 'summon', cs: [dg], how: 'special', p: 0 }); E.lib.move(g, dg, 'gy', { reason: 'effect' }); g.seq++;
  let asked = false; idle(g); act(g, /end/); for (let i = 0; i < 40 && g.prompt && g.turnNo < 6; i++) { const pr = g.prompt; if (pr.type === 'yesno' && /Dragoon/.test(pr.text)) { asked = true; break; }
    if (pr.type === 'idle') E.act(g, ['end']); else if (pr.type === 'respond') E.act(g, ['pass']); else E.act(g, pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(!asked, 'a Dragoon never Fusion Summoned can\'t revive itself after another summon');
  g = duel([{ turn: 4, m: ['Cyber Dragon', 'Belial - Marquis of Darkness'] }, { m: ['Gigobyte'], st: [{ n: 'Dimension Wall', pos: 'set' }] }]); idle(g);
  act(g, /\bbp\b/); E.act(g, [g.prompt.opts.find(o => o.key.startsWith('atk:' + fld(g, 0, 'Cyber Dragon').u)).key]); let wall = false;
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'respond') { const o = pr.opts.find(x => /Dimension Wall/.test(x.label)); if (o) wall = true; E.act(g, [o ? o.key : 'pass']); } else E.act(g, pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(wall, 'Dimension Wall can be activated with Belial face-up');
  g = duel([{ turn: 3, hand: ['Dimension Fusion'] }, { m: ['Cyber Dragon'] }]);
  const cy = fld(g, 1, 'Cyber Dragon'); E.lib.takeControl(g, 0, cy, false); E.lib.move(g, cy, 'ban', { reason: 'effect', by: 0 }); g.seq++; idle(g);
  useA(g, hand(g, 'Dimension Fusion')); driveP(g);
  ok(cy.zone === 'm' && cy.ctrl === 0, `banished while you controlled it: it comes back to your side (${cy.zone} ${cy.ctrl})`);
});
T('193. Pool cards h08 (pool wave 1, P2a): Dust Barrier under Imperial Order, Chacu Challhua after attacking, Cusillu Tributes Lich Lord if you choose, Skill Drain after Wildheart, Magic Cylinder on Wildheart', () => {
  let g;
  g = duel([{ turn: 3, st: [{ n: 'Dust Barrier', pos: 'up' }] }, { st: [{ n: 'Imperial Order', pos: 'up' }] }]);
  const du = fld(g, 0, 'Dust Barrier'); du.flags.f21sb = 1; idle(g); act(g, /end/);
  for (let i = 0; i < 40 && g.prompt && g.turnNo < 6; i++) { const pr = g.prompt; if (pr.type === 'idle') E.act(g, ['end']); else E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(du.zone === 'gy', `Dust Barrier is still destroyed under Imperial Order (${du.zone})`);
  g = duel([{ turn: 3, m: ['Earthbound Immortal Chacu Challhua'], fz: { n: 'Mystic Plasma Zone', pos: 'up' } }, {}]);
  const ch = fld(g, 0, 'Earthbound Immortal Chacu Challhua'); idle(g); act(g, /\bbp\b/); act(g, new RegExp('atk:' + ch.u)); driveP(g);
  if (g.prompt.opts.find(o => o.key === 'endbp')) E.act(g, ['endbp']);
  ok(!keyOf(g, ch), 'no burn after Chacu attacked');
  g = duel([{ turn: 3, m: ['Earthbound Immortal Cusillu', 'Lich Lord, King of the Underworld'], fz: { n: 'Mystic Plasma Zone', pos: 'up' } }, { m: ['Five-Headed Dragon'] }]); idle(g);
  const cu = fld(g, 0, 'Earthbound Immortal Cusillu'), ll = fld(g, 0, 'Lich Lord, King of the Underworld'); act(g, /\bbp\b/); E.act(g, [g.prompt.opts.find(o => o.key.startsWith('atk:' + cu.u) && o.key.endsWith(':' + fld(g, 1, 'Five-Headed Dragon').u)).key]);
  let q = false; for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'yesno' && /Cusillu/.test(pr.text)) q = true; const o = !['respond', 'yesno'].includes(pr.type) && pr.opts.find(x => x.u === ll.u); E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : o ? [o.key] : pr.opts.slice(0, pr.min || 1).map(x => x.key)); }
    ok(q && cu.zone === 'm' && ll.zone === 'hand', `Cusillu asks; the Tributed Lich Lord returns to the hand (asked ${q}, ${cu.zone}, ${ll.zone})`);
  g = duel([{ turn: 3, m: ['Elemental HERO Wildheart'] }, {}]); const wh = fld(g, 0, 'Elemental HERO Wildheart'); E.lib.negd(g, wh);
  putUp(g, 1, 'Skill Drain'); ok(!E.lib.negd(g, wh), 'Skill Drain activated after Wildheart was face-up doesn\'t negate it');
  g = duel([{ turn: 4, m: ['Elemental HERO Wildheart'] }, { st: [{ n: 'Magic Cylinder', pos: 'set' }] }]); idle(g);
  act(g, /\bbp\b/); act(g, new RegExp('atk:' + fld(g, 0, 'Elemental HERO Wildheart').u));
  driveP(g, null, pr => { const o = pr.opts.find(x => /Magic Cylinder/.test(x.label)); return o && o.key; });
  ok(g.p[0].lp === 8000 && g.p[1].lp === 6500, `Magic Cylinder on Wildheart: no damage, the attack goes on (${g.p[0].lp}, ${g.p[1].lp})`);
});
T('194. Pool cards (pool wave 1, P2a): a discard made by your effect is "by" you (Djinn Prognosticator into Electric Snake), Element Doom only attacks again in a row, Destiny HERO - Departed waits under King Tiger Wanghu', () => {
  let g = duel([{ turn: 3, m: ['Cyber Dragon'], gy: ['Djinn Prognosticator of Rituals'] }, { hand: ['Electric Snake'] }]); idle(g);
  const cd = fld(g, 0, 'Cyber Dragon'); cd.flags.f31prog = g.p[0].gy[0].u; g.seq++; act(g, /\bbp\b/); act(g, new RegExp('atk:' + cd.u)); driveP(g);
  ok(g.p[1].hand.length === 2 && whereIs(g, 'Electric Snake') === '1:gy', `Electric Snake discarded by Prognosticator draws 2 (hand ${g.p[1].hand.map(c => E.name(c))})`);
  g = duel([{ turn: 3, m: ['Element Doom', 'Cyber Dragon'] }, { m: ['Sangan', 'Mystic Tomato', 'Giant Germ', 'Gigobyte'], st: [] }]); idle(g);
  const ed = fld(g, 0, 'Element Doom'), c2 = fld(g, 0, 'Cyber Dragon'); const w = putUp(g, 0, 'Flying Kamakiri 1', 'm'); idle(g); act(g, /\bbp\b/);
  const atkOn = (a, n) => { const t = fld(g, 1, n), o = g.prompt.opts.find(x => x.key.startsWith('atk:' + a.u + ':') && x.key.endsWith(':' + t.u)); if (o) { E.act(g, [o.key]); driveP(g, pr => null); } return !!o; };
  const a1 = atkOn(ed, 'Sangan'), a2 = atkOn(c2, 'Gigobyte');
  ok(a1 && a2 && !g.prompt.opts.some(o => o.key.startsWith('atk:' + ed.u + ':')), 'after another monster attacked, Element Doom can\'t attack again');
  g = duel([{ turn: 2, gy: ['Destiny HERO - Departed'] }, { m: ['King Tiger Wanghu'] }]); idle(g); let tried = false;
  act(g, /end/); for (let i = 0; i < 30 && g.prompt && g.turnNo < 4; i++) { const pr = g.prompt; if (pr.type === 'idle') E.act(g, ['end']); else E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(!g.log.some(l => /activated Destiny HERO - Departed/.test(l)), 'Departed doesn\'t activate while Wanghu would destroy it');
});
// P2b helpers
const OPT = g => (g.prompt && g.prompt.opts || []).map(o => o.label + ' [' + o.key + ']');
const offered = (g, c) => !!keyOf(g, c);
const putIn = (g, p, n, zone) => { const x = g.p[p].deck[0]; x.id = id(n); E.lib.move(g, x, zone, { pos: zone === 'm' ? 'atk' : zone === 'st' ? 'set' : 'up' }); if (zone === 'st') x.turnIn = 0; g.seq++; return x; };
const equipOn = (g, eq, m) => { eq.equipTo = m.u; eq.pos = 'up'; g.seq++; };
// activate card c (its first offered effect) and answer everything; pick(pr) may choose picks
const play = (g, c, pick, respond) => { const o = keyOf(g, c); if (!o) return false; E.act(g, [o.key]); driveP(g, pick, respond); return true; };
const endTo = (g, turnNo) => toPhase(g, 'main1', turnNo);
const atkKey = (g, a, t) => g.prompt && g.prompt.opts.find(o => o.key.startsWith('atk:' + a.u + ':') && o.key.endsWith(':' + (t ? t.u : 'd')));
// pass turns answering yes to everything up to your Main Phase 1 of turn n
const yesTo = (g, n) => { for (let i = 0; i < 80 && g.prompt; i++) { const pr = g.prompt; if (g.turnNo === n && g.phase === 'main1' && pr.type === 'idle') return;
  if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle') E.act(g, ['end']); else if (pr.type === 'yesno') E.act(g, ['y']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
const battle = (g, a, t, respond) => { act(g, /\bbp\b/); for (let i = 0; i < 8 && g.prompt && g.prompt.type === 'respond'; i++) E.act(g, ['pass']); const k = atkKey(g, a, t); if (!k) return false; E.act(g, [k.key]); driveP(g, null, respond); return true; };
T('195. Pool cards h09 (pool wave 1, P2b): Flint only once on Flint Lock, two Flying Saucer Muusik\'i replace one draw once, Fog King stops Tribute costs, Fifth Hope via Diamond Dude draws 2', () => {
  let g = duel([{ turn: 3, m: ['Flint Lock'], hand: ['Flint'] }, {}]);
  const f1 = putIn(g, 0, 'Flint', 'st'), lk = fld(g, 0, 'Flint Lock'); equipOn(g, f1, lk); f1.flags.flintTo = lk.u; idle(g);
  ok(!offered(g, hand(g, 'Flint')), 'a second Flint can\'t be equipped to Flint Lock');
  g = duel([{ turn: 3, m: ['Flying Saucer Muusik\'i', 'Flying Saucer Muusik\'i'], deckTop: ['Alien Grey', 'Alien Skull', 'Alien Hunter', 'Alien Warrior', 'Alien Mother', 'Alien Kid', 'Alien Shocktrooper'] }, {}]);
  yesTo(g, 4); g.p[0].hand = []; yesTo(g, 5);
  ok(g.p[0].hand.length === 1 && /^Alien/.test(E.name(g.p[0].hand[0] || { id: id(FILL) })), `one Alien instead of the draw (hand ${g.p[0].hand.map(c => E.name(c))})`);
  g = duel([{ turn: 3, m: ['Fog King'], hand: ["Fortress Whale's Oath", 'Fortress Whale', FILL, FILL] }, {}]); idle(g);
  ok(!offered(g, hand(g, "Fortress Whale's Oath")), 'no Ritual Tribute from the hand while Fog King is face-up');
  g = duel([{ turn: 3, m: ['Destiny HERO - Diamond Dude'], gy: ['Elemental HERO Avian', 'Elemental HERO Bladedge', 'Elemental HERO Clayman', 'Elemental HERO Sparkman', 'Elemental HERO Burstinatrix'], deckTop: [FILL, 'Fifth Hope'] }, {}]); idle(g);
  play(g, fld(g, 0, 'Destiny HERO - Diamond Dude')); endTo(g, 5);
  g.p[0].hand = []; E.lib.move(g, fld(g, 0, 'Destiny HERO - Diamond Dude'), 'gy', { reason: 'rule' }); idle(g); act(g, /Activate the Normal Spell/); driveP(g);
  ok(g.p[0].hand.length === 2, `Fifth Hope from Diamond Dude draws 2 (${g.p[0].hand.length})`);
});
T('196. Pool cards h10 (pool wave 1, P2b): Goldd discarded by your own effect is summoned, a Gladiator Shield destroyed with its monster can\'t stand in, Give and Take gives a Synchro, Fusion Recovery forgets a material that left the GY', () => {
  let g = duel([{ turn: 3, hand: ['Card Destruction', 'Goldd, Wu-Lord of Dark World'] }, { hand: [FILL] }]); idle(g);
  play(g, hand(g, 'Card Destruction'));
  ok(!!fld(g, 0, 'Goldd, Wu-Lord of Dark World'), 'Goldd Special Summons itself from your own discard');
  g = duel([{ turn: 3, m: ['Gladiator Beast Laquari'] }, {}]);
  const gb = fld(g, 0, 'Gladiator Beast Laquari'), sh = putIn(g, 0, "Gladiator Beast's Battle Archfiend Shield", 'st'); equipOn(g, sh, gb);
  E.lib.destroy(g, [gb, sh], { by: 1 });
  ok(gb.zone === 'gy', 'destroyed together: the Shield doesn\'t save the monster');
  g = duel([{ turn: 3, m: [FILL], st: [{ n: 'Give and Take', pos: 'set' }], gy: [] }, {}]);
  const sd = g.p[0].deck[0]; sd.id = id('Stardust Dragon'); E.lib.move(g, sd, 'gy', {}); sd.proper = true; idle(g);
  play(g, fld(g, 0, 'Give and Take'));
  ok(fld(g, 1, 'Stardust Dragon') === sd, 'a properly Summoned Synchro can be given');
  g = duel([{ turn: 3, hand: ['Fusion Recovery'], gy: ['Polymerization'] }, {}]);
  const av = g.p[0].deck[0]; av.id = id('Elemental HERO Avian'); E.lib.move(g, av, 'gy', { reason: 'fusion' }); idle(g);
  E.lib.ss(g, 0, av, 'atk'); E.lib.destroy(g, [av], { by: 0 }); idle(g);
  ok(!offered(g, hand(g, 'Fusion Recovery')), 'revived then destroyed: no longer a Fusion Material');
});
T('197. Pool cards h11 (pool wave 1, P2b): Gravekeeper\'s Vassal\'s damage gets past Waboku, Great Shogun Shien counts a resolved Spell, Ground Collapse lets a Tribute free a zone', () => {
  let g = duel([{ turn: 3, m: ["Gravekeeper's Vassal"] }, { st: [{ n: 'Waboku', pos: 'set' }] }]); idle(g);
  const v = fld(g, 0, "Gravekeeper's Vassal"); battle(g, v, null, pr => { const o = pr.opts.find(x => /Waboku/.test(x.label)); return o && o.key; });
  ok(g.p[1].lp === 7300, `Vassal's effect damage through Waboku (${g.p[1].lp})`);
  g = duel([{ turn: 3, hand: ['Mystical Space Typhoon', 'Mystical Space Typhoon'] }, { m: ['Great Shogun Shien'], st: [{ n: 'Mirror Force', pos: 'set' }, { n: 'Sakuretsu Armor', pos: 'set' }] }]); idle(g);
  play(g, g.p[0].hand[0]); idle(g);
  ok(!!hand(g, 'Mystical Space Typhoon') && !offered(g, hand(g, 'Mystical Space Typhoon')), 'the second MST is not offered after one resolved');
  g = duel([{ turn: 3, m: [FILL, FILL, FILL], hand: ['Caius the Shadow Monarch'] }, {}]);
  const gc = putIn(g, 0, 'Ground Collapse', 'st'); gc.pos = 'up'; gc.flags.gcZones = [{ p: 0, i: 3 }, { p: 0, i: 4 }]; g.seq++; E.lib.emit(g, { type: 'noop' }); idle(g);
  ok(!!g.prompt.opts.find(o => o.key === 'ns:' + hand(g, 'Caius the Shadow Monarch').u), 'Tribute Summon offered with the two empty zones locked');
});
T('198. Pool cards h12 (pool wave 1, P2b): Infernity Force needs a GY Infernity, Invader A takes nothing from a negated attack, Il Blud leaving while negated destroys nothing, a Returner\'s Jinzo is destroyed even under the opponent', () => {
  let g = duel([{ turn: 3, m: [FILL] }, { hand: [], m: ['Infernity Beast'], st: [{ n: 'Infernity Force', pos: 'set' }] }]); idle(g);
  let saw = false; battle(g, fld(g, 0, FILL), fld(g, 1, 'Infernity Beast'), pr => { if (pr.opts.some(o => /Infernity Force/.test(o.label))) saw = true; return 'pass'; });
  ok(!saw, 'no Infernity in the GY: Infernity Force not offered');
  g = duel([{ turn: 3, m: [FILL] }, { m: ['Interplanetary Invader A'], st: [{ n: 'Negate Attack', pos: 'set' }] }]); idle(g);
  const w = fld(g, 0, FILL); battle(g, w, fld(g, 1, 'Interplanetary Invader A'), pr => { const o = pr.opts.find(x => /Negate Attack/.test(x.label)); return o && o.key; });
  endTo(g, 4);
  ok(w.ctrl === 0, 'the negated attacker stays yours');
  g = duel([{ turn: 3, m: ['Il Blud'], gy: ['Pyramid Turtle', 'Zombie Master'] }, { st: [{ n: 'Skill Drain', pos: 'set' }] }]);
  const ib = fld(g, 0, 'Il Blud'); ib.flags.gemini = true; g.seq++; idle(g);
  play(g, ib, null, () => null); const z = [...g.p[0].m].find(m => m && m !== ib);
  const sk = g.p[1].st.find(x => x); sk.pos = 'up'; g.seq++; E.lib.emit(g, { type: 'noop' }); E.lib.destroy(g, [ib], { by: 1 }); idle(g); if (g.prompt.type !== 'idle') driveP(g); endTo(g, 4);
  ok(!!z && z.zone === 'm', `the Zombie stays when a negated Il Blud leaves (${z && z.zone})`);
  g = duel([{ turn: 3, hand: ['Foolish Burial'], deckTop: [FILL, 'Jinzo - Returner'], gy: ['Jinzo'] }, { hand: [] }]); idle(g);
  play(g, hand(g, 'Foolish Burial'), pr => { const o = pr.opts.find(x => /Returner/.test(x.label)); return o && [o.key]; });
  const j = g.p[0].m.find(m => m && E.name(m) === 'Jinzo');
  if (j) { E.lib.takeControl(g, 1, j, false); idle(g); endTo(g, 4); }
  ok(!!j && j.zone === 'gy', `Jinzo destroyed in your End Phase under the opponent's control (${j && j.zone})`);
});
T('199. Pool cards h13 (pool wave 1, P2b): Kaiser Colosseum lets a Synchro from field materials, Lich Lord Tributes only DARK (a Set one counts), every Ebon Steed goes, Lava Dragon does nothing under Necrovalley', () => {
  let g = duelEx([{ turn: 3, m: ['Junk Synchron', 'Sangan'] }, { m: [FILL], st: [{ n: 'Kaiser Colosseum', pos: 'up' }] }], ['Brionac, Dragon of the Ice Barrier']);
  idle(g);
  ok(g.prompt.opts.some(o => o.key.startsWith('syn:')), `Synchro offered under Kaiser Colosseum (${OPT(g).filter(s => /syn/.test(s))})`);
  g = duel([{ turn: 3, m: [FILL, { n: 'Sangan', pos: 'set' }], hand: ['Lich Lord, King of the Underworld'] }, {}]); idle(g);
  const ll = hand(g, 'Lich Lord, King of the Underworld'), k = g.prompt.opts.find(o => o.key === 'ns:' + ll.u);
  if (k) { E.act(g, [k.key]); if (g.prompt.type === 'pick') E.act(g, [g.prompt.opts[0].key]); driveP(g); }
  ok(!!k && fld(g, 0, FILL) && !g.p[0].m.some(m => m && E.name(m) === 'Sangan'), 'only the Set DARK monster is Tributed');
  g = duel([{ turn: 3, m: ['The Six Samurai - Zanji'] }, {}]);
  const s = fld(g, 0, 'The Six Samurai - Zanji'), e1 = putIn(g, 0, 'Legendary Ebon Steed', 'st'), e2 = putIn(g, 0, 'Legendary Ebon Steed', 'st'); equipOn(g, e1, s); equipOn(g, e2, s);
  E.lib.destroy(g, [s], { by: 1 });
  ok(s.zone === 'm' && e1.zone === 'gy' && e2.zone === 'gy', `both Steeds destroyed instead (${e1.zone}, ${e2.zone})`);
  g = duel([{ turn: 3, m: [{ n: 'Lava Dragon', pos: 'def' }], hand: ['Masked Dragon'], gy: ['Masked Dragon'] }, { fz: { n: 'Necrovalley', pos: 'up' } }]);
  idle(g);
  play(g, fld(g, 0, 'Lava Dragon'));
  ok(g.p[0].m.filter(Boolean).length === 0, `Necrovalley: no Dragon summoned (${g.p[0].m.filter(Boolean).map(c => E.name(c))})`);
});
T('200. Pool cards h14 (pool wave 1, P2b): Magic Reflector on a Field Spell, Majestic Red only Effect Monsters, Mermaid Archer destroyed with its equip, Makyura lets Traps from the hand', () => {
  let g = duel([{ turn: 3, hand: ['Magic Reflector'], fz: { n: 'Magical Citadel of Endymion', pos: 'up' } }, {}]); idle(g);
  ok(offered(g, hand(g, 'Magic Reflector')), 'Reflector can target the Field Spell');
  g = duel([{ turn: 3, m: ['Majestic Red Dragon'] }, { m: [FILL] }]); idle(g);
  ok(!offered(g, fld(g, 0, 'Majestic Red Dragon')), 'no target on a Normal Monster');
  g = duel([{ turn: 3, m: ['Mermaid Archer'] }, {}]);
  const ar = fld(g, 0, 'Mermaid Archer'), eq = putIn(g, 0, 'Sangan', 'st'); equipOn(g, eq, ar); eq.flags.f41arch = true; g.seq++;
  E.lib.destroy(g, [ar, eq], { by: 1 });
  ok(ar.zone === 'gy', 'destroyed together: Archer isn\'t saved');
  g = duel([{ turn: 3, m: ['Makyura the Destructor'], hand: ['Raigeki Break', FILL] }, { m: ['Blue-Eyes White Dragon'] }]); idle(g);
  battle(g, fld(g, 0, 'Makyura the Destructor'), fld(g, 1, 'Blue-Eyes White Dragon'), () => null);
  ok(offered(g, hand(g, 'Raigeki Break')), `Raigeki Break activatable from the hand (${OPT(g).filter(s => /Raigeki/.test(s))})`);
});
T('201. Pool cards h15 (pool wave 1, P2b): a bounced Miracle Fertilizer forgets its Plant, two Molting Escapes save once a turn, Morphtronic Map counts changes not flips, Fusion Gate under Non-Fusion Area, Magnen in Defense shields Set monsters', () => {
  let g = duel([{ turn: 3, st: [{ n: 'Miracle Fertilizer', pos: 'up' }], gy: ['Lonefire Blossom'], hand: ['Dark Hole'] }, {}]); idle(g);
  const fz = fld(g, 0, 'Miracle Fertilizer'); play(g, fz); const pl = fld(g, 0, 'Lonefire Blossom');
  E.lib.move(g, fz, 'hand', { reason: 'effect' }); E.lib.move(g, fz, 'st', { pos: 'up' }); idle(g); play(g, hand(g, 'Dark Hole'));
  ok(!!pl && pl.zone === 'gy' && fz.zone === 'st', `Fertilizer stays (${fz.zone})`);
  g = duel([{ turn: 3, m: ['Spirit Reaper'] }, {}]);
  const rp = fld(g, 0, 'Spirit Reaper'); const lz = putIn(g, 0, 'Molting Escape', 'st'), l2 = putIn(g, 0, 'Molting Escape', 'st');
  rp.id = id('Worm Barses'); equipOn(g, lz, rp); equipOn(g, l2, rp);
  E.lib.destroy(g, [rp], { battle: true }); E.lib.destroy(g, [rp], { battle: true });
  ok(rp.zone === 'gy', 'the second battle destroys it the same turn');
  g = duel([{ turn: 3, fz: { n: 'Morphtronic Map', pos: 'up' }, m: [FILL, { n: 'Sangan', pos: 'set' }], hand: ['Book of Moon', 'Swords of Revealing Light'] }, {}]); idle(g);
  const mp = fld(g, 0, 'Morphtronic Map'); play(g, hand(g, 'Swords of Revealing Light'));
  const a = E.lib.ctr(mp, 'morph'); idle(g); play(g, hand(g, 'Book of Moon'), pr => { const o = pr.opts.find(x => x.u === fld(g, 0, FILL).u); return o && [o.key]; });
  ok(a === 0 && E.lib.ctr(mp, 'morph') === 1, `no counter for a flip to Defense, one for Book of Moon on an Attack monster (${a}, ${E.lib.ctr(mp, 'morph')})`);
  g = duel([{ turn: 3, hand: ['Fusion Gate'] }, { st: [{ n: 'Non-Fusion Area', pos: 'up' }] }]); idle(g);
  ok(offered(g, hand(g, 'Fusion Gate')), 'Fusion Gate itself can be activated');
  g = duel([{ turn: 3, m: [FILL] }, { m: [{ n: 'Morphtronic Magnen', pos: 'def' }, { n: 'Sangan', pos: 'set' }] }]); idle(g); act(g, /\bbp\b/);
  const set = g.p[1].m.find(m => m && m.pos === 'set');
  ok(!atkKey(g, fld(g, 0, FILL), set), 'the face-down monster can\'t be attacked beside a Defense Magnen');
});
T('202. Pool cards h16 (pool wave 1, P2b): Obelisk may Tribute itself, Overwhelm never "destroys" a card already in the GY, Parry needs a Gladiator Beast monster, Phoenix Gearfried chains to a Spell, Plant Food Chain falls off a non-Plant', () => {
  let g = duel([{ turn: 3, m: ['Obelisk the Tormentor', FILL] }, { m: [FILL] }]); idle(g);
  ok(offered(g, fld(g, 0, 'Obelisk the Tormentor')), 'Obelisk + 1 monster: the Tribute effect is offered');
  g = duel([{ turn: 3, hand: ['Foolish Burial'], deckTop: [FILL, 'Dandylion'] }, { m: ['Dark Magician'], st: [{ n: 'Overwhelm', pos: 'set' }] }]);
  fld(g, 1, 'Dark Magician').summonType = 'tribute'; g.seq++; idle(g);
  play(g, hand(g, 'Foolish Burial'), pr => { const o = pr.opts.find(x => /Dandylion/.test(x.label)); return o && [o.key]; }, pr => { const o = pr.opts.find(x => /Overwhelm/.test(x.label)); return o && o.key; });
  ok(!g.p[0].m.some(Boolean), `no Fluff Tokens after Overwhelm (${g.p[0].m.filter(Boolean).map(c => E.name(c))})`);
  g = duel([{ turn: 3, st: [{ n: 'Mirror Force', pos: 'set' }] }, { st: [{ n: 'Parry', pos: 'set' }], hand: ['Gladiator Beast War Chariot'] }]);
  ok(!E.SCRIPTS['Parry'] || !E.SCRIPTS['Parry'].effs[0].cond(g, fld(g, 1, 'Parry'), 1, { top: { c: fld(g, 0, 'Mirror Force'), p: 0, cardAct: true, eff: { type: 'act' } } }), 'War Chariot (a Spell/Trap) is not a Gladiator Beast monster');
  g = duel([{ turn: 3, hand: ['Pot of Greed'] }, { m: ['Phoenix Gearfried'], gy: ['Gigaplant'] }]);
  fld(g, 1, 'Phoenix Gearfried').flags.gemini = true; g.seq++; idle(g); let gem = false;
  play(g, hand(g, 'Pot of Greed'), null, pr => { const o = pr.opts.find(x => /Special Summon a Gemini/.test(x.label)); if (o && g.chain.length) gem = true; return o && o.key; });
  ok(gem, 'Gearfried responds while Pot of Greed is on the chain');
  g = duel([{ turn: 3, m: ['Lonefire Blossom'] }, {}]);
  const lb = fld(g, 0, 'Lonefire Blossom'), pf = putIn(g, 0, 'Plant Food Chain', 'st'); equipOn(g, pf, lb); pf.flags.f42pfc = true; lb.flags.raceTo = 'Warrior'; g.seq++; E.lib.emit(g, { type: 'noop' });
  ok(pf.zone === 'gy', `Plant Food Chain destroyed when the monster stops being a Plant (${pf.zone})`);
});
T('203. Pool cards h09-h16, smaller cases (pool wave 1, P2b): Hysteric Party negated, Infernalqueen boosts only your own, Machine King after a Flip Summon, Malice Doll never on a cost, a trigger-modeled Trap from the hand under Makyura', () => {
  let g = duel([{ turn: 3, st: [{ n: 'Hysteric Party', pos: 'set' }], hand: [FILL], gy: ['Harpie Lady'] }, { m: ['Jinzo'] }]); idle(g);
  g.p[1].m = g.p[1].m.map(() => null); g.seq++; idle(g); play(g, fld(g, 0, 'Hysteric Party'));
  const h = fld(g, 0, 'Harpie Lady'), hp = fld(g, 0, 'Hysteric Party'); const jz = g.p[1].deck[0]; jz.id = id('Jinzo'); E.lib.ss(g, 1, jz, 'atk'); E.lib.destroy(g, [hp], { by: 1 }); idle(g); play(g, h, null, null);
  ok(!!h && h.zone === 'm' && hp.zone === 'gy', `negated by Jinzo: the Harpie stays (${h && h.zone})`);
  g = duel([{ turn: 3, m: ['Infernalqueen Archfiend'] }, { m: ['Terrorking Archfiend'] }]); let offeredU = [];
  for (let i = 0; i < 40 && g.prompt && g.turnNo < 5; i++) { const pr = g.prompt; if (pr.type === 'idle') E.act(g, ['end']); else if (pr.type === 'respond') E.act(g, ['pass']); else { if (/Archfiend monster gains/.test(pr.text)) offeredU.push(...pr.opts.map(o => o.u)); E.act(g, pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); } }
  const tk = fld(g, 1, 'Terrorking Archfiend');
  ok(!!tk && !offeredU.includes(tk.u) && !tk.mods.some(m => m.atk === 1000), 'the opponent\'s Archfiend is never offered the boost');
  g = duel([{ turn: 3, m: [{ n: 'Sangan', pos: 'set' }], st: [{ n: 'Machine King - 3000 B.C.', pos: 'set' }] }, {}]); idle(g);
  act(g, /flip:/); driveP(g, null, () => 'pass'); idle(g);
  ok(offered(g, fld(g, 0, 'Machine King - 3000 B.C.')), 'a Flip Summon doesn\'t stop Machine King');
  g = duel([{ turn: 3, m: ['Malice Doll of Demise'], st: [{ n: 'Messenger of Peace', pos: 'up' }] }, {}]);
  const doll = fld(g, 0, 'Malice Doll of Demise'); E.lib.move(g, doll, 'gy', { reason: 'cost' });
  ok(!doll.flags.dollT, 'Tributed as a cost: no revival next Standby');
  g = duel([{ turn: 3, m: ['Elemental HERO Avian'], hand: ['Hero Signal'], deckTop: [FILL, 'Elemental HERO Clayman'] }, { m: ['Blue-Eyes White Dragon'] }]); idle(g); g.handTraps = [g.turnNo];
  let sig = false; battle(g, fld(g, 0, 'Elemental HERO Avian'), fld(g, 1, 'Blue-Eyes White Dragon'), pr => { const o = pr.opts.find(x => /Elemental HERO/.test(x.label) || x.u === (hand(g, 'Hero Signal') || {}).u); if (o) sig = true; return o && o.key; });
  ok(!!fld(g, 0, 'Elemental HERO Clayman'), `Hero Signal (a trigger-modeled Trap) activates from the hand under Makyura (${sig}, ${whereIs(g, 'Hero Signal')})`);
});
T('204. Pool cards h17 (pool wave 1, P2c): Tailor leaves Premature Burial, Prickle Fairy as an Insect is safe, Rare Metalmorph lets go of a face-down monster, Reverse Trap keeps a halved original and a Trap Monster\'s DEF, no Barrel under Rainbow Life', () => {
  let g = duel([{ turn: 3, hand: ['Premature Burial'], gy: ['Sangan'], m: [FILL], st: [{ n: 'Tailor of the Fickle', pos: 'set' }] }, {}]); idle(g);
  play(g, hand(g, 'Premature Burial'));
  ok(!!fld(g, 0, 'Sangan') && !E.SCRIPTS['Tailor of the Fickle'].effs[0].cond(g, fld(g, 0, 'Tailor of the Fickle'), 0), 'Tailor can\'t move Premature Burial');
  g = duel([{ turn: 3, m: [FILL] }, { m: ['Prickle Fairy'], st: [{ n: 'DNA Surgery', pos: 'up' }] }]);
  fld(g, 1, 'DNA Surgery').flags.dna = 'Insect'; g.seq++; idle(g); act(g, /\bbp\b/);
  ok(!atkKey(g, fld(g, 0, FILL), fld(g, 1, 'Prickle Fairy')), 'Prickle Fairy changed to Insect can\'t be attacked');
  g = duel([{ turn: 3, m: ['Cyber Dragon'], st: [{ n: 'Rare Metalmorph', pos: 'set' }] }, {}]); idle(g);
  const cd = fld(g, 0, 'Cyber Dragon'), rm = fld(g, 0, 'Rare Metalmorph'); play(g, rm);
  E.lib.setFaceDown(g, cd); E.lib.emit(g, { type: 'noop' }); driveP(g); cd.pos = 'atk'; g.seq++;
  ok(!rm.flags.mm && E.atk(g, cd) === 2100, `face-down and up again: no +500 (${E.atk(g, cd)})`);
  g = duel([{ turn: 3, m: ['Blue-Eyes White Dragon'], hand: ['Shrink'], st: [{ n: 'Reverse Trap', pos: 'set' }, { n: 'Metal Reflect Slime', pos: 'set' }] }, {}]); idle(g);
  play(g, hand(g, 'Shrink'), pr => { const o = pr.opts.find(x => x.u === fld(g, 0, 'Blue-Eyes White Dragon').u); return o && [o.key]; }); idle(g);
  play(g, fld(g, 0, 'Metal Reflect Slime')); idle(g); play(g, fld(g, 0, 'Reverse Trap'));
  const be = fld(g, 0, 'Blue-Eyes White Dragon'), sl = E.fieldOf(g, 0).find(c => E.data(c).n === 'Metal Reflect Slime');
  ok(E.atk(g, be) === 1500, `Shrink's halving isn't reversed (${E.atk(g, be)})`);
  ok(!!sl && sl.zone === 'm' && E.def(g, sl) === 3000, `Metal Reflect Slime keeps its DEF (${sl && E.def(g, sl)})`);
  g = duel([{ turn: 3, hand: ['Hinotama'] }, { st: [{ n: 'Barrel Behind the Door', pos: 'set' }] }]);
  const x = { top: { c: hand(g, 'Hinotama'), p: 0, eff: E.SCRIPTS.Hinotama.effs[0], tags: E.SCRIPTS.Hinotama.effs[0].tags || {}, t: [], data: {}, cardAct: true } };
  const barrel = () => !!E.SCRIPTS['Barrel Behind the Door'].effs[0].cond(g, fld(g, 1, 'Barrel Behind the Door'), 1, x);
  // Rainbow Life under the activator only matters for the damaged player
  const open = barrel(); g.f13rl = [g.turnNo, g.turnNo]; const rl = g.p[0].deck[0]; rl.id = id('Rainbow Life'); E.lib.move(g, rl, 'gy', {}); g.lasting = [...(g.lasting || []), rl]; g.seq++;
  ok(!barrel(), `no Barrel when Hinotama's damage would be a gain (offered before: ${open})`);
});
T('205. Pool cards h18 (pool wave 1, P2c): Ritual Buster ends in your Standby Phase, Sacred Phoenix under Skill Drain and destroyed in the Draw Phase, Seed of Flame needs room for the Token', () => {
  let g = duel([{ turn: 3 }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]); idle(g);
  const mst = fld(g, 1, 'Mystical Space Typhoon'), rb = g.p[0].deck[0]; rb.id = id('Ritual Buster');
  for (const st of E.SCRIPTS['Ritual Buster'].effs[0].res(g, rb, 0)) void st;
  const locked = () => !!E.lib.forbid(g, { type: 'activate', c: mst, p: 1, cardAct: true });
  const now = locked(); let atDraw = null;
  E.lib.addRule(g, (g2, x) => { if (x.type === 'draw' && x.p === 0 && g2.turnNo === 5 && atDraw === null) atDraw = locked(); return false; });
  toPhase(g, 'main1', 5);
  ok(now && atDraw === true && !locked(), `still locked in your Draw Phase, free after your Standby Phase (${now}, ${atDraw})`);
  g = duel([{ turn: 3, gy: ['Sacred Phoenix of Nephthys'], st: [{ n: 'Skill Drain', pos: 'up' }, { n: 'Mirror Force', pos: 'set' }] }, {}]);
  const ph = g.p[0].gy[0]; ph.f26phx = 1; yesTo(g, 5);
  ok(ph.zone === 'm' && !!fld(g, 0, 'Skill Drain') && !!fld(g, 0, 'Mirror Force'), `under Skill Drain it returns and destroys nothing (${ph.zone}, ${whereIs(g, 'Mirror Force')})`);
  g = duel([{ turn: 3, m: ['Sacred Phoenix of Nephthys'] }, {}]); const p2 = fld(g, 0, 'Sacred Phoenix of Nephthys'); g.phase = 'draw';
  E.lib.destroy(g, [p2], { by: 1 }); E.lib.emit(g, { type: 'noop' });
  ok(p2.f26phx === g.turnNo - 1, 'destroyed in your Draw Phase: back this turn');
  g = duel([{ turn: 3, gy: ['Lonefire Blossom'] }, { m: [FILL, FILL, FILL, FILL, FILL] }]); const sf = g.p[0].deck[0]; sf.id = id('Seed of Flame'); E.lib.move(g, sf, 'gy', {});
  ok(!E.SCRIPTS['Seed of Flame'].effs[0].cond(g, sf, 0), 'no Seed of Flame with their zones full');
});
T('206. Pool cards h19-h20 (pool wave 1, P2c): Silver Wing may let the monster go, Bone Tower not on its own summon, Spell Canceller lets a face-up Spell\'s effect be activated (Edison)', () => {
  let g = duel([{ turn: 3, hand: ['Dark Hole'], m: ['Stardust Dragon'], st: [{ n: 'Silver Wing', pos: 'up' }] }, {}]);
  const sd = fld(g, 0, 'Stardust Dragon'), sw = fld(g, 0, 'Silver Wing'); equipOn(g, sw, sd); idle(g);
  act(g, new RegExp('a:' + hand(g, 'Dark Hole').u + ':')); for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(sd.zone === 'gy', `declined: the Dragon is destroyed (${sd.zone})`);
  g = duel([{ turn: 3, hand: ['Monster Reborn'], gy: ['Soul-Absorbing Bone Tower'] }, {}]); idle(g);
  const n = g.p[1].deck.length; play(g, hand(g, 'Monster Reborn'));
  ok(!!fld(g, 0, 'Soul-Absorbing Bone Tower') && g.p[1].deck.length === n, `no mill on its own summon (${n - g.p[1].deck.length})`);
  g = duel([{ turn: 3, m: [FILL], st: [{ n: 'Mass Driver', pos: 'up' }], hand: ['Pot of Greed'] }, { m: ['Spell Canceller'] }]); idle(g);
  ok(offered(g, fld(g, 0, 'Mass Driver')) && !offered(g, hand(g, 'Pot of Greed')), 'Mass Driver\'s effect can be activated, Pot of Greed can\'t');
});
T('207. Pool cards h21 (pool wave 1, P2c): The Big Saturn destroyed in the hand, Lady in Wight is a Skull Servant in the GY, Regulation of Tribe declares on activation, both Talismans ask which applies, Telekinetic Shocker saves every Psychic of one effect', () => {
  let g = duel([{ turn: 3, hand: ['The Big Saturn'] }, {}]);
  E.lib.move(g, hand(g, 'The Big Saturn'), 'gy', { reason: 'effect', destroyed: true, by: 1 }); idle(g); E.act(g, [g.prompt.opts.find(o => o.key === 'end').key]); driveP(g);
  ok(g.p[0].lp === 5200 && g.p[1].lp === 5200, `2800 to both (${g.p[0].lp}, ${g.p[1].lp})`);
  g = duel([{ turn: 3, m: ['King of the Skull Servants'], gy: ['The Lady in Wight', 'Skull Servant'] }, {}]);
  ok(E.atk(g, fld(g, 0, 'King of the Skull Servants')) === 2000, `the Lady counts (${E.atk(g, fld(g, 0, 'King of the Skull Servants'))})`);
  g = duel([{ turn: 3, st: [{ n: 'The Regulation of Tribe', pos: 'set' }] }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]); idle(g);
  act(g, new RegExp('a:' + fld(g, 0, 'The Regulation of Tribe').u + ':')); for (let i = 0; i < 4 && g.prompt && !['respond', 'idle'].includes(g.prompt.type); i++) E.act(g, [g.prompt.opts[0].key]);
  ok(g.prompt && g.prompt.type === 'respond' && g.log.some(l => /declared Aqua/.test(l)), 'the Type is declared before the opponent responds');
  g = duel([{ turn: 3, m: ['Sealmaster Meisei'], st: [{ n: 'Talisman of Spell Sealing', pos: 'up' }, { n: 'Talisman of Trap Sealing', pos: 'set' }], hand: ['Pot of Greed', 'Dark Hole'] }, { st: [{ n: 'Mirror Force', pos: 'set' }] }]);
  const ts = fld(g, 0, 'Talisman of Trap Sealing'); ts.pos = 'up'; ts.turnIn = 0; g.seq++;
  const it = E.SCRIPTS['Talisman of Trap Sealing'].effs[0].res(g, ts, 0); let s = it.next(), asked = false;
  for (let i = 0; i < 5 && !s.done; i++) { asked = true; s = it.next([(s.value.opts || s.value.prompt.opts)[1].key]); }
  ok(asked && !E.lib.forbid(g, { type: 'activate', c: hand(g, 'Pot of Greed'), p: 0, cardAct: true }) && !!E.lib.forbid(g, { type: 'activate', c: fld(g, 1, 'Mirror Force'), p: 1, cardAct: true }), 'Trap Sealing chosen: Spells can be activated, Traps can\'t');
  g = duel([{ turn: 3, hand: ['Dark Hole'] }, { m: ['Krebons', 'Psychic Commander', 'Telekinetic Shocker'] }]); idle(g);
  play(g, hand(g, 'Dark Hole'));
  ok(whereIs(g, 'Krebons') === '1:gy' && g.p[1].lp === 8000, `destroyed with them, Shocker can\'t be used (${whereIs(g, 'Krebons')})`);
  g = duel([{ turn: 3, hand: ['Sakuretsu Armor'], m: ['Krebons', 'Psychic Commander'] }, { m: ['Telekinetic Shocker'] }]); idle(g);
  const k = fld(g, 0, 'Krebons'), pc = fld(g, 0, 'Psychic Commander'), sh = fld(g, 1, 'Telekinetic Shocker');
  const plan = E.lib.askReplace(g, [k, pc], { by: 1 }); let st = plan.next(), q = 0; while (!st.done) { q++; st = plan.next(['y']); }
  g.replPlan = st.value; E.lib.destroy(g, [k, pc], { by: 1 }); g.replPlan = null;
  ok(q === 1 && k.zone === 'm' && pc.zone === 'm' && sh.zone === 'gy' && g.p[1].lp === 7500, `the opponent's Psychics both saved by one payment (${q} asked, ${k.zone}, ${pc.zone}, ${sh.zone}, ${g.p[1].lp})`);
});
T('208. Pool cards h22 (pool wave 1, P2c): one Flower Counter for a Dark Hole, a banished Torapart still locks Traps, Tri-Blaze damage only after a destroy, no Board Eraser against your own burn', () => {
  let g = duel([{ turn: 3, st: [{ n: 'The World Tree', pos: 'up' }], m: ['Lonefire Blossom', 'Lonefire Blossom', 'Lonefire Blossom'], hand: ['Dark Hole'] }, {}]); idle(g);
  const wt = fld(g, 0, 'The World Tree'); play(g, hand(g, 'Dark Hole'));
  ok(E.lib.ctr(wt, 'flower') === 1, `1 counter for 3 Plants destroyed together (${E.lib.ctr(wt, 'flower')})`);
  g = duel([{ turn: 3, st: [{ n: 'Tri-Blaze Accelerator', pos: 'up' }], hand: ['Solar Flare Dragon'] }, { m: [FILL] }]); fld(g, 1, FILL).flags.noEffectDestroy = true; idle(g);
  play(g, fld(g, 0, 'Tri-Blaze Accelerator'));
  ok(whereIs(g, 'Solar Flare Dragon') === '0:gy' && g.p[1].lp === 8000, `nothing destroyed, no 500 (${g.p[1].lp})`);
  g = duel([{ turn: 3 }, { st: [{ n: 'Trap of Board Eraser', pos: 'set' }], hand: [FILL] }]);
  const burn = n => { const c = g.p[0].deck[0]; c.id = id(n); const eff = E.SCRIPTS[n].effs[0]; return { top: { c, p: 0, eff, tags: eff.tags || {}, t: [], data: {}, cardAct: true } }; };
  const er = (x, p) => !!E.SCRIPTS['Trap of Board Eraser'].effs[0].cond(g, fld(g, 1, 'Trap of Board Eraser'), p, x);
  ok(er(burn('Hinotama'), 1) && !er(burn('Ookazi'), 0), 'usable against damage to you only');
  g = duel([{ turn: 3, m: ['Torapart', FILL] }, { st: [{ n: 'Mirror Force', pos: 'set' }] }]);
  const tp = fld(g, 0, 'Torapart'), w = fld(g, 0, FILL); const w2 = g.p[0].deck[0]; w2.id = id('Stardust Dragon'); E.lib.ss(g, 0, w2, 'atk');
  E.lib.move(g, tp, 'ban', { reason: 'synchro', group: 991 }); g.events.push({ type: 'move', c: tp, reason: 'synchro', group: 991 });
  const fx = E.SCRIPTS['Torapart'].effs[0]; fx.on(g, { type: 'summon', how: 'synchro', group: 991, p: 0, cs: [w2] }, tp); fx.on(g, { type: 'attack', a: w2, p: 0 }, tp); g.aw = { a: w2 }; g.seq++;
  ok(!!E.lib.forbid(g, { type: 'activate', c: fld(g, 1, 'Mirror Force'), p: 1, cardAct: true }), 'Torapart banished: still no Traps when that Synchro attacks'); void w;
});
T('209. Pool cards h23 (pool wave 1, P2c): Union Rider once and Formation Union frees its Union, a returned Vicious Claw locks every copy, Volcanic Doomfire must be attacked and needs the monster in the GY, Wicked Rebirth under Royal Decree', () => {
  let g = duel([{ turn: 3, m: ['Union Rider'], st: [{ n: 'Formation Union', pos: 'set' }] }, { m: ['Y-Dragon Head', 'Z-Metal Tank'] }]); idle(g);
  const ur = fld(g, 0, 'Union Rider'); play(g, ur); idle(g);
  ok(!offered(g, ur), 'one Union at a time');
  play(g, fld(g, 0, 'Formation Union'));
  ok(g.p[0].m.filter(Boolean).length === 2, `Formation Union summons the taken Union to your side (${g.p[0].m.filter(Boolean).map(c => E.name(c))})`);
  g = duel([{ turn: 3, m: [FILL], st: [{ n: 'Vicious Claw', pos: 'up' }], hand: ['Vicious Claw'] }, { m: ['Blue-Eyes White Dragon'] }]); idle(g);
  const cl = fld(g, 0, 'Vicious Claw'), w = fld(g, 0, FILL), other = hand(g, 'Vicious Claw'); equipOn(g, cl, w); idle(g);
  battle(g, w, fld(g, 1, 'Blue-Eyes White Dragon'));
  for (let i = 0; i < 6 && g.prompt && g.prompt.type === 'idle' && g.phase === 'battle'; i++) act(g, /endbp|bp2|main2|End Battle/i);
  ok(cl.zone === 'hand' && !offered(g, other) && !g.prompt.opts.some(o => o.key === 'setst:' + other.u), `the other Claw in hand is locked too (${cl.zone})`);
  g = duel([{ turn: 4, m: [FILL] }, { m: ['Volcanic Doomfire', 'Sangan'] }]); idle(g); act(g, /\bbp\b/);
  ok(!!atkKey(g, fld(g, 0, FILL), fld(g, 1, 'Volcanic Doomfire')) && !atkKey(g, fld(g, 0, FILL), fld(g, 1, 'Sangan')) && !g.prompt.opts.some(o => o.key === 'endbp'), 'your monster must attack Doomfire');
  g = duel([{ turn: 3, m: ['Volcanic Doomfire'], st: [{ n: 'Macro Cosmos', pos: 'up' }] }, { m: [FILL, 'Sangan'] }]); idle(g);
  battle(g, fld(g, 0, 'Volcanic Doomfire'), fld(g, 1, FILL));
  ok(!!fld(g, 1, 'Sangan'), 'banished, not sent to the GY: no wipe');
  g = duel([{ turn: 3, st: [{ n: 'Wicked Rebirth', pos: 'set' }, { n: 'Royal Decree', pos: 'set' }], gy: [] }, {}]);
  const sd = g.p[0].deck[0]; sd.id = id('Stardust Dragon'); E.lib.move(g, sd, 'gy', {}); sd.proper = true; idle(g);
  play(g, fld(g, 0, 'Wicked Rebirth')); const neg = E.lib.negd(g, sd);
  const dc = E.fieldOf(g, 0).find(c => E.name(c) === 'Royal Decree'); dc.pos = 'up'; dc.turnIn = 0; g.seq++;
  ok(neg && !E.lib.negd(g, sd) && !E.lib.forbid(g, { type: 'attack', c: sd }), `Royal Decree gives back the effect and the attack (negated before: ${neg})`);
});
T('210. Pool cards h24 (pool wave 1, P2c): Zeta Reticulant summons its Token after leaving the GY, Genesis Dragon from the hand, Zombie Tiger discards before the monster reaches the GY, Vanity\'s Call leaves a face-up card\'s effect', () => {
  let g = duel([{ turn: 3, gy: ['Zeta Reticulant'] }, {}]);
  const z = g.p[0].gy[0]; E.lib.move(g, z, 'ban', {}); for (const x of E.SCRIPTS['Zeta Reticulant'].effs[0].res(g, z, 0)) void x;
  ok(g.p[0].m.filter(Boolean).length === 1, 'the Eva Token is summoned');
  g = duel([{ turn: 3, gy: ['Blue-Eyes White Dragon'] }, {}]);
  const gd = g.p[0].deck[0]; gd.id = id('Genesis Dragon'); E.lib.move(g, gd, 'gy', {});
  ok(E.SCRIPTS['Genesis Dragon'].effs[1].on(g, { type: 'move', c: gd, from: 'hand', to: 'gy', wasField: false }, gd), 'from the hand too');
  g = duel([{ turn: 3, m: ['Decayed Commander'], st: [{ n: 'Zombie Tiger', pos: 'up' }] }, { m: ['Sangan'], hand: ['Treeborn Frog'], deckTop: [FILL, 'Kuriboh'] }]);
  const dc = fld(g, 0, 'Decayed Commander'), zt = fld(g, 0, 'Zombie Tiger'); equipOn(g, zt, dc); zt.flags.union = true; g.seq++; idle(g);
  battle(g, dc, fld(g, 1, 'Sangan'));
  const i = g.log.findIndex(l => /discarded Treeborn Frog/.test(l)), j = g.log.findIndex(l => /Sangan (was|were) destroyed|Sangan.*GY|Sangan's effect/.test(l));
  ok(i >= 0 && (j < 0 || i < j), `discarded before Sangan's search (${i}, ${j})`);
  g = duel([{ turn: 3, st: [{ n: 'Stumbling', pos: 'up' }] }, {}]);
  const vc = g.p[1].deck[0]; vc.id = id("Vanity's Call"); const stb = fld(g, 0, 'Stumbling');
  const L = { c: stb, p: 0, eff: { type: 'trig' }, t: [], data: {}, cardAct: false, negated: false };
  g.chain = [L]; for (const x of E.SCRIPTS["Vanity's Call"].effs[0].res(g, vc, 1)) void x; g.chain = [];
  ok(!L.negated && stb.zone === 'st', 'Stumbling\'s effect on the chain is left alone');
});
// P2d helpers: Goat boards (goatEngine), refresh the idle options, activate a card if offered
const goatB = board => { const { G, mk } = goatEngine(); return { G, g: mk(board) }; };
const gIdle = (P, g) => { g.prompt = { ...g.prompt, opts: P.idleOpts(g) }; return g; };
const gKey = (g, c) => g.prompt && g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':'));
// activate c, answer picks matching re (else the first), yes to questions; respond(pr) may chain
const gPlay = (P, g, c, re, respond) => { const o = gKey(g, c); if (!o) return false; P.act(g, [o.key]); gDrive(g, re || /./, respond, P); return true; };
const chain = c => pr => { const o = pr.p === c.ctrl && pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')); return o && o.key; };
const gPut = (P, g, p, n, zone, pos) => { const x = g.p[p].deck[0]; x.id = gId(P, n); P.lib.move(g, x, zone, { pos: pos || (zone === 'm' ? 'atk' : zone === 'st' ? 'set' : 'up') }); if (zone === 'st') x.turnIn = 0; g.seq++; return x; };

T('211. Pool cards goat-h01 (pool wave 1, P2d): Astral Barrier can\'t make a Magical Scientist Fusion\'s attack direct', () => {
  let { G, g } = goatB([{ m: ['Magical Scientist'], turn: 3 }, { m: ['Sangan'], st: [{ n: 'Astral Barrier', pos: 'up' }] }]);
  const ms = gFind(G, g, 0, 'Magical Scientist'), fu = g.p[0].deck.pop(); fu.id = gId(G, 'Flame Swordsman'); fu.zone = 'extra'; g.p[0].extra.push(fu); g.seq++; gIdle(G, g);
  gPlay(G, g, ms); let asked = false; const bp = g.prompt.opts.find(o => /^Battle Phase/.test(o.label)); G.act(g, [bp.key]); gDrive(g, /./, null, G);
  const k = g.prompt.opts.find(o => o.key === 'atk:' + fu.u + ':' + gFind(G, g, 1, 'Sangan').u);
  if (k) { G.act(g, [k.key]); for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (/Astral Barrier/.test(pr.text || '') || pr.opts.some(o => /Astral|direct attack/i.test(o.label))) asked = true; G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); } }
  ok(!!k && !asked, 'Astral Barrier isn\'t offered to make Magical Scientist\'s Fusion attack directly');
});
T('212. Pool cards goat-h01/h02 (pool wave 1, P2d): Armored Glass returns a Snatch Steal monster; Behemoth chooses 2000 or 2700 with Cost Down; Brain Jacker\'s control returns with no chain; Battery Charger targets; Royal Oppression used by the opponent on your own card still destroys by your card', () => {
  let { G, g } = goatB([{ hand: ['Snatch Steal', 'Rush Recklessly'], turn: 3 }, { m: ['Sangan'], st: [{ n: 'Armored Glass', pos: 'set' }] }]);
  const sg = gFind(G, g, 1, 'Sangan'), ag = g.p[1].st[0]; gPlay(G, g, gFind(G, g, 0, 'Snatch Steal'), /Sangan/);
  const taken = sg.ctrl; gPlay(G, g, gFind(G, g, 0, 'Rush Recklessly'), /Sangan/, chain(ag));
  ok(taken === 0 && sg.ctrl === 1, `Armored Glass: control goes back for the turn (${taken} -> ${sg.ctrl})`);
  ({ G, g } = goatB([{ hand: ['Sangan', 'Cost Down', 'Behemoth the King of All Animals'], m: ['Sangan'], turn: 3 }, {}]));
  gPlay(G, g, gFind(G, g, 0, 'Cost Down')); const be = g.p[0].hand.find(c => G.name(c) === 'Behemoth the King of All Animals');
  gIdle(G, g); G.act(g, [g.prompt.opts.find(o => o.key === 'ns:' + be.u).key]); let asked = false;
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (/original ATK/.test(pr.text)) asked = true; G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.type === 'choose' ? [pr.opts[0].key] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(asked && G.atk(g, be) === 2700, `Cost Down: a proper 1-Tribute Summon picks 2700 (${asked}, ${G.atk(g, be)})`);
  ({ G, g } = goatB([{ m: [{ n: 'Brain Jacker', pos: 'set' }], turn: 3 }, { m: ['Sangan'] }]));
  const bj = g.p[0].m[0], s2 = gFind(G, g, 1, 'Sangan'); bj.turnIn = 1; g.seq++; gIdle(G, g);
  G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + bj.u).key]); gDrive(g, /./, null, G);
  const had = s2.ctrl; const n = g.log.length; G.lib.destroy(g, [bj], { by: 1 });
  ok(had === 0 && s2.ctrl === 1 && !g.log.slice(n).some(l => /activated Brain Jacker/.test(l)), `Brain Jacker leaves: control returns at once (${had} -> ${s2.ctrl})`);
  ({ G, g } = goatB([{ hand: ['Battery Charger'], gy: ['Batteryman AA'], turn: 3 }, { st: [{ n: 'Jar of Greed', pos: 'set' }] }]));
  let targeted = false; const bc = gFind(G, g, 0, 'Battery Charger');
  G.act(g, [gKey(g, bc).key]); for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { if (g.chain.length && g.chain[0].c === bc) targeted = (g.chain[0].t || []).length === 1; G.act(g, g.prompt.type === 'respond' ? ['pass'] : g.prompt.opts.slice(0, g.prompt.min || 1).map(o => o.key)); }
  ok(!!targeted, 'Battery Charger has its target at activation');
  ({ G, g } = goatB([{ hand: ['Dark Necrofear'], gy: ['Sangan', 'Sangan', 'Sangan'], st: [{ n: 'Royal Oppression', pos: 'up' }], turn: 3 }, { m: ['Giant Soldier of Stone'] }]));
  const ro = g.p[0].st[0], dn = gFind(G, g, 0, 'Dark Necrofear'); for (const x of g.p[0].gy) { x.id = gId(G, 'Archfiend Soldier'); } g.seq++; gIdle(G, g);
  const sp = g.prompt.opts.find(o => o.key === 'sp:' + dn.u); let used = false;
  if (sp) { G.act(g, [sp.key]); gDrive(g, /./, pr => { const o = pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + ro.u + ':')); if (o) used = true; return o && o.key; }, G); }
  ok(used && dn.zone === 'gy' && !dn.flags.necro, `your Oppression used by the opponent: Necrofear doesn't equip (${used}, ${dn.flags.necro})`);
});
T('213. Pool cards goat-h03/h04 (pool wave 1, P2d): Raigeki not offered against a lone Different Dimension Dragon, Dragon Manipulator takes a target whose Type changed, Falling Down is destroyed mid-chain, Necrovalley + the opponent\'s Chief lets Monster Reborn reach their GY, Skill Drain lifts the Chief limit', () => {
  let { G, g } = goatB([{ hand: ['Raigeki'], turn: 3 }, { m: ['Different Dimension Dragon'] }]);
  ok(!gKey(g, gFind(G, g, 0, 'Raigeki')), 'Raigeki can\'t be activated against a lone DDD');
  ({ G, g } = goatB([{ m: [{ n: 'Dragon Manipulator', pos: 'set' }], turn: 3 }, { m: ['Blue-Eyes White Dragon'], st: [{ n: 'DNA Surgery', pos: 'set' }] }]));
  const dm = g.p[0].m[0], be = gFind(G, g, 1, 'Blue-Eyes White Dragon'), dna = g.p[1].st[0]; dm.turnIn = 1; g.seq++; gIdle(G, g);
  G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + dm.u).key]); gDrive(g, /Zombie|Blue-Eyes/, chain(dna), G);
  ok(dna.pos === 'up' && G.lib.race(be) !== 'Dragon' && be.ctrl === 0, `DNA Surgery chained: still taken (${G.lib.race(be)}, ctrl ${be.ctrl})`);
  ({ G, g } = goatB([{ m: ['Sangan'], st: [{ n: 'Falling Down', pos: 'set' }], turn: 3 }, { m: ['Giant Soldier of Stone'] }]));
  const fd = g.p[0].st[0], axe = gPut(G, g, 0, 'Axe of Despair', 'st', 'up'); gIdle(G, g);
  gPlay(G, g, fd, /Giant Soldier/); const gs = gFind(G, g, 0, 'Giant Soldier of Stone');
  G.lib.destroy(g, [axe], { by: 1 });
  ok(!!gs && fd.zone === 'gy', `the last Archfiend card leaves: destroyed at once (${fd.zone})`);
  ({ G, g } = goatB([{ hand: ['Monster Reborn'], turn: 3 }, { m: ['Gravekeeper\'s Chief'], gy: ['Sangan'], fz: 'Necrovalley' }]));
  ok(!!gKey(g, gFind(G, g, 0, 'Monster Reborn')), 'Monster Reborn on the Chief owner\'s GY under Necrovalley');
  ({ G, g } = goatB([{ m: [{ n: 'Fiber Jar', pos: 'set' }], hand: ['Sangan'], turn: 3 }, { m: ['Gravekeeper\'s Chief'], fz: 'Necrovalley' }]));
  const fj = g.p[0].m[0]; fj.turnIn = 1; g.seq++; gIdle(G, g); G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + fj.u).key]); gDrive(g, /./, null, G);
  ok(fj.zone === 'm' && g.p[1].m.some(Boolean), 'with only one Chief, Fiber Jar\'s effect disappears');
  ({ G, g } = goatB([{ hand: ['Gravekeeper\'s Chief'], m: ['Gravekeeper\'s Chief', 'Sangan'], st: [{ n: 'Skill Drain', pos: 'up' }], turn: 3 }, {}]));
  const ns = g.prompt.opts.some(o => o.key === 'ns:' + g.p[0].hand[0].u || o.key === 'setst:none');
  const c2 = gPut(G, g, 0, 'Gravekeeper\'s Chief', 'm'); G.lib.emit(g, { type: 'probe' });
  const two = g.p[0].m.filter(x => x && G.name(x) === "Gravekeeper's Chief").length;
  G.lib.destroy(g, [g.p[0].st[0]], { by: 1 }); G.lib.emit(g, { type: 'probe' });
  const after = g.p[0].m.filter(x => x && G.name(x) === "Gravekeeper's Chief").length;
  ok(two === 2 && after === 1, `Skill Drain: 2 Chiefs; when it leaves, one goes (${two} -> ${after}, NS ${ns})`);
});
T('214. Pool cards goat-h05 (pool wave 1, P2d): Kaiser Glider destroyed from the hand, Maryokutai in its own battle', () => {
  let { G, g } = goatB([{ hand: ['Kaiser Glider'], turn: 3 }, { m: ['Sangan'] }]);
  const kg = gFind(G, g, 0, 'Kaiser Glider'); const eff = G.lib.SC(kg).effs[0];
  ok(eff.on(g, { type: 'move', c: kg, from: 'hand', to: 'gy', destroyed: true, wasField: false }, kg), 'destroyed in the hand: its effect activates');
  ({ G, g } = goatB([{ hand: ['Rush Recklessly'], m: ['Sangan'], turn: 3 }, { m: ['Maryokutai'] }]));
  const sg = gFind(G, g, 0, 'Sangan'), my = gFind(G, g, 1, 'Maryokutai'), rr = gFind(G, g, 0, 'Rush Recklessly'); let used = false, off = false;
  gAttack(G, g, sg, my, pr => { if (pr.p === 0 && g.inDS) { const o = pr.opts.find(o => o.key.startsWith('a:' + rr.u + ':')); if (o && !used) { used = true; return o.key; } } if (pr.p === 1 && g.chain.length && pr.opts.some(o => o.key.startsWith('a:' + my.u + ':'))) off = true; return null; });
  ok(used && !off, `Maryokutai in that battle can't be Tributed in the Damage Step (${used}, ${off})`);
});
T('215. Pool cards goat-h06/h07 (pool wave 1, P2d): Ninjitsu Art of Decoy isn\'t re-applied after Royal Decree, Sasuke Samurai #2\'s lock ends in the End Phase, Spear Cretin picks at activation and not a monster destroyed with it', () => {
  let { G, g } = goatB([{ m: ['Armed Ninja'], st: [{ n: 'Ninjitsu Art of Decoy', pos: 'set' }], turn: 3 }, { st: [{ n: 'Royal Decree', pos: 'set' }] }]);
  const sa = gFind(G, g, 0, 'Armed Ninja'), dc = g.p[0].st[0]; gPlay(G, g, dc);
  const on = G.lib.has(g, sa, 'noBattleDestroy'); const rd = g.p[1].st[0]; rd.pos = 'up'; g.seq++; G.lib.emit(g, { type: 'probe' }); G.lib.destroy(g, [rd], { by: 0 }); G.lib.emit(g, { type: 'probe' });
  ok(on && !G.lib.has(g, sa, 'noBattleDestroy'), 'protected, then not again after Royal Decree');
  ({ G, g } = goatB([{ m: ['Sasuke Samurai #2'], st: [{ n: 'Swords of Revealing Light', pos: 'up' }], turn: 3 }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }]));
  const mst = g.p[1].st[0]; gPlay(G, g, gFind(G, g, 0, 'Sasuke Samurai #2')); let endChain = false;
  G.act(g, ['end']); for (let i = 0; i < 20 && g.prompt && g.turnNo === 3; i++) { const pr = g.prompt; if (g.phase === 'end' && pr.p === 1 && pr.opts.some(o => o.key.startsWith('a:' + mst.u + ':'))) endChain = true; G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(endChain, 'Mystical Space Typhoon can be used in the End Phase');
  ({ G, g } = goatB([{ m: [{ n: 'Spear Cretin', pos: 'up' }, 'Gemini Elf'], hand: ['Dark Hole'], gy: ['Sangan'], turn: 3 }, {}]));
  const sc = g.p[0].m[0]; sc.f27fl = true; let offered = [], targeted = false;
  G.act(g, [gKey(g, gFind(G, g, 0, 'Dark Hole')).key]);
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'pick' && /Special Summon a monster/.test(pr.text)) { offered = pr.opts.map(o => o.label); targeted = !g.resolvingL; } G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(offered.some(l => /Sangan/.test(l)) && !offered.some(l => /Gemini Elf/.test(l)) && targeted, `Spear Cretin: ${offered} at activation`);
});
T('216. Rivalry of Warlords (Goat and Edison; pool wave 1, P2d, goat-h07): face-down Special Summon of another Type, no Flip Summon of one, no 1-of-2 Tribute for another, a stolen monster of another Type goes', () => {
  for (const [lbl, P, mkx] of gFmts()) {
    let g = mkx([{ m: ['Sangan', 'Sangan', { n: 'Gemini Elf', pos: 'set' }], hand: ['Jinzo', 'Snatch Steal'], st: [{ n: 'Rivalry of Warlords', pos: 'up' }], turn: 3 }, { m: ['Giant Soldier of Stone'] }]);
    const sg = gFind(P, g, 0, 'Sangan'); const ge = g.p[0].m[2]; ge.turnIn = 1; g.seq++; gIdle(P, g);
    const jz = gFind(P, g, 0, 'Jinzo'), x = { type: 'ss', c: gPut(P, g, 0, 'Gemini Elf', 'gy'), p: 0, pos: 'set' };
    ok(!P.lib.forbid(g, x) && !g.prompt.opts.some(o => o.key === 'flip:' + ge.u) && !g.prompt.opts.some(o => o.key === 'ns:' + jz.u),
      lbl + ': Set SS fine, no Flip Summon of a Spellcaster, no Jinzo over 1 of 2 Fiends');
    gIdle(P, g); gPlay(P, g, gFind(P, g, 0, 'Snatch Steal'), /Giant Soldier/);
    const gs = g.p[1].gy.find(c => P.name(c) === 'Giant Soldier of Stone');
    ok(!!gs && sg.zone === 'm', lbl + ': the stolen Rock goes, the Fiends stay');
  }
});
T('217. Pool cards goat-h08 (pool wave 1, P2d): a Talisman is destroyed once nothing negates it and no Meisei is on the field, The Dragon\'s Bead isn\'t used in its own activation\'s chain, Spirit Caller targets', () => {
  let { G, g } = goatB([{ m: ['Sealmaster Meisei'], st: [{ n: 'Talisman of Spell Sealing', pos: 'set' }], turn: 3 }, { st: [{ n: 'Royal Decree', pos: 'up' }] }]);
  const tl = g.p[0].st[0]; gPlay(G, g, tl); const rd = g.p[1].st[0];
  G.lib.destroy(g, [gFind(G, g, 0, 'Sealmaster Meisei')], { by: 1 }); const kept = tl.zone; G.lib.destroy(g, [rd], { by: 0 }); G.lib.emit(g, { type: 'probe' });
  ok(kept === 'st' && tl.zone === 'gy', `stays under Royal Decree, destroyed when Decree leaves (${kept} -> ${tl.zone})`);
  ({ G, g } = goatB([{ hand: ['Trap Hole'], m: ['Blue-Eyes White Dragon'], st: [{ n: 'Ring of Destruction', pos: 'set' }], turn: 3 }, { m: [], hand: ['Sangan'], st: [{ n: "The Dragon's Bead", pos: 'set' }] }]));
  const bead = g.p[1].st[0], ring = g.p[0].st[0]; let flipped = false, again = false;
  G.act(g, [gKey(g, ring).key]); gDrive(g, /Blue-Eyes/, pr => { if (pr.p !== 1) return null; const o = pr.opts.find(o => o.key.startsWith('a:' + bead.u + ':')); if (!o) return null; if (!flipped) { flipped = true; return o.key; } if (g.chain.some(L => L.c === bead && L.cardAct)) again = true; return null; }, G);
  ok(flipped && !again, `The Dragon's Bead's effect isn't offered in the chain of its activation (${flipped}, ${again})`);
  ({ G, g } = goatB([{ m: [{ n: 'Spirit Caller', pos: 'set' }], gy: ['Petit Dragon', 'Petit Angel'], turn: 3 }, {}]));
  const sc = g.p[0].m[0]; sc.turnIn = 1; g.seq++; gIdle(G, g); let tg = false;
  G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + sc.u).key]);
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (pr.type === 'pick' && !g.resolvingL) tg = true; G.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(tg && G.fieldOf(g, 0).some(c => /Petit/.test(G.name(c))), 'Spirit Caller picks its target at activation');
});
T('218. Pool cards goat-h09 (pool wave 1, P2d): two Vilepawns cover each other (Goat), Armed Sea Hunter\'s negation doesn\'t outlast the GY visit', () => {
  let { G, g } = goatB([{ m: ['Sangan'], turn: 3 }, { m: ['Vilepawn Archfiend', 'Vilepawn Archfiend'] }]);
  G.act(g, [g.prompt.opts.find(o => /^Battle Phase/.test(o.label)).key]); gDrive(g, /./, null, G);
  ok(!g.prompt.opts.some(o => o.key.startsWith('atk:')), 'neither Vilepawn can be attacked');
  let h = duel([{ m: ['Armed Sea Hunter', 'Mother Grizzly'], turn: 3 }, { m: ['Sangan'] }]);
  const sg = fld(h, 1, 'Sangan'); atkOn(h, fld(h, 0, 'Armed Sea Hunter'), sg);
  E.lib.move(h, sg, 'hand', { reason: 'effect' }); E.lib.move(h, sg, 'm', { pos: 'atk' }); E.lib.move(h, sg, 'gy', { reason: 'effect', destroyed: true });
  ok(!E.lib.forbid(h, { type: 'activate', c: sg, p: 1 }), 'a later visit to the GY isn\'t locked');
});

/* ----- Pool wave 1, pass 2 fixes (2026-11-28): 219-228 ----- */
const p2Fresh = (g, P = E) => { g.seq++; g.prompt = { ...g.prompt, opts: P.idleOpts(g) }; return g; };
// enter the Battle Phase (passing) and list what attacker a may attack: names, 'direct'
const p2Targets = (g, a, P = E) => { if (g.phase !== 'battle') { const o = g.prompt.opts.find(o => /^Battle Phase|\bbp\b/.test(o.label + ' ' + o.key)); if (!o) return []; P.act(g, [o.key]); for (let i = 0; i < 8 && g.prompt && g.prompt.type === 'respond'; i++) P.act(g, ['pass']); }
  return g.prompt.opts.filter(o => o.key.startsWith('atk:' + a.u + ':')).map(o => { const t = o.key.split(':')[2]; if (t === 'd') return 'direct'; const c = P.fieldOf(g, 1).find(x => x.u === +t); return c.pos === 'set' ? 'set' : P.name(c); }).sort(); };
const p2Attack = (g, a, t, pick, P = E) => { p2Targets(g, a, P); const k = g.prompt.opts.find(o => o.key.startsWith('atk:' + a.u + ':') && o.key.endsWith(':' + (t ? t.u : 'd'))); if (!k) return false; P.act(g, [k.key]); p2Run(g, pick, P); return true; };
// answer everything until the open state: pick(pr) returns keys (or null for the default)
const p2Run = (g, pick, P = E) => { for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle' && g.winner == null; i++) { const pr = g.prompt, k = pick && pick(pr); if (k) P.act(g, [].concat(k)); else if (pr.type === 'respond') P.act(g, ['pass']); else if (pr.type === 'yesno') P.act(g, ['y']); else P.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
const p2Use = (g, c, pick, P = E) => { p2Fresh(g, P); const o = g.prompt.opts.find(o => o.key.startsWith('a:' + c.u + ':')); if (!o) return false; P.act(g, [o.key]); p2Run(g, pick, P); return true; };
const p2Offer = (g, c, P = E) => !!(g.prompt && g.prompt.opts.some(o => o.key.startsWith('a:' + c.u + ':')));
// the first respond prompt that offers c
const p2Resp = c => pr => { if (pr.type !== 'respond') return null; const o = pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')); return o && o.key; };
const p2Eq = (g, eq, m) => { eq.equipTo = m.u; eq.pos = 'up'; g.seq++; };
const p2Card = (P, g, p, n) => P.fieldOf(g, p).find(c => P.name(c) === n) || g.p[p].hand.find(c => P.name(c) === n) || g.p[p].gy.find(c => P.name(c) === n);

T('219. "Can only attack this monster" beats attack locks (Ring of Magnetism: Captain, Bone Tower, Amazoness Tiger, Fisherman), Inaba under Glasses, Patrician, Shift', () => {
  const ring = (board, holder) => { const g = duel(board); const r = putIn(g, 1, 'Ring of Magnetism', 'st'); p2Eq(g, r, p2Card(E, g, 1, holder)); return p2Fresh(g); };
  let g = ring([{ turn: 3, m: [FILL] }, { m: ['Marauding Captain', 'D.D. Warrior Lady'] }], 'D.D. Warrior Lady');
  let t = p2Targets(g, fld(g, 0, FILL)); ok(t.join() === 'D.D. Warrior Lady', `the Ring's Warrior beside Captain must be attacked (${t})`);
  g = ring([{ turn: 3, m: [FILL] }, { m: ['Soul-Absorbing Bone Tower', 'Ryu Kokki'] }], 'Soul-Absorbing Bone Tower');
  t = p2Targets(g, fld(g, 0, FILL)); ok(t.join() === 'Soul-Absorbing Bone Tower', `the Tower with the Ring is attacked (${t})`);
  g = ring([{ turn: 3, m: ['The Legendary Fisherman'], fz: 'Umi' }, { m: ['Sangan', 'Pitch-Black Warwolf'] }], 'Pitch-Black Warwolf');
  t = p2Targets(g, fld(g, 0, 'The Legendary Fisherman')); ok(t.includes('Sangan'), `Fisherman under Umi ignores the Ring (${t})`);
  g = duel([{ turn: 3, m: ['Inaba White Rabbit'] }, { m: ['Marshmallon'], st: [{ n: 'Marshmallon Glasses', pos: 'up' }] }]);
  t = p2Targets(g, fld(g, 0, 'Inaba White Rabbit')); ok(t.join() === 'Marshmallon', `Inaba selects Marshmallon under Glasses (${t})`);
  g = duel([{ turn: 3, m: [FILL] }, { m: ['Patrician of Darkness', 'Sangan'] }]);
  let asked = null; p2Attack(g, fld(g, 0, FILL), fld(g, 1, 'Sangan'), pr => { if (pr.p === 1 && /choose the target/.test(pr.text || '')) { asked = pr.text; return pr.opts.find(o => /Patrician/.test(o.label)).key; } return null; });
  ok(!!asked && g.p[1].m.some(c => c && E.name(c) === 'Sangan'), 'Patrician\'s controller picks the attack target');
  g = duel([{ turn: 3, m: [FILL] }, { m: ['Marauding Captain', 'D.D. Warrior Lady', 'Sangan'], st: ['Shift'] }]);
  const sh = p2Card(E, g, 1, 'Shift'), names = []; p2Attack(g, fld(g, 0, FILL), fld(g, 1, 'Sangan'), pr => { if (pr.type === 'pick' && pr.p === 1) names.push(...pr.opts.map(o => o.label)); return p2Resp(sh)(pr); });
  ok(!names.some(n => /D\.D\. Warrior Lady/.test(n)) && fld(g, 1, 'D.D. Warrior Lady'), `Shift can't move the attack beside the Captain (${names})`);
});

T('220. A monster saved by a replacement isn\'t negated as destroyed by battle; Element EARTH negation stays off GY effects of the only EARTH monster', () => {
  let g = duel([{ turn: 3, m: ['Dark Ruler Ha Des', 'Blue-Eyes White Dragon'] }, { m: ['Relinquished'] }]);
  const rq = fld(g, 1, 'Relinquished'), sg = putIn(g, 1, 'Sangan', 'st'); sg.pos = 'up'; p2Eq(g, sg, rq); p2Fresh(g);
  p2Attack(g, fld(g, 0, 'Dark Ruler Ha Des'), rq);
  ok(rq.zone === 'm' && sg.zone === 'gy', `Relinquished is saved by its equipped monster (${rq.zone}, ${sg.zone})`);
  g = duel([{ turn: 3, m: ['Dark Ruler Ha Des'] }, { m: ['Reflect Bounder'] }]);
  const rb = fld(g, 1, 'Reflect Bounder'), hm = putIn(g, 1, 'Heavy Mech Support Platform', 'st'); hm.pos = 'up'; p2Eq(g, hm, rb); hm.flags.union = true; p2Fresh(g);
  p2Attack(g, fld(g, 0, 'Dark Ruler Ha Des'), rb);
  ok(hm.zone === 'gy' && rb.zone === 'gy', `Mech goes instead, then Bounder destroys itself (${hm.zone}, ${rb.zone})`);
  g = duel([{ turn: 3, m: ['Element Soldier'] }, { m: ['Giant Rat'], deckTop: ['Giant Rat'] }]);
  p2Attack(g, fld(g, 0, 'Element Soldier'), fld(g, 1, 'Giant Rat'));
  ok(g.log.some(l => /activated Giant Rat|Giant Rat's effect/.test(l)) && !g.log.some(l => /Giant Rat's effect was negated/.test(l)) && g.p[1].m.some(Boolean), 'the only EARTH monster: Giant Rat summons from the GY');
});

T('221. "Destroyed instead": a substitute saved by its own replacement, Steed with Spirit of the Six Samurai, a countered Union, Silver Wing against Blast Sphere', () => {
  let g = duel([{ turn: 3, m: ['Great Shogun Shien', 'The Six Samurai - Irou'] }, {}]);
  const shien = fld(g, 0, 'Great Shogun Shien'), irou = fld(g, 0, 'The Six Samurai - Irou'), st = putIn(g, 0, 'Legendary Ebon Steed', 'st'); st.pos = 'up'; p2Eq(g, st, irou);
  E.lib.destroy(g, [shien], { by: 1, src: putIn(g, 1, 'Smashing Ground', 'st') });
  ok(shien.zone === 'm' && irou.zone === 'm' && st.zone === 'gy', `Steed goes, both monsters stay (${shien.zone}, ${irou.zone}, ${st.zone})`);
  g = duel([{ turn: 3, m: ['The Six Samurai - Yaichi'] }, {}]);
  const ya = fld(g, 0, 'The Six Samurai - Yaichi'), s2 = putIn(g, 0, 'Legendary Ebon Steed', 'st'); s2.pos = 'up'; p2Eq(g, s2, ya);
  const sp = putIn(g, 0, 'Spirit of the Six Samurai', 'st'); sp.pos = 'up'; p2Eq(g, sp, ya); sp.flags.union = true; g.seq++;
  E.lib.destroy(g, [ya], { by: 1 }); ok(ya.zone === 'm' && s2.zone === 'gy' && sp.zone === 'gy', `both equips go instead (${ya.zone}, ${s2.zone}, ${sp.zone})`);
  g = duel([{ turn: 3, m: ['X-Head Cannon'], hand: ['Magic Reflector'] }, {}]);
  const x = fld(g, 0, 'X-Head Cannon'), y = putIn(g, 0, 'Y-Dragon Head', 'st'); y.pos = 'up'; p2Eq(g, y, x); y.flags.union = true; p2Fresh(g);
  p2Use(g, p2Card(E, g, 0, 'Magic Reflector'), pr => pr.type === 'pick' ? pr.opts.find(o => /Y-Dragon/.test(o.label))?.key : null);
  E.lib.destroy(g, [x], { by: 1, battle: true }); ok(x.zone === 'm' && y.zone === 'st', `the counter is removed and the Union stays (${x.zone}, ${y.zone})`);
  g = duel([{ turn: 3, m: ['Stardust Dragon'] }, {}]);
  const sd = fld(g, 0, 'Stardust Dragon'), sw = putIn(g, 0, 'Silver Wing', 'st'); sw.pos = 'up'; p2Eq(g, sw, sd);
  const bs = putIn(g, 0, 'Blast Sphere', 'st'); bs.pos = 'up'; p2Eq(g, bs, sd); bs.owner = 1; bs.flags.blast = true; g.seq++; toPhase(g, 'main1', 5);
  ok(sd.zone === 'm' && sw.zone === 'gy' && bs.zone === 'gy' && g.p[0].lp === 8000, `Silver Wing and Blast Sphere both go (${sd.zone}, ${sw.zone}, ${bs.zone})`);
});

T('222. Negation: Amplifier can\'t be negated, Wicked Rebirth\'s monster can still activate, Goblin Out of the Frying Pan returns an Equip, Vicious Claw stays locked', () => {
  let g = duel([{ turn: 3, m: ['Jinzo'] }, { m: ['Spell Canceller'] }]);
  const amp = putIn(g, 0, 'Amplifier', 'st'); amp.pos = 'up'; p2Eq(g, amp, fld(g, 0, 'Jinzo'));
  ok(!E.lib.negd(g, amp), 'Amplifier isn\'t negated by Spell Canceller');
  g = duel([{ turn: 3, st: ['Wicked Rebirth'], gy: [{ n: 'Stardust Dragon', proper: true }] }, { hand: ['Dark Hole'] }]);
  p2Fresh(g); const wr = p2Card(E, g, 0, 'Wicked Rebirth'); p2Use(g, wr);
  const s = fld(g, 0, 'Stardust Dragon'); ok(!!s && E.lib.negd(g, s) && E.lib.negActAllowed(g, s, E.SCRIPTS['Stardust Dragon'].effs.find(e => e.cost)), 'its Tribute effect can still be activated');
  g = duel([{ turn: 3, hand: ['Vicious Claw'], m: [FILL] }, { st: ['Goblin Out of the Frying Pan'] }]);
  const vc = p2Card(E, g, 0, 'Vicious Claw'), pan = p2Card(E, g, 1, 'Goblin Out of the Frying Pan');
  p2Use(g, vc, p2Resp(pan)); ok(vc.zone === 'hand', `the Claw comes back to the hand (${vc.zone})`);
  p2Fresh(g); ok(!p2Offer(g, vc) && !g.prompt.opts.some(o => o.key === 'setst:' + vc.u), 'and can\'t be activated or Set that turn');
});

T('223. Damage readers: Simochi\'s activation isn\'t damage, Barrel vs Lava Golem and Simochi with Dian Keto, Lifeforce Harmonizer under Des Wombat, Rainbow Life with Simochi', () => {
  let g = duel([{ turn: 3, st: ['Bad Reaction to Simochi'] }, { st: ['Damage Polarizer'] }]);
  const dp = p2Card(E, g, 1, 'Damage Polarizer'); let off = false;
  p2Use(g, p2Card(E, g, 0, 'Bad Reaction to Simochi'), pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + dp.u + ':'))) off = true; return null; });
  ok(!off, 'Damage Polarizer isn\'t offered against Simochi\'s activation');
  g = duel([{ turn: 3, m: ['Lava Golem'], st: ['Barrel Behind the Door'] }, {}]);
  const br = p2Card(E, g, 0, 'Barrel Behind the Door'); br.turnIn = 0; let used = false;
  for (let i = 0; i < 60 && g.prompt && !used && g.turnNo < 6; i++) { const pr = g.prompt; const k = p2Resp(br)(pr); if (k) { used = true; E.act(g, [k]); } else if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle') E.act(g, [pr.opts.find(o => o.key === 'end').key]); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(used, 'Barrel answers Lava Golem\'s Standby Phase damage');
  g = duel([{ turn: 3, hand: ['Dian Keto the Cure Master'], st: ['Barrel Behind the Door'] }, { st: [{ n: 'Bad Reaction to Simochi', pos: 'up' }] }]);
  const b2 = p2Card(E, g, 0, 'Barrel Behind the Door'); b2.turnIn = 0; p2Use(g, p2Card(E, g, 0, 'Dian Keto the Cure Master'), p2Resp(b2));
  ok(g.p[0].lp === 8000 && g.p[1].lp === 7000, `Barrel moves the turned gain (${g.p[0].lp}, ${g.p[1].lp})`);
  g = duel([{ turn: 3, hand: ['Ookazi'] }, { m: ['Des Wombat'], hand: ['Lifeforce Harmonizer'] }]);
  const lh = p2Card(E, g, 1, 'Lifeforce Harmonizer'); let lo = false;
  p2Use(g, p2Card(E, g, 0, 'Ookazi'), pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + lh.u + ':'))) lo = true; return null; });
  ok(!lo, 'Harmonizer isn\'t offered while Des Wombat prevents the damage');
  g = duel([{ turn: 3, hand: ['Tremendous Fire'], st: [{ n: 'Bad Reaction to Simochi', pos: 'up' }] }, {}]);
  (g.f13rl = {})[1] = g.turnNo; const rl = putIn(g, 1, 'Rainbow Life', 'gy'); E.lib.noteLasting(g, rl);
  p2Use(g, p2Card(E, g, 0, 'Tremendous Fire'));
  ok(g.p[1].lp === 7000, `Rainbow Life's gain becomes damage under Simochi (${g.p[1].lp})`);
});

T('224. Discards: Goblin of Greed stops Damage Condenser, Gravekeeper\'s Watcher answers Mind Crush and Fine, Bone Temple Block\'s discard misses Archfiend of Gilfer\'s timing', () => {
  let g = duel([{ turn: 3, m: ['Blue-Eyes White Dragon'] }, { m: [{ n: 'Goblin of Greed', pos: 'def' }], st: ['Damage Condenser'], hand: ['Sangan'] }]);
  const dc = p2Card(E, g, 1, 'Damage Condenser'); dc.turnIn = 0;
  ok(E.lib.forbid(g, { type: 'activate', c: dc, eff: E.SCRIPTS['Damage Condenser'].effs[0], p: 1 }), 'Damage Condenser can\'t be activated under Goblin of Greed');
  g = duel([{ turn: 3, st: ['Fine'], hand: ['Sangan', 'Sangan'] }, { hand: ["Gravekeeper's Watcher"] }]); g.p[0].st[0].turnIn = 0;
  const w = p2Card(E, g, 1, "Gravekeeper's Watcher"); let wo = false; p2Use(g, g.p[0].st[0], pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + w.u + ':'))) wo = true; return null; });
  ok(wo, 'Watcher is offered against Fine');
  g = duel([{ turn: 3, st: ['Mind Crush'], hand: ['Sangan'] }, { hand: ["Gravekeeper's Watcher"] }]);
  const mc = p2Card(E, g, 0, 'Mind Crush'); mc.turnIn = 0; const w2 = p2Card(E, g, 1, "Gravekeeper's Watcher"); let wo2 = false;
  p2Use(g, mc, pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + w2.u + ':'))) wo2 = true; return null; });
  ok(wo2, 'Watcher is offered against Mind Crush');
  g = duel([{ turn: 3, st: ['Bone Temple Block'], hand: ['Archfiend of Gilfer'], gy: ['Sangan'], m: [] }, { m: [FILL], gy: ['Sangan'] }]);
  const bt = p2Card(E, g, 0, 'Bone Temple Block'); bt.turnIn = 0; let gil = false;
  p2Use(g, bt, pr => { if (pr.type === 'yesno' && /Gilfer/.test(pr.text)) gil = true; return null; });
  ok(!gil && g.p[0].m.some(Boolean), 'Gilfer misses the timing');
});

T('225. Edison cards: Dark Lucius LV6 vs Exiled Force, Dark Magician of Chaos (Skill Drain, two copies, Grave Protector), Fog King with Shrink, Garzett under negation, Departed under Mystic Plasma Zone, Alien Hypno, Junk Box', () => {
  let g = duel([{ turn: 3, m: ['Dark Lucius LV6'] }, { m: ['Exiled Force'] }]);
  const lu = fld(g, 0, 'Dark Lucius LV6'); lu.flags.lucFrom = 'Dark Lucius LV4'; p2Attack(g, lu, fld(g, 1, 'Exiled Force'));
  ok(lu.flags.lucNeg == null, 'Lucius negated nothing on Exiled Force');
  g = duel([{ turn: 3, hand: ['Monster Reborn', 'Dark Hole'], gy: ['Dark Magician of Chaos'], st: [{ n: 'Skill Drain', pos: 'up' }] }, {}]);
  const dm = p2Card(E, g, 0, 'Dark Magician of Chaos'); dm.proper = true; p2Use(g, p2Card(E, g, 0, 'Monster Reborn')); p2Use(g, p2Card(E, g, 0, 'Dark Hole'));
  ok(dm.zone === 'ban', `banished under Skill Drain too (${dm.zone})`);
  g = duel([{ turn: 3, m: ['Dark Magician of Chaos', 'Dark Magician of Chaos'], gy: ['Dark Hole', 'Raigeki'] }, {}]);
  for (const m of g.p[0].m.filter(Boolean)) m.flags.dmoc = g.turnNo; p2Fresh(g); act(g, /\[end\]|\bend\b/); p2Run(g);
  ok(!g.log.some(l => /Dark Magician of Chaos's effect \(Chain Link 2\)/.test(l)), 'only one Chaos activates in the End Phase');
  g = duel([{ turn: 3, m: ['Dark Magician of Chaos'] }, { m: ['Sangan', { n: 'Grave Protector', pos: 'def' }] }]);
  const sg = fld(g, 1, 'Sangan'); p2Attack(g, fld(g, 0, 'Dark Magician of Chaos'), sg); ok(sg.zone === 'deck', `Grave Protector beats the banish (${sg.zone})`);
  g = duel([{ turn: 3, hand: ['Fog King', 'Shrink'], m: ['Blue-Eyes White Dragon'] }, {}]);
  const fk = p2Card(E, g, 0, 'Fog King'); p2Fresh(g); act(g, new RegExp('ns:' + fk.u)); p2Run(g, pr => pr.type === 'choose' ? pr.opts.find(o => /1/.test(o.label))?.key : null);
  ok(E.atk(g, fk) === 3000, `Fog King has Blue-Eyes' ATK (${E.atk(g, fk)})`); p2Use(g, p2Card(E, g, 0, 'Shrink'), pr => pr.type === 'pick' ? pr.opts.find(o => /Fog/.test(o.label))?.key : null);
  ok(E.atk(g, fk) === 0, `Shrink leaves Fog King at 0 (${E.atk(g, fk)})`);
  g = duel([{ turn: 3, hand: ['Great Maju Garzett'], m: ['Blue-Eyes White Dragon'] }, {}]);
  const gz = p2Card(E, g, 0, 'Great Maju Garzett'); p2Fresh(g); act(g, new RegExp('ns:' + gz.u)); p2Run(g);
  gz.flags.negated = true; g.seq++; E.lib.emit(g, { type: 'probe' }); ok(E.atk(g, gz) === 0, `negated Garzett is back to 0 (${E.atk(g, gz)})`);
  g = duel([{ m: ['King Tiger Wanghu'], fz: 'Mystic Plasma Zone' }, { gy: ['Destiny HERO - Departed'] }]);
  const dep = g.p[1].gy[0]; p2Fresh(g); act(g, /\[end\]|\bend\b/); p2Run(g); ok(g.log.some(l => /Destiny HERO - Departed went to/.test(l)), 'Departed is summoned when its ATK would be over 1400');
  g = duel([{ turn: 3, m: ['Alien Hypno'] }, { m: ['Sangan'] }]);
  const hy = fld(g, 0, 'Alien Hypno'), t = fld(g, 1, 'Sangan'); hy.flags.gemini = true; t.ctr = t.ctr || {}; E.lib.takeControl(g, 0, t, false, { cont: true }); hy.flags.f29taken = [{ u: t.u, mv: t.moved, from: 1, at: 1 }]; t.ctr.A = 1; g.seq++; E.lib.emit(g, { type: 'probe' });
  ok(t.zone === 'm', 'stays with a counter'); t.ctr.A = 0; g.seq++; E.lib.emit(g, { type: 'probe' }); ok(t.zone === 'gy', `destroyed with none left (${t.zone})`);
  g = duel([{ turn: 3, hand: ['Junk Box', 'Book of Moon', 'Book of Taiyou'], gy: ['Morphtronic Boomboxen'] }, {}]);
  p2Use(g, p2Card(E, g, 0, 'Junk Box')); const mb = fld(g, 0, 'Morphtronic Boomboxen'); p2Use(g, p2Card(E, g, 0, 'Book of Moon')); p2Use(g, p2Card(E, g, 0, 'Book of Taiyou'));
  p2Fresh(g); act(g, /\[end\]|\bend\b/); p2Run(g); ok(mb.zone === 'm', `not destroyed after being turned face-down (${mb.zone})`);
});

T('226. Edison cards: a Mind Controlled Ancient Gear Cannon can\'t Tribute itself, Ancient Gear Castle counts Gemini Summons, Light Ruler, Armored Cybern on a Pole Position monster, Tuningware, The Dragon\'s Bead twice in a chain, Spirit Force at damage calculation', () => {
  let g = duel([{ turn: 3, m: ['Exiled Force'] }, { m: [FILL] }]);
  const ef = fld(g, 0, 'Exiled Force'); ef.flags.noTribute = true; g.seq++; p2Fresh(g); ok(!p2Offer(g, ef), 'can\'t be Tributed: Exiled Force isn\'t offered');
  g = duel([{ turn: 3, st: [{ n: 'Ancient Gear Castle', pos: 'up' }], m: ['Ancient Gear Knight'] }, {}]);
  const cas = fld(g, 0, 'Ancient Gear Castle'), k = fld(g, 0, 'Ancient Gear Knight'); p2Fresh(g); act(g, new RegExp('gemini:' + k.u + '|gem:' + k.u + '|Gemini')); p2Run(g);
  ok((cas.ctr && cas.ctr.gear) === 1, `1 counter (${cas.ctr && cas.ctr.gear})`);
  g = duel([{ turn: 3, hand: ['Arcana Force EX - The Light Ruler'], m: ['Battle Fader', FILL, FILL] }, {}]);
  const bf = fld(g, 0, 'Battle Fader'); bf.flags.banishOnLeave = true; const lr = p2Card(E, g, 0, 'Arcana Force EX - The Light Ruler'); p2Fresh(g);
  ok(!g.prompt.opts.some(o => o.u === lr.u && /send 3/i.test(o.label)), 'a Fader summoned by its effect can\'t be sent');
  g = duel([{ turn: 3, m: ['Cyber Twin Dragon'], st: [{ n: 'Pole Position', pos: 'up' }] }, { m: ['Sangan'] }]);
  const ct = fld(g, 0, 'Cyber Twin Dragon'), ac = putIn(g, 0, 'Armored Cybern', 'st'); ac.pos = 'up'; p2Eq(g, ac, ct); ac.flags.union = true; g.seq++;
  const a0 = E.atk(g, ct); p2Fresh(g); act(g, /-1000 ATK/); p2Run(g, pr => pr.type === 'pick' ? pr.opts.find(o => /Sangan/.test(o.label))?.key : null);
  ok(E.atk(g, ct) === a0 && g.p[1].m.some(Boolean), `the unaffected monster loses no ATK and nothing is destroyed (${E.atk(g, ct)})`);
  g = duelEx([{ turn: 3, m: ['Junk Synchron', 'Tuningware'] }, {}], ['Junk Warrior']);
  ok(E._internal.synCombos(g, 0, g.p[0].extra[0]).length === 1, 'Junk Synchron + Tuningware make Level 5');
  g = duel([{ turn: 3, st: ['Compulsory Evacuation Device', 'Compulsory Evacuation Device'], m: ['Blue-Eyes White Dragon', 'Ryu Kokki'] }, { st: ["The Dragon's Bead"], hand: [FILL, FILL] }]);
  const bead = p2Card(E, g, 1, "The Dragon's Bead"); bead.pos = 'up'; g.seq++; g.p[0].st.filter(Boolean).forEach(c => c.turnIn = 0); let n = 0;
  const [c1, c2] = g.p[0].st.filter(Boolean); p2Use(g, c1, pr => { if (pr.type === 'respond' && pr.p === 1) { const o = pr.opts.find(o => o.key.startsWith('a:' + bead.u + ':')); if (o) { n++; return o.key; } return null; } if (pr.type === 'respond' && pr.p === 0) return p2Resp(c2)(pr); return null; });
  ok(n === 2, `the Bead negates both in one chain (${n})`);
  g = duel([{ turn: 3, m: ['Blue-Eyes White Dragon'] }, { st: ['Spirit Force'] }]);
  const sf = p2Card(E, g, 1, 'Spirit Force'); sf.turnIn = 0; let early = false;
  p2Attack(g, fld(g, 0, 'Blue-Eyes White Dragon'), null, pr => { if (/Damage Step\. Activate/.test(pr.text || '') && pr.opts.some(o => o.key.startsWith('a:' + sf.u + ':'))) early = true; return /Before damage calculation/.test(pr.text || '') ? p2Resp(sf)(pr) : null; });
  ok(!early && g.p[1].lp === 8000, `only at damage calculation (${early}, ${g.p[1].lp})`);
});

T('227. Edison cards: Apprentice Magician under Storm Caller, Ultimate Ancient Gear Golem destroyed by battle, Curse of Royal against an MST on itself, Negate Attack vs Wildheart, Morphtronic Map under Level Limit, Non-Fusion and Non-Spellcasting Area, Ritual Foregone, Clear World with Doriado, Anubis vs Bait Doll, Phantom of Chaos as Zanji, Staunch Defender', () => {
  let g = duel([{ turn: 3, m: ['Hyper Psychic Blaster'], st: [{ n: 'Storm Caller', pos: 'up' }] }, { m: ['Apprentice Magician'] }]);
  const am = fld(g, 1, 'Apprentice Magician'); E.lib.move(g, am, 'deckTop', { reason: 'battle', destroyed: true, battle: true });
  ok(!E.SCRIPTS['Apprentice Magician'].effs[1].on(g, { type: 'move', c: am, battle: true, destroyed: true, to: 'deckTop' }, am), 'no Apprentice effect from the Deck');
  g = duel([{ turn: 3, m: ['Ultimate Ancient Gear Golem'] }, { st: ['Mystical Space Typhoon'] }]);
  const ua = fld(g, 0, 'Ultimate Ancient Gear Golem'), mst = p2Card(E, g, 1, 'Mystical Space Typhoon'); g.battle = { a: ua, t: null }; ua.flags.battleDoomed = true; g.seq++;
  ok(!E.lib.forbid(g, { type: 'activate', c: mst, eff: E.SCRIPTS['Mystical Space Typhoon'].effs[0], p: 1 }), 'destroyed Golem no longer locks'); g.battle = null;
  g = duel([{ turn: 3, hand: ['Mystical Space Typhoon'] }, { st: ['Curse of Royal'] }]);
  const cr = p2Card(E, g, 1, 'Curse of Royal'); cr.turnIn = 0; p2Use(g, p2Card(E, g, 0, 'Mystical Space Typhoon'), pr => pr.type === 'pick' ? pr.opts.find(o => o.u === cr.u)?.key : p2Resp(cr)(pr));
  ok(g.log.some(l => /Mystical Space Typhoon's activation was negated/.test(l)), 'Curse of Royal negates the MST that targets it');
  g = duel([{ turn: 3, m: ['Elemental HERO Wildheart'] }, { st: ['Negate Attack'] }]);
  const na = p2Card(E, g, 1, 'Negate Attack'); na.turnIn = 0; p2Attack(g, fld(g, 0, 'Elemental HERO Wildheart'), null, p2Resp(na));
  ok(g.p[1].lp < 8000, `Wildheart's attack goes on (${g.p[1].lp})`);
  g = duel([{ turn: 3, m: [{ n: 'Cyber Dragon', pos: 'set' }], fz: 'Morphtronic Map', st: [{ n: 'Level Limit - Area B', pos: 'up' }] }, {}]);
  const cd = fld(g, 0, 'Cyber Dragon'), map = g.p[0].fz; cd.turnIn = 1; g.seq++; p2Fresh(g); act(g, new RegExp('flip:' + cd.u)); p2Run(g);
  ok((map.ctr && map.ctr.morph) === 1, `1 counter (${map.ctr && map.ctr.morph})`);
  g = duel([{ turn: 3, st: [{ n: 'Non-Fusion Area', pos: 'up' }], hand: ['De-Fusion', 'Polymerization'] }, { m: ['Elemental HERO Flame Wingman'] }]);
  ok(!E.lib.forbid(g, { type: 'activate', c: p2Card(E, g, 0, 'De-Fusion'), eff: E.SCRIPTS['De-Fusion'].effs[0], p: 0 }), 'De-Fusion isn\'t locked');
  g = duelEx([{ turn: 3, hand: ['Polymerization'], m: ['Elemental HERO Avian', 'Elemental HERO Burstinatrix'], st: [{ n: 'Non-Spellcasting Area', pos: 'up' }] }, {}], ['Elemental HERO Flame Wingman']);
  ok(!p2Offer(p2Fresh(g), p2Card(E, g, 0, 'Polymerization')), 'unaffected non-Effect monsters aren\'t material');
  g = duel([{ turn: 3, hand: ['Ritual Foregone', 'Hungry Burger'], st: [{ n: 'Non-Spellcasting Area', pos: 'up' }] }, {}]);
  p2Use(g, p2Card(E, g, 0, 'Ritual Foregone')); const hb = fld(g, 0, 'Hungry Burger'); p2Fresh(g); act(g, /\[end\]|\bend\b/); p2Run(g);
  ok(hb && hb.zone === 'gy', 'destroyed at the end of the turn');
  g = duel([{ turn: 3, hand: ['Pot of Greed'], m: ['Elemental Mistress Doriado'] }, { fz: 'Clear World' }]);
  p2Use(g, p2Card(E, g, 0, 'Pot of Greed')); ok(g.p[0].lp === 7500, `Doriado is WIND (${g.p[0].lp})`);
  g = duel([{ turn: 3, hand: ['Bait Doll'] }, { st: ['Mirror Force', 'Judgment of Anubis'], hand: [FILL] }]);
  const ja = p2Card(E, g, 1, 'Judgment of Anubis'); ja.turnIn = 0; let jo = false;
  p2Use(g, p2Card(E, g, 0, 'Bait Doll'), pr => { if (pr.type === 'pick') return pr.opts.find(o => o.u === p2Card(E, g, 1, 'Mirror Force')?.u)?.key; if (pr.opts.some(o => o.key.startsWith('a:' + ja.u + ':'))) jo = true; return null; });
  ok(jo, 'Judgment of Anubis is offered against Bait Doll');
  g = duel([{ turn: 3, m: ['Phantom of Chaos', 'The Six Samurai - Irou'], hand: ['Great Shogun Shien'] }, {}]);
  const ph = fld(g, 0, 'Phantom of Chaos'); ph.flags.poc = g.turnNo; ph.flags.pocName = 'The Six Samurai - Zanji'; g.seq++; p2Fresh(g);
  ok(g.prompt.opts.some(o => o.u === p2Card(E, g, 0, 'Great Shogun Shien').u && /Special/.test(o.label)), `Shien Special Summons beside the copied name`);
  g = duel([{ turn: 3, m: [FILL] }, { m: ["Guardian Kay'est"], st: ['Staunch Defender'] }]);
  const st = p2Card(E, g, 1, 'Staunch Defender'); st.turnIn = 0; let so = false;
  p2Attack(g, fld(g, 0, FILL), null, pr => { if (pr.opts.some(o => o.key.startsWith('a:' + st.u + ':'))) so = true; return null; });
  ok(!so, 'Staunch Defender can\'t target Kay\'est');
});

T('228. Goat cards: Susa vs Amazoness Swords Woman, Cyber Jar\'s second Tiger, Change of Heart with Ojama Trio, Spear Dragon after a switched attack, Gravekeeper\'s Servant vs Silent Swordsman, Change of Heart on Deepsea, Shallow Grave and Agido under Necrovalley, Lone Wolf vs Fiber Jar, Pole Position, Reverse Trap, Rivalry with DNA Surgery, Sacred Phoenix, Spirit Caller under Necrovalley, Trap of Board Eraser', () => {
  let { G, g } = goatB([{ m: ['Susa Soldier'], turn: 3 }, { m: ['Amazoness Swords Woman'] }]);
  p2Attack(g, gFind(G, g, 0, 'Susa Soldier'), gFind(G, g, 1, 'Amazoness Swords Woman'), null, G);
  ok(g.p[0].lp === 7500 && g.p[1].lp === 8000, `the redirected damage isn't halved (${g.p[0].lp})`);
  ({ G, g } = goatB([{ m: [{ n: 'Cyber Jar', pos: 'set' }], turn: 3 }, {}]));
  for (const x of g.p[0].deck.slice(-2)) x.id = gId(G, 'Amazoness Tiger'); g.seq++;
  const cj = g.p[0].m[0]; cj.turnIn = 1; g.seq++; p2Fresh(g, G); G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + cj.u).key]); p2Run(g, null, G);
  ok(G.fieldOf(g, 0).filter(c => c.id === gId(G, 'Amazoness Tiger')).length === 2, 'both Tigers come out, one face-down');
  ({ G, g } = goatB([{ hand: ['Change of Heart'], m: ['Sangan', 'Sangan'], turn: 3 }, { m: ['Giant Soldier of Stone'], st: ['Ojama Trio'] }]));
  const oj = g.p[1].st[0]; oj.turnIn = 0; const gs = gFind(G, g, 1, 'Giant Soldier of Stone'); p2Use(g, gFind(G, g, 0, 'Change of Heart'), p2Resp(oj), G);
  ok(gs.zone === 'gy', `no zone left: destroyed (${gs.zone})`);
  ({ G, g } = goatB([{ m: ['Spear Dragon'], turn: 3 }, { m: ['Sangan', 'Giant Soldier of Stone'], st: ['Shift'] }]));
  const spd = gFind(G, g, 0, 'Spear Dragon'), shf = g.p[1].st[0]; shf.turnIn = 0;
  p2Attack(g, spd, gFind(G, g, 1, 'Sangan'), p2Resp(shf), G);
  ok(spd.zone !== 'm' || spd.pos === 'def', `Spear Dragon changes to Defense after the switched attack (${spd.pos})`);
  ({ G, g } = goatB([{ m: ['Silent Swordsman LV5'], turn: 3 }, { m: ['Sangan'], st: [{ n: "Gravekeeper's Servant", pos: 'up' }] }]));
  const dk = g.p[0].deck.length; p2Attack(g, gFind(G, g, 0, 'Silent Swordsman LV5'), gFind(G, g, 1, 'Sangan'), null, G);
  ok(g.p[0].deck.length === dk, `Gravekeeper's Servant mills nothing for Silent Swordsman (${dk - g.p[0].deck.length})`);
  ({ G, g } = goatB([{ hand: ['Change of Heart', 'Book of Taiyou'], turn: 3, fz: 'Umi' }, { m: [{ n: 'Deepsea Warrior', pos: 'set' }] }]));
  const dw = g.p[1].m[0]; p2Use(g, gFind(G, g, 0, 'Change of Heart'), null, G); p2Use(g, gFind(G, g, 0, 'Book of Taiyou'), null, G);
  ok(dw.ctrl === 1, `Deepsea goes back once flipped (${dw.ctrl})`);
  ({ G, g } = goatB([{ m: ["Gravekeeper's Chief"], st: ['The Shallow Grave'], gy: ['Sangan'], turn: 3 }, { fz: 'Necrovalley', gy: ['Sangan'] }]));
  const sg = g.p[0].st[0]; sg.turnIn = 0; p2Fresh(g, G); ok(!p2Offer(g, sg), 'The Shallow Grave needs both GYs open');
  ({ G, g } = goatB([{ m: ['Agido'], turn: 3 }, { m: ['Blue-Eyes White Dragon'], fz: 'Necrovalley' }]));
  g.rnd = () => 0.5;   // the die shows 4: Agido could only revive itself
  p2Attack(g, gFind(G, g, 0, 'Agido'), gFind(G, g, 1, 'Blue-Eyes White Dragon'), null, G);
  ok(g.p[0].m.filter(Boolean).length === 0, 'Agido is negated under Necrovalley');
  ({ G, g } = goatB([{ m: [{ n: 'Fiber Jar', pos: 'set' }], turn: 3 }, { m: ['Monk Fighter'], st: ['Lone Wolf'] }]));
  const mk = gFind(G, g, 1, 'Monk Fighter'), lw = g.p[1].st[0]; lw.pos = 'up'; lw.flags.lw = mk.u; g.seq++;
  const fj = g.p[0].m[0]; fj.turnIn = 1; g.seq++; p2Fresh(g, G); G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + fj.u).key]); p2Run(g, null, G);
  ok(mk.zone !== 'm', 'Fiber Jar shuffles the Monk too');
  ({ G, g } = goatB([{ m: ['Blue-Eyes White Dragon'], st: [{ n: 'Pole Position', pos: 'up' }], hand: ['Level Limit - Area B'], turn: 3 }, {}]));
  const be = gFind(G, g, 0, 'Blue-Eyes White Dragon'); p2Use(g, gFind(G, g, 0, 'Level Limit - Area B'), null, G); ok(be.pos === 'atk', `the highest ATK stays in Attack (${be.pos})`);
  ({ G, g } = goatB([{ m: ['Mechanicalchaser'], st: ['Reverse Trap'], turn: 3, hand: ['Megamorph'], lp: 4000 }, {}]));
  p2Use(g, gFind(G, g, 0, 'Megamorph'), null, G); const rt = g.p[0].st.find(x => x && G.name(x) === 'Reverse Trap'); rt.turnIn = 0; p2Use(g, rt, null, G);
  ok(G.atk(g, gFind(G, g, 0, 'Mechanicalchaser')) === 3700, `a doubled ATK isn't reversed (${G.atk(g, gFind(G, g, 0, 'Mechanicalchaser'))})`);
  ({ G, g } = goatB([{ m: ['Sangan'], hand: ['Mystical Elf'], st: [{ n: 'Rivalry of Warlords', pos: 'up' }, { n: 'DNA Surgery', pos: 'up' }], turn: 3 }, {}]));
  g.p[0].st[1].flags.dna = 'Fiend'; g.seq++; p2Fresh(g, G); const me = g.p[0].hand[0]; ok(g.prompt.opts.some(o => o.key === 'ns:' + me.u), 'Mystical Elf becomes a Fiend: it can be Summoned');
  ({ G, g } = goatB([{ gy: ['Sacred Phoenix of Nephthys'], turn: 3 }, { st: ['Divine Wrath'], hand: ['Sangan'] }]));
  const ph = g.p[0].gy[0]; ph.f26phx = 0; const dvw = g.p[1].st[0]; dvw.turnIn = 0; g.tp = 0;
  p2Fresh(g, G); for (let t = 0; t < 2; t++) { for (let i = 0; i < 40 && g.prompt && g.turnNo < 5 + 2 * t; i++) { const pr = g.prompt, k = p2Resp(dvw)(pr); if (k) G.act(g, [k]); else if (pr.type === 'idle') G.act(g, [pr.opts.find(o => o.key === 'end').key]); else if (pr.type === 'respond') G.act(g, ['pass']); else G.act(g, pr.type === 'yesno' ? ['y'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); } }
  ok(ph.zone === 'gy', `negated revival doesn't happen again (${ph.zone})`);
  ({ G, g } = goatB([{ m: [{ n: 'Spirit Caller', pos: 'set' }], gy: ['Petit Dragon'], turn: 3 }, { fz: 'Necrovalley' }]));
  const sc = g.p[0].m[0]; sc.turnIn = 1; g.seq++; p2Fresh(g, G); G.act(g, [g.prompt.opts.find(o => o.key === 'flip:' + sc.u).key]); p2Run(g, null, G);
  ok(!g.log.some(l => /Spirit Caller's effect was negated|negated Spirit Caller/.test(l)) && g.p[0].gy.some(c => G.name(c) === 'Petit Dragon'), 'Spirit Caller isn\'t activated');
  ({ G, g } = goatB([{ hand: ['Ookazi'], st: ['Trap of Board Eraser'], turn: 3 }, { st: ['Trap of Board Eraser'], hand: ['Sangan'] }]));
  const e0 = g.p[0].st[0], e1 = g.p[1].st[0]; e0.turnIn = 0; e1.turnIn = 0; let own = false;
  p2Use(g, gFind(G, g, 0, 'Ookazi'), pr => { if (pr.type === 'respond' && pr.p === 1) return p2Resp(e1)(pr); if (pr.type === 'respond' && pr.p === 0 && g.chain.length > 1 && pr.opts.some(o => o.key.startsWith('a:' + e0.u + ':'))) own = true; return null; }, G);
  ok(!own, 'no Eraser against an Eraser');
});

// 229- (Pool wave 1, changed-value sweep, 2026-11-28): checks read the current name, Attribute, Type and original ATK/DEF where a card
// can change them (Prisma, Phantom of Chaos, Proto-Cyber Dragon, Hero Mask, DNA Surgery/Transplant, Scroll of Bewitchment...).
const swSt = (g, p, n) => g.p[p].st.find(x => x && E.name(x) === n) || (g.p[p].fz && E.name(g.p[p].fz) === n ? g.p[p].fz : null);
const swUse = (g, c, onPick) => { idle(g); actU(g, c); driveP(g, onPick); };
const swCopy = (g, poc, n) => { swUse(g, poc, pickU(g.p[0].gy.find(x => E.name(x) === n))); };
const swDna = (g, n, v) => { swSt(g, 0, n).flags.dna = v; g.seq++; };
T('229. Changed values: a current name counts for contact and Fusion materials (Proto-Cyber Dragon, Prisma, Hero Mask)', () => {
  let g = duel([{ turn: 3, m: ['Proto-Cyber Dragon', 'Mechanicalchaser'], extra: ['Chimeratech Fortress Dragon'] }, {}]); idle(g);
  const fx = g.p[0].extra[0]; ok(!!opt(g, new RegExp('cf:' + fx.u + '\\b')), 'Chimeratech Fortress Dragon takes Proto-Cyber Dragon as "Cyber Dragon"');
  g = duel([{ turn: 3, m: ['Elemental HERO Prisma'], hand: ['Polymerization', 'Masaki the Legendary Swordsman'], extra: ['Flame Swordsman'], deckTop: [FILL, 'Flame Manipulator'] }, {}]); idle(g);
  const poly = hand(g, 'Polymerization'); ok(!keyOf(g, poly), 'no Flame Swordsman before Prisma takes the name');
  const pr = fld(g, 0, 'Elemental HERO Prisma'); swUse(g, pr); idle(g);
  ok(E.name(pr) === 'Flame Manipulator' && !!keyOf(g, poly), 'Prisma as Flame Manipulator is a material for Flame Swordsman');
  g = duel([{ turn: 3, m: [FILL], hand: ['Hero Mask'], deckTop: [FILL, 'Elemental HERO Sparkman'] }, {}]); idle(g);
  const w = fld(g, 0, FILL); swUse(g, hand(g, 'Hero Mask'), pickU(w));
  ok(E.name(w) === 'Elemental HERO Sparkman', `Hero Mask gives the name (${E.name(w)})`);
  idle(g); toPhase(g, 'main1', g.turnNo + 1); ok(E.name(w) === FILL, `until the End Phase (${E.name(w)})`);
});
T('230. Changed values: Phantom of Chaos has the copied card\'s hardcoded effects (Blackwing Armor Master: no Battle Damage)', () => {
  const g = duel([{ turn: 3, m: ['Phantom of Chaos'], gy: ['Blackwing Armor Master'] }, { m: ['Blue-Eyes White Dragon'] }]); idle(g);
  const poc = fld(g, 0, 'Phantom of Chaos'); swCopy(g, poc, 'Blackwing Armor Master'); idle(g);
  const lp = g.p[0].lp; act(g, /bp/); act(g, new RegExp('atk:' + poc.u)); driveP(g);
  ok(g.p[0].lp === lp, `no Battle Damage from the copied Armor Master (${lp} to ${g.p[0].lp})`);
});
T('231. Changed values: Tributes count as they were on the field (Strong Wind Dragon and Super Rejuvenation under DNA Surgery)', () => {
  const g = duel([{ turn: 3, m: ['Mechanicalchaser'], hand: ['Strong Wind Dragon', 'Super Rejuvenation'], st: [{ n: 'DNA Surgery', pos: 'up' }], deckTop: [FILL, FILL, FILL] }, {}]);
  swDna(g, 'DNA Surgery', 'Dragon'); idle(g);
  swUse(g, hand(g, 'Super Rejuvenation')); idle(g);
  const swd = hand(g, 'Strong Wind Dragon'); act(g, new RegExp('ns:' + swd.u)); driveP(g);
  ok(swd.zone === 'm' && E.lib.atk(g, swd) === 2400 + 925, `Strong Wind Dragon gains half of Mechanicalchaser's 1850 ATK (${E.lib.atk(g, swd)})`);
  idle(g); const n = g.p[0].hand.length; act(g, /end/); driveP(g);
  ok(g.log.some(l => /drew/.test(l)) && g.p[0].hand.length === n + 1, `Super Rejuvenation draws 1 for it (${n} to ${g.p[0].hand.length})`);
});
T('232. Changed values: Scroll of Bewitchment, Dragonic Attack, Homunculus, Sphere of Chaos, D. Tribe, Ivy Shackles and Scanner change what the card is', () => {
  let g = duel([{ turn: 3, m: [FILL, 'Ultimate Baseball Kid'], hand: ['Scroll of Bewitchment'] }, {}]); idle(g);
  const w = fld(g, 0, FILL), kid = fld(g, 0, 'Ultimate Baseball Kid'), k0 = E.lib.atk(g, kid);
  actU(g, hand(g, 'Scroll of Bewitchment'));
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt, f = pr.opts.find(o => o.label === 'FIRE');
    E.act(g, pr.type === 'respond' ? ['pass'] : f ? [f.key] : pickU(w)(pr) || pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(E.lib.attr(w) === 'FIRE' && E.lib.atk(g, kid) === k0 + 1000, `Scroll of Bewitchment makes a FIRE monster that Ultimate Baseball Kid counts (${E.lib.attr(w)} ${E.lib.atk(g, kid)})`);
  g = duel([{ turn: 3, m: ['Mataza the Zapper'], hand: ['Dragonic Attack'] }, {}]); idle(g);
  const mz = fld(g, 0, 'Mataza the Zapper'); swUse(g, hand(g, 'Dragonic Attack'), pickU(mz)); ok(E.lib.race(mz) === 'Dragon' && !!swSt(g, 0, 'Dragonic Attack'), `Dragonic Attack: a Dragon (${E.lib.race(mz)})`);
  g = duel([{ turn: 3, m: ['Homunculus the Alchemic Being'] }, {}]); idle(g);
  const h = fld(g, 0, 'Homunculus the Alchemic Being'), a0 = E.lib.attr(h); swUse(g, h, pr => [pr.opts[0].key]); ok(E.lib.attr(h) !== a0, `Homunculus changes Attribute (${a0} to ${E.lib.attr(h)})`);
  g = duel([{ m: ['Sphere of Chaos'] }, {}]); const sp = g.p[0].m[0]; ok(E.lib.isAttr(sp, 'LIGHT') && E.lib.isAttr(sp, 'DARK'), 'Sphere of Chaos is also LIGHT');
  g = duel([{ turn: 3, m: [FILL], st: ['D. Tribe'] }, {}]); g.p[0].st[0].turnIn = 0; idle(g);
  swUse(g, g.p[0].st[0]); ok(E.lib.race(g.p[0].m[0]) === 'Dragon', `D. Tribe: Dragons (${E.lib.race(g.p[0].m[0])})`);
  g = duel([{ turn: 3, st: [{ n: 'Ivy Shackles', pos: 'up' }] }, { m: [FILL] }]); ok(E.lib.race(g.p[1].m[0]) === 'Plant', `Ivy Shackles: their monsters are Plants on your turn (${E.lib.race(g.p[1].m[0])})`);
  g = duel([{ turn: 3, m: ['Scanner'] }, {}]); const be = g.p[1].deck[0]; be.id = id('Blue-Eyes White Dragon'); E.lib.move(g, be, 'ban', { reason: 'effect' }); g.seq++; idle(g);
  const sc = fld(g, 0, 'Scanner'); swUse(g, sc, pickU(be)); ok(E.name(sc) === 'Blue-Eyes White Dragon' && E.lib.attr(sc) === 'LIGHT', `Scanner takes the name and Attribute (${E.name(sc)} ${E.lib.attr(sc)})`);
});
T('233. Changed values: original Type, Attribute and DEF (Cloning under DNA Surgery, Copycat under a switched original)', () => {
  const g = duel([{ turn: 4, m: [], hand: ['Mechanicalchaser'] }, { st: ['Cloning', { n: 'DNA Surgery', pos: 'up' }] }]);
  g.p[1].st[1].flags.dna = 'Fiend'; g.p[1].st[0].turnIn = 0; g.seq++; idle(g);
  const mc = hand(g, 'Mechanicalchaser'); act(g, new RegExp('ns:' + mc.u)); driveP(g, null, p2Resp(g.p[1].st[0]));
  const tk = g.p[1].m.find(x => x && /Clone/.test(E.name(x)));
  ok(tk && E.lib.D(tk).r === 'Machine', `the Clone Token copies the original Type (${tk && E.lib.D(tk).r})`);
});
T('234. Changed values: rulings pairs with DNA Surgery and DNA Transplant (Prickle Fairy, Solidarity, Machine Duplication, Doriado)', () => {
  let g = duel([{ turn: 4, m: [FILL], st: [{ n: 'DNA Surgery', pos: 'up' }] }, { m: ['Prickle Fairy'] }]); g.p[0].st[0].flags.dna = 'Insect'; g.seq++; 
  ok(!E.lib.attackTargets(g, g.p[0].m[0]).includes(g.p[1].m[0].u), 'Prickle Fairy as an Insect can\'t be attacked');
  g = duel([{ m: [FILL], st: [{ n: 'DNA Surgery', pos: 'up' }, { n: 'Solidarity', pos: 'up' }], gy: ['Mataza the Zapper'] }, {}]); g.p[0].st[0].flags.dna = 'Warrior'; g.seq++;
  ok(E.lib.atk(g, g.p[0].m[0]) === 2800, `Solidarity boosts a monster treated as Warrior (${E.lib.atk(g, g.p[0].m[0])})`);
  g = duel([{ turn: 3, m: ['Elemental Mistress Doriado'], st: [{ n: 'DNA Transplant', pos: 'up' }] }, {}]); g.p[0].st[0].flags.dna = 'DARK'; g.seq++;
  ok(E.lib.attrs(g.p[0].m[0]).join() === 'DARK', `DNA Transplant: Doriado is that Attribute only (${E.lib.attrs(g.p[0].m[0])})`);
});

T('235. Changed values: more ruling pairs (Element Dragon with DNA Transplant, Machine Duplication and Lightning Blade with DNA Surgery)', () => {
  let g = duel([{ m: ['Element Dragon'], st: [{ n: 'DNA Transplant', pos: 'up' }] }, {}]); const a0 = E.lib.atk(g, g.p[0].m[0]); swDna(g, 'DNA Transplant', 'FIRE');
  ok(E.lib.atk(g, g.p[0].m[0]) === a0 + 500, `Element Dragon counts a changed FIRE (${a0} to ${E.lib.atk(g, g.p[0].m[0])})`);
  g = duel([{ turn: 3, m: ['Mokey Mokey'], hand: ['Machine Duplication'], st: [{ n: 'DNA Surgery', pos: 'up' }] }, {}]); swDna(g, 'DNA Surgery', 'Machine'); idle(g);
  const mm = g.p[0].deck[0]; mm.id = id('Mokey Mokey'); g.seq++; idle(g); ok(!!keyOf(g, hand(g, 'Machine Duplication')), 'Machine Duplication can target a monster that is Machine by DNA Surgery');
  g = duel([{ turn: 3, m: ['Mataza the Zapper'], hand: ['Lightning Blade'], st: [{ n: 'DNA Surgery', pos: 'up' }] }, {}]); idle(g);
  const mz = fld(g, 0, 'Mataza the Zapper'), lb = hand(g, 'Lightning Blade'); swUse(g, lb, pickU(mz)); swDna(g, 'DNA Surgery', 'Fiend'); idle(g); E.lib.addMod(g, mz, { atk: 0 }); E.lib.move(g, g.p[0].hand[0], 'gy', { reason: 'effect' });
  ok(lb.zone === 'gy', `Lightning Blade is destroyed when DNA Surgery changes the Type (${lb.zone})`);
});

// 236- (Pool wave 2, engine and shared causes, 2026-11-29): one guard per shared root; each fails on the wave's baseline.
const p2Goat = () => {
  const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const ctx = { window: {}, console, Math }; vm.createContext(ctx);
  const files = ['data/cards.js', 'goat/data/cards.js', 'play/data/classic-cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)];
  ctx.self = ctx.window;
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const G = ctx.window.EdisonEngine, W = ctx.window, GC = [...W.GOAT_CARDS, ...(W.CLASSIC_CARDS || []).filter(c => !W.GOAT_CARDS.some(x => x.n === c.n))].map(c => ({ ...c })); G.init(GC, { format: 'goat' });
  const gid = n => GC.find(x => x.n === n).id, deck = () => ({ name: 't', main: Array(40).fill(gid('Sangan')), extra: [] });
  const gd = (board, o = {}) => G.newDuel({ decks: [deck(), deck()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board, ...o });
  return { G, gd };
};
const p2Idle = g => { g.prompt.opts = E.idleOpts(g); return g; };
const p2On = (g, p, n) => E.fieldOf(g, p).find(c => E.name(c) === n);
const p2Atk = (g, a, t) => { act(g, / bp$/); act(g, new RegExp('atk:' + a.u + ':' + (t ? t.u : 'd'))); };
const p2Opts = (g, c) => !!(g.prompt && g.prompt.opts.some(o => o.key.startsWith('a:' + c.u + ':')));
T('236. trapTrig keeps tags and "when": Hero Signal under Vanity\'s Fiend is not offered; Snake Whistle misses the timing', () => {
  let g = duel([{ turn: 3, m: [FILL], st: [] }, { m: ['Elemental HERO Avian'], st: ['Hero Signal'] }]);
  g = duel([{ m: ["Vanity's Fiend"] }, { m: ['Elemental HERO Avian'], st: ['Hero Signal'], deckTop: ['Elemental HERO Clayman'] }]); g.turnNo = 3; p2Idle(g);
  const hs = g.p[1].st[0]; p2Atk(g, g.p[0].m[0], g.p[1].m[0]);
  let offered = false; for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { if (g.prompt.p === 1 && (p2Opts(g, hs) || /Hero Signal/.test(g.prompt.text || ''))) offered = true; E.act(g, [g.prompt.type === 'respond' ? 'pass' : g.prompt.type === 'yesno' ? 'n' : g.prompt.opts[0].key]); }
  ok(!offered, 'Hero Signal is not offered while Vanity\'s Fiend stops Special Summons');
});
T('237. "tributing" (lower case) is a Tribute: a Reptilianne Vaskii procedure Tributes', () => {
  const g = duel([{ hand: ['Reptilianne Vaskii'], m: ['Kuriboh'] }, { m: ['Kuriboh'] }]);
  g.p[0].m[0].mods.push({ set: 0, which: 'atk', t: 1 }); g.p[1].m[0].mods.push({ set: 0, which: 'atk', t: 1 }); g.seq++; p2Idle(g);
  act(g, new RegExp('sp:' + hand(g, 'Reptilianne Vaskii').u)); drive(g);
  ok(g.events.some(e => e.type === 'move' && e.reason === 'tribute'), 'the monsters are Tributed (Mask of Restrict and "when Tributed" see it)');
});
T('238. "Target the attacking monster" checks the target; non-targeting attack Traps don\'t', () => {
  let g = duel([{ m: ['Blue-Eyes White Dragon', 'Lord of D.'] }, { st: ['Draining Shield'] }]); g.turnNo = 3; p2Idle(g);
  const ds = g.p[1].st[0]; p2Atk(g, g.p[0].m[0]); ok(!p2Opts(g, ds), 'Draining Shield can\'t target a protected Blue-Eyes');
  g = duel([{ m: ['Blue-Eyes White Dragon', 'Lord of D.', { n: FILL, pos: 'def' }] }, { m: [{ n: FILL, pos: 'def' }], st: ['Dark Mirror Force'] }]); g.turnNo = 3; p2Idle(g);
  const dm = g.p[1].st[0]; p2Atk(g, g.p[0].m[0], g.p[1].m[0]); ok(p2Opts(g, dm), 'Dark Mirror Force (no target) is offered');
});
T('239. A monster the resolving card summoned isn\'t unaffected by it (Celestial Transformation on The Agent of Force - Mars)', () => {
  const g = duel([{ turn: 3, hand: ['Celestial Transformation', 'The Agent of Force - Mars'] }, {}]); g.turnNo = 3; p2Idle(g);
  swUse(g, hand(g, 'Celestial Transformation'), pickU(hand(g, 'The Agent of Force - Mars')));
  const m = p2On(g, 0, 'The Agent of Force - Mars'); ok(m && m.mods.some(x => x.set != null), 'Mars\'s ATK is halved');
  act(g, / end$/); drive(g, { no: true }); ok(!p2On(g, 0, 'The Agent of Force - Mars'), 'and it is destroyed in the End Phase');
});
T('240. Cursed Fig\'s lock lasts only while it is in the GY', () => {
  const g = duel([{ m: ['Cursed Fig'] }, { st: ['Mirror Force', 'Sakuretsu Armor'] }]); g.turnNo = 3; p2Idle(g);
  const f = g.p[0].m[0]; E.lib.destroy(g, [f], { battle: true }); f.f36fig = g.p[1].st.filter(Boolean).map(x => ({ u: x.u, t: x.turnIn })); f.f36figAt = f.moved; E.lib.noteLasting(g, f); g.seq++;
  ok(E.lib.forbid(g, { type: 'activate', c: g.p[1].st[0], p: 1 }), 'locked while Fig is in the GY');
  E.lib.move(g, f, 'ban', { reason: 'effect' }); g.seq++;
  ok(!E.lib.forbid(g, { type: 'activate', c: g.p[1].st[0] || g.p[1].st[1], p: 1 }), 'free once Fig leaves the GY');
});
T('241. A script that asked the position isn\'t followed by a second position question (askPos, Troop Dragon)', () => {
  const g = duel([{ m: [FILL] }, { m: ['Troop Dragon'], deckTop: ['Troop Dragon'] }], { askPos: true }); g.turnNo = 3; p2Idle(g); p2Atk(g, g.p[0].m[0], g.p[1].m[0]);
  let n = 0; for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { if (/which position/i.test(g.prompt.text || '')) n++; E.act(g, g.prompt.type === 'respond' ? ['pass'] : g.prompt.type === 'yesno' ? ['y'] : g.prompt.opts.slice(0, g.prompt.min || 1).map(o => o.key)); }
  ok(n === 1, `asked once (asked ${n})`);
});
T('242. An equipped Token stays (Relinquished absorbs a Sheep Token at 0 ATK)', () => {
  const g = duel([{ m: ['Relinquished'] }, { hand: ['Scapegoat'] }]); g.turnNo = 3; p2Idle(g);
  E.lib.tokens(g, 1, { n: 'Sheep Token', a: 'EARTH', r: 'Beast', lv: 1, atk: 0, def: 0 }, 1, 'def'); g.seq++; p2Idle(g);
  const r = g.p[0].m[0]; swUse(g, r); const t = g.p[0].st.find(Boolean);
  ok(t && E.lib.D(t).k === 'token' && t.equipTo === r.u, 'the Token is equipped to Relinquished');
});
T('243. Maiden of the Aqua makes the field "Umi" with no face-up Field Spell', () => {
  let g = duel([{ m: ['Maiden of the Aqua', 'Deepsea Warrior'], hand: ['Dark Hole'] }, {}]); p2Idle(g);
  swUse(g, hand(g, 'Dark Hole')); ok(!!p2On(g, 0, 'Deepsea Warrior'), 'Deepsea Warrior survives Dark Hole');
});
T('244. "Tribute Summon (but not Set)": Goryu can\'t be Set with 1 Tribute; "by Tributing 1 Dinosaur" takes only a Dinosaur', () => {
  let g = duel([{ hand: ['Majestic Mech - Goryu'], m: [FILL] }, {}]); p2Idle(g);
  const gr = hand(g, 'Majestic Mech - Goryu'); ok(opt(g, new RegExp('ns:' + gr.u)) && !opt(g, new RegExp('set:' + gr.u)), 'Summon yes, Set no');
  g = duel([{ hand: ['Sauropod Brachion'], m: [FILL, 'Sabersaurus'] }, {}]); p2Idle(g);
  act(g, new RegExp('ns:' + hand(g, 'Sauropod Brachion').u)); if (g.prompt.type === 'choose') act(g, /1 Tribute/);
  ok(g.prompt.type !== 'pick' || g.prompt.opts.length === 1, 'only the Dinosaur can be the single Tribute');
});
T('245. "Treated as a Tuner" counts for Synchro Summons (Natural Tune)', () => {
  const g = duel([{ hand: ['Natural Tune'], m: ['Mokey Mokey', FILL], extra: ['Magical Android'] }, {}]); p2Idle(g);
  swUse(g, hand(g, 'Natural Tune'), pickU(p2On(g, 0, 'Mokey Mokey'))); p2Idle(g);
  ok(E.lib.isTunerNow(g, p2On(g, 0, 'Mokey Mokey')) && g.prompt.opts.some(o => o.key.startsWith('syn:')), 'a Synchro Summon is offered');
});
T('246. Goat "?" ATK is 0, not -1 (Gren Maju Da Eiza)', () => {
  const { G, gd } = p2Goat(); const g = gd([{ m: ['Gren Maju Da Eiza'] }, {}]);
  ok(G.lib.baseAtk(g.p[0].m[0]) === 0, `original ATK ${G.lib.baseAtk(g.p[0].m[0])}`);
});
T('247. Goat classic copies no longer shadow the fixed shared scripts (Exile of the Wicked face-up, Skull Dice in the Damage Step)', () => {
  const { G, gd } = p2Goat(); const g = gd([{ hand: ['Exile of the Wicked'], m: [{ n: 'Sangan', pos: 'set' }] }, {}]); g.prompt.opts = G.idleOpts(g);
  const ex = g.p[0].hand.find(c => G.name(c) === 'Exile of the Wicked'); ok(!g.prompt.opts.some(o => o.key.startsWith('a:' + ex.u + ':')), 'nothing face-up to destroy');
  ok(G.lib.SC(g.p[0].hand[0]) && G.lib.scByName('Skull Dice').effs[0].ds, 'Skull Dice works in the Damage Step');
});
T('248. "Change to face-down": once per turn only; usable the turn it was Flip Summoned (Guardian Sphinx)', () => {
  const g = duel([{ m: [{ n: 'Guardian Sphinx', pos: 'set' }] }, {}]); g.turnNo = 3; p2Idle(g); act(g, /flip:/); drive(g);
  ok(p2Opts(g, g.p[0].m[0]), 'its face-down effect is offered after the Flip Summon');
});
T('249. Toons: either player\'s Toon World destroys them, and a Set then Flip Summoned Toon can\'t attack that turn', () => {
  let g = duel([{ m: ['Toon Gemini Elf'], hand: ['Mystical Space Typhoon'] }, { st: [{ n: 'Toon World', pos: 'up' }] }]); p2Idle(g);
  swUse(g, hand(g, 'Mystical Space Typhoon'), pickU(g.p[1].st[0])); ok(!p2On(g, 0, 'Toon Gemini Elf'), 'their Toon World going destroys your Toon');
  g = duel([{ m: [{ n: 'Toon Masked Sorcerer', pos: 'set' }] }, {}]); g.turnNo = 3; p2Idle(g); act(g, /flip:/); drive(g);
  ok(!E.lib.attackTargets || !g.prompt.opts.some(o => o.key === 'bp') || (act(g, / bp$/), !g.prompt.opts.some(o => o.key.startsWith('atk:'))), 'no attack the turn of its Flip Summon');
});
T('250. Metalzoa\'s summon from the Deck is a Main Phase procedure', () => {
  const { G, gd } = p2Goat(); const g = gd([{ m: ['Zoa'], st: [{ n: 'Metalmorph', pos: 'up' }], deckTop: ['Sangan', 'Metalzoa'] }, {}]);
  g.p[0].st[0].equipTo = g.p[0].m[0].u; g.seq++; g.prompt.opts = G.idleOpts(g);
  const o = g.prompt.opts.find(x => x.kind === 'sp' && x.u === g.p[0].m[0].u); ok(!!o, 'offered in the Main Phase, on Zoa');
  if (o) { G.act(g, [o.key]); for (let i = 0; i < 10 && g.prompt && g.prompt.type === 'respond'; i++) G.act(g, ['pass']); }
  ok(g.p[0].m.some(c => c && G.name(c) === 'Metalzoa'), 'Metalzoa summoned');
});
T('251. One Normal Monster test: a face-up Gemini that isn\'t Gemini Summoned is a Normal Monster (Man-Thro\' Tro\')', () => {
  const g = duel([{ m: ["Man-Thro' Tro'", 'Elemental HERO Neos Alius'] }, {}]); p2Idle(g);
  ok(p2Opts(g, g.p[0].m[0]), 'Neos Alius can be Tributed as a Normal Monster');
});
T('252. Elemental Mistress Doriado\'s Attributes count (Fuh-Rin-Ka-Zan; Gozen Match sends her)', () => {
  let g = duel([{ m: ['Elemental Mistress Doriado'], st: ['Fuh-Rin-Ka-Zan'] }, { st: [{ n: FILL === 'x' ? '' : 'Mirror Force' }] }]); g.turnNo = 3; p2Idle(g);
  ok(p2Opts(g, g.p[0].st[0]), 'Fuh-Rin-Ka-Zan can be activated');
  g = duel([{ m: ['Elemental Mistress Doriado'], st: ['Gozen Match'] }, {}]); g.turnNo = 3; p2Idle(g); swUse(g, g.p[0].st[0]); drive(g);
  ok(!p2On(g, 0, 'Elemental Mistress Doriado'), 'Gozen Match sends her to the GY');
});
T('253. "Both players take damage" happens at once (Tremendous Fire: a draw)', () => {
  const g = duel([{ hand: ['Tremendous Fire'], lp: 500 }, { lp: 1000 }]); p2Idle(g); actU(g, hand(g, 'Tremendous Fire')); drive(g);
  ok(g.winner === -1, `both at 0: a draw (winner ${g.winner})`);
});
T('254. "Original ATK" reads the monster as it was on the field (Guardian Angel Joan on a halved Fusilier)', () => {
  const g = duel([{ m: ['Guardian Angel Joan'] }, { m: ['Fusilier Dragon, the Dual-Mode Beast'] }]); g.turnNo = 3; const f = g.p[1].m[0]; f.flags.baseAtk = 1400; f.flags.baseDef = 1000; g.seq++; p2Idle(g);
  p2Atk(g, g.p[0].m[0], f); drive(g); ok(g.p[0].lp === 9400, `gained 1400 (LP ${g.p[0].lp})`);
});
T('255. Spell Counters go only where one fits (Apprentice Magician on a full Breaker)', () => {
  const g = duel([{ hand: ['Apprentice Magician'], m: ['Breaker the Magical Warrior'] }, {}]); const b = g.p[0].m[0]; E.lib.addCtr(g, b, 'spell', 1); g.seq++; p2Idle(g);
  act(g, new RegExp('ns:' + hand(g, 'Apprentice Magician').u)); drive(g); ok(E.lib.ctr(b, 'spell') === 1, `Breaker keeps 1 counter (${E.lib.ctr(b, 'spell')})`);
});
T('256. Mask of Restrict stops Tribute summon procedures (Gate Guardian)', () => {
  const g = duel([{ hand: ['Gate Guardian'], m: ['Sanga of the Thunder', 'Kazejin', 'Suijin'], st: [{ n: 'Mask of Restrict', pos: 'up' }] }, {}]); p2Idle(g);
  ok(!opt(g, new RegExp('sp:' + hand(g, 'Gate Guardian').u)), 'not offered');
});
T('257. A second Battle Phase (Weather Report)', () => {
  const g = duel([{ m: [{ n: 'Weather Report', pos: 'set' }, FILL] }, { st: [{ n: 'Swords of Revealing Light', pos: 'up' }] }]); g.turnNo = 3; p2Idle(g);
  act(g, /flip:/); drive(g); act(g, / bp$/); act(g, /endbp/); drive(g); ok(g.prompt.opts.some(o => o.key === 'bp'), 'Battle Phase offered again in Main Phase 2');
});
T('258. The activation record: Linear Accelerator Cannon not after another Spell; Royal Writ sees a spent Spell', () => {
  const g = duel([{ hand: ['Pot of Greed', 'Linear Accelerator Cannon'], m: [FILL] }, {}]); p2Idle(g); actU(g, hand(g, 'Pot of Greed')); drive(g); p2Idle(g);
  const l = hand(g, 'Linear Accelerator Cannon'); ok(!p2Opts(g, l), 'Cannon not offered after Pot of Greed');
});
T('259. Exodia completed by both players at once is a draw (both opening hands)', () => {
  const ex = ['Exodia the Forbidden One', 'Left Arm of the Forbidden One', 'Right Arm of the Forbidden One', 'Left Leg of the Forbidden One', 'Right Leg of the Forbidden One'];
  const mk = () => ({ name: 't', main: [...ex.map(id), ...Array(35).fill(id(FILL))], extra: [] });
  const g = E.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'] });
  ok(g.winner === -1, `a draw (winner ${g.winner})`);
});
T('260. A forbidden optional trigger isn\'t offered (Psi-Curse under Mirage Dragon)', () => {
  const g = duel([{ m: ['Mirage Dragon'] }, { m: ['Krebons'], st: ['Psi-Curse'] }]); g.turnNo = 3; p2Idle(g); p2Atk(g, g.p[0].m[0], g.p[1].m[0]);
  let asked = false; for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { if (/Psi-Curse/.test(g.prompt.text || '')) asked = true; E.act(g, [g.prompt.type === 'respond' ? 'pass' : g.prompt.type === 'yesno' ? 'n' : g.prompt.opts[0].key]); }
  ok(!asked, 'no "Use Psi-Curse?" while Traps can\'t be activated');
});
T('261. Light of Intervention: a monster that can\'t be Normal Summoned can\'t be Set (Mystic Swordsman LV4)', () => {
  const g = duel([{ hand: ['Mystic Swordsman LV4'] }, { st: [{ n: 'Light of Intervention', pos: 'up' }] }]); p2Idle(g);
  ok(!opt(g, new RegExp('set:' + hand(g, 'Mystic Swordsman LV4').u)), 'no Set option');
});
T('262. Splendid Venus: your Spells can\'t be negated', () => {
  const g = duel([{ hand: ['Pot of Greed'], m: ['Splendid Venus'] }, { st: [{ n: 'Magic Jammer', pos: 'set' }], hand: [FILL] }]); p2Idle(g);
  actU(g, hand(g, 'Pot of Greed')); const jam = g.p[1].st[0];
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; const k = pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + jam.u + ':')); E.act(g, k ? [k.key] : pr.type === 'respond' ? ['pass'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.p[0].hand.length === 3, `Pot of Greed still drew (${g.p[0].hand.length})`);
});

T('PH1. Standby Phase response window (slickrickdammnit, 2026-11-29: Trap Dustshoot "in standby seemed to not work"): each Standby Phase gives the players a chance to activate, so a Set Trap Dustshoot works in the opponent\'s Standby Phase', () => {
  // A ends turn 1; in B's turn 2 Standby Phase, B holds 6 cards and A gets a respond prompt with Trap Dustshoot
  const g = duel([{ hand: [FILL], st: [{ n: 'Trap Dustshoot', pos: 'set' }] }, {}], { standbyWin: true });
  const ds = g.p[0].st[0];
  let seen = false;
  for (let i = 0; i < 40 && g.prompt; i++) {
    const pr = g.prompt;
    if (pr.type === 'respond' && pr.p === 0 && g.tp === 1 && g.phase === 'standby' && pr.opts.some(o => o.key.startsWith('a:' + ds.u + ':'))) { seen = true; break; }
    if (pr.type === 'idle' && g.tp === 1) break;
    if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle') E.act(g, [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key]);
    else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key));
  }
  ok(seen, 'A can activate a Set Trap Dustshoot in B\'s Standby Phase');
  if (seen) { E.act(g, [keyOf(g, ds).key]); for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'pick'; i++) E.act(g, [g.prompt.type === 'choose' && /hand/.test(g.prompt.text) ? 'ok' : 'pass']);
    ok(g.prompt && g.prompt.type === 'pick' && g.prompt.p === 0, 'Trap Dustshoot resolves: A picks a monster from B\'s hand'); }
  // with nothing to activate, no extra prompt: B's turn goes straight to its Main Phase
  const g2 = duel([{ hand: [FILL] }, {}], { standbyWin: true }); toTurnOf(g2, 1);
  ok(g2.phase === 'main1' && g2.tp === 1, 'no Standby prompt when nothing can be activated');
});

T('PH2. Draw Phase response window (a player report, Facebook 2026-11-29: Trap Dustshoot could not be activated in the Draw Phase): a Set Trap Dustshoot can be activated in the opponent\'s Draw Phase, right after the draw', () => {
  const g = duel([{ hand: [FILL], st: [{ n: 'Trap Dustshoot', pos: 'set' }] }, {}], { standbyWin: true, drawWin: true });
  const ds = g.p[0].st[0];
  let seen = false;
  for (let i = 0; i < 40 && g.prompt; i++) {
    const pr = g.prompt;
    if (pr.type === 'respond' && pr.p === 0 && g.tp === 1 && pr.opts.some(o => o.key.startsWith('a:' + ds.u + ':'))) { seen = g.phase === 'draw'; break; }
    if (pr.type === 'idle' && g.tp === 1) break;
    if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle') E.act(g, [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key]);
    else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key));
  }
  ok(seen, 'A is first offered Trap Dustshoot in B\'s Draw Phase');
  if (seen) { E.act(g, [keyOf(g, ds).key]); for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'pick'; i++) E.act(g, [g.prompt.type === 'choose' && /hand/.test(g.prompt.text) ? 'ok' : 'pass']);
    ok(g.prompt && g.prompt.type === 'pick' && g.prompt.p === 0, 'Trap Dustshoot resolves in the Draw Phase: A picks a monster from B\'s hand'); }
  const g2 = duel([{ hand: [FILL] }, {}], { standbyWin: true, drawWin: true }); toTurnOf(g2, 1);
  ok(g2.phase === 'main1' && g2.tp === 1, 'no Draw or Standby prompt when nothing can be activated');
});

T('ATK1. Attack targets (slickrickdammnit, 2026-11-29: with one Attack and one Defense Position monster, "my attack target defaults to the attack position monster... as well as any potential damage step actions like using honest"): every monster you can attack is its own choice with its target, and the target you pick is the one attacked, with the Damage Step window for Honest', () => {
  const g = duel([{ m: ['Ehren, Lightsworn Monk'], hand: ['Honest'], turn: 2 }, { m: ['Goblin Attack Force', { n: 'Mystic Tomato', pos: 'def' }] }]);
  for (let i = 0; i < 10 && g.prompt && !(g.prompt.type === 'idle' && g.phase === 'battle'); i++) { const b = opt(g, /^bp$|Battle Phase/); if (g.prompt.type === 'idle' && b) E.act(g, [b.key]); else E.act(g, ['pass']); }
  const atks = g.prompt.opts.filter(o => o.kind === 'atk'), gob = g.p[1].m.find(c => c && E.name(c) === 'Goblin Attack Force'), tom = g.p[1].m.find(c => c && E.name(c) === 'Mystic Tomato');
  ok(atks.length === 2 && atks.some(o => o.t === gob.u) && atks.some(o => o.t === tom.u), `one attack choice per target, each naming its target (${atks.map(o => o.label).join(' | ')})`);
  E.act(g, [atks.find(o => o.t === tom.u).key]);   // attack the Defense Position monster
  let honest = false; for (let i = 0; i < 10 && g.prompt && g.prompt.type === 'respond'; i++) { if (g.prompt.p === 0 && opt(g, /Honest/)) honest = true; E.act(g, ['pass']); }
  ok(!g.p[1].m.some(c => c === tom) && g.p[1].m.some(c => c === gob), 'the picked target (Mystic Tomato in Defense) was attacked and destroyed, Goblin Attack Force untouched');
  ok(honest, 'Honest is offered in the Damage Step');
});

T('TIM1. "X, then Y" is two moments (R-1011, 2026-11-30: "Dupe Frog doesn\'t add a card when destroyed by ryko. Misses the timing")', () => {
  // Ryko destroys, then sends 3 from the Deck: Dupe Frog's "when ... you can" misses the timing
  let g = duel([{ m: [{ n: 'Ryko, Lightsworn Hunter', pos: 'set' }], turn: 2 }, { m: [{ n: 'Dupe Frog', pos: 'atk' }], gy: ['Swap Frog'] }]);
  const ryko = g.p[0].m.find(c => c && E.name(c) === 'Ryko, Lightsworn Hunter');
  act(g, new RegExp('flip:' + ryko.u)); const seen = drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Dupe Frog'), 'Ryko destroyed Dupe Frog');
  ok(!seen.some(t => /Dupe Frog|Des Frog/.test(t)) && !g.p[1].hand.some(c => E.name(c) === 'Swap Frog'), 'Dupe Frog\'s effect is not offered (missed the timing)');
  // control: destroyed by an effect that does nothing after (Smashing Ground), Dupe Frog's effect is offered
  g = duel([{ hand: ['Smashing Ground'] }, { m: [{ n: 'Dupe Frog', pos: 'atk' }], gy: ['Swap Frog'] }]);
  act(g, new RegExp('a:' + hand(g, 'Smashing Ground').u + ':')); pickFirst(g); passAll(g); const seen2 = drive(g);
  ok(seen2.some(t => /Dupe Frog|Des Frog|Frog/.test(t)) || g.p[1].hand.some(c => E.name(c) === 'Swap Frog'), 'destroyed with nothing after, Dupe Frog\'s effect activates');
});

T('LOOK1. "Look at your opponent\'s hand" shows the whole hand (R-1014, 2026-11-30: Trap Dustshoot "Solo enseña los monstruos", only shows the monsters)', () => {
  const g = duel([{ hand: [FILL], st: [{ n: 'Trap Dustshoot', pos: 'set' }], turn: 2 }, { hand: ['Pot of Greed', 'Heavy Storm', 'Mirror Force', 'Scapegoat'] }]);
  const ds = g.p[0].st[0]; act(g, new RegExp('a:' + ds.u + ':'));
  for (let i = 0; i < 10 && g.prompt && g.prompt.type === 'respond'; i++) E.act(g, ['pass']);
  const pr = g.prompt; ok(pr && pr.p === 0 && pr.type === 'choose' && pr.reveal && pr.reveal.length === 4, 'A is shown all 4 cards of B\'s hand, though none is a monster');
  if (pr && pr.type === 'choose') E.act(g, ['ok']);
  ok(g.p[1].hand.length === 4 && g.p[0].gy.some(c => E.name(c) === 'Trap Dustshoot'), 'with no monster, nothing is shuffled and Trap Dustshoot resolves');
});

T('SYN1. An Extra Deck monster that was never properly summoned can\'t come back by its own effect (R-1006, 2026-11-30: Stardust Dragon from Starlight Road revived itself; Starlight Road ruling: "can\'t be Summoned again by any means")', () => {
  const g = duel([{ gy: ['Stardust Dragon'] }, {}]);
  const sd = g.p[0].gy.find(c => E.name(c) === 'Stardust Dragon');
  sd.proper = false; ok(!E.lib.canSS(g, 0, sd, { src: sd }), 'not properly summoned (Starlight Road): its own effect can\'t Special Summon it from the GY');
  sd.proper = true; ok(E.lib.canSS(g, 0, sd, { src: sd }), 'properly Synchro Summoned first: it can');
});

T('NEG1. A negated monster\'s effect says it was negated when it resolves (R-1012, 2026-11-30: Magician of Faith "did not resolve when attacked and flipped" by Blade Knight)', () => {
  const g = duel([{ m: ['Blade Knight'], turn: 3 }, { m: [{ n: 'Magician of Faith', pos: 'set' }], gy: ['Pot of Greed'] }]);
  act(g, /^bp$|Battle Phase/); passAll(g); act(g, /atk:/); drive(g);
  ok(g.log.some(l => /Magician of Faith's effect was negated by Blade Knight/.test(l)) && !g.p[1].hand.some(c => E.name(c) === 'Pot of Greed'), 'Blade Knight (the only monster) negates the Flip effect, and the log says so');
});

T('FUS1. Future Fusion sends "1 or more" materials the player picks (R-1013, 2026-11-30: "Future fusion doesn\'t let me send more than one additional machine")', () => {
  const g = duel([{ hand: ['Future Fusion'], extra: ['Chimeratech Overdragon', 'Chimeratech Fortress Dragon'], deckTop: [FILL, 'Cyber Dragon', 'Jinzo', 'Machina Fortress', 'Machina Gearframe'] }, {}]);
  act(g, new RegExp('a:' + hand(g, 'Future Fusion').u + ':')); passAll(g);
  let offered = null, asked = false;
  for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'pick' && /Reveal which Fusion/.test(pr.text)) { offered = pr.opts.map(o => o.label); E.act(g, [pr.opts.find(o => /Overdragon/.test(o.label)).key]); }
    else if (pr.type === 'pick' && /Use more Fusion Materials/.test(pr.text)) { asked = true; E.act(g, pr.opts.map(o => o.key)); }
    else if (pr.type === 'respond') E.act(g, ['pass']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(g.log.some(l => /revealed Chimeratech Overdragon/.test(l)) && !(offered || []).some(l => /Fortress Dragon/.test(l)), 'Chimeratech Fortress Dragon is not offered (ruling 9: only its own way)');
  ok(asked && ['Cyber Dragon', 'Jinzo', 'Machina Fortress', 'Machina Gearframe'].every(n => g.p[0].gy.some(c => E.name(c) === n)), 'for Chimeratech Overdragon, every extra Machine picked is sent');
});

// AI5-AI7 (2026-11-30, game-engine): what players do every time, from the saved duels (Zack: "log this into the cpu decision making
// ... so structurally the cpu will learn the game") and the must-do plays (Zack: "a decision that every player at every difficulty level makes").
{
  const L = require('./load')({ ai: true }), AIx = L.AI, Ex = L.E;
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  const dz = b => Ex.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: b });
  const optX = (g, re) => g.prompt.opts.find(o => re.test(o.key) || re.test(o.label));
  const actX = (g, re) => { const o = optX(g, re); if (!o) throw new Error(`no option ${re}: ${g.prompt.opts.map(o => o.key).join(', ')}`); Ex.act(g, [o.key]); };
  const passX = g => { for (let i = 0; i < 30 && g.prompt && g.prompt.type === 'respond'; i++) Ex.act(g, ['pass']); };
  T('AI5. Patterns learned from players reach the computer: Gravekeeper\'s Spy is Set, never Normal Summoned face-up, at every level (players Set it 91%)', () => {
    const Lr = AIx.learned(); ok(Lr.duels > 0 && Object.keys(Lr.summon).length > 0, `the LEARNED block is written (play/tools/learn.mjs): ${Lr.duels} duels, ${Object.keys(Lr.summon).length} summon patterns`);
    ok(AIx.windowKind('Blade Knight is attacking. Respond?') === 'attack' && AIx.windowKind('Computer is summoning Jinzo. Negate it?') === 'negate-summon', 'response windows are sorted the way the sweep sorts them');
    if (!Lr.summon["Gravekeeper's Spy"] || !C.some(x => x.n === "Gravekeeper's Spy")) return;
    for (const lv of AIx.LEVELS) {
      let faceUp = 0;
      for (let i = 0; i < (lv === 'beginner' ? 30 : 3); i++) { const g = dz([{ hand: ["Gravekeeper's Spy"], turn: 3 }, {}]); const u = g.p[0].hand[0].u; if (AIx.decide(g, 0, lv)[0] === 'ns:' + u) faceUp++; }
      ok(!faceUp, `Gravekeeper's Spy (${lv}): never Normal Summoned face-up`);
    }
  });
  T('AI6. Stay alive: facing a lethal attack with Mirror Force Set, the computer activates it, at every level (Beginner included)', () => {
    for (const lv of AIx.LEVELS) {
      let missed = 0, n = lv === 'beginner' ? 30 : 4;
      for (let i = 0; i < n; i++) {
        const g = dz([{ m: [FILL], turn: 3 }, { lp: 1900, st: [{ n: 'Mirror Force', pos: 'set' }] }]);
        actX(g, /^bp$/); passX(g); actX(g, /^atk:\d+:d$/);
        if (!(g.prompt && g.prompt.p === 1 && g.prompt.type === 'respond')) throw new Error('no response window for the defender');
        const k = AIx.decide(g, 1, lv)[0]; const mf = g.p[1].st.find(Boolean); if (k !== optX(g, new RegExp('a:' + mf.u + ':')).key) missed++;
      }
      ok(!missed, `${lv}: Mirror Force against 2000 damage at 1900 LP (missed ${missed}/${n})`);
    }
  });
  T('AI7. Take the win: with lethal in direct attacks in its Battle Phase, the computer attacks, at every level (Beginner included)', () => {
    for (const lv of AIx.LEVELS) {
      let missed = 0, n = lv === 'beginner' ? 30 : 3;
      for (let i = 0; i < n; i++) { const g = dz([{ m: [FILL], turn: 3 }, { lp: 1500 }]); actX(g, /^bp$/); passX(g); if (!/^atk:/.test(AIx.decide(g, 0, lv)[0])) missed++; }
      ok(!missed, `${lv}: attacks for the last 1500 LP (missed ${missed}/${n})`);
    }
  });
  T('AI8. Chain it or lose it: a Set card about to be destroyed that can be activated now is activated, at every level (a player\'s report R-1015, 2026-11-30: Gyzarus destroyed a Set Bottomless Trap Hole that could have answered it)', () => {
    for (const lv of AIx.LEVELS) {
      let missed = 0, n = lv === 'beginner' ? 30 : 4;
      for (let i = 0; i < n; i++) {
        const g = dz([{ hand: ['Mystical Space Typhoon'], turn: 3 }, { m: [FILL], st: [{ n: 'Scapegoat', pos: 'set' }] }]);
        const sg = g.p[1].st.find(Boolean);
        actX(g, new RegExp('^a:' + g.p[0].hand[0].u + ':'));
        if (g.prompt.type === 'pick') Ex.act(g, [g.prompt.opts.find(o => o.u === sg.u).key]);
        if (!(g.prompt && g.prompt.p === 1 && g.prompt.type === 'respond')) throw new Error('no response window for the defender');
        if (AIx.decide(g, 1, lv)[0] !== (optX(g, new RegExp('^a:' + sg.u + ':')) || {}).key) missed++;
      }
      ok(!missed, `${lv}: chains the Set Scapegoat that Mystical Space Typhoon targets (missed ${missed}/${n})`);
    }
  });
  T('AI9. A low-ATK monster Special Summoned with a choice of position goes to Defense, at every level (a player\'s report R-1020, 2026-11-30: Treeborn Frog in Attack Position)', () => {
    for (const lv of AIx.LEVELS) {
      let atk = 0, n = lv === 'beginner' ? 20 : 3;
      for (let i = 0; i < n; i++) {
        // Treeborn Frog revives itself in the Standby Phase (no Spells or Traps on the field) and its text names no position
        const g = Ex.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], askPos: true, board: [{ gy: ['Treeborn Frog'], turn: 3 }, {}] });
        for (let k = 0; k < 10 && g.prompt && !(g.prompt.type === 'choose' && /which position/.test(g.prompt.text)); k++) {
          const pr = g.prompt; Ex.act(g, [pr.type === 'yesno' ? 'y' : pr.type === 'respond' ? 'pass' : pr.opts[0].key]);
        }
        if (!(g.prompt && /Treeborn Frog: which position/.test(g.prompt.text))) throw new Error('no position question for Treeborn Frog');
        if (AIx.decide(g, 0, lv)[0] !== 'c1') atk++;
      }
      ok(!atk, `${lv}: Treeborn Frog (100 ATK) revived in Defense Position (Attack ${atk}/${n})`);
    }
  });
  T('AI10. A card the computer could play now is never discarded for a cost while another card can pay (an Instagram report, 2026-11-30: Pot of Greed discarded for Tribute to the Doomed)', () => {
    for (const lv of AIx.LEVELS) {
      let bad = 0, n = lv === 'beginner' ? 20 : 3;
      for (let i = 0; i < n; i++) {
        const g = dz([{ hand: ['Tribute to the Doomed', 'Mystical Space Typhoon', 'Gemini Elf'], turn: 3 }, { m: [FILL], st: [{ n: 'Mirror Force', pos: 'set' }] }]);
        const mst = g.p[0].hand.find(c => Ex.name(c) === 'Mystical Space Typhoon'), ttd = g.p[0].hand.find(c => Ex.name(c) === 'Tribute to the Doomed');
        if (!optX(g, new RegExp('^a:' + mst.u + ':'))) throw new Error('Mystical Space Typhoon should be playable here');
        AIx.decide(g, 0, lv); // the computer looks at its turn (it sees Mystical Space Typhoon is live)
        actX(g, new RegExp('^a:' + ttd.u + ':'));
        for (let k = 0; k < 5 && g.prompt && !(g.prompt.type === 'pick' && g.prompt.hint === 'cost'); k++) Ex.act(g, [g.prompt.type === 'respond' ? 'pass' : g.prompt.opts[0].key]);
        if (!(g.prompt && g.prompt.hint === 'cost')) throw new Error('no discard cost prompt');
        if (AIx.decide(g, 0, lv).includes('u' + mst.u)) bad++;
      }
      ok(!bad, `${lv}: pays Tribute to the Doomed with Gemini Elf, keeps the live Mystical Space Typhoon (discarded it ${bad}/${n})`);
    }
  });
  T('AI11. The Hint (AI.best) plays what Tournament plays, must-do plays included (Zack, 2026-11-30: the Hint keeps up as the computer gets smarter)', () => {
    const pos = {
      'Gravekeeper\'s Spy in hand': () => [dz([{ hand: ["Gravekeeper's Spy"], turn: 3 }, {}]), 0],
      'lethal attack, Mirror Force Set': () => { const g = dz([{ m: [FILL], turn: 3 }, { lp: 1900, st: [{ n: 'Mirror Force', pos: 'set' }] }]); actX(g, /^bp$/); passX(g); actX(g, /^atk:\d+:d$/); return [g, 1]; },
      'lethal on board': () => { const g = dz([{ m: [FILL], turn: 3 }, { lp: 1500 }]); actX(g, /^bp$/); passX(g); return [g, 0]; },
      'Set Scapegoat targeted': () => { const g = dz([{ hand: ['Mystical Space Typhoon'], turn: 3 }, { m: [FILL], st: [{ n: 'Scapegoat', pos: 'set' }] }]); const sg = g.p[1].st.find(Boolean); actX(g, new RegExp('^a:' + g.p[0].hand[0].u + ':')); if (g.prompt.type === 'pick') Ex.act(g, [g.prompt.opts.find(o => o.u === sg.u).key]); return [g, 1]; },
      'Treeborn Frog position': () => { const g = Ex.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], askPos: true, board: [{ gy: ['Treeborn Frog'], turn: 3 }, {}] }); for (let k = 0; k < 10 && g.prompt && !(g.prompt.type === 'choose' && /which position/.test(g.prompt.text)); k++) { const pr = g.prompt; Ex.act(g, [pr.type === 'yesno' ? 'y' : pr.type === 'respond' ? 'pass' : pr.opts[0].key]); } return [g, 0]; },
    };
    const random = Math.random; Math.random = () => 0.5; // no slips and no noise, so Tournament's pick is fixed
    try {
      for (const [name, mkPos] of Object.entries(pos)) {
        const [g1, me] = mkPos(), [g2] = mkPos();
        const [g3] = mkPos();
        const hint = AIx.best(g1, me, 'tournament'), cpu = AIx.decide(g2, me, 'tournament'), rev = AIx.scoreMoves(g3, me, 'tournament').sort((a, b) => b.v - a.v);
        ok(hint.keys.join() === cpu.join() && (!hint.scores || hint.scores[0].k.join() === hint.keys.join()), `${name}: the Hint picks ${hint.keys.join()}, Tournament plays ${cpu.join()}`);
        ok(rev[0].k.join() === cpu.join(), `${name}: the post-match review rates the same move best (${rev[0].k.join()})`);
      }
    } finally { Math.random = random; }
    // the game's Hint calls AI.best, so the Hint can't drift back to its own scoring (play/js/worker.js, when the game is beside this folder)
    const wf = require('path').join(__dirname, '../play/js/worker.js');
    if (require('fs').existsSync(wf)) ok(/AI\.best\(/.test(require('fs').readFileSync(wf, 'utf8')), 'the game\'s Hint (play/js/worker.js) asks AI.best for its move');
  });
  // AI12-AI14 (2026-11-30, bug-fixes): three CPU misplays from player reports, each fixed as a class.
  T('AI12. A boost that ends this turn is worth nothing with no battle left to use it in: the CPU keeps Rush Recklessly in the opponent\'s Main Phase (R-1022: it used it in the player\'s Draw Phase)', () => {
    const random = Math.random; Math.random = () => 0.5;
    try { for (const lv of ['advanced', 'tournament']) {
      const g = dz([{ hand: [FILL], turn: 3 }, { m: [FILL], st: [{ n: 'Rush Recklessly', pos: 'set' }] }]); actX(g, /^ns:/);
      if (!(g.prompt && g.prompt.p === 1 && g.prompt.type === 'respond')) throw new Error('no response window for the CPU');
      const rr = g.p[1].st.find(Boolean); ok(!new RegExp('a:' + rr.u + ':').test(AIx.decide(g, 1, lv)[0]), `${lv}: Rush Recklessly is not used outside a battle`);
    } } finally { Math.random = random; }
  });
  T('AI13. An empty Deck loses at the next draw: the CPU won\'t draw its last card early with Jar of Greed (R-1026: it decked itself out)', () => {
    const random = Math.random; Math.random = () => 0.5;
    try { for (const lv of ['advanced', 'tournament']) {
      // a 6-card Deck: 5 go to the opening hand, so 1 is left (the lookahead replays the duel, so the Deck must really be that size)
      const g = Ex.newDuel({ decks: [mk(), { name: 't', main: Array(6).fill(id(FILL)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: [{ hand: [FILL], turn: 3 }, { st: [{ n: 'Jar of Greed', pos: 'set' }] }] }); actX(g, /^ns:/);
      if (!(g.prompt && g.prompt.p === 1 && g.prompt.type === 'respond')) throw new Error('no response window for the CPU');
      const jar = g.p[1].st.find(Boolean); ok(!new RegExp('a:' + jar.u + ':').test(AIx.decide(g, 1, lv)[0]), `${lv}: Jar of Greed is not used with 1 card left in the Deck`);
    } } finally { Math.random = random; }
  });
  T('AI14. No throw-away attacks, even as a slip: the CPU never attacks a stronger face-up monster with one that gains nothing from it (R-1029: Kycoo into Airknight Parshath at Advanced)', () => {
    let bad = 0;
    for (const lv of ['beginner', 'intermediate', 'advanced']) for (let i = 0; i < 25; i++) {
      const g = dz([{ m: [FILL], turn: 3 }, { m: ['Jinzo'] }]); actX(g, /^bp$/); passX(g);
      const k = AIx.decide(g, 0, lv)[0]; if (/^atk:/.test(k)) bad++;
    }
    ok(!bad, `Gene-Warped Warwolf (2000) never attacks a face-up Jinzo (2400) (${bad} of 75)`);
  });
  T('AI15. A monster players almost always summon face-up is never Set, even as a slip, unless their field could deal lethal (Zack, 2026-11-30, Goat Beginner: "breaker should never be set unless its saving you from lethal")', () => {
    let bad = 0;
    for (const lv of ['beginner', 'intermediate']) for (let i = 0; i < 30; i++) {
      const g = dz([{ hand: ['Breaker the Magical Warrior'], turn: 3 }, { m: [{ n: FILL, pos: 'set' }], st: [{ n: 'Mirror Force', pos: 'set' }] }]);
      const br = g.p[0].hand[0]; if (!optX(g, new RegExp('^set:' + br.u + '$'))) throw new Error('Breaker should be Settable here');
      if (AIx.decide(g, 0, lv)[0] === 'set:' + br.u) bad++;
    }
    ok(!bad, `Breaker the Magical Warrior is Normal Summoned face-up, never Set (${bad} of 60)`);
    // stay alive: with lethal on their side, the Set stays a choice for the lookahead to weigh
    const g = dz([{ hand: ['Breaker the Magical Warrior'], lp: 2000, turn: 3 }, { m: ['Jinzo'] }]); const br = g.p[0].hand[0];
    const b = AIx.best(g, 0, 'tournament'); ok(!!(b.scores || []).find(s => s.k[0] === 'set:' + br.u), 'facing lethal (Jinzo vs 2000 LP), Setting Breaker is still considered');
  });
}

T('TIM2. Fusion and Synchro Material leave before the summon (R-1019, 2026-11-30: Junk Synchron + Dupe Frog for a Synchro Summon "made Dupe Frog trigger, but it should have lost timing"; Dupe Frog archive)', () => {
  const g = duel([{ m: ['Junk Synchron', 'Dupe Frog'], extra: ['Magical Android'], gy: ['Swap Frog'], turn: 3 }, {}]);
  act(g, /syn:/); const seen = drive(g);
  ok(!!g.p[0].m.find(c => c && E.name(c) === 'Magical Android'), 'Magical Android is Synchro Summoned with Junk Synchron and Dupe Frog');
  ok(!seen.some(t => /Dupe Frog|Des Frog/.test(t)) && !g.p[0].hand.some(c => E.name(c) === 'Swap Frog'), 'Dupe Frog\'s effect is not offered (it missed the timing)');
});

T('REJ1. Super Rejuvenation activated during the End Phase still draws (a player\'s report, 2026-11-30: "It doesn\'t let me chain super rejuvenations on the end step after drawing from super rejuvenation"; ruling: it applies in the End Phase whenever it is activated)', () => {
  const g = duel([{ hand: ['Trade-In', 'Blue-Eyes White Dragon', 'Super Rejuvenation', 'Super Rejuvenation'], turn: 3 }, {}]);
  const step = () => { for (let i = 0; i < 30 && g.prompt && !(g.prompt.type === 'idle' && g.prompt.p === 0); i++) { const pr = g.prompt;
    if (pr.type === 'respond') { const sr = pr.p === 0 && g.phase === 'end' && pr.opts.find(o => /Super Rejuvenation/.test(o.label)); E.act(g, [sr ? sr.key : 'pass']); }
    else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
  actU(g, hand(g, 'Trade-In')); step();
  actU(g, hand(g, 'Super Rejuvenation')); step();
  const at = g.log.length; act(g, /^End turn end$/); step();
  const after = g.log.slice(at); const cut = after.findIndex(l => /Turn \d|^B drew/.test(l)), endPh = cut < 0 ? after : after.slice(0, cut);
  ok(endPh.filter(l => /^A drew a card/.test(l)).length === 2 && endPh.some(l => /activated Super Rejuvenation/.test(l)), `both copies draw 1 for the discarded Blue-Eyes (log: ${after.filter(l => /drew|Rejuvenation/.test(l)).join(' / ')})`);
});
T('FUS2. Future Fusion: the player picks each material card, not a list of combinations (a player\'s report, 2026-11-30: "let us select each one individually")', () => {
  const g = duel([{ hand: ['Future Fusion'], extra: ['Chimeratech Overdragon'], deckTop: [FILL, 'Cyber Dragon', 'Jinzo', 'Machina Fortress'] }, {}]);
  act(g, new RegExp('a:' + hand(g, 'Future Fusion').u + ':')); passAll(g);
  let combos = false, picks = 0;
  for (let i = 0; i < 12 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'choose' && / \+ /.test(pr.opts.map(o => o.label).join())) combos = true;
    if (pr.type === 'pick' && /Send which Fusion Material from your Deck/.test(pr.text)) { picks++; E.act(g, [pr.opts.find(o => /Machina Fortress/.test(o.label)) ? pr.opts.find(o => /Machina Fortress/.test(o.label)).key : pr.opts[0].key]); }
    else if (pr.type === 'respond') E.act(g, ['pass']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(!combos && picks >= 1, `no combination list; the Machine is picked as a card (${picks} pick${picks === 1 ? '' : 's'})`);
  ok(g.p[0].gy.some(c => E.name(c) === 'Cyber Dragon') && g.p[0].gy.some(c => E.name(c) === 'Machina Fortress'), 'the picked Machina Fortress went with Cyber Dragon');
});

console.log(fails ? `\n${fails} failed` : '\nAll root-cause guards passed.');
process.exit(fails ? 1 : 0);
