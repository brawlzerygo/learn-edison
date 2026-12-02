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
  // Set cards to guess at when checking the best plays (Goat's common Traps)
  trapGuess: { q: 0.3, cards: [['Mirror Force', 0.35], ['Sakuretsu Armor', 0.35], ['Torrential Tribute', 0.3]] },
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
     old Advanced 22%, old Tournament 24% (100 duels each; those players win 79, 46, 18, 20%). Guards pass. Waiting on the lock call. */
    intermediate: { slip: 0.18, slipStyle: 'human', slipPass: 0.84, slipAttack: 0.96, slipSummon: 0.68, missResponse: 0.18, noise: 400, depth: 0, width: 12, careful: 0.55, samples: 1, beam: 0, know: 0.72, trapRisk: 0.55 },
  },
  // the two Chaos monsters (need a LIGHT and a DARK in the Graveyard)
  chaos: ['Black Luster Soldier - Envoy of the Beginning', 'Chaos Sorcerer'],
})
