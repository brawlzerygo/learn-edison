/* Perfect Circle brain: what the computer knows that is true in Perfect Circle only (SJC Orlando, January 2008, September 2007 banlist;
 owner: perfect-circle-engine, 2026-12-04, game-engine's OK). Master brain: js/ai.js. Rules record: play/engine-ygo/PERFECT_CIRCLE_RULES.md.
 After editing, run `node build/make_ai_brains.js` to write it into js/ai.js (the BRAINS block). Plain data only.
 Built from Goat's brain (2007 plays the Goat rules), minus the cards Forbidden in September 2007 (Pot of Greed, Graceful Charity,
 Delinquent Duo, Snatch Steal, Ring of Destruction, Metamorphosis, Confiscation, both Chaos monsters, Tsukuyomi, Tribe-Infecting Virus,
 Sinister Serpent, Cyber Jar, Thousand-Eyes Restrict), plus the 2006 to 2007 staples. Deck shares below are from the 81 Format Library
 event lists in data/pc.js (33 deck types). */
({
  /* Card values: Goat's for the cards still legal, then the new staples. The format is still won one card at a time, so removal that
   answers anything, the monsters that make a plus and the Traps every deck runs are worth more than their stats.
   Game plans of the Top 5 decks, carried by these values and the field bonuses (the computer has no separate plan reader):
   - Perfect Circle Monarch (43% of lists): Tribute Summon a Monarch for a free removal (Zaborg, Mobius, Raiza), with Treeborn Frog,
     Cyber Dragon and Destiny HEROes (Diamond Dude, Malicious, Disk Commander) as Tribute fodder and card advantage, and Light and
     Darkness Dragon as the boss that stops the opponent's first effects. Values: Monarchs, Treeborn Frog, the D-HEROes, LaDD.
   - Macro Monarch (8%): Monarchs plus Macro Cosmos and banish cards (D.D. Survivor, D.D. Scout Plane, Banisher of the Radiance) so
     the opponent's Graveyard plays stop working. Values: Macro Cosmos, Banisher; its Traps in deckTraps.
   - Diamond Dude Turbo (6%): Elemental HERO Stratos and E - Emergency Call search Destiny HERO - Diamond Dude, which flips Spells off
     the Deck for their effect; Destiny Draw and Disk Commander dig. Values: Stratos, Emergency Call, Diamond Dude, Destiny Draw.
   - Baboon Burn (6%): stall with Nimble Momonga, Green Baboon and burn Traps (Ojama Trio, Just Desserts, Secret Barrel) while
     Protector of the Sanctuary stops searches. Values: Baboon, Momonga, Protector; its burn Traps in deckTraps.
   - Gladiator Beast (5%): win a battle, then tag the Gladiator Beast out for the next from the Deck (Bestiari destroys a Spell or
     Trap, Laquari attacks for 2100), with Test Tiger and Heraklinos. Values: the Gladiator Beasts, Test Tiger, Heraklinos. */
  value: {
  'Heavy Storm': 1600, 'Mirror Force': 1500, 'Torrential Tribute': 1500, 'Book of Moon': 1250, 'Scapegoat': 1350, 'Nobleman of Crossout': 1150,
  'Sakuretsu Armor': 1150, 'Trap Dustshoot': 1050, 'Raigeki Break': 1150, 'Mystical Space Typhoon': 1050, 'Dust Tornado': 950, 'Card Destruction': 800,
  'Premature Burial': 1150, 'Call of the Haunted': 1100, 'Exiled Force': 1200, 'Solemn Judgment': 1400, 'Magic Cylinder': 1000,
  'Breaker the Magical Warrior': 1500, 'Sangan': 1150, 'Magician of Faith': 1250, 'Airknight Parshath': 1500, 'Asura Priest': 1200,
  'D.D. Warrior Lady': 1300, 'Dekoichi the Battlechanted Locomotive': 1000, 'Dark Mimic LV1': 1000, 'Thunder Dragon': 950, 'Night Assailant': 1150,
  'Gravekeeper\'s Spy': 950, 'Mystic Tomato': 950, 'Kycoo the Ghost Destroyer': 1150, 'Magical Merchant': 950, 'Skilled White Magician': 1100,
  'Jinzo': 1700, 'Dark Magician of Chaos': 1900, 'Morphing Jar': 1100, 'Spirit Reaper': 1100, 'Twin-Headed Behemoth': 1100,
  // 2006 to 2007 staples
  'Light and Darkness Dragon': 2400, 'Cyber Dragon': 1300, 'Treeborn Frog': 1100, 'Card Trooper': 1100, 'Brain Control': 1250, 'Enemy Controller': 1150,
  'Gold Sarcophagus': 1000, 'Soul Exchange': 1000, 'Crush Card Virus': 1300, 'Smashing Ground': 1050, 'Dimensional Prison': 1300,
  'Bottomless Trap Hole': 1350, 'Phoenix Wing Wind Blast': 1150, 'Royal Oppression': 1150, 'Pulling the Rug': 1000, 'Threatening Roar': 800,
  'Zaborg the Thunder Monarch': 1450, 'Mobius the Frost Monarch': 1450, 'Raiza the Storm Monarch': 1350, 'Thestalos the Firestorm Monarch': 1300,
  'Granmarg the Rock Monarch': 1250, 'Destiny HERO - Diamond Dude': 1150, 'Destiny HERO - Malicious': 1050, 'Destiny HERO - Disk Commander': 1200,
  'Destiny Draw': 900, 'Elemental HERO Stratos': 1300, 'E - Emergency Call': 1000, 'Reinforcement of the Army': 1050,
  'Macro Cosmos': 1200, 'Banisher of the Radiance': 1100, 'D.D. Survivor': 1000, 'D.D. Scout Plane': 900,
  'Green Baboon, Defender of the Forest': 1100, 'Nimble Momonga': 1000, 'Protector of the Sanctuary': 1100, 'Gyaku-Gire Panda': 1000,
  'Gladiator Beast Bestiari': 1300, 'Gladiator Beast Laquari': 1100, 'Gladiator Beast Hoplomus': 1000, 'Test Tiger': 1000,
  'Green Gadget': 1150, 'Red Gadget': 1150, 'Yellow Gadget': 1150,
},
  fieldBonus: { 'Airknight Parshath': 500, 'Breaker the Magical Warrior': 150, 'D.D. Warrior Lady': 350, 'Asura Priest': 300, 'Sangan': 350, 'Mystic Tomato': 250,
  'Kycoo the Ghost Destroyer': 250, 'Skilled White Magician': 250, 'Jinzo': 900, 'Dark Magician of Chaos': 600, 'Spirit Reaper': 500, 'Night Assailant': 150,
  'Magician of Faith': 100, 'Light and Darkness Dragon': 1200, 'Gladiator Beast Heraklinos': 900, 'Banisher of the Radiance': 300, 'Cyber Dragon': 150,
  'Treeborn Frog': 150, 'Gladiator Beast Bestiari': 200, 'Gladiator Beast Laquari': 200, 'Green Gadget': 150, 'Red Gadget': 150, 'Yellow Gadget': 150 },
  // Set cards to guess at when checking the best plays (levels without readSets): the three Traps most Perfect Circle lists run
  trapGuess: { q: 0.5, cards: [['Mirror Force', 0.35], ['Torrential Tribute', 0.35], ['Dimensional Prison', 0.3]] },
  /* For a level with readSets: the Traps that answer an attack, a summon or a face-up monster. Weight = the share of the 81 lists that
   run it (no saved Perfect Circle duels yet): Mirror Force 75, Torrential Tribute 73, Dimensional Prison 48, Solemn Judgment 45,
   Call of the Haunted 45, Threatening Roar 29, Bottomless Trap Hole 27, Phoenix Wing Wind Blast 20, Magic Cylinder 11, Sakuretsu Armor 9,
   Royal Oppression 8. Pulling the Rug (60) answers only a monster effect on a Normal Summon; Dustshoot, Dust Tornado and Crush Card Virus
   answer neither an attack nor a summon, so they are left out, as in Goat. q 0.5: the Top 5 lists' Spells and Traps are 48% Traps. */
  setGuess: { q: 0.5, cards: [['Mirror Force', 0.93], ['Torrential Tribute', 0.9], ['Dimensional Prison', 0.59], ['Solemn Judgment', 0.56],
    ['Call of the Haunted', 0.56], ['Threatening Roar', 0.36], ['Bottomless Trap Hole', 0.33], ['Phoenix Wing Wind Blast', 0.25],
    ['Magic Cylinder', 0.14], ['Sakuretsu Armor', 0.11], ['Royal Oppression', 0.1]] },
  /* Traps tied to a few deck types (run by 4 or fewer), in Goat's deckTraps shape: sig = up to 3 non-Trap cards that mark the deck
   (run by 3 deck types or fewer, the ones it runs most), weight = copies per list / 3. Left out as no threat to an attack or summon:
   Jar of Greed, Accumulated Fortune, Good Goblin Housekeeping, Reckless Greed, Mind Crush, The Transmigration Prophecy,
   Spiritual Water Art - Aoi, Interdimensional Matter Transporter, Seven Tools of the Bandit, Fake Trap. */
  deckTraps: [
    {"deck": "Macro Monarch", "sig": ["D.D. Survivor", "D.D. Scout Plane", "Zaborg the Thunder Monarch"], "cards": [["Macro Cosmos", 0.73]]},
    {"deck": "Baboon Burn", "sig": ["Gyaku-Gire Panda", "Des Koala", "Green Baboon, Defender of the Forest"], "cards": [["Ojama Trio", 1], ["Just Desserts", 0.8], ["Secret Barrel", 0.8], ["Ceasefire", 0.33], ["Mask of Restrict", 0.07]]},
    {"deck": "Gladiator Beast", "sig": ["Test Tiger", "Gladiator Beast Laquari", "Gladiator Beast Bestiari"], "cards": [["Waboku", 0.67], ["Sakuretsu Armor", 0.13]]},
    {"deck": "Gadget", "sig": ["Green Gadget", "Red Gadget", "Yellow Gadget"], "cards": [["Royal Oppression", 0.2], ["Macro Cosmos", 0.07]]},
    {"deck": "Volcanic", "sig": ["Volcanic Rocket", "Royal Firestorm Guards", "Volcanic Scattershot"], "cards": [["Raigeki Break", 0.33], ["Sakuretsu Armor", 0.33]]},
    {"deck": "Demise OTK", "sig": ["Manju of the Ten Thousand Hands", "Doom Dozer", "Demise, King of Armageddon"], "cards": [["Threatening Roar", 0.33]]},
    {"deck": "Six Samurai", "sig": ["Grandmaster of the Six Samurai", "The Six Samurai - Irou", "The Six Samurai - Zanji"], "cards": [["Widespread Ruin", 0.25]]},
    {"deck": "Ocean Control", "sig": ["Elemental HERO Ocean", "Elemental HERO Neos Alius", "Skyscraper 2 - Hero City"], "cards": [["Needle Ceiling", 0.17], ["Royal Oppression", 0.08], ["Sakuretsu Armor", 0.08]]},
    {"deck": "Monarch", "sig": ["Mobius the Frost Monarch", "Zaborg the Thunder Monarch", "Cold Wave"], "cards": [["Widespread Ruin", 0.33]]},
    {"deck": "Wind Beat", "sig": ["Hunter Owl", "Flying Kamakiri #1", "Winged Rhynos"], "cards": [["Icarus Attack", 1]]},
    {"deck": "Volcanic Monarch", "sig": ["Volcanic Shell", "Crystal Seer", "Volcanic Rocket"], "cards": [["Sakuretsu Armor", 0.17]]},
    {"deck": "Panda Burn", "sig": ["Gyaku-Gire Panda", "Des Koala", "Goblin of Greed"], "cards": [["Just Desserts", 1], ["Ojama Trio", 1], ["Secret Barrel", 1], ["Mask of Restrict", 0.67], ["Desert Sunlight", 0.33]]},
    {"deck": "Counter Fairy", "sig": ["Bountiful Artemis", "Harvest Angel of Wisdom", "Luminous Spark"], "cards": [["Magic Drain", 1]]},
    {"deck": "Spirit Control", "sig": ["Maharaghi", "Mystic Box", "Asura Priest"], "cards": [["Widespread Ruin", 0.33]]},
    {"deck": "Stall Mill", "sig": ["Needle Worm", "Necroface", "Morphing Jar #2"], "cards": [["Macro Cosmos", 1]]},
    {"deck": "Chain Burn", "sig": ["Poison of the Old Man", "Lava Golem", "Chain Strike"], "cards": [["Dimension Wall", 1], ["Just Desserts", 1], ["Ojama Trio", 1], ["Secret Barrel", 1], ["Waboku", 1], ["Threatening Roar", 0.67], ["Ceasefire", 0.33]]},
    {"deck": "Baboon Stun", "sig": ["Nimble Momonga", "Pyramid Turtle", "Amazoness Chain Master"], "cards": [["Skill Drain", 1], ["Royal Oppression", 0.67], ["Mask of Restrict", 0.33], ["Skull Lair", 0.33]]},
    {"deck": "Macro Stun", "sig": ["D.D. Survivor", "Gravekeeper's Servant", "Soul Taker"], "cards": [["Macro Cosmos", 1]]},
    {"deck": "Drain Burn", "sig": ["Wave-Motion Cannon", "Dark Mimic LV3"], "cards": [["Skill Drain", 1], ["Dimension Wall", 1], ["Ceasefire", 0.33]]}
  ],
  // the shared level settings as they are, like Goat
  levels: {},
  /* The four levels are Goat's locked levels, unchanged (game-engine, 2026-12-04: "start from Goat's brain and locked levels").
   Not tuned on Perfect Circle duels yet; tune them from players' duels once the format is live. */
  newLevels: {
    beginner: { slip: 0.4, slipStyle: 'human', missResponse: 0.6, noise: 800, depth: 0, width: 14, careful: 0.4, samples: 1, beam: 0, know: 0.4, trapRisk: 0 },
    intermediate: { slip: 0.18, slipStyle: 'human', slipPass: 0.84, slipAttack: 0.96, slipSummon: 0.68, missResponse: 0.18, noise: 400, depth: 0, width: 12, careful: 0.55, samples: 1, beam: 0, know: 0.72, trapRisk: 0.55 },
    advanced: { habits: 1, slip: 0.02, slipStyle: 'human', slipPass: 0.86, slipAttack: 0.97, slipSummon: 0.64, missResponse: 0.04, noise: 90, width: 6, width2: 6, beam: 3, depth: 0, careful: 1, samples: 1, know: 1, trapRisk: 1, budget: 600, work: 55, quiesce: 1, expose: 1, sanity: 1, readSets: 1 },
    tournament: { habits: 1, slip: 0, missResponse: 0, noise: 12, careful: 1, know: 1, trapRisk: 1, quiesce: 1, expose: 1, sanity: 1, depth: 1, width: 14, width2: 10, samples: 3, beam: 6, trapSamples: 2, trapTop: 4, budget: 10000, work: 120 },
  },
  // both Chaos monsters are Forbidden in September 2007
  chaos: [],
})
