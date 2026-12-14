/* Goat brain: what the computer knows that is true in Goat only (owner: goat-engine). Master brain: js/ai.js.
 After editing, run `node build/make_ai_brains.js` to write it into js/ai.js (the BRAINS block). Plain data only. */
({
  /* Goat (2005) values (2026-11-24), from the site's Goat lessons and matchup notes (goat/data/lessons-*.js, opponents.js):
   the format is won one card at a time, so the steal (Snatch Steal), the mass removal (Heavy Storm, Mirror Force,
   Torrential, Ring of Destruction) and the cards that answer anything (Book of Moon, Nobleman, Sakuretsu, Dustshoot) are
   worth far more than a card's stats, and so are the monsters that make a plus (Sangan, Magician of Faith, Tsukuyomi,
   Breaker, D.D. Warrior Lady, Tribe-Infecting Virus, Airknight) and the two Chaos monsters. The draw cards (Pot, Graceful
   Charity, Delinquent Duo) are valued at less than what they bring in, so the computer plays them instead of holding them. */
  value: {
  'Pot of Greed': 1000, 'Graceful Charity': 900, 'Delinquent Duo': 950, 'Snatch Steal': 1500, 'Heavy Storm': 1600, 'Mirror Force': 1500,
  'Torrential Tribute': 1500, 'Ring of Destruction': 1350, 'Book of Moon': 1250, 'Scapegoat': 1350, 'Nobleman of Crossout': 1150, 'Sakuretsu Armor': 1150,
  'Trap Dustshoot': 1050, 'Raigeki Break': 1150, 'Mystical Space Typhoon': 1050, 'Dust Tornado': 950, 'Metamorphosis': 950, 'Card Destruction': 800,
  'Premature Burial': 1150, 'Call of the Haunted': 1100, 'Confiscation': 1300, 'Exiled Force': 1200, 'Solemn Judgment': 1400, 'Magic Cylinder': 1000,
  'Black Luster Soldier - Envoy of the Beginning': 2700, 'Chaos Sorcerer': 2200, 'Breaker the Magical Warrior': 1500, 'Tsukuyomi': 1350, 'Sangan': 1150,
  'Magician of Faith': 1250, 'Airknight Parshath': 1500, 'Asura Priest': 1200, 'D.D. Warrior Lady': 1300, 'Tribe-Infecting Virus': 1350,
  'Dekoichi the Battlechanted Locomotive': 1000, 'Dark Mimic LV1': 1000, 'Sinister Serpent': 600, 'Thunder Dragon': 950, 'Night Assailant': 1150,
  'Gravekeeper\'s Spy': 950, 'Mystic Tomato': 950, 'Kycoo the Ghost Destroyer': 1150, 'Magical Merchant': 950, 'Skilled White Magician': 1100,
  'Jinzo': 1700, 'Dark Magician of Chaos': 1900, 'Cyber Jar': 1200, 'Morphing Jar': 1100, 'Spirit Reaper': 1100, 'Twin-Headed Behemoth': 1100,
},
  fieldBonus: { 'Black Luster Soldier - Envoy of the Beginning': 1100, 'Chaos Sorcerer': 550, 'Thousand-Eyes Restrict': 1500, 'Airknight Parshath': 500,
  'Breaker the Magical Warrior': 150, 'Tribe-Infecting Virus': 500, 'D.D. Warrior Lady': 350, 'Asura Priest': 300, 'Sangan': 350, 'Mystic Tomato': 250,
  'Kycoo the Ghost Destroyer': 250, 'Skilled White Magician': 250, 'Jinzo': 900, 'Dark Magician of Chaos': 600, 'Spirit Reaper': 500, 'Night Assailant': 150,
  'Magician of Faith': 100, 'Sheep Token': 100 },
  // Set cards to guess at when checking the best plays (Goat's common Traps; levels without readSets)
  trapGuess: { q: 0.3, cards: [['Mirror Force', 0.35], ['Sakuretsu Armor', 0.35], ['Torrential Tribute', 0.3]] },
  /* For a level with readSets (goat-engine, 2026-12-02): the 8 Traps that answer an attack, a summon or a face-up monster.
   Weight = half the share of our 53 Goat deck lists that run it, half how often players had it Set in 1,937 saved Goat duels
   (scaled to the deck share): Ring of Destruction 44 decks / 22.5% of duels, Mirror Force 31 / 13.1%, Torrential Tribute 24 / 13.1%,
   Solemn Judgment 21 / 14.7%, Call of the Haunted 17 / 10.4%, Sakuretsu Armor 13 / 9.9%, Raigeki Break 4 / 10.1%, Magic Cylinder 3 / 5.4%.
   Trap Dustshoot and Dust Tornado are common but answer neither an attack nor a summon, so they are left out. q 0.3: the top
   decks run 6 or 7 Traps among 22 or 23 Spells and Traps. */
  setGuess: { q: 0.3, cards: [['Ring of Destruction', 0.83], ['Mirror Force', 0.53], ['Torrential Tribute', 0.47], ['Solemn Judgment', 0.47],
    ['Call of the Haunted', 0.35], ['Sakuretsu Armor', 0.31], ['Raigeki Break', 0.22], ['Magic Cylinder', 0.13]] },
  /* Traps tied to a few decks (run by 5 decks or fewer: the Burn Traps sit in 5), in game-engine's readSets shape: sig = up to 3
   non-Trap cards that mark the deck (run by 3 decks or fewer, the ones it runs most), weight = copies / 3. Left out as no threat
   to an attack or summon: Jar of Greed, Trap Dustshoot, Dust Tornado, Reckless Greed, Return from the Different Dimension,
   Mind Crush, Robbin' Goblin. Royal Decree (9 decks) and Desert Sunlight (6) are spread too wide to mark a deck. */
  deckTraps: [
    {"deck": "Burn", "sig": ["Giant Germ", "Big Shield Gardna"], "cards": [["Just Desserts", 1], ["Ojama Trio", 1], ["Secret Barrel", 1], ["Ceasefire", 0.33]]},
    {"deck": "Lockdown Burn", "sig": ["Lava Golem", "Messenger of Peace", "Stealth Bird"], "cards": [["Nightmare Wheel", 1], ["Gravity Bind", 0.67], ["Ceasefire", 0.33]]},
    {"deck": "Reasoning Gate", "sig": ["Sacred Crane", "Monster Gate", "Reasoning"], "cards": [["Ceasefire", 0.33]]},
    {"deck": "Panda Burn", "sig": ["Gyaku-Gire Panda", "Big Shield Gardna"], "cards": [["Just Desserts", 1], ["Nightmare Wheel", 1], ["Ojama Trio", 1], ["Secret Barrel", 1], ["Gravity Bind", 0.67], ["Ceasefire", 0.33]]},
    {"deck": "Relinquished", "sig": ["Manju of the Ten Thousand Hands", "Relinquished", "Black Illusion Ritual"], "cards": [["Phoenix Wing Wind Blast", 1]]},
    {"deck": "Flip Control", "sig": ["Mask of Darkness", "Golem Sentry"], "cards": [["Nightmare Wheel", 1]]},
    {"deck": "Tiger Stun", "sig": ["King Tiger Wanghu"], "cards": [["Compulsory Evacuation Device", 1], ["Light of Intervention", 0.67]]},
    {"deck": "Drain Burn", "sig": ["Wave-Motion Cannon", "Ryu Kokki"], "cards": [["Nightmare Wheel", 1], ["Seven Tools of the Bandit", 1], ["Skill Drain", 1], ["Gravity Bind", 0.67], ["Magic Jammer", 0.67]]},
    {"deck": "Bazoo Return", "sig": ["Bazoo the Soul-Eater", "Skilled Dark Magician"], "cards": [["Widespread Ruin", 1]]},
    {"deck": "Stein OTK", "sig": ["Byser Shock", "Emergency Provisions", "Gear Golem the Moving Fortress"], "cards": [["Secret Barrel", 0.33]]},
    {"deck": "Drain Beat", "sig": ["Jirai Gumo", "Zombyra the Dark", "Goblin Attack Force"], "cards": [["Skill Drain", 0.67], ["Widespread Ruin", 0.67]]},
    {"deck": "Stall Burn", "sig": ["Nimble Momonga", "Giant Germ", "Wave-Motion Cannon"], "cards": [["Just Desserts", 1], ["Nightmare Wheel", 1], ["Ojama Trio", 1]]},
    {"deck": "Warrior Control", "sig": ["D.D. Survivor", "My Body as a Shield", "Airknight Parshath"], "cards": [["Mirror Wall", 0.33]]},
    {"deck": "Chaos Zombie", "sig": ["Vampire Lord", "Book of Life"], "cards": [["Bottomless Trap Hole", 0.67]]},
    {"deck": "Jar Burn", "sig": ["Book of Taiyou", "The Shallow Grave", "Monster Reincarnation"], "cards": [["Secret Barrel", 1]]},
    {"deck": "Heavy Slump", "sig": ["Chain Energy", "Nightmare Penguin", "Golem Sentry"], "cards": [["Compulsory Evacuation Device", 1], ["Heavy Slump", 1]]},
    {"deck": "Bazoo Burn", "sig": ["Bazoo the Soul-Eater"], "cards": [["Just Desserts", 1], ["Ojama Trio", 1], ["Secret Barrel", 0.67], ["Ceasefire", 0.33]]},
    {"deck": "Last Turn", "sig": ["Jowgen the Spiritualist"], "cards": [["Self-Destruct Button", 1], ["Wall of Revealing Light", 1], ["Last Turn", 0.67]]}
  ],
  // Goat uses the shared level settings as they are
  levels: {},
  /* New levels on trial (brain split step 6; play as 'new-<level>'; players don't see them yet). new-beginner (goat-engine,
   2026-12-02): built from 100,775 Goat player decisions, not from the old Beginner. Its mistakes follow weak players' habits
   (slipStyle 'human': pass 90% of response windows, attack 95% in battle, summon or Set 72% in a Main Phase) instead of
   random buttons, it half-knows what cards are worth (know 0.4) and is only a little careful of Set cards. Version b (Dec 2): rubric 61
   (target 55 to 65), beats the old Beginner 76% and the old Intermediate 36% of 100 duels; details in notes/sessions/goat-engine/levels/.
   LOCKED Dec 2 (Zack: "yes lock it"): he approved that it wins 36% vs the old Intermediate where weak players win 44%. */
  newLevels: {
    beginner: { slip: 0.4, slipStyle: 'human', missResponse: 0.6, noise: 800, depth: 0, width: 14, careful: 0.4, samples: 1, beam: 0, know: 0.4, trapRisk: 0 },
    /* new-intermediate (goat-engine, Dec 2, on trial): plays like Goat's Intermediate-band players (rating 900 to 1100). Human-shaped
     slips at their rates (respond in 16% of windows, attack 96%, summon or Set 68%), most card values, fairly careful of Set cards.
     Version i7: rubric 79 on all 19 positions (91 on the 8 checked), beats the new Beginner 68%, old Beginner 86%, old Intermediate 52%,
     old Advanced 22%, old Tournament 24% (100 duels each; those players win 79, 46, 18, 20%). Guards pass.
     LOCKED Dec 2 (Zack: "yes lock it"): he approved the misses vs old Beginner (86% vs 79%) and old Intermediate (52% vs 46%). */
    intermediate: { slip: 0.18, slipStyle: 'human', slipPass: 0.84, slipAttack: 0.96, slipSummon: 0.68, missResponse: 0.18, noise: 400, depth: 0, width: 12, careful: 0.55, samples: 1, beam: 0, know: 0.72, trapRisk: 0.55 },
    /* new-advanced (goat-engine, Dec 2, on trial): plays like Goat's Advanced-band players (rating 1100 to 1300, 49 players). The old
     Advanced's thinking (re-checks its best 3 plays, full card values, careful of Set cards) with rare slips, shaped like those
     players' (respond in 14% of windows, attack 97%, summon or Set 64%). Version a4 (100 duels each): 77% vs new Intermediate,
     81% vs old Intermediate, 53% vs old Tournament (players 83, 52); rubric 86 on all 19 positions on 3 runs (93 on the 8 checked);
     59% vs old Advanced (players 62). Guards pass; slowest move 0.9 s vs the old Advanced's 1.3 s in the same run. Passes every lock rule.
     LOCKED Dec 2 (game-engine: passes every lock rule Zack approved, no extra OK needed). */
    /* Set-card reading on (Zack, 2026-12-02: "yes turn it on for goat advanced"): lean check vs live, rubric 100 checked / 84 all (same),
     82% vs new Intermediate (live 77%), speed the same. It counts their used Traps and reads their deck's own Traps. */
    advanced: { habits: 1, strong: 1, cardPlus: 0, slip: 0.02, slipStyle: 'human', slipPass: 0.86, slipAttack: 0.97, slipSummon: 0.64, missResponse: 0.04, noise: 90, width: 6, width2: 6, beam: 3, depth: 0, careful: 1, samples: 1, know: 1, trapRisk: 1, budget: 600, work: 55, quiesce: 1, expose: 1, sanity: 1 , readSets: 1 },
    /* new-tournament (goat-engine, Dec 2): the old Tournament's settings (no slips, one move of look-ahead, checks its best plays
     against guesses at Set cards), measured on game-engine's Dec 2 fix to the extra checks' allowance. Version B1: rubric 100 on the
     8 checked positions and 94 on all 19 on 3 runs alone, 96 on a recheck after locking (misses only drafts: G-CA-3, sometimes G-SEQ-2). 100 duels each: 52% vs new
     Advanced, 69% vs old Advanced, 81% vs old Intermediate (Tournament-band players win 75 and 92%). Guards pass. Solo speed:
     slowest move 3.0 s, slowest 1 in 100 about 2.5 s, slowest 1 in 10 under 1.2 s. Under heavy CPU load its time limit cuts the
     Set-card checks, so it plays weaker on a busy or slow device (55% vs old Advanced in a shared-CPU run).
     LOCKED Dec 2 (Zack: "yes lock the goat tournament"): he approved the miss vs new Advanced (52%, rule 65 to 85%).
     Dec 2, shipping ahead of Edison: budget 1200 -> 10000, so the time limit (twice the budget, now 20 s) is only a safety net and
     a slow phone finishes its Set-card checks instead of cutting them. Thinking stays fixed by work: 120. Zack: "if its longer but
     that means better decision making thats totally fine - players are used to playing humans and waiting much longer than that". */
    /* strong 1.5 (Zack, 2026-12-13: "We've been saying for weeks that we need these difficulties to be tuned"): against the same players on the same day, Tournament won about as often as Advanced. Where players rated 1250+ agree, Tournament now follows them at 1.5x weight (Advanced 1x in Goat, off in Edison): 60 duels each vs the old Tournament, Goat 63%, Edison 55%. */
    tournament: { habits: 1, strong: 1.5, cardPlus: 0, slip: 0, missResponse: 0, noise: 12, careful: 1, know: 1, trapRisk: 1, quiesce: 1, expose: 1, sanity: 1, depth: 1, width: 14, width2: 10, samples: 3, beam: 6, trapSamples: 2, trapTop: 4, budget: 10000, work: 120 },
  },
  // the two Chaos monsters (need a LIGHT and a DARK in the Graveyard)
  chaos: ['Black Luster Soldier - Envoy of the Beginning', 'Chaos Sorcerer'],
})
