/* Edison brain: what the computer knows that is true in Edison only (owner: edison-engine). Master brain: js/ai.js.
 After editing, run `node build/make_ai_brains.js` to write it into js/ai.js (the BRAINS block). Plain data only. */
({
  // cards worth more than their stats (in or out of the hand)
  value: { // cards worth more than their stats (in or out of the hand)
  'Heavy Storm': 1700, 'Mirror Force': 1600, 'Torrential Tribute': 1600, 'Solemn Judgment': 1500, 'Brain Control': 1400, 'Mystical Space Typhoon': 1100,
  'Bottomless Trap Hole': 1300, 'Dimensional Prison': 1200, 'Book of Moon': 1100, 'Dark Armed Dragon': 2600, 'Gorz the Emissary of Darkness': 1800,
  'Royal Oppression': 1300, 'Trap Dustshoot': 900, 'Dark Bribe': 1100, 'Icarus Attack': 1300, 'Raigeki Break': 1200, 'Allure of Darkness': 1100,
  'Gold Sarcophagus': 900, 'Reinforcement of the Army': 1000, 'E - Emergency Call': 1000, 'One for One': 900, 'Scapegoat': 1100, 'Enemy Controller': 1100,
  'Miracle Fusion': 1200, 'Compulsory Evacuation Device': 1100, 'Dust Tornado': 900, 'Black Whirlwind': 1300, 'Battle Fader': 1000, 'Tragoedia': 1300,
  'Plaguespreader Zombie': 1100, 'Card Trooper': 1000, 'Spirit Reaper': 1000, 'Dupe Frog': 900, 'Treeborn Frog': 900, 'Blackwing - Kalut the Moon Shadow': 1000,
  'Caius the Shadow Monarch': 1800, 'Stardust Dragon': 2800, 'Brionac, Dragon of the Ice Barrier': 2600,
},
  /* On the field a monster is worth its stats plus what its effect keeps doing there; cards like Battle Fader or Gorz
   are worth a lot in the hand and little once summoned. */
  fieldBonus: { 'Dark Armed Dragon': 1400, 'Stardust Dragon': 700, 'Brionac, Dragon of the Ice Barrier': 700, 'Dark End Dragon': 500, 'Blackwing - Gale the Whirlwind': 300,
  'Card Trooper': 300, 'Spirit Reaper': 500, 'Dupe Frog': 500, 'Substitoad': 500, 'Thought Ruler Archfiend': 300, 'Blackwing Armor Master': 600, 'Goyo Guardian': 300,
  'Tragoedia': 300, 'Elemental HERO Ocean': 300, 'Swap Frog': 200, 'Blackwing - Sirocco the Dawn': 200, 'Armory Arm': 300, 'Red Dragon Archfiend': 300 },
  // which Set cards to guess at when checking the best plays (none for Edison: an Edison list tested no better, 2026-11-27)
  trapGuess: null,
  /* changes to a difficulty level for Edison. Advanced keeps its first settings (a full move of lookahead), which already sat
   well between Intermediate and Tournament here; Tournament re-checks its best 3 plays one move deeper, not 6 (2026-11-27) */
  levels: { advanced: { slip: 0.09, missResponse: 0.18, noise: 220, depth: 1, width: 10, beam: 0 }, tournament: { beam: 3 } },
  chaos: [],
  /* New levels on trial (brain split step 6, part 2; edison-engine 2026-12-01). Played as 'new-<level>'; players never see them.
   Beginner plays like the weakest Edison players (the weaker half of the Intermediate band, 5+ duels): they beat the old Beginner
   73% and the old Intermediate 34%, respond in 35% of their windows, attack 94% of the time they can, summon or Set 54% of the
   time they can, and Set a quarter of their monsters (play/.audit/new-levels/profile.py). So its mistakes are human-shaped
   (slipStyle 'human' with those Edison rates) instead of random buttons, and it misjudges card values (know 0.35) and ignores Set
   cards (careful 0). Chosen from 10 candidates (play/.audit/new-levels/r1 to r3): 77% over the old Beginner and 38% against the
   old Intermediate in 100 duels each, rubric 61 (Zack's band 55 to 65).
   LOCKED 2026-12-01 by the lock rules (BRAIN_SPLIT_PLAN.md): rubric 61 on 3 runs; 75% vs old Beginner and 38% vs old Intermediate
   over 300 duels each (levels.mjs 100 + sim 200; players 73% and 34%); guards pass; slowest 1 in 10 choices 20 ms, slowest 88 ms.
   Goes live only on Zack's OK, with the rest of the new Edison set. */
  newLevels: {
    beginner: { slip: 0.3, slipStyle: 'human', slipPass: 0.65, slipAttack: 0.94, slipSummon: 0.54, missResponse: 0.1, noise: 900,
      depth: 0, width: 14, careful: 0, samples: 1, beam: 0, know: 0.35, trapRisk: 0 },
    /* Intermediate plays like the stronger half of the Intermediate band (11 players, 5+ duels): they respond in 18% of their
     windows, attack 96% of the time they can, summon or Set 36% of the time they can, and beat the old Intermediate 76% (41 duels)
     and the old Advanced 52% (27 duels). Human-shaped slips at those rates, full card values, careful with Set cards, and a short
     small fixed amount of thinking (re-checks its best 3 plays, work 15 so its slow moves stay under half a second). Chosen from 8
     candidates (play/.audit/new-levels/i1 to i8): 150 duels each, 76% vs the locked new Beginner, 70% vs old Intermediate, 45% vs
     old Advanced, 39% vs old Tournament; rubric 76 (band 75 to 80). A work-55 version matched the players more closely but took up to
     1.7 s on a move; work 25 and 30 took up to 1.2 s and landed no closer (69% and 65% vs old Intermediate).
     LOCKED 2026-12-02 on Zack's OK ("yes lock the edison intermediate") with two approved misses of the ladder rule: 70% vs old
     Intermediate (players 76%) and 45% vs old Advanced (players 52%). Rubric 76 (band 75 to 80); 76% vs the new Beginner (65 to 85);
     guards pass; slowest move 0.43 s (game-engine's ruling: under 1 s for Beginner and Intermediate). Goes live only with the set. */
    intermediate: { slip: 0.08, slipStyle: 'human', slipPass: 0.82, slipAttack: 0.96, slipSummon: 0.36, missResponse: 0.1, noise: 220,
      depth: 0, width: 6, width2: 6, careful: 1, samples: 1, beam: 3, know: 1, trapRisk: 1, budget: 200, work: 15, quiesce: 1, expose: 1, sanity: 1 },
    /* Advanced plays like the Advanced band (42 players, 5+ duels): they beat the old Intermediate 89%, the old Advanced 72% and the
     old Tournament 50%. Few slips, the old Edison Advanced's full move of lookahead (width 10, depth 1), and setRisk: it discounts a
     board it commits into their Set Spells and Traps (2026-12-02; before it, every Edison level attacked into Set Mirror Force and
     Set its own MST, and no setting got the rubric past 82). Chosen from 12 candidates (play/.audit/new-levels/a1, a5): 100 duels
     each, 62% vs the new Intermediate, 79% vs old Intermediate, 56% vs old Advanced, 44% vs old Tournament; rubric 87 (band 85 to 90).
     work 40 (not 55) keeps it as fast as the old Advanced: p90 194 ms, p99 729 ms, slowest 1548 ms (old: 183, 653, 1565). Lock check
     pending. */
    advanced: { slip: 0.01, slipStyle: 'human', slipPass: 0.86, slipAttack: 0.97, slipSummon: 0.6, missResponse: 0.02, noise: 50,
      depth: 1, width: 10, width2: 10, beam: 0, careful: 1, samples: 1, know: 1, trapRisk: 1, setRisk: 1, budget: 600, work: 40, quiesce: 1, expose: 1, sanity: 1 },
  },
})
