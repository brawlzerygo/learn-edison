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
  /* Edison Tournament rebuild (edison-engine 2026-12-05, from 1,925 live Tournament duels vs players rated 1250+). valuePlus, gyValue,
   gyFuel and setBonus count only for a level with cardPlus (Edison Tournament, newLevels.tournament below), so the other live levels
   keep their values. Read by cardValue, evalCore and gyWorth in js/ai.js.
   valuePlus: Reckless Greed draws 2 now and costs the next 2 draws, which the lookahead never sees, so a Set copy at the Trap-role
   worth fired in 99% of its windows (strong players 4%: they hold it for the End Phase or a chain). Worth about the 2 cards it draws. */
  valuePlus: { 'Reckless Greed': 1500 },
  /* gyValue: a card with a Graveyard effect is worth this much sitting in the Graveyard (either side), so Dark Grepher's mill counts,
   Necro Gardna isn't spent on any attack (players 38%, computer 84%) and Vayu isn't banished at the first chance (28% vs 87%). */
  gyValue: { 'Plaguespreader Zombie': 500, 'Necro Gardna': 600, 'Blackwing - Vayu the Emblem of Honor': 400, 'Treeborn Frog': 500,
    'Destiny HERO - Malicious': 400, 'Il Blud': 300 },
  /* gyFuel: DARKs in my Graveyard pay for Dark Armed Dragon (exactly 3) while one is in my hand or Deck (per each, up to max; over
   3 with it in hand costs over each), and feed its destroy effect once it is face-up on my field (ammo each). */
  gyFuel: { attr: 'DARK', users: ['Dark Armed Dragon'], per: 250, ammo: 300, max: 3, over: 250 },
  /* setBonus: extra worth of my own Set monster that strong players Set rather than summon face-up (Set rate players vs computer):
   Dandylion 88% vs 10% (an attack on it makes 2 tokens), Giant Rat 67% vs 28%, Vayu 54% vs 12%, Sangan 53% vs 6%,
   D.D. Warrior Lady 48% vs 8%, Plaguespreader Zombie 43% vs 5%. A face-up low-ATK monster is a free attack for them. */
  setBonus: { 'Dandylion': 350, 'Giant Rat': 250, 'Blackwing - Vayu the Emblem of Honor': 250, 'Sangan': 150, 'D.D. Warrior Lady': 200,
    'Plaguespreader Zombie': 150 },
  /* On the field a monster is worth its stats plus what its effect keeps doing there; cards like Battle Fader or Gorz
   are worth a lot in the hand and little once summoned. */
  fieldBonus: { 'Dark Armed Dragon': 1400, 'Stardust Dragon': 700, 'Brionac, Dragon of the Ice Barrier': 700, 'Dark End Dragon': 500, 'Blackwing - Gale the Whirlwind': 300,
  'Card Trooper': 300, 'Spirit Reaper': 500, 'Dupe Frog': 500, 'Substitoad': 500, 'Thought Ruler Archfiend': 300, 'Blackwing Armor Master': 600, 'Goyo Guardian': 300,
  'Tragoedia': 300, 'Elemental HERO Ocean': 300, 'Swap Frog': 200, 'Blackwing - Sirocco the Dawn': 200, 'Armory Arm': 300, 'Red Dragon Archfiend': 300 },
  // which Set cards to guess at when checking the best plays (none for Edison: an Edison list tested no better, 2026-11-27)
  trapGuess: null,
  /* The Set Traps the new levels guess at (2026-12-02; only levels with setRisk read it, so the live levels are unchanged). Weight: the
   share of the 55 Edison decks that run the Trap in the Main Deck (play/.audit/new-levels/trap-shares.mjs). Only Traps that answer my
   plays are listed: Trap Dustshoot (49%), Call of the Haunted (36%), Dust Tornado (18%) and Return from the Different Dimension (16%)
   are left out. q: these are 54% of the Trap copies in the decks, and some Set cards are Spells, so about half a Set card is one. */
  setGuess: { q: 0.5, cards: [['Mirror Force', 0.71], ['Solemn Judgment', 0.71], ['Torrential Tribute', 0.6], ['Bottomless Trap Hole', 0.56],
    ['Dimensional Prison', 0.51], ['Starlight Road', 0.33], ['Royal Oppression', 0.18]] },
  /* Traps tied to one deck (run by 3 decks or fewer), in game-engine's readSets shape: sig = up to 3 non-Trap cards that mark the deck
   (run by 3 decks or fewer, the ones it runs most), weight = copies / 3. Diva Hero has no marking card and is left out. */
  deckTraps: [
    {"deck": "Blackwing", "sig": ["Blackwing - Blizzard the Far North", "Blackwing - Bora the Spear", "Blackwing - Kalut the Moon Shadow"], "cards": [["Icarus Attack", 1]]},
    {"deck": "Hybrid", "sig": ["Blackwing - Kalut the Moon Shadow", "Black Whirlwind", "Blackwing - Blizzard the Far North"], "cards": [["Icarus Attack", 1]]},
    {"deck": "Hero Frog", "sig": ["Dupe Frog", "Evil HERO Malicious Edge", "Junk Synchron"], "cards": [["Raigeki Break", 1]]},
    {"deck": "Junk Frog", "sig": ["Junk Synchron", "Dupe Frog", "Raiza the Storm Monarch"], "cards": [["Threatening Roar", 0.67]]},
    {"deck": "Diva Hero Beat", "sig": ["Gemini Spark"], "cards": [["Hero Blast", 0.67]]},
    {"deck": "Lightsworn", "sig": ["Solar Recharge", "Wulf, Lightsworn Beast", "Celestia, Lightsworn Angel"], "cards": [["Royal Decree", 0.67]]},
    {"deck": "Gladiator Beast", "sig": ["Shrink", "Test Tiger", "Elemental HERO Prisma"], "cards": [["Trap Stun", 0.33], ["Gladiator Beast War Chariot", 0.67]]},
    {"deck": "Hero Beat", "sig": ["Gemini Spark", "Elemental HERO Captain Gold", "Skyscraper"], "cards": [["Hero Blast", 0.67]]},
    {"deck": "Norleras", "sig": ["Phantom of Chaos", "The Dark Creator", "Sky Scourge Norleras"], "cards": [["Treacherous Trap Hole", 0.33]]},
    {"deck": "Ancient Gear", "sig": ["Ancient Gear Gadjiltron Dragon", "Geartown", "Machina Peacekeeper"], "cards": [["Raigeki Break", 1]]},
    {"deck": "Gemini", "sig": ["Gemini Spark", "Supervise", "Blazewing Butterfly"], "cards": [["Reinforce Truth", 1], ["Ultimate Offering", 0.67], ["Imperial Iron Wall", 0.67], ["Scrap-Iron Scarecrow", 0.67]]},
    {"deck": "Gravekeeper", "sig": ["Gravekeeper's Assailant", "Gravekeeper's Commandant", "Gravekeeper's Stele"], "cards": [["Rite of Spirit", 1]]},
    {"deck": "Machina Roid", "sig": ["Armoroid", "Expressroid", "Drillroid"], "cards": [["Raigeki Break", 0.33]]},
    {"deck": "Quickdraw Volcanic", "sig": ["Quickdraw Synchron", "Volcanic Rocket", "Volcanic Shell"], "cards": [["Royal Decree", 0.67]]},
    {"deck": "Alien", "sig": ["Alien Ammonite", "Alien Shocktrooper", "Alien Warrior"], "cards": [["Imperial Iron Wall", 0.67], ["Offering to the Snake Deity", 0.67], ["Planet Pollutant Virus", 0.67]]},
    {"deck": "Anti-Meta", "sig": ["Doomcaliber Knight", "King Tiger Wanghu", "Breaker the Magical Warrior"], "cards": [["Mind Crush", 0.33]]},
    {"deck": "Assault Mode", "sig": ["Assault Beast", "Arcane Apprentice", "D.D. Crow"], "cards": [["Assault Mode Activate", 1]]},
    {"deck": "Bushi", "sig": ["Kuraz the Light Monarch", "Magic Planter", "Solidarity"], "cards": [["Imperial Custom", 0.67], ["Scrubbed Raid", 1], ["Jar of Greed", 1]]},
    {"deck": "Cloudian", "sig": ["Cloudian - Acid Cloud", "Cloudian - Altus", "Cloudian - Cirrostratus"], "cards": [["Begone, Knave!", 0.33], ["Ultimate Offering", 0.67]]},
    {"deck": "Codarus", "sig": ["A Legendary Ocean", "Codarus", "Mother Grizzly"], "cards": [["Forgotten Temple of the Deep", 0.33]]},
    {"deck": "Crystal Beast", "sig": ["Crystal Beacon", "Crystal Beast Sapphire Pegasus", "Crystal Beast Topaz Tiger"], "cards": [["Crystal Raigeki", 1], ["Trap Stun", 0.67]]},
    {"deck": "Earthbound Immortal", "sig": ["Book of Life", "Earthbound Immortal Aslla piscu", "Geartown"], "cards": [["Revival of the Immortals", 0.67], ["Earthbound Wave", 1]]},
    {"deck": "Insect", "sig": ["Aztekipede, the Worm Warrior", "Flying Kamakiri 1", "Howling Insect"], "cards": [["Lair Wire", 0.67]]},
    {"deck": "Koa'ki Meiru", "sig": ["Core Transport Unit", "Iron Core of Koa'ki Meiru", "Koa'ki Meiru Boulder"], "cards": [["Core Reinforcement", 1], ["Iron Core Luster", 0.33]]},
    {"deck": "Neo-Spacian", "sig": ["Convert Contact", "Cross Porter", "Neo-Spacian Aqua Dolphin"], "cards": [["Mind Crush", 0.33]]},
    {"deck": "Morphtronic", "sig": ["Machine Duplication", "Morphtronic Boarden", "Morphtronic Celfon"], "cards": [["Morphtronic Bind", 1]]},
    {"deck": "Ojama", "sig": ["Instant Fusion", "Junk Synchron", "Ojama Blue"], "cards": [["Treacherous Trap Hole", 0.67]]},
    {"deck": "Psychic", "sig": ["Overdrive Teleporter", "Brain Research Lab", "Krebons"], "cards": [["Treacherous Trap Hole", 0.33]]},
    {"deck": "Uria", "sig": ["Magic Planter", "Uria, Lord of Searing Flames", "Des Lacooda"], "cards": [["Gravity Bind", 0.33], ["Imperial Custom", 1], ["Mask of Restrict", 0.33], ["Metal Reflect Slime", 0.67], ["Nightmare Wheel", 1], ["Pole Position", 0.33], ["Wall of Revealing Light", 0.33], ["Zoma the Spirit", 1]]},
    {"deck": "X-Saber", "sig": ["Giant Rat", "X-Saber Airbellum", "XX-Saber Emmersblade"], "cards": [["Gravity Bind", 0.33], ["Gottoms' Emergency Call", 1]]},
  ],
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
     2026-12-02 (play/.audit/new-levels/lock-adv/REPORT.md), 200 duels each: 63.5% vs new Intermediate, 79% vs old Intermediate, 61.5% vs
     old Advanced, 46.5% vs old Tournament; rubric 84 on 3 runs; guards pass.
     LOCKED 2026-12-02 on Zack's OK ("yes lock the edison advanced") with approved misses: 63.5% vs new Intermediate (rule 65 to 85),
     79% vs old Intermediate (players 89), 61.5% vs old Advanced (players 72), rubric 84 to 87 by the dice (band 85 to 90). Passes:
     46.5% vs old Tournament (players 50), speed within 15% of the old Advanced (slowest 1548 vs 1565 ms), guards. Goes live only with the set. */
    advanced: { habits: 1, setAfter: 1, slip: 0.01, slipStyle: 'human', slipPass: 0.86, slipAttack: 0.97, slipSummon: 0.6, missResponse: 0.02, noise: 50,
      depth: 1, width: 10, width2: 10, beam: 0, careful: 1, samples: 1, know: 1, trapRisk: 1, setRisk: 1, budget: 600, work: 40, quiesce: 1, expose: 1, sanity: 1 },
    /* Tournament: no slips, a full move of lookahead with 3 hidden-hand guesses, re-checks its best 3 plays a move deeper and against
     guesses at your Set cards, reads your Set cards from the Edison staples and your deck's own Traps (and rules out the ones you've
     used up), and checks its own Damage Step plays (readSets, dmgStep). Chosen from candidates t5 to t10 (play/.audit/new-levels/t7,
     t10): rubric 95 (band 95 to 99; the earlier candidates scored 100); 81% vs old Intermediate, 47% vs the new Advanced; speed equal to
     or faster than the old Tournament in the same session (p90 582 vs 570 ms, p99 2045 vs 2391 ms).
     LOCKED 2026-12-03 on Zack's OK ("if it's close, we can lock it... let's get this out"): one rubric run instead of 3, and the runs vs
     old Advanced and old Tournament stopped early; the miss vs the new Advanced (47%, rule 65 to 85) matches Goat Tournament's approved
     miss. More tuning comes from real players' duels once it's live. */
    /* cardPlus on (edison-engine 2026-12-07, a player's report R-1339): the Graveyard terms (gyValue, gyFuel, setBonus, valuePlus) were
     meant for this level but only turned on with a `strong` key no level had, so live Tournament scored Dark Grepher's and Armageddon
     Knight's mill at 15 a card: it Normal Summoned Grepher on turn 1 and held Armageddon Knight with Necro Gardna, Plaguespreader
     Zombie and Dark Armed Dragon in the Deck. With it on it Normal Summons Armageddon Knight and mills Necro Gardna. Guard AI54.
     Zack's go-ahead: Start building on the R-1339 card (2026-12-07). */
    /* strong 1.5 (Zack, 2026-12-13: "We've been saying for weeks that we need these difficulties to be tuned"): against the same players on the same day, Tournament won about as often as Advanced. Where players rated 1250+ agree, Tournament now follows them at 1.5x weight (Advanced 1x in Goat, off in Edison): 60 duels each vs the old Tournament, Goat 63%, Edison 55%. */
    tournament: { habits: 1, strong: 1.5, setAfter: 1, slip: 0, missResponse: 0, noise: 12, depth: 1, width: 14, width2: 10, careful: 1, samples: 3, beam: 3, know: 1, trapRisk: 1,
      trapSamples: 2, trapTop: 1, budget: 1200, work: 50, quiesce: 1, expose: 1, sanity: 1, setRisk: 1, readSets: 1, dmgStep: 1, cardPlus: 1 },
  },
})
