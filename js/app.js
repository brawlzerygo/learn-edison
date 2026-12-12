/* A reload starts at the top of the page (Zack, 2026-12-02: a refresh "puts me to the bottom of the web page"): Build & buy
   opens blank, so the page was much shorter than before the reload and the browser's remembered position became the bottom. */
try{if((performance.getEntriesByType('navigation')[0]||{}).type==='reload'){history.scrollRestoration='manual';scrollTo(0,0);
  addEventListener('load',()=>setTimeout(()=>{if(scrollY)scrollTo(0,0)},0),{once:true})}}catch(e){}
/* ============ STORAGE (safe) ============ */
const store={
  get(k,d){try{const v=localStorage.getItem('edison:'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('edison:'+k,JSON.stringify(v))}catch(e){}}
};

/* ============ BANLIST (March 2010 TCG) ============ */
const BAN={
F:["Black Luster Soldier - Envoy of the Beginning","Butterfly Dagger - Elma","Card of Safe Return","Change of Heart","Chaos Emperor Dragon - Envoy of the End","Confiscation","Crush Card Virus","Cyber Jar","Cyber-Stein","Dark Hole","Dark Magician of Chaos","Dark Strike Fighter","Delinquent Duo","Destiny HERO - Disk Commander","Dimension Fusion","Exchange of the Spirit","Fiber Jar","Graceful Charity","Harpie's Feather Duster","Imperial Order","Last Turn","Last Will","Magical Scientist","Magician of Faith","Makyura the Destructor","Metamorphosis","Mirage of Nightmare","Monster Reborn","Painful Choice","Pot of Greed","Premature Burial","Raigeki","Ring of Destruction","Sinister Serpent","Snatch Steal","The Forceful Sentry","Thousand-Eyes Restrict","Time Seal","Tribe-Infecting Virus","Tsukuyomi","Victory Dragon","Witch of the Black Forest","Yata-Garasu"],
L:["Advanced Ritual Art","Allure of Darkness","Black Rose Dragon","Blackwing - Gale the Whirlwind","Brain Control","Brionac, Dragon of the Ice Barrier","Burial from a Different Dimension","Call of the Haunted","Card Destruction","Card Trooper","Ceasefire","Chaos Sorcerer","Charge of the Light Brigade","Cold Wave","Dark Armed Dragon","Destiny Draw","Elemental HERO Stratos","Emergency Teleport","Exodia the Forbidden One","Foolish Burial","Future Fusion","Giant Trunade","Gladiator Beast Bestiari","Gorz the Emissary of Darkness","Goyo Guardian","Gravity Bind","Heavy Storm","Left Arm of the Forbidden One","Left Leg of the Forbidden One","Level Limit - Area B","Limiter Removal","Lumina, Lightsworn Summoner","Magic Cylinder","Magical Explosion","Marshmallon","Megamorph","Mezuki","Mind Control","Mind Crush","Mind Master","Mirror Force","Monster Gate","Morphing Jar","Mystical Space Typhoon","Necro Gardna","Necroface","Neo-Spacian Grand Mole","Night Assailant","Ojama Trio","One for One","Overload Fusion","Plaguespreader Zombie","Reasoning","Reinforcement of the Army","Rescue Cat","Return from the Different Dimension","Right Arm of the Forbidden One","Right Leg of the Forbidden One","Sangan","Scapegoat","Snipe Hunter","Solemn Judgment","Spirit Reaper","Summoner Monk","Swords of Revealing Light","The Transmigration Prophecy","Torrential Tribute","Tragoedia","Trap Dustshoot","Wall of Revealing Light"],
S:["Black Whirlwind","Bottomless Trap Hole","Chain Strike","Cyber Dragon","Dandylion","Demise, King of Armageddon","Destiny HERO - Malicious","Goblin Zombie","Gold Sarcophagus","Honest","Judgment Dragon","Lonefire Blossom","Magical Stone Excavation","Royal Decree","Royal Oppression","Skill Drain","Treeborn Frog","Ultimate Offering","United We Stand"]
};
function banStatus(name){for(const k of ['F','L','S'])if(BAN[k].includes(name))return k;return null}

/* ============ CARDS ============
 kind: normal | effect | synchro | fusion | spell | trap | token
 Text is a short plain-English summary of the 2010 card text, not the official wording. */
const C={};
function M(id,name,kind,attr,lv,race,atk,def,text,o={}){C[id]=Object.assign({id,name,kind,attr,lv,race,atk,def,text},o)}
function ST(id,name,kind,sub,text,o={}){C[id]=Object.assign({id,name,kind,sub,text},o)}

// Synchros
M('armory','Armory Arm','synchro','LIGHT',4,'Machine',1800,1200,'1 Tuner + 1 or more non-Tuners. Once per turn, equip it to a monster (or unequip it). The equipped monster gains 1000 ATK. When that monster destroys a monster by battle, your opponent takes damage equal to the destroyed monster\'s ATK.');
M('catastor','Ally of Justice Catastor','synchro','DARK',5,'Machine',2200,1200,'1 Tuner + 1 or more non-Tuners. When it battles a non-DARK monster, destroy that monster at the start of the Damage Step.');
M('android','Magical Android','synchro','LIGHT',5,'Psychic',2400,1700,'1 Tuner + 1 or more non-Tuners. In your End Phase, gain 600 LP for each Psychic monster you control.');
M('junkwarrior','Junk Warrior','synchro','DARK',5,'Warrior',2300,1300,'"Junk Synchron" + 1 or more non-Tuners. When Synchro Summoned, it gains ATK equal to the total ATK of your Level 2 or lower monsters.',{req:'synchron'});
M('goyo','Goyo Guardian','synchro','EARTH',6,'Warrior',2800,2000,'1 Tuner + 1 or more non-Tuners. When it destroys your opponent\'s monster by battle, you can Special Summon that monster to your field in Defense Position. In Edison, any Tuner works as material.');
M('brionac','Brionac, Dragon of the Ice Barrier','synchro','WATER',6,'Sea Serpent',2300,1400,'1 Tuner + 1 or more non-Tuners. Discard any number of cards to return that many cards on the field to the hand. In Edison it has no once-per-turn limit and can hit either side of the field.');
M('drill','Drill Warrior','synchro','EARTH',6,'Warrior',2400,1300,'1 "Synchron" Tuner + 1 or more non-Tuners. Main Phase 1: halve its ATK to attack directly. Main Phase 1: discard 1 card to banish it until your next Standby Phase. When it comes back, add 1 monster from your GY to your hand.',{req:'synchron'});
M('blackrose','Black Rose Dragon','synchro','FIRE',7,'Dragon',2400,1800,'1 Tuner + 1 or more non-Tuners. When it is Synchro Summoned, you can destroy all cards on the field. Once per turn, banish 1 Plant from your GY to switch an opponent\'s Defense Position monster to Attack Position with 0 ATK.');
M('fairy','Ancient Fairy Dragon','synchro','LIGHT',7,'Dragon',2100,3000,'1 Tuner + 1 or more non-Tuners. Once per turn, Special Summon a Level 4 or lower monster from your hand (you skip that Battle Phase). Once per turn, destroy the Field Spells on the field, gain 1000 LP, then you can add a Field Spell from your Deck.');
M('arcanite','Arcanite Magician','synchro','LIGHT',7,'Spellcaster',400,1800,'1 Tuner + 1 or more non-Tuner Spellcasters. When Synchro Summoned, it gets 2 Spell Counters. It gains 1000 ATK per counter. Remove 1 counter to destroy 1 card on the field.',{nonRace:'Spellcaster'});
M('armormaster','Blackwing Armor Master','synchro','DARK',7,'Winged Beast',2500,1500,'1 "Blackwing" Tuner + 1 or more non-Tuners. It cannot be destroyed by battle, and you take no battle damage from its battles. It can put Wedge Counters on monsters it battles, then remove them to make those monsters 0 ATK and DEF.',{req:'blackwing'});
M('stardust','Stardust Dragon','synchro','WIND',8,'Dragon',2500,2000,'1 Tuner + 1 or more non-Tuners. When a card or effect is activated that would destroy a card on the field, you can Tribute this card to negate it and destroy it. If it left the field this way, it can come back in the End Phase.');
M('thought','Thought Ruler Archfiend','synchro','DARK',8,'Psychic',2700,2300,'1 Tuner + 1 or more non-Tuners. When it destroys a monster by battle, gain LP equal to that monster\'s original ATK. When a Trap Card targets 1 Psychic monster you control, you can pay 1000 LP to negate it and destroy it.');
M('colossal','Colossal Fighter','synchro','DARK',8,'Warrior',2800,1000,'1 Tuner + 1 or more non-Tuners. Gains 100 ATK for each Warrior in both Graveyards. When it is destroyed by battle, you can Special Summon 1 Warrior from either Graveyard, including itself.');
M('rda','Red Dragon Archfiend','synchro','DARK',8,'Dragon',3000,2000,'1 Tuner + 1 or more non-Tuners. After it attacks a Defense Position monster, destroy all Defense Position monsters your opponent controls. In your End Phase, destroy your other monsters that did not attack.');
M('mistwurm','Mist Wurm','synchro','WATER',9,'Aqua',2500,1500,'1 Tuner + 2 or more non-Tuners. When it is Synchro Summoned, return up to 3 cards on the field to the hand.',{minNon:2});
M('ctfd','Chimeratech Fortress Dragon','fusion','DARK',8,'Machine',0,0,'"Cyber Dragon" + 1 or more Machines. Summon it by sending those cards from either side of the field to the GY. No Polymerization needed. Its ATK is 1000 for each material used.');
M('azero','Elemental HERO Absolute Zero','fusion','WATER',8,'Warrior',2500,2000,'1 "HERO" monster + 1 WATER monster. Gains 500 ATK for each other WATER monster on the field. When it leaves the field, destroy all monsters your opponent controls.');

// Tuners
M('plague','Plaguespreader Zombie','effect','DARK',2,'Zombie',400,200,'Tuner. If it is in your GY, put 1 card from your hand on top of your Deck to Special Summon it. If summoned this way, it is banished when it leaves the field.',{tuner:true});
M('junk','Junk Synchron','effect','DARK',3,'Warrior',1300,500,'Tuner. When Normal Summoned, Special Summon 1 Level 2 or lower monster from your GY in Defense Position. Its effects are negated.',{tuner:true,synchron:true});
M('quickdraw','Quickdraw Synchron','effect','WIND',5,'Machine',700,1400,'Tuner. Special Summon it from your hand by sending 1 monster from your hand to the GY. It counts as any "Synchron" Tuner, but it can only be used for Synchros that need a "Synchron" Tuner.',{tuner:true,synchron:true,onlySynchron:true});
M('debris','Debris Dragon','effect','WIND',4,'Dragon',1000,2000,'Tuner. When Normal Summoned, Special Summon 1 monster with 500 or less ATK from your GY in Attack Position, effects negated. It can only be material for a Dragon Synchro, and the other materials cannot be Level 4.',{tuner:true,debris:true});
M('gale','Blackwing - Gale the Whirlwind','effect','DARK',3,'Winged Beast',1300,400,'Tuner. Special Summon it from your hand if you control another "Blackwing". Once per turn, halve the ATK and DEF of 1 face-up opponent\'s monster.',{tuner:true,blackwing:true});
M('blizzard','Blackwing - Blizzard the Far North','effect','DARK',2,'Winged Beast',1300,0,'Tuner. When Normal Summoned, Special Summon 1 Level 4 or lower "Blackwing" from your GY.',{tuner:true,blackwing:true});
M('vayu','Blackwing - Vayu the Emblem of Honor','effect','DARK',1,'Winged Beast',800,0,'Tuner. From your GY, banish it and 1 non-Tuner Blackwing in your GY to Special Summon a Blackwing Synchro whose Level equals their total. That Synchro\'s effects are negated. It cannot be Synchro Material any other way.',{tuner:true,blackwing:true,gyOnly:true});
M('diva','Deep Sea Diva','effect','WATER',2,'Sea Serpent',200,400,'Tuner. When Normal Summoned, Special Summon 1 Level 3 or lower Sea Serpent from your Deck.',{tuner:true});
M('krebons','Krebons','effect','DARK',2,'Psychic',1200,400,'Tuner. When it is targeted for an attack, you can pay 800 LP to negate that attack.',{tuner:true});
M('resonator','Dark Resonator','effect','DARK',3,'Fiend',1300,300,'Tuner. Once per turn, it cannot be destroyed by battle.',{tuner:true});
M('flamguard','Flamvell Guard','normal','FIRE',1,'Dragon',100,2000,'Tuner. A Normal Monster with no effect, often used as a big wall that can also become Synchro Material.',{tuner:true});

// Non-Tuners
M('dandylion','Dandylion','effect','WIND',3,'Plant',300,300,'When this card is sent to the GY, Special Summon 2 Fluff Tokens (Plant, WIND, Level 1, 0/0) in Defense Position. They cannot be Tributed for a Tribute Summon the turn they are summoned.');
M('lonefire','Lonefire Blossom','effect','FIRE',3,'Plant',500,1400,'Once per turn, Tribute 1 face-up Plant to Special Summon 1 Plant from your Deck.');
M('sangan','Sangan','effect','DARK',3,'Fiend',1000,600,'When this card is sent from the field to the GY, add 1 monster with 1500 or less ATK from your Deck to your hand.');
M('morphing','Morphing Jar','effect','EARTH',2,'Rock',700,600,'FLIP: Both players discard their hands, then draw 5 cards.');
M('cyberdragon','Cyber Dragon','effect','LIGHT',5,'Machine',2100,1600,'If your opponent controls a monster and you control none, you can Special Summon this card from your hand.');
M('caius','Caius the Shadow Monarch','effect','DARK',6,'Fiend',2400,1000,'When Tribute Summoned, banish 1 card on the field. If it was a DARK monster, deal 1000 damage to its controller.');
M('gorz','Gorz the Emissary of Darkness','effect','DARK',7,'Fiend',2700,2500,'When you take damage from an opponent\'s attack or effect while you control no cards, Special Summon it from your hand. Then gain LP or summon a token, depending on the damage type.');
M('tragoedia','Tragoedia','effect','DARK',10,'Fiend','?','?','When you take battle damage, Special Summon it from your hand. Its ATK and DEF are 600 for each card in your hand. It can steal monsters and change its Level.');
M('ryko','Ryko, Lightsworn Hunter','effect','LIGHT',2,'Beast',200,100,'FLIP: You can destroy 1 card on the field. Then send the top 3 cards of your Deck to the GY.');
M('hamster','Super-Nimble Mega Hamster','effect','EARTH',3,'Beast',1100,1800,'FLIP: Special Summon 1 Level 3 or lower monster from your Deck in face-down Defense Position.');
M('gardna','Necro Gardna','effect','DARK',3,'Warrior',600,1300,'During your opponent\'s turn, banish this card from your GY to negate 1 attack.');
M('honest','Honest','effect','LIGHT',4,'Fairy',1100,1900,'During the Damage Step, when your LIGHT monster battles, send this card from your hand to the GY. Your monster gains ATK equal to the opponent monster\'s ATK.');
M('marshmallon','Marshmallon','effect','LIGHT',3,'Fairy',300,500,'Cannot be destroyed by battle. When it is attacked face-down, the attacker takes 1000 damage.');
M('raioh','Thunder King Rai-Oh','effect','LIGHT',4,'Thunder',1900,800,'Neither player can add cards from the Deck to the hand except by drawing. Send it to the GY to negate an opponent\'s Special Summon.');
M('trooper','Card Trooper','effect','EARTH',3,'Machine',400,400,'Once per turn, send up to 3 cards from the top of your Deck to the GY. It gains 500 ATK for each. When it is destroyed, draw 1 card.');
M('ddcrow','D.D. Crow','effect','DARK',1,'Winged Beast',100,100,'Discard this card to banish 1 card from your opponent\'s GY. You can use it on either player\'s turn.');
M('treeborn','Treeborn Frog','effect','WATER',1,'Aqua',100,100,'In your Standby Phase, if it is in your GY and you control no Spells or Traps, Special Summon it. In Edison there is no once-per-turn limit.');
M('breaker','Breaker the Magical Warrior','effect','DARK',4,'Spellcaster',1600,1000,'When Normal Summoned, it gets 1 Spell Counter (+300 ATK). Remove the counter to destroy 1 Spell or Trap.');
M('dad','Dark Armed Dragon','effect','DARK',7,'Dragon',2800,1000,'Special Summon it from your hand if exactly 3 DARK monsters are in your GY. Banish 1 DARK monster from your GY to destroy 1 card on the field.');
M('sorcerer','Chaos Sorcerer','effect','DARK',6,'Spellcaster',2300,2000,'Special Summon it by banishing 1 LIGHT and 1 DARK monster from your GY. Once per turn, banish 1 face-up monster. If you do, it cannot attack that turn.');
M('jd','Judgment Dragon','effect','LIGHT',8,'Dragon',3000,2600,'Special Summon it from your hand if 4 or more different "Lightsworn" monsters are in your GY. Pay 1000 LP to destroy all other cards on the field. In your End Phase, send the top 4 cards of your Deck to the GY.');
M('lumina','Lumina, Lightsworn Summoner','effect','LIGHT',3,'Spellcaster',1000,1000,'Once per turn, discard 1 card to Special Summon 1 "Lightsworn" monster from your GY. In your End Phase, send the top 3 cards of your Deck to the GY.');
M('green','Green Gadget','effect','EARTH',4,'Machine',1400,600,'When Normal or Special Summoned, add 1 "Red Gadget" from your Deck to your hand.');
M('red','Red Gadget','effect','EARTH',4,'Machine',1300,1500,'When Normal or Special Summoned, add 1 "Yellow Gadget" from your Deck to your hand.');
M('yellow','Yellow Gadget','effect','EARTH',4,'Machine',1200,1200,'When Normal or Special Summoned, add 1 "Green Gadget" from your Deck to your hand.');
M('kalut','Blackwing - Kalut the Moon Shadow','effect','DARK',3,'Winged Beast',1400,1000,'During the Damage Step, send it from your hand to the GY. 1 "Blackwing" you control gains 1400 ATK.');
M('shura','Blackwing - Shura the Blue Flame','effect','DARK',4,'Winged Beast',1800,1200,'When it destroys a monster by battle, you can Special Summon 1 "Blackwing" with 1500 or less ATK from your Deck.');
M('bora','Blackwing - Bora the Spear','effect','DARK',4,'Winged Beast',1700,800,'Special Summon it from your hand if you control another "Blackwing". It deals piercing battle damage.');
M('mezuki','Mezuki','effect','EARTH',4,'Zombie',1700,800,'Banish this card from your GY to Special Summon 1 Zombie from your GY.');
M('zmaster','Zombie Master','effect','DARK',4,'Zombie',1800,0,'Once per turn, discard 1 monster to Special Summon 1 Level 4 or lower Zombie from either GY.');
M('stratos','Elemental HERO Stratos','effect','WIND',4,'Warrior',1800,300,'When Normal or Special Summoned, either destroy Spells/Traps (1 per HERO you control) or add 1 "HERO" from your Deck to your hand.');
M('malicious','Destiny HERO - Malicious','effect','DARK',6,'Warrior',800,800,'Banish this card from your GY to Special Summon 1 "Destiny HERO - Malicious" from your Deck.');
M('doomcaliber','Doomcaliber Knight','effect','DARK',4,'Fiend',1900,1800,'When a monster effect is activated, Tribute this card to negate it and destroy that monster.');
M('rescuecat','Rescue Cat','effect','EARTH',4,'Beast',300,100,'Send this face-up card to the GY to Special Summon 2 Level 3 or lower Beasts from your Deck. They are destroyed in the End Phase.');
M('tytannial','Tytannial, Princess of Camellias','effect','WIND',8,'Plant',2800,2600,'Tribute 1 face-up Plant to negate a card effect that targets a face-up card, and destroy that card.');
M('ladd','Light and Darkness Dragon','effect','LIGHT',8,'Dragon',2800,2400,'Negates the activation of the first Spell, Trap, or effect each chain, and loses 500 ATK/DEF each time. When destroyed, it wipes your side and revives a monster from your GY.');
M('redmd','Red-Eyes Darkness Metal Dragon','effect','DARK',10,'Dragon',2800,2400,'Special Summon it from your hand by banishing 1 face-up Dragon you control. Once per turn, Special Summon 1 Dragon from your hand or GY.');
M('reaper','Spirit Reaper','effect','DARK',3,'Zombie',300,200,'Cannot be destroyed by battle. Destroyed when targeted by an effect. When it deals battle damage, your opponent discards 1 random card.');
M('assailant','Night Assailant','effect','DARK',3,'Fiend',200,500,'FLIP: Destroy 1 monster your opponent controls. When sent from hand to GY, add 1 Flip monster from your GY to your hand.');
M('nimble','Gravekeeper\'s Spy','effect','DARK',4,'Spellcaster',1200,2000,'FLIP: Special Summon 1 "Gravekeeper\'s" monster with 1500 or less ATK from your Deck.');
M('bestiari','Gladiator Beast Bestiari','effect','WIND',4,'Winged Beast',1500,800,'When Special Summoned by a "Gladiator Beast" effect, destroy 1 Spell or Trap.');

// Classic cards used in Step 0
M('warwolf','Gene-Warped Warwolf','normal','EARTH',4,'Beast-Warrior',2000,100,'A Normal Monster with no effect. A plain Level 4 beater: no Tribute needed, and a high ATK for its Level.');
M('dmagician','Dark Magician','normal','DARK',7,'Spellcaster',2500,2100,'A Normal Monster with no effect. Level 7, so it needs 2 Tributes to Normal Summon.');
ST('axe','Axe of Despair','spell','Equip','The equipped monster gains 1000 ATK. When this card is sent from the field to the GY, you can Tribute 1 monster to put it on top of your Deck.');

// Tokens
M('fluff','Fluff Token','token','WIND',1,'Plant',0,0,'A token from Dandylion. It cannot be Tributed for a Tribute Summon the turn it is summoned. It CAN be Synchro Material.');
M('sheep','Sheep Token','token','EARTH',1,'Beast',0,0,'A token from Scapegoat. It cannot be Tributed for a Tribute Summon. It CAN be Synchro Material.');

// Spells
ST('avarice','Pot of Avarice','spell','Normal','Shuffle 5 monsters from your GY into your Deck (Synchros go to the Extra Deck), then draw 2 cards.');
ST('moon','Book of Moon','spell','Quick-Play','Change 1 face-up monster to face-down Defense Position.');
ST('smashing','Smashing Ground','spell','Normal','Destroy the face-up monster your opponent controls with the highest DEF.');
ST('storm','Heavy Storm','spell','Normal','Destroy all Spell and Trap Cards on the field.');
ST('mst','Mystical Space Typhoon','spell','Quick-Play','Destroy 1 Spell or Trap Card on the field.');
ST('trunade','Giant Trunade','spell','Normal','Return all Spell and Trap Cards on the field to their owners\' hands.');
ST('brain','Brain Control','spell','Normal','Pay 800 LP. Take control of 1 face-up monster your opponent controls until the End Phase.');
ST('mindcontrol','Mind Control','spell','Normal','Take control of 1 opponent\'s monster until the End Phase. It cannot attack or be Tributed, but it CAN be Synchro Material.');
ST('goldsarc','Gold Sarcophagus','spell','Normal','Banish 1 card from your Deck face-up. During your second Standby Phase after this, add it to your hand.');
ST('scapegoat','Scapegoat','spell','Quick-Play','Special Summon 4 Sheep Tokens (Beast, EARTH, Level 1, 0/0) in Defense Position. They cannot be Tributed for a Tribute Summon. You cannot summon other monsters the turn you activate it.');
ST('nobleman','Nobleman of Crossout','spell','Normal','Destroy and banish 1 face-down monster. If it was a Flip monster, each player banishes all copies of it from their Deck.');
ST('charge','Charge of the Light Brigade','spell','Normal','Send the top 3 cards of your Deck to the GY, then add 1 Level 4 or lower "Lightsworn" monster from your Deck to your hand.');
ST('foolish','Foolish Burial','spell','Normal','Send 1 monster from your Deck to the GY.');
ST('whirlwind','Black Whirlwind','spell','Continuous','When you Normal Summon a "Blackwing", add 1 "Blackwing" with lower ATK from your Deck to your hand.');
ST('coldwave','Cold Wave','spell','Normal','Until your next turn, neither player can play or Set Spells or Traps. Activate only at the start of Main Phase 1.');
ST('vortex','Lightning Vortex','spell','Normal','Discard 1 card. Destroy all face-up monsters your opponent controls.');
ST('reincarnation','Monster Reincarnation','spell','Normal','Discard 1 card. Add 1 monster from your GY to your hand.');
// Traps
ST('bottomless','Bottomless Trap Hole','trap','Normal','When your opponent summons a monster with 1500 or more ATK, destroy it and banish it.');
ST('prison','Dimensional Prison','trap','Normal','When an opponent\'s monster declares an attack, banish that monster.');
ST('starlight','Starlight Road','trap','Normal','When a card or effect would destroy 2 or more cards you control, negate it and destroy it. Then you can Special Summon "Stardust Dragon" from your Extra Deck.');
ST('judgment','Solemn Judgment','trap','Counter','Pay half your LP. Negate a summon, or a Spell or Trap activation, and destroy that card.');
ST('horn','Horn of Heaven','trap','Counter','Tribute 1 monster. Negate a summon and destroy that monster.');
ST('torrential','Torrential Tribute','trap','Normal','When a monster is summoned, destroy all monsters on the field.');
ST('mirror','Mirror Force','trap','Normal','When an opponent\'s monster attacks, destroy all Attack Position monsters your opponent controls.');
ST('oppression','Royal Oppression','trap','Continuous','Either player can pay 800 LP to negate a Special Summon and destroy that monster.');
ST('decree','Royal Decree','trap','Continuous','Negate the effects of all other Trap Cards on the field.');
ST('call','Call of the Haunted','trap','Continuous','Special Summon 1 monster from your GY in Attack Position. A Synchro must have been properly Synchro Summoned first.');
ST('dustshoot','Trap Dustshoot','trap','Normal','Use only if your opponent has 4 or more cards in hand. Look at their hand and shuffle 1 monster from it into their Deck.');
ST('ced','Compulsory Evacuation Device','trap','Normal','Return 1 monster on the field to the hand. Synchros go back to the Extra Deck.');
ST('icarus','Icarus Attack','trap','Normal','Tribute 1 Winged Beast to destroy 2 cards on the field.');
ST('consecrated','Consecrated Light','trap','Continuous','Neither player can summon DARK monsters, and DARK monsters cannot attack.');
ST('darkbribe','Dark Bribe','trap','Counter','Negate a Spell or Trap activation and destroy it. Your opponent draws 1 card.');
ST('skilldrain','Skill Drain','trap','Continuous','Pay 1000 LP. Negate the effects of all face-up monsters on the field.');

/* ============ REAL CARD DATA ============
 window.EDISON_CARDS comes from data/cards.js (build/build_data.py). One record per Edison-legal card:
 id, n (name), k (normal|effect|ritual|fusion|synchro|spell|trap), sub (Spell/Trap kind), a (Attribute), r (Type),
 lv, atk, def, ab (abilities, e.g. "Effect Tuner"), tu (Tuner), b (F|L|S), tx (printed text, modern wording),
 ps (Edison-accurate text), ru (Edison rulings), rb (general rulings). */
const DB=window.EDISON_CARDS||[];
// edisonformat.net's filler sentences ("No Edison-Accurate PSCT available for this card.", "No rulings available...") are not card
// text: drop them here too, so even an older cached copy of data/cards.js shows each card's real text (Zack, 2026-12-03)
{const NONE=/^[●•\s]*No (Edison-Accurate|rulings (available|found|currently)|updated text)/i;for(const r of DB)for(const k of ['ps','ru','rb'])if(r[k]&&NONE.test(r[k]))delete r[k]}
const BYID=new Map(DB.map(r=>[r.id,r]));
const BYNAME=new Map(DB.map(r=>[r.n,r]));
const LOCALIMG=new Set(window.EDISON_LOCALIMG||[]);
// All art is served from our own img/ folder (build/build_data.py --all-images). A card with no art shows an empty frame.
// ART_V is part of every image address. Raise it when art changes: browsers that cached a missing image
// (requested while the art was still uploading) then fetch a fresh copy instead of showing a blank.
const ART_V=2;
const artURL=r=>`img/${r.id}.webp?v=${ART_V}`;
const isMonR=r=>r.k!=='spell'&&r.k!=='trap';
const isExtraR=r=>r.k==='synchro'||r.k==='fusion';
const LIMIT={F:0,L:1,S:2};
const copiesAllowed=r=>r.b?LIMIT[r.b]:3;
/* Tokens aren't cards in the edisonformat.net list, so they get records here (not in DB, so card search and decks
 never list them). Their art is the official token card art from YGOPRODeck, saved in img/ like the rest; Sheep
 and Fluff Tokens come in several arts, and each token on the field takes one of them (tokenArt). */
const TOKEN_CARDS=[
  {id:73915052,n:'Sheep Token',a:'EARTH',r:'Beast',lv:1,atk:'0',def:'0',arts:[73915052,73915053,73915054,73915055],ps:'Made by Scapegoat: a Level 1 EARTH Beast with 0 ATK and 0 DEF. It can\'t be Tributed for a Tribute Summon, but it can be Synchro Material.'},
  {id:15341822,n:'Fluff Token',a:'WIND',r:'Plant',lv:1,atk:'0',def:'0',arts:[15341822,15341823],ps:'Made by Dandylion: a Level 1 WIND Plant with 0 ATK and 0 DEF. It can\'t be Tributed for a Tribute Summon the turn it appears, but it can be Synchro Material.'},
  {id:44330099,n:'Emissary of Darkness Token',a:'LIGHT',r:'Fairy',lv:7,atk:'?',def:'?',arts:[44330099],ps:'Made by Gorz the Emissary of Darkness: a Level 7 LIGHT Fairy whose ATK and DEF equal the battle damage you took.'}
];
for(const t of TOKEN_CARDS){const rec=Object.assign({k:'token',ab:'Token',tx:t.ps},t);BYID.set(t.id,rec);BYNAME.set(t.n,rec)}
const tokenArt=(x,cd)=>{const r=cd&&cd.rid&&BYID.get(cd.rid);return r&&r.arts&&x&&x.u!=null?r.arts[x.u%r.arts.length]:cd&&cd.rid};
// Link each lesson card to its real card, and take the banlist from the data when it loaded.
// The data sometimes adds a label in brackets ("Axe of Despair (Archfiend)"), so fall back to that form.
for(const k in C){const nm=C[k].name;const r=BYNAME.get(nm)||DB.find(x=>x.n.startsWith(nm+' ('));if(r)C[k].rid=r.id}
if(DB.length){for(const k of ['F','L','S'])BAN[k]=DB.filter(r=>r.b===k).map(r=>r.n).sort((a,b)=>a.localeCompare(b))}
function statLine(r){
  if(!isMonR(r))return `${r.k==='spell'?'Spell':'Trap'} · ${r.sub}`;
  const kind=r.k==='normal'?'Normal':r.k==='effect'?'Effect':r.k[0].toUpperCase()+r.k.slice(1);
  const extra=[r.tu?'Tuner':'',/Flip/.test(r.ab||'')?'Flip':'',/Gemini|Union|Spirit|Toon/.exec(r.ab||'')?.[0]||''].filter(Boolean);
  return `${r.r} / ${[kind,...extra].join(' / ')} · ${r.a} · Level ${r.lv} · ${r.atk} ATK / ${r.def} DEF`;
}
const shortLine=r=>isMonR(r)?`${r.a} · Lv ${r.lv} · ${r.atk}/${r.def}`:`${r.k==='spell'?'Spell':'Trap'} · ${r.sub}`;
const thumb=(r,extra='',cnt=0)=>`<button type="button" class="cthumb" data-rid="${r.id}" ${extra} aria-label="${esc(r.n)}"><img loading="lazy" src="${artURL(r)}" alt="">${r.b?`<span class="badge b-${r.b}">${r.b}</span>`:''}${cnt>1?`<span class="cnt">×${cnt}</span>`:''}${esc(r.n)}</button>`;

/* ============ Visual helpers ============ */
const FRAME={ritual:['#5a7cc4','#fff'],normal:['#c9a24a','#2a1f05'],effect:['#c8672a','#fff'],synchro:['#e3e7ee','#1b2030'],fusion:['#7a4aa0','#fff'],spell:['#138a74','#fff'],trap:['#a83b72','#fff'],token:['#7d8596','#fff']};
const ATTR={DARK:'linear-gradient(135deg,#2b1c45,#5b3c86)',LIGHT:'linear-gradient(135deg,#e9c454,#f7e6a3)',FIRE:'linear-gradient(135deg,#b6311f,#ee7a3c)',WATER:'linear-gradient(135deg,#1f57a6,#4fa0e4)',WIND:'linear-gradient(135deg,#21794a,#62c189)',EARTH:'linear-gradient(135deg,#6b4c2a,#b08a56)',SPELL:'linear-gradient(135deg,#0d6b5a,#2fb59a)',TRAP:'linear-gradient(135deg,#7f2455,#d0609c)'};
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function initials(n){const w=n.replace(/["']/g,'').replace(/^(Blackwing - |Elemental HERO |Destiny HERO - )/,'').split(/[\s,-]+/).filter(Boolean);return (w[0]?.[0]||'')+(w[1]?.[0]||'')}
function typeLine(c){
  if(c.kind==='spell')return 'Spell · '+c.sub;
  if(c.kind==='trap')return 'Trap · '+c.sub;
  const parts=[c.race];
  if(c.kind==='synchro')parts.push('Synchro');
  if(c.kind==='fusion')parts.push('Fusion');
  if(c.kind==='token')parts.push('Token');
  if(c.tuner)parts.push('Tuner');
  return parts.join(' / ');
}
function tile(c,cls='',extra=''){
  if(!c)return '';
  // A real card shows as its card image only; tokens and custom cards keep the drawn tile.
  if(c.rid&&BYID.has(c.rid)){const r=BYID.get(c.rid);return `<button type="button" class="ctile pic ${cls}" data-card="${c.id}" ${extra} aria-label="${esc(r.n)}" style="background-image:url('${artURL(r)}')"></button>`}
  const [fr,ink]=FRAME[c.kind]||FRAME.effect;
  const isST=c.kind==='spell'||c.kind==='trap';
  const at=isST?(c.kind==='spell'?ATTR.SPELL:ATTR.TRAP):(ATTR[c.attr]||ATTR.EARTH);
  const stars=!isST&&c.lv?'<i></i>'.repeat(Math.min(c.lv,12)):'';
  const stats=isST?'&nbsp;':`ATK ${c.atk} · DEF ${c.def}`;
  const b=banStatus(c.name);
  return `<button type="button" class="ctile ${cls}" style="--fr:${fr};--frink:${ink};--attr:${at}" data-card="${c.id}" ${extra} aria-label="${esc(c.name)}">
    <span class="nm">${esc(c.name)}${b?` <span class="badge b-${b}">${b}</span>`:''}</span>
    ${c.rid&&BYID.has(c.rid)?`<span class="art img" style="background-image:url('${artURL(BYID.get(c.rid))}')"></span>`:`<span class="art"><em>${esc(initials(c.name))}</em></span>`}
    <span class="lv">${stars}</span>
    <span class="ty">${esc(typeLine(c))}</span>
    <span class="st">${stats}</span></button>`;
}
const c=id=>`<button type="button" class="cref" data-card="${id}">${esc(C[id].name)}</button>`;
// A tile inside another button (a board zone) must not be a button itself, or the browser splits them apart.
const tileSpan=cd=>tile(cd).replace(/^<button/,'<span').replace(/<\/button>$/,'</span>');
const tiles=ids=>`<div class="tiles">${ids.map(i=>tile(C[i])).join('')}</div>`;
function eq(ids,res,math){return `<div class="eq">${ids.map((i,n)=>(n?'<span class="op">+</span>':'')+tile(C[i],'sm')).join('')}<span class="op">=</span>${tile(C[res],'sm')}<div class="math">${math}</div></div>`}
const call=(type,tag,html)=>`<div class="call ${type}"><b class="tag">${tag}</b>${html}</div>`;
const dbLink=n=>`https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&sess=1&rp=10&keyword=${encodeURIComponent(n)}&request_locale=en`;

/* ============ LESSONS ============ */
const L=[];
L.push({n:1,title:'Welcome to 2010',sub:'What a retro format is, where Edison comes from, and the big idea that makes it different.',min:8,
cards:['sangan','plague','cyberdragon','blackrose'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>What a retro format is</li><li>What Edison format is, and where it comes from</li><li>The big idea of the format: Synchro Monsters</li><li>What this course covers, step by step</li></ul></div>
<h2>What a retro format is</h2>
<p>Yu-Gi-Oh! never stands still. New sets come out every few months, and the banlist changes with them. The game you learn this year won't quite be the game you play next year.</p>
<p>A <b>retro format</b> picks one moment and freezes it: a fixed card pool, a fixed banlist, and the rules from that time. The game stays the same long enough to really learn, and it is full of decks many players remember. Goat format, from 2005, is one you may have heard of. Edison is another.</p>
<h2>The story</h2>
<p>Every few months a new set brought new cards, and over the years the game kept changing.</p>
<p>In 2008, Konami launched a new show, Yu-Gi-Oh! 5D's. With it came a brand-new kind of monster: the <b>Synchro Monster</b>. It changed how people played.</p>
<p>Edison sits right at the start of that Synchro era. In March 2010 a new banlist came out, and the newest set in stores was Absolute Powerforce. That moment only lasted about two and a half months, until the next set, The Shining Darkness, came out.</p>
<p>In late April 2010, Konami held its <b>75th Shonen Jump Championship</b> in Edison, New Jersey. Konami called it the biggest Shonen Jump Championship of all time. It was also the last one: the series was relaunched as the Yu-Gi-Oh! Championship Series (YCS). Jeff Jones won it with a deck called Quickdraw Dandywarrior, which you'll meet in Lesson 20.</p>
<p>What made the tournament special was its Top 16, one of the most varied in Shonen Jump Championship history. Lightsworn, Gravekeepers and Cat decks all made it, next to the Synchro decks. You didn't need the single best deck to win.</p>
<p>Years later, players decided to freeze that moment. They said: "Let's play with only the cards and rules from April 2010. Nothing newer." That frozen moment is <b>Edison format</b>, named after the town where the tournament was played.</p>
<p>Many players see Edison as a sweet spot. Synchro Monsters make it fast and explosive, but it is still slow enough that every card and every choice matters. That makes it a nice break from how fast the modern game plays.</p>
${call('analogy','Think of it like this','<p>Edison is a time capsule from 2010. You open it and play the game exactly as it was that spring.</p>')}
<p class="srcnote">Sources: Konami's SHONEN JUMP Championship blog (<a href="https://yugiohblog.konami.com/2010/sjc/10-04-75thsjc/sjc-history-the-future-2010/" target="_blank" rel="noopener">SJC History: The Future</a>) and YGOPRODeck's <a href="https://ygoprodeck.com/article/an-introduction-to-sjc-edison-format-93251" target="_blank" rel="noopener">introduction to SJC Edison format</a>.</p>
<h2>The big idea: Synchro Monsters</h2>
<p>Before Synchros, a strong monster, Level 5 or higher, had to be in your hand first. You had to draw it, then pay one or two Tributes to Tribute Summon it. You could wait several turns for the right card.</p>
<p>Synchro Monsters don't live in your Deck at all. They wait in a separate pile called the <b>Extra Deck</b>, where you can always reach them. Once you have the right monsters on the field, you can bring one out. So big monsters show up far more often.</p>
<p>Think of baking. Flour alone is not a cake. Eggs alone are not a cake. Mix them together, and you get something much better than either one.</p>
<p>Edison works the same way. You take two monsters on your field and combine them into one big, powerful monster from your Extra Deck.</p>
${eq(['plague','cyberdragon'],'blackrose','Level 2 + Level 5 = Level 7')}
<p>That is Synchro Summoning. Lesson 4 shows the exact steps. For now, remember one sentence:</p>
${call('key','The big idea','<p>In Edison, almost every monster can become part of a bigger monster.</p>')}
<h2>Why this matters to you</h2>
<p>A small monster is worth its <b>effect</b>, like ${c('sangan')}, which adds a small monster from your Deck to your hand when it goes from the field to the Graveyard. In Edison it is also worth its <b>Level</b>, because its Level lets it become part of a bigger monster.</p>
<p>So you don't only ask: "Can my monster beat their monster?"</p>
<p>You also ask: "What can my opponent <b>turn</b> their monsters into?"</p>
<p>Two weak monsters on the field can be a real threat. That is the main way of thinking in Edison. Everything else in this course builds on it.</p>
<h2>What Edison 101 covers</h2>
<p>Edison 101 treats Edison as your first format. You learn how a match works and how to read card text, then Synchro Summoning, the Extra Deck and tokens, the staple cards you will meet in every game, the banlist, and finally a full first game, turn by turn. If you have never played at all, Step 0 teaches the basic rules first.</p>
<div class="recap"><h2>Recap</h2><ul><li>A retro format freezes one moment of the game. Edison freezes April 2010.</li><li>It is named after the 75th Shonen Jump Championship, in Edison, New Jersey, the last one before the YCS.</li><li>Synchro Monsters are the big idea. They wait in the Extra Deck.</li><li>A small monster is worth its effect and its Level.</li><li>Always ask: what can my opponent turn their monsters into?</li></ul></div>`,
flash:[
['Why is the format called "Edison"?','It copies the 75th Shonen Jump Championship, held in Edison, New Jersey, in April 2010. Players froze the cards and rules from that moment.'],
['What is a retro format?','A way to play one moment of Yu-Gi-Oh! history, frozen: a fixed card pool, a fixed banlist and the rules from that time.'],
['Which deck won the tournament Edison is named after?','Quickdraw Dandywarrior, played by Jeff Jones.'],
['Why do big monsters show up so often in Edison?','Synchro Monsters wait in the Extra Deck, so you do not need to draw them. You only need the right materials on the field. Before Synchros, a big monster had to be drawn and Tribute Summoned.'],
['A small monster like Sangan is valuable for its effect. What else makes a small monster valuable in Edison?','Its Level. Small monsters can become ingredients for a bigger Synchro Monster.'],
['Your opponent has two weak monsters face-up. Why can that be dangerous in Edison?','They can combine them into a big Synchro Monster from their Extra Deck, often one with a strong effect.'],
['Name three famous cards that are Forbidden in Edison.','Any three of: Pot of Greed, Graceful Charity, Monster Reborn, Snatch Steal, Raigeki, Dark Hole, Witch of the Black Forest, Magician of Faith, Ring of Destruction.']
]});

L.push({n:2,title:'How a Match Works',sub:'Best of three, who goes first, and the three piles of cards you bring.',min:6,
cards:['blackrose','ddcrow','cyberdragon'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>What a match is, and how many duels you play</li><li>Who goes first, and what changes on the first turn</li><li>The three piles of cards you bring: Main Deck, Extra Deck and Side Deck</li><li>How siding works between duels</li></ul></div>
<h2>A match is best 2 of 3</h2>
<p>At a tournament, or in a serious game online, you don't play just one duel. You play a <b>match</b>: up to three duels against the same opponent. The first player to win 2 duels wins the match.</p>
${call('analogy','Think of it like this','<p>A match is like a short series in sports. One lucky game does not decide it. You have to win twice.</p>')}
<h2>Who goes first</h2>
<ol class="steps">
<li><div><b>Duel 1:</b> play rock-paper-scissors or flip a coin. The winner picks whether to go first or second.</div></li>
<li><div><b>Duel 2 and 3:</b> the player who <b>lost</b> the last duel picks.</div></li>
</ol>
<p>Both players start with 8000 Life Points and draw 5 cards.</p>
${call('rule','The first turn in Edison','<ul><li>The player who goes first <b>still draws</b> in their first Draw Phase, so they start their turn with 6 cards.</li><li>The player who goes first <b>cannot attack</b> on that turn. There is no Battle Phase on turn 1.</li></ul>')}
<p>Going first lets you set up your field and your Set cards first. Going second means you are the first player who can attack.</p>
<h2>The three piles you bring</h2>
<div class="tbl-wrap"><table><thead><tr><th>Deck</th><th>Size</th><th>Description</th></tr></thead><tbody>
<tr><td>Main Deck</td><td>40 to 60</td><td>The cards you shuffle and draw from. Almost everyone plays exactly 40, so they draw their best cards more often.</td></tr>
<tr><td>Extra Deck</td><td>0 to 15</td><td>Synchro and Fusion Monsters only. You never draw from it. Lesson 5 covers it.</td></tr>
<tr><td>Side Deck</td><td>0 to 15</td><td>Extra cards you can swap in between the duels of a match.</td></tr>
</tbody></table></div>
<p>On this site, 49 of the 55 deck lists run exactly 40 cards in the Main Deck, and all 55 bring a full Side Deck of 15.</p>
${call('key','Three copies, across all three piles','<p>You can run up to <b>3 copies</b> of a card. That count covers your Main, Extra and Side Deck <b>together</b>. The banlist can lower it: '+c('blackrose')+' is Limited, so you can have only 1, in any one of the three piles. Lesson 8 covers the banlist.</p>')}
<h2>Siding: changing your deck between duels</h2>
<p>After duel 1, you know what your opponent plays. Your Side Deck lets you adjust. You swap cards <b>card for card</b>: take one card out of your Main or Extra Deck and put one Side Deck card in its place.</p>
<ul><li>Every pile keeps its size. If your Main Deck was 40, it is still 40.</li><li>Show your opponent how many cards are in your Side Deck before the match, and again after each swap. That proves you swapped one for one.</li><li>You only side <b>between</b> duels, never during one.</li></ul>
<p>The cards most often found in Side Decks on this site are ${c('cyberdragon')}, ${c('ddcrow')} and ${cn('Dust Tornado')}. You will meet all three in Lesson 7.</p>
${call('mistake','Common beginner mistakes','<ul><li>Skipping the first draw. In Edison, the first player draws.</li><li>Trying to attack on turn 1 when you went first.</li><li>Forgetting that a Limited card counts across all three piles, Side Deck included.</li><li>Siding in a card without taking one out.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>A match is best 2 of 3 duels.</li><li>Duel 1: rock-paper-scissors or a coin flip decides who picks. After that, the loser of the last duel picks.</li><li>Going first, you draw (6 cards) but you cannot attack.</li><li>Main Deck 40 to 60 (almost always 40), Extra Deck up to 15, Side Deck up to 15.</li><li>3 copies at most across all three piles, unless the banlist says fewer.</li><li>Side card for card, and show your Side Deck count.</li></ul></div>
<p class="srcnote">These rules are on the <a href="#rules-decks">Rules</a> page, from the Official Rulebook, version 7.0.</p>`,
flash:[
['How many duels do you need to win a match?','2. A match is best 2 of 3.'],
['You lost duel 1. Who picks whether to go first in duel 2?','You do. The loser of the last duel picks.'],
['You go first. How many cards do you have in your first Main Phase?','6. The first player still draws in Edison.'],
['You go first. Can you attack on your first turn?','No. The first player has no Battle Phase on turn 1.'],
['You have 1 Black Rose Dragon in your Extra Deck. Can you put a second one in your Side Deck?','No. It is Limited, and the count covers the Main, Extra and Side Deck together.'],
['You side in 3 cards after duel 1. What else must you do?','Take 3 cards out, so every pile keeps its size, and show your opponent your Side Deck count.'],
['How big can the Side Deck be?','Up to 15 cards.']
]});

L.push({n:3,title:'Reading Card Text',sub:'Destroy, send, banish, return, target, once per turn, cost, and "you can."',min:8,
cards:['trooper','dandylion','bottomless','prison','brionac','mst','storm','brain','sangan'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>The difference between "destroy" and "send to the Graveyard"</li><li>What "banish" and "return to the hand" mean</li><li>What a target is, and what "once per turn" means</li><li>What a cost is, and why "you can" matters</li></ul></div>
<h2>Why the words matter</h2>
<p>Yu-Gi-Oh! cards use the same few words again and again, and each one means something exact. Two cards can look alike and work very differently because of one word. Learn these words once, and every card gets easier to read.</p>
<h2>Destroy vs send to the Graveyard</h2>
<p><b>Destroyed</b> means a card was destroyed by battle or by an effect that says "destroy." It then goes to the Graveyard.</p>
<p><b>Sent to the Graveyard</b> covers <b>every</b> way a card gets there: destroyed, discarded, Tributed, or used as Synchro Material.</p>
<p>So every destroyed card is sent to the Graveyard, but not every card sent to the Graveyard was destroyed.</p>
<div class="tbl-wrap"><table><thead><tr><th>Card</th><th>Its text asks for</th><th>Description</th></tr></thead><tbody>
<tr><td>${c('trooper')}</td><td>Destroyed and sent</td><td>Draw 1 card if it is destroyed and sent to your Graveyard. Used as Synchro Material, it is only sent, so you draw nothing.</td></tr>
<tr><td>${c('dandylion')}</td><td>Sent</td><td>Makes 2 Fluff Tokens however it gets to the Graveyard: destroyed, discarded, or used as Synchro Material.</td></tr>
</tbody></table></div>
<h2>Banish vs return to the hand</h2>
<p><b>Banish</b> puts a card out of play. It stays there for the rest of the duel unless an effect brings it back. Cards printed in 2010 say <b>"remove from play"</b>. That means exactly the same thing.</p>
<ul><li>${c('bottomless')} destroys a summoned monster with 1500 or more ATK, then banishes it.</li><li>${c('prison')} banishes a monster when it declares an attack.</li></ul>
<p><b>Return to the hand</b> sends a card back to its owner's hand. It isn't destroyed, and it can be played again. ${c('brionac')} does this. A Synchro or Fusion Monster can't go to the hand, so it goes back to the Extra Deck instead.</p>
${call('analogy','Think of it like this','<p>The Graveyard is a bench next to the field. Banished cards have left the building. A card returned to the hand is back in the locker room, ready to play again.</p>')}
<h2>Target</h2>
<p>A card <b>targets</b> when you pick the card it affects as you activate it. ${c('mst')} targets: you choose 1 Spell or Trap when you play it. ${c('storm')} doesn't target: it destroys every Spell and Trap on the field.</p>
${call('rule','If the target is gone','<p>If the card you targeted is no longer there when the effect resolves, the effect does nothing.</p>')}
<h2>Once per turn</h2>
<p>"Once per turn" means just that: you can use the effect one time each turn. ${c('trooper')} can send cards from the top of your Deck to the Graveyard once per turn.</p>
<p>If an effect does <b>not</b> say "once per turn," you can use it as many times as you can pay for it. In Edison, ${c('brionac')} has no such limit, so you can use it again and again, as long as you have cards to discard.</p>
<h2>Cost</h2>
<p>A <b>cost</b> is what you pay to activate a card: Life Points, a discard, or a Tribute. You pay it first, and you don't get it back, even if the card is stopped. ${c('brain')} costs 800 LP. If your opponent negates it, the 800 LP stay paid.</p>
<h2>"You can" means you choose</h2>
<p>If an effect says <b>"you can,"</b> it is optional: you decide whether to use it. If it doesn't, the effect is <b>mandatory</b>: it happens whether you want it or not.</p>
<p>${c('sangan')}'s text has no "you can." When it goes from the field to the Graveyard, you <b>must</b> add a monster with 1500 or less ATK from your Deck to your hand, if your Deck has one.</p>
<div class="tbl-wrap"><table><thead><tr><th>Word</th><th>Description</th></tr></thead><tbody>
<tr><td>Destroy</td><td>Destroyed by battle or an effect that says "destroy."</td></tr>
<tr><td>Send to the Graveyard</td><td>Any move to the Graveyard, destroyed or not.</td></tr>
<tr><td>Banish</td><td>Out of play for the rest of the duel. Old text: "remove from play."</td></tr>
<tr><td>Return to the hand</td><td>Back to the owner's hand. Synchros and Fusions go to the Extra Deck.</td></tr>
<tr><td>Target</td><td>A card picked as you activate. If it is gone, the effect does nothing.</td></tr>
<tr><td>Once per turn</td><td>One use each turn. No limit written means no limit.</td></tr>
<tr><td>Cost</td><td>Paid to activate. Not refunded.</td></tr>
<tr><td>"You can"</td><td>Optional. Without it, the effect is mandatory.</td></tr>
</tbody></table></div>
${call('mistake','Common beginner mistakes','<ul><li>Drawing with Card Trooper after using it as Synchro Material. It was not destroyed.</li><li>Putting a returned Synchro in your hand. It goes to the Extra Deck.</li><li>Asking for your LP back when your Brain Control is negated.</li><li>Skipping the search from Sangan. It is mandatory.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>Destroyed cards are sent to the Graveyard, but many cards are sent without being destroyed.</li><li>Banish and "remove from play" are the same thing.</li><li>A targeted effect does nothing if its target is gone.</li><li>No "once per turn" means you can use it as often as you can pay.</li><li>Costs are paid first and never refunded.</li><li>"You can" is optional. Without it, the effect must happen.</li></ul></div>
<p class="srcnote">More terms are on the <a href="#rules-terms">Rules</a> page and in the <a href="#glossary">Glossary</a>.</p>`,
flash:[
['Card Trooper is used as Synchro Material. Do you draw a card?','No. It was sent to the Graveyard, not destroyed.'],
['Dandylion is discarded from your hand. Do you get the tokens?','Yes. Its effect works whenever it is sent to the Graveyard.'],
['A card says "remove from play." What does that mean today?','Banish. They mean the same thing.'],
['Brionac returns a Synchro Monster your opponent controls to the hand. Where does it go?','To their Extra Deck.'],
['Does Heavy Storm target?','No. It destroys every Spell and Trap on the field without picking one.'],
['Your Mystical Space Typhoon targets a card that is gone when it resolves. What happens?','Nothing. The effect does nothing.'],
['Your Brain Control is negated. Do you get the 800 LP back?','No. A cost is never refunded.'],
['Sangan goes from the field to the Graveyard. Can you choose not to search?','No. Its text has no "you can," so the search is mandatory if your Deck has a monster it can add.']
]});

L.push({n:4,title:'Tuners and Synchro Summoning',sub:'The recipe, the Level math, and one full summon, step by step.',min:10,
cards:['plague','cyberdragon','blackrose','junk','stardust'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>What a Tuner is</li><li>How to read a Synchro "recipe"</li><li>How to do a Synchro Summon, step by step</li></ul></div>
<h2>The idea</h2>
<p>In Lesson 1, we said small monsters are ingredients. Now we learn the recipe.</p>
<p>Every Synchro Monster has a recipe printed on the card. Most of them say this:</p>
${call('key','The recipe','<p>1 Tuner + 1 or more non-Tuner monsters</p>')}
<p>The recipe tells you which ingredients you need. The Level tells you how much of each one.</p>
<h2>Ingredient 1: the Tuner</h2>
<p>A <b>Tuner</b> is a special kind of monster. You can spot one on the type line, the bold text above the effect. It says "Tuner" there, like <b>[Zombie / Tuner / Effect]</b>.</p>
${call('analogy','Think of it like this','<p>The Tuner is the <b>egg</b> in a cake. It holds the recipe together. Without it, you cannot bake anything.</p>')}
<ul><li>You must use <b>exactly one</b> Tuner. Not zero, and not two.</li><li>Most Tuners are small, often Level 1 to 3.</li></ul>
<h2>Ingredient 2: the non-Tuners</h2>
<p>A <b>non-Tuner</b> is any monster that does not say "Tuner." Most monsters are non-Tuners, like Sangan, Cyber Dragon, and Breaker the Magical Warrior. You can use one non-Tuner or several.</p>
<h2>The Level math</h2>
<p>This is the most important part. <b>Add up the Levels of all your ingredients. The total must equal the Synchro Monster's Level exactly.</b></p>
<div class="tbl-wrap"><table><thead><tr><th>Tuner</th><th>Non-Tuners</th><th>Total Level</th><th>You can make</th></tr></thead><tbody>
<tr><td>Level 2</td><td>Level 5</td><td>7</td><td>A Level 7, like ${c('blackrose')}</td></tr>
<tr><td>Level 3</td><td>Level 5</td><td>8</td><td>A Level 8, like ${c('stardust')}</td></tr>
<tr><td>Level 3</td><td>Level 3</td><td>6</td><td>A Level 6, like ${c('goyo')}</td></tr>
<tr><td>Level 2</td><td>Level 3 + Level 4</td><td>9</td><td>A Level 9, like ${c('mistwurm')}</td></tr>
</tbody></table></div>
<h2>A full Synchro Summon, step by step</h2>
<p>Let's do one together. Your field has ${c('plague')} (Level 2, Tuner) and ${c('cyberdragon')} (Level 5). Your Extra Deck has ${c('blackrose')} (Level 7).</p>
${eq(['plague','cyberdragon'],'blackrose','2 + 5 = 7 ✓')}
<ol class="steps">
<li><div><b>Check the recipe.</b> One Tuner (Plaguespreader) and one non-Tuner (Cyber Dragon). ✓</div></li>
<li><div><b>Do the math.</b> 2 + 5 = 7. Black Rose is Level 7. ✓</div></li>
<li><div><b>Say it out loud.</b> In your Main Phase: "I Synchro Summon Black Rose Dragon, using Plaguespreader Zombie and Cyber Dragon."</div></li>
<li><div><b>Send the ingredients to the Graveyard.</b> Both monsters leave the field.</div></li>
<li><div><b>Put the Synchro on the field.</b> Take Black Rose from your Extra Deck and place it face-up.</div></li>
<li><div><b>Use its effect.</b> Black Rose says: when it is Synchro Summoned, you can destroy all cards on the field. You choose to use it. The whole field is wiped.</div></li>
</ol>
<p>You turned two medium monsters into a board wipe. This is why Edison players respect small monsters.</p>
${call('rule','Rules to remember',`<ul>
<li><b>Your Main Phase only,</b> unless a card says otherwise.</li>
<li><b>Face-up monsters you control only.</b> Not face-down monsters, and not cards in your hand.</li>
<li><b>It does not use your Normal Summon.</b> You can Normal Summon a Tuner, then Synchro Summon in the same turn. This is the most common play in Edison.</li>
<li><b>A Synchro Summon is a Special Summon.</b> Cards that stop summons can stop it. Lesson 7 shows the ones you will meet most.</li></ul>`)}
${call('mistake','Common beginner mistakes',`<ul><li>Using two Tuners. It is always exactly one.</li><li>Getting the math "close enough." 3 + 5 can never make a Level 7.</li><li>Forgetting effects that trigger when the Synchro is summoned, like Black Rose's.</li></ul>`)}
<div class="recap"><h2>Recap</h2><ul><li>A Tuner is the egg. You need exactly one.</li><li>Non-Tuners are everything else. You need at least one.</li><li>Add the Levels. The total must equal the Synchro's Level.</li><li>Normal Summon a Tuner, then Synchro in the same turn.</li></ul></div>
<p class="soon">Try it: open the <a href="#simulator">Board</a>. It starts with this exact example. Tap "Synchro Summon," pick both monsters, and summon Black Rose.</p>`,
flash:[
['You control a Level 3 Tuner and a Level 4 non-Tuner. What Level of Synchro can you make?','Level 7 (3 + 4).'],
['You control two Level 3 Tuners and nothing else. Can you Synchro Summon?','No. You need exactly one Tuner and at least one non-Tuner.'],
['You control a face-down Sangan and a face-up Level 2 Tuner. Can you use them together?','No. Synchro Materials must be face-up.'],
['You Normal Summoned a Tuner this turn. Can you still Synchro Summon?','Yes. Synchro Summoning does not use your Normal Summon.'],
['You control a Level 2 Tuner and two Level 3 non-Tuners. Name two Levels you can make.','Level 5 (2 + 3) and Level 8 (2 + 3 + 3).'],
['How do you spot a Tuner?','The type line says "Tuner," for example [Zombie / Tuner / Effect].']
]});

L.push({n:5,title:'The Extra Deck',sub:'Your second pile of cards: what goes in it and how it works.',min:8,
cards:['armory','catastor','android','goyo','brionac','blackrose','fairy','stardust','thought','colossal','rda','mistwurm','ctfd'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>What the Extra Deck is</li><li>What happens when a Synchro leaves the field</li><li>Why most players run the same "toolbox"</li></ul></div>
<h2>The idea</h2>
<p>Your Main Deck is the pile you shuffle and draw from. The <b>Extra Deck</b> is a second pile that sits next to it. You never draw from it. You never shuffle it into anything.</p>
<p>It holds your <b>Synchro Monsters</b> and your <b>Fusion Monsters</b>. They wait there until you have the right ingredients on the field.</p>
${call('analogy','Think of it like this','<p>Your Main Deck is a bag of random tools. You reach in and grab whatever comes out. The Extra Deck is a toolbox on the wall. Every tool is in its place. When a job comes up, you take the exact tool you need.</p>')}
<h2>The rules</h2>
<ul>
<li><b>Up to 15 cards.</b> It does not count toward your 40-card Main Deck.</li>
<li><b>It is secret.</b> You can look at your own. Your opponent cannot.</li>
<li><b>The banlist still counts.</b> ${c('blackrose')} is Limited, so you can have only one in your Main, Extra, and Side Deck combined.</li>
</ul>
<h2>What happens when a Synchro leaves the field?</h2>
<p>This is where most new players get confused. It depends on <b>where</b> the Synchro is going.</p>
<div class="tbl-wrap"><table><thead><tr><th>Sent to</th><th>Ends up in</th><th>Example</th></tr></thead><tbody>
<tr><td>The Graveyard</td><td>Your Graveyard, like any monster</td><td>Destroyed in battle, or by Mirror Force</td></tr>
<tr><td>Your hand</td><td><b>Back to the Extra Deck</b></td><td>Bounced by ${c('brionac')} or ${c('ced')}</td></tr>
<tr><td>Your Deck</td><td><b>Back to the Extra Deck</b></td><td>Shuffled back by ${c('avarice')}</td></tr>
<tr><td>Banished</td><td>Banished</td><td>Hit by ${c('bottomless')} or ${c('prison')}</td></tr>
</tbody></table></div>
<p>A Synchro that goes back to the Extra Deck can be summoned again later. That is why bouncing a Synchro is a good trade, but not a full answer.</p>
${call('rule','Bringing a Synchro back from the Graveyard','<p>Cards like '+c('call')+' can revive a Synchro from the Graveyard. But only if it was <b>properly Synchro Summoned</b> first. A Synchro that never landed on the field the right way cannot be revived.</p>')}
<h2>The toolbox</h2>
<p>Most Edison decks run almost the same Extra Deck: one copy of each strong, generic Synchro. Each one solves a different problem. You pick the one the moment calls for.</p>
<div class="tbl-wrap"><table><thead><tr><th>Level</th><th>Card</th><th>Description</th></tr></thead><tbody>
<tr><td>4</td><td>${c('armory')}</td><td>Equips to a monster on the field for +1000 ATK. When that monster destroys a monster in battle and sends it to the Graveyard, your opponent takes damage equal to the destroyed monster's ATK.</td></tr>
<tr><td>5</td><td>${c('catastor')}</td><td>Destroys any non-DARK monster it battles before damage, so it beats much bigger monsters. Not a face-down one.</td></tr>
<tr><td>5</td><td>${c('android')}</td><td>A small effect, but 2400 ATK at Level 5 beats most monsters.</td></tr>
<tr><td>6</td><td>${c('goyo')}</td><td>2800 ATK. A monster it destroys in battle comes to your side of the field.</td></tr>
<tr><td>6</td><td>${c('brionac')}</td><td>Discard cards to return the same number of cards on the field to the hand. It answers anything, as often as you can pay.</td></tr>
<tr><td>7</td><td>${c('blackrose')}</td><td>Can destroy every card on the field when it is Synchro Summoned: a reset when you are behind.</td></tr>
<tr><td>7</td><td>${c('fairy')}</td><td>Special Summons a Level 4 or lower from your hand once per turn, often for one more Synchro. No attacks that turn.</td></tr>
<tr><td>8</td><td>${c('stardust')}</td><td>Tributes itself to stop a card that would destroy cards, like Mirror Force, then comes back in the End Phase.</td></tr>
<tr><td>8</td><td>${c('thought')}</td><td>2700 ATK. Gains Life Points equal to the ATK of each monster it destroys in battle.</td></tr>
<tr><td>8</td><td>${c('colossal')}</td><td>Gains ATK for every Warrior in either Graveyard. When destroyed in battle, it can revive a Warrior, even itself.</td></tr>
<tr><td>8</td><td>${c('rda')}</td><td>3000 ATK. Attacking a defender destroys all their defenders, but your monsters that did not attack are destroyed in your End Phase.</td></tr>
<tr><td>9</td><td>${c('mistwurm')}</td><td>Needs 1 Tuner + 2 or more others. Returns up to 3 of your opponent's cards to the hand when it is Synchro Summoned.</td></tr>
<tr><td>Fusion</td><td>${c('ctfd')}</td><td>Made from Cyber Dragon plus Machines from either field. 1000 ATK for each monster used.</td></tr>
</tbody></table></div>
<p>That is 13 cards. Decks use the last 2 slots for their own Synchros, or for a second copy of a strong one like Stardust Dragon. Lessons 11 and 12 go deeper on each one, with the plays they make.</p>
<h3>A surprise in the toolbox</h3>
<p>${c('ctfd')} is a Fusion, but it does not use Polymerization. You send ${c('cyberdragon')} plus Machine monsters from <b>either side of the field</b> to the Graveyard. Many Synchros are Machines, like ${c('catastor')} and ${c('armory')}. So your opponent's Machine can become part of your monster.</p>
${call('mistake','Common beginner mistakes','<ul><li>Putting a bounced Synchro in your hand. It goes back to the Extra Deck.</li><li>Counting the Extra Deck toward your 40 cards. It does not count.</li><li>Running 3 copies of one Synchro. One of each different answer is usually better.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>The Extra Deck holds up to 15 Synchros and Fusions. You never draw from it.</li><li>Bounced or shuffled Synchros go back to the Extra Deck.</li><li>Destroyed Synchros go to the Graveyard. They can be revived only if they were properly summoned.</li><li>Most decks run a toolbox of one each of the generic Synchros.</li></ul></div>`,
flash:[
['How many cards can your Extra Deck hold?','Up to 15. They do not count toward your Main Deck.'],
['Your Stardust Dragon is returned to your hand. Where does it go?','Back to your Extra Deck.'],
['Your Synchro is destroyed by battle. Where does it go?','To your Graveyard.'],
['Can Call of the Haunted revive any Synchro in your Graveyard?','Only one that was properly Synchro Summoned first.'],
['Which toolbox Synchro stops Mirror Force?','Stardust Dragon. It tributes itself to stop a card that would destroy cards, then comes back in the End Phase.'],
['Does Ally of Justice Catastor destroy a face-down monster it attacks?','No. Its effect only works on a non-DARK monster it battles face up.'],
['What is special about how you summon Chimeratech Fortress Dragon?','No Polymerization. You send Cyber Dragon and Machines from either side of the field to the Graveyard.'],
['Why do most decks run one copy of many different Synchros?','Each one answers a different problem, so you can pick the right tool for the moment.']
]});

L.push({n:6,title:'Tokens',sub:'Small monsters made by card effects, and why they matter so much.',min:8,
cards:['scapegoat','sheep','junk','catastor','dandylion','fluff','quickdraw','drill'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>What a token is</li><li>How Scapegoat makes both a wall and Synchro Material</li><li>How Dandylion builds a whole deck around tokens</li></ul></div>
<h2>The idea</h2>
<p>A <b>token</b> is a monster made by a card effect. There is no real card for it. Players use a coin, a die, or a token card to mark it on the field.</p>
<p>The effect that makes the token tells you everything about it: its Level, Attribute, type, ATK, and DEF.</p>
${call('rule','Token rules','<ul><li>Tokens count as monsters on the field.</li><li>If a token leaves the field for any reason, it disappears. It never goes to the Graveyard or to a hand.</li><li><b>Tokens with a Level can be Synchro Material.</b></li></ul>')}
<h2>Scapegoat: a wall and an ingredient</h2>
<p>${c('scapegoat')} is a Quick-Play Spell. It makes 4 Sheep Tokens in Defense Position, each Level 1 with 0 ATK and 0 DEF. The sheep are walls: they block attacks and buy you time.</p>
<p>Sheep cannot be Tributed for a Tribute Summon. But nothing stops them from being <b>Synchro Material</b>.</p>
${eq(['junk','sheep','sheep'],'catastor','Level 3 + 1 + 1 = Level 5')}
<p>Your walls just became a 2200 ATK monster that destroys non-DARK monsters in battle. In Edison, Scapegoat is a wall and an ingredient at the same time.</p>
${call('rule','Timing matters','<p>Scapegoat says you cannot summon any other monster the turn you activate it, and a Synchro Summon counts. So the usual play is to activate Scapegoat on your <b>opponent\'s</b> turn, often when they attack. Then on <b>your</b> turn, Normal Summon a Tuner like '+c('junk')+' and Synchro with the sheep.</p>')}
${call('analogy','Think of it like this','<p>The sheep are sandbags. In Edison, they are sandbags you can melt down and turn into a cannon.</p>')}
<h2>Dandylion: a deck built on tokens</h2>
<p>${c('dandylion')} is a Level 3 Plant. When it is sent to the Graveyard, it makes 2 ${c('fluff')}s. Each is Level 1 with 0 ATK and 0 DEF.</p>
<p>The key word is "sent." It does not matter how Dandylion gets there. It works when Dandylion is:</p>
<ul><li>Discarded from your hand</li><li>Sent from your Deck (milled)</li><li>Destroyed on the field</li><li>Used as Synchro Material</li></ul>
<p>Watch what ${c('quickdraw')} does with it. Quickdraw can Special Summon itself by sending 1 monster from your hand to the Graveyard.</p>
<ol class="steps">
<li><div>Send Dandylion from your hand to Special Summon Quickdraw Synchron (Level 5 Tuner).</div></li>
<li><div>Dandylion hits the Graveyard. You get 2 Fluff Tokens.</div></li>
<li><div>Synchro Summon with Quickdraw + 1 Fluff Token: 5 + 1 = 6.</div></li>
<li><div>Summon ${c('drill')}. You still have 1 Fluff Token, and your Normal Summon is still unused.</div></li>
</ol>
${eq(['quickdraw','fluff'],'drill','Level 5 + 1 = Level 6')}
<p>One card from your hand became a Level 6 Synchro and a token. This is the heart of Quickdraw Plants. According to edisonformat.com, a Quickdraw deck (Quickdraw Dandywarrior) won the April 2010 tournament in Edison that the format is named after. You will study it in Lesson 20.</p>
${call('rule','Quickdraw\'s limit','<p>Quickdraw Synchron can only be used for Synchros that need a "Synchron" Tuner, like Drill Warrior or Junk Warrior. It cannot make Stardust Dragon or Black Rose Dragon.</p>')}
${call('mistake','Common beginner mistakes','<ul><li>Thinking sheep can never be used for anything. They can be Synchro Material.</li><li>Trying to Tribute Summon with Fluff Tokens the turn they appear. That is not allowed.</li><li>Forgetting Dandylion works from anywhere it is sent from, even your Deck.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>Tokens are monsters without a card. They vanish when they leave the field.</li><li>Tokens with a Level can be Synchro Material.</li><li>Scapegoat is a wall and an ingredient.</li><li>Dandylion makes 2 tokens whenever it is sent to the Graveyard.</li></ul></div>`,
flash:[
['What happens to a token when it leaves the field?','It disappears. It never goes to the Graveyard or a hand.'],
['Can Sheep Tokens be used as Synchro Material?','Yes. They just cannot be Tributed for a Tribute Summon.'],
['Junk Synchron (Level 3) + 2 Sheep Tokens. What Level?','Level 5, like Ally of Justice Catastor or Magical Android.'],
['You activate Scapegoat in your Main Phase. Can you Synchro with the sheep that turn?','No. You cannot summon other monsters the turn you activate Scapegoat. Activate it on your opponent\'s turn, then Synchro on yours.'],
['Dandylion is milled from your Deck. Do you get tokens?','Yes. It works whenever Dandylion is sent to the Graveyard.'],
['Can Quickdraw Synchron be used to make Stardust Dragon?','No. It only works for Synchros that need a "Synchron" Tuner.'],
['Quickdraw Synchron + 1 Fluff Token makes which Level?','Level 6, for example Drill Warrior.']
]});

L.push({n:7,title:'The Staples',sub:'The cards you will see in almost every game, and the mistake they punish.',min:10,
cards:['mst','storm','Dust Tornado','mirror','prison','judgment','bottomless','torrential','moon','brain','cyberdragon','sangan','ddcrow','gorz'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>What a staple is</li><li>The staples you will see in almost every game, in five groups</li><li>The most common beginner mistake, and how to play around it</li></ul></div>
<h2>What a staple is</h2>
<p>A <b>staple</b> is a card that shows up in deck after deck, whatever the deck's plan. Staples are strong on their own, so almost everyone plays them.</p>
<p>The numbers below come from the 55 deck lists on this site. A card counts if a deck runs it anywhere: Main, Extra or Side Deck. You don't need to learn every card in the format to start. Learn these, and you will know most of what your opponent can do.</p>
${call('analogy','Think of it like this','<p>Staples are the salt and pepper of Edison. Every cook uses them, whatever the dish.</p>')}
<h2>1. Spell and Trap removal</h2>
<p>These destroy your opponent's Spells and Traps, often before they can be used.</p>
<div class="tbl-wrap"><table><thead><tr><th>Card</th><th>In decks</th><th>Banlist</th><th>Description</th></tr></thead><tbody>
<tr><td>${c('mst')}</td><td>98%</td><td>1</td><td>A Quick-Play Spell. Target 1 Spell or Trap on the field and destroy it.</td></tr>
<tr><td>${c('storm')}</td><td>85%</td><td>1</td><td>Destroys every Spell and Trap on the field, yours too.</td></tr>
<tr><td>${cn('Dust Tornado')}</td><td>73%</td><td>3</td><td>A Trap. Target 1 of your opponent's Spells or Traps and destroy it, then you can Set a Spell or Trap from your hand.</td></tr>
</tbody></table></div>
<h2>2. Traps that stop attacks</h2>
<p>These wait face-down until your opponent attacks.</p>
<div class="tbl-wrap"><table><thead><tr><th>Card</th><th>In decks</th><th>Banlist</th><th>Description</th></tr></thead><tbody>
<tr><td>${c('mirror')}</td><td>78%</td><td>1</td><td>When an opponent's monster declares an attack, destroy all their Attack Position monsters.</td></tr>
<tr><td>${c('prison')}</td><td>56%</td><td>3</td><td>When an opponent's monster declares an attack, banish that monster.</td></tr>
</tbody></table></div>
<h2>3. Traps that punish summons</h2>
<p>These hit a monster as it arrives. They hurt most against a Synchro Summon. Solemn Judgment stops the summon. Bottomless Trap Hole and Torrential Tribute let it happen, then destroy the monster. Either way, you lose the Synchro <b>and</b> the monsters you used to make it. That is two or more cards gone for one Trap.</p>
<div class="tbl-wrap"><table><thead><tr><th>Card</th><th>In decks</th><th>Banlist</th><th>Description</th></tr></thead><tbody>
<tr><td>${c('judgment')}</td><td>73%</td><td>1</td><td>Pay half your LP to stop a summon, or a Spell or Trap, and destroy it.</td></tr>
<tr><td>${c('bottomless')}</td><td>65%</td><td>2</td><td>When your opponent summons a monster with 1500 or more ATK, destroy it and banish it.</td></tr>
<tr><td>${c('torrential')}</td><td>65%</td><td>1</td><td>When a monster is summoned, destroy every monster on the field.</td></tr>
</tbody></table></div>
<h2>4. Answers to a big monster</h2>
<p>When your opponent has a monster you can't beat in battle, these deal with it.</p>
<div class="tbl-wrap"><table><thead><tr><th>Card</th><th>In decks</th><th>Banlist</th><th>Description</th></tr></thead><tbody>
<tr><td>${c('brain')}</td><td>67%</td><td>1</td><td>Pay 800 LP, then take a face-up monster your opponent controls until the End Phase. Use it to attack, or as Synchro Material.</td></tr>
<tr><td>${c('moon')}</td><td>44%</td><td>3</td><td>A Quick-Play Spell. Target a face-up monster and turn it face-down. A face-down monster can't attack or be used as Synchro Material.</td></tr>
</tbody></table></div>
<h2>5. Staple monsters</h2>
<div class="tbl-wrap"><table><thead><tr><th>Card</th><th>In decks</th><th>Banlist</th><th>Description</th></tr></thead><tbody>
<tr><td>${c('cyberdragon')}</td><td>76%</td><td>2</td><td>If only your opponent controls a monster, you can Special Summon it from your hand. 2100 ATK without using your Normal Summon.</td></tr>
<tr><td>${c('ddcrow')}</td><td>64%</td><td>3</td><td>Discard it from your hand, on either player's turn, to banish 1 card from your opponent's Graveyard.</td></tr>
<tr><td>${c('gorz')}</td><td>47%</td><td>1</td><td>If you take damage from your opponent's card while you control no cards, Special Summon it from your hand. Battle damage also gives you a token as strong as the damage you took.</td></tr>
<tr><td>${c('sangan')}</td><td>33%</td><td>1</td><td>When it goes from the field to the Graveyard, add a monster with 1500 or less ATK from your Deck to your hand.</td></tr>
</tbody></table></div>
<p>The Banlist column shows how many copies you can run. Lesson 8 explains the banlist.</p>
<h2>The most common mistake</h2>
<p>New players make the same mistake again and again: they <b>Synchro Summon into a wall of Set cards</b>. Your opponent has three cards face-down. You make your best Synchro anyway. A Bottomless Trap Hole or Solemn Judgment stops it, and you lose three cards for their one.</p>
${call('key','Set cards are a warning','<p>Every face-down Spell or Trap could be one of the staples above. Before you commit your best monsters, deal with them or test them.</p>')}
<h2>How to play around it</h2>
<ol class="steps">
<li><div><b>Count their Set cards.</b> More Set cards means more risk.</div></li>
<li><div><b>Clear first.</b> Use ${c('storm')}, ${c('mst')} or ${cn('Dust Tornado')} before you summon your best monster.</div></li>
<li><div><b>Bait with a smaller summon.</b> Summon something you can afford to lose first. If they use a Trap on it, your next summon is safer.</div></li>
<li><div><b>Know the limits.</b> A deck can run only 1 Solemn Judgment, 1 Torrential Tribute and 2 Bottomless Trap Hole. If one has already been used, the risk goes down.</div></li>
</ol>
${call('mistake','Common beginner mistakes','<ul><li>Making your best Synchro into 3 Set cards when you have Heavy Storm in hand.</li><li>Attacking with every monster into a Set card when one of them could run into Mirror Force.</li><li>Forgetting that Heavy Storm destroys your own Set cards too.</li></ul>')}
<p>Edison 201 goes deeper on every one of these cards: <a href="#lesson-14">Lesson 14</a> covers the staple monsters, <a href="#lesson-15">Lesson 15</a> the Spells and <a href="#lesson-16">Lesson 16</a> the Traps.</p>
<div class="recap"><h2>Recap</h2><ul><li>A staple is a card in deck after deck.</li><li>Spell and Trap removal: Mystical Space Typhoon, Heavy Storm, Dust Tornado.</li><li>Traps that stop attacks: Mirror Force, Dimensional Prison.</li><li>Traps that punish summons: Solemn Judgment, Bottomless Trap Hole, Torrential Tribute.</li><li>Answers to a big monster: Brain Control, Book of Moon.</li><li>Staple monsters: Cyber Dragon, D.D. Crow, Gorz, Sangan.</li><li>Before a big Synchro: count Set cards, clear them, bait them, and know the limits.</li></ul></div>`,
flash:[
['What makes a card a staple?','It shows up in deck after deck, whatever the deck. On this site, a staple is in 25% or more of the 55 decks.'],
['Which card is in 98% of the decks on this site?','Mystical Space Typhoon.'],
['Your Synchro is hit by Bottomless Trap Hole. What did you lose?','The Synchro and the monsters you used to make it.'],
['Your opponent has 3 Set cards and you hold Heavy Storm. What should you do before a big Synchro?','Play Heavy Storm first to clear their Set cards.'],
['How many Solemn Judgments, Torrential Tributes and Bottomless Trap Holes can one deck run?','1 Solemn Judgment, 1 Torrential Tribute and 2 Bottomless Trap Hole.'],
['Your opponent controls a monster and you control none. Which staple monster can you Special Summon from your hand?','Cyber Dragon.'],
['Name two Traps that stop attacks.','Mirror Force and Dimensional Prison.'],
['Your opponent has a face-up 3000 ATK monster. Name two staples that answer it.','Brain Control (take it) and Book of Moon (turn it face-down).']
]});

L.push({n:8,title:'The Banlist',sub:'What is gone, what is limited, and what that tells you about the format.',min:8,
cards:['blackrose','brionac','goyo','oppression','dandylion','jd','scapegoat','storm'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>How the banlist works</li><li>Which famous cards are Forbidden</li><li>Which strong cards are limited, and which are not</li></ul></div>
<h2>The idea</h2>
<p>Konami keeps a banlist that limits how many copies of the strongest cards you can play. Edison uses the official banlist from <b>March 2010</b>. It has three tiers:</p>
<div class="tbl-wrap"><table><thead><tr><th>Status</th><th>Copies allowed</th><th>Cards on the list</th></tr></thead><tbody>
<tr><td><span class="badge b-F">F</span> Forbidden</td><td>0</td><td>43</td></tr>
<tr><td><span class="badge b-L">L</span> Limited</td><td>1</td><td>70</td></tr>
<tr><td><span class="badge b-S">S</span> Semi-Limited</td><td>2</td><td>19</td></tr>
</tbody></table></div>
<p>The count covers your Main, Extra, and Side Deck together. Every other card in the pool is allowed at 3.</p>
<h2>Famous cards that are gone</h2>
<p>Many of the most famous cards in the game are Forbidden here. They were too strong, so you can't play them at all:</p>
<ul><li><b>Draw and search:</b> Pot of Greed, Graceful Charity, Painful Choice, Delinquent Duo</li><li><b>Removal:</b> Raigeki, Dark Hole, Harpie's Feather Duster, Ring of Destruction</li><li><b>Steal and revive:</b> Snatch Steal, Change of Heart, Monster Reborn, Premature Burial, Confiscation</li><li><b>Monsters:</b> Black Luster Soldier - Envoy of the Beginning, Chaos Emperor Dragon - Envoy of the End, Dark Magician of Chaos, Witch of the Black Forest, Magician of Faith, Tsukuyomi, Sinister Serpent, Yata-Garasu</li><li><b>Traps:</b> Imperial Order, Crush Card Virus</li></ul>
<h2>Older cards you can still play</h2>
<p>Plenty of well-known older cards are still legal, often at 1 copy: ${c('sangan')} (1), ${c('morphing')} (1), ${c('scapegoat')} (1), ${c('storm')} (1), ${c('mst')} (1), ${c('brain')} (1), ${c('mirror')} (1), ${c('torrential')} (1), ${c('call')} (1), ${c('judgment')} (1), ${c('oppression')} (2), ${c('breaker')} (3), ${c('moon')} (3), ${c('smashing')} (3), and ${c('nobleman')} (3).</p>
<h2>Newer cards to watch</h2>
<p>These newer cards are restricted too. That tells you they were very strong in 2010.</p>
<ul><li><b>Limited (1):</b> ${c('blackrose')}, ${c('brionac')}, ${c('goyo')}, ${c('gale')}, ${c('lumina')}, ${c('dad')}, ${c('gorz')}, ${c('tragoedia')}, ${c('trooper')}, ${c('charge')}</li>
<li><b>Semi-Limited (2):</b> ${c('bottomless')}, ${c('dandylion')}, ${c('lonefire')}, ${c('jd')}, ${c('cyberdragon')}, ${c('treeborn')}, ${c('whirlwind')}, ${c('honest')}</li></ul>
${call('analogy','Think of it like this','<p>The banlist is a map of what scared players in 2010. A Limited card is a card everyone wanted to play. When you see one, slow down and read it.</p>')}
${call('rule','Unlimited and important',`<p>Some of the best cards are allowed at 3: ${c('avarice')}, ${c('moon')}, ${c('prison')}, ${c('starlight')}, ${c('horn')}, and ${c('stardust')}.</p>`)}
<p>The full list is in the <a href="#glossary">Glossary</a> under "Banlist."</p>
<div class="recap"><h2>Recap</h2><ul><li>Edison uses the March 2010 list: 43 Forbidden, 70 Limited, 19 Semi-Limited.</li><li>Famous power cards like Pot of Greed, Graceful Charity, Raigeki, Dark Hole, Monster Reborn and Snatch Steal are Forbidden.</li><li>Many staples, like Heavy Storm and Mystical Space Typhoon, are Limited.</li><li>Black Rose, Brionac, and Goyo are Limited. Royal Oppression and Dandylion are at 2.</li><li>Pot of Avarice, Book of Moon, and Dimensional Prison are at 3.</li></ul></div>`,
flash:[
['Which banlist does Edison use?','The TCG Forbidden & Limited List from March 2010.'],
['How many Black Rose Dragons can you run?','One. It is Limited.'],
['How many Royal Oppressions can you run?','Two. It is Semi-Limited.'],
['Is Pot of Greed legal?','No. It is Forbidden.'],
['Name two strong cards that are allowed at 3.','Any two of: Pot of Avarice, Book of Moon, Dimensional Prison, Starlight Road, Horn of Heaven, Stardust Dragon.']
]});

L.push({n:9,title:'Your First Game',sub:'Where to play, a simple deck to start with, and what to watch for.',min:7,
cards:['green','red','yellow','avarice','moon'],
html:`
<div class="goals"><h4>What you will learn</h4><ul><li>Where to play Edison</li><li>A simple deck to start with</li><li>A checklist for your first 10 games</li></ul></div>
<h2>Where to play</h2>
<ul><li><b><a href="https://play.learnretro.com/">Learn Retro Play</a></b> is our own free duel game: play Edison against the computer in your browser.</li><li><b>DuelingBook</b> and <b>EDOPro</b> are free online simulators. Both support the Edison banlist.</li><li><b><a href="https://formatlibrary.com/formats/edison">Format Library</a></b> runs Edison tournaments and posts decklists.</li><li><b><a href="https://edisonformat.com">edisonformat.com</a></b> has rules, decklists, and events.</li></ul>
<h2>A simple first deck: Machina Gadgets</h2>
<p>Many players suggest Machina Gadgets for beginners. The deck is simple, and it is cheap to build in real life.</p>
<p>The engine is three monsters that find each other:</p>
${tiles(['green','red','yellow'])}
<ul><li>${c('green')} adds Red Gadget when summoned.</li><li>${c('red')} adds Yellow Gadget when summoned.</li><li>${c('yellow')} adds Green Gadget when summoned.</li></ul>
${call('analogy','Think of it like this','<p>Each Gadget hands you the next one, like a relay race. Every summon replaces itself, so your hand never runs dry.</p>')}
<p>You fill the rest of the deck with the staples from Lesson 7. You will learn the deck's full plan later. For now, it lets you focus on the game instead of on combos.</p>
<h2>Your first 10 games: a checklist</h2>
<ol class="steps">
<li><div><b>Count Levels every turn.</b> Look at both fields. Ask: "What Synchros can they make?"</div></li>
<li><div><b>Count set cards before you commit.</b> Lesson 7 is your guide.</div></li>
<li><div><b>Say your plays out loud.</b> It slows you down and catches mistakes.</div></li>
<li><div><b>Read every card you do not know.</b> Tap it, and check the Glossary.</div></li>
<li><div><b>After each game, write down one mistake.</b> Only one. Fix that next game.</div></li>
</ol>
<h2>A full game, turn by turn</h2>
<p>Here is a whole game that uses only what Edison 101 teaches. You play Machina Gadgets with staples. Your opponent plays Quickdraw Plants. Both start at 8000 LP.</p>
<ol class="steps">
<li><div><b>Turn 1, you.</b> You go first, so you draw and start with 6 cards. Normal Summon ${c('green')}: it adds ${c('red')}. Set ${c('mirror')} and ${c('moon')}. No attacks on turn 1.</div></li>
<li><div><b>Turn 2, them.</b> ${c('cyberdragon')} summons itself. ${c('quickdraw')} sends ${c('dandylion')} to summon itself, and Dandylion makes 2 Fluff Tokens in Defense. Quickdraw + 1 token = Level 6 ${c('drill')}. They set a card and attack with Cyber Dragon. You flip Mirror Force: Cyber Dragon and Drill Warrior are destroyed. The token survives in Defense. They overextended into your set cards.</div></li>
<li><div><b>Turn 3, you.</b> One set card, so clear it first: ${c('mst')} hits ${c('bottomless')}. Normal Summon ${c('plague')} (Level 2 Tuner) and Synchro with Green Gadget: 2 + 4 = ${c('goyo')}. Goyo destroys the Fluff Token, which simply vanishes, so Goyo cannot take it.</div></li>
<li><div><b>Turn 4, them.</b> They Normal Summon ${c('debris')} and revive Dandylion: 4 + 3 = 7, a ${c('blackrose')}. You chain Book of Moon to Debris Dragon's effect and flip it face-down. Face-down monsters cannot be Synchro Material, so there is no Synchro. They set a card.</div></li>
<li><div><b>Turn 5, you.</b> ${c('storm')} destroys their set ${c('prison')}; you have no Spells or Traps of your own left to lose. Normal Summon Red Gadget: it adds ${c('yellow')}. Red Gadget attacks Dandylion (300 ATK): 1000 damage, 7000 LP. Dandylion makes 2 tokens in the Graveyard. Goyo destroys the face-down Debris Dragon and takes it to your side.</div></li>
<li><div><b>Turn 6, them.</b> ${c('lonefire')} Tributes a Fluff Token to summon their second Dandylion in Defense. With no Tuner, no Synchro. They set a card.</div></li>
<li><div><b>Turn 7, you.</b> One set card and nothing to remove it, so bait. ${c('junk')} revives Plaguespreader. Junk Synchron + Red Gadget = 7, Black Rose Dragon. They answer with ${c('judgment')} and pay half their LP: 3500. Goyo attacks Lonefire (500 ATK): 2300 damage, 1200 LP, and Goyo takes Lonefire.</div></li>
<li><div><b>Turn 8, them.</b> They set a monster and pass.</div></li>
<li><div><b>Turn 9, you.</b> No set cards, so commit. Normal Summon Yellow Gadget (it adds Green Gadget). Plaguespreader + Yellow Gadget = 6, ${c('brionac')}. Use its effect right away: discard 3 cards and return all three of their monsters to the hand. Dandylion goes to the hand, not the Graveyard, so no tokens, and the Fluff Token just vanishes. Goyo attacks directly for 2800. Game.</div></li>
</ol>
${call('key','How you won','<p>Mirror Force punished overextending. You cleared Bottomless before your big summon. Book of Moon stopped a Synchro. A bait Synchro drew out Solemn Judgment, and its cost put them in range. Brionac cleared the way for the final attack.</p>')}
<h2>Practice without an opponent</h2>
<p>Use the <a href="#simulator">Board</a> on this site. Build any hand or field, then practice finding every Synchro you can make. It is the fastest way to train your eyes for Levels.</p>
<div class="recap"><h2>Recap</h2><ul><li>Play on DuelingBook or EDOPro with the Edison banlist.</li><li>Machina Gadgets is a simple, friendly first deck.</li><li>Every turn, count Levels and count set cards.</li><li>Fix one mistake per game.</li></ul></div>
<p class="soon">You finished Edison 101. Next comes Edison 201: the finer rules and old card text in <a href="#lesson-10">Lesson 10</a>, then a closer look at the cards you will see in almost every game.</p>`,
flash:[
['Name two places to play Edison online.','DuelingBook and EDOPro.'],
['Why is Machina Gadgets a good first deck?','It is simple and cheap. Each Gadget adds the next one to your hand.'],
['What two things should you count every turn?','The Levels on both fields, and your opponent\'s set cards.'],
['Green Gadget is summoned. What does it add?','Red Gadget.']
]});

/* ============ STEP 0: THE BASICS ============
 For players who have never played, or forgot how. n is a string ('0.1'), so these never mix with the numbered Edison lessons. */
const B=[];
const skip=`<div class="skipbar"><span>Already know how to play? This part is optional.</span><a class="btn small" href="#lesson-1">Skip to Edison 101 →</a></div>`;

B.push({n:'0.1',title:'The Goal and the Cards',sub:'How you win, what you start with, and how to read a card.',min:6,
cards:['warwolf','sangan','mst','mirror'],
html:`${skip}
<div class="goals"><h4>What you will learn</h4><ul><li>How a game is won</li><li>What each player starts with</li><li>The three kinds of cards, and how to read a monster</li></ul></div>
<h2>The goal</h2>
<p>Yu-Gi-Oh! is a game for two players. Each player has a Deck of cards. You take turns playing cards to attack your opponent and to stop their plans.</p>
<p>Each player starts with <b>8000 Life Points</b> (LP). You win when:</p>
<ul><li>Your opponent's LP hits 0, or</li><li>Your opponent has to draw a card but their Deck is empty, or</li><li>A card says you win. The famous one is Exodia: hold all 5 pieces in your hand.</li></ul>
<p>Almost every game is won the first way. You lower your opponent's LP with attacks and effects until it reaches 0.</p>
<h2>What you start with</h2>
<div class="tbl-wrap"><table><thead><tr><th>Deck</th><th>Size</th><th>Description</th></tr></thead><tbody>
<tr><td>Main Deck</td><td>40 to 60 cards</td><td>The pile you draw from. Most players use exactly 40, so they draw their best cards more often.</td></tr>
<tr><td>Extra Deck</td><td>0 to 15 cards</td><td>Special monsters that wait on the side. You never draw from it. Edison 101 covers it in Lesson 5.</td></tr>
<tr><td>Side Deck</td><td>0 to 15 cards</td><td>Spare cards you can swap in between games of a match.</td></tr>
</tbody></table></div>
<p>At the start, both players shuffle and draw <b>5 cards</b>. That is your opening hand.</p>
<p>You can have up to <b>3 copies</b> of any card, unless the banlist says fewer. Lesson 8 covers the banlist.</p>
<h2>The three kinds of cards</h2>
<p>You can tell them apart by the color of the frame.</p>
<div class="tbl-wrap"><table><thead><tr><th>Card type</th><th>Frame color</th><th>Description</th><th>Example</th></tr></thead><tbody>
<tr><td>Monster</td><td>Yellow, orange, blue, purple or white</td><td>Attacks and defends on the field. Yellow is a Normal Monster, orange has an effect, blue is Ritual, purple is Fusion and white is Synchro.</td><td>${c('sangan')}</td></tr>
<tr><td>Spell</td><td>Green</td><td>A one-time trick or a lasting bonus. Usually played on your own turn.</td><td>${c('mst')}</td></tr>
<tr><td>Trap</td><td>Pink</td><td>A surprise. Set it face-down first, then spring it later, often on your opponent's turn.</td><td>${c('mirror')}</td></tr>
</tbody></table></div>
${call('analogy','Think of it like this','<p>Monsters are your soldiers. Spells are the orders you give on your turn. Traps are the ambush you set up and wait to spring.</p>')}
<h2>How to read a monster</h2>
<p>Tap ${c('warwolf')} above to see it big. Every monster has the same parts:</p>
<ul>
<li><b>Name</b> at the top.</li>
<li><b>Attribute</b>, the symbol in the top right: DARK, LIGHT, EARTH, WATER, FIRE, or WIND.</li>
<li><b>Level</b>, the stars under the name. Gene-Warped Warwolf has 4. The Level decides how hard a monster is to summon.</li>
<li><b>Type</b>, in brackets above the text, like [Beast-Warrior] or [Fiend / Effect].</li>
<li><b>Text</b>: either a bit of story (no effect) or its effect.</li>
<li><b>ATK</b> (attack) and <b>DEF</b> (defense) at the bottom.</li>
</ul>
${call('rule','Old card words','<p>Cards from 2010 often say <b>"remove from play."</b> Newer cards say <b>"banish."</b> They mean the same thing: the card goes to a pile set apart from the Graveyard, and it is very hard to get back.</p>')}
<div class="recap"><h2>Recap</h2><ul><li>Both players start with 8000 LP and 5 cards. Bring your opponent to 0.</li><li>The Main Deck is 40 to 60 cards. You may run up to 3 copies of a card.</li><li>Monsters fight, Spells are tricks you play on your turn, Traps are set and sprung later.</li><li>A monster has a Level, Attribute, Type, ATK, and DEF.</li></ul></div>`,
flash:[
['How many Life Points does each player start with?','8000.'],
['Name the three ways to win.','Bring your opponent\'s LP to 0, they must draw from an empty Deck, or a card says you win (like Exodia).'],
['How big is a Main Deck?','40 to 60 cards. Most players use exactly 40.'],
['How many cards do you draw to start?','5.'],
['What color frame does a Trap Card have?','Pink. Spells are green, and monsters are yellow, orange, blue, purple or white.'],
['What does "remove from play" mean?','The same as "banish." The card goes to a separate pile, not the Graveyard.']
]});

B.push({n:'0.2',title:'The Field and the Turn',sub:'Where cards go, and the six phases of every turn.',min:7,
cards:['warwolf','mst'],
html:`${skip}
<div class="goals"><h4>What you will learn</h4><ul><li>The zones on the field</li><li>The phases of a turn, in order</li><li>What you can do in each one</li></ul></div>
<h2>The field</h2>
<p>Each player has their own side of the table. It has these spots:</p>
<div class="tbl-wrap"><table><thead><tr><th>Zone</th><th>Number</th><th>Description</th></tr></thead><tbody>
<tr><td>Monster Zones</td><td>5</td><td>Your monsters, face-up or face-down</td></tr>
<tr><td>Spell &amp; Trap Zones</td><td>5</td><td>Your Spells and Traps, face-up or set face-down</td></tr>
<tr><td>Field Zone</td><td>1</td><td>A Field Spell. In 2010 there is only one for the whole table (Lesson 10).</td></tr>
<tr><td>Deck</td><td>1 pile</td><td>Face-down. You draw from the top.</td></tr>
<tr><td>Graveyard (GY)</td><td>1 pile</td><td>Face-up. Used and destroyed cards go here. Either player can look through it.</td></tr>
<tr><td>Extra Deck</td><td>1 pile</td><td>Face-down. Only you can look at it.</td></tr>
</tbody></table></div>
<p>Banished cards sit face-up in their own pile, away from the Graveyard.</p>
${call('analogy','Think of it like this','<p>The Graveyard is a discard pile, but a busy one. Many cards can pull things back out of it. A banished card is gone from the game, almost for good.</p>')}
<h2>The six phases</h2>
<p>Every turn goes through the same phases, in the same order.</p>
<ol class="steps">
<li><div><b>Draw Phase.</b> Draw 1 card.</div></li>
<li><div><b>Standby Phase.</b> Usually nothing happens. Some cards say "during your Standby Phase" and act here.</div></li>
<li><div><b>Main Phase 1.</b> Most of your turn. Summon monsters, play Spells, set Traps, use effects.</div></li>
<li><div><b>Battle Phase.</b> Attack with your monsters. Optional: you can skip it.</div></li>
<li><div><b>Main Phase 2.</b> Like Main Phase 1. Use it for anything you want to do after your attacks.</div></li>
<li><div><b>End Phase.</b> "End of turn" effects happen. If you hold more than 6 cards, discard down to 6.</div></li>
</ol>
<p>Then your opponent takes a turn, through the same six phases.</p>
${call('rule','The first turn','<p>The player who goes first <b>cannot attack</b> on their first turn. They skip the Battle Phase. In Edison, they still draw a card in their Draw Phase (modern rules skip that draw).</p>')}
<h2>What you can do in Main Phase</h2>
<ul>
<li>Normal Summon or Set <b>one</b> monster (Lesson 0.3)</li>
<li>Special Summon as many monsters as your cards allow</li>
<li>Play Spells and set Spells and Traps, as many as you have zones for</li>
<li>Change a monster's position, once per monster</li>
<li>Use monster effects</li>
</ul>
${call('mistake','Common beginner mistakes','<ul><li>Attacking on the very first turn of the game. The first player cannot.</li><li>Forgetting Main Phase 2. A monster you summon after battle is safer, because your opponent has seen your attacks.</li><li>Ending your turn with 7 cards. Discard down to 6.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>5 Monster Zones, 5 Spell &amp; Trap Zones, a Field Zone, a Deck, a Graveyard, and an Extra Deck.</li><li>Draw, Standby, Main 1, Battle, Main 2, End.</li><li>The first player cannot attack on turn 1.</li><li>Discard down to 6 in your End Phase.</li></ul></div>`,
flash:[
['Name the six phases in order.','Draw, Standby, Main Phase 1, Battle, Main Phase 2, End.'],
['How many Monster Zones does each player have?','5. Each player also has 5 Spell & Trap Zones.'],
['Can the first player attack on turn 1?','No. They skip the Battle Phase on their first turn.'],
['What is the hand size limit?','6 cards. Discard down to 6 in your End Phase.'],
['Who can look at your Graveyard?','Both players. It is public.'],
['In which phases can you Normal Summon or Flip Summon?','Main Phase 1 and Main Phase 2. Card effects can Special Summon in other phases too.']
]});

B.push({n:'0.3',title:'Summoning Monsters',sub:'Normal Summon, Set, Tribute, Flip, and Special Summon.',min:8,
cards:['warwolf','caius','dmagician','morphing','cyberdragon'],
html:`${skip}
<div class="goals"><h4>What you will learn</h4><ul><li>The once-per-turn Normal Summon</li><li>Tributes for bigger monsters</li><li>Positions, Flip Summons, and Special Summons</li></ul></div>
<h2>The Normal Summon</h2>
<p>Once per turn, in your Main Phase, you can put one monster from your hand onto the field. That is your <b>Normal Summon</b>.</p>
<p>You choose how it goes down:</p>
<ul><li><b>Summon it</b> face-up in <b>Attack Position</b> (card upright). It can attack.</li><li><b>Set it</b> face-down in <b>Defense Position</b> (card sideways). Your opponent cannot see it. Setting a monster uses your Normal Summon too.</li></ul>
${call('key','The rule','<p>One Normal Summon or Set per turn. That is it.</p>')}
<h2>Tribute Summons: bigger monsters cost more</h2>
<p>A monster's Level decides what it costs to Normal Summon.</p>
<div class="tbl-wrap"><table><thead><tr><th>Level</th><th>Tributes needed</th><th>Example</th></tr></thead><tbody>
<tr><td>1 to 4</td><td>None</td><td>${c('warwolf')} (Level 4)</td></tr>
<tr><td>5 or 6</td><td>1 monster</td><td>${c('caius')} (Level 6)</td></tr>
<tr><td>7 or higher</td><td>2 monsters</td><td>${c('dmagician')} (Level 7)</td></tr>
</tbody></table></div>
<p>To <b>Tribute</b>, you send monsters you control to the Graveyard. A Tribute Summon <b>is</b> your Normal Summon for the turn.</p>
${call('analogy','Think of it like this','<p>A big monster is an expensive purchase. You pay for it with the monsters you already have on the field.</p>')}
<h2>Positions</h2>
<ul>
<li><b>Attack Position</b>: face-up, upright. It can attack. If it is attacked, its ATK is used.</li>
<li><b>Defense Position</b>: sideways. It cannot attack. If it is attacked, its DEF is used. It can be face-up or face-down.</li>
</ul>
<p>Once per turn, you can switch a monster's position. You cannot switch it the turn it was summoned, or after it attacked that turn.</p>
<h2>Flip Summons</h2>
<p>A Set (face-down) monster can be turned face-up into Attack Position. That is a <b>Flip Summon</b>. You cannot do it the turn you Set the monster. It does not use your Normal Summon.</p>
<p>Some monsters have <b>FLIP</b> effects, like ${c('morphing')}. They work when the monster is flipped face-up, by a Flip Summon, by being attacked while face-down, or by a card effect.</p>
<h2>Special Summons</h2>
<p>A <b>Special Summon</b> is any summon that a card makes happen. There is <b>no limit</b> on how many you can do in a turn.</p>
<ul><li>Some monsters summon themselves. ${c('cyberdragon')} can be Special Summoned from your hand if your opponent controls a monster and you control none.</li><li>Some cards bring monsters back from the Graveyard, or pull them from the Deck.</li></ul>
<p>Edison's big new summon, the Synchro Summon, is a Special Summon. That is why it does not use your Normal Summon. Lesson 4 shows how it works.</p>
${call('mistake','Common beginner mistakes','<ul><li>Normal Summoning, then also Setting a monster. That is two. You only get one.</li><li>Trying to Tribute Summon a Level 7 with one Tribute. It needs two.</li><li>Flip Summoning the turn you Set the monster.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>One Normal Summon or Set per turn.</li><li>Level 5 and 6 need 1 Tribute. Level 7 and up need 2.</li><li>Attack Position uses ATK. Defense Position uses DEF and cannot attack.</li><li>Special Summons have no limit.</li></ul></div>`,
flash:[
['How many times per turn can you Normal Summon?','Once. Setting a monster counts as your Normal Summon too.'],
['How many Tributes does a Level 6 monster need?','1.'],
['How many Tributes does a Level 8 monster need?','2.'],
['Does a Special Summon use your Normal Summon?','No. You can Special Summon as many times as your cards allow.'],
['Can a monster in Defense Position attack?','No.'],
['You Set a monster this turn. Can you Flip Summon it now?','No. Wait until a later turn.'],
['When does a FLIP effect work?','When the monster is turned face-up: by a Flip Summon, by being attacked face-down, or by a card effect.']
]});

B.push({n:'0.4',title:'Battle and Life Points',sub:'How attacks work, and how damage is worked out.',min:8,
cards:['warwolf','sangan','marshmallon'],
html:`${skip}
<div class="goals"><h4>What you will learn</h4><ul><li>How to declare an attack</li><li>The battle math, with examples</li><li>Direct attacks and face-down monsters</li></ul></div>
<h2>Declaring an attack</h2>
<p>In your Battle Phase, pick one of your face-up Attack Position monsters and pick a target: one of your opponent's monsters. Each monster can attack <b>once per turn</b>.</p>
<p>If your opponent controls <b>no monsters</b>, you can attack them <b>directly</b>. They lose LP equal to your monster's ATK.</p>
<h2>The battle math</h2>
<p>Your attacking monster's ATK is compared with the target. Which number you compare against depends on the target's position.</p>
<h3>Attacking a monster in Attack Position: ATK against ATK</h3>
<div class="tbl-wrap"><table><thead><tr><th>Situation</th><th>What happens</th></tr></thead><tbody>
<tr><td>Your ATK is higher</td><td>Their monster is destroyed. They lose the difference in LP.</td></tr>
<tr><td>Your ATK is lower</td><td>Your monster is destroyed. You lose the difference.</td></tr>
<tr><td>They are equal</td><td>Both monsters are destroyed. Nobody loses LP.</td></tr>
</tbody></table></div>
<p>Example: ${c('warwolf')} (2000 ATK) attacks ${c('sangan')} (1000 ATK) in Attack Position. Sangan is destroyed. Your opponent loses 2000 minus 1000 = <b>1000 LP</b>.</p>
<h3>Attacking a monster in Defense Position: ATK against DEF</h3>
<div class="tbl-wrap"><table><thead><tr><th>Situation</th><th>What happens</th></tr></thead><tbody>
<tr><td>Your ATK is higher</td><td>Their monster is destroyed. <b>Nobody loses LP.</b></td></tr>
<tr><td>Your ATK is lower</td><td>Nothing is destroyed. <b>You</b> lose the difference.</td></tr>
<tr><td>They are equal</td><td>Nothing happens.</td></tr>
</tbody></table></div>
<p>Example: Warwolf (2000 ATK) attacks Sangan in Defense Position (600 DEF). Sangan is destroyed, but your opponent loses no LP.</p>
${call('analogy','Think of it like this','<p>A monster in Defense Position is behind a shield. You can break the shield, but the hit does not reach the player behind it.</p>')}
<h2>Attacking a face-down monster</h2>
<p>When you attack a Set monster, it is flipped face-up first. Then the battle is worked out with its DEF. If it has a FLIP effect, that effect happens.</p>
<p>You do not know what you are hitting. A face-down ${c('marshmallon')} cannot be destroyed in battle, and it costs you 1000 LP when you attack it face-down.</p>
<h2>Life Points</h2>
<ul><li>LP go down from battle damage and from card effects ("deal 500 damage").</li><li>Some cards also make you <b>pay</b> LP as a cost, like Solemn Judgment.</li><li>Some cards let you gain LP.</li><li>When a player's LP reach 0, they lose right away.</li></ul>
${call('mistake','Common beginner mistakes','<ul><li>Taking damage when your monster destroys a Defense Position monster. Nobody takes damage then.</li><li>Attacking directly while your opponent still has a monster, even a face-down one.</li><li>Attacking twice with the same monster.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>Each Attack Position monster can attack once per turn.</li><li>ATK against ATK: the loser is destroyed, and its controller takes the difference.</li><li>ATK against DEF: no damage to the defender. A wall that is too strong hurts the attacker.</li><li>No monsters to protect them? Attack directly.</li></ul></div>`,
flash:[
['Your 2000 ATK monster attacks a 1500 ATK monster in Attack Position. What happens?','Their monster is destroyed and they lose 500 LP.'],
['Your 1800 ATK monster attacks a 2000 DEF monster in Defense Position. What happens?','Nothing is destroyed. You lose 200 LP.'],
['Your 1900 ATK monster attacks a 1000 DEF monster in Defense Position. Does your opponent lose LP?','No. Their monster is destroyed, but Defense Position stops the damage.'],
['Two monsters with 1800 ATK battle in Attack Position. What happens?','Both are destroyed. Nobody loses LP.'],
['When can you attack your opponent directly?','When they control no monsters at all.'],
['You attack a face-down monster. What happens first?','It is flipped face-up. Then the battle is worked out with its DEF.']
]});

B.push({n:'0.5',title:'Spells, Traps, and Effects',sub:'Each kind of Spell and Trap, and the kinds of monster effects.',min:9,
cards:['avarice','axe','whirlwind','moon','mirror','call','judgment'],
html:`${skip}
<div class="goals"><h4>What you will learn</h4><ul><li>The kinds of Spells, and when you can play each</li><li>How Traps work</li><li>The kinds of monster effects, and costs</li></ul></div>
<h2>Spells</h2>
<p>You can play a Spell from your hand in your Main Phase. You can also Set it face-down to use later. The small icon on the card tells you its kind.</p>
<div class="tbl-wrap"><table><thead><tr><th>Spell type</th><th>Description</th><th>Example</th></tr></thead><tbody>
<tr><td>Normal</td><td>Does its thing once, then goes to the Graveyard.</td><td>${c('avarice')}</td></tr>
<tr><td>Equip</td><td>Attaches to a monster. It stays while that monster stays face-up on the field.</td><td>${c('axe')}</td></tr>
<tr><td>Continuous</td><td>Stays on the field and keeps working.</td><td>${c('whirlwind')}</td></tr>
<tr><td>Field</td><td>Goes in the Field Zone and changes the whole field.</td><td></td></tr>
<tr><td>Ritual</td><td>Used to summon a Ritual Monster. Rare in Edison.</td><td></td></tr>
<tr><td>Quick-Play</td><td>The fast Spell. Play it in any phase of your turn, or Set it to use on your opponent's turn.</td><td>${c('moon')}</td></tr>
</tbody></table></div>
<h2>Traps</h2>
<p>A Trap must be <b>Set face-down first</b>. You cannot activate it the turn you Set it. From the next turn on, you can activate it on <b>either player's turn</b>, as soon as what it needs happens.</p>
<div class="tbl-wrap"><table><thead><tr><th>Trap type</th><th>Description</th><th>Example</th></tr></thead><tbody>
<tr><td>Normal</td><td>Does its thing once, then goes to the Graveyard.</td><td>${c('mirror')}</td></tr>
<tr><td>Continuous</td><td>Stays on the field and keeps working.</td><td>${c('call')}</td></tr>
<tr><td>Counter</td><td>The fastest card in the game. Usually stops something.</td><td>${c('judgment')}</td></tr>
</tbody></table></div>
${call('analogy','Think of it like this','<p>A Spell is a move you make. A Trap is a tripwire. You lay it down, wait, and it goes off when your opponent steps on it.</p>')}
<h2>Monster effects</h2>
<p>Orange-framed monsters have effects. They come in five kinds. You do not need to memorize the names yet, but they explain when an effect can happen.</p>
<div class="tbl-wrap"><table><thead><tr><th>Effect type</th><th>When it works</th><th>Example</th></tr></thead><tbody>
<tr><td>Continuous</td><td>Always on while the monster is face-up. Nothing to activate.</td><td>${c('marshmallon')} cannot be destroyed in battle</td></tr>
<tr><td>Ignition</td><td>You choose to use it in your Main Phase.</td><td>${c('sorcerer')}</td></tr>
<tr><td>Trigger</td><td>Happens when something specific happens.</td><td>${c('sangan')}, when it is sent from the field to the Graveyard</td></tr>
<tr><td>Flip</td><td>Happens when the monster is flipped face-up.</td><td>${c('morphing')}</td></tr>
<tr><td>Quick</td><td>Can be used on either player's turn, like a Trap.</td><td>${c('ddcrow')}</td></tr>
</tbody></table></div>
<h2>Costs and targets</h2>
<p>Many cards say something like "<b>Pay 800 LP</b>" or "<b>discard 1 card</b>" before the main effect. That first part is the <b>cost</b>. You pay it when you activate the card. If the card is stopped, you still lost the cost.</p>
<p>A card <b>targets</b> when it picks a specific card, like ${c('moon')} ("change 1 face-up monster"). A card that hits everything, like Mirror Force, does not target.</p>
${call('mistake','Common beginner mistakes','<ul><li>Setting a Trap and using it the same turn.</li><li>Playing a Normal Spell on your opponent\'s turn. Only Quick-Play Spells can be used then, and only if they were Set before.</li><li>Expecting the cost back when your card gets stopped.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>Spells: play them in your Main Phase. Quick-Plays are faster.</li><li>Traps: Set first, wait a turn, then use them on either turn.</li><li>Monster effects: Continuous, Ignition, Trigger, Flip, and Quick.</li><li>Costs are paid up front, even if the card gets stopped.</li></ul></div>`,
flash:[
['Can you activate a Trap the turn you Set it?','No. Wait until the next turn, yours or your opponent\'s.'],
['Which kind of Spell can you use on your opponent\'s turn?','A Quick-Play Spell that you Set on an earlier turn.'],
['What happens to a Normal Spell after it resolves?','It goes to the Graveyard.'],
['What is the fastest kind of card?','Counter Traps.'],
['Sangan\'s effect works when it is sent from the field to the Graveyard. What kind of effect is that?','A Trigger Effect.'],
['Your card is negated. Do you get its cost back?','No. The cost was paid when you activated it.']
]});

B.push({n:'0.6',title:'Chains and Priority',sub:'What happens when both players respond to each other.',min:9,
cards:['moon','mirror','mst','judgment','storm','call'],
html:`${skip}
<div class="goals"><h4>What you will learn</h4><ul><li>What a Chain is</li><li>Why Chains resolve backwards</li><li>Spell Speed, and who gets to act first</li></ul></div>
<h2>The idea</h2>
<p>When you activate a card, your opponent gets a chance to respond before it happens. Then you get a chance to respond to their response. Cards stack up like this into a <b>Chain</b>.</p>
<ul><li>The first card is <b>Chain Link 1</b>.</li><li>A response to it is <b>Chain Link 2</b>, and so on.</li><li>When nobody wants to add anything, the Chain <b>resolves backwards</b>: the last card added happens first.</li></ul>
${call('analogy','Think of it like this','<p>A stack of plates. Each new card goes on top. When you clear the stack, you take the top plate first.</p>')}
<h2>An example</h2>
<p>It is your turn. Gene-Warped Warwolf attacks. Your opponent has ${c('mirror')} set. You hold ${c('moon')}, a Quick-Play Spell.</p>
<div class="timeline">
<div class="tl"><b>Opponent</b><span>Your monster attacks. They activate Mirror Force (Chain Link 1).</span></div>
<div class="tl"><b>You</b><span>You respond with Book of Moon on your own Warwolf (Chain Link 2).</span></div>
<div class="tl"><b>Link 2</b><span>Book of Moon resolves first. Warwolf turns face-down in Defense Position.</span></div>
<div class="tl"><b>Link 1</b><span>Mirror Force resolves. It destroys Attack Position monsters only, so Warwolf survives.</span></div>
</div>
${call('rule','Destroying a card does not stop it','<p>Once a Normal Spell or Trap is activated, it resolves even if it gets destroyed on the Chain. Chaining '+c('mst')+' to Mirror Force does <b>not</b> save your monsters. Only a card that <b>negates</b>, like '+c('judgment')+', stops it. Continuous Spells and Traps are different: they do need to stay on the field to work.</p>')}
<h2>Spell Speed: who can respond to what</h2>
<p>Every card and effect has a <b>Spell Speed</b> from 1 to 3. To respond on a Chain, your card must be Spell Speed 2 or higher, <b>and</b> at least as fast as the card it responds to.</p>
<div class="tbl-wrap"><table><thead><tr><th>Spell Speed</th><th>Cards</th><th>Can it respond?</th></tr></thead><tbody>
<tr><td>1</td><td>Normal, Equip, Continuous, Field and Ritual Spells. Ignition, Trigger and Flip effects.</td><td>No. It can only start a Chain.</td></tr>
<tr><td>2</td><td>Quick-Play Spells, Normal and Continuous Traps, Quick Effects</td><td>Yes, to Speed 1 or 2</td></tr>
<tr><td>3</td><td>Counter Traps</td><td>Yes, to anything. Only another Counter Trap can respond to it.</td></tr>
</tbody></table></div>
<p>Example: your opponent activates ${c('storm')} (Speed 1). You can chain a set ${c('judgment')} (Speed 3) to negate it. Or you can chain a set Trap like ${c('call')} (Speed 2) to use it before Heavy Storm destroys it. You cannot chain Mirror Force, because nothing is attacking.</p>
<h2>Priority: who acts first</h2>
<p>The <b>turn player</b>, the one whose turn it is, always gets the first chance to act in each phase. After they do something, the opponent gets a chance to respond. Then it goes back and forth.</p>
<p>In Edison there is one important extra: once your monster is summoned, you can use its Ignition Effect before your opponent can respond. A card that negates the summon itself, like Solemn Judgment, still comes first. Lesson 10 covers this in detail, along with "missing the timing" and the Damage Step.</p>
${call('mistake','Common beginner mistakes','<ul><li>Resolving a Chain from the first link. Always start from the last one.</li><li>Trying to respond with a Normal Spell. Speed 1 cards cannot respond.</li><li>Answering a Counter Trap with a normal Trap. Only a Counter Trap can respond to a Counter Trap.</li></ul>')}
<div class="recap"><h2>Recap</h2><ul><li>Responses stack up into a Chain.</li><li>A Chain resolves backwards: last in, first out.</li><li>Speed 1 starts Chains. Speed 2 and 3 can respond. Counter Traps are Speed 3.</li><li>The turn player acts first. You are ready for Edison 101.</li></ul></div>
<p class="soon">You finished Step 0. Next: <a href="#lesson-1">Edison 101, Lesson 1</a>, where the 2010 format begins.</p>`,
flash:[
['In which order does a Chain resolve?','Backwards. The last card added resolves first.'],
['Your opponent activates a Normal Spell. Can you respond with another Normal Spell?','No. Normal Spells are Spell Speed 1 and cannot respond.'],
['What Spell Speed are Counter Traps?','3. Only another Counter Trap can respond to one.'],
['Name two Spell Speed 2 kinds of cards.','Any two of: Quick-Play Spells, Normal Traps, Continuous Traps, Quick Effects.'],
['Who gets the first chance to act in each phase?','The turn player.'],
['Mirror Force is Chain Link 1 and MST destroys it as Chain Link 2. Does Mirror Force still work?','Yes. An activated Normal Trap resolves even if it is destroyed. Only negation stops it.']
]});

/* Edison 201 and 301 live in data/lessons-201.js and data/lessons-301.js. Each file sets a function that gets the
 lesson helpers and returns its lessons: {n, title, sub, min, cards:[card names], html, flash:[[question, answer]]}.
 cn('Card Name') links any real card by its exact name; call(type, tag, html) makes a callout. */
function cn(name,label){const r=BYNAME.get(name);if(!r){console.warn('Lesson card not found:',name);return esc(label||name)}return `<button type="button" class="cref" data-rid="${r.id}">${esc(label||name)}</button>`}
function nameTile(name){if(C[name])return tile(C[name]);const r=BYNAME.get(name);if(!r){console.warn('Lesson card not found:',name);return ''}
  return `<button type="button" class="ctile pic" data-rid="${r.id}" aria-label="${esc(r.n)}" style="background-image:url('${artURL(r)}')"></button>`}
const lessonHelpers={cn,call,esc};
const L2=((window.EDISON_LESSONS_201||(()=>[]))(lessonHelpers)).map(l=>Object.assign({lv:'201'},l));
const L3=[...(window.EDISON_LESSONS_301||(()=>[]))(lessonHelpers),...(window.EDISON_LESSONS_301B||(()=>[]))(lessonHelpers)].sort((a,b)=>a.n-b.n).map(l=>Object.assign({lv:'301'},l));
const levelOf=l=>typeof l.n==='string'?'0':L2.includes(l)?'201':L3.includes(l)?'301':'101';
const ALL=[...B,...L,...L2,...L3];
const lessonLabel=l=>typeof l.n==='string'?`Step ${l.n}`:`${TW().lesson} ${l.n}`;

const LOCKED=[
[10,'201','Rules, Timing and Old Card Text','Priority, the Chain order, the Damage Step, 2010 card text, and answering a Synchro'],
[11,'201','The Big Synchros, Part 1','Levels 4 to 6: Armory Arm, Catastor, Magical Android, Goyo Guardian, Brionac'],
[12,'201','The Big Synchros, Part 2','Levels 7 to 9: Black Rose, Ancient Fairy, Stardust, Thought Ruler, Colossal Fighter, Red Dragon Archfiend, Mist Wurm'],
[13,'201','Common Tuners','The small monsters that make Synchros possible'],
[14,'201','Staple Monsters','Sangan, Cyber Dragon, Caius, Gorz, Tragoedia, Ryko, and more'],
[15,'201','Staple Spells','Pot of Avarice, Book of Moon, Smashing Ground, Brain Control, and more'],
[16,'201','Staple Traps','Bottomless Trap Hole, Dimensional Prison, Starlight Road, Royal Oppression, and more'],
[17,'201','How Edison Thinks','Card advantage, one-for-one trades, and when to make a big play'],
[18,'301','Deck Styles','Aggro, control, combo, and stun, and how to tell which one you face'],
[19,'301','Blackwings','A midrange swarm deck and a frequent tournament winner'],
[20,'301','Quickdraw Plants','The deck that won SJC Edison'],
[21,'301','Lightsworn','Mill your Deck, then wipe the board with Judgment Dragon'],
[22,'301','Vayu Turbo','Synchro Summons from the Graveyard'],
[23,'301','HEROs','Diva, Frog, and Beat builds with Absolute Zero'],
[24,'301','Frog Monarchs','Treeborn Frog as endless Tribute fodder'],
[25,'301','Gladiator Beasts','Swap monsters in and out with battle traps'],
[26,'301','Machina Gadgets, Zombies, and Dragons','Three strong second-tier decks'],
[27,'301','Key Interactions','Which cards beat which, in one place'],
[28,'301','Playing Around Traps','Reading set cards, and bluffing'],
[29,'301','Side Decking','How to change your deck between games'],
[30,'301','Choosing Your Deck','Pick one deck and learn it well']
];

const TERMS=[
['Life Points (LP)','Each player starts with 8000. Bring your opponent to 0 to win.'],
['Normal Summon','Putting 1 monster from your hand on the field. Once per turn. Setting a monster counts as one.'],
['Tribute Summon','A Normal Summon that sends your monsters to the GY first: 1 for Level 5 or 6, 2 for Level 7 or higher.'],
['Set','Placing a card face-down. A Set monster is in Defense Position. A Set Trap cannot be used the same turn.'],
['Flip Summon','Turning your face-down monster face-up in Attack Position. Not the turn you Set it.'],
['Special Summon','Any summon a card makes happen. No limit per turn.'],
['Direct attack','An attack on the player when they control no monsters. They lose LP equal to the ATK.'],
['Chain','A stack of cards and effects activated in response to each other. It resolves backwards.'],
['Spell Speed','How fast a card is, from 1 to 3. Only Speed 2 or 3 can respond, and only to a card of equal or lower speed.'],
['Cost','What you pay to activate a card, like LP or a discard. It is not refunded if the card is negated.'],
['Target','To pick a specific card with an effect. Cards that hit everything do not target.'],
['Negate','To stop a card or effect so it does nothing. Destroying an activated Normal Spell or Trap does not negate it.'],
['Banish','Remove a card from play, into a pile set apart from the GY. 2010 cards say "remove from play."'],
['Turn player','The player whose turn it is. They get the first chance to act in each phase.'],
['Tuner','A monster with "Tuner" on its type line. Every Synchro Summon needs exactly one.'],
['Non-Tuner','Any monster without "Tuner" on its type line.'],
['Synchro Monster','A white-framed monster from the Extra Deck, summoned by sending a Tuner and non-Tuners whose Levels add up to its Level.'],
['Synchro Material','The monsters you send to the Graveyard to Synchro Summon.'],
['Extra Deck','A separate pile of up to 15 Synchro and Fusion Monsters. You never draw from it.'],
['Token','A monster made by a card effect, with no real card. It vanishes when it leaves the field.'],
['Properly summoned','A monster that was summoned the way its card requires. Synchro, Fusion and Ritual Monsters, and monsters like Dark Armed Dragon, can only be revived from the Graveyard if they were properly summoned first.'],
['Priority','After a summon that starts no Chain, the turn player can use an Ignition Effect before the opponent responds.'],
['SEGOC','Short for "Simultaneous Effects Go On Chain." The order used when several effects trigger at once.'],
['Missing the timing','An optional "When ... you can" effect that cannot activate because something else happened last.'],
['Damage Step','The short window when an attack hits. Only a few kinds of cards can be used in it.'],
['Functional errata','A later rewrite that changes how a card works. Edison ignores rewrites made after 2010.'],
['Backrow','Your set Spell and Trap cards.'],
['Bounce','Return a card to the hand. A bounced Synchro goes back to the Extra Deck.'],
['Mill','Send cards from the top of a Deck to the Graveyard.'],
['Floodgate','A card that stops a whole kind of action, like Royal Oppression stopping Special Summons.'],
['One-for-one','A trade where each player loses one card. Most Edison games are a series of these.'],
['Toolbox','An Extra Deck with one copy of many different Synchros, each for a different job.'],
['Card advantage','Having more useful cards than your opponent, in hand and on the field.']
];

/* ============ THEMES ============
 Two looks (themes/*.css). The structure and content never change; a theme swaps styles and a few words. */
const THEMES=['index'];
const THEME_WORDS={
  index:{lesson:'Lesson',sep:' / ',done:'Read'}
};
const curTheme=()=>THEMES.includes(document.documentElement.dataset.theme)?document.documentElement.dataset.theme:'index';
const TW=()=>THEME_WORDS[curTheme()];
function setTheme(t){
  if(!THEMES.includes(t))return;
  document.documentElement.dataset.theme=t;store.set('theme',t);markThemePick();
  const y=window.scrollY;route();window.scrollTo(0,y);
}
function markThemePick(){document.querySelectorAll('[data-theme-pick]').forEach(b=>{const on=b.dataset.themePick===curTheme();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
document.querySelectorAll('[data-theme-pick]').forEach(b=>b.onclick=()=>setTheme(b.dataset.themePick));
markThemePick();
// Course progress, drawn the way each theme would show it.
function progressHTML(done,total){
  const t=curTheme();
  const ranks=[[0,'New Duelist'],[1,'Rookie'],[3,'Duelist'],[6,'Expert Duelist'],[total,'Format Master']];
  const rank=ranks.filter(r=>done>=r[0]).pop()[1];
  return `<div class="rank"><span>Rank:</span><span class="rbadge">${rank}</span><span class="pips">${Array.from({length:total},(_,i)=>`<i class="${i<done?'on':''}"></i>`).join('')}</span><span>${done} of ${total} lessons read</span></div>`;
}

/* ============ ROUTER ============ */
const app=document.getElementById('app');
const done=()=>store.get('done',[]);
function setDone(n,v){let d=done().filter(x=>x!==n);if(v)d.push(n);store.set('done',d)}
// 2026-11-22: the course was renumbered (new 101 lessons 2, 3 and 7; old 101 lessons 4, 6 and 7 became 201 lesson 10;
// 201 and 301 moved up by one). Move saved progress to the new numbers once.
(function(){if(store.get('donev',1)>=2)return;const m={2:4,3:5,4:7,5:6,6:10,7:10};
  store.set('done',[...new Set(done().map(n=>typeof n!=='number'?n:n>=10?n+1:(m[n]||n)))]);store.set('donev',2)})();
/* ============ CLEAN URLS (Zack, 2026-11-22: "remove the hashes so we get proper seo") ============
 Every page has a real address (edison.learnretro.com/lessons/3-reading-card-text/, /cards/black-rose-dragon/), and
 build/prerender.mjs writes each one as its own HTML file at publish, so search engines index every page. Inside the
 app a page is still named by its old key ('lesson-3', 'card-73580471', 'deck-Name'); keyToPath and pathToKey convert.
 Old #links (#lesson-3) are rewritten to the new address on load, so every link shared before still works. */
const SITE='https://learnretro.com';
/* The site lives in a folder of learnretro.com (Zack, 2026-11-23: one domain for every format). BASE comes from
 <base href>, so the same code runs at /edison/ on the live site, the preview and the local server. */
const BASE=(document.querySelector('base')?.getAttribute('href')||'/').replace(/\/$/,'');
const slugify=x=>String(x).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let URLMAPS=null;
function urlMaps(){
  if(URLMAPS)return URLMAPS;
  const M={card:new Map(),cardBack:new Map(),lesson:new Map(),lessonBack:new Map(),deck:new Map(),deckBack:new Map()};
  DB.forEach(r=>{if(r.k==='token')return;let x=slugify(r.n)||String(r.id);if(M.cardBack.has(x))x+='-'+r.id;M.card.set(r.id,x);M.cardBack.set(x,r.id)});
  ALL.forEach(l=>{const x=String(l.n).replace('.','-')+'-'+slugify(l.title);M.lesson.set(String(l.n),x);M.lessonBack.set(x,String(l.n))});
  (window.EDISON_DECKS||[]).forEach(d=>{const x=slugify(d.name);M.deck.set(d.name,x);M.deckBack.set(x,d.name)});
  M.sdeck=new Map;M.sdeckBack=new Map;(window.EDISON_STARTERS||[]).forEach(d=>{const x=slugify(d.name);M.sdeck.set(d.name,x);M.sdeckBack.set(x,d.name)});
  M.tdeck=new Map;M.tdeckBack=new Map;((window.EDISON_TOURNAMENT||{}).decks||[]).forEach(d=>{const x=slugify(d.name);M.tdeck.set(d.name,x);M.tdeckBack.set(x,d.name)});
  return URLMAPS=M;
}
const PAGEKEYS=['home','course','flashcards','glossary','rules','simulator','cards','decks','builder','buy','opponents','staples','banlist','rulings','errata','duel'];
function isRouteKey(k){return PAGEKEYS.includes(k)||/^(lesson|deck|tdeck|sdeck|opponents|rules|card)-./.test(k)}
function keyToPath(k){
  const M=urlMaps();
  if(!k||k==='home')return BASE+'/';
  return BASE+keyPath(k,M);
}
function keyPath(k,M){
  if(k.startsWith('lesson-'))return `/lessons/${M.lesson.get(k.slice(7))||k.slice(7)}/`;
  if(k.startsWith('deck-')){const n=decodeURIComponent(k.slice(5));return `/decks/${M.deck.get(n)||slugify(n)}/`}
  // tournament decks live under /decks/tournament/, so the Starter lists keep their addresses (lessons link to them)
  if(k.startsWith('sdeck-')){const n=decodeURIComponent(k.slice(6));return `/decks/starter/${M.sdeck.get(n)||slugify(n)}/`}
  if(k.startsWith('tdeck-')){const n=decodeURIComponent(k.slice(6));return `/decks/tournament/${M.tdeck.get(n)||slugify(n)}/`}
  if(k.startsWith('card-'))return `/cards/${M.card.get(+k.slice(5))||k.slice(5)}/`;
  if(k.startsWith('opponents-'))return `/opponents/${k.slice(10)}/`;
  if(k.startsWith('rules-'))return `/rules/${k.slice(6)}/`;
  return `/${k}/`;
}
function pathToKey(p){
  const M=urlMaps();if(BASE){if(p===BASE)p='/';else if(p.startsWith(BASE+'/'))p=p.slice(BASE.length);else return null}
  const seg=decodeURI(p).replace(/index\.html$/,'').split('/').filter(x=>x&&x!=='.');
  if(!seg.length)return 'home';
  const [a,b]=seg;
  if(seg.length===1)return a==='library'?'course':isRouteKey(a)?a:null;
  if(a==='lessons')return 'lesson-'+(M.lessonBack.get(b)||b.replace(/^(\d+)-(\d+)-.*$/,'$1.$2').replace(/^(\d+)-.*$/,'$1'));
  if(a==='decks'&&b==='starter'){const n=M.sdeckBack.get(seg[2]);return n?'sdeck-'+encodeURIComponent(n):'decks'}
  if(a==='decks'&&b==='tournament'){const n=M.tdeckBack.get(seg[2]);return n?'tdeck-'+encodeURIComponent(n):'decks'}
  if(a==='decks'){const n=M.deckBack.get(b);return n?'deck-'+encodeURIComponent(n):'decks'}
  if(a==='cards'){const id=M.cardBack.get(b)||(/^\d+$/.test(b)&&BYID.has(+b)?+b:null);return id?'card-'+id:'cards'}
  if(a==='opponents')return 'opponents-'+b;
  if(a==='rules')return 'rules-'+b;
  return null;
}
// build/prerender.mjs sets __KEY to render a page without touching the address (Chrome throttles history updates).
function curKey(){return window.__KEY||pathToKey(location.pathname)||'home'}
function go(k,replace){const p=keyToPath(k);if(location.pathname!==p||location.hash)history[replace?'replaceState':'pushState'](null,'',p);route()}
/* Links in the pages still say href="#key"; linkify turns them into real addresses (what search engines follow). */
const OWN_LINK=/^https?:\/\/(?:[a-z0-9-]+\.)*learnretro\.com(?:[\/?#]|$)|^https?:\/\/(?:www\.)?(?:youtube\.com\/@learnretro|instagram\.com\/learnretroygo|tiktok\.com\/@learnretro|facebook\.com\/learnretro|x\.com\/learnretro|discord\.gg\/tftPbNRSFX)/i;
// No links off the site (Zack, 2026-12-01: "why should we link to outside websites anyway... it drives traffic away from our site"):
// after every render, a link to another site becomes plain text, so sources stay credited by name. Our own sites and
// social profiles keep their links.
function linkify(root){root.querySelectorAll('a[href^="#"]').forEach(a=>{const k=a.getAttribute('href').slice(1);if(isRouteKey(k)){a.dataset.k=k;a.setAttribute('href',keyToPath(k))}});
  root.querySelectorAll('a[href^="http"]').forEach(a=>{if(OWN_LINK.test(a.getAttribute('href'))||a.hasAttribute('data-out'))return;const s=document.createElement('span');s.className=a.className;s.innerHTML=a.innerHTML.replace(/\s*↗\s*$/,'');a.replaceWith(s)})}
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download')||a.closest('[data-rid],[data-card]'))return;
  const h=a.getAttribute('href');let k=null;
  if(h.startsWith('#')){k=h.slice(1);if(!isRouteKey(k))return}
  else{const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;k=pathToKey(u.pathname);if(!k)return}
  e.preventDefault();go(k);
});
window.addEventListener('popstate',route);
// An old link (#lesson-3) or a 404 fallback lands here: move it to its real address first.
(function(){const k=location.hash.slice(1);if(k&&isRouteKey(decodeURIComponent(k)))history.replaceState(null,'',keyToPath(decodeURIComponent(k)))})();
// The Library page was taken down 2026-12-01 with the course videos; its old address opens the course.
if(/\/library\/?$/.test(location.pathname))history.replaceState(null,'',keyToPath('course'));
/* Each page gets its own title, description and canonical address, which the pre-render bakes into the HTML. */
function setMeta(title,desc,key){
  document.title=title;
  const m=document.querySelector('meta[name="description"]');if(m)m.setAttribute('content',desc);
  const c=document.querySelector('link[rel="canonical"]');if(c)c.setAttribute('href',SITE+keyToPath(key));
}
const PAGEMETA={home:['Learn Edison Format: Yu-Gi-Oh! as It Was in April 2010','A free course for Edison format Yu-Gi-Oh!: lessons from your first summon to tournament decks, every card with its 2010 text and rulings, deck lists and the March 2010 banlist.'],
  course:['The Edison Format Course: Step 0, 101, 201 and 301','Every lesson in order: the Yu-Gi-Oh! basics, Synchro Summoning, the staples, how to think, the decks and how to win in Edison format.'],
  flashcards:['Edison Format Flashcards','Every quiz question from the Edison course, to drill until it sticks.'],
  glossary:['Edison Format Glossary','Every Yu-Gi-Oh! term used in Edison format, explained in plain words.'],
  rules:['Edison Format Rules: How a Duel Works in 2010','The April 2010 Yu-Gi-Oh! rules in plain words: deck building, the turn, summoning, battle, the Damage Step and chains.'],
  simulator:['Edison Practice Board','Set up any field and try Synchro Summons and plays with real Edison format cards.'],
  cards:['Edison Format Card Search: All Legal Cards','Search every Edison-legal Yu-Gi-Oh! card with its 2010 text, rulings and banlist status.'],
  decks:['Edison Format Deck Lists','55 Edison format deck lists by tier, from the best decks to casual builds.'],
  buy:['Build & Buy: Order Any Edison Deck on TCGplayer','Pick any Edison deck or build your own, choose a budget, tournament or original 2010 build, and send the whole list to your TCGplayer cart in one tap.'],
  builder:['Edison Format Deck Builder','Build an Edison deck, check it against the March 2010 banlist and export it.'],
  opponents:['Know Your Opponent: Edison Format Matchups','Every Edison deck at a glance: how to spot it, what it wants and how to beat it, plus the matchup chart.'],
  staples:['Edison Format Staples','The cards most Edison decks play, counted from 55 deck lists.'],
  banlist:['The Edison Format Banlist (March 2010)','Every Forbidden, Limited and Semi-Limited card on the March 2010 Yu-Gi-Oh! banlist used in Edison format.'],
  rulings:['Edison Format Rulings','Edison rulings card by card: how each card works under the 2010 rules.'],
  errata:['Edison Format Errata: Cards That Work Differently','Cards whose 2010 text works differently from today, and how they work in Edison.'],
  duel:['Duel the Computer in Edison Format','Play a full Edison format duel against a computer opponent.']};
function pageMeta(h){
  const T=' | Learn Retro';
  if(h.startsWith('lesson-')){const l=ALL.find(x=>String(x.n)===h.slice(7));if(l)return setMeta(`${lessonLabel(l)}: ${l.title}${T}`,l.sub||PAGEMETA.course[1],h)}
  if(h.startsWith('card-')){const r=BYID.get(+h.slice(5));if(r){const ban=r.b?{F:'Forbidden',L:'Limited',S:'Semi-Limited'}[r.b]:'Unlimited';const tx=(r.ps||r.tx||'').replace(/[①②③④⑤ⓈⒸ©●]/g,'').replace(/\s+/g,' ').trim();
    const cp=COST()&&(COST().p[r.id]||[])[0];return setMeta(`${r.n}: Edison Format Text, Rulings${cp!=null?' and Price':''}${T}`.replace(', Rulings |',' and Rulings |'),`${r.n} in Edison format (April 2010): ${ban}.${cp!=null?` From ${money(cp)} on TCGplayer.`:''} ${tx}`.slice(0,155),h)}}
  if(h.startsWith('sdeck-')){const n=decodeURIComponent(h.slice(6));return setMeta(`${n} Starter Deck: Edison Format${T}`,`A simple 40-card ${n} deck for Edison format Yu-Gi-Oh! (April 2010), with how it plays: Main and Extra Deck.`,h)}
  if(h.startsWith('tdeck-')){const n=decodeURIComponent(h.slice(6));return setMeta(`${n} Deck List: Edison Format Tournament Deck${T}`,`The ${n} deck for Edison format Yu-Gi-Oh! (April 2010): its best tournament lists from TopDeck.gg, with Main, Extra and Side Deck.`,h)}
  if(h.startsWith('deck-')){const n=decodeURIComponent(h.slice(5));const dd=DECKS.find(x=>x.name===n),dc=dd&&deckCost(dd.main,dd.extra||[]);return setMeta(`${n} Deck List${dc&&dc[0]!=null?' and Price':''}: Edison Format${T}`,`The ${n} deck list for Edison format Yu-Gi-Oh! (April 2010): Main, Extra and Side Deck.${dc&&dc[0]!=null?` Build it from ${money(dc[0])} with shipping.`:''}`,h)}
  if(h.startsWith('opponents-')){const d=(OPP.decks||[]).find(x=>x.id===h.slice(10));if(d)return setMeta(`How to Beat ${d.name} in Edison Format${T}`,`${d.name} at a glance: how to spot it, what it wants, its strengths and weaknesses, and how to beat it.`,h)}
  if(h.startsWith('rules-')){const R=window.EDISON_RULES;const x=R&&R.sections.find(y=>y.id===h.slice(6));if(x)return setMeta(`${x.title}: Edison Format Rules${T}`,PAGEMETA.rules[1],h)}
  const m=PAGEMETA[h]||PAGEMETA.home;setMeta(h==='home'?m[0]+T:m[0]+T,m[1],PAGEMETA[h]?h:'home');
}
// moving between deck pages (or back to Decks home) keeps the page where it is (Zack, 2026-12-03: "whatever you click, you just stay there")
const DKKEY=k=>/^(decks$|deck-|tdeck-|sdeck-)/.test(k||'');let LASTKEY='';
function route(){
  closeModal();app.classList.remove('dkwide');
  const h=curKey(),stay=DKKEY(h)&&DKKEY(LASTKEY),keepY=scrollY,fromHome=LASTKEY==='decks';LASTKEY=h;
  const oldSide=stay?app.querySelector('.wk-side'):null,oldTop=oldSide?oldSide.querySelector('.wk-nav').scrollTop:0;
  document.querySelectorAll('#nav > a').forEach(a=>a.classList.toggle('on',h===a.dataset.v));
  document.querySelectorAll('.ndrop-btn').forEach(b=>b.classList.toggle('on',b.dataset.group.split(' ').some(t=>h.startsWith(t))));
  document.querySelectorAll('.ndrop-menu a,.mnav a').forEach(a=>a.classList.toggle('on',(a.dataset.k||(a.getAttribute('href').startsWith('#')?a.getAttribute('href').slice(1):pathToKey(new URL(a.href).pathname)))===h));closeMenus();
  if(h.startsWith('lesson-')){renderLesson(h.slice(7))}
  else if(h==='flashcards')renderFlash();
  else if(h==='glossary')renderGloss();
  else if(h==='rules'||h.startsWith('rules-')){renderRules(h.slice(6));fitTables(app);linkify(document);pageMeta(h);return}
  else if(h==='simulator')renderSim();
  else if(h==='cards')renderSearch();
  else if(h==='decks')renderDecks();
  else if(h.startsWith('sdeck-'))renderSDeck(decodeURIComponent(h.slice(6)));
  else if(h.startsWith('tdeck-'))renderTDeck(decodeURIComponent(h.slice(6)));
  else if(h.startsWith('deck-'))renderDeck(decodeURIComponent(h.slice(5)));
  else if(h.startsWith('card-'))renderCardPage(h.slice(5));
  else if(h==='builder')renderBuilder();
  else if(h==='buy')renderBuy();
  else if(h==='opponents'||h.startsWith('opponents-'))renderOpponents(h.slice(10));
  else if(h==='staples')renderStaples();
  else if(h==='banlist')renderBanlist();
  else if(h==='rulings')renderRulings();
  else if(h==='errata')renderErrata();
  else if(h==='course')renderCourse();
  else if(h==='duel'){if(DUEL_READY())renderDuel();else renderDuelSoon()}
  else renderHome();
  fitTables(app);
  // the deck list never redraws between deck pages: the same list stays, only the highlight moves (Zack, 2026-12-03:
  // "the left pane is not supposed to move at all")
  const newSide=app.querySelector('.wk-side');
  if(oldSide&&newSide){newSide.replaceWith(oldSide);oldSide.querySelector('.wk-nav').scrollTop=oldTop;
    oldSide.querySelectorAll('a.on').forEach(a=>{a.classList.remove('on');a.removeAttribute('aria-current')});
    const a=oldSide.querySelector(`a[data-k="${CSS.escape(h)}"]`);if(a){a.classList.add('on');a.setAttribute('aria-current','page')}
    const hm=oldSide.querySelector('.wk-home');if(hm)hm.classList.toggle('on',h==='decks');
    wkWire()}
  linkify(document);pageMeta(h);
  window.scrollTo(0,stay&&!fromHome&&h!=='decks'?keepY:0);
}
/* Tables read in one line per row: a column whose cells are all short (a label, a size, a level) never wraps,
 so only the longer explaining column (usually "Description") breaks onto a second line. */
function fitTables(root){
  root.querySelectorAll('table').forEach(t=>{
    const rows=[...t.rows];if(!rows.length)return;const cols=Math.max(...rows.map(r=>r.cells.length));
    for(let c=0;c<cols;c++){const cells=rows.map(r=>r.cells[c]).filter(Boolean);
      const head=(rows[0].cells[c]?.textContent||'').trim();
      const short=cells.every(x=>x.textContent.trim().length<=24)||(head==='Card'&&cells.every(x=>x.textContent.trim().length<=40));cells.forEach(x=>x.classList.toggle('nw',short))}
  })
}

/* ============ HOME ============
 The front door: what Edison is, where to start, and one card per section that mirrors the nav menus. */
function renderHome(){
  const d=done();const d101=L.filter(l=>d.includes(l.n)).length;const started=ALL.some(l=>d.includes(l.n));
  const next=(d101?L.find(l=>!d.includes(l.n)):ALL.find(l=>!d.includes(l.n)))||L[0];
  const art=n=>{const r=BYNAME.get(n);return r?`style="background-image:url('${artURL(r)}')"`:''};
  // Card of the day: one of the course's cards that has Edison rulings, changing daily.
  const pool=Object.values(C).filter(c=>c.rid&&BYID.get(c.rid)?.ru);
  const cod=pool.length?BYID.get(pool[Math.floor(Date.now()/864e5)%pool.length].rid):null;
  const sec=(title,blurb,cover,links)=>`<section class="hsec"><div class="hcover" ${art(cover)}></div><div class="hbody"><h3>${title}</h3><p>${blurb}</p><div class="hlinks">${links.map(([h,t])=>`<a href="#${h}">${t} →</a>`).join('')}</div></div></section>`;
  app.innerHTML=`
  <section class="hhero">
    <div>
      <h1>Learn Edison format, from your first summon to a tournament deck.</h1>
      <p>Edison is Yu-Gi-Oh! frozen at April 2010: the March 2010 banlist, the first Synchro era, and a game where many decks can win. This site teaches it step by step, with real cards, rulings, starter decks and a computer to duel.</p>
      <div class="hero-btns">${started?`<a class="btn primary" href="#lesson-${next.n}">Continue: ${lessonLabel(next)}, ${esc(next.title)} →</a>`:`<a class="btn primary" href="#course">Start learning →</a>`}<a class="btn" href="#simulator">Practice board</a></div>
      <form class="hsearch" id="hsearch" role="search"><input type="search" id="hq" placeholder="Look up any card, like Stardust Dragon" aria-label="Search cards"><button class="btn" type="submit">Search</button></form>
    </div>
    ${cod?`<aside class="hcod"><h4>Card of the day</h4><img src="${artURL(cod)}" alt="" data-rid="${cod.id}"><b><button type="button" class="cref" data-rid="${cod.id}">${esc(cod.n)}</button></b><p>${esc((cod.ru||'').split('\n')[0].replace(/^●\s*/,''))}</p></aside>`:''}
  </section>
  <h2 class="hh">Where to start</h2>
  <div class="hpath">
    <a href="#lesson-0.1"><span class="hnum">1</span><b>New to Yu-Gi-Oh?</b><span>Step 0 teaches the basics in six short parts: summoning, battle, Spells, Traps and Chains.</span></a>
    <a href="#lesson-1"><span class="hnum">2</span><b>Know the basics?</b><span>Edison 101 teaches Edison as your first format: how a match works, reading card text, Synchros, the Extra Deck, tokens, the staples and the banlist.</span></a>
    <a href="#decks"><span class="hnum">3</span><b>Ready to play?</b><span>Pick a deck from All Decks, open it in the builder, then set it up on the practice board to get a feel for it.</span></a>
  </div>
  <h2 class="hh">Everything on the site</h2>
  <div class="hgrid">
    ${sec('Learn','Short lessons in plain language, a quiz after each one, flashcards to drill, and a glossary.','Stardust Dragon',[['course','Course'],['flashcards','Flashcards'],['glossary','Glossary']])}
    ${sec('Cards and rules','Every Edison-legal card with its 2010 text, Edison rulings, the March 2010 banlist and the cards that work differently today.','Brionac, Dragon of the Ice Barrier',[['cards','Card search'],['staples','Staples'],['banlist','Banlist'],['rulings','Rulings'],['errata','Errata']])}
    ${sec('Decks','Deck lists for 55 strategies from top tier to casual, and a builder that checks your deck is legal.','Blackwing - Gale the Whirlwind',[['decks','All Decks'],['builder','Deck builder']])}
    ${sec('Play','Set up any field on the practice board and try Synchro Summons. Dueling the computer is coming soon.','Black Rose Dragon',[['simulator','Practice board']])}
  </div>
  ${DB.length?`<p class="sitestats"><span><b>${DB.length.toLocaleString()}</b> cards</span><span><b>${DECKS.length}</b> decks</span><span><b>${DB.filter(r=>r.ru).length.toLocaleString()}</b> Edison rulings</span><span>Banlist: <b>March 2010</b></span><span>Progress: <b>${d101} of ${L.length}</b> Edison 101 lessons</span></p>`:''}
  ${srcNote()}`;
  document.getElementById('hsearch').onsubmit=e=>{e.preventDefault();Object.assign(SS,blankFilter(),{q:document.getElementById('hq').value.trim()});store.set('search',SS);PAGE=1;go('cards')};
}

/* ============ COURSE ============ */
/* The course videos (Zack, 2026-11-25: "bolted into the actual course page"): the Library's videos that cover a course
   step, as a row under the course hero and a "Watch" link in that step's heading. */
function courseVideos(){const LIB=window.EDISON_LIBRARY;return LIB?(LIB.sections||[]).flatMap(s=>s.videos||[]).filter(v=>v.step):[]}
function courseWatch(step){const v=courseVideos().find(x=>x.step===step);return v?` <a class="cwatch" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">▶ Watch the ${esc(step)} video (${esc(v.len)})</a>`:''}
function renderCourse(){
  const d=done();const d101=L.filter(l=>d.includes(l.n)).length;const pct=Math.round(d101/L.length*100);
  const started=ALL.some(l=>d.includes(l.n));
  // Once any Edison 101 lesson is done, the player has skipped or finished the basics: point them at 101.
  const next=(d101?L.find(l=>!d.includes(l.n)):ALL.find(l=>!d.includes(l.n)))||L[0];
  const heroBtns=started
    ?`<a class="btn primary" href="#lesson-${next.n}">Continue: ${lessonLabel(next)}, ${next.title} →</a>${typeof next.n==='string'?`<a class="btn" href="#lesson-1">Skip to Edison 101</a>`:''}`
    :`<a class="btn primary" href="#lesson-0.1">New to Yu-Gi-Oh? Start with the basics →</a><a class="btn" href="#lesson-1">I know how to play: start Edison 101</a>`;
  const lcard=l=>`<a class="lcard ${d.includes(l.n)?'done':''}" href="#lesson-${l.n}"><span class="lnum ${typeof l.n==='string'?'wide':''}">${d.includes(l.n)?'✓':l.n}</span><span><h3>${l.title}</h3><p>${l.sub}</p><span class="pill">${l.min} min · ${l.flash.length} flashcards</span></span></a>`;
  const lock=x=>`<div class="lcard locked"><span class="lnum">${x[0]}</span><span><h3>${x[2]}</h3><p>${x[3]}</p><span class="pill">Coming soon</span></span></div>`;
  app.innerHTML=`
  <section class="hero">
    <h1>Learn Edison format, one step at a time.</h1>
    <p>A course on the 2010 Synchro era of Yu-Gi-Oh!. New to the game, or rusty? Step 0 teaches the basics first. Already know how to play? Go straight to Edison 101. Short lessons, plain language, flashcards, and a practice board.</p>
    ${progressHTML(d101,L.length)}
    <div class="hero-btns">${heroBtns}</div>
  </section>
  ${courseVideos().length?`<section class="level-block cvids"><div class="level-head"><span class="level-tag">▶</span><h2>Watch the course</h2><p>Prefer video? Each step is on the <a href="https://www.youtube.com/@LearnRetro" target="_blank" rel="noopener">Learn Retro YouTube channel</a>. Watch it, then do the lessons and quizzes below. All videos are in the <a href="#library">Library</a>.</p></div>
  <div class="vgrid">${courseVideos().map(v=>`<a class="vcard" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener"><span class="vthumb"><img loading="lazy" src="img/lib/${v.id}.jpg" alt=""><span class="vlen">${v.len}</span></span><b>${esc(v.step)}: ${esc(v.t)}</b><small>${esc(v.about||"")}</small></a>`).join('')}</div></section>`:''}
  <section class="level-block"><div class="level-head"><span class="level-tag zero">Step 0</span><h2>The basics</h2><p>Never played, or forgot how? Start here: the goal, the turn, summoning, battle, Spells and Traps, and Chains. Already know them? <a href="#lesson-1">Skip to Edison 101</a>.${courseWatch('Step 0')}</p></div>
  <div class="lessons">${B.map(lcard).join('')}</div></section>
  <section class="level-block"><div class="level-head"><span class="level-tag">101</span><h2>How do I play?</h2><p>Edison as your first format, explained slowly: how a match works, reading card text, Synchros, the Extra Deck, tokens, the staples, and the banlist.${courseWatch('101')}</p></div>
  <div class="lessons">${L.map(lcard).join('')}</div></section>
  <section class="level-block"><div class="level-head"><span class="level-tag">201</span><h2>What do these cards do?</h2><p>The cards you will see in almost every game, a few at a time.</p></div>
  <div class="lessons">${[...L2.map(lcard),...LOCKED.filter(x=>x[1]==='201'&&!L2.some(l=>l.n===x[0])).map(lock)].join('')}</div></section>
  <section class="level-block"><div class="level-head"><span class="level-tag">301</span><h2>How do I win?</h2><p>Real decks, how they play, and how to beat them.</p></div>
  <div class="lessons">${[...L3.map(lcard),...LOCKED.filter(x=>x[1]==='301'&&!L3.some(l=>l.n===x[0])).map(lock)].join('')}</div></section>
  ${DB.length?`<p class="sitestats"><span><b>${DB.length.toLocaleString()}</b> cards</span><span><b>${DECKS.length}</b> decks</span><span><b>${DB.filter(r=>r.ru).length.toLocaleString()}</b> Edison rulings</span><span>Banlist: <b>March 2010</b></span></p>`:''}`;
}

/* ============ LESSON ============ */
/* ============ KNOW YOUR OPPONENT ============
 data/opponents.js: one at-a-glance block per deck family from Edison 301, and a matchup chart (Zack, 2026-11-22:
 "seeing what deck their opponent is playing, and instantly knowing what to do"). The blocks sit in each deck lesson
 and on #opponents with the chart. A chart cell is read from the cards, not from tournament results. */
const OPP=window.EDISON_OPPONENTS||{decks:[],pairs:[]};
const OPPBY=Object.fromEntries(OPP.decks.map(d=>[d.id,d]));
const oppText=t=>esc(t).replace(/\[\[(.+?)\]\]/g,(m,n)=>cn(n.replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,'&')));
/* the edge of deck a against deck b: 1 favored, 0 even, -1 unfavored, with the reason */
function oppEdge(a,b){const p=OPP.pairs.find(x=>(x[0]===a&&x[1]===b)||(x[0]===b&&x[1]===a));if(!p)return null;
  const e=p[2]==='even'?0:(p[2]==='a')===(p[0]===a)?1:-1;return{e,why:p[3]}}
function glanceHTML(d){
  const li=a=>`<ul>${a.map(x=>`<li>${oppText(x)}</li>`).join('')}</ul>`;
  const others=OPP.decks.filter(o=>o.id!==d.id).map(o=>({o,...oppEdge(d.id,o.id)}));
  const names=e=>others.filter(x=>x.e===e).map(x=>`<a href="#opponents-${x.o.id}">${esc(x.o.name)}</a>`).join(', ')||'none';
  return `<section class="glance" data-deck="${d.id}"><h2>At a glance: ${esc(d.name)}</h2>
    <p class="gsub"><b>${esc(d.style)}</b> · Lists: ${d.lists.map(n=>`<a href="#deck-${encodeURIComponent(n)}">${esc(n)}</a>`).join(', ')} · <a href="#lesson-${d.lesson}">Lesson ${d.lesson}</a></p>
    <div class="ggrid">
      <div><h4>How to spot it</h4><p>${oppText(d.spot)}</p></div>
      <div><h4>What it wants</h4><p>${oppText(d.wants)}</p></div>
      <div class="g-strong"><h4>Strengths</h4>${li(d.strong)}</div>
      <div class="g-weak"><h4>Weaknesses</h4>${li(d.weak)}</div>
      <div><h4>What to expect</h4>${li(d.expect)}</div>
      <div class="g-beat"><h4>How to beat it</h4>${li(d.beat)}</div>
      <div class="g-avoid"><h4>Don't</h4>${li(d.avoid)}</div>
    </div>
    <div class="gmatch"><div><b>Good against:</b> ${names(1)}</div><div><b>Even with:</b> ${names(0)}</div><div><b>Tough against:</b> ${names(-1)}</div>
      <div class="note">Why each one: <a href="#opponents-${d.id}">the matchup chart</a>.</div></div>
  </section>`;
}
/* deck lessons: each deck's block goes under the section named after it, or at the top of the lesson */
function addGlances(main,n){
  const ds=OPP.decks.filter(d=>d.lesson===n);
  // one deck: its block opens the lesson; several (lesson 26): each goes under its own section
  ds.slice().reverse().forEach(d=>{
    const box=document.createElement('div');box.innerHTML=glanceHTML(d);const g=box.firstElementChild;
    const key=d.name.replace(/s$/,'').toLowerCase();
    const h=ds.length>1&&[...main.querySelectorAll('h2')].find(x=>x.textContent.toLowerCase().startsWith(key));
    if(h)h.after(g);else main.prepend(g);
  });
}
/* #opponents: a gallery of deck tiles (each deck's signature card art); picking one expands its at-a-glance block and
 its matchups in three plain columns (favored, even, unfavored), each with the reason. The full chart sits below,
 folded, for comparing every deck at once. Zack, 2026-11-22: "more visually sensible with card/deck arts... the
 matchup chart... can be easier to read". */
const OPPSHORT={bw:'Blackwings',vayu:'Vayu',qd:'Quickdraw',ls:'Lightsworn',hero:'HEROs',frog:'Frogs',gb:'Gladiators',gadget:'Gadget',zombie:'Zombies',dragon:'Dragons'};
const MATCHWORD={1:'Favored','0':'Even','-1':'Unfavored'};
/* the artwork window of a full card image, as a CSS background (cards here are whole-card images) */
const oppArt=d=>{const r=BYNAME.get(d.art);return r?`style="background-image:url('${artURL(r)}')"`:''};
function oppRecord(id){const r={1:0,0:0,'-1':0};OPP.decks.forEach(o=>{if(o.id!==id)r[oppEdge(id,o.id).e]++});return r}
function renderOpponents(sel){
  if(!OPP.decks.length){app.innerHTML=noData();return}
  const d=OPPBY[sel];
  const tile=o=>{const r=oppRecord(o.id);return `<a class="otile ${d&&o.id===d.id?'on':''}" href="#opponents-${o.id}" aria-current="${d&&o.id===d.id?'true':'false'}">
    <span class="oart" ${oppArt(o)}></span>
    <span class="oname">${esc(o.name)}</span><span class="ostyle">${esc(o.style)}</span>
    <span class="orec" aria-label="${r[1]} favored, ${r[0]} even, ${r[-1]} unfavored"><i class="fav">${r[1]} fav</i><i class="even">${r[0]} even</i><i class="unf">${r[-1]} unfav</i></span></a>`};
  let panel='';
  if(d){
    const rows=e=>OPP.decks.filter(o=>o.id!==d.id).map(o=>({o,...oppEdge(d.id,o.id)})).filter(x=>x.e===e);
    const col=(e,cls,title,blurb)=>{const xs=rows(e);return `<section class="mcol ${cls}"><h3><span class="mdot"></span>${title} <small>${xs.length}</small></h3><p class="mblurb">${blurb}</p>
      ${xs.length?xs.map(x=>`<a class="mrow" href="#opponents-${x.o.id}"><span class="mthumb" ${oppArt(x.o)}></span><span><b>${esc(x.o.name)}</b><span class="mwhy2">${esc(x.why)}</span></span></a>`).join(''):'<p class="note">None.</p>'}</section>`};
    panel=`<div class="opanel" id="opanel">
      <div class="ohead"><span class="ohart" ${oppArt(d)}></span><div><p class="crumbs" style="margin:0">Know your opponent</p><h2>${esc(d.name)}</h2><p class="note" style="margin:0">${esc(d.style)} · taught in <a href="#lesson-${d.lesson}">Lesson ${d.lesson}</a></p></div><a class="btn oclose" href="#opponents" aria-label="Close">✕</a></div>
      ${glanceHTML(d).replace(/<div class="gmatch">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>$/,'</section>').replace(/<h2>At a glance: [^<]*<\/h2>/,'')}
      <h2 class="mtitle">How ${esc(d.name)} match up</h2>
      <div class="mcols">
        ${col(1,'fav','Favored against','This deck usually has the edge.')}
        ${col(0,'even','Even with','Either side can win: it comes down to the draw and the play.')}
        ${col(-1,'unf','Unfavored against',`The other deck usually has the edge. Side for it.`)}
      </div></div>`;
  }
  const chart=`<div class="mchart-wrap"><table class="mchart2" aria-label="All matchups: each row's deck against each column's deck">
    <thead><tr><th class="corner">Row deck vs. column deck</th>${OPP.decks.map(o=>`<th scope="col"><span class="mthumb sm" ${oppArt(o)}></span>${esc(OPPSHORT[o.id])}</th>`).join('')}</tr></thead>
    <tbody>${OPP.decks.map(r=>`<tr class="${d&&r.id===d.id?'on':''}"><th scope="row"><a href="#opponents-${r.id}"><span class="mthumb sm" ${oppArt(r)}></span>${esc(r.name)}</a></th>${OPP.decks.map(c=>{if(r.id===c.id)return '<td class="self"><span>·</span></td>';
      const x=oppEdge(r.id,c.id),k=x.e===1?'fav':x.e===-1?'unf':'even';
      return `<td class="${k}"><button type="button" class="mcell" data-r="${r.id}" data-c="${c.id}" aria-label="${esc(r.name)} against ${esc(c.name)}: ${MATCHWORD[x.e]}. Show why">${MATCHWORD[x.e]}</button></td>`}).join('')}</tr>`).join('')}</tbody></table></div>`;
  app.innerHTML=`<div class="pagehead"><div><h1>Know your opponent</h1><p class="note" style="margin:4px 0 0;max-width:780px">Sit down, see what your opponent is playing, and know what to do. Pick their deck: how to spot it, what it's good at, what it's weak to, how to beat it, and how it matches up against every other deck.</p></div></div>
    <div class="ogrid" role="list">${OPP.decks.map(o=>`<div role="listitem">${tile(o)}</div>`).join('')}</div>
    <p class="note okey">Each deck shows how many matchups it's favored in, even in and unfavored in. Pick one to see them.</p>
    ${panel}
    <details class="mall" ${d?'':'open'}><summary>All matchups at once</summary>
      <p class="note" style="max-width:780px">Read across a row. Green means the row's deck is favored against the column's deck, red means it's unfavored, grey is even. Click any square to see why.</p>
      ${chart}
      <div class="mlist"><label class="mlpick">Show matchups for <select id="mlsel">${OPP.decks.map(o=>`<option value="${o.id}" ${(d?o.id===d.id:o===OPP.decks[0])?'selected':''}>${esc(o.name)}</option>`).join('')}</select></label><div id="mlrows"></div></div></details>
    <p class="note" style="margin-top:16px;max-width:780px">Matchups are read from the cards and the deck lists on this site (which deck's common cards hit the other deck's engine), not from tournament results. A good player on the weaker side still wins plenty of games. Styles and what beats each one: <a href="#lesson-18">Lesson 18</a>. What to side in: <a href="#lesson-29">Lesson 29</a>.</p>`;
  oppPopover();oppList();
  if(d)setTimeout(()=>{const p=document.getElementById('opanel');if(p)window.scrollTo({top:p.getBoundingClientRect().top+window.scrollY-72,behavior:'auto'})},30);
}

/* On phones the full chart is a list (Zack, 2026-11-23: the chart "looks broken and doesn't work on mobile"): pick a
 deck, and every matchup shows with its verdict and the reason, no tapping needed. CSS swaps it in under 701 px. */
function oppList(){
  const sel=document.getElementById('mlsel'),box=document.getElementById('mlrows');if(!sel||!box)return;
  const draw=()=>{const id=sel.value,me=OPPBY[id];
    const xs=OPP.decks.filter(o=>o.id!==id).map(o=>({o,...oppEdge(id,o.id)})).sort((a,b)=>b.e-a.e);
    box.innerHTML=xs.map(x=>{const k=x.e===1?'fav':x.e===-1?'unf':'even';
      return `<a class="mlrow ${k}" href="#opponents-${x.o.id}"><span class="mthumb" ${oppArt(x.o)}></span><span class="mlbody"><span class="mlhead"><b>vs ${esc(x.o.name)}</b><i>${MATCHWORD[x.e]}</i></span><span class="mwhy2">${esc(x.why)}</span></span></a>`}).join('')};
  sel.onchange=draw;draw();
}

/* The explainer card on the full chart: click or tap a square to see both decks, the verdict and the reason (click
 only, no hover: Zack, 2026-11-22). It stays until another click elsewhere, Escape, or a scroll. */
function oppPopover(){
  let pop=document.getElementById('mpop');
  if(!pop){pop=document.createElement('div');pop.id='mpop';pop.setAttribute('role','dialog');pop.hidden=true;document.body.appendChild(pop);
    document.addEventListener('click',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('.mcell'))hide()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
    window.addEventListener('scroll',()=>{if(!pop.hidden)hide()},{passive:true});
    window.addEventListener('popstate',()=>hide());}
  let pinned=null;
  function hide(){pop.hidden=true;pinned=null;document.querySelectorAll('.mcell.on').forEach(b=>b.classList.remove('on'))}
  function show(b,pin){
    const r=OPPBY[b.dataset.r],c=OPPBY[b.dataset.c],x=oppEdge(r.id,c.id),k=x.e===1?'fav':x.e===-1?'unf':'even';
    document.querySelectorAll('.mcell.on').forEach(z=>z.classList.remove('on'));b.classList.add('on');
    pop.className=k;pop.innerHTML=`<div class="mp-decks"><span class="mthumb" ${oppArt(r)}></span><b>${esc(r.name)}</b><span class="mp-vs">vs</span><span class="mthumb" ${oppArt(c)}></span><b>${esc(c.name)}</b></div>
      <p class="mp-verdict"><span class="mdot"></span>${x.e===0?'Even matchup':(x.e===1?'Favored for ':'Unfavored for ')+esc(r.name)}</p>
      <p class="mp-why">${esc(x.why)}</p>
      <p class="mp-links"><a href="#opponents-${r.id}">Open ${esc(r.name)}</a> · <a href="#opponents-${c.id}">Open ${esc(c.name)}</a></p>`;
    pop.hidden=false;pinned=pin?b:null;
    const R=b.getBoundingClientRect(),W=Math.min(340,innerWidth-24),H=pop.offsetHeight;pop.style.width=W+'px';
    let left=Math.max(12,Math.min(innerWidth-W-12,R.left+R.width/2-W/2)),top=R.bottom+8;
    if(top+H>innerHeight-12)top=Math.max(12,R.top-H-8);
    pop.style.left=left+'px';pop.style.top=top+'px';
  }
  app.querySelectorAll('.mcell').forEach(b=>{
    b.addEventListener('click',e=>{e.stopPropagation();if(pinned===b)hide();else show(b,true)});
  });
}

function renderLesson(key){
  const idx=ALL.findIndex(x=>String(x.n)===key);if(idx<0){renderCourse();return}
  const l=ALL[idx];const n=l.n;const basics=typeof n==='string';
  const isDone=done().includes(n);const prev=ALL[idx-1],next=ALL[idx+1];
  const sep=TW().sep;const lvl=levelOf(l);const grp=lvl==='201'?L2:lvl==='301'?L3:L;
  const crumb=basics?`Step 0: The Basics${sep}Part ${B.indexOf(l)+1} of ${B.length}`:`Edison ${lvl}${sep}${TW().lesson} ${n} (${grp.indexOf(l)+1} of ${grp.length})`;
  // Wide layout: the reading column on the left (kept to a comfortable line length), and a sticky sidebar
  // with the lesson's cards, its goals and an "On this page" list. On narrow screens the sidebar sits on top.
  app.innerHTML=`<article class="lesson wide">
    <header class="lhead"><div class="crumbs"><a href="#course">Course</a>${TW().sep}${crumb}</div>
      <h1>${l.title}</h1><p class="sub">${l.sub} <span class="pill">${l.min} min · ${l.flash.length} flashcards</span></p></header>
    <div class="lgrid">
      <div class="lmain">${l.html}</div>
      <aside class="lside" aria-label="Lesson overview">
        ${l.cards.length?`<section class="sbox"><h4>Cards in this lesson</h4><div class="stiles">${l.cards.map(i=>C[i]?tile(C[i]):nameTile(i)).join('')}</div><p class="note" style="margin:6px 0 0">Tap a card for its text and rulings.</p></section>`:''}
        <div id="lgoals"></div>
        <section class="sbox stoc" id="ltoc"><h4>On this page</h4></section>
      </aside>
    </div>
    <section class="lesson-fc"><h2>Check yourself</h2><p class="note">Tap a question to see the answer. <a href="#flashcards" id="fclink">Practice these in Flashcards</a></p><div class="qa-grid" id="lfc"></div></section>
    <div class="lesson-foot">
      ${prev?`<a class="btn" href="#lesson-${prev.n}">← ${lessonLabel(prev)}</a>`:'<span></span>'}
      <button class="btn ${isDone?'':'primary'}" id="mark">${isDone?'✓ Done (tap to undo)':'Mark lesson done'}</button>
      ${next?`<a class="btn" href="#lesson-${next.n}">${lessonLabel(next)} →</a>`:`<a class="btn" href="#course">Back to course</a>`}
    </div></article>`;
  const main=app.querySelector('.lmain');
  // Goals move to the sidebar.
  const goals=main.querySelector('.goals');if(goals){goals.classList.add('sbox');document.getElementById('lgoals').replaceWith(goals)}
  addGlances(main,n);
  // Callouts that follow each other sit side by side instead of stacking.
  let run=[];const flush=()=>{if(run.length>1){const g=document.createElement('div');g.className='callgrid';run[0].before(g);run.forEach(c=>g.appendChild(c))}run=[]};
  [...main.children].forEach(el=>{if(el.classList.contains('call'))run.push(el);else flush()});flush();
  // "On this page": one entry per section heading.
  const toc=document.getElementById('ltoc');const hs=[...main.querySelectorAll('h2')];
  if(hs.length<2)toc.remove();else hs.forEach((h,k)=>{h.id='sec-'+k;const b=document.createElement('button');b.type='button';b.textContent=h.textContent;b.onclick=()=>h.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});toc.appendChild(b)});
  document.getElementById('mark').onclick=()=>{setDone(n,!isDone);if(!isDone&&next)go('lesson-'+next.n);else renderLesson(String(n))};
  document.getElementById('fclink').onclick=()=>store.set('fcset',String(n));
  // Lesson quiz as a grid of question cards; tap one to show its answer.
  document.getElementById('lfc').innerHTML=l.flash.map(f=>`<button type="button" class="qa" aria-expanded="false"><span class="q">${esc(f[0])}</span><span class="a">${esc(f[1])}</span><small>Tap to see the answer</small></button>`).join('');
  app.querySelectorAll('.qa').forEach(b=>b.onclick=()=>{const on=!b.classList.contains('show');b.classList.toggle('show',on);b.setAttribute('aria-expanded',on)});
  fitTables(app);
}

/* ============ FLASHCARDS ============ */
function allCards(){return ALL.flatMap(l=>l.flash.map((f,i)=>({id:`L${l.n}-${i}`,q:f[0],a:f[1],lesson:l.n,label:lessonLabel(l)})))}
function mountFlash(el,deck,full){
  let i=0,flip=false;const known=new Set(store.get('known',[]));
  function draw(){
    if(!deck.length){el.innerHTML='<p class="note">No cards in this set.</p>';return}
    const f=deck[i];
    el.innerHTML=`<div class="fc-wrap">
      <div class="fc ${flip?'flip':''}" id="fcard" tabindex="0" role="button" aria-label="Flip card">
        <div class="fc-in"><div class="fc-face"><small>${f.label} · Question ${i+1} of ${deck.length}</small><div class="q">${esc(f.q)}</div><small style="margin-top:auto">Tap to see the answer</small></div>
        <div class="fc-face back"><small>Answer</small><div class="a">${esc(f.a)}</div></div></div></div>
      <div class="fc-nav">
        <button class="btn" id="fprev" ${i===0?'disabled':''}>← Back</button>
        <button class="btn" id="fagain">Again</button>
        <button class="btn primary" id="fgot">${known.has(f.id)?'✓ Known':'Got it'}</button>
      </div>
      ${full?`<p class="note">${[...known].filter(k=>deck.some(d=>d.id===k)).length} of ${deck.length} marked as known in this set.</p>`:''}</div>`;
    const fc=el.querySelector('#fcard');
    fc.onclick=()=>{flip=!flip;fc.classList.toggle('flip',flip)};
    fc.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();fc.click()}};
    el.querySelector('#fprev').onclick=()=>{i=Math.max(0,i-1);flip=false;draw()};
    el.querySelector('#fagain').onclick=()=>{known.delete(f.id);store.set('known',[...known]);i=(i+1)%deck.length;flip=false;draw()};
    el.querySelector('#fgot').onclick=()=>{known.add(f.id);store.set('known',[...known]);i=(i+1)%deck.length;flip=false;draw()};
  }
  draw();
}
function renderFlash(){
  const sel=store.get('fcset','all');
  app.innerHTML=`<div class="read"><h1 style="font-size:32px;margin-bottom:6px">Flashcards</h1>
  <p class="note">Every quiz question from the course. Mark the ones you know, and repeat the rest.</p>
  <div class="fc-top" style="margin:14px 0"><label for="fcsel"><b>Set</b></label>
    <select id="fcsel"><option value="all">All lessons</option><option value="basics" ${sel==='basics'?'selected':''}>All of Step 0: The Basics</option>${ALL.map(l=>`<option value="${l.n}" ${String(sel)===String(l.n)?'selected':''}>${lessonLabel(l)}: ${l.title}</option>`).join('')}<option value="unknown" ${sel==='unknown'?'selected':''}>Only cards I don't know yet</option></select>
    <button class="btn small" id="shuf">Shuffle</button><button class="btn small" id="resetk">Reset known</button></div>
  <div id="fcmount"></div></div>`;
  const s=document.getElementById('fcsel');if(sel==='all')s.value='all';
  function load(shuffle){
    const v=s.value;store.set('fcset',v);const known=new Set(store.get('known',[]));
    let deck=allCards();
    if(v==='unknown')deck=deck.filter(d=>!known.has(d.id));else if(v==='basics')deck=deck.filter(d=>typeof d.lesson==='string');else if(v!=='all')deck=deck.filter(d=>String(d.lesson)===v);
    if(shuffle)deck=deck.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
    mountFlash(document.getElementById('fcmount'),deck,true);
  }
  s.onchange=()=>load(false);document.getElementById('shuf').onclick=()=>load(true);
  document.getElementById('resetk').onclick=()=>{store.set('known',[]);load(false)};
  load(false);
}

/* ============ GLOSSARY ============ */
function renderGloss(){
  // Terms only: cards live in Card search, the banlist on its own page.
  let q='';
  app.innerHTML=`<div class="read" style="max-width:980px"><h1 style="font-size:32px;margin-bottom:6px">Glossary</h1>
  <p class="note">Every term used in the course, in plain words.</p>
  <div class="gl-top"><input type="search" id="gq" placeholder="Search terms" aria-label="Search terms"></div>
  <div id="gres" style="margin-top:12px"></div></div>`;
  const out=document.getElementById('gres');
  function draw(){
    const m=x=>x.toLowerCase().includes(q.toLowerCase());
    const t=TERMS.filter(x=>m(x[0])||m(x[1])).sort((a,b)=>a[0].localeCompare(b[0]));
    out.innerHTML=t.length?`<div class="terms">${t.map(x=>`<div class="term"><b>${x[0]}</b><p>${x[1]}</p></div>`).join('')}</div>`:'<p class="note">No term matches that search.</p>';
  }
  document.getElementById('gq').oninput=e=>{q=e.target.value;draw()};
  draw();
}

/* ============ CARD MODAL ============ */
const modal=document.getElementById('modal');
function closeModal(){modal.innerHTML='';if(typeof deckDirty!=='undefined'&&deckDirty&&curKey()==='builder')renderBuilder()}
// A card with no art on the image server shows an empty frame instead of a broken-image icon.
// An image that fails gets one retry (a network hiccup or an old cached error), then shows an empty frame.
document.addEventListener('error',e=>{const t=e.target;if(t.tagName!=='IMG')return;
  if(!t.dataset.retried){t.dataset.retried='1';const src=t.getAttribute('src');setTimeout(()=>{t.src=src+(src.includes('?')?'&':'?')+'r='+Date.now()},600);return}
  t.style.opacity='0'},true);
function openModal(html,onMount){
  // In fullscreen only the board is shown, so pop-ups have to live inside it.
  const host=document.fullscreenElement||document.body;if(modal.parentNode!==host)host.appendChild(modal);
  modal.innerHTML=`<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  document.getElementById('scrim').onclick=e=>{if(e.target.id==='scrim')closeModal()};
  modal.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);
  if(onMount)onMount(modal.querySelector('.sheet'));
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
function bigCard(cd){
  const [fr,ink]=FRAME[cd.kind]||FRAME.effect;
  const isST=cd.kind==='spell'||cd.kind==='trap';
  const at=isST?(cd.kind==='spell'?ATTR.SPELL:ATTR.TRAP):(ATTR[cd.attr]||ATTR.EARTH);
  const attrLabel=isST?(cd.kind==='spell'?'SPELL':'TRAP'):(cd.attr||'');
  const stars=isST?`<span>[${esc(cd.kind==='spell'?'Spell':'Trap')} Card · ${esc(cd.sub)}]</span>`:'<i></i>'.repeat(Math.min(cd.lv||0,12));
  const tl=isST?'':`<b class="tl">[${esc(typeLine(cd))}]</b>`;
  const ad=isST?'':`<div class="ad">ATK/${cd.atk} &nbsp; DEF/${cd.def}</div>`;
  return `<div class="bigcard" style="--fr:${fr};--frink:${ink};--attr:${at}">
    <div class="bn"><h3>${esc(cd.name)}</h3><span class="attr">${attrLabel}</span></div>
    <div class="stars">${stars}</div>
    <div class="bart"><em>${esc(initials(cd.name))}</em></div>
    <div class="tx">${tl}<p>${esc(cd.text)}</p>${ad}</div></div>`;
}
/* Real card view: art, Edison text, rulings, banlist. lessonCard adds the course's plain-English summary. */
// TCGplayer's search for a card, every print with its price (Zack, 2026-12-01). An outside link on purpose: data-out keeps
// linkify() from turning it into text. A few names are spelled differently there (TCGNAME, Edison's Build & buy).
// TCGplayer affiliate link (Impact, approved 2026-12-08). Only the live site (learnretro.com) sends buyers through it;
// the preview and local copies open TCGplayer directly, so our own tests never click the affiliate link (TCGplayer's affiliate terms).
const TCG_AFF='https://partner.tcgplayer.com/c/8365168/1780961/21018';
const tcgOut=u=>/^(www\.)?learnretro\.com$/.test(location.hostname)?TCG_AFF+'?u='+encodeURIComponent(u):u;
const AFF_NOTE='Affiliate link: Learn Retro may earn a commission on TCGplayer orders, at no extra cost to you.';
const tcgSearchURL=n=>tcgOut('https://www.tcgplayer.com/search/yugioh/product?productLineName=yugioh&view=grid&q='+encodeURIComponent((typeof TCGNAME!=='undefined'&&TCGNAME[n])||n.replace(/\s*\([^)]*\)$/,'')));
function cardViewHTML(r,lessonCard,page){
  const ban=r.b?{F:'Forbidden',L:'Limited (1 copy)',S:'Semi-Limited (2 copies)'}[r.b]:'Unlimited (3 copies)';
  const edison=r.ps||r.tx;const differs=r.ps&&r.tx&&r.ps.replace(/\s/g,'')!==r.tx.replace(/\s/g,'');
  const inDeck=builderCount(r.id);
  return `${page?'':'<button class="closex" data-close aria-label="Close">×</button>'}<div class="cv">
    <img class="cimg" src="${artURL(r)}" alt="${esc(r.n)}">
    <div>
      ${page?`<h1 class="cvh">${esc(r.n)}</h1>`:`<h3>${esc(r.n)}</h3>`}
      <div class="meta">${esc(statLine(r))}</div>
      <p style="margin:0">Banlist: <b>${ban}</b>${r.b?` <span class="badge b-${r.b}">${r.b}</span>`:''}</p>
      ${stapleShare(r.id)?`<p style="margin:2px 0 0">Staple: <b>in ${stapleShare(r.id)}% of ${window.EDISON_TOURNAMENT?"tournament ":""}decks</b> <a class="badge b-st" href="#staples" title="See all staples">Staple</a></p>`:''}
      <h4>Edison text</h4>
      <p class="ctext">${esc(edison)}</p>
      ${differs?`<details><summary>Printed text (newer wording, may work differently)</summary><div class="rul">${esc(r.tx)}</div></details>`:''}
      ${lessonCard?`<h4>In plain English</h4><p class="rul">${esc(lessonCard.text)}</p>`:''}
      <h4>Edison rulings</h4>
      ${r.ru?`<p class="rul">${esc(r.ru)}</p>`:'<p class="note" style="margin:0">No Edison-specific rulings for this card.</p>'}
      ${r.rb?`<details><summary>General rulings</summary><div class="rul">${esc(r.rb)}</div></details>`:''}
      ${page&&r.k!=='token'?cardCostBox(r.id):''}
      <div class="links">
        ${r.k==='token'?'':`<button class="btn small primary" id="cv-add">+ Add to my deck${inDeck?` (${inDeck} in it)`:''}</button>`}
        ${r.k==='token'?'':`<a class="btn small" href="${tcgSearchURL(r.n)}" target="_blank" rel="noopener sponsored" data-out title="${AFF_NOTE}">View on TCGplayer ↗</a><small class="affnote" style="font-size:12px;opacity:.7;align-self:center">Affiliate link</small>`}
        ${page||r.k==='token'?'':`<a class="btn small" href="#card-${r.id}" data-close>Card page</a>`}
      </div>
      <p class="note" id="cv-msg" style="margin:6px 0 0"></p>
    </div></div>`;
}
function wireCardView(r){
  if(document.getElementById('cv-add'))document.getElementById('cv-add').onclick=()=>{const m=addToDeck(r.id,isExtraR(r)?'extra':'main');document.getElementById('cv-msg').textContent=m;const n=builderCount(r.id);document.getElementById('cv-add').textContent=`+ Add to my deck${n?` (${n} in it)`:''}`};
}
function showReal(rid,lessonCard){
  const r=BYID.get(+rid);if(!r)return;
  openModal(cardViewHTML(r,lessonCard));linkify(modal);
  modal.querySelector('.sheet').classList.add('wide');
  document.getElementById('scrim').style.alignItems='center';
  wireCardView(r);
}
/* A card's own page (/cards/<name>/): the same view as the pop-up, for search engines and shared links. */
function renderCardPage(id){
  const r=BYID.get(+id);if(!r){renderSearch();return}
  const lc=Object.values(C).find(c=>c.rid===r.id&&c.kind!=='token');
  app.innerHTML=`<div class="cardpage"><p class="crumbs"><a href="#cards">Card search</a> › ${esc(r.n)}</p>${cardViewHTML(r,lc||null,true)}</div>`;
  wireCardView(r);
}
function showCard(id,cd){
  cd=cd||C[id];if(!cd)return;
  if(cd.rid&&BYID.has(cd.rid)){showReal(cd.rid,C[cd.id]&&cd.kind!=='token'?cd:null);return}
  const b=banStatus(cd.name);
  const bl=b?{F:'Forbidden',L:'Limited (1)',S:'Semi-Limited (2)'}[b]:(cd.kind==='token'?'Token':cd.race==='Custom'||cd.text.startsWith('Custom')?'Custom card':'Unlimited (3)');
  openModal(`<button class="closex zoom-x" data-close aria-label="Close">×</button><div class="zoom">${bigCard(cd)}
  <p class="meta">Banlist: <b>${bl}</b>${b?` <span class="badge b-${b}">${b}</span>`:''}</p>
  <p class="note" style="text-align:center;margin:0">Plain-English summary of the 2010 text. Tap outside the card to close.</p>
  ${C[cd.id]&&cd.kind!=='token'?`<a class="btn small" href="${dbLink(cd.name)}" target="_blank" rel="noopener">See the real card in the official database ↗</a>`:''}</div>`);
  document.getElementById('scrim').classList.add('zoomed');
  modal.querySelector('.bigcard').onclick=closeModal;
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-card]');
  if(t&&!t.closest('.board')&&!t.closest('.hand')&&!t.closest('.pick-list')){e.preventDefault();showCard(t.dataset.card);return}
  const r=e.target.closest('[data-rid]');
  if(r){e.preventDefault();showReal(r.dataset.rid)}
});

/* ============ CARD SEARCH ============ */
const ATTRS=['DARK','LIGHT','EARTH','WATER','FIRE','WIND','DIVINE'];
const RACES=[...new Set(DB.filter(isMonR).map(r=>r.r))].sort();
const ABILS=['Tuner','Synchro','Fusion','Ritual','Normal','Effect','Flip','Gemini','Union','Spirit','Toon'];
const SUBS=['Normal','Quick-Play','Continuous','Equip','Field','Ritual','Counter'];
const blankFilter=()=>({q:'',where:'name',kind:'',staple:'',attr:'',race:'',ab:'',sub:'',ban:'',lvMin:'',lvMax:'',atkMin:'',atkMax:'',defMin:'',defMax:'',sort:'name'});
let STAPLE_IDS=null;const stapleIds=()=>STAPLE_IDS||(STAPLE_IDS=new Set(stapleData(window.EDISON_TOURNAMENT?'tour':'all').rows.map(x=>x.r.id)));
// A card's staple share (percent of all decks), or 0 if it isn't a staple. Shown in the card view.
let STAPLE_PCT=null;const stapleShare=id=>{if(!STAPLE_PCT)STAPLE_PCT=new Map(stapleData(window.EDISON_TOURNAMENT?'tour':'all').rows.map(x=>[x.r.id,Math.round(x.share*100)]));return STAPLE_PCT.get(id)||0};
const num=v=>{const x=parseInt(v,10);return isNaN(x)?null:x};
function cardMatch(r,s){
  if(s.q){const q=s.q.toLowerCase();const hay=s.where==='text'?r.n+' '+(r.ps||'')+' '+r.tx:r.n;if(!hay.toLowerCase().includes(q))return false}
  if(s.staple&&!stapleIds().has(r.id))return false;
  const mon=isMonR(r);
  if(s.kind==='monster'&&!mon)return false;
  if(s.kind==='spell'&&r.k!=='spell')return false;
  if(s.kind==='trap'&&r.k!=='trap')return false;
  if(s.kind==='extra'&&!isExtraR(r))return false;
  if(s.kind==='main'&&isExtraR(r))return false;
  if(s.attr&&r.a!==s.attr)return false;
  if(s.race&&r.r!==s.race)return false;
  if(s.ab){if(!mon)return false;const ab=r.ab||'';
    if(s.ab==='Tuner'&&!r.tu)return false;
    if(['Synchro','Fusion','Ritual','Normal'].includes(s.ab)&&r.k!==s.ab.toLowerCase())return false;
    if(s.ab==='Effect'&&(r.k==='normal'||!(ab.includes('Effect')||r.k==='effect')))return false;
    if(['Flip','Gemini','Union','Spirit','Toon'].includes(s.ab)&&!ab.includes(s.ab))return false}
  if(s.sub&&(mon||r.sub!==s.sub))return false;
  if(s.ban==='3'?!!r.b:s.ban&&r.b!==s.ban)return false;
  for(const [f,lo,hi] of [['lv','lvMin','lvMax'],['atk','atkMin','atkMax'],['def','defMin','defMax']]){
    const a=num(s[lo]),b=num(s[hi]);if(a===null&&b===null)continue;
    const v=mon?num(r[f]):null;if(v===null)return false;if(a!==null&&v<a)return false;if(b!==null&&v>b)return false}
  return true;
}
function searchCards(s){
  const list=DB.filter(r=>cardMatch(r,s));
  const key={lv:r=>num(r.lv)??-1,atk:r=>num(r.atk)??-1,def:r=>num(r.def)??-1}[s.sort];
  return key?list.sort((a,b)=>key(b)-key(a)||a.n.localeCompare(b.n)):list.sort((a,b)=>a.n.localeCompare(b.n));
}
function filterForm(s,compact){
  const opt=(arr,val,label)=>`<option value="">${label}</option>`+arr.map(a=>{const [v,t]=Array.isArray(a)?a:[a,a];return `<option value="${esc(v)}" ${v===val?'selected':''}>${esc(t)}</option>`}).join('');
  const sel=(f,arr,label)=>`<select data-f="${f}" aria-label="${label}">${opt(arr,s[f],label)}</select>`;
  const rng=(lbl,lo,hi)=>`<label>${lbl}<span class="pair"><input type="number" data-f="${lo}" value="${esc(s[lo])}" placeholder="min" aria-label="${lbl} minimum"><input type="number" data-f="${hi}" value="${esc(s[hi])}" placeholder="max" aria-label="${lbl} maximum"></span></label>`;
  const more=`<div class="frow">${sel('attr',ATTRS,'Any Attribute')}${sel('race',RACES,'Any Type')}${sel('ab',ABILS,'Any ability')}${sel('sub',SUBS,'Any Spell/Trap kind')}${sel('ban',[['F','Forbidden'],['L','Limited'],['S','Semi-Limited'],['3','Unlimited']],'Any banlist status')}${compact?'':sel('sort',[['lv','Sort by Level'],['atk','Sort by ATK'],['def','Sort by DEF']],'Sort by name')}</div>
    <div class="rng">${rng('Level','lvMin','lvMax')}${rng('ATK','atkMin','atkMax')}${rng('DEF','defMin','defMax')}</div>`;
  return `<div class="filters">
    <div class="frow"><input type="search" data-f="q" value="${esc(s.q)}" placeholder="Search cards" aria-label="Search cards"><select data-f="where" aria-label="Search in">${[['name','Name only'],['text','Name and text']].map(([v,t])=>`<option value="${v}" ${s.where===v?'selected':''}>${t}</option>`).join('')}</select></div>
    <div class="frow">${sel('kind',[['monster','Monsters'],['spell','Spells'],['trap','Traps'],['main','Main Deck cards'],['extra','Extra Deck monsters']],'All cards')}${sel('staple',[['yes','Staples only']],'Staples and others')}<button class="btn small" data-reset type="button">Reset</button></div>
    <details ${compact||window.innerWidth<720?'':'open'}><summary>More filters</summary>${more}</details>
  </div>`;
}
function bindFilters(root,s,cb){
  root.querySelectorAll('[data-f]').forEach(el=>{el.oninput=el.onchange=()=>{s[el.dataset.f]=el.value;cb()}});
  root.querySelector('[data-reset]').onclick=()=>{Object.assign(s,blankFilter());root.querySelectorAll('[data-f]').forEach(el=>{el.value=s[el.dataset.f]});cb()};
}
const noData=()=>`<div class="read"><h1 style="font-size:30px">Card data did not load</h1><p>The card list lives in <code>data/cards.js</code>. Run <code>python3 build/build_data.py</code> to build it, then reload this page.</p></div>`;
const srcNote=()=>`<p class="srcnote">Original data sourced from <a href="https://edisonformat.net" target="_blank" rel="noopener">edisonformat.net</a>, the <a href="https://github.com/MikaMikaDE/mikaRulings" target="_blank" rel="noopener">mikaRulings</a> project, <a href="https://ygoprodeck.com" target="_blank" rel="noopener">YGOPRODeck</a>, <a href="https://yugipedia.com" target="_blank" rel="noopener">Yugipedia</a>, <a href="https://timewizzardrulings.vercel.app" target="_blank" rel="noopener">Time Wizard Rulings</a>, the Official Rulebook (version 7.0) and <a href="https://www.db.yugioh-card.com/" target="_blank" rel="noopener">Konami's official card database</a>. Card text and images are © Konami.</p>`;
let SS=Object.assign(blankFilter(),store.get('search',{}));
let PAGE=1,PER=[25,50,100].includes(store.get('searchper',25))?store.get('searchper',25):25;
function renderSearch(){
  if(!DB.length){app.innerHTML=noData();return}
  app.innerHTML=`<h1 style="font-size:32px;margin-bottom:4px">Card Search</h1>
  <p class="note" style="margin:0">All ${DB.length.toLocaleString()} Edison-legal cards. Tap a card for its Edison text, rulings and art.</p>
  ${filterForm(SS,false)}<div class="pager" id="pgtop"></div><div class="cthumbs" id="res"></div><div class="pager" id="pgbot"></div>${srcNote()}`;
  bindFilters(app,SS,()=>{PAGE=1;store.set('search',SS);drawRes()});
  drawRes();
}
// Results come in pages: 25, 50 or 100 at a time (25 by default), with the same pager above and below.
function drawRes(scroll){
  const list=searchCards(SS);const pages=Math.max(1,Math.ceil(list.length/PER));PAGE=Math.min(Math.max(1,PAGE),pages);
  const from=(PAGE-1)*PER;
  document.getElementById('res').innerHTML=list.slice(from,from+PER).map(r=>thumb(r)).join('')||'<p class="note">No cards match. Try fewer filters.</p>';
  const nums=[];for(let p=1;p<=pages;p++){if(p===1||p===pages||Math.abs(p-PAGE)<=2)nums.push(p);else if(nums[nums.length-1]!=='…')nums.push('…')}
  const pager=`<span class="rcount">${list.length?`${(from+1).toLocaleString()}–${Math.min(from+PER,list.length).toLocaleString()} of ${list.length.toLocaleString()} cards`:'0 cards'}</span>
    <span class="pgnums">${pages>1?`<button class="btn small" data-pg="${PAGE-1}" ${PAGE===1?'disabled':''} aria-label="Previous page">‹ Prev</button>${nums.map(p=>p==='…'?'<span class="pgdots">…</span>':`<button class="btn small ${p===PAGE?'primary':''}" data-pg="${p}" ${p===PAGE?'aria-current="page"':''}>${p}</button>`).join('')}<button class="btn small" data-pg="${PAGE+1}" ${PAGE===pages?'disabled':''} aria-label="Next page">Next ›</button>`:''}</span>
    <label class="pgper">Show <select data-per aria-label="Cards per page">${[25,50,100].map(n=>`<option ${n===PER?'selected':''}>${n}</option>`).join('')}</select></label>`;
  ['pgtop','pgbot'].forEach(id=>{const el=document.getElementById(id);el.innerHTML=pager;
    el.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{PAGE=+b.dataset.pg;drawRes(id==='pgbot')});
    el.querySelector('[data-per]').onchange=e=>{PER=+e.target.value;store.set('searchper',PER);PAGE=1;drawRes()}});
  if(scroll)document.getElementById('pgtop').scrollIntoView({block:'start'});
}

/* ============ STARTER DECKS ============ */
const DECKS=window.EDISON_DECKS||[];
const TOUR=window.EDISON_TOURNAMENT||null;
// Build & buy button on deck pages: off until Build & buy goes live (Zack, 2026-12-03: "we will add that once build and buy goes live")
const DECK_BUY=false;
const TIERS=[['Best','Top tier','The decks that win and show up the most.'],['Competitive','Competitive','Strong enough to win big events, but seen less often.'],['Rogue','Rogue','Playable and dangerous, but the odds are against them.'],['Contender','Contenders','Seen as playable, with few big finishes so far.'],['Casual','Casual and fun','Fan favorites and fun decks.']];
/* Each deck's thumbnail is the card the deck is known for (Zack, 2026-11-29: Cat showed Ryko, not Rescue Cat). A deck
   without an entry, or without that card in its list, falls back to its most-run monster. */
const DECK_FACE={"Blackwing":"Blackwing - Gale the Whirlwind","Vayu Turbo":"Blackwing - Vayu the Emblem of Honor","Hybrid":"Blackwing Armed Wing","Hero Frog":"Elemental HERO Absolute Zero","Junk Frog":"Junk Synchron","Diva Zombie":"Zombie Master","Diva Hero":"Elemental HERO Stratos","Diva Hero Beat":"Deep Sea Diva","Dragon Turbo":"Red-Eyes Darkness Metal Dragon","Lightsworn":"Judgment Dragon","Machina":"Machina Fortress","Amaryllis":"Phoenixian Cluster Amaryllis","Cat":"Rescue Cat","Dragon Aggro":"Red-Eyes Wyvern","Fairy":"Archlord Kristya","Fish OTK":"Superancient Deepsea King Coelacanth","Flamvell":"Flamvell Firedog","Gladiator Beast":"Gladiator Beast Gyzarus","Hero Beat":"Elemental HERO Neos Alius","Norleras":"Sky Scourge Norleras","Quickdraw Plant":"Quickdraw Synchron","Ancient Gear":"Ancient Gear Gadjiltron Dragon","Diva FLIP":"Deep Sea Diva","Gemini":"Gigaplant","Gravekeeper":"Gravekeeper's Spy","Hopeless Dragon":"Dark Horus","Kuraz":"Kuraz the Light Monarch","Machina Gadget":"Green Gadget","Machina Roid":"Armoroid","Quickdraw Volcanic":"Volcanic Shell","TeleDAD":"Dark Armed Dragon","Alien":"Cosmic Fortress Gol'gar","Anti-Meta":"Doomcaliber Knight","Assault Mode":"Stardust Dragon Assault Mode","Batteryman":"Batteryman AA","Black Salvo":"Black Salvo","Bushi":"The Immortal Bushi","Cloudian":"Cloudian - Altus","Codarus":"Codarus","Crystal Beast":"Crystal Beast Sapphire Pegasus","Dark Gaia":"Evil HERO Dark Gaia","Earthbound Immortal":"Earthbound Immortal Aslla piscu","Fortune Lady":"Fortune Lady Light","Insect":"Underground Arachnid","Koa'ki Meiru":"Koa'ki Meiru Maximus","Neo-Spacian":"Neo-Spacian Aqua Dolphin","Monster Mash":"The Dark Creator","Morphtronic":"Morphtronic Boarden","Ojama":"Ojama Yellow","Psychic":"Overdrive Teleporter","Relinquished":"Relinquished","Six Samurai":"Grandmaster of the Six Samurai","Spaceship":"Lord British Space Fighter","Uria":"Uria, Lord of Searing Flames","X-Saber":"XX-Saber Faultroll"};
function coverCard(d){
  const face=DECK_FACE[d.name]&&[...d.main,...d.extra,...d.side].map(i=>BYID.get(i)).find(r=>r&&r.n===DECK_FACE[d.name]);
  if(face)return face;
  const n=new Map;for(const id of d.main){const r=BYID.get(id);if(r&&isMonR(r))n.set(id,(n.get(id)||0)+1)}
  let best=null,bn=0;for(const [id,c] of n)if(c>bn){best=id;bn=c}
  return BYID.get(best||d.extra[0]||d.main[0]);
}
function grouped(ids){
  const m=new Map;for(const i of ids)m.set(i,(m.get(i)||0)+1);
  const ord=r=>r.k==='spell'?2:r.k==='trap'?3:r.k==='fusion'?0:r.k==='synchro'?1:0;
  return [...m].map(([id,n])=>({r:BYID.get(id),n})).filter(x=>x.r).sort((a,b)=>ord(a.r)-ord(b.r)||(isExtraR(a.r)&&isExtraR(b.r)?(a.r.lv-b.r.lv):0)||a.r.n.localeCompare(b.r.n));
}
/* Deck lists in rows of 10, like the game's Deck Builder (Zack, 2026-12-03: "you can actually see all the cards... they need to
   be in rows of 10. This is across all decks, across all sites"). Every copy is its own card (no x2/x3), copies sit next to each
   other, Monsters then Spells then Traps, with the running count at the left of each row. Tap a card to read it. */
// Banlist marks from the game's Deck Builder (Zack, 2026-12-03: "use the same ones that are on the actual games deck builder"):
// Forbidden a red no-entry circle, Limited an orange lock with 1, Semi-Limited a blue lock with 2
const LIMNAME={F:'Forbidden',L:'Limited',S:'Semi-Limited'};
const IC_BAN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>',IC_LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
const limTag=b=>`<span class="lim ${b}" title="${LIMNAME[b]||''}" aria-label="${LIMNAME[b]||''}">${b==='F'?IC_BAN:IC_LOCK+`<b>${b==='L'?1:2}</b>`}</span>`;
function deckRows(ids){const a=grouped(ids).flatMap(x=>Array(x.n).fill(x.r));let h='';
  for(let r=0;r*10<a.length;r++){h+=`<span class="rn">${Math.min((r+1)*10,a.length)}</span>`;
    for(let i=r*10;i<r*10+10;i++){const c=a[i];h+=c?`<button type="button" class="d10c" data-rid="${c.id}" aria-label="${esc(c.n)}"><img loading="lazy" src="${artURL(c)}" alt="">${c.b?limTag(c.b):''}</button>`:'<span></span>'}}
  return `<div class="r10">${h}</div>`}
function deckView(main,extra,side,xl){
  const g=grouped(main),n=f=>g.filter(x=>f(x.r)).reduce((s,x)=>s+x.n,0);
  const sec=(t,ids,sub)=>ids.length?`<section class="d10sec"><div class="d10h"><h2>${t} · ${ids.length}</h2>${sub?`<span>${sub}</span>`:''}</div>${deckRows(ids)}</section>`:'';
  return sec('Main Deck',main,`${n(isMonR)} Monsters · ${n(r=>r.k==='spell')} Spells · ${n(r=>r.k==='trap')} Traps`)+sec(xl||'Extra Deck',extra)+sec('Side Deck',side)}
/* Decks pages, wiki style (Zack, 2026-12-03: "a left navigation wiki style... in order by category", then "Yeah, I like this"):
   every Decks page has a list of all decks down the left, grouped in order, and a deck page shows the whole deck beside it (Main
   Deck in rows of 10, Extra and Side Deck one full row each, sized to the window) with a framed card viewer on the right that
   fills in when you hover or click a card. Phones fold the list into a "Browse all decks" button and open cards full screen. */
const DK_INFO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
function dkFlat(ids){return grouped(ids).flatMap(x=>Array(x.n).fill(x.r))}
function dkCard(r){return `<button type="button" class="d10c" data-dk="${r.id}" aria-label="${esc(r.n)}"><img loading="lazy" src="${artURL(r)}" alt="">${r.b?limTag(r.b):''}</button>`}
function dkViewer(r){if(!r)return '';const t=esc(r.ps||r.tx||'').replace(/\n/g,'<br>');
  return `<div class="dkcv"><img src="${artURL(r)}" alt=""><div><b>${esc(r.n)}</b>${r.b?`<span class="dkcvl">${limTag(r.b)}${LIMNAME[r.b]}</span>`:''}<p>${t}</p></div></div>`}
const DK_EMPTY='<div class="dkempty"><span class="dkslot"></span><p>Hover over or click a card to read it here</p></div>';
// the list on the left: groups [[title,[{name,key,poster}]]], the current page's key highlighted
function wkNav(groups,cur){
  return `<nav class="wk-nav" aria-label="All decks"><a class="wk-home${cur==='decks'?' on':''}" href="#decks">Decks home</a>
    <input type="search" class="wk-find" placeholder="Find a deck" aria-label="Find a deck">
    ${groups.map(([t,ds],gi)=>ds.length?`<details ${ds.some(d=>d.key===cur)?'open':''}><summary>${esc(t)}<small>${ds.length}</small></summary><ul>${ds.map(d=>{const r=BYID.get(d.poster);
      return `<li><a href="#${d.key}" data-k="${d.key}"${d.key===cur?' class="on" aria-current="page"':''}><i${r?` style="background-image:url('${artURL(r)}')"`:''}></i><span>${esc(d.name)}</span></a></li>`}).join('')}</ul></details>`:'').join('')}
    <p class="wk-none" hidden>No decks match.</p></nav>`}
// right: a third column (the card viewer on deck pages), laid out like the game's Deck Builder: two equal side columns and
// the deck in a fixed-width middle (Zack, 2026-12-03: "2 slivers on both sides that are the same size, and then the middle is main deck")
function wkShell(groups,cur,main,right,top){
  app.classList.add('dkwide');
  return `<div class="wk${right!=null?' wk3':''}"><div class="wk-side">${wkNav(groups,cur)}</div>${top?`<div class="wk-top"><button type="button" class="wk-bar" aria-expanded="false">Browse all decks <b aria-hidden="true">▾</b></button>${top}</div>`:''}<div class="wk-main">${top?'':'<button type="button" class="wk-bar" aria-expanded="false">Browse all decks <b aria-hidden="true">▾</b></button>'}${main}</div>${right!=null?`<aside class="wk-right dkview" aria-label="Card viewer">${right}</aside>`:''}</div>`}
let WKSCROLL=0;const WKOPEN=new Set;let WKFIRST=true;
function wkWire(){
  const wk=app.querySelector('.wk');if(!wk)return;
  const f=wk.querySelector('.wk-find'),none=wk.querySelector('.wk-none');
  f.oninput=()=>{const q=f.value.trim().toLowerCase();let n=0;
    wk.querySelectorAll('.wk-nav details').forEach(dt=>{let k=0;dt.querySelectorAll('li').forEach(li=>{const ok=!q||li.textContent.toLowerCase().includes(q);li.hidden=!ok;if(ok)k++});dt.hidden=!k;if(q&&k)dt.open=true;n+=k});
    none.hidden=n>0};
  const bar=wk.querySelector('.wk-bar');bar.onclick=()=>{const o=!wk.classList.contains('wkopen');wk.classList.toggle('wkopen',o);bar.setAttribute('aria-expanded',String(o))};
  wk.querySelectorAll('.wk-nav a').forEach(a=>a.addEventListener('click',()=>wk.classList.remove('wkopen')));
  // the list never jumps: it keeps its scroll position and open groups from page to page, whichever deck you open
  // (Zack, 2026-12-03: "the whole menu on the left side needs to have consistent behavior")
  const nav=wk.querySelector('.wk-nav');if(nav.dataset.wired)return;nav.dataset.wired='1';nav.scrollTop=WKSCROLL;nav.addEventListener('scroll',()=>{WKSCROLL=nav.scrollTop},{passive:true});
  if(WKFIRST){WKFIRST=false;[...nav.querySelectorAll('details')].slice(0,2).forEach(dt=>WKOPEN.add(dt.querySelector('summary').firstChild.textContent.trim()))}
  nav.querySelectorAll('details').forEach(dt=>{const t=dt.querySelector('summary').firstChild.textContent.trim();if(WKOPEN.has(t))dt.open=true;
    dt.addEventListener('toggle',()=>{if(dt.open)WKOPEN.add(t);else WKOPEN.delete(t)})});
}
// o: {groups, cur, title, tag, bar (html after the title), acts, main, extra, side, xl, side2 (html under the viewer), body (html in place of the deck), credit}
function deckPage(o){
  const main=dkFlat(o.main),extra=dkFlat(o.extra||[]),side=dkFlat(o.side||[]);
  const g=grouped(o.main),n=f=>g.filter(x=>f(x.r)).reduce((s,x)=>s+x.n,0);
  const rows=a=>{let h='';for(let i=0;i<a.length;i+=10)h+=`<div class="dkr dk10">${a.slice(i,i+10).map(dkCard).join('')}</div>`;return h};
  const blk=(t,a,sub,one)=>a.length||one?`<div class="dkblk"><div class="dklbl"><b>${t} ${a.length}</b>${sub?'<span>'+sub+'</span>':''}</div>${one?`<div class="dkr dk15${a.length?'':' dkempty1'}" style="--n:${Math.max(15,a.length)}">${a.map(dkCard).join('')}</div>`:rows(a)}</div>`:'';
  const deck=o.body||`<div class="dkfx">${blk('Main Deck',main,`${n(isMonR)} monsters · ${n(r=>r.k==='spell')} spells · ${n(r=>r.k==='trap')} traps`)}${blk(o.xl||'Extra Deck',extra,'',1)}${blk('Side Deck',side,'',1)}</div>`;
  const right=`<div class="dkframe" aria-live="polite">${DK_EMPTY}</div>${deckCostBox(o)}${o.side2||''}${o.credit||''}${(o.src||'<p class="srcnote">Card text and images are © Konami.</p>').replace('class="srcnote"','class="srcnote dksrc"')}`;
  app.innerHTML=wkShell(o.groups,o.cur,`<div class="dkp">${deck}</div>`,right,`<div class="dkp"><div class="dkbar"><h1>${esc(o.title)}</h1>${o.tag||''}${o.bar||''}<div class="dkacts">${o.acts}</div></div></div>`);
  wkWire();wirePbx();
  const frame=app.querySelector('.dkframe'),wide=()=>frame&&frame.offsetParent!==null;
  // hovering previews a card; clicking locks it in the viewer until another card is clicked, and clicking it again unlocks
  // (Zack, 2026-12-03: "clicking a card... needs to lock it into the frame on the right")
  let lock=null;
  app.querySelectorAll('.dkfx .d10c,.tdcn[data-dk]').forEach(b=>{const r=BYID.get(+b.dataset.dk);
    const show=()=>{if(wide()&&r)frame.innerHTML=dkViewer(r)};
    const peek=()=>{if(!lock)show()};
    b.addEventListener('mouseenter',peek);b.addEventListener('focus',peek);
    b.addEventListener('click',()=>{if(!wide()){showReal(b.dataset.dk);return}
      app.querySelectorAll('.d10c.dklock').forEach(x=>x.classList.remove('dklock'));
      if(lock===b){lock=null;b.setAttribute('aria-pressed','false');return}
      if(lock)lock.setAttribute('aria-pressed','false');
      lock=b;b.classList.add('dklock');b.setAttribute('aria-pressed','true');show()})});
  dkFit();requestAnimationFrame(dkFit);document.fonts&&document.fonts.ready.then(dkFit);setTimeout(dkFit,400);setTimeout(dkFit,1200);
}
// size the cards so the whole deck fits beside the list and the viewer: Main Deck 10 across, Extra and Side 15 across at the same width
// Main Deck, Extra Deck and Side Deck all on one screen (Zack, 2026-12-03: "all of the cards need to be visible on one screen"):
// cards size to the window height (86 px at most), and the middle column narrows with them so both side columns stay equal
function dkFit(){
  const fx=app.querySelector('.dkfx'),wk=app.querySelector('.wk');if(!wk||!wk.classList.contains('wk3'))return;
  const phone=innerWidth<861,G=phone?3:4;
  const three=wk.classList.contains('wk3')&&matchMedia('(min-width:1341px)').matches;
  const cs=getComputedStyle(app),inner=app.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  // the deck list is a narrow fixed column, the viewer at least 300 px; the deck takes the rest
  const maxMid=three?inner-210-300-36:app.querySelector('.wk-main').clientWidth;
  const set=w=>{fx.style.setProperty('--w',w+'px');fx.style.setProperty('--w2',Math.max(8,(10*w+9*G-14*G)/15)+'px');wk.style.setProperty('--dw',(10*w+9*G)+'px')};
  // three panes: the whole thing is one screen tall, locked in place (Zack, 2026-12-03: "all this needs to be locked in place")
  wk.classList.toggle('wklock',three);
  if(three){const top=wk.getBoundingClientRect().top+scrollY;wk.style.setProperty('--wkh',Math.max(420,innerHeight-top-12)+'px')}
  if(!fx){wk.style.setProperty('--dw',Math.max(560,maxMid)+'px');return}
  fx.style.setProperty('--g',G+'px');
  // locked layout: the deck pane takes all the width between the list and the narrow viewer; cards fit its real width
  const avW=three?inner-210-280-2*16-2:maxMid;
  let w=Math.max(20,Math.min(112,Math.floor((avW-9*G)/10)));set(w);
  if(phone)return;
  // measured from the top of the page, so it fits the same whatever the scroll position
  const bottom=()=>fx.getBoundingClientRect().bottom+scrollY;
  const limit=three?wk.getBoundingClientRect().bottom+scrollY-2:innerHeight-8;
  while(w>30&&bottom()>limit){w--;set(w)}
  // The three panes are the SAME size on every deck (Zack, 2026-12-03): they are sized from a fixed reference, a 40-card
  // Main Deck (4 rows) plus a 15-card Extra and Side Deck row. A deck with more rows only shrinks its own cards to fit
  // inside that same middle pane; the panes never move.
  if(three){
    const row=fx.querySelector('.dk10'),r=row?row.getBoundingClientRect().height/w:1.46;
    const mainRows=fx.querySelectorAll('.dk10').length,oneRows=fx.querySelectorAll('.dk15').length,w2=(10*w-5*G)/15;
    const over=fx.getBoundingClientRect().height-mainRows*(r*w+G)-oneRows*(r*w2+G);
    const avail=limit-(fx.getBoundingClientRect().top+scrollY);
    const wRef=Math.max(30,Math.min(112,Math.floor((avW-9*G)/10),Math.floor((avail-over-6*G+r*2*G/3)/(r*16/3))));
    const dw=10*wRef+9*G,left=Math.max(0,inner-dw-2*16);
    wk.style.setProperty('--dw',dw+'px');
    wk.style.setProperty('--lw',Math.max(210,Math.floor(left*210/490))+'px');
    if(w>wRef){w=wRef;fx.style.setProperty('--w',w+'px');fx.style.setProperty('--w2',Math.max(8,(10*w+9*G-14*G)/15)+'px')}
  }
}
let DKFT=0;const dkRefit=()=>{clearTimeout(DKFT);DKFT=setTimeout(dkFit,80)};addEventListener('resize',dkRefit);addEventListener('load',dkRefit);
// re-measure when anything above the deck changes height after it's drawn (the site banner, fonts, the header)
if(window.ResizeObserver){const ro=new ResizeObserver(dkRefit);addEventListener('DOMContentLoaded',()=>{const h=document.querySelector('header');if(h)ro.observe(h);document.querySelectorAll('.lrhead,#lr-announce').forEach(e=>ro.observe(e));new MutationObserver(dkRefit).observe(document.body,{childList:true})});}
const dkActs=()=>`<button class="btn small primary" id="dopen">Open in Deck Builder</button><button class="btn small" id="dhand">Test hand</button><button class="btn small" id="dydk">.ydk</button>${DECK_BUY?'<button class="btn small" id="dbuy">Build &amp; buy</button>':''}`;
function dkWire(o){document.getElementById('dopen').onclick=()=>{loadIntoBuilder(o);go('builder')};document.getElementById('dhand').onclick=()=>testHand(o.main);
  document.getElementById('dydk').onclick=()=>downloadText(o.name+'.ydk',toYDK(o));if(DECK_BUY)document.getElementById('dbuy').onclick=()=>{buyLoad([...o.main,...o.extra],o.name);go('buy')}}
// the list on the left of every Edison Decks page: tournament tiers in order, then the Starter decks
// within a tier: flagged first, then by average placement, flagged last at the bottom (Zack, 2026-12-03)
const byPlace=(a,b)=>(a.rk||0)-(b.rk||0)||(a.avg??99)-(b.avg??99)||(b.share||0)-(a.share||0);
function edGroups(){const T=t=>TDECKS.filter(d=>d.tier===t).sort(byPlace).map(d=>({name:d.name,key:'tdeck-'+encodeURIComponent(d.name),poster:d.poster}));
  return [['Top 5',T('Top 5')],['Competitive',T('Competitive')],['Rogue',T('Rogue')],['Casual',T('Casual')],['Starter',SDECKS.map(d=>({name:d.name,key:sdKey(d),poster:d.poster}))]]}
function renderDeck(name){
  const d=DECKS.find(x=>x.name===name);if(!d){renderDecks();return}
  const o={name:d.name,main:[...d.main],extra:[...d.extra],side:[...d.side]};
  deckPage({src:'<p class="srcnote">Deck list based on edisonformat.net. Card text and images are © Konami.</p>',groups:edGroups(),cur:'deck-'+encodeURIComponent(d.name),title:d.name,tag:tdTag('Full list'),acts:dkActs(),main:d.main,extra:d.extra,side:d.side});
  dkWire(o);
}
function testHand(main){
  if(main.length<6){openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>Test hand</h3><p>Add at least 6 cards to the Main Deck first.</p>`);return}
  const draw=()=>{const deck=[...main];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return deck.slice(0,6)};
  const show=()=>{openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>Test hand</h3><div class="meta">Your 5-card opening hand plus your first draw. In Edison, the first player draws on turn 1 too.</div>
    <div class="handrow">${draw().map(id=>thumb(BYID.get(id))).join('')}</div><div class="actions"><button class="btn primary" id="redraw">Draw a new hand</button></div>`);
    modal.querySelector('.sheet').classList.add('wide');document.getElementById('redraw').onclick=show};
  show();
}
const toYDK=d=>['#created by Learn Retro','#main',...d.main,'#extra',...d.extra,'!side',...d.side].join('\n')+'\n';
function downloadText(name,text){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
  a.download=name.replace(/[\\/:*?"<>|]/g,'');document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
const ID_ALIAS={83011277:83011278};
// Reads a .ydk file, or a plain list like "3 Sangan" / "Sangan x3" (Extra Deck monsters go to the Extra Deck).
function parseDeck(text){
  const d={main:[],extra:[],side:[]},unknown=[];let sec=null;
  if(/#main/.test(text)){
    for(let line of text.split(/\r?\n/)){line=line.trim();
      if(line==='#main')sec='main';else if(line==='#extra')sec='extra';else if(line==='!side')sec='side';
      else if(/^\d+$/.test(line)&&sec){const id=ID_ALIAS[+line]||+line;if(BYID.has(id))d[sec].push(id);else unknown.push(line)}}
  }else{
    sec='main';
    for(let line of text.split(/\r?\n/)){line=line.trim();if(!line)continue;
      if(/^side/i.test(line)){sec='side';continue}if(/^(main|extra|monsters?|spells?|traps?)\b/i.test(line)&&!/\d/.test(line)){if(sec!=='side')sec='main';continue}
      const m=line.match(/^(\d+)\s*x?\s+(.+)$/i)||line.match(/^(.+?)\s+x?(\d+)$/i);
      const [n,nm]=m?(/^\d+$/.test(m[1])?[+m[1],m[2]]:[+m[2],m[1]]):[1,line];
      const r=BYNAME.get(nm.trim())||DB.find(x=>x.n.toLowerCase()===nm.trim().toLowerCase());
      if(!r){unknown.push(line);continue}
      for(let i=0;i<n;i++)(sec==='side'?d.side:isExtraR(r)?d.extra:d.main).push(r.id)}
  }
  return {d,unknown};
}

/* ============ TOURNAMENT DECKS (Zack, 2026-12-03; web-design's SPEC-deck-tiers-site-2026-12-03.md) ============
   All Decks has tier tabs: Top 5, Competitive and Rogue are TopDeck.gg's tournament decks from the last 30 days
   (data/tournament.js), Casual and Starter are our own 55 lists (data/decks.js; the lessons and Starter Staples use them).
   Each tournament deck has up to 3 versions; player names show only in the About this version panel. */
const TDECKS=(TOUR&&TOUR.decks)||[];
// the TopDeck window in words: "the last 90 days"
const TDAYS=(TOUR&&TOUR.days)||30,TWIN=`the last ${TDAYS} days`;
// Starter decks: 40 beginner-friendly lists, one per family (data/starters.js); falls back to the 55 lists if missing
const SDECKS=window.EDISON_STARTERS||DECKS.map(d=>({name:d.name,line:'',poster:(coverCard(d)||{}).id,casual:d.tier==='Casual',main:d.main,extra:d.extra,side:d.side}));
const sdKey=d=>(window.EDISON_STARTERS?'sdeck-':'deck-')+encodeURIComponent(d.name);
const DTABS=[['All','Every deck by tier, each tier in order of how its decks placed at tournaments, then our Starter lists.'],['Top 5',`The five most played decks in ${TWIN}.`],['Competitive','Strong decks with tournament wins, played less often than the Top 5.'],['Rogue',`Less played decks that still made top finishes in ${TWIN}.`],['Casual','Fun, off-meta decks from tournaments and our Starter lists, for casual games.'],['Starter',`${SDECKS.length} Starter decks: a simple 40-card version of each Edison strategy, for trying something new.`]];
let DECKTAB=store.get('decktab2','All');if(!DTABS.some(t=>t[0]===DECKTAB))DECKTAB='All';
const tdKey=d=>'tdeck-'+encodeURIComponent(d.name);
const ordn=n=>n+((n%100>=11&&n%100<=13)?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'));
const shortEv=e=>String(e).replace(/\s*-\s*Day \d+ Edison/i,'').replace(/, Edison World Championship Qualifier/,' (WCQ)');
const dParse=s=>new Date(s+'T12:00:00');
const dShort=s=>dParse(s).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const dFull=s=>dParse(s).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const pName=n=>n&&n===n.toLowerCase()?n.replace(/(^|[\s'-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()):n;
// The chosen version per deck: a number, or 'all' for every version side by side (Zack, 2026-12-03)
const tdSel=d=>{const x=store.get('tdver',{})[d.name];return x==='all'&&d.versions.length>1?'all':Math.min(x|0,d.versions.length-1)};
const tdVer=d=>{const x=tdSel(d);return x==='all'?0:x};
const tdSet=(d,x)=>{const m=store.get('tdver',{});m[d.name]=x;store.set('tdver',m)};
const tdFav=()=>store.get('deckfav',[]);
const pct=x=>x==null?null:(Math.round(x*10)/10)+'%';
const TD_INFO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
const TD_STAR='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>';
const tdCredit=(extra='')=>`<p class="tdcredit">Deck lists from <a href="https://topdeck.gg" data-out target="_blank" rel="noopener">TopDeck.gg</a>${extra}</p>`;
const tdTag=(t,cls='')=>`<span class="tdtag ${t==='Top 5'?'t5':''} ${cls}">${esc(t)}</span>`;
function tdChip(d,big){const v=d.versions[tdVer(d)],n=d.versions.length;
  return `<span class="tdchip"><span class="pl">${ordn(v.standing)}</span> <span class="ev">${esc(shortEv(v.event))} · </span><span class="dt">${dShort(v.date)}</span>${n>1?`<i></i><small>${tdVer(d)+1} of ${n}</small>`:''}</span>`}
function tdPoster(id){const r=BYID.get(id);return `<span class="tdposter" style="background-image:url('${r?artURL(r):''}')"></span>`}
function tdRow(d){const fav=tdFav().includes(d.name);
  return `<div class="tdrow"><a class="tdlink" href="#${tdKey(d)}" aria-label="${esc(d.name)}"></a>${tdPoster(d.poster)}<span class="tdmid"><b>${esc(d.name)}</b><span class="tdsub">${tdTag(d.tier,'m')}${tdChip(d)}</span></span>${tdTag(d.tier,'w')}
    <button type="button" class="tdib" data-tdinfo="${esc(d.name)}" aria-label="About this version of ${esc(d.name)}">${TD_INFO}</button>
    <button type="button" class="tdstar${fav?' on':''}" data-tdfav="${esc(d.name)}" aria-pressed="${fav}" aria-label="Favorite ${esc(d.name)}">${TD_STAR}</button></div>`}
function sdRow(d){const fav=tdFav().includes('s:'+d.name);
  return `<div class="tdrow sd"><a class="tdlink" href="#${sdKey(d)}" aria-label="${esc(d.name)}"></a>${tdPoster(d.poster)}<span class="tdmid"><b>${esc(d.name)}</b><span class="tdsub">${tdTag(d.casual?'Casual':'Starter')}</span>${d.line?`<span class="tdhow">${esc(d.line)}</span>`:''}</span>
    <button type="button" class="tdstar${fav?' on':''}" data-tdfav="${esc('s:'+d.name)}" aria-pressed="${fav}" aria-label="Favorite ${esc(d.name)}">${TD_STAR}</button></div>`}
// Popover on web, bottom sheet with a scrim on phones (under 861 px)
// The info panel and version list open in the middle of the screen over a dimmed page (a bottom sheet on phones), wherever
// the page is scrolled; the same button closes it again (Zack, 2026-12-03: "it needs to appear in the middle of wherever I'm looking")
let TDPOPBY=null;
function tdPop(html,anchor){tdClose();const sheet=innerWidth<861;TDPOPBY=anchor||null;
  const p=document.createElement('div');p.className='tdpop '+(sheet?'sheet':'center');p.innerHTML=html;p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.tabIndex=-1;
  const s=document.createElement('div');s.className='tdscrim';s.onclick=tdClose;document.body.append(s,p);
  p.querySelector('[data-tdx]')?.addEventListener('click',tdClose);(p.querySelector('[aria-checked="true"]')||p).focus({preventScroll:true});return p}
function tdClose(){const was=document.querySelector('.tdpop');document.querySelectorAll('.tdpop,.tdscrim').forEach(e=>e.remove());if(was&&TDPOPBY&&document.contains(TDPOPBY))TDPOPBY.focus({preventScroll:true});TDPOPBY=null}
document.addEventListener('keydown',e=>{if(e.key==='Escape')tdClose()});
document.addEventListener('click',e=>{if(document.querySelector('.tdpop')&&!e.target.closest('.tdpop,[data-tdinfo],[data-tdver]'))tdClose()});
function tdInfo(d,anchor,vi){const v=d.versions[vi==null?tdVer(d):vi];
  const box=(x,l)=>x==null?'':`<div><b>${x}</b><span>${l}</span></div>`;
  tdPop(`<button type="button" class="tdx" data-tdx aria-label="Close">×</button><div class="k">About this version</div><h4>${esc(d.name)} · ${ordn(v.standing)} at ${esc(shortEv(v.event))}</h4>
    <dl><dt>Player</dt><dd>${esc(pName(v.player)||'Not listed')}</dd><dt>Event</dt><dd>${esc(v.event)}</dd><dt>Placing</dt><dd>${ordn(v.standing)}${v.players?` of ${v.players}`:''}</dd>${v.record?`<dt>Record</dt><dd>${esc(v.record)}</dd>`:''}<dt>Date</dt><dd>${dFull(v.date)}</dd></dl>
    <div class="sep"></div><div class="k">${esc(d.name)} in ${TWIN}</div><div class="ibx">${box(pct(d.share),'of the meta')}${box(pct(d.win),'win rate')}${box(pct(d.cut),'make top cut')}</div>
    <p class="fn">${TOUR.totalDecks} decks at ${TOUR.events} events, ${dShort(TOUR.from)} to ${dShort(TOUR.fetched)}. Deck lists from <a href="https://topdeck.gg" data-out target="_blank" rel="noopener">TopDeck.gg</a></p>`,anchor)}
function tdVersions(d,anchor,done){const sel=tdSel(d),cur=sel==='all'?-1:sel;
  const row=(v,i)=>`<button type="button" class="tdvo${i===cur?' on':''}" role="radio" aria-checked="${i===cur}" data-vi="${i}"><b>${esc(v.name||ordn(v.standing))}</b><span>${ordn(v.standing)} · ${esc(shortEv(v.event))}</span><small>${dShort(v.date)}${v.record?' · '+esc(v.record):''}</small>${i===cur?'<em aria-hidden="true">✓</em>':''}</button>`;
  const p=tdPop(`<div class="k">${esc(d.name)} · ${d.versions.length} builds</div><div role="radiogroup" aria-label="${esc(d.name)} builds">${d.versions.map(row).join('')}<button type="button" class="tdvo${sel==='all'?' on':''}" role="radio" aria-checked="${sel==='all'}" data-vi="all"><b>All ${d.versions.length} builds</b><span>Side by side, differences in orange</span>${sel==='all'?'<em aria-hidden="true">✓</em>':''}</button></div>`,anchor);
  p.querySelectorAll('[data-vi]').forEach(b=>b.onclick=()=>{tdSet(d,b.dataset.vi==='all'?'all':+b.dataset.vi);tdClose();done()})}
function tdWire(root){
  root.querySelectorAll('[data-tdinfo]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();if(document.querySelector('.tdpop')&&TDPOPBY===b){tdClose();return}const d=TDECKS.find(x=>x.name===b.dataset.tdinfo);if(d)tdInfo(d,b,b.dataset.vi==null?null:+b.dataset.vi)});
  root.querySelectorAll('[data-tdfav]').forEach(b=>b.onclick=e=>{e.preventDefault();const f=tdFav(),k=b.dataset.tdfav,i=f.indexOf(k);if(i<0)f.push(k);else f.splice(i,1);store.set('deckfav',f);
    const on=i<0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
/* Filters on All Decks (Zack, 2026-12-03: "offer some filtering options"): search by deck or card name, Favorites only, and
   sort by most played or A to Z. The search and switches stay while you change tabs. */
let DECKQ='',DECKSORT=store.get('decksort','meta'),DECKFAVONLY=false;
function renderDecks(){
  if(!DECKS.length&&!TDECKS.length){app.innerHTML=noData();return}
  const tabs=TDECKS.length?DTABS:DTABS.filter(t=>!['Top 5','Competitive','Rogue'].includes(t[0]));if(!tabs.some(t=>t[0]===DECKTAB))DECKTAB=tabs[0][0];
  const note=tabs.find(t=>t[0]===DECKTAB)[1];
  const hero=`<div class="wk-hero"><div><h1>Edison decks</h1><p>Every Edison deck worth knowing: what's winning tournaments right now, the rogue picks, fun casual builds and simple Starter decks for learning. Pick one from the list, or search and filter below.</p>
      ${TDECKS.length?tdCredit(' · '+TWIN.replace('the ','')):''}</div>
      ${TDECKS.length?`<div class="wk-stats"><div><b>${TDECKS.length}</b><span>tournament decks</span></div><div><b>${SDECKS.length}</b><span>Starter decks</span></div><div><b>${TOUR.events}</b><span>events counted</span></div></div>`:''}</div>
    <div class="wk-start"><button type="button" data-start="Starter"><em>New to Edison?</em><b>Start with a Starter deck</b><span>Simple 40-card lists with one line on how each plays.</span></button>${TDECKS.length?`<button type="button" data-start="Top 5"><em>Going to locals?</em><b>Play a Top 5 deck</b><span>The decks most players are winning with right now.</span></button><button type="button" data-start="Rogue"><em>Want something different?</em><b>Try a Rogue deck</b><span>Less played, still placing at real events.</span></button>`:''}</div>`;
  app.innerHTML=wkShell(edGroups(),'decks',`<div class="tdk">${hero}
    <div class="tdtabs" role="tablist" aria-label="Deck tiers">${tabs.map(([t])=>`<button type="button" role="tab" class="tdtab${t===DECKTAB?' on':''}" aria-selected="${t===DECKTAB}" data-tab="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="tdfilt"><input type="search" id="dkq" placeholder="Find a deck or a card in it" aria-label="Find a deck or a card in it" value="${esc(DECKQ)}">
      <label class="tdsw"><input type="checkbox" id="dkfav" ${DECKFAVONLY?'checked':''}><span></span>Favorites only</label>
      <label class="tdsort">Sort <select id="dksort" aria-label="Sort decks"><option value="meta"${DECKSORT==='meta'?' selected':''}>Best placing</option><option value="az"${DECKSORT==='az'?' selected':''}>A to Z</option></select></label></div>
    <p class="tdnote" id="dknote">${esc(note)}</p><div class="tdrows" id="dkrows"></div></div>`)+'<p class="srcnote">Tournament deck lists sourced from <a href="https://topdeck.gg" data-out target="_blank" rel="noopener">TopDeck.gg</a>; Starter decks based on edisonformat.net. Card text and images are © Konami.</p>';
  wkWire();
  app.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{DECKTAB=b.dataset.start;store.set('decktab2',DECKTAB);renderDecks();app.querySelector('.tdtabs')?.scrollIntoView({block:'start',behavior:'smooth'})});
  // tournament decks stay grouped by tier (Top 5, Competitive, Rogue, Casual), then by how many play them (Zack, 2026-12-03)
  const TORD=d=>['Top 5','Competitive','Rogue','Casual'].indexOf(d.tier);
  const draw=()=>{
    const favs=tdFav(),q=DECKQ.trim().toLowerCase(),tour=['Top 5','Competitive','Rogue'].includes(DECKTAB);
    const has=(name,lists)=>!q||name.toLowerCase().includes(q)||lists.some(l=>[...l.main,...l.extra,...l.side].some(id=>{const r=BYID.get(id);return r&&r.n.toLowerCase().includes(q)}));
    const keep=(k,name,lists)=>(!DECKFAVONLY||favs.includes(k))&&has(name,lists);
    const fav=k=>favs.includes(k)?0:1,az=(a,b)=>a.name.localeCompare(b.name);
    const T=(DECKTAB==='All'?TDECKS:tour||DECKTAB==='Casual'?TDECKS.filter(d=>d.tier===DECKTAB):[]).filter(d=>keep(d.name,d.name,d.versions))
      .sort((a,b)=>fav(a.name)-fav(b.name)||(DECKSORT==='az'?az(a,b):TORD(a)-TORD(b)||byPlace(a,b)));
    const S=(DECKTAB==='All'||DECKTAB==='Starter'?SDECKS:DECKTAB==='Casual'?SDECKS.filter(d=>d.casual):[]).filter(d=>keep('s:'+d.name,d.name,[d]))
      .sort((a,b)=>fav('s:'+a.name)-fav('s:'+b.name)||(DECKSORT==='az'?az(a,b):0));
    const n=T.length+S.length,el=document.getElementById('dkrows');
    const grp=(t,rows)=>rows.length?`<h3 class="tdgrp">${esc(t)}</h3>${rows.join('')}`:'';
    const body=DECKTAB==='All'?['Top 5','Competitive','Rogue','Casual'].map(t=>grp(t,T.filter(d=>d.tier===t).map(tdRow))).join('')+grp('Starter',S.map(sdRow)):[...T.map(tdRow),...S.map(sdRow)].join('');
    el.innerHTML=n?body:`<p class="tdempty">No decks match${q?` "${esc(DECKQ.trim())}"`:''}${DECKFAVONLY?' in your favorites':''}.</p>`;
    document.getElementById('dknote').textContent=(q||DECKFAVONLY)?`${n} deck${n===1?'':'s'} found.`:note;
    tdWire(el)};
  app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{DECKTAB=b.dataset.tab;store.set('decktab2',DECKTAB);renderDecks()});
  document.getElementById('dkq').oninput=e=>{DECKQ=e.target.value;draw()};
  document.getElementById('dkfav').onchange=e=>{DECKFAVONLY=e.target.checked;draw()};
  document.getElementById('dksort').onchange=e=>{DECKSORT=e.target.value;store.set('decksort',DECKSORT);draw()};
  draw();
}
// A Starter deck's page (/decks/starter/<deck>/): the 40-card list in rows of 10 and how it plays
function renderSDeck(name){
  const d=SDECKS.find(x=>x.name===name);if(!d){renderDecks();return}
  const o={name:d.name,main:[...d.main],extra:[...d.extra],side:[...d.side]},t=d.casual?'Casual':'Starter';
  deckPage({src:'<p class="srcnote">Deck list based on edisonformat.net. Card text and images are © Konami.</p>',groups:edGroups(),cur:sdKey(d),title:d.name,tag:tdTag(t),bar:d.line?`<span class="dkev">${esc(d.line)}</span>`:'',acts:dkActs(),main:d.main,extra:d.extra,side:d.side});
  dkWire(o);
}
/* A tournament deck's page. Its versions are tabs, with All on the far left showing every version side by side, three
   wide, as text lists; a card not in every version is marked (Zack, 2026-12-03). */
function renderTDeck(name){
  const d=TDECKS.find(x=>x.name===name);if(!d){renderDecks();return}
  const sel=tdSel(d),all=sel==='all',vi=all?0:sel,v=d.versions[vi],multi=d.versions.length>1;
  const o={name:d.name,main:[...v.main],extra:[...v.extra],side:[...v.side]};
  // the versions as one dropdown (Zack, 2026-12-03: "we should do like a drop down instead of like the tabs")
  // short labels so the dropdown stays snug: placing, the event's first part (up to 30 letters) and the date; the rest is in the (i) panel
  const evShort=e=>{let t=shortEv(e).split(' - ')[0];return t.length>30?t.slice(0,29).replace(/[\s,]+\S*$/,'')+'…':t};
  const vlabel=x=>`${ordn(x.standing)} · ${evShort(x.event)} · ${dShort(x.date)}`;
  const vname=x=>x.name||vlabel(x);
  const pick=multi?`<button type="button" class="dkvchip" data-tdver aria-haspopup="dialog" aria-label="Build: ${esc(all?'All builds':vname(v))}, ${d.versions.length} builds"><span class="dkvname">${esc(all?`All ${d.versions.length} builds`:vname(v))}</span><span class="dkvcount">${d.versions.length}</span><i aria-hidden="true"></i></button>`
    :`<span class="dkev">${esc(vlabel(v))}</span>`;
  const bar=pick+(all?'':`<button type="button" class="tdib" data-tdinfo="${esc(d.name)}" data-vi="${vi}" aria-label="About this version">${TD_INFO}</button>`);
  const box=(x,l)=>x==null?'':`<div><b>${x}%</b><span>${l}</span></div>`;
  const side2=`<div class="dkk">${esc(d.name)} in ${TWIN}</div><div class="dkstats">${box(d.share,'of the meta')}${box(d.win,'win rate')}${box(d.cut,'make top cut')}</div>`;
  // credit TopDeck.gg in sight of the list, with the event it placed at (Zack, 2026-12-03: "complete, total, and proper credit")
  const credit=`<p class="dkcred">Deck list from <a href="https://topdeck.gg" data-out target="_blank" rel="noopener">TopDeck.gg</a>${all?'':` · ${ordn(v.standing)} at ${esc(v.event)}, ${dFull(v.date)}`}</p>`;
  let body='';
  if(all){
    const inAll=id=>d.versions.every(x=>x.main.includes(id)||x.extra.includes(id)||x.side.includes(id));
    const cnt=a=>a.reduce((s,x)=>s+x.n,0);
    const lines=a=>a.map(x=>`<li${inAll(x.r.id)?'':' class="tdd"'}><b>${x.n}</b><button type="button" class="tdcn" data-rid="${x.r.id}">${esc(x.r.n)}</button></li>`).join('');
    const sec=(t,a)=>a.length?`<h4>${t} (${cnt(a)})</h4><ul>${lines(a)}</ul>`:'';
    const vline=(x,i)=>`<div class="tdvline"><span><b>${ordn(x.standing)}</b> at ${esc(shortEv(x.event))} · ${dShort(x.date)}${x.record?' · '+esc(x.record):''}</span><button type="button" class="tdib" data-tdinfo="${esc(d.name)}" data-vi="${i}" aria-label="About this version">${TD_INFO}</button></div>`;
    const col=(x,i)=>{const g=grouped(x.main),part=f=>g.filter(y=>f(y.r));
      return `<section class="tdcol">${vline(x,i)}${sec('Monsters',part(isMonR))}${sec('Spells',part(r=>r.k==='spell'))}${sec('Traps',part(r=>r.k==='trap'))}${sec('Extra Deck',grouped(x.extra))}${sec('Side Deck',grouped(x.side))}</section>`};
    body=`<p class="tdnote">Every version side by side. <span class="tddiffkey">Orange</span> cards aren't in every version. Tap a card to see it.</p><div class="tdcols">${d.versions.map(col).join('')}</div>${credit}`;
  }
  deckPage({groups:edGroups(),cur:'tdeck-'+encodeURIComponent(d.name),title:d.name,tag:tdTag(d.tier),bar,acts:dkActs(),main:v.main,extra:v.extra,side:v.side,side2:credit,body,src:'<p class="srcnote">Deck list sourced from <a href="https://topdeck.gg" data-out target="_blank" rel="noopener">TopDeck.gg</a>. Card text and images are © Konami.</p>'});
  tdWire(app);
  const vb=app.querySelector('.dkvchip');if(vb)vb.onclick=e=>{e.stopPropagation();if(document.querySelector('.tdpop')&&TDPOPBY===vb){tdClose();return}tdVersions(d,vb,()=>{renderTDeck(name);app.querySelector('.dkvchip')?.focus({preventScroll:true})})};
  dkWire(o);
}

/* ============ RULES MENU: BANLIST, RULINGS, ERRATA ============ */
// Section menus. Each opens under its button with fixed positioning, so the nav's sideways scroll on phones can't clip it.
function closeMenus(){document.querySelectorAll('.ndrop-menu.open').forEach(m=>m.classList.remove('open'));document.querySelectorAll('.ndrop-btn').forEach(b=>b.setAttribute('aria-expanded','false'))}
document.querySelectorAll('.ndrop-btn').forEach(btn=>btn.onclick=e=>{e.stopPropagation();const m=document.getElementById(btn.dataset.menu);const was=m.classList.contains('open');closeMenus();if(was)return;
  const b=btn.getBoundingClientRect();m.style.top=(b.bottom+6)+'px';m.style.left=Math.max(8,Math.min(b.left,window.innerWidth-236))+'px';
  m.classList.add('open');btn.setAttribute('aria-expanded','true');m.querySelector('a').focus()});
document.addEventListener('click',e=>{if(!e.target.closest('.ndrop-menu'))closeMenus()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=document.querySelector('.ndrop-menu.open');if(open){closeMenus();document.querySelector(`[data-menu="${open.id}"]`).focus()}});
window.addEventListener('scroll',closeMenus,{passive:true});
/* Phone menu (Zack, 2026-11-23: "there is no hamburger menu on phones"): under 861 px (phones and tablets) the four section menus fold into
 one button; its panel lists every page under its section, built from the desktop menus so the two never drift apart. */
(function(){
  const btn=document.getElementById('mburger'),nav=document.getElementById('mnav');if(!btn||!nav)return;
  nav.innerHTML=`<a class="mhome" href="./">Home</a>`+[...document.querySelectorAll('.ndrop-btn')].map(b=>{const m=document.getElementById(b.dataset.menu);
    return `<section><h5>${b.textContent.replace('▾','').trim()}</h5>${[...m.querySelectorAll('a')].map(a=>`<a href="${a.getAttribute('href')}">${a.firstChild.textContent.trim()}</a>`).join('')}</section>`}).join('')+`<section class="msoc"><h5>Follow Learn Retro</h5>${document.querySelector('.hsoc').innerHTML.replace(/aria-label="Learn Retro on (\w+)"([^>]*)>([\s\S]*?)<\/a>/g,'aria-label="Learn Retro on $1"$2>$3<span>$1</span></a>')}</section>`;
  const top=document.querySelector('header.top');
  const set=o=>{if(o)nav.style.setProperty('--mtop',Math.max(0,top.getBoundingClientRect().bottom)+'px');document.documentElement.classList.toggle('mnav-open',o);nav.hidden=!o;btn.setAttribute('aria-expanded',String(o));btn.setAttribute('aria-label',o?'Close menu':'Open menu');btn.classList.toggle('open',o)};
  btn.onclick=e=>{e.stopPropagation();set(nav.hidden)};
  nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  document.addEventListener('click',e=>{if(!nav.hidden&&!e.target.closest('#mnav,#mburger'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){set(false);btn.focus()}});
  window.addEventListener('resize',()=>{if(nav.hidden)return;if(innerWidth>860)set(false);else nav.style.setProperty('--mtop',Math.max(0,top.getBoundingClientRect().bottom)+'px')});
})();
/* Format switcher (Zack, 2026-11-23: "clean navigation though with clear distinction on which site theyre on, and maybe
 an easy toggle so switch between formats"). The format name beside the logo opens a menu of every format, plus All
 formats (the hub) and the Blog. Switching keeps you in the same section when the other format has it (Card search,
 Banlist, Course...); a lesson, card or deck opens the other format's home. The same list shows at the top of the
 phone menu. A new format is a new line in #fmtmenu in index.html, on every format site. */
(function(){
  const sw=document.querySelector('.fmtsw'),btn=document.getElementById('fmtbtn'),menu=document.getElementById('fmtmenu');if(!sw||!btn||!menu)return;
  const SHARED=['course','flashcards','glossary','rules','cards','staples','banlist','decks','builder','simulator'];
  const links=[...menu.querySelectorAll('a[data-fmt]')];
  links.forEach(a=>{a.dataset.base=a.getAttribute('href');if(a.dataset.fmt===sw.dataset.fmt)a.setAttribute('aria-current','page')});
  const target=a=>{if(a.dataset.fmt===sw.dataset.fmt)return a.dataset.base;const k=curKey();return SHARED.includes(k)?a.dataset.base+k+'/':a.dataset.base};
  const aim=()=>document.querySelectorAll('#fmtmenu a[data-fmt],#mnav a[data-fmt]').forEach(a=>{a.dataset.base=a.dataset.base||a.getAttribute('href');a.setAttribute('href',target(a))});
  const set=o=>{menu.hidden=!o;btn.setAttribute('aria-expanded',String(o));sw.classList.toggle('open',o);if(o)aim()};
  btn.onclick=e=>{e.stopPropagation();set(menu.hidden)};
  document.addEventListener('click',e=>{if(!menu.hidden&&!e.target.closest('.fmtsw'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){set(false);btn.focus()}});
  const nav=document.getElementById('mnav');
  if(nav){nav.insertAdjacentHTML('afterbegin',`<section class="mfmt"><h5>Format</h5>${links.map(a=>`<a data-fmt="${a.dataset.fmt}" href="${a.dataset.base}"${a.hasAttribute('aria-current')?' aria-current="page"':''}><i class="fdot"></i>${a.querySelector('b').textContent}<small>${a.querySelector('small').textContent}</small></a>`).join('')}<a href="/">All formats</a></section>`);
    document.getElementById('mburger')?.addEventListener('click',aim)}
})();
/* ============ SITE SEARCH (Zack, 2026-11-17) ============
   One box in the header searches everything: pages, lessons (titles and text), cards, decks, glossary terms and
   Library videos. Results show as you type, grouped by kind; arrows and Enter pick one, Esc closes. */
let SIDX=null;
function siteIndex(){
  if(SIDX)return SIDX;
  const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/\$\{[^}]*\}/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
  const pages=[{t:'Home',s:'Start here',href:'#home'},...[...document.querySelectorAll('.ndrop-menu a')].map(a=>({t:a.firstChild.textContent.trim(),s:a.querySelector('small')?.textContent||'',href:a.getAttribute('href')}))];
  const lessons=ALL.map(l=>{const body=strip(l.html);return{t:`${lessonLabel(l)}: ${l.title}`,s:l.sub,href:'#lesson-'+l.n,body,low:body.toLowerCase()}});
  const terms=TERMS.map(([t,d])=>({t,s:d,href:'#glossary',q:t}));
  const rules=((window.EDISON_RULES||{}).sections||[]).map(x=>{const body=strip(x.html);return{t:x.title,s:'Rules',href:'#rules-'+x.id,body,low:body.toLowerCase()}});
  const LIB=window.EDISON_LIBRARY;const vids=[];
  if(LIB)(LIB.sections||[]).forEach(sec=>(sec.videos||[]).forEach(v=>{if(!vids.some(x=>x.id===v.id))vids.push({id:v.id,t:v.t,s:`${LIB.channels[v.ch]?.name||''} · ${v.len}`,href:'https://www.youtube.com/watch?v='+v.id,ext:1})}));
  const decks=[...TDECKS.map(d=>({t:d.name,s:`${d.tier} tournament deck`,href:'#tdeck-'+encodeURIComponent(d.name)})),...SDECKS.map(d=>({t:d.name,s:`${d.casual?'Casual':'Starter'} deck · ${d.main.length} cards`,href:'#'+sdKey(d)}))];
  return SIDX={pages,lessons,rules,terms,vids,decks};
}
function sCardLine(r){const ban={F:'Forbidden',L:'Limited',S:'Semi-Limited'}[r.b];const cap=w=>w?w[0].toUpperCase()+w.slice(1):'';
  const base=r.k==='spell'||r.k==='trap'?`${r.sub&&r.sub!=='Normal'?r.sub+' ':''}${cap(r.k)}`:`Level ${r.lv} ${r.a||''} ${r.r||''} ${r.k==='effect'||r.k==='normal'?'monster':cap(r.k)}`.replace(/\s+/g,' ');
  return ban?`${base} · ${ban}`:base}
function sScore(name,q){const n=name.toLowerCase();if(n===q)return 0;if(n.startsWith(q))return 1;if(new RegExp('\\b'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(n))return 2;if(n.includes(q))return 3;
  const w=q.split(/\s+/).filter(Boolean);return w.length>1&&w.every(x=>n.includes(x))?4:9}
function sMark(text,q){const t=esc(text);const i=t.toLowerCase().indexOf(esc(q).toLowerCase());return i<0?t:t.slice(0,i)+'<mark>'+t.slice(i,i+esc(q).length)+'</mark>'+t.slice(i+esc(q).length)}
function sTop(list,q,key,n){return list.map(x=>[sScore(key(x),q),x]).filter(([sc])=>sc<9).sort((a,b)=>a[0]-b[0]||key(a[1]).length-key(b[1]).length).slice(0,n).map(([,x])=>x)}
function siteSearch(raw){
  const q=raw.trim().toLowerCase(),box=document.getElementById('sres');
  if(q.length<2){box.classList.remove('open');box.innerHTML='';document.getElementById('sq').setAttribute('aria-expanded','false');return}
  const I=siteIndex(),out=[];
  const row=(href,title,sub,img,extra='')=>`<a href="${href}" ${extra} role="option">${img?`<img loading="lazy" src="${img}" alt="">`:''}<span><b>${sMark(title,q)}</b>${sub?`<small>${sub}</small>`:''}</span></a>`;
  const pg=sTop(I.pages,q,x=>x.t,3);if(pg.length)out.push('<h5>Pages</h5>'+pg.map(x=>row(x.href,x.t,esc(x.s))).join(''));
  const cardHits=DB.map(r=>[sScore(r.n,q),r]).filter(([sc])=>sc<9);
  if(cardHits.length){cardHits.sort((a,b)=>a[0]-b[0]||a[1].n.length-b[1].n.length);
    out.push('<h5>Cards</h5>'+cardHits.slice(0,6).map(([,r])=>row('#',r.n,esc(sCardLine(r)),artURL(r),`data-rid="${r.id}"`)).join(''));
    if(cardHits.length>6)out.push(`<a href="#cards" class="sall" data-sall="1">See all ${cardHits.length} cards matching "${esc(raw.trim())}"</a>`)}
  let ls=sTop(I.lessons,q,x=>x.t,4);
  if(ls.length<4)ls=ls.concat(I.lessons.filter(x=>!ls.includes(x)&&x.low.includes(q)).slice(0,Math.max(0,4-ls.length)).map(x=>({...x,hit:1})));
  if(ls.length)out.push('<h5>Lessons</h5>'+ls.map(x=>{let sub=esc(x.s);if(x.hit){const i=x.low.indexOf(q),a=Math.max(0,i-40);sub=(a?'…':'')+sMark(x.body.slice(a,i+q.length+60),q)+'…'}return row(x.href,x.t,sub)}).join(''));
  let rs=sTop(I.rules,q,x=>x.t,3);
  if(rs.length<3)rs=rs.concat(I.rules.filter(x=>!rs.includes(x)&&x.low.includes(q)).slice(0,Math.max(0,3-rs.length)).map(x=>({...x,hit:1})));
  if(rs.length)out.push('<h5>Rules</h5>'+rs.map(x=>{let sub='Rules';if(x.hit){const i=x.low.indexOf(q),a=Math.max(0,i-40);sub=(a?'…':'')+sMark(x.body.slice(a,i+q.length+60),q)+'…'}return row(x.href,x.t,sub)}).join(''));
  const dk=sTop(I.decks,q,x=>x.t,4);if(dk.length)out.push('<h5>Decks</h5>'+dk.map(x=>row(x.href,x.t,esc(x.s))).join(''));
  const tm=sTop(I.terms,q,x=>x.t,4);if(tm.length)out.push('<h5>Glossary</h5>'+tm.map(x=>row(x.href,x.t,esc(x.s),'',`data-gq="${esc(x.q)}"`)).join(''));
  const vd=sTop(I.vids,q,x=>x.t,3);if(vd.length)out.push('<h5>Library videos</h5>'+vd.map(x=>row(x.href,x.t+' ↗',esc(x.s),'img/lib/'+x.id+'.jpg','target="_blank" rel="noopener"')).join(''));
  box.innerHTML=out.join('')||`<div class="snone">Nothing found for "${esc(raw.trim())}".</div>`;
  box.classList.add('open');document.getElementById('sq').setAttribute('aria-expanded','true');box.scrollTop=0;
}
(function(){
  const inp=document.getElementById('sq'),box=document.getElementById('sres');
  const close=()=>{box.classList.remove('open');inp.setAttribute('aria-expanded','false')};
  const done=()=>{close();inp.value='';inp.blur()};
  inp.addEventListener('input',()=>siteSearch(inp.value));
  inp.addEventListener('focus',()=>{if(inp.value.trim().length>1)siteSearch(inp.value)});
  inp.addEventListener('keydown',e=>{
    const items=[...box.querySelectorAll('a')];let i=items.findIndex(a=>a.classList.contains('on'));
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!items.length)return;items[i]?.classList.remove('on');
      i=e.key==='ArrowDown'?(i+1)%items.length:(i<=0?items.length-1:i-1);items[i].classList.add('on');items[i].scrollIntoView({block:'nearest'})}
    else if(e.key==='Enter'){e.preventDefault();(items[i]||items[0])?.click()}
    else if(e.key==='Escape'){done()}
  });
  box.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;
    if(a.dataset.rid){done();return}             // the page-wide [data-rid] handler opens the card
    if(a.dataset.sall){e.preventDefault();Object.assign(SS,blankFilter(),{q:inp.value.trim()});store.set('search',SS);PAGE=1;done();go('cards');return}
    if(a.dataset.gq){e.preventDefault();const term=a.dataset.gq;done();go('glossary');setTimeout(()=>{const g=document.getElementById('gq');if(g){g.value=term;g.dispatchEvent(new Event('input'))}},60);return}
    if(a.target==='_blank'){close();return}
    done()});
  document.addEventListener('click',e=>{if(!e.target.closest('#ssearch'))close()});
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable){e.preventDefault();inp.focus()}});
})();


/* Staples: worked out from the starter decks, not hand-picked. A card's share is the number of decks that run it
 (Main, Extra or Side) out of the decks counted; it is a staple at 25% or more. */
/* Staples come from tournament play (Zack, 2026-12-03, DECK_TIERS_PLAN.md): each card's share of the top TopDeck.gg lists from
   the past month (data/tournament.js). The Starter lists are still a choice, and the lessons keep using them. */
let STAPLE_SCOPE=TOUR?'tour':'all';
function stapleData(scope){
  if(scope==='tour'&&TOUR){const n=TOUR.lists;
    const rows=TOUR.usage.map(([id,k,c])=>({r:BYID.get(id),share:k/n,avg:c/k,decks:k})).filter(x=>x.r&&x.share>=.25).sort((a,b)=>b.share-a.share||a.r.n.localeCompare(b.r.n));
    return {rows,n}}
  const decks=scope==='top'?DECKS.filter(d=>d.tier==='Best'||d.tier==='Competitive'):DECKS;
  const use=new Map();
  for(const d of decks){const counts=new Map();for(const id of [...d.main,...d.extra,...d.side])counts.set(id,(counts.get(id)||0)+1);
    for(const [id,n] of counts){const u=use.get(id)||{decks:0,copies:0};u.decks++;u.copies+=n;use.set(id,u)}}
  const rows=[...use].map(([id,u])=>({r:BYID.get(id),share:u.decks/decks.length,avg:u.copies/u.decks,decks:u.decks})).filter(x=>x.r&&x.share>=.25).sort((a,b)=>b.share-a.share||a.r.n.localeCompare(b.r.n));
  return {rows,n:decks.length};
}
function renderStaples(){
  if(!DECKS.length){app.innerHTML=noData();return}
  const {rows,n}=stapleData(STAPLE_SCOPE);const tour=STAPLE_SCOPE==='tour';
  const groups=[['Monsters',x=>isMonR(x.r)&&!isExtraR(x.r)],['Spells',x=>x.r.k==='spell'],['Traps',x=>x.r.k==='trap'],['Extra Deck',x=>isExtraR(x.r)]];
  const card=x=>`<div class="stp">${thumb(x.r)}<div class="stbar" role="img" aria-label="In ${Math.round(x.share*100)}% of decks"><i style="width:${Math.round(x.share*100)}%"></i></div><small>${Math.round(x.share*100)}% of decks · ${x.avg.toFixed(1).replace('.0','')} ${x.avg<1.05?'copy':'copies'} avg</small></div>`;
  const intro=tour?`The cards that show up most in Edison tournaments right now. Each one's share is how many of ${n} top-finishing lists from tournaments between ${dShort(TOUR.from)} and ${dShort(TOUR.fetched)}, ${dParse(TOUR.fetched).getFullYear()} run it (Main, Extra or Side Deck), with the average copies those lists play. Cards in 25% or more of lists are listed.`
    :`The cards that show up across many of our Starter lists. Each one's share is how many of the ${n} lists counted run it (Main, Extra or Side Deck), with the average copies those lists play. Cards in 25% or more of lists are listed.`;
  app.innerHTML=`<div class="pagehead"><div><h1>Staples</h1><p class="note" style="margin:4px 0 0;max-width:760px">${intro}</p></div>
    <div class="chips" role="group" aria-label="Decks to count">${TOUR?`<button class="chip ${tour?'on':''}" data-scope="tour">Tournament decks</button>`:''}<button class="chip ${STAPLE_SCOPE==='all'?'on':''}" data-scope="all">All ${DECKS.length} Starter lists</button><button class="chip ${STAPLE_SCOPE==='top'?'on':''}" data-scope="top">Starter: top tier and competitive</button></div></div>
    ${groups.map(([t,f])=>{const g=rows.filter(f);return g.length?`<section class="bsec"><h2>${t} <span class="note">(${g.length})</span></h2><div class="stgrid">${g.map(card).join('')}</div></section>`:''}).join('')}
    <p class="note" style="margin-top:20px">${tour?'Deck lists from <a href="https://topdeck.gg" data-out target="_blank" rel="noopener">TopDeck.gg</a>. ':''}A card that only one archetype plays won't appear here even if that deck is strong. The <a href="#banlist">banlist</a> caps how many copies anyone can play.</p>${srcNote()}`;
  app.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>{STAPLE_SCOPE=b.dataset.scope;renderStaples()});
}

/* Library: the Learn Retro course videos (data/library.js; other creators' picks were taken down 2026-11-25). Each links to
   YouTube; a video with a course step also links to that step's first lesson, and shows on the course page (courseVideos). */
function renderLibrary(){
  const LIB=window.EDISON_LIBRARY;if(!LIB){app.innerHTML=noData();return}
  const fmt=n=>n>=1e6?(n/1e6).toFixed(1).replace('.0','')+'M':n>=1e3?Math.round(n/1e3)+'K':String(n);
  const vid=v=>{const c=LIB.channels[v.ch];return `<a class="vcard" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
    <span class="vthumb"><img loading="lazy" src="img/lib/${v.id}.jpg" alt=""><span class="vlen">${v.len}</span></span>
    <b>${esc(v.t)}</b><small>${v.step?`${esc(v.step)} · `:""}${esc(c.name)}${v.views?` · ${fmt(v.views)} views`:""}${v.year?` · ${esc(v.year)}`:""}</small></a>`};
  app.innerHTML=`<div class="pagehead"><div><h1>Library</h1><p class="note" style="margin:4px 0 0;max-width:760px">The Edison course as videos, on the Learn Retro YouTube channel. Each one follows the same lessons as this site, so you can watch first and then do the lessons and quizzes here. If one helps you, give it a like and subscribe.</p></div></div>
  <div class="chgrid">${Object.values(LIB.channels).map(c=>`<a class="chcard" href="${c.url}" target="_blank" rel="noopener"><b>${esc(c.name)}</b><small>${esc(c.handle)} on YouTube ↗</small><span>${esc(c.about)}</span></a>`).join('')}</div>
  ${LIB.sections.map(sec=>`<section class="bsec"><h2>${esc(sec.title)}</h2><p class="note" style="margin:-4px 0 12px">${esc(sec.blurb)}</p><div class="vgrid">${sec.videos.map(vid).join('')}</div></section>`).join('')}
  ${(LIB.series||[]).length?`<section class="bsec"><h2>Series to follow</h2><div class="chgrid">${LIB.series.map(x=>`<a class="chcard" href="${x.url}" target="_blank" rel="noopener"><b>${esc(x.name)}</b><small>${esc(LIB.channels[x.ch].name)} ↗</small><span>${esc(x.about)}</span></a>`).join('')}</div></section>`:''}
  <p class="srcnote">More videos are on the way as the course goes up on YouTube.</p>`;
}

/* Rules (#rules, #rules-<section>): how Edison is played, from data/rules.js (our own words; sources credited). */
function renderRules(jump){
  const R=window.EDISON_RULES;if(!R){app.innerHTML=noData();return}
  app.innerHTML=`<div class="rules"><div class="pagehead"><div><h1>Rules</h1><p class="note" style="margin:4px 0 0;max-width:760px">How a duel works under the April 2010 rules, in plain words. Start with "Edison at a glance" if you learned the game recently. Card-by-card answers are on the <a href="#rulings">Rulings</a> page.</p></div></div>
  <nav class="rtoc" aria-label="Sections">${R.sections.map((x,i)=>`<a href="#rules-${x.id}" data-rj="${x.id}"><span>${i+1}</span>${esc(x.title)}</a>`).join('')}</nav>
  ${R.sections.map((x,i)=>`<section class="rsec lesson" id="r-${x.id}"><h2><span class="rn">${i+1}</span>${esc(x.title)}</h2>${x.html}<p class="rsrc">Source: ${esc(x.src)}</p></section>`).join('')}
  <p class="srcnote">Written in our own words from ${R.sources.map(s=>`<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a> (${esc(s.note)})`).join(' and ')}. Read the full rulebook there if you want every detail. Card names are © Konami.</p></div>`;
  app.querySelectorAll('[data-rj]').forEach(a=>a.onclick=e=>{e.preventDefault();history.replaceState(null,'',keyToPath('rules-'+a.dataset.rj));document.getElementById('r-'+a.dataset.rj).scrollIntoView({behavior:'smooth',block:'start'})});
  const t=jump&&document.getElementById('r-'+jump);
  if(t)requestAnimationFrame(()=>t.scrollIntoView({block:'start'}));else window.scrollTo(0,0);
}

let BANQ='';
function renderBanlist(){
  if(!DB.length){app.innerHTML=noData();return}
  const tiers=[['F','Forbidden','0 copies: not allowed in your Main, Extra or Side Deck.'],['L','Limited','1 copy across your Main, Extra and Side Deck.'],['S','Semi-Limited','2 copies across your Main, Extra and Side Deck.']];
  app.innerHTML=`<div class="pagehead"><div><h1>Banlist</h1><p class="note" style="margin:4px 0 0">The March 2010 TCG Forbidden and Limited List, the one Edison uses. Every card not listed is allowed at 3.</p></div>
    <input type="search" id="banq" placeholder="Find a card on the list" aria-label="Find a card on the banlist" value="${esc(BANQ)}" style="min-width:min(240px,100%)"></div>
    <div id="banbody"></div>${srcNote()}`;
  const draw=()=>{const q=BANQ.toLowerCase();
    document.getElementById('banbody').innerHTML=tiers.map(([k,t,d])=>{const list=DB.filter(r=>r.b===k&&r.n.toLowerCase().includes(q)).sort((a,b)=>a.n.localeCompare(b.n));
      return `<section class="bsec"><h2><span class="badge b-${k}">${k}</span>${t} <span class="note">(${list.length}${q?` matching`:''})</span></h2><p class="note" style="margin:-4px 0 10px">${d}</p>${list.length?`<div class="cthumbs sm">${list.map(r=>thumb(r)).join('')}</div>`:'<p class="note">None match.</p>'}</section>`}).join('')};
  document.getElementById('banq').oninput=e=>{BANQ=e.target.value;draw()};draw();
}

// The rules articles on edisonformat.net, linked rather than copied.
const RULE_TOPICS=['Frequently-Asked-Questions','Does-this-card-Target','Substep-Triggers','Ryko','Major-Rulings','Battle-Phase','Both-Those-Them','Conjunctions','Damage-Step','Damage-Substeps','First-Turn-Draw','Ignition-Priority','Missing-the-Timing','Priority','SEGOC-And-Early-Trigger','Minor-Rulings','Changing-Control','End-of-Turn-Discard','Paying-Life-Points','Phase-Triggers','Prohibition','Single-Field-Spell','Trigger-Locations','Union-Monsters','Gemini-Monsters','Zero-ATK-monsters'];
let RULQ='',RPAGE=1;
function renderRulings(){
  if(!DB.length){app.innerHTML=noData();return}
  const withR=DB.filter(r=>r.ru);
  app.innerHTML=`<div class="pagehead"><div><h1>Rulings</h1><p class="note" style="margin:4px 0 0">Edison rulings for ${withR.length.toLocaleString()} cards. Search by card name or by words in a ruling.</p></div>
    <input type="search" id="rulq" placeholder="Search rulings" aria-label="Search rulings" value="${esc(RULQ)}" style="min-width:min(240px,100%)"></div>
    <div class="pager" id="rpgtop" style="margin-top:16px"></div><div class="rgrid" id="rulbody"></div><div class="pager" id="rpgbot"></div>${srcNote()}`;
  // Pages like Card search (2026-11-26): 25, 50 or 100 at a time, the same per-page choice, pager above and below.
  const draw=scroll=>{const q=RULQ.toLowerCase();
    const list=withR.filter(r=>!q||r.n.toLowerCase().includes(q)||r.ru.toLowerCase().includes(q)).sort((a,b)=>{const an=a.n.toLowerCase().includes(q),bn=b.n.toLowerCase().includes(q);return (bn-an)||a.n.localeCompare(b.n)});
    const pages=Math.max(1,Math.ceil(list.length/PER));RPAGE=Math.min(Math.max(1,RPAGE),pages);const from=(RPAGE-1)*PER;
    document.getElementById('rulbody').innerHTML=list.slice(from,from+PER).map(r=>`<div class="rcard"><img loading="lazy" src="${artURL(r)}" alt="" data-rid="${r.id}"><div><h3><button type="button" data-rid="${r.id}">${esc(r.n)}</button>${r.b?` <span class="badge b-${r.b}">${r.b}</span>`:''}</h3><p class="rul">${esc(r.ru)}</p></div></div>`).join('')||'<p class="note">No rulings match.</p>';
    const nums=[];for(let p=1;p<=pages;p++){if(p===1||p===pages||Math.abs(p-RPAGE)<=2)nums.push(p);else if(nums[nums.length-1]!=='…')nums.push('…')}
    const pager=`<span class="rcount">${list.length?`${(from+1).toLocaleString()}–${Math.min(from+PER,list.length).toLocaleString()} of ${list.length.toLocaleString()} cards`:'0 cards'}</span>
    <span class="pgnums">${pages>1?`<button class="btn small" data-pg="${RPAGE-1}" ${RPAGE===1?'disabled':''} aria-label="Previous page">‹ Prev</button>${nums.map(p=>p==='…'?'<span class="pgdots">…</span>':`<button class="btn small ${p===RPAGE?'primary':''}" data-pg="${p}" ${p===RPAGE?'aria-current="page"':''}>${p}</button>`).join('')}<button class="btn small" data-pg="${RPAGE+1}" ${RPAGE===pages?'disabled':''} aria-label="Next page">Next ›</button>`:''}</span>
    <label class="pgper">Show <select data-per aria-label="Cards per page">${[25,50,100].map(n=>`<option ${n===PER?'selected':''}>${n}</option>`).join('')}</select></label>`;
    ['rpgtop','rpgbot'].forEach(id=>{const el=document.getElementById(id);el.innerHTML=pager;
      el.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{RPAGE=+b.dataset.pg;draw(id==='rpgbot')});
      el.querySelector('[data-per]').onchange=e=>{PER=+e.target.value;store.set('searchper',PER);RPAGE=1;draw()}});
    if(scroll)document.getElementById('rpgtop').scrollIntoView({block:'start'})};
  document.getElementById('rulq').oninput=e=>{RULQ=e.target.value;RPAGE=1;draw()};draw();
}

function renderErrata(){
  const E=window.EDISON_ERRATA||[];
  app.innerHTML=`<div class="pagehead"><div><h1>Errata</h1><p class="note" style="margin:4px 0 0;max-width:720px">Card text has changed since 2010. These commonly played cards work differently in Edison than their current text says. Lesson 10 explains why.</p></div></div>
    <div class="rgrid">${E.map(e=>{const r=e.id&&BYID.get(e.id);return `<div class="rcard">${r?`<img loading="lazy" src="${artURL(r)}" alt="" data-rid="${r.id}">`:'<span></span>'}<div><h3>${r?`<button type="button" data-rid="${r.id}">${esc(e.n)}</button>`:esc(e.n)}</h3>
      <div class="lbl">How it works in Edison</div><p class="rul">${esc(e.what)}</p>${e.text?`<details style="margin-top:6px"><summary class="note" style="cursor:pointer">Edison card text</summary><p class="rul" style="margin-top:4px">${esc(e.text)}</p></details>`:''}</div></div>`}).join('')}</div>${srcNote()}`;
}

/* ============ DECK BUILDER ============ */
let BS=(()=>{const s=store.get('builder',null);return s&&s.cur?s:{cur:{name:'My deck',main:[],extra:[],side:[]},saved:{}}})();
let BF=Object.assign(blankFilter(),store.get('bfilter',{}));
var deckDirty=false;
const bsave=()=>store.set('builder',BS);
const zoneName=z=>({main:'Main Deck',extra:'Extra Deck',side:'Side Deck'})[z];
function builderCount(id){const d=BS.cur;return [...d.main,...d.extra,...d.side].filter(x=>x===id).length}
function addToDeck(id,zone){
  const r=BYID.get(+id);const d=BS.cur;if(!r)return 'Unknown card.';
  if(r.b==='F')return `${r.n} is Forbidden in Edison.`;
  if(builderCount(r.id)>=copiesAllowed(r))return `You already have ${copiesAllowed(r)} ${copiesAllowed(r)===1?'copy':'copies'}, the most allowed.`;
  if(zone==='main'&&isExtraR(r))zone='extra';
  if(zone==='extra'&&!isExtraR(r))zone='main';
  const cap={main:60,extra:15,side:15}[zone];
  if(d[zone].length>=cap)return `The ${zoneName(zone)} is full (${cap} cards).`;
  d[zone].push(r.id);bsave();deckDirty=true;return `Added ${r.n} to the ${zoneName(zone)}.`;
}
function removeFromDeck(id,zone){const a=BS.cur[zone];const i=a.indexOf(id);if(i>-1){a.splice(i,1);bsave()}}
function loadIntoBuilder(d){BS.cur={name:d.name,main:[...d.main],extra:[...d.extra],side:[...d.side]};bsave()}
function deckIssues(d){
  const out=[];
  if(d.main.length<40)out.push(`The Main Deck needs at least 40 cards (it has ${d.main.length}).`);
  if(d.main.length>60)out.push('The Main Deck can have at most 60 cards.');
  if(d.extra.length>15)out.push('The Extra Deck can have at most 15 cards.');
  if(d.side.length>15)out.push('The Side Deck can have at most 15 cards.');
  const all=new Map;for(const id of [...d.main,...d.extra,...d.side])all.set(id,(all.get(id)||0)+1);
  for(const [id,n] of all){const r=BYID.get(id);if(!r)continue;
    if(r.b==='F')out.push(`${r.n} is Forbidden.`);else if(n>copiesAllowed(r))out.push(`${r.n}: ${n} copies, but only ${copiesAllowed(r)} allowed.`)}
  if(d.main.some(id=>isExtraR(BYID.get(id)||{})))out.push('Synchro and Fusion Monsters belong in the Extra Deck.');
  return out;
}
function bthumb(r,z,n){return `<button type="button" class="cthumb" data-bz="${z}" data-bid="${r.id}" aria-label="${esc(r.n)}, ${n} in ${zoneName(z)}"><img loading="lazy" src="${artURL(r)}" alt="">${r.b?`<span class="badge b-${r.b}">${r.b}</span>`:''}${n>1?`<span class="cnt">×${n}</span>`:''}${esc(r.n)}</button>`}
function renderBuilder(){
  if(!DB.length){app.innerHTML=noData();return}
  deckDirty=false;
  const d=BS.cur;const issues=deckIssues(d);
  const zone=z=>{const g=grouped(d[z]);const n=d[z].length;
    const range={main:'40 to 60',extra:'up to 15',side:'up to 15'}[z];
    const ok=z==='main'?n>=40&&n<=60:n<=15;
    const sub=z==='main'&&n?` · ${d.main.filter(id=>isMonR(BYID.get(id))).length} monsters, ${d.main.filter(id=>BYID.get(id).k==='spell').length} spells, ${d.main.filter(id=>BYID.get(id).k==='trap').length} traps`:'';
    return `<div><div class="zonehead"><h3>${zoneName(z)}</h3><span class="${ok?'okc':'badc'}">${n} (${range})${sub}</span></div>
      ${n?`<div class="cthumbs sm">${g.map(x=>bthumb(x.r,z,x.n)).join('')}</div>`:`<p class="note" style="margin:0">Empty.</p>`}</div>`};
  const savedNames=Object.keys(BS.saved).sort((a,b)=>a.localeCompare(b));
  app.innerHTML=`<div class="dhead"><h1 style="font-size:30px">Deck Builder</h1>
    <select id="bload" aria-label="Open a deck"><option value="">Open a deck…</option>
      ${savedNames.length?`<optgroup label="My saved decks">${savedNames.map(n=>`<option value="s:${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>`:''}
      <optgroup label="All Decks">${DECKS.map(x=>`<option value="d:${esc(x.name)}">${esc(x.name)}</option>`).join('')}</optgroup></select></div>
  <div class="builder">
    <section class="bpanel" aria-label="Find cards"><b>Find cards</b>${filterForm(BF,true)}<div class="rcount" id="brc" aria-live="polite" style="margin:0"></div><div class="bres" id="bres"></div></section>
    <section class="bpanel" aria-label="Your deck">
      <div class="frow"><input type="text" id="bname" value="${esc(d.name)}" aria-label="Deck name" style="flex:1;min-width:150px">
        <button class="btn small primary" id="bsave">Save</button><button class="btn small" id="bnew">New</button>${BS.saved[d.name]?'<button class="btn small" id="bdel">Delete</button>':''}</div>
      <div class="frow"><button class="btn small" id="bimp">Import</button><button class="btn small" id="bexp">Export .ydk</button><button class="btn small" id="bhand">Test hand</button><button class="btn small" id="bclr">Clear</button></div>
      <div id="bmsg" class="note" aria-live="polite"></div>
      ${issues.length?`<ul class="issues">${issues.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:`<p class="okc" style="margin:0">✓ This deck is legal for Edison.</p>`}
      ${zone('main')}${zone('extra')}${zone('side')}
    </section>
  </div>
  <p class="note">Tap + to add a card (Synchros and Fusions go to the Extra Deck) or S for the Side Deck. Tap a card's name for its text and rulings. Tap a card in your deck to move or remove it. Decks save in this browser.</p>
  ${srcNote()}`;
  const msg=t=>{document.getElementById('bmsg').textContent=t};
  const results=()=>{
    const list=searchCards(BF);const lim=80;
    document.getElementById('brc').textContent=`${list.length.toLocaleString()} card${list.length===1?'':'s'}${list.length>lim?`, showing the first ${lim}`:''}`;
    document.getElementById('bres').innerHTML=list.slice(0,lim).map(r=>`<div class="brow"><img loading="lazy" src="${artURL(r)}" alt=""><button class="bn" data-rid="${r.id}"><b>${esc(r.n)}</b><small>${r.b?`<span class="badge b-${r.b}">${r.b}</span> `:''}${esc(shortLine(r))}</small></button><button class="btn" data-add="${r.id}" aria-label="Add ${esc(r.n)} to ${isExtraR(r)?'Extra':'Main'} Deck">+</button><button class="btn" data-side="${r.id}" aria-label="Add ${esc(r.n)} to Side Deck">S</button></div>`).join('')||'<p class="note">No cards match.</p>';
  };
  bindFilters(app.querySelector('.bpanel'),BF,()=>{store.set('bfilter',BF);results()});
  results();
  const keepScroll=f=>{const el=document.getElementById('bres');const y=el?el.scrollTop:0;const wy=window.scrollY;f();renderBuilder();const el2=document.getElementById('bres');if(el2)el2.scrollTop=y;window.scrollTo(0,wy)};
  document.getElementById('bres').onclick=e=>{
    const a=e.target.closest('[data-add]'),s=e.target.closest('[data-side]');
    if(a){let m;keepScroll(()=>{m=addToDeck(+a.dataset.add,'main')});msg(m)}
    else if(s){let m;keepScroll(()=>{m=addToDeck(+s.dataset.side,'side')});msg(m)}
  };
  app.querySelectorAll('[data-bz]').forEach(b=>b.onclick=()=>zoneActions(+b.dataset.bid,b.dataset.bz));
  document.getElementById('bname').onchange=e=>{d.name=e.target.value.trim()||'My deck';bsave()};
  document.getElementById('bsave').onclick=()=>{d.name=document.getElementById('bname').value.trim()||'My deck';BS.saved[d.name]={name:d.name,main:[...d.main],extra:[...d.extra],side:[...d.side]};bsave();renderBuilder();document.getElementById('bmsg').textContent=`Saved "${d.name}".`};
  document.getElementById('bnew').onclick=()=>{if(d.main.length+d.extra.length+d.side.length&&!BS.saved[d.name]&&!confirm('Start a new deck? This one is not saved.'))return;loadIntoBuilder({name:'New deck',main:[],extra:[],side:[]});renderBuilder()};
  const del=document.getElementById('bdel');if(del)del.onclick=()=>{if(confirm(`Delete the saved deck "${d.name}"?`)){delete BS.saved[d.name];bsave();renderBuilder()}};
  document.getElementById('bclr').onclick=()=>{if(confirm('Remove every card from this deck?')){d.main=[];d.extra=[];d.side=[];bsave();renderBuilder()}};
  document.getElementById('bexp').onclick=()=>downloadText((d.name||'deck')+'.ydk',toYDK(d));
  document.getElementById('bhand').onclick=()=>testHand(d.main);
  document.getElementById('bimp').onclick=importDeck;
  document.getElementById('bload').onchange=e=>{const v=e.target.value;if(!v)return;
    const src=v.startsWith('s:')?BS.saved[v.slice(2)]:DECKS.find(x=>x.name===v.slice(2));if(src){loadIntoBuilder(src);renderBuilder()}};
}
function zoneActions(id,z){
  const r=BYID.get(id);if(!r)return;
  const other=z==='side'?(isExtraR(r)?'extra':'main'):'side';
  const btns=[['View card',()=>setTimeout(()=>showReal(id),0)],[`Add 1 more`,()=>{const m=addToDeck(id,z);if(!m.startsWith('Added'))alert(m)}],['Remove 1',()=>removeFromDeck(id,z)],[`Move 1 to the ${zoneName(other)}`,()=>{const cap={main:60,extra:15,side:15}[other];if(BS.cur[other].length>=cap){alert(`The ${zoneName(other)} is full.`);return}removeFromDeck(id,z);BS.cur[other].push(id);bsave()}],['Remove all copies',()=>{BS.cur[z]=BS.cur[z].filter(x=>x!==id);bsave()}]];
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>${esc(r.n)}</h3><div class="meta">${builderCount(id)} in this deck · ${esc(shortLine(r))}</div><div class="actions">${btns.map((b,i)=>`<button class="btn ${i===0?'primary':''}" data-a="${i}">${b[0]}</button>`).join('')}</div>`,el=>{
    el.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{const f=btns[+x.dataset.a][1];closeModal();f();if(+x.dataset.a>0)renderBuilder()});
  });
}
function importDeck(){
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>Import a deck</h3>
    <div class="meta">Paste a .ydk file (from DuelingBook, EDOPro or edisonformat.net) or a list like "3 Sangan". Or pick a .ydk file. This replaces the deck you have open.</div>
    <textarea id="impt" placeholder="#main&#10;12345678&#10;…"></textarea>
    <div class="frow" style="margin-top:8px"><input type="file" id="impf" accept=".ydk,.txt" aria-label="Pick a .ydk file"></div>
    <div class="actions"><button class="btn primary" id="impgo">Import</button></div><p class="note" id="impmsg"></p>`,el=>{
    let fname='';
    el.querySelector('#impf').onchange=e=>{const f=e.target.files[0];if(!f)return;fname=f.name.replace(/\.(ydk|txt)$/i,'');f.text().then(t=>{el.querySelector('#impt').value=t})};
    el.querySelector('#impgo').onclick=()=>{
      const {d,unknown}=parseDeck(el.querySelector('#impt').value);
      if(!d.main.length&&!d.extra.length&&!d.side.length){el.querySelector('#impmsg').textContent='No cards found. Check the text and try again.';return}
      loadIntoBuilder({name:fname||'Imported deck',...d});closeModal();renderBuilder();
      document.getElementById('bmsg').textContent=unknown.length?`Imported. ${unknown.length} line${unknown.length===1?'':'s'} not recognized (not Edison-legal or misspelled): ${unknown.slice(0,5).join(', ')}${unknown.length>5?'…':''}`:'Imported.';
    };
  });
}

/* ============ BUY A DECK (Zack, 2026-12-01: "this is amazing... like the layout of B, but also like the visuals of the
   budget/tournament/collector, lets blend the two... add a way they can search a card") ============
 Build a list (from a prebuilt or saved deck, or card by card), pick a build, and one button opens TCGplayer's Mass Entry
 with the whole list filled in; its Add to Cart puts every card in the cart at once (tested 2026-12-01). TCGplayer picks
 sellers and prices; the buyer ticks printing and condition there. Collector adds each card's first booster set in
 brackets ("1 Black Rose Dragon [CSOC]", data/sets.js from build/build_sets.py), which TCGplayer matches to that set.
 This page is the one planned exception to "no links off the site": the button opens TCGplayer on purpose. */
// data/sets.js (240 KB) and data/prices.js (100 KB) load only when this page opens; data/prints/<id % 64>.json when a
// card's print menu opens.
const buySets=()=>window.EDISON_SETS||{};
function buyLoadSets(){for(const [id,src,have] of [['setsjs','data/sets.js?v=3',window.EDISON_SETS],['pricesjs','data/prices.js?v=11',window.EDISON_PRICES]]){if(have||document.getElementById(id))continue;const sc=document.createElement('script');sc.id=id;sc.src=src;sc.onload=()=>{if(curKey()==='buy')renderBuy()};document.head.appendChild(sc)}}
// Estimated prices (data/prices.js, build/build_prices.py from tcgcsv.com's daily TCGplayer export): [budget, tournament, collector?].
const buyPrice=(id,tier)=>{const P=(window.EDISON_PRICES||{}).p||{};const a=P[id];if(!a)return null;return tier==='budget'?a[0]:tier==='collector'?(a[2]!=null?a[2]:a[1]):a[1]};
// A print the buyer picked for one card (Zack, 2026-12-01: "change the rarity... of each card individually... the build tile just
// acts as a baseline"): [TCGplayer product name, set code, set name, rarity, unlimited, 1st edition, lowest listing].
const prPrice=(pr,tier)=>{const m=[pr[4],pr[5]].filter(x=>x!=null);const best=m.length?Math.min(...m):pr[6];
  // A print's old market price can sit far under its cheapest copy for sale (Heavy Storm: $0.10 market, $3 lowest), so
  // Tournament never goes under the cheapest copy for sale.
  // Budget leaves out Heavily Played and Damaged copies (Zack, 2026-12-02). The price data has no condition split, so Budget
  // is halfway between the cheapest copy (often HP or Damaged) and the market price: a real Blackwing cart with NM, LP and
  // MP ticked came to $96.60 after Optimize; halfway gave $93.50, the cheapest copy $77.31.
  return tier==='budget'?(pr[6]!=null&&best!=null?(pr[6]+best)/2:(pr[6]??best)):tier==='collector'?(pr[5]??pr[4]??pr[6]):(best!=null&&pr[6]!=null?Math.max(best,pr[6]):best??pr[6])};
// "Best price, any print" sends the print our price comes from, by its set code (Zack, 2026-12-01: "the price/qty on our deck
// list page hits their cart at the same price or close"): a name alone let TCGplayer fill Blackwing Armed Wing with a $95 print
// when commons were $0.30. Budget and Tournament each pick their own cheapest print; Collector keeps the original set.
const PRINTSD={};
// Rarity tiers, flashiest first (Zack, 2026-12-02: Tournament is "the highest rarity that is on TCG Player, but at the lowest
// price"; Budget is the low rarities: commons, rares, supers). The Tournament cap is the player's ("maybe the default is $10
// cap, but maybe they want to do 20 or 30"): each card gets its flashiest modern print at or under it.
const RTIER=[/Starlight/,/Ghost/,/Quarter Century/,/Platinum Secret/,/Prismatic (Secret|Ultimate|Collector)/,/Pharaoh/,/Secret/,/Ultimate/,/Gold/,/Ultra/];
const rtier=r=>{const i=RTIER.findIndex(x=>x.test(r||''));return i<0?99:i};
const HIRAR=/Ultra|Secret|Ultimate|Gold|Ghost|Starlight|Platinum|Collector|Pharaoh/i;
const CAPS=[5,10,15,20,25,30,0];
// Fine-tune (Zack, 2026-12-02, step 3 of Build & buy): the buyer's rarity picks, per build. A print counts when its rarity
// is in a ticked group; a card with no print in them falls back to the old pick.
const RGROUPS=[['common','Common','#d9d4cc'],['rare','Rare','linear-gradient(135deg,#ecebef,#b9bcc7)'],['super','Super Rare','linear-gradient(135deg,#9fd0ff,#e6f3ff,#7fb6ef)'],['ultra','Ultra Rare','linear-gradient(135deg,#f6d77a,#fff3c4,#d9a93a)'],
  ['secret','Secret Rare','linear-gradient(135deg,#ffb3c7,#b3f0ff,#d6b3ff,#fff2a8)'],['qc','Quarter Century Secret Rare','linear-gradient(135deg,#c9a24a,#fff,#c0c0c8)'],['star','Starlight Rare','linear-gradient(135deg,#fff,#b3e5ff,#ffc2f0,#fff7b3,#fff)'],['foil','Other foils','linear-gradient(135deg,#d6d6d6,#fff,#c4c4c4)']];
const rgroup=r=>{r=r||'';return /Quarter Century/.test(r)?'qc':/Starlight/.test(r)?'star':/Secret/.test(r)?'secret':/Ultra/.test(r)?'ultra':/^Super Rare$/.test(r)?'super':/^Rare$/.test(r)?'rare':/^Common$|Short Print|Technology Common/.test(r)?'common':'foil'};
// how flashy a print is, lower is flashier: the high-rarity tiers, then Super, Rare, the rest
const lrank=r=>{const t=rtier(r);return t<99?t:/Super/.test(r||'')?10:/^Rare$/.test(r||'')?11:12};
const YEAR=2010;
const RORDER=['star','qc','secret','ultra','foil','super','rare','common'];
// Budget keeps every rarity on (Zack, 2026-12-02: "all rarities can be there"): it takes the cheapest copy anyway
const RDEF={budget:RGROUPS.map(g=>g[0]),tournament:['ultra','secret','qc','star','foil'],collector:RGROUPS.map(g=>g[0])};
const CONDS=[['NM','Near Mint'],['LP','Lightly Played'],['MP','Moderately Played'],['HP','Heavily Played'],['DMG','Damaged']];
const CDEF={budget:['LP','MP'],tournament:['NM'],collector:['NM']};
const rarOf=t=>{const a=BUY.rar&&BUY.rar[t];return Array.isArray(a)&&a.length?a:RDEF[t]};
const condOf=t=>{const a=BUY.cond&&BUY.cond[t];return Array.isArray(a)&&a.length?a:CDEF[t]};
const defPrint=(id,tier)=>{const b=PRINTSD[id%64];const rows=b&&b[id];if(!rows||!rows.length)return null;
  const ok=new Set(rarOf(tier)),allow=pr=>ok.has(rgroup(pr[3]));
  const cand=rows.filter(pr=>pr[1]&&prPrice(pr,tier)!=null),cheap=(a,b)=>prPrice(a,tier)-prPrice(b,tier),first=(xs,f)=>xs.slice().sort(f)[0]||null;
  const s=buySets()[id],orig=s?String(s[0]).toUpperCase():null;
  // Collector: TCGplayer's own product in the card's original set (its spelling can differ: "Big Shield Guardna"); none = any print
  // Collector has two kinds (Zack, 2026-12-02: "some high rarities that aren't original print and first edition... separate"):
  // Original 1st Edition (the original set's print) or Rarest prints (the flashiest print from any set, Starlight, Quarter
  // Century and the like, up to the Collector cap)
  if(tier==='collector'){if(BUY.cmode==='rare'){const ok2=cand.filter(allow),cc=BUY.ccap;return first(ok2.filter(pr=>!cc||prPrice(pr,tier)<=cc),(a,b)=>lrank(a[3])-lrank(b[3])||cheap(a,b))||first(ok2,cheap)||first(cand,cheap)}
    if(!orig)return null;const o=cand.filter(pr=>pr[1]===orig);return first(o.filter(allow),cheap)||first(o,cheap)}
  // Budget: the cheapest print, usually a common or a mass reprint. Tournament: the highest rarity under the cap, leaving out the card's original
  // set (that's Collector); nothing under the cap = the cheapest high rarity; none at all = the cheapest print.
  if(tier==='budget')return first(cand.filter(allow),cheap)||first(cand,cheap);
  const cap=BUY.cap,modern=cand.filter(pr=>pr[1]!==orig&&allow(pr));
  return first(modern.filter(pr=>!cap||prPrice(pr,tier)<=cap),(a,b)=>lrank(a[3])-lrank(b[3])||cheap(a,b))||first(modern,cheap)||first(cand,cheap)};
// The deck max (Zack, 2026-12-02: "Is there a way they can do a max budget?"): every card starts at its cheapest print in the
// ticked rarities, then the cheapest step up in flashiness is bought, over and over, until the next one would pass the max. A
// card never goes past its normal pick (the cap still holds). Tournament and Collector only.
function ftLadders(tier){
  const act=buyActive(tier);const key=[tier,BUY.cap,BUY.cmode,BUY.ccap,rarOf(tier).join(),act.map(x=>x.it.id+'x'+x.it.n+(x.it.pr?'p':'')).join(','),Object.keys(PRINTSD).length].join('|');
  if(ftLadders.k===key)return ftLadders.v;
  const ok=new Set(rarOf(tier)),allow=pr=>ok.has(rgroup(pr[3])),out=[];
  for(const {it} of act){
    if(it.pr||!buyOK(it.id)){const p=it.pr?condPrice(it.pr,tier):null;out.push({it,steps:[{pr:it.pr||null,p:p==null?0:p}]});continue}
    const top=defPrint(it.id,tier),b=PRINTSD[it.id%64],rows=(b&&b[it.id])||[];
    if(!top){const p=buyPrice(it.id,tier);out.push({it,steps:[{pr:null,p:p==null?0:p}]});continue}
    const tp=prPrice(top,tier),cand=rows.filter(pr=>pr[1]&&prPrice(pr,tier)!=null&&allow(pr)&&prPrice(pr,tier)<=tp);
    let floor=cand.slice().sort((a,b)=>prPrice(a,tier)-prPrice(b,tier))[0]||top;const steps=[{pr:floor,p:condPrice(floor,tier)}];
    if(tier==='collector'&&BUY.cmode!=='rare'){if(floor!==top)steps.push({pr:top,p:condPrice(top,tier)})}
    else{let r=lrank(floor[3]);for(let k=r-1;k>=lrank(top[3]);k--){const at=cand.filter(pr=>lrank(pr[3])===k).sort((a,b)=>prPrice(a,tier)-prPrice(b,tier))[0];if(at){steps.push({pr:at,p:condPrice(at,tier)})}}
      if(steps[steps.length-1].pr!==top)steps.push({pr:top,p:condPrice(top,tier)})}
    out.push({it,steps})}
  const its=act.map(x=>x.it),shipOf=c=>buyShip(its,c),cards=f=>out.reduce((t,l)=>t+f(l)*l.it.n,0),fc=cards(l=>l.steps[0].p),tc=cards(l=>l.steps[l.steps.length-1].p);
  const v={lines:out,shipOf,floorCards:fc,floor:fc+shipOf(fc),top:tc+shipOf(tc)};
  ftLadders.k=key;ftLadders.v=v;return v}
function ftPlan(tier){
  if(!BUY.max||tier==='budget'||!BUY.items.length)return null;
  const L=ftLadders(tier);const key=ftLadders.k+'|'+BUY.max;if(ftPlan.k===key)return ftPlan.v;
  const cur=L.lines.map(()=>0);let cards=L.floorCards;
  for(;;){let best=-1,bd=Infinity;L.lines.forEach((l,i)=>{if(cur[i]>=l.steps.length-1)return;const d=(l.steps[cur[i]+1].p-l.steps[cur[i]].p)*l.it.n;if(cards+d+L.shipOf(cards+d)<=BUY.max+1e-9&&d<bd){bd=d;best=i}});
    if(best<0)break;cur[best]++;cards+=bd}
  const total=cards+L.shipOf(cards);
  const m=new Map;let atTop=0,n=0;L.lines.forEach((l,i)=>{const st=l.steps[cur[i]];if(st.pr)m.set(l.it.id,st.pr);n+=l.it.n;if(cur[i]===l.steps.length-1)atTop+=l.it.n});
  const v={m,total,atTop,n,floor:L.floor,top:L.top,under:BUY.max<L.floor-1e-9};ftPlan.k=key;ftPlan.v=v;return v}
// The print a deck row uses: the buyer's own pick, else the deck max's, else the build's
const pickPrint=(it,tier)=>{if(it.pr)return it.pr;const pl=ftPlan(tier);if(pl&&pl.m.has(it.id))return pl.m.get(it.id);return defPrint(it.id,tier)};
// The price we show follows the condition boxes (Zack, 2026-12-02: a Tournament cart with NM, LP and MP ticked came to $192 of
// cards against our $235): with played copies allowed, Tournament is priced at the print's cheapest copy for sale, which is
// what Optimize finds (that cart: $192 of cards and $7.45 shipping; this now gives $198 and $6). Budget already is; Collector stays on Near Mint.
const playedOK=tier=>tier==='tournament'&&condOf('tournament').some(c=>c!=='NM');
const condPrice=(pr,tier)=>playedOK(tier)?(pr[6]!=null?pr[6]:prPrice(pr,'budget')):prPrice(pr,tier);
const itemPrice=(it,tier)=>{if(it.pr)return condPrice(it.pr,tier);const d=pickPrint(it,tier);return d?condPrice(d,tier):buyPrice(it.id,tier)};
const buyTotal=(items,tier)=>{let t=0,miss=0;for(const it of items){const p=itemPrice(it,tier);if(p==null)miss+=it.n;else t+=p*it.n}return {t,miss}};
// Estimated shipping (Zack, 2026-12-01: "add an estimated shipping cost to our total"): TCGplayer sellers charge about $0.99 a
// package, and in a real optimized cart (Blackwing, Any Seller, 2026-12-01) 34 different cards came from 21 sellers ($20.88).
// About 0.65 sellers per different card at $1.02 each, from two optimized Blackwing carts (21 and 23 packages for 34 cards)
// Shipping by order size (Zack, 2026-12-02): about 0.65 seller packages per different card, and what a package costs depends on
// what's in it. Sellers charge about $1 on small orders but often ship bigger ones free: two Blackwing carts of ~$4.80 a
// package paid about $1 each (21 for $20.88); a Goat Control cart of ~$8.70 a package paid $0.34 each (22 for $7.45).
// Pass the card total, or a build to price the cards with.
const buyShip=(items,v)=>{const k=new Set(items.map(it=>it.id)).size;if(!k)return 0;const pk=Math.max(1,Math.round(k*0.65));
  const val=typeof v==='number'?v:buyTotal(items,v||BUY.tier).t,avg=val/pk;return pk*(avg<5?1.02:avg<8?0.6:0.34)};
const fmtDate=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const money=n=>'$'+n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const PRINTS={};
async function buyPrints(id){const b=id%64;if(!PRINTS[b])PRINTS[b]=fetch(`data/prints/${b}.json?v=6`).then(r=>r.json()).catch(()=>({})).then(j=>(PRINTSD[b]=j));return (await PRINTS[b])[id]||[]}
// Load the print lists for every card in the deck, then redraw once so prices and the link use them.
function buyPrefetch(){const need=[...new Set(BUY.items.map(x=>x.id%64))].filter(b=>!PRINTS[b]);if(!need.length)return;
  Promise.all(need.map(b=>buyPrints(b))).then(()=>{if(curKey()==='buy')renderBuy()})}
// The list starts empty on every visit (Zack, 2026-12-01: "upon open it should be blank"); only the build choice is remembered.
let BUY=(()=>{const st=store.get('buy',{});return {items:[],from:'',src:'',edited:false,tier:st.tier||'tournament',cap:CAPS.includes(st.cap)?st.cap:10,cmode:st.cmode==='rare'?'rare':'orig',ccap:CAPS.includes(st.ccap)?st.ccap:0,rar:st.rv===2&&st.rar||{},cond:st.cond||{},max:null,ft:false}})();
const buysave=()=>store.set('buy',{tier:BUY.tier,cap:BUY.cap,cmode:BUY.cmode,ccap:BUY.ccap,rar:BUY.rar,rv:2,cond:BUY.cond});
const BUYTIERS=[
  {id:'budget',name:'Budget',tag:'Play it for less',lines:['The cheapest copy of every card, usually commons and reprints, Lightly or Moderately Played','Staple Extra Deck monsters only'],
   tip:'Tip: on TCGplayer, tick Lightly Played and Moderately Played to keep the cost down.',pick:r=>r.k==='spell'||r.k==='trap'},
  {id:'tournament',name:'Tournament',tag:'Bling it out',lines:['The flashiest modern print of every card, up to your price cap','Near Mint, ready to sleeve'],
   tip:'Tip: Near Mint is the usual pick for tournament play.',pick:r=>isMonR(r)&&!isExtraR(r)},
  {id:'collector',name:'Collector',tag:'Original or rarest',lines:['The original 2010 1st Edition of every card','Or the rarest prints, like Starlight and Quarter Century (pick in Fine-tune)'],
   tip:'Tip: on TCGplayer, tick only 1st Edition under Printing.',pick:isExtraR}];
function buyCount(){return BUY.items.reduce((s,x)=>s+x.n,0)}
// z: 'm' for the Main and Extra Deck, 's' for the Side Deck (Zack, 2026-12-01: "separate the side deck from the main deck").
function buyAdd(id,n=1,z='m'){const r=BYID.get(+id);if(!r)return;const it=BUY.items.find(x=>x.id===r.id&&x.z===z);if(it)it.n=Math.min(9,it.n+n);else BUY.items.push({id:r.id,n:Math.min(9,n),pr:null,z});buysave()}
const bkey=it=>it.z+it.id,bfind=k=>BUY.items.find(x=>bkey(x)===k);
function buyLoad(ids,from,src){BUY.items=[];for(const id of ids)buyAdd(id);BUY.from=from;BUY.src=src||(from?'d:'+from:'');BUY.edited=false;BUY.max=null;BUY.picked=false;BUY.imp=null;buysave()}
// Import a deck (Zack, 2026-12-11: "is it possible to allow someone to import a deck file to their cart?"; TCGplayer has no
// deck-file import, its Mass Entry only takes typed names). Reads a .ydk file (YGOPro, EDOPro, DuelingBook and our game:
// passcodes under #main, #extra, !side), a ydke:// code, or a plain list ("3 Pot of Greed", "Pot of Greed x3", "Side Deck"
// headings), all on this page, nothing uploaded. Cards not in Edison's card list are named under the picker and left out.
function buyParseDeck(txt){
  const out=[],miss=[];txt=String(txt||'').replace(/^﻿/,'');
  const add=(id,n,z)=>{const r=BYID.get(id);if(r&&r.k!=='token'){const o=out.find(x=>x.id===r.id&&x.z===z);if(o)o.n+=n;else out.push({id:r.id,n,z})}else miss.push('card number '+id)};
  const yk=txt.match(/ydke:\/\/([A-Za-z0-9+/=]*)!([A-Za-z0-9+/=]*)!([A-Za-z0-9+/=]*)!?/);
  if(yk){[1,2,3].forEach(i=>{let b;try{b=atob(yk[i])}catch(e){return}for(let j=0;j+3<b.length;j+=4)add((b.charCodeAt(j)|b.charCodeAt(j+1)<<8|b.charCodeAt(j+2)<<16|b.charCodeAt(j+3)<<24)>>>0,1,i===3?'s':'m')});return {out,miss,kind:'code'}}
  const lines=txt.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const nums=lines.filter(l=>!/^[#!]/.test(l));
  if(nums.length&&nums.every(l=>/^\d{3,9}$/.test(l))){let z='m';for(const l of lines){if(/^!side/i.test(l))z='s';else if(/^#(main|extra)/i.test(l))z='m';else if(/^\d+$/.test(l))add(+l,1,z)}return {out,miss,kind:'ydk'}}
  if(!window.__byLow){window.__byLow=new Map();for(const r of DB)__byLow.set(r.n.toLowerCase().replace(/[^a-z0-9]/g,''),r)}
  let z='m';
  for(let l of lines){
    const h=l.replace(/[:\-=*#]+/g,' ').trim().toLowerCase();
    if(/^side( deck)?( \(?\d+\)?)?$/.test(h)){z='s';continue}
    if(/^(main|extra)( deck)?( \(?\d+\)?)?$/.test(h)||/^(monsters?|spells?|traps?)( cards?)?( \(?\d+\)?)?$/.test(h)){z='m';continue}
    let n=1,m=l.match(/^(\d{1,2})\s*[xX×]?\s+(.+)$/)||l.match(/^(\d{1,2})[xX×](.+)$/);
    if(m){n=+m[1];l=m[2]}else if((m=l.match(/^(.+?)\s*[xX×]\s*(\d{1,2})$/))){n=+m[2];l=m[1]}
    if(/^\d{3,9}$/.test(l)){add(+l,n,z);continue}
    const r=__byLow.get(l.toLowerCase().replace(/\s*\([^)]*\)\s*$/,'').replace(/[^a-z0-9]/g,''))||__byLow.get(l.toLowerCase().replace(/[^a-z0-9]/g,''));
    if(r)add(r.id,n,z);else miss.push(l)}
  return {out,miss,kind:'list'}}
function buyImport(txt,label){
  const p=buyParseDeck(txt);
  if(!p.out.length){BUY.imp={err:true,miss:p.miss.slice(0,12),more:Math.max(0,p.miss.length-12)};renderBuy();return}
  if(BUY.items.length&&BUY.edited&&!confirmReplace())return;
  BUY.items=[];for(const x of p.out)buyAdd(x.id,x.n,x.z);
  BUY.from='';BUY.src='i:'+(label||'Imported deck');BUY.edited=false;BUY.max=null;BUY.picked=false;buysave();
  BUY.imp={n:p.out.reduce((s,x)=>s+x.n,0),miss:p.miss.slice(0,12),more:Math.max(0,p.miss.length-12)};BUY.impOpen=false;
  BUY.dealAt=performance.now();renderBuy()}
function buyImpHTML(){
  const m=BUY.imp,cnt=m&&!m.err?`<p class="bimpok">Imported ${m.n} ${m.n===1?'card':'cards'}${BUY.src[0]==='i'?' from '+esc(BUY.src.slice(2)):''}.</p>`:'';
  const miss=m&&m.miss.length?`<p class="bimpmiss">${m.err?'No Edison cards found in that deck.':`Left out ${m.miss.length+m.more===1?"1 card that isn't":(m.miss.length+m.more)+" cards that aren't"} in Edison's card list:`}${m.miss.length?' <span>'+m.miss.map(esc).join(', ')+(m.more?`, and ${m.more} more`:'')+'</span>':''}</p>`:m&&m.err?'<p class="bimpmiss">No cards found. Try a .ydk file, a ydke:// code, or one card per line like "3 Pot of Greed".</p>':'';
  return `<div class="bimp"><span class="bimpor">or</span><button type="button" class="bimpbtn" id="bimpfile">Import a deck file</button><button type="button" class="linkish" id="bimppaste" aria-expanded="${!!BUY.impOpen}">Paste a list</button><input type="file" id="bimpin" accept=".ydk,.txt,text/plain" hidden></div>
   ${BUY.impOpen?`<div class="bimpbox"><label for="bimpta">Paste a deck list, a .ydk file's text, or a ydke:// code</label><textarea id="bimpta" rows="6" placeholder="3 Blackwing - Gale the Whirlwind&#10;2 Blackwing - Shura the Blue Flame&#10;Side Deck&#10;2 Royal Decree"></textarea><div class="bimpacts"><button type="button" class="bimpbtn pri" id="bimpgo">Import</button><button type="button" class="linkish" id="bimpx">Cancel</button></div></div>`:''}
   ${cnt}${miss}`}
// TCGplayer spells a few names differently; one unknown line stops its whole Add to Cart. Every card in the 55 decks was
// checked against Mass Entry on 2026-12-01 (plain and Collector); these were the only names it didn't know.
// TCGplayer's name for a card: build_prices.py matches names TCGplayer writes differently ("A" Cell, no "(Archfiend)") and ships them in prices.js as n
const tcgName=r=>((window.EDISON_PRICES||{}).n||{})[r.id]||TCGNAME[r.n]||r.n;
const TCGNAME={'Stardust Dragon Assault Mode':'Stardust Dragon/Assault Mode','B. Skull Dragon (Archfiend)':'B. Skull Dragon','Flying Kamakiri 1':'Flying Kamakiri #1'};
const KORD=r=>r.k==='spell'?2:r.k==='trap'?3:isExtraR(r)?4:1;
const buyItems=()=>BUY.items.map(it=>({it,r:BYID.get(it.id)})).filter(x=>x.r).sort((a,b)=>KORD(a.r)-KORD(b.r)||a.r.n.localeCompare(b.r.n));
// Budget buys only the staple Extra Deck monsters (Zack, 2026-12-02: "in the budget deck we only include the extra deck
// staples... tournament can have the full extra deck"); "Include the full Extra Deck" turns the rest back on.
const BUDGETX=new Set(['Stardust Dragon','Black Rose Dragon','Brionac, Dragon of the Ice Barrier','Goyo Guardian','Colossal Fighter','Ally of Justice Catastor','Chimeratech Fortress Dragon','Thought Ruler Archfiend','Red Dragon Archfiend']);
const buySkip=(it,r,tier)=>tier==='budget'&&!BUY.fullx&&it.z!=='s'&&isExtraR(r)&&!BUDGETX.has(r.n);
const buyActive=(tier=BUY.tier)=>buyItems().filter(({it,r})=>!buySkip(it,r,tier));
// Cards TCGplayer doesn't sell (no listing we can match, 2026-12-02: Muko, Teva...) stay off the cart: one line it can't
// find stops the whole Add to Cart.
const buyOK=id=>!window.EDISON_PRICES||!!(window.EDISON_PRICES.p||{})[id];
function buyURL(){
  const col=BUY.tier==='collector';
  // A picked print goes in by TCGplayer's own product name and set code ("1 Black Rose Dragon (Ghost Rare) [CSOC]", tested).
  // The same card in the Main and Side Deck goes in as one line.
  const m=new Map;for(const {it,r} of buyActive()){if(!buyOK(r.id))continue;const dp=pickPrint(it,BUY.tier);const t=dp?`${dp[0]} [${dp[1]}]`:tcgName(r);m.set(t,(m.get(t)||0)+it.n)}
  return tcgOut('https://www.tcgplayer.com/massentry?productline=YuGiOh&c='+[...m].map(([t,n])=>encodeURIComponent(`${n} ${t}`)).join('||'));
}
// The deck picker (Zack, 2026-12-01: mock-up A): our own list, so the price sits in its own column on phones and desktops
// alike (a native dropdown crams it into the name). Your saved decks first, then each tier.
// The cheapest build of a deck with estimated shipping, the same total as the Budget tile (Zack, 2026-12-02)
// Price box on every deck and card page (website-dev, 2026-12-11, Zack: "Yes, both", on the mock-up in
// design/mockups/buy-tour-2026-12-11/shots/price-mock-*). Prices come from data/cost.js (build/build_market.mjs, refreshed with
// the daily prices): each card's Budget, Tournament and Collector price, the marketplace's and Build & buy's default prints.
// A deck adds up its Main and Extra Deck the way Build & buy's tiles do, with the same shipping estimate.
const COST=()=>window.EDISON_COST;
function loadCost(){if(COST()||window.__costLoading)return;window.__costLoading=1;const s=document.createElement('script');s.src='data/cost.js?v='+new Date().toISOString().slice(0,10);
  s.onload=()=>{const b=document.getElementById('pbx');if(b&&b.dataset.k===curKey()){const h=b.dataset.kind==='deck'?deckCostBox(window.__pbxDeck):cardCostBox(+b.dataset.id);if(h)b.outerHTML=h;wirePbx()}if(curKey()==='buy')renderBuy()};document.head.appendChild(s)}
function deckCost(main,extra){const C=COST();if(!C)return null;const tot=(ids,t)=>{let v=0,n=0;for(const id of ids){const p=(C.p[id]||[])[t];if(p!=null){v+=p;n++}}return n?v+buyShip(ids.map(id=>({id})),v):null};
  const all=[...main,...extra],bud=[...main,...extra.filter(id=>{if(!BUDGETX)return true;const r=BYID.get(id);return r&&BUDGETX.has(r.n)})];
  return [tot(bud,0),tot(all,1),tot(all,2)]}
const pbxDate=()=>fmtDate(COST().date);
function deckCostBox(o){window.__pbxDeck=o;const c=deckCost(o.main||[],o.extra||[]);if(!c||c[0]==null){loadCost();return `<div class="pbx" id="pbx" data-kind="deck" data-k="${esc(curKey())}" hidden></div>`}
  const row=(n,v,w,sub)=>v==null?'':`<div class="pbr"><span>${n}</span><b>${w} ${money(v)}</b><small>${sub}</small></div>`;
  return `<div class="pbx" id="pbx" data-kind="deck" data-k="${esc(curKey())}"><h4>What this deck costs<span>${pbxDate()}</span></h4>${row('Budget',c[0],'from','Cheapest copy of every card, with shipping')}${row('Tournament',c[1],'about','Near Mint modern prints')}${row('Collector',c[2],'about','Original 2010 prints')}<a class="btn small primary" id="pbxbuy" href="${keyToPath('buy')}">Build &amp; buy this deck</a></div>`}
function cardCostBox(id){const C=COST();if(!C){loadCost();return `<div class="pbx" id="pbx" data-kind="card" data-id="${id}" data-k="${esc(curKey())}" hidden></div>`}const p=C.p[id];if(!p||p[0]==null)return '';
  const row=(n,v,sub)=>v==null?'':`<div class="pbr"><span>${n}</span><b>${money(v)}</b>${sub?`<small>${sub}</small>`:''}</div>`;
  return `<div class="pbx pbxc" id="pbx" data-kind="card" data-id="${id}" data-k="${esc(curKey())}"><h4>Price on TCGplayer<span>${pbxDate()}</span></h4>${row('Cheapest copy',p[0],'Lightly or Moderately Played')}${row('Near Mint modern print',p[1])}${row('Original 2010 print',p[2])}</div>`}
function wirePbx(){const b=document.getElementById('pbxbuy');if(b&&window.__pbxDeck)b.onclick=e=>{e.preventDefault();const o=window.__pbxDeck;buyLoad([...o.main,...(o.extra||[])],o.title||o.name||'');BUY.dealAt=performance.now();go('buy')}}
function deckLow(d){if(!window.EDISON_PRICES||!d)return null;let t=0;const ids=[...d.main,...d.extra.filter(id=>{const r=BYID.get(id);return r&&BUDGETX.has(r.n)})];for(const id of ids){const p=buyPrice(id,'budget');if(p!=null)t+=p}return t?t+buyShip(ids.map(id=>({id})),t):null}
// Every deck and what it costs (website-dev, 2026-12-11, Zack: "lets get these pages crushing on seo and search"): a plain,
// crawlable list under the builder, each deck's cheapest shipped build with a link to its deck page and a Build & buy key.
// The same list goes to search engines as an ItemList (window.__PAGELD, read by build/prerender.mjs).
function buySeoHTML(){
  loadCost();if(!window.EDISON_PRICES)return '';
  const rows=TIERS.map(([tag,title])=>{const ds=DECKS.filter(d=>d.tier===tag).map(d=>({d,lo:(deckCost(d.main,d.extra||[])||[])[0]||deckLow(d)})).filter(x=>x.lo);if(!ds.length)return '';
    return `<h3>${title}</h3><ul class="bseol">${ds.map(({d,lo})=>{const c=coverCard(d);return `<li>${c?`<span class="artcrop"><img loading="lazy" src="${artURL(c)}" alt=""></span>`:'<span></span>'}<a href="${keyToPath('deck-'+encodeURIComponent(d.name))}">${esc(d.name)}</a><span class="bseop">from <b>${money(lo)}</b></span><button type="button" class="bimpbtn" data-bseo="${esc(d.name)}" aria-label="Build and buy ${esc(d.name)}">Build &amp; buy</button></li>`}).join('')}</ul>`}).join('');
  window.__PAGELD=JSON.stringify({'@context':'https://schema.org','@type':'ItemList',name:'Edison Yu-Gi-Oh! decks and what they cost',itemListElement:DECKS.filter(d=>deckLow(d)).map((d,i)=>({'@type':'ListItem',position:i+1,name:d.name+' deck',url:SITE+keyToPath('deck-'+encodeURIComponent(d.name))}))});
  return `<section class="bpanel bseo"><h2 style="margin-bottom:4px">Every Edison deck and what it costs</h2><p class="note" style="margin:0">The cheapest Budget build of each deck, with shipping, at TCGplayer prices of ${fmtDate(window.EDISON_PRICES.date)}. Tap Build &amp; buy to load a deck above and see every build.</p>${rows}</section>`}
function deckPickHTML(){
  const savedNames=Object.keys(BS.saved).sort((a,b)=>a.localeCompare(b));
  const opt=(src,d,name)=>{const c=coverCard(d),lo=deckLow(d);return `<button type="button" role="option" class="dopt${BUY.src===src?' on':''}" data-src="${esc(src)}" aria-selected="${BUY.src===src}">
    ${c?`<span class="artcrop dart"><img loading="lazy" src="${artURL(c)}" alt=""></span>`:'<span></span>'}<b>${esc(name)}</b><span class="dpr">${lo!=null?`${money(lo)}<small>as low as<br>shipped</small>`:''}</span></button>`};
  const cur=BUY.src?BUY.src.slice(2):'';
  return `<div class="dpick"><button type="button" class="dpbtn" id="dpbtn" aria-haspopup="listbox" aria-expanded="false"><span${cur?'':' class="ph"'}>${cur?esc(cur):'Pick a deck…'}</span><i aria-hidden="true">▾</i></button>
    <div class="dpop" id="dpop" role="listbox" aria-label="Decks" hidden>
      ${savedNames.length?`<div class="dgrp">My decks</div>${savedNames.map(x=>opt('s:'+x,BS.saved[x],x)).join('')}`:''}
      ${TIERS.map(([tag,title])=>{const ds=DECKS.filter(d=>d.tier===tag);return ds.length?`<div class="dgrp">${title}</div>${ds.map(d=>opt('d:'+d.name,d,d.name)).join('')}`:''}).join('')}
    </div></div>`;
}
const condText=()=>{const n=condOf(BUY.tier).map(c=>(CONDS.find(x=>x[0]===c)||[])[1]).filter(Boolean);return n.length>1?n.slice(0,-1).join(', ')+' and '+n[n.length-1]:n[0]||'Near Mint'};
// Step 3, Fine-tune (Zack, 2026-12-02: option B, a one-line summary with Change, in style E: the cap slider, rarity swatches,
// one row of conditions, plus "Keep my deck under"). It only shows what fits the picked build.
function ftHTML(){
  const t=BUY.tier,rs=rarOf(t),cs=condOf(t),ci=CAPS.indexOf(BUY.cap),n=BUY.items.length,L=n&&t!=='budget'?ftLadders(t):null,pl=ftPlan(t);
  const rsum=rs.length===RGROUPS.length?'All rarities':rs.slice().sort().join()===RDEF.tournament.slice().sort().join()?'Ultra and up':rs.slice().sort().join()===RDEF.budget.slice().sort().join()?'Up to Ultra':rs.length===1?RGROUPS.find(g=>g[0]===rs[0])[1]+' only':`${rs.length} rarities`;
  const csum=cs.length<=2?cs.map(c=>(CONDS.find(x=>x[0]===c)||[])[1]).join(' or '):cs.join(', ');
  const sum=[t==='tournament'?(BUY.cap?`Up to $${BUY.cap} a card`:'No price cap'):t==='collector'?(BUY.cmode==='rare'?(BUY.ccap?`Rarest prints up to $${BUY.ccap} a card`:'Rarest prints, no cap'):'Original 1st Editions'):'Cheapest copy',BUY.max&&t!=='budget'?`deck under $${BUY.max}`:'',rsum,csum].filter(Boolean);
  const head=`<div class="bfthd"><span class="bstepn">3</span><div class="bftt"><h2>Fine-tune <small>Optional</small></h2><div class="bftsum"><b>${esc(sum[0])}${sum.length>3?' · '+esc(sum[1]):''}</b> · ${esc(sum.slice(sum.length>3?2:1).join(' · '))}</div></div>${BUY.ft?'':'<button type="button" class="btn small" id="ftopen" aria-expanded="false">Change ▾</button>'}</div>`;
  if(!BUY.ft)return `<section class="bpanel bft">${head}</section>`;
  const qp=L?(()=>{const lo=L.floor,hi=L.top;if(hi-lo<20)return [];const step=hi-lo>400?50:hi-lo>120?25:10;return [...new Set([.25,.5,.75,.95].map(f=>Math.round((lo+(hi-lo)*f)/step)*step))].filter(v=>v>lo&&v<hi)})():[];
  // the price slider (Zack, 2026-12-02: "feel more like an actual slider", stops every $5 to $30 then No cap)
  const slider=(id,label,val,hint)=>{const k=Math.max(0,CAPS.indexOf(val));return `<div class="bftf"><div class="bftlb">${label}<em id="${id}v">${val?'$'+val+' a card':'No cap'}</em></div>
      <input type="range" id="${id}" class="bftrange" min="0" max="${CAPS.length-1}" step="0.01" value="${k}" aria-label="${label}" aria-valuetext="${val?'$'+val+' a card':'No cap'}"><div class="bftticks">${CAPS.map(c=>`<span${c===val?' class="on"':''}>${c?'$'+c:'No cap'}</span>`).join('')}</div>
      <p class="bfthint">${hint}</p></div>`};
  const kind=t==='collector'?`<div class="bftf"><div class="bftlb">Which prints</div><div class="bftseg" role="radiogroup" aria-label="Which prints">
      <button type="button" role="radio" aria-checked="${BUY.cmode!=='rare'}" data-cm="orig"><b>Original 1st Edition</b><small>Each card's first print, the way it was in ${YEAR}</small></button>
      <button type="button" role="radio" aria-checked="${BUY.cmode==='rare'}" data-cm="rare"><b>Rarest prints</b><small>The flashiest print from any set: Starlight, Quarter Century, Secret...</small></button></div></div>`:'';
  const cap=t==='tournament'?slider('ftcap','Highest rarity up to',BUY.cap,'Each card gets its flashiest modern print at or under this price.')
    :t==='collector'&&BUY.cmode==='rare'?slider('ftccap','Rarest print up to',BUY.ccap,'Each card gets its rarest print at or under this price.'):'';
  const max=t!=='budget'?`<div class="bftf"><div class="bftlb"><label for="ftmax">Keep my deck under</label> <small>optional</small></div>
      <div class="bftmax"><span class="bftin"><b>$</b><input type="number" id="ftmax" inputmode="numeric" min="1" step="1" placeholder="No limit" value="${BUY.max||''}"></span>${qp.map(v=>`<button type="button" class="bftqp${BUY.max===v?' on':''}" data-qp="${v}">$${v}</button>`).join('')}${BUY.max?'<button type="button" class="linkish" id="ftmaxx">Clear</button>':''}</div>
      ${pl?(pl.under?`<p class="bftfit bftwarn">This deck can't go under ${money(pl.floor)}, so that's its total: every card at its cheapest print in your rarities.</p>`:`<p class="bftfit">✓ <b>${money(pl.total)}</b> with shipping · ${pl.atTop} of ${pl.n} cards at their top pick${pl.atTop<pl.n?', the rest stepped down':''}</p>`):''}
      ${L?`<p class="bfthint">This deck starts at ${money(L.floor)} (every card's cheapest print in your rarities) and tops out at ${money(L.top)}${t==='tournament'?` at your ${BUY.cap?'$'+BUY.cap:'no'} cap`:''}. We upgrade the cards that look best for the least money until the next upgrade would go over.</p>`:'<p class="bfthint">Pick a deck first to see what fits.</p>'}</div>`:'';
  // Rarities as switches, flashiest first (Zack, 2026-12-02: "turn the rarities into the toggles... highest rarity first")
  const rar=`<div class="bftf"><div class="bftlb">Rarities</div><div class="bfttgl">${RORDER.map(k=>{const g=RGROUPS.find(x=>x[0]===k),on=rs.includes(k);return `<label class="bfttg"><i style="background:${g[2]}"></i><span>${g[1]}</span><input type="checkbox" role="switch" data-rg="${k}"${on?' checked':''} aria-label="${g[1]}"></label>`}).join('')}</div></div>`;
  // Condition as plain checkboxes (Zack, 2026-12-02: "condition, we just do checkboxes")
  const cond=`<div class="bftf"><div class="bftlb">Condition <small>you set this on TCGplayer</small></div><div class="bftck">${CONDS.map(([k,nm])=>`<label><input type="checkbox" data-cd="${k}"${cs.includes(k)?' checked':''}><span>${nm}</span></label>`).join('')}</div>
      <p class="bfthint">TCGplayer asks for condition when you add to cart. We'll remind you to tick ${esc(condText())}.</p></div>`;
  return `<section class="bpanel bft open">${head}${kind}${cap}${max}${rar}${cond}<button type="button" class="btn small bftdone" id="ftdone">Done</button></section>`;
}
function ftWire(){
  const $=id=>document.getElementById(id),t=BUY.tier;
  // Every change redraws the page; keep the Fine-tune panel where it was on screen (Zack, 2026-12-02: opening it made the
  // page jump: "keeps me in the same spot, expands the menu, and then I can scroll down")
  const keep=fn=>{const p=document.querySelector('.bft'),y0=p?p.getBoundingClientRect().top:0;fn();const p2=document.querySelector('.bft');if(p2){const d=p2.getBoundingClientRect().top-y0;if(d)scrollBy(0,d)}};
  if($('ftopen'))$('ftopen').onclick=()=>keep(()=>{BUY.ft=true;renderBuy()});
  if($('ftdone'))$('ftdone').onclick=()=>keep(()=>{BUY.ft=false;renderBuy()});
  // drag smoothly; on release glide to the nearest stop, then update the prices
  const wireSlider=(id,set)=>{const el=$(id);if(!el)return;const show=()=>{const k=Math.round(+el.value),c=CAPS[k];$(id+'v').textContent=c?'$'+c+' a card':'No cap';
      el.parentNode.querySelectorAll('.bftticks span').forEach((x,i)=>x.classList.toggle('on',i===k))};
    el.oninput=show;el.onchange=()=>{const from=+el.value,to=Math.round(from),t0=performance.now(),rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const done=()=>keep(()=>{set(CAPS[to]);buysave();renderBuy()});if(rm||from===to){el.value=to;show();done();return}
      (function f(n){const k=Math.min(1,(n-t0)/140);el.value=from+(to-from)*(1-Math.pow(1-k,3));if(k<1)requestAnimationFrame(f);else{show();done()}})(t0)}};
  wireSlider('ftcap',v=>{BUY.cap=v});wireSlider('ftccap',v=>{BUY.ccap=v});
  document.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>keep(()=>{BUY.cmode=b.dataset.cm;buysave();renderBuy()}));
  const mx=$('ftmax');if(mx){mx.onchange=()=>keep(()=>{const v=Math.round(+mx.value);BUY.max=v>0?v:null;renderBuy()});mx.onkeydown=e=>{if(e.key==='Enter')mx.blur()}}
  if($('ftmaxx'))$('ftmaxx').onclick=()=>keep(()=>{BUY.max=null;renderBuy()});
  document.querySelectorAll('[data-qp]').forEach(b=>b.onclick=()=>keep(()=>{BUY.max=+b.dataset.qp;renderBuy()}));
  // at least one rarity and one condition stay on
  document.querySelectorAll('[data-rg]').forEach(b=>b.onchange=()=>{const a=rarOf(t).slice(),k=b.dataset.rg,i=a.indexOf(k);if(!b.checked){if(a.length===1){b.checked=true;return}a.splice(i,1)}else if(i<0)a.push(k);BUY.rar={...BUY.rar,[t]:a};buysave();
    // let the switch slide before the page redraws (Zack, 2026-12-02: "a slide back and forth rather than just instant")
    clearTimeout(ftWire.tm);ftWire.tm=setTimeout(()=>keep(renderBuy),matchMedia('(prefers-reduced-motion: reduce)').matches?0:220)});
  document.querySelectorAll('[data-cd]').forEach(b=>b.onchange=()=>{const a=condOf(t).slice(),k=b.dataset.cd,i=a.indexOf(k);if(!b.checked){if(a.length===1){b.checked=true;return}a.splice(i,1)}else if(i<0)a.push(k);a.sort((x,y)=>CONDS.findIndex(c=>c[0]===x)-CONDS.findIndex(c=>c[0]===y));keep(()=>{BUY.cond={...BUY.cond,[t]:a};buysave();renderBuy()})});
}
function renderBuy(){
  if(!DB.length){app.innerHTML=noData();return}
  // A deck sent from Learn Retro Play (website-dev, 2026-12-11, Zack: "find a way to get people to buy their saved decks from the game"):
  // /<format>/buy/?deck=<ydke code without ydke://>&name=<deck name> loads that deck once, then the address goes back to plain /buy/.
  {const q=new URLSearchParams(location.search),dk=q.get('deck');if(dk){history.replaceState(history.state,'',location.pathname);
    BUY.items=[];BUY.edited=0;buyImport('ydke://'+dk.replace(/ /g,'+').replace(/^ydke:\/\//,''),(q.get('name')||'My deck').slice(0,60));return}}
  buyLoadSets();buyPrefetch();
  const items=buyItems();
  const parts=[['Monsters',r=>isMonR(r)&&!isExtraR(r)],['Spells',r=>r.k==='spell'],['Traps',r=>r.k==='trap']];
  const act=buyActive(),nAll=buyCount(),n=act.reduce((s,x)=>s+x.it.n,0),col=BUY.tier==='collector',T=BUYTIERS.find(t=>t.id===BUY.tier)||BUYTIERS[1];
  const its=act.map(x=>x.it),itsT=t=>buyActive(t).map(x=>x.it),havePrices=!!window.EDISON_PRICES,tot=buyTotal(its,BUY.tier);
  // Each tile's hand: five cards, none shown on two tiles (Zack, 2026-12-02): Budget the Spells and Traps, Tournament the
  // Main Deck monsters, Collector the cards worth the most as collectibles
  const hands=(()=>{const pool=items.map(x=>x.r).filter((r,i,s)=>s.indexOf(r)===i),used=new Set,out={};
    const val=r=>buyPrice(r.id,'collector')||0;
    const want={budget:pool.filter(r=>r.k==='spell'||r.k==='trap'),tournament:pool.filter(r=>isMonR(r)&&!isExtraR(r)),collector:pool.slice().sort((a,b)=>val(b)-val(a))};
    for(const id of ['collector','tournament','budget']){const a=[];for(const r of want[id].concat(pool)){if(a.length===5)break;if(!used.has(r.id)&&!a.includes(r)){a.push(r);used.add(r.id)}}out[id]=a}
    return out})();
  // Each tile's background monster: the first monster in its hand, or today's monsters from bg-monsters.js before a deck is
  // picked (three different ones, none of today's page backgrounds)
  // Before a deck is picked each tile holds a starter deck's hand (Zack, 2026-12-02): Starter Deck Yugi for Budget, Kaiba for
  // Tournament, Pegasus for Collector, with their aces in the middle
  const STARTER={budget:[91152256,28279543,46986414,6368038,15025844],tournament:[5053103,17985575,89631139,66602787,76184692],collector:[65458948,38369349,64631466,15259703,41426869]};
  if(!items.length)for(const t of BUYTIERS)hands[t.id]=STARTER[t.id].map(id=>BYID.get(id)).filter(Boolean);
  const tileArt=(()=>{const out={},used=new Set;for(const t of BUYTIERS){const m=(hands[t.id]||[]).find(r=>isMonR(r)&&!used.has(r.id));if(m){used.add(m.id);out[t.id]=artURL(m)}}
    const P=(window.LR_MON_POOLS||{})['edison']||[],today=(window.LR_MON_TODAY||[]).join(' '),d=Math.floor(Date.now()/864e5);let k=d*7;
    for(const t of BUYTIERS){if(out[t.id])continue;for(let i=0;i<P.length;i++){const id=P[(k+i)%P.length];if(!used.has(id)&&!today.includes(id)){used.add(id);out[t.id]='img/'+id+'.webp';k+=i+1;break}}}
    return out})();
  // a redraw during the deal-in (the print lists arriving) picks the animation up where it was
  const dealMs=BUY.dealAt?performance.now()-BUY.dealAt:1e9;
  // Before a deck is picked each tile shows three real prints in the rarities that build buys (Zack, 2026-12-08: "replace them
  // with cards from the designated rarities"): Budget commons only, Tournament the most expensive staples at that build (Zack, same day),
  // Collector the original 1st Edition prints and Starlight Rares. Product photos from TCGplayer, saved in img/rar-<product id>.webp.
  const RAR={budget:[[661291,'Stardust Dragon','Common'],[93934,'Black Rose Dragon','Common'],[57912,'Dark Armed Dragon','Common']],tournament:[[593001,'Dark End Dragon','Platinum Secret Rare'],[627311,'Royal Oppression','Platinum Secret Rare'],[264842,'Armory Arm','Secret Rare']],collector:[[27538,'Stardust Dragon','1st Edition original'],[239543,'Black Rose Dragon','Starlight Rare'],[26620,'Dark Armed Dragon','1st Edition original']]};
  const fan=t=>{if(!items.length){const a=RAR[t.id];return `<span class="bfan bhand" role="img" aria-label="${a.map(x=>esc(x[1])+', '+x[2]).join('; ')}">${a.map((x,i)=>`<img src="img/rar-${x[0]}.webp" alt="" title="${esc(x[1])}, ${x[2]}" style="--k:${i};--i:${i-1};--a:${Math.abs(i-1)};z-index:${5-Math.abs(i-1)}">`).join('')}</span>`}
    const a=hands[t.id]||[];
    return a.length?`<span class="bfan bhand">${a.map((r,i)=>`<img src="${artURL(r)}" alt="" style="--k:${i};--i:${i-(a.length-1)/2};--a:${Math.abs(i-(a.length-1)/2)};z-index:${5-Math.abs(i-(a.length-1)/2)}">`).join('')}</span>`:''};
  const printLabel=(it,r)=>{if(it.pr)return `${esc(it.pr[2])} · ${esc(it.pr[3])}`;const s=buySets()[r.id];if(col&&BUY.cmode!=='rare')return s&&defPrint(r.id,'collector')?`${esc(s[1])} · Original`:'Any print (original not listed)';const dp=pickPrint(it,BUY.tier);return dp?`${esc(dp[2])} · ${esc(dp[3])}`:'Best price, any print'};
  // Your deck rows (Zack, 2026-12-01: mock-up B with the print on one line): art-only thumbnail, name, the print picker left
  // of the quantity, then the price; on phones the price sits beside the name.
  const row=({it,r})=>{const sk=buySkip(it,r,BUY.tier),p=itemPrice(it,BUY.tier),pt=sk?'Skipped':!buyOK(r.id)?'Not on TCGplayer':p==null?(havePrices?'—':''):money(p*it.n);return `<div class="brow${sk?' bskip':''}"><button type="button" class="bart artcrop" data-rid="${r.id}" aria-label="${esc(r.n)}"><img loading="lazy" src="${artURL(r)}" alt=""></button>
    <div class="bnm"><button type="button" class="linkish" data-rid="${r.id}">${esc(r.n)}</button><span class="bpr bprm">${pt}</span></div>
    <div class="bctl"><button type="button" class="bprint${it.pr?' set':''}" data-bprint="${bkey(it)}" aria-label="Set and rarity for ${esc(r.n)}"><span>${printLabel(it,r)}</span><i aria-hidden="true">▾</i></button>
    <div class="bstep" role="group" aria-label="Copies of ${esc(r.n)}"><button type="button" data-bminus="${bkey(it)}" aria-label="One fewer">−</button><span>${it.n}</span><button type="button" data-bplus="${bkey(it)}" aria-label="One more">+</button></div></div>
    <span class="bpr bprd">${pt}</span><button type="button" class="bx" data-bdel="${bkey(it)}" aria-label="Remove ${esc(r.n)}">×</button></div>`};
  const from=BUY.src?(BUY.src[0]==='s'?BS.saved[BUY.src.slice(2)]:DECKS.find(d=>d.name===BUY.src.slice(2))):null;
  app.innerHTML=`<div class="buy bhastitle">
   <div class="buymain">
    <div class="pagehead"><div><h1>Build &amp; buy <span class="bh1f">an Edison deck</span>${window.LRTour?' <button type="button" class="lrtour-btn" id="buytour" aria-label="Take the Build and buy tour">Tour</button>':''}</h1><p class="blead">Your deck, in your hands. Pick any deck from 2010 or build your own, choose your build (cheap commons, blinged-out rarities or the original prints), and send it to TCGplayer in one tap, with your whole list filled in.</p></div></div>
    <section class="bpanel bstart"><div class="bfield"><label id="dplab" class="bnumlab"><span class="bstepn">1</span>Start from a deck</label>${deckPickHTML()}${buyImpHTML()}</div>
     ${from&&from.side.length&&!BUY.items.some(x=>x.z==='s')?(()=>{const sd=from.side.map(i=>BYID.get(i)).filter(Boolean),u=sd.filter((r,i,x)=>x.findIndex(y=>y.id===r.id)===i),c=sd.reduce((t,r)=>t+(buyPrice(r.id,BUY.tier)||0),0);
       // The Side Deck offer (Zack, 2026-12-01: mock-up A): three of its cards, the count and the extra cost, one Add button.
       return `<div class="bsda"><span class="bsdfan">${u.slice(0,3).map(r=>`<span class="artcrop"><img src="${artURL(r)}" alt=""></span>`).join('')}</span><span><b>Side Deck</b><small>${sd.length} cards${havePrices&&c?` · +${money(c)}`:''}</small></span><button type="button" class="bsdadd" id="buyside">+ Add</button></div>`})():''}</section>
    <h2 class="bh bnumh"><span class="bstepn">2</span>Pick your build</h2>
    <div class="btiers${dealMs<1600?' bdeal':''}" style="--dt:${Math.round(dealMs)}ms">${BUYTIERS.map((t,ti)=>`<button type="button" style="--t:${ti}" class="btier${BUY.picked&&t.id===BUY.tier?' on':''}" data-tier="${t.id}" aria-pressed="${!!BUY.picked&&t.id===BUY.tier}">
      <span class="tbg" aria-hidden="true"${tileArt[t.id]?` style="--art:url(${new URL(tileArt[t.id],document.baseURI).pathname})"`:''}></span><span class="bn">${t.name}</span>${fan(t)}<span class="bp">${n&&havePrices?`<b>${money(buyTotal(itsT(t.id),t.id).t+buyShip(itsT(t.id),t.id))}</b><small>est. with shipping</small>`:n?'':'<i class="bpe">Pick a deck to see the price</i>'}<em>${t.tag}</em></span><ul>${t.lines.map(l=>`<li>${l}</li>`).join('')}</ul></button>`).join('')}</div>
    ${BUY.picked?ftHTML():''}
    <section class="bpanel"><div class="bfield bsearch"><label for="buyq">Add a card</label><input type="search" id="buyq" placeholder="Search a card name" autocomplete="off"><div class="bres2" id="buyres" role="listbox" aria-label="Matching cards"></div></div></section>
    <section class="bpanel"><div class="bhead"><h2>Your deck <span>${nAll} ${nAll===1?'card':'cards'}</span></h2>${nAll?'<button type="button" class="linkish" id="buyclr">Clear deck</button>':''}</div>
     ${nAll?`<p class="note" style="margin:0;font-size:13.5px">Your build sets every card. Tap a card's print to pick a different set or rarity for just that card.</p>`+parts.map(([h,f])=>{const a=items.filter(x=>x.it.z!=='s'&&f(x.r));return a.length?`<h3>${h} (${a.reduce((s,x)=>s+x.it.n,0)})</h3>${a.map(row).join('')}`:''}).join('')
       +(()=>{const a=items.filter(x=>x.it.z!=='s'&&isExtraR(x.r));if(!a.length)return '';const sk=a.filter(x=>buySkip(x.it,x.r,'budget')),cnt=a.reduce((s,x)=>s+x.it.n,0);
         // The Extra Deck as its own part, like the Side Deck (Zack, 2026-12-02)
         return `<div class="bsidehd"><h3>Extra Deck (${cnt})</h3>${BUY.tier==='budget'&&(sk.length||BUY.fullx)?`<button type="button" class="linkish" id="buyfullx">${BUY.fullx?'Staples only':'Include the full Extra Deck'}</button>`:''}</div>`
           +(BUY.tier==='budget'&&sk.length?`<p class="note bxnote">Budget buys only the staple Extra Deck monsters. The ${sk.reduce((s,x)=>s+x.it.n,0)} greyed out are skipped.</p>`:'')+a.map(row).join('')})()
       +(()=>{const a=items.filter(x=>x.it.z==='s');return a.length?`<div class="bsidehd"><h3>Side Deck (${a.reduce((s,x)=>s+x.it.n,0)})</h3><button type="button" class="linkish" id="buysidex">Remove Side Deck</button></div>${a.map(row).join('')}`:''})()
       :`<p class="note" style="margin:0">Your deck is empty. Pick a deck above or search for a card to add it.</p>`}</section>
    ${buySeoHTML()}
   </div>
   <aside class="bpanel buysum"><div class="bsumhd"><h2>Summary</h2>${havePrices?`<span class="bpdate" title="TCGplayer prices, refreshed every day">Prices updated<b>${fmtDate(window.EDISON_PRICES.date)}</b></span>`:''}</div>
    <div class="bline"><span>Cards</span><b>${n}</b></div><div class="bline"><span>Build</span><b>${BUY.picked?T.name:'Not picked yet'}</b></div>
    ${n&&!BUY.picked?'<p class="note" style="margin:0;font-size:13.5px">Pick your build in step 2 to see your total.</p>':''}${havePrices&&n&&BUY.picked?`<div class="bline"><span>Card prices</span><b>${money(tot.t)}</b></div><div class="bline"><span>Shipping (est.)</span><b>${money(buyShip(its,BUY.tier))}</b></div><div class="btot"><span>Estimated total</span><b>${money(tot.t+buyShip(its,BUY.tier))}</b></div>${tot.miss?`<p class="note" style="margin:0;font-size:13px">${tot.miss} ${tot.miss===1?'card isn\'t':'cards aren\'t'} sold on TCGplayer, so ${tot.miss===1?'it stays':'they stay'} off your cart.</p>`:''}`:''}
    <p class="bcapo"><em>Save on shipping</em>After Add to Cart, tap <b>Optimize my cart</b>. TCGplayer moves your cards to fewer sellers.</p>
    <button type="button" class="btn primary bgo" id="buygo"${n&&BUY.picked?'':' disabled'}>1. Send to TCGplayer ↗</button>
    <p class="bcap bcapgo">On TCGplayer, tick ${esc(condText())}, then tap Add to Cart.</p>
    ${n&&BUY.picked?`<a class="btn bopt" data-out href="${tcgOut('https://www.tcgplayer.com/cart/optimizer')}" target="_blank" rel="noopener">2. Optimize my cart ↗</a>`:''}
    <p class="note" style="margin:0;font-size:13px">${col&&BUY.cmode==='rare'?'Tip: Near Mint is the usual pick for rare prints.':T.tip}</p>
    <p class="note affsum" style="margin:0;font-size:12.5px">${AFF_NOTE}</p>
    <p class="note" style="margin:0;font-size:12.5px"><b>Estimate only.</b> ${havePrices?`TCGplayer prices from ${fmtDate(window.EDISON_PRICES.date)}. `:''}Your cart may differ, even after Optimize.</p></aside>
  </div>
  <div class="buybar"><div><b>${havePrices&&n&&BUY.picked?money(tot.t+buyShip(its,BUY.tier)):`${n} ${n===1?'card':'cards'}`}</b><small>${!BUY.picked?'Pick your build':havePrices&&n?`est. · ${n} cards · ${T.name}`:T.name}</small></div><button type="button" class="btn primary" id="buygo2"${n&&BUY.picked?'':' disabled'}>1. Send to TCGplayer ↗</button></div>`;
  const $=id=>document.getElementById(id);
  // Guided tour (Zack, 2026-12-11: "we should do a guided tour of both marketplace and deck pages"): runs once per browser
  // (hub/tour.js, lr:tour:deck), and the Tour button by the heading runs it again
  if(window.LRTour){const K='Build &amp; buy tour',steps=[
    {el:'.bstart',kicker:K,title:'Pick a deck',text:'Start from any Edison deck: a top tournament list, a starter, or one you saved in the Deck Builder.'},
    {el:'.btiers',kicker:K,title:'Pick your build',text:'Budget is the cheapest copy of every card. Tournament is the flashiest modern print. Collector is the original 2010 prints. The price shows on each one.'},
    {el:()=>{const p=[...document.querySelectorAll('.bpanel')].find(e=>/^\s*Your deck/.test(e.textContent));if(!p)return null;return [...p.querySelectorAll('*')].find(e=>/\$\d/.test(e.textContent)&&e.getBoundingClientRect().height<110&&e.getBoundingClientRect().width>p.getBoundingClientRect().width*.8)||p.querySelector('.bhead')||p},kicker:K,title:'Check your list',text:'Every card and its price. Change a card&#39;s print, add or remove copies, or drop the Side Deck.'},
    {el:()=>innerWidth<861?document.querySelector('.buybar'):document.querySelector('.buysum'),kicker:K,title:'Send it to TCGplayer',text:'One tap fills your TCGplayer cart. Tap Add to Cart there, then Optimize my cart to get fewer sellers and cheaper shipping.'}];
    if($('buytour'))$('buytour').onclick=()=>LRTour.start('deck',steps);
    if(!window.__buyTourAuto){window.__buyTourAuto=1;LRTour.auto('deck',steps)}}
  // deck picker: open, choose, close on a tap elsewhere or Esc
  const pbtn=$('dpbtn'),pop=$('dpop');
  const setOpen=o=>{pop.hidden=!o;pbtn.setAttribute('aria-expanded',o);if(o){const on=pop.querySelector('.on');if(on)on.scrollIntoView({block:'nearest'})}};
  pbtn.onclick=e=>{e.stopPropagation();setOpen(pop.hidden)};
  pop.onclick=e=>{const b=e.target.closest('[data-src]');if(!b)return;const v=b.dataset.src,nm=v.slice(2);
    const d=v[0]==='s'?BS.saved[nm]:DECKS.find(x=>x.name===nm);if(!d)return;setOpen(false);
    if(BUY.items.length&&BUY.edited&&!confirmReplace())return;buyLoad([...d.main,...d.extra],v[0]==='d'?nm:'',v);
    // every deck picked deals its hands in (Zack, 2026-12-02: "do the card fanning animation for every time a deck gets changed")
    BUY.dealAt=performance.now();renderBuy()};
  document.querySelectorAll('[data-bseo]').forEach(b=>b.onclick=()=>{const d=DECKS.find(x=>x.name===b.dataset.bseo);if(!d)return;if(BUY.items.length&&BUY.edited&&!confirmReplace())return;buyLoad([...d.main,...d.extra],d.name);BUY.dealAt=performance.now();renderBuy();scrollTo({top:0,behavior:'smooth'})});
  // Import a deck (see buyImport)
  if($('bimpfile'))$('bimpfile').onclick=()=>$('bimpin').click();
  if($('bimpin'))$('bimpin').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>200000){BUY.imp={err:true,miss:[],more:0};renderBuy();return}
    f.text().then(t=>buyImport(t,f.name.replace(/\.(ydk|txt)$/i,'')))};
  if($('bimppaste'))$('bimppaste').onclick=()=>{BUY.impOpen=!BUY.impOpen;renderBuy();const t=$('bimpta');if(t)t.focus()};
  if($('bimpx'))$('bimpx').onclick=()=>{BUY.impOpen=false;renderBuy()};
  if($('bimpgo'))$('bimpgo').onclick=()=>buyImport($('bimpta').value,'Pasted list');
  if(!window.__dpClose){window.__dpClose=1;const shut=()=>{const p=document.getElementById('dpop'),b=document.getElementById('dpbtn');if(p&&!p.hidden){p.hidden=true;b&&b.setAttribute('aria-expanded','false')}};
    document.addEventListener('click',e=>{if(!e.target.closest('.dpick'))shut()});document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()})}
  function confirmReplace(){return window.confirm?confirm('Replace your deck with this one?'):true}
  const q=$('buyq'),res=$('buyres');
  q.oninput=()=>{const s=q.value.trim().toLowerCase();if(s.length<2){res.innerHTML='';return}
    const hits=DB.filter(r=>r.k!=='token'&&r.n.toLowerCase().includes(s)).sort((a,b)=>(b.n.toLowerCase().startsWith(s))-(a.n.toLowerCase().startsWith(s))||a.n.localeCompare(b.n)).slice(0,8);
    res.innerHTML=hits.length?hits.map(r=>{const p=buyPrice(r.id,BUY.tier);return `<button type="button" role="option" data-badd="${r.id}"><img loading="lazy" src="${artURL(r)}" alt=""><span>${esc(r.n)}${p!=null?`<small>${money(p)}</small>`:''}</span><b>${buyOK(r.id)?'+ Add':'Not on TCGplayer'}</b></button>`}).join(''):'<p class="note" style="margin:6px 8px">No card by that name.</p>'};
  // Picking a card adds it and closes the results; a tap anywhere else closes them too, and the box reopens them
  // (Zack, 2026-12-01).
  res.onclick=e=>{const b=e.target.closest('[data-badd]');if(!b||!buyOK(+b.dataset.badd))return;buyAdd(b.dataset.badd);BUY.edited=true;renderBuy()};
  q.onfocus=()=>{if(!res.innerHTML)q.oninput()};
  if(!window.__bqClose){window.__bqClose=1;document.addEventListener('pointerdown',e=>{const r=document.getElementById('buyres');if(r&&r.innerHTML&&!e.target.closest('.bsearch'))r.innerHTML=''});
    document.addEventListener('keydown',e=>{const r=document.getElementById('buyres');if(e.key==='Escape'&&r)r.innerHTML=''})}
  app.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{BUY.tier=b.dataset.tier;BUY.picked=true;buysave();renderBuy()});
  ftWire();
  app.querySelector('.buy').onclick=e=>{
    const pb=e.target.closest('[data-bprint]');if(pb){buyPrintMenu(pb.dataset.bprint);return}
    const t=e.target.closest('[data-bplus],[data-bminus],[data-bdel]');if(!t)return;
    const it=bfind(t.dataset.bplus||t.dataset.bminus||t.dataset.bdel);if(!it)return;
    if(t.dataset.bplus)it.n=Math.min(9,it.n+1);else if(t.dataset.bminus)it.n-=1;else it.n=0;
    BUY.items=BUY.items.filter(x=>x.n>0);BUY.edited=true;if(!BUY.items.length){BUY.src='';BUY.from=''}buysave();renderBuy()};
  if($('buyclr'))$('buyclr').onclick=()=>{BUY.imp=null;BUY.items=[];BUY.from='';BUY.src='';BUY.edited=false;buysave();renderBuy()};
  if($('buyfullx'))$('buyfullx').onclick=()=>{BUY.fullx=!BUY.fullx;renderBuy()};
  if($('buyside'))$('buyside').onclick=()=>{for(const id of from.side)buyAdd(id,1,'s');BUY.edited=true;buysave();renderBuy()};
  if($('buysidex'))$('buysidex').onclick=()=>{BUY.items=BUY.items.filter(x=>x.z!=='s');buysave();renderBuy()};
  const open=()=>{if(buyCount()&&BUY.picked)buyNudge()};
  $('buygo').onclick=open;$('buygo2').onclick=open;buyBanner();
}
// One card's print menu: every English print TCGplayer lists, cheapest first, with its set, rarity and price.
// Optimize nudge (Zack, 2026-12-02, picked A over a checkbox): Send opens a two-step pop-up first, and once TCGplayer is
// open a banner on this page reminds them to Optimize (a Hero Frog cart was $156 before Optimize, $72 after).
function buyNudge(){
  const tot=(document.querySelector('.buysum .btot b')||{}).textContent||'';
  const o=document.createElement('div');o.className='bkov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','bkh');
  o.innerHTML=`<div class="bkbox"><h2 id="bkh">Two steps on TCGplayer</h2><p class="bksub">Your cart opens in a new tab.</p>
    <div class="bkstep"><i>1</i><div><b>Tap Add to Cart</b><span>Tick ${esc(condText())} first. They apply to every card.</span></div></div>
    <div class="bkstep"><i>2</i><div><b>Tap Optimize my cart</b><span>It moves your cards to fewer sellers.</span></div></div>
    <p class="bkwarn"><b>Don't skip step 2.</b> Before Optimize, shipping alone can cost more than ${tot?`our whole ${esc(tot)} estimate`:'the cards'}.</p>
    <p class="bksub bkfine">Our total is an estimate. Your optimized cart can still come out higher or lower.</p>
    <button type="button" class="btn primary" id="bkgo">Got it, open TCGplayer ↗</button><button type="button" class="linkish bkno" id="bkno">Cancel</button></div>`;
  document.body.appendChild(o);
  const onKey=e=>{if(e.key==='Escape')shut()},shut=()=>{o.remove();document.removeEventListener('keydown',onKey)};
  document.addEventListener('keydown',onKey);o.onclick=e=>{if(e.target===o)shut()};
  document.getElementById('bkno').onclick=shut;
  document.getElementById('bkgo').onclick=()=>{window.open(buyURL(),'_blank','noopener');BUY.sent=tot||' ';shut();buyBanner();scrollTo(0,0)};
  document.getElementById('bkgo').focus();
}
function buyBanner(){
  if(!BUY.sent||document.getElementById('bkban'))return;const host=document.querySelector('.buy');if(!host)return;
  const b=document.createElement('div');b.id='bkban';b.className='bkban';b.setAttribute('role','status');
  b.innerHTML=`<div><b>Step 2: Optimize your cart</b><span>Back from TCGplayer? Tap Optimize${BUY.sent.trim()?` to get close to our ${esc(BUY.sent)} estimate`:''}. Skipping it can double what you pay.</span></div><a data-out href="${tcgOut('https://www.tcgplayer.com/cart/optimizer')}" target="_blank" rel="noopener">Optimize my cart ↗</a><button type="button" aria-label="Close">×</button>`;
  host.before(b);b.querySelector('button').onclick=()=>{BUY.sent=null;b.remove()};
}
async function buyPrintMenu(k){
  const it=bfind(k),id=it&&it.id,r=it&&BYID.get(id);if(!r||!it)return;
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3 style="margin:0 0 4px">${esc(r.n)}</h3><p class="note" style="margin:0 0 10px">Pick the set and rarity for this card.</p><div class="pmenu"><p class="note">Loading prints…</p></div>`);
  const rows=await buyPrints(id),box=modal.querySelector('.pmenu');if(!box)return;
  const pp=pr=>{const p=prPrice(pr,BUY.tier);return p==null?'':money(p)};
  box.innerHTML=`<button type="button" class="popt${it.pr?'':' on'}" data-pi="-1"><b>Use my build</b><span>${esc((BUYTIERS.find(t=>t.id===BUY.tier)||{}).name||'')} default</span><em>${(()=>{const p=buyPrice(id,BUY.tier);return p==null?'':money(p)})()}</em></button>`+
    (rows.length?rows.map((pr,i)=>`<button type="button" class="popt${it.pr&&it.pr[0]===pr[0]&&it.pr[1]===pr[1]?' on':''}" data-pi="${i}"><b>${esc(pr[2])}</b><span>${esc(pr[3])} · ${esc(pr[1])}${pr[5]!=null&&pr[4]==null?' · 1st Edition':''}</span><em>${pp(pr)}</em></button>`).join('')
      :'<p class="note">TCGplayer lists no separate prints for this card.</p>');
  box.onclick=e=>{const b=e.target.closest('[data-pi]');if(!b)return;const i=+b.dataset.pi;it.pr=i<0?null:rows[i];BUY.edited=true;closeModal();renderBuy()};
}

/* ============ ARENA: the board layout shared by the practice board and the duel ============
 Master Duel's approach: the field covers the screen, and everything else floats over it. The arena spans the
 full window width below the site header (or the whole screen in fullscreen). The "arena stone" playmat sits in
 the middle with each side's Deck, GY, Extra Deck and Field zones beside its card rows; the hand runs along the
 bottom with every card fully visible. Overlays: the opponent's LP top-right, yours bottom-left, the action
 buttons bottom-right, the log behind a button, and a slim top bar with the title and tools. Card size comes
 from the window (fitArena) so all of it fits without scrolling. */
let LOGOPEN=false;
/* Master Duel-style interaction: tapping a card opens a small menu on the card itself, and choosing where it
 goes lights up the zones it can go to; tapping a lit zone places it. ARM holds the card being placed
 (practice board); the duel keeps the same thing in G.ui {mode:'place'}. Esc or tapping away cancels. */
let ARM=null;
function closePop(){const p=document.getElementById('apop');if(p)p.remove()}
function popMenu(anchor,title,btns,sub){
  closePop();const host=document.getElementById('arena')||document.body;
  const d=document.createElement('div');d.id='apop';d.className='apop';d.setAttribute('role','menu');d.setAttribute('aria-label',title);
  d.innerHTML=`<div class="aptitle">${esc(title)}${sub?`<small>${sub}</small>`:''}</div>${btns.map((b,i)=>`<button type="button" class="btn ${b[2]||''}" data-pa="${i}" role="menuitem">${b[0]}</button>`).join('')}`;
  host.appendChild(d);
  const r=anchor.getBoundingClientRect();const w=d.offsetWidth,h=d.offsetHeight;
  let left=r.left+r.width/2-w/2;left=Math.max(8,Math.min(left,window.innerWidth-w-8));
  let top=r.top-h-10;if(top<8)top=Math.min(window.innerHeight-h-8,r.bottom+10);
  d.style.left=left+'px';d.style.top=top+'px';
  d.querySelectorAll('[data-pa]').forEach(b=>b.onclick=e=>{e.stopPropagation();const f=btns[+b.dataset.pa][1];closePop();f()});
  const outside=e=>{if(!d.isConnected){document.removeEventListener('pointerdown',outside,true);return}if(!d.contains(e.target)){document.removeEventListener('pointerdown',outside,true);closePop()}};
  setTimeout(()=>document.addEventListener('pointerdown',outside,true),0);
  const first=d.querySelector('[data-pa]');if(first)first.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(document.getElementById('apop')){closePop();return}
  if(ARM&&curKey()==='simulator'){ARM=null;renderSim()}else if(typeof G!=='undefined'&&G&&G.ui&&G.ui.mode==='place'&&curKey()==='duel'){G.ui=null;renderDuel()}});
const BACK=`img/back.webp?v=${ART_V}`;
function pileZ(attrs,label,count,img,back){
  return `<button type="button" class="zone pz" ${attrs} aria-label="${label}${count!=null?`, ${count} cards`:''}">${img?`<span class="zimg" style="background-image:url('${img}')"></span>`:back&&count?`<span class="cback"></span>`:`<span class="pzicon" aria-hidden="true">${label==='GY'?'⚰':label==='Field'?'▣':label==='Banished'?'⊘':'▤'}</span>`}<span class="pcount">${label}${count!=null?` ${count}`:''}</span></button>`}
function lpPanel(who,sub,inputId,lp,isTurn,extra){
  return `<div class="lpbox ${isTurn?'turn':''}"><span class="who">${who}</span>${sub?`<span class="sub">${esc(sub)}</span>`:''}<label class="lpv"><span>LP</span><input type="number" id="${inputId}" value="${lp}" step="100" aria-label="${who} Life Points"></label>${extra||''}</div>`}
function arenaHTML(o){
  return `<div class="abar"><b class="atitle">${o.title}</b>${o.sub?`<span class="asub">${o.sub}</span>`:''}<span class="atools">${o.tools||''}<button class="abtn" id="fsbtn" type="button">${isFull()?'Exit fullscreen':'⛶ Fullscreen'}</button></span></div>
  <div class="astage">
    <div class="amat">
      <div class="ahalf opp">
        <div class="arow">${o.opp.deck}${o.oppST}${o.opp.extra}</div>
        <div class="arow">${o.opp.gy}${o.oppM}${o.opp.field}</div>
      </div>
      <div class="astrip"><span class="phase">${o.strip}</span></div>
      <div class="ahalf you">
        <div class="arow">${o.you.field}${o.youM}${o.you.gy}</div>
        <div class="arow">${o.you.extra}${o.youST}${o.you.deck}</div>
      </div>
    </div>
    <div class="ahand" aria-label="Your hand">${o.hand}</div>
  </div>
  <div class="aov lp-opp">${o.oppPanel}</div>
  <div class="aov lp-you">${o.youPanel}</div>
  <div class="aov aacts">${o.actions}<button class="abtn" id="logbtn" type="button" aria-expanded="${LOGOPEN}">${LOGOPEN?'Hide log':'Log'}</button></div>
  <div class="aov alog ${LOGOPEN?'open':''}" id="alog" aria-live="polite">${o.log}</div>${o.hint?`<div class="aov ahint" role="region" aria-label="Hint">${o.hint}</div>`:''}`;
}
const isFull=()=>{const a=document.getElementById('arena');return !!a&&(document.fullscreenElement===a||a.classList.contains('max'))};
// Re-rendering keeps the same arena element, so fullscreen survives every move.
function mountArena(inner){
  let a=document.getElementById('arena');
  if(a&&isFull())a.innerHTML=inner;else{app.innerHTML=`<div class="arena" id="arena">${inner}</div>`;a=document.getElementById('arena')}
  fitArena();const b=document.getElementById('fsbtn');if(b)b.onclick=toggleFS;
  const lb=document.getElementById('logbtn');if(lb)lb.onclick=()=>{LOGOPEN=!LOGOPEN;document.getElementById('alog').classList.toggle('open',LOGOPEN);lb.textContent=LOGOPEN?'Hide log':'Log';lb.setAttribute('aria-expanded',LOGOPEN)};
}
function toggleFS(){
  const a=document.getElementById('arena');if(!a)return;
  if(isFull()){if(document.fullscreenElement)document.exitFullscreen();a.classList.remove('max');document.body.classList.remove('noscroll');setTimeout(afterFS,60);return}
  const fallback=()=>{a.classList.add('max');document.body.classList.add('noscroll');afterFS()};
  // Some browsers (and embedded views) refuse or ignore real fullscreen: then the board fills the window instead.
  if(a.requestFullscreen){a.requestFullscreen().then(afterFS).catch(fallback);setTimeout(()=>{if(!document.fullscreenElement&&!a.classList.contains('max'))fallback()},500)}else fallback();
}
function afterFS(){const host=document.fullscreenElement||document.body;if(modal.parentNode!==host)host.appendChild(modal);fitArena();const b=document.getElementById('fsbtn');if(b)b.textContent=isFull()?'Exit fullscreen':'⛶ Fullscreen'}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){const a=document.getElementById('arena');if(a)a.classList.remove('max');document.body.classList.remove('noscroll')}afterFS()});
function fitArena(){
  const a=document.getElementById('arena');if(!a)return;
  const narrow=window.innerWidth<820;const full=isFull();
  const top=a.getBoundingClientRect().top+window.scrollY;
  const H=full?window.innerHeight:Math.max(560,window.innerHeight-top);
  a.style.height=narrow&&!full?'auto':H+'px';
  const W=a.clientWidth;
  const bar=a.querySelector('.abar');const barH=bar?bar.offsetHeight:40;
  // Height budget: top bar, four card rows with gaps and the centre strip, then the whole hand (hand cards are 1.05x a zone).
  const byH=(H-barH-36-30-24-12)/(4*86/59+1.05*86/59*0.94);
  // Width budget: leave room for the corner overlays beside the mat.
  const side=narrow?0:192;
  const byW=(W-2*side-6*10-40)/7;
  const cw=Math.floor(Math.max(40,Math.min(narrow?(W-56)/7:Math.min(byH,byW),200)));
  a.style.setProperty('--cw',cw+'px');
  // The mat spreads across the free width: wider gaps between zones, up to about half a card.
  const gx=narrow?5:Math.round(Math.max(10,Math.min((W-2*side-44-7*cw)/6,cw*.95)));
  a.style.setProperty('--gx',gx+'px');
}
window.addEventListener('resize',()=>fitArena());

/* ============ SIMULATOR ============ */
let uid=1;
const blankSide=()=>({lp:8000,m:[null,null,null,null,null],st:[null,null,null,null,null],field:null,gy:[],ban:[],deck:[],hand:[],extra:[],deckName:''});
const TOOLBOX=['armory','catastor','android','goyo','brionac','drill','blackrose','fairy','stardust','thought','colossal','rda','mistwurm','ctfd','armormaster'];
const inst=(id,pos)=>({u:uid++,id,pos:pos||'atk'});
const PRESETS={
  empty:{label:'Empty board',build(){}},
  black:{label:'Lesson 4: Black Rose',build(s){s.you.m[1]=inst('plague');s.you.m[3]=inst('cyberdragon');s.opp.m[2]=inst('goyo');s.opp.st[1]={u:uid++,id:'bottomless',pos:'set'};s.hand=[inst('moon'),inst('mst')]}},
  sheep:{label:'Lesson 6: Scapegoat',build(s){s.you.m[0]=inst('junk');s.you.m[1]=inst('sheep','def');s.you.m[2]=inst('sheep','def');s.you.m[3]=inst('sheep','def');s.you.m[4]=inst('sheep','def');s.opp.m[2]=inst('cyberdragon')}},
  dandy:{label:'Lesson 6: Dandylion',build(s){s.hand=[inst('quickdraw'),inst('dandylion'),inst('debris'),inst('storm')];s.opp.st[0]={u:uid++,id:'oppression',pos:'set'};s.opp.m[1]=inst('raioh')}},
};
function newSim(p='empty'){const s={you:blankSide(),opp:blankSide(),hand:[],extra:TOOLBOX.map(i=>inst(i)),log:[],custom:{},turn:1,normalDone:false,rules:S0RULES()};PRESETS[p].build(s);s.log.push('Loaded: '+PRESETS[p].label);return s}
/* Practice board rules (Zack, 2026-11-17): the board starts in Free setup; "Rules: on" makes it play by the game's rules. Turns with one Normal
 Summon each, Tributes by Level, Extra Deck monsters only by Synchro Summon, no Defense-Position Normal Summons,
 position changes once a turn and not the turn a monster arrived, Traps Set first. "Free setup" turns the checks off
 for building scenarios (the lesson setups). Effects aren't automated, so anything only an effect can do is offered
 and labeled "by a card effect". */
// Free setup is the default (Zack, 2026-11-17); a reset keeps whatever the player last chose.
const S0RULES=()=>typeof S==='undefined'||!S?false:S.rules===true;
let S=store.get('sim2',null); // 'sim2': the board starts blank (older saves under 'sim' are ignored)
if(!S||!S.you){S=newSim()}else{if(S.turn==null){S.turn=1;S.normalDone=false}if(S.rules==null||!store.get('freedefault',false))S.rules=false;store.set('freedefault',true);for(const k of ['you','opp'])for(const f of ['deck','hand','extra'])if(!Array.isArray(S[k][f]))S[k][f]=[];uid=Math.max(1,...JSON.stringify(S).match(/"u":(\d+)/g)?.map(x=>+x.slice(4))||[1])+1}
let selMode=false,sel=[];
function save(){store.set('sim2',S)}
function getC(x){return C[x.id]||S.custom[x.id]||simCard(x.id)}
/* Any real card on the board: id "r<passcode>". A card the lessons already describe keeps its lesson entry
 (hand-checked Synchro rules); every other card gets its material rules read from its Edison text. */
const SIMCACHE={};
const LESSON_BY_RID=Object.fromEntries(Object.values(C).filter(c=>c.rid).map(c=>[c.rid,c.id]));
function simCard(id){
  if(typeof id!=='string'||id[0]!=='r')return null;
  if(SIMCACHE[id])return SIMCACHE[id];
  const r=BYID.get(+id.slice(1));if(!r)return null;
  const text=r.ps||r.tx||'';const first=text.split('\n')[0];
  const o={id,rid:r.id,name:r.n,text:text,kind:r.k==='ritual'?'ritual':r.k};
  if(isMonR(r)){Object.assign(o,{attr:r.a,lv:+r.lv||0,race:r.r,atk:r.atk,def:r.def,tuner:!!r.tu});
    if(r.tu&&/Synchron/.test(r.n))o.synchron=true;
    if(r.tu&&/^Blackwing/.test(r.n))o.blackwing=true;
    if(r.k==='synchro'){
      if(/"[^"]*Synchron" (Tuner|\+)|1 "Synchron" Tuner/i.test(first))o.req='synchron';
      if(/"Blackwing" Tuner/i.test(first))o.req='blackwing';
      if(/2 or more non-Tuner|2\+ non-Tuner/i.test(first))o.minNon=2;
      const nr=first.match(/non-Tuner ([A-Z][A-Za-z-]+?)(?:-Type)?(?: monsters?|s)\b/);if(nr&&RACES.includes(nr[1]))o.nonRace=nr[1];
    }
  }else o.sub=r.sub;
  return SIMCACHE[id]=o;
}
const simId=rid=>LESSON_BY_RID[rid]||'r'+rid;
function log(m){S.log.unshift(m);S.log=S.log.slice(0,30)}
const isMon=cd=>!['spell','trap'].includes(cd.kind);

function zoneHTML(side,kind,i){
  const x=S[side][kind][i];const aside=ARM&&(ARM.side||'you');
  const cls=`zone ${kind==='st'?'st':''}${ARM&&side===aside&&ARM.kind===kind&&!x?' can':''}${ARM&&ARM.kind==='trib'&&side===aside&&kind==='m'&&x?(ARM.picked.includes(x.u)?' sel':' can'):''}`;
  if(!x)return `<button class="${cls}" data-z="${side}|${kind}|${i}" aria-label="Empty ${kind==='m'?'monster':'Spell/Trap'} zone"><span class="zl">${kind==='m'?'Monster':'S/T'}</span></button>`;
  const cd=getC(x);const isSel=sel.includes(x.u);
  const def=x.pos==='def'||(x.pos==='set'&&kind==='m');
  const inner=x.pos==='set'?`<span class="facedown">${side==='you'?esc(cd.name):'Set'}</span>`:cd.rid?`<span class="zimg" style="background-image:url('${artURL({id:tokenArt(x,cd)})}')"></span>`:tileSpan(cd);
  const badges=isMon(cd)&&x.pos!=='set'&&cd.lv?`<span class="lvbadge">Lv ${cd.lv}</span>${cd.tuner?'<span class="tbadge">T</span>':''}`:'';
  return `<button class="${cls} ${def?'def':''} ${isSel?'sel':''}" data-z="${side}|${kind}|${i}" aria-label="${esc(cd.name)}">${badges}${inner}</button>`;
}
function renderSim(){
  const zones=(side,kind)=>[0,1,2,3,4].map(i=>zoneHTML(side,kind,i)).join('');
  const top=a=>{const x=a[a.length-1];const cd=x&&getC(x);return cd&&cd.rid?artURL({id:cd.rid}):null};
  const slots=side=>{const P=S[side];const f=P.field?getC(P.field):null;return {
    deck:pileZ(`data-pile="${side}|deck"`,'Deck',P.deck.length,null,true),
    gy:pileZ(`data-pile="${side}|gy"`,'GY',P.gy.length,top(P.gy)),
    extra:pileZ(`data-pile="${side}|extra"`,'Extra',side==='you'?S.extra.length:S.opp.extra.length,null,true),
    field:pileZ(`data-pile="${side}|field"`+(ARM&&ARM.kind==='field'&&side===(ARM.side||'you')?' data-can="1"':''),'Field',null,f&&f.rid?artURL({id:f.rid}):null)}};
  const hand=S.hand.length?S.hand.map(x=>{const cd=getC(x);return cd.rid?`<button type="button" class="himg${ARM&&ARM.u===x.u?' armed':''}" data-h="${x.u}" aria-label="${esc(cd.name)}" style="background-image:url('${artURL({id:cd.rid})}')"></button>`:tile(cd,'',`data-h="${x.u}"`)}).join(''):'<span class="empty">Your hand is empty. Use "+ Add to hand".</span>';
  mountArena(arenaHTML({
    title:'Practice Board',sub:'Build any hand or field. Tap an empty zone to add a card, tap a card for actions.',
    tools:`<button class="abtn" id="rulesbtn" type="button" aria-pressed="${!RULES()}" title="Free setup lets you place any card anywhere, for building scenarios">${RULES()?'Rules: on':'Free setup: on'}</button><button class="abtn" id="loaddecks" type="button">Load decks</button><select id="preset" aria-label="Load a setup">${Object.entries(PRESETS).map(([k,p])=>`<option value="${k}">${p.label}</option>`).join('')}</select><button class="btn small" id="loadp">Load</button>`,
    oppPanel:lpPanel('Opponent',S.opp.deckName,'lpo',S.opp.lp,false,`<div class="lpbtns"><button class="abtn" data-pile="opp|hand">Hand ${S.opp.hand.length}</button><button class="abtn" data-pile="opp|ban">Banished ${S.opp.ban.length}</button></div>`),
    youPanel:lpPanel('You',S.you.deckName,'lpy',S.you.lp,true,`<div class="lpbtns"><span class="lpstat">Hand ${S.hand.length}</span><button class="abtn" data-pile="you|ban">Banished ${S.you.ban.length}</button></div>`),
    opp:slots('opp'),you:slots('you'),oppST:zones('opp','st'),oppM:zones('opp','m'),youM:zones('you','m'),youST:zones('you','st'),
    strip:ARM?(ARM.kind==='trib'?`Pick ${ARM.need} monster${ARM.need>1?'s':''} to Tribute (${ARM.picked.length}/${ARM.need}) · Esc to cancel`:'Tap a glowing zone to place the card · Esc to cancel'):RULES()?`Turn ${S.turn} · ${S.normalDone?'Normal Summon used':'Normal Summon available'}`:'Free setup: rules are off',
    actions:`${selMode?synPanel():''}${RULES()?'<button class="btn primary" id="endturn">End turn</button>':''}<button class="btn ${RULES()?'':'primary'}" id="addhand">+ Add to hand</button><button class="btn ${selMode?'primary':''}" id="synbtn">${selMode?'Cancel Synchro':'⭐ Synchro Summon'}</button><button class="btn" id="tokbtn">+ Token</button><button class="btn" id="clr">Clear board</button>`,
    log:S.log.map(l=>`<div>${esc(l)}</div>`).join('')||'<div>Nothing yet.</div>',
    hand}));
  bindSim();
}
function synMats(){const out=[];for(const z of S.you.m){if(z&&sel.includes(z.u))out.push(z)}return out}
function checkSyn(mats,sx){
  const syn=getC(sx);if(syn.kind!=='synchro')return {ok:false,why:'Fusion: not a Synchro'};
  const cds=mats.map(getC);
  if(mats.some(m=>m.pos==='set'))return {ok:false,why:'Materials must be face-up'};
  const tun=cds.filter(c=>c.tuner);const non=cds.filter(c=>!c.tuner);
  if(tun.length!==1)return {ok:false,why:tun.length?'Use exactly 1 Tuner':'Needs 1 Tuner'};
  const minNon=syn.minNon||1;if(non.length<minNon)return {ok:false,why:`Needs ${minNon}+ non-Tuner${minNon>1?'s':''}`};
  const sum=cds.reduce((a,c)=>a+(c.lv||0),0);
  if(sum!==syn.lv)return {ok:false,why:`Levels total ${sum}, needs ${syn.lv}`};
  const t=tun[0];
  if(t.gyOnly)return {ok:false,why:`${t.name} only works from the GY`};
  if(syn.req==='synchron'&&!t.synchron)return {ok:false,why:'Needs a "Synchron" Tuner'};
  if(syn.req==='blackwing'&&!t.blackwing)return {ok:false,why:'Needs a "Blackwing" Tuner'};
  if(t.onlySynchron&&syn.req!=='synchron')return {ok:false,why:'Quickdraw only makes "Synchron" Synchros'};
  if(t.debris&&(syn.race!=='Dragon'||non.some(c=>c.lv===4)))return {ok:false,why:'Debris: Dragon Synchro only, no Level 4 partners'};
  if(syn.nonRace&&non.some(c=>c.race!==syn.nonRace))return {ok:false,why:`Non-Tuners must be ${syn.nonRace}s`};
  return {ok:true};
}
function synPanel(){
  const mats=synMats();const cds=mats.map(getC);
  const sum=cds.reduce((a,c)=>a+(c.lv||0),0);const tn=cds.filter(c=>c.tuner).length;
  const opts=S.extra.map(x=>({x,r:checkSyn(mats,x)})).filter(o=>getC(o.x).kind==='synchro').sort((a,b)=>(b.r.ok-a.r.ok)||(getC(a.x).lv-getC(b.x).lv));
  return `<div class="synpanel"><div class="note">Tap your face-up monsters to choose materials.</div>
  <div class="sum">${mats.length?`${cds.map(c=>c.lv).join(' + ')} = Level ${sum}`:'No materials chosen'} · ${tn} Tuner${tn===1?'':'s'}</div>
  <div class="synlist">${mats.length?opts.map(o=>{const cd=getC(o.x);return `<div class="synopt ${o.r.ok?'ok':''}"><span><b>${esc(cd.name)}</b> (Lv ${cd.lv})<small>${o.r.ok?'Ready to summon':esc(o.r.why)}</small></span>${o.r.ok?`<button class="btn small primary" data-syn="${o.x.u}">Summon</button>`:''}</div>`}).join(''):''}</div></div>`;
}
function findZone(u){for(const side of ['you','opp'])for(const k of ['m','st']){const i=S[side][k].findIndex(z=>z&&z.u===u);if(i>-1)return {side,k,i}}if(S.you.field&&S.you.field.u===u)return {side:'you',k:'field'};if(S.opp.field&&S.opp.field.u===u)return {side:'opp',k:'field'};return null}
function removeFromField(u){const z=findZone(u);if(!z)return null;let x;if(z.k==='field'){x=S[z.side].field;S[z.side].field=null}else{x=S[z.side][z.k][z.i];S[z.side][z.k][z.i]=null}return {x,z}}
function sendTo(x,owner,dest){
  const cd=getC(x);x.pos='atk';
  if(cd.kind==='token'){log(`${cd.name} vanished (tokens never leave the field).`);return}
  const toExtra=(cd.kind==='synchro'||cd.kind==='fusion')&&(dest==='hand'||dest==='deck');
  if(toExtra){(owner==='you'?S.extra:S.opp.extra).push(x);log(`${cd.name} went back to ${owner==='you'?'your':"the opponent's"} Extra Deck.`);return}
  if(dest==='gy'){S[owner].gy.push(x);log(`${cd.name} was sent to the GY.`)}
  else if(dest==='ban'){S[owner].ban.push(x);log(`${cd.name} was banished.`)}
  else if(dest==='hand'){(owner==='you'?S.hand:S.opp.hand).push(x);log(`${cd.name} returned to ${owner==='you'?'your':"the opponent's"} hand.`)}
  else if(dest==='deck'){S[owner].deck.push(x);shuffle(S[owner].deck);log(`${cd.name} was shuffled into the Deck.`)}
}
function place(side,kind,i,x){
  const cd=getC(x);
  if(kind==='field'||(cd.kind==='spell'&&cd.sub==='Field')){if(S[side].field)sendTo(S[side].field,side,'gy');S[side].field=x;return true}
  if(i==null||S[side][kind][i]){i=S[side][kind].findIndex(z=>!z)}
  if(i<0){log('No free zone there.');return false}
  S[side][kind][i]=x;return true;
}
// Load a deck for each side: the Main Deck is shuffled into the Deck zone, the Extra Deck fills the Extra zone,
// and both players can draw an opening hand. The field starts empty.
function loadDecksDialog(){
  const opts=sel=>`<option value="">No deck</option>`+deckChoices().map(c=>`<option value="${esc(c.key)}" ${c.key===sel?'selected':''}>${esc(c.name)}</option>`).join('');
  const last=store.get('simdecks',{you:'d:Blackwing',opp:'d:Vayu Turbo',hand:true});
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>Load decks</h3><div class="meta">Each Main Deck is shuffled into its Deck zone and each Extra Deck into its Extra zone. This clears the board.</div>
    <div class="form"><label>Your deck<select id="ld-you">${opts(last.you)}</select></label><label>Opponent's deck<select id="ld-opp">${opts(last.opp)}</select></label>
    <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="ld-hand" ${last.hand?'checked':''}> Both players draw 5 cards</label></div>
    <div class="actions"><button class="btn primary" id="ld-go">Load decks</button></div>`,el=>{
    el.querySelector('#ld-go').onclick=()=>{
      const v={you:el.querySelector('#ld-you').value,opp:el.querySelector('#ld-opp').value,hand:el.querySelector('#ld-hand').checked};store.set('simdecks',v);
      S=newSim('empty');S.extra=[];
      for(const side of ['you','opp']){const key=v[side];if(!key)continue;const d=deckChoices().find(c=>c.key===key);if(!d)continue;
        S[side].deck=shuffle(d.d.main.map(id=>inst(simId(id))));const ex=d.d.extra.map(id=>inst(simId(id)));if(side==='you')S.extra=ex;else S.opp.extra=ex;S[side].deckName=d.name;
        log(`${side==='you'?'You':'The opponent'} loaded ${d.name}.`);if(v.hand)drawCards(side,5)}
      if(!v.you)S.extra=TOOLBOX.map(i=>inst(i));
      closeModal();selMode=false;sel=[];save();renderSim();
    };
  });
}
function bindSim(){
  const after=()=>{save();renderSim()};
  document.getElementById('lpo').onchange=e=>{S.opp.lp=+e.target.value||0;save()};
  document.getElementById('lpy').onchange=e=>{S.you.lp=+e.target.value||0;save()};
  document.getElementById('loadp').onclick=()=>{S=newSim(document.getElementById('preset').value);selMode=false;sel=[];after()};
  document.getElementById('loaddecks').onclick=loadDecksDialog;
  document.getElementById('rulesbtn').onclick=()=>{S.rules=!RULES();ARM=null;log(RULES()?'Rules are on: the board follows the game rules.':'Free setup is on: place any card anywhere.');after()};
  const et=document.getElementById('endturn');if(et)et.onclick=()=>{S.turn++;S.normalDone=false;S.you.m.forEach(z=>{if(z)z.posChanged=false});S.opp.m.forEach(z=>{if(z)z.posChanged=false});log(`Turn ${S.turn} begins. Your Normal Summon is available again.`);after()};
  document.getElementById('clr').onclick=()=>{S=newSim('empty');selMode=false;sel=[];after()};
  document.getElementById('addhand').onclick=()=>picker({dest:'hand'});
  document.getElementById('tokbtn').onclick=()=>picker({dest:'you|m',tab:'tokens'});
  document.getElementById('synbtn').onclick=()=>{selMode=!selMode;sel=[];renderSim()};
  app.querySelectorAll('[data-syn]').forEach(b=>b.onclick=()=>{
    const ex=S.extra.find(x=>x.u==b.dataset.syn);const cd=getC(ex);const mats=synMats();
    const freed=S.you.m.findIndex(z=>z&&z.u===mats[0].u);
    mats.forEach(m=>{removeFromField(m.u);sendTo(m,'you','gy')});
    S.extra=S.extra.filter(x=>x!==ex);ex.pos='atk';ex.turn=S.turn;ex.posChanged=false;S.you.m[freed]=ex;
    log(`Synchro Summoned ${cd.name} using ${mats.map(m=>getC(m).name).join(' + ')}.`);
    selMode=false;sel=[];after();
  });
  app.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{
    const [side,kind,i]=b.dataset.z.split('|');const x=S[side][kind][+i];
    if(ARM){
      if(ARM.kind==='trib'){if(side===(ARM.side||'you')&&kind==='m'&&x){ARM.picked=ARM.picked.includes(x.u)?ARM.picked.filter(u=>u!==x.u):[...ARM.picked,x.u];if(ARM.picked.length===ARM.need)tributeArmed();after()}else{ARM=null;renderSim()}return}
      if(b.classList.contains('can')){placeArmed(kind,+i);after()}else{ARM=null;renderSim()}return}
    if(selMode){if(side==='you'&&kind==='m'&&x){const cd=getC(x);if(x.pos==='set'){log('Face-down monsters cannot be Synchro Material.');renderSim();return}if(!cd.lv){return}sel=sel.includes(x.u)?sel.filter(u=>u!==x.u):[...sel,x.u];renderSim()}return}
    if(!x){if(RULES()){popMenu(b,'Empty zone',[['Turn on Free setup to place any card',()=>{S.rules=false;save();renderSim()}]],'In a game, cards come from the hand. Tap a card in your hand.');return}picker({dest:`${side}|${kind}|${i}`})}else fieldActions(x,side,kind,b);
  });
  app.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{if(ARM&&ARM.u==b.dataset.h){ARM=null;renderSim();return}ARM=null;handActions(S.hand.find(x=>x.u==b.dataset.h),b)});
  app.querySelectorAll('[data-pile]').forEach(b=>b.onclick=()=>{if(ARM&&b.dataset.can){placeArmed('field');after();return}if(ARM){ARM=null;renderSim();return}pileView(...b.dataset.pile.split('|'))});
  const st=document.querySelector('.astrip .phase');if(st)st.classList.toggle('hint',!!ARM);
}
function sheetBtns(title,sub,btns,anchor){
  // On a wide screen the menu opens on the card itself; on a phone it's a sheet.
  if(anchor&&window.innerWidth>=820){popMenu(anchor,title,btns.map(b=>[b[0],()=>{b[1]();save();renderSim()},b[2]]),sub);return}
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>${esc(title)}</h3><div class="meta">${sub}</div><div class="actions">${btns.map((b,i)=>`<button class="btn ${b[2]||''}" data-a="${i}">${b[0]}</button>`).join('')}</div>`,el=>{
    el.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{const f=btns[+x.dataset.a][1];closeModal();f();save();renderSim()});
  });
}
function readBtn(cd){return ['🔍 Enlarge card',()=>setTimeout(()=>showCard(cd.id,cd),0)]}
const RULES=()=>S.rules===true;
const isExtraCd=cd=>cd.kind==='synchro'||cd.kind==='fusion';
// Summon rules are read from the card's Edison text (the course's own summaries are plain English).
const realText=cd=>{const r=cd.rid&&BYID.get(cd.rid);return r?(r.ps||r.tx||''):(cd.text||'')};
const noNormal=cd=>/Cannot be Normal Summon|Must (first )?be Special Summoned/i.test(realText(cd));
const selfSummon=cd=>/Special Summon this card|Special Summon it|Must (first )?be Special Summoned/i.test(realText(cd))&&!isExtraCd(cd);
const tribsFor=cd=>cd.lv>=7?2:cd.lv>=5?1:0;
const byEffect=t=>RULES()?`${t} (by a card effect)`:t;
function fieldActions(x,side,kind,anchor){
  const cd=getC(x);const mon=kind==='m';const rules=RULES();const mine=side==='you';
  const b=[readBtn(cd)];let sub=`${mine?'Your':'Opponent\'s'} ${mon?'monster':'Spell/Trap'}${cd.lv?` · Level ${cd.lv}`:''}${cd.tuner?' · Tuner':''}`;
  if(mon){
    const fresh=x.turn===S.turn;const canMove=!rules||(mine&&!fresh&&!x.posChanged);
    if(x.pos==='set'){
      if(canMove)b.push(['Flip Summon',()=>{x.pos='atk';x.posChanged=true;log(`${cd.name} was Flip Summoned. Apply its FLIP effect if it has one.`)},'primary']);
      else if(rules&&mine)sub+=fresh?' · Set this turn: Flip Summon next turn':' · Already changed position this turn';
    }else if(canMove){
      b.push([x.pos==='atk'?'Switch to Defense':'Switch to Attack',()=>{x.pos=x.pos==='atk'?'def':'atk';x.posChanged=true;log(`${cd.name} is now in ${x.pos==='atk'?'Attack':'Defense'} Position.`)}]);
    }else if(rules&&mine)sub+=fresh?' · Arrived this turn: can change position next turn':' · Already changed position this turn';
    if(rules&&!mine)sub+=' · The opponent decides its position';
    if(x.pos!=='set')b.push([byEffect('Turn face-down'),()=>{x.pos='set';log(`${cd.name} was turned face-down.`)}]);
    if(!rules&&x.pos!=='set')b.push([x.pos==='atk'?'Set to Defense':'Set to Attack',()=>{x.pos=x.pos==='atk'?'def':'atk'}]);
    const other=mine?'opp':'you';
    b.push([byEffect(mine?'Give control to the opponent':'Take control'),()=>{removeFromField(x.u);if(!place(other,'m',null,x))place(side,'m',null,x);else log(`${cd.name} changed control.`)}]);
  }else{
    if(x.pos==='set'){
      const trapWait=rules&&x.turn===S.turn&&(cd.kind==='trap'||cd.sub==='Quick-Play');
      if(!trapWait)b.push(['Activate',()=>{x.pos='atk';log(`${cd.name} was activated. Apply its effect, then send it to the GY unless it stays on the field.`)},'primary']);
      else sub+=' · Set this turn: activate it from the next turn';
    }else if(!rules)b.push(['Set face-down',()=>{x.pos='set';log(`${cd.name} was Set.`)}]);
  }
  b.push([rules?'Send to GY (resolved or destroyed)':'Destroy / send to GY',()=>{removeFromField(x.u);sendTo(x,side,'gy')}]);
  b.push([byEffect('Banish'),()=>{removeFromField(x.u);sendTo(x,side,'ban')}]);
  b.push([byEffect('Return to hand'),()=>{removeFromField(x.u);sendTo(x,side,'hand')}]);
  sheetBtns(cd.name,sub,b,anchor);
}
function handActions(x,anchor){
  const cd=getC(x);const take=()=>{S.hand=S.hand.filter(h=>h!==x)};
  const arm=(mode,kind,extra)=>()=>{ARM=Object.assign({u:x.u,mode,kind,side:'you'},extra||{});renderSim()};
  const b=[];let sub='In your hand';
  if(isMon(cd)){
    if(!RULES())b.push(['Summon (Attack)',arm('atk','m'),'primary'],['Summon (Defense)',arm('def','m')],['Set face-down',arm('set','m')]);
    else{
      const need=tribsFor(cd);const mine=S.you.m.filter(Boolean).length;
      if(noNormal(cd))sub='Can’t be Normal Summoned';
      else if(S.normalDone)sub='Normal Summon already used this turn';
      else if(need&&mine<need)sub=`Needs ${need} Tribute${need>1?'s':''}: you control ${mine} monster${mine===1?'':'s'}`;
      else if(need)b.push([`Tribute Summon (${need})`,arm('atk','trib',{need,picked:[]}),'primary'],[`Tribute Set (${need})`,arm('set','trib',{need,picked:[]})]);
      else b.push(['Normal Summon',arm('atk','m',{normal:true}),'primary'],['Set face-down',arm('set','m',{normal:true})]);
      if(selfSummon(cd))b.push(['Special Summon by its own effect (check its condition)',arm('atk','m')]);
    }
  }
  else if(cd.sub==='Field')b.push(['Activate in the Field Zone',arm('atk','field'),'primary']);
  else if(cd.kind==='trap')b.push(['Set face-down',arm('set','st'),'primary'],...(RULES()?[]:[['Activate',arm('atk','st')]]));
  else b.push(['Activate',arm('atk','st'),'primary'],['Set face-down',arm('set','st')]);
  b.push([byEffect('Discard to GY'),()=>{take();S.you.gy.push(x);log(`Discarded ${cd.name}.`);if(x.id==='dandylion'){addTokens('fluff',2)}}]);
  b.push([byEffect('Banish'),()=>{take();S.you.ban.push(x);log(`Banished ${cd.name} from hand.`)}]);
  if(!RULES())b.push(['Remove from hand',()=>{take();log(`Removed ${cd.name}.`)}]);
  b.push(readBtn(cd));
  sheetBtns(cd.name,sub,b,anchor);
}
// Place the armed hand card in the zone the player tapped.
function placeArmed(kind,i){
  const side=ARM.side||'you';const hand=side==='you'?S.hand:S.opp.hand;
  const x=hand.find(h=>h.u===ARM.u);if(!x){ARM=null;return}const cd=getC(x);const mode=ARM.mode;
  hand.splice(hand.indexOf(x),1);x.pos=mode;x.turn=S.turn;x.posChanged=false;if(ARM.normal&&side==='you')S.normalDone=true;
  if(kind==='field'){if(S.you.field)sendTo(S.you.field,'you','gy');S.you.field=x;log(`Activated ${cd.name} in the Field Zone.`)}
  else{S[side][kind][i]=x;const who=side==='you'?'You':'The opponent';log(kind==='m'?(mode==='set'?`${who} Set a monster.`:`${who} summoned ${cd.name}.`):(mode==='set'?`${who} Set a card.`:`${who} activated ${cd.name}.`))}
  ARM=null;
}
// Tribute Summon: the picked monsters go to the GY and the new monster takes the first freed zone.
function tributeArmed(){
  const side=ARM.side||'you';const hand=side==='you'?S.hand:S.opp.hand;const x=hand.find(h=>h.u===ARM.u);if(!x){ARM=null;return}
  const cd=getC(x);const P=S[side];let zi=-1;
  ARM.picked.forEach(u=>{const k=P.m.findIndex(z=>z&&z.u===u);if(zi<0)zi=k;const y=P.m[k];P.m[k]=null;sendTo(y,side,'gy')});
  hand.splice(hand.indexOf(x),1);x.pos=ARM.mode;x.turn=S.turn;x.posChanged=false;P.m[zi]=x;if(side==='you')S.normalDone=true;
  log(`${side==='you'?'You':'The opponent'} Tribute ${ARM.mode==='set'?'Set a monster':'Summoned '+cd.name}.`);ARM=null;
}
function addTokens(id,n){let made=0;for(let k=0;k<n;k++){if(place('you','m',null,inst(id,'def')))made++}if(made)log(`${C[id].name} ×${made} appeared${id==='fluff'?' from Dandylion':''}.`)}
// Cards shown as their art in a grid (pile views, the card picker): a card without art keeps its drawn tile.
function artGrid(items,attr){
  return `<div class="pick-grid">${items.map(({key,cd})=>`<button type="button" class="pick-c" ${attr}="${key}" aria-label="${esc(cd.name)}">${cd.rid?`<span class="pimg" style="background-image:url('${artURL({id:cd.rid})}')"></span>`:`<span class="pimg ptile">${tileSpan(cd)}</span>`}<small>${esc(cd.name)}</small></button>`).join('')}</div>`}
function pileList(side,p){return p==='extra'?(side==='you'?S.extra:S.opp.extra):p==='hand'?S.opp.hand:S[side][p]}
function drawCards(side,n){const P=S[side];let k=0;for(;k<n&&P.deck.length;k++){const x=P.deck.pop();(side==='you'?S.hand:P.hand).push(x)}log(`${side==='you'?'You':'The opponent'} drew ${k} card${k===1?'':'s'}.`)}
function pileView(side,p){
  if(p==='field'){const f=S[side].field;if(f)fieldActionsField(f,side);else picker({dest:`${side}|field`});return}
  const list=pileList(side,p);const names={gy:'Graveyard',ban:'Banished',extra:'Extra Deck',deck:'Deck',hand:'hand'};
  const who=side==='you'?'Your':"Opponent's";
  const shown=p==='deck'?[...list].sort((a,b)=>getC(a).name.localeCompare(getC(b).name)):list;
  const tools=p==='deck'?`<div class="actions" style="grid-template-columns:repeat(3,1fr)"><button class="btn" data-dk="1">Draw 1</button><button class="btn" data-dk="5">Draw 5</button><button class="btn" data-dk="shuffle">Shuffle</button></div>`:p==='extra'?'<div class="actions"><button class="btn" id="addex">+ Add a card to the Extra Deck</button></div>':'';
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>${who} ${names[p]} (${list.length})</h3><div class="meta">${p==='deck'?'Shown in name order. Tap a card to move it.':'Tap a card to move it.'}</div>${tools}
  ${list.length?artGrid(shown.map(x=>({key:x.u,cd:getC(x)})),'data-u'):'<p class="note">Empty.</p>'}`,el=>{
    el.classList.add('wide');
    el.querySelectorAll('[data-dk]').forEach(b=>b.onclick=()=>{const v=b.dataset.dk;closeModal();if(v==='shuffle'){shuffle(S[side].deck);log(`${who} Deck was shuffled.`)}else drawCards(side,+v);save();renderSim()});
    el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{
      const x=list.find(y=>y.u==b.dataset.u);const cd=getC(x);const take=()=>{const i=list.indexOf(x);list.splice(i,1)};
      const ex=cd.kind==='synchro'||cd.kind==='fusion';const btns=[readBtn(cd)];
      if(p==='hand'){ // the opponent's hand: play it like your own
        if(isMon(cd)&&!ex){const need=RULES()?tribsFor(cd):0;
          if(need){const have=S.opp.m.filter(Boolean).length;if(have>=need)btns.push([`Tribute Summon (${need})`,()=>{ARM={u:x.u,mode:'atk',kind:'trib',side:'opp',need,picked:[]}},'primary'],[`Tribute Set (${need})`,()=>{ARM={u:x.u,mode:'set',kind:'trib',side:'opp',need,picked:[]}}]);}
          else btns.push(['Summon in Attack Position',()=>{ARM={u:x.u,mode:'atk',kind:'m',side:'opp'}},'primary'],['Set face-down',()=>{ARM={u:x.u,mode:'set',kind:'m',side:'opp'}}])}
        else if(!isMon(cd)){if(!(RULES()&&cd.kind==='trap'))btns.push(['Activate',()=>{ARM={u:x.u,mode:'atk',kind:cd.sub==='Field'?'field':'st',side:'opp'}},'primary']);btns.push(['Set face-down',()=>{ARM={u:x.u,mode:'set',kind:'st',side:'opp'}}])}
        btns.push(['Discard to GY',()=>{take();S[side].gy.push(x);log(`The opponent discarded ${cd.name}.`)}],['Return to Deck',()=>{take();S[side].deck.push(x);shuffle(S[side].deck);log('A card went back into the opponent\'s Deck.')}]);
      }else{
        if(p==='extra'&&RULES()){
          if(cd.kind==='synchro'&&side==='you')btns.push(['Synchro Summon with monsters on the field',()=>{selMode=true;sel=[];log(`Pick a Tuner and non-Tuners whose Levels add up to ${cd.lv} for ${cd.name}.`)},'primary']);
          else if(cd.kind==='fusion')btns.push(['Needs Polymerization or its own summon rule: use Free setup',()=>{}]);
        }else if(isMon(cd)&&(p!=='deck'||!ex))btns.push([p==='extra'?'Special Summon to the field':byEffect('Special Summon'),()=>{take();x.pos='atk';x.turn=S.turn;x.posChanged=false;if(place(side,'m',null,x))log(`Special Summoned ${cd.name} from the ${names[p]}.`);else list.push(x)},'primary']);
        if(p!=='extra'&&!ex)btns.push(['Add to hand',()=>{take();(side==='you'?S.hand:S.opp.hand).push(x);log(`${cd.name} was added to ${side==='you'?'your':"the opponent's"} hand.`)}]);
        if(p!=='gy')btns.push(['Send to GY',()=>{take();S[side].gy.push(x);log(`${cd.name} was sent to the GY.`)}]);
        if(p!=='ban')btns.push(['Banish',()=>{take();S[side].ban.push(x);log(`${cd.name} was banished.`)}]);
      }
      btns.push(['Remove',()=>{take();log(`Removed ${cd.name}.`)}]);
      sheetBtns(cd.name,`${who} ${names[p]}`,btns);
    });
    const ad=el.querySelector('#addex');if(ad)ad.onclick=()=>picker({dest:side==='you'?'extra':'oppextra',tab:'synchro'});
  });
}
function fieldActionsField(x,side){const cd=getC(x);sheetBtns(cd.name,'Field Spell',[['Send to GY',()=>{S[side].field=null;sendTo(x,side,'gy')}],readBtn(cd)])}
function picker(opt){
  let tab=opt.tab||'all',q='';
  const destLabel=d=>{if(d==='hand')return 'your hand';if(d==='extra')return 'your Extra Deck';if(d==='oppextra')return "the opponent's Extra Deck";const [s,k]=d.split('|');return `${s==='you'?'your':'the opponent\'s'} ${k==='m'?'monster zone':k==='st'?'Spell/Trap zone':'Field Zone'}`};
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>Add a card</h3><div class="meta">Goes to ${destLabel(opt.dest)}.</div>
  <input type="search" id="pq" placeholder="Search cards" aria-label="Search cards" style="width:100%">
  <div class="tabs" id="ptabs">${[['all','All'],['monster','Monsters'],['tuner','Tuners'],['synchro','Synchros'],['spell','Spells'],['trap','Traps'],['tokens','Tokens'],['custom','Custom card']].map(([k,t])=>`<button class="chip ${k===tab?'on':''}" data-t="${k}">${t}</button>`).join('')}</div>
  <div id="pbody"></div>`,el=>{
    const body=el.querySelector('#pbody');el.classList.add('wide');
    const add=id=>{
      const x=inst(id);const cd=getC(x);closeModal();
      if(opt.dest==='hand'){S.hand.push(x);log(`Added ${cd.name} to your hand.`)}
      else if(opt.dest==='extra'){S.extra.push(x);log(`Added ${cd.name} to your Extra Deck.`)}
      else if(opt.dest==='oppextra'){S.opp.extra.push(x);log(`Added ${cd.name} to the opponent's Extra Deck.`)}
      else{const [s,k,i]=opt.dest.split('|');let kind=k;if(k==='field')kind='field';else if(isMon(cd))kind='m';else kind='st';
        if(cd.kind==='token'){x.pos='def'}
        if(kind==='st'&&s==='opp')x.pos='set';
        if(place(s,kind,kind===k?(i!=null?+i:null):null,x))log(`Placed ${cd.name} on ${s==='you'?'your':'the opponent\'s'} field.`)}
      save();renderSim();
    };
    function draw(){
      if(tab==='custom'){
        body.innerHTML=`<form class="form" id="cform"><label for="cn">Name<input type="text" id="cn" required placeholder="My monster"></label>
        <div class="two"><label for="ck">Kind<select id="ck"><option value="effect">Monster</option><option value="tuner">Tuner monster</option><option value="synchro">Synchro (goes to Extra Deck)</option><option value="spell">Spell</option><option value="trap">Trap</option></select></label>
        <label for="cl">Level<input type="number" id="cl" min="1" max="12" value="4"></label></div>
        <div class="two"><label for="ca">ATK<input type="number" id="ca" value="1500" step="100"></label><label for="cd">DEF<input type="number" id="cd" value="1000" step="100"></label></div>
        <label for="cat">Attribute<select id="cat">${['DARK','LIGHT','EARTH','WATER','FIRE','WIND'].map(a=>`<option>${a}</option>`).join('')}</select></label>
        <button class="btn primary" type="submit">Add card</button></form>`;
        body.querySelector('#cform').onsubmit=e=>{e.preventDefault();
          const k=body.querySelector('#ck').value;const id='x'+(uid++);
          const base={id,name:body.querySelector('#cn').value.trim()||'Custom card',text:'Custom card made on the practice board.'};
          if(k==='spell'||k==='trap')Object.assign(base,{kind:k,sub:'Normal'});
          else Object.assign(base,{kind:k==='tuner'?'effect':k,tuner:k==='tuner',lv:+body.querySelector('#cl').value||1,atk:+body.querySelector('#ca').value||0,def:+body.querySelector('#cd').value||0,attr:body.querySelector('#cat').value,race:'Custom'});
          S.custom[id]=base;
          if(k==='synchro'&&opt.dest!=='extra'){opt.dest='extra'}
          add(id);
        };return;
      }
      if(tab==='tokens'){
        body.innerHTML=`<div class="pick-list">${['fluff','sheep'].map(id=>`<button class="pick" data-id="${id}"><span class="dot" style="background:${FRAME.token[0]}"></span>${C[id].name}<small>Lv 1 · 0/0</small></button>`).join('')}</div>
        <form class="form" id="tform" style="margin-top:10px"><div class="two"><label for="tl">Custom token Level<input type="number" id="tl" min="1" max="12" value="1"></label><label for="ta">ATK<input type="number" id="ta" value="0" step="100"></label></div><button class="btn" type="submit">Add custom token</button></form>`;
        body.querySelector('#tform').onsubmit=e=>{e.preventDefault();const id='x'+(uid++);const lv=+body.querySelector('#tl').value||1;const atk=+body.querySelector('#ta').value||0;S.custom[id]={id,name:`Token (Lv ${lv})`,kind:'token',lv,atk,def:0,attr:'EARTH',race:'Token',text:'A custom token.'};add(id)};
      }else{
        // Every Edison-legal card. With no search, the lesson cards come first so the usual pieces are one tap away.
        const f=Object.assign(blankFilter(),{q,kind:{monster:'main',spell:'spell',trap:'trap',synchro:'extra'}[tab]||'',ab:tab==='tuner'?'Tuner':''});
        if(tab==='monster')f.kind='monster';
        let list=searchCards(f).filter(r=>tab!=='monster'||!isExtraR(r));
        if(!q){const les=new Set(Object.keys(LESSON_BY_RID).map(Number));list=[...list.filter(r=>les.has(r.id)),...list.filter(r=>!les.has(r.id))]}
        const lim=60;
        body.innerHTML=`<p class="note" style="margin:4px 0 0">${list.length.toLocaleString()} card${list.length===1?'':'s'}${list.length>lim?`. Showing ${lim}: type to narrow it down.`:''}</p>${artGrid(list.slice(0,lim).map(r=>{const cd=getC({id:simId(r.id)});return {key:cd.id,cd}}),'data-id')||'<p class="note">No match. Try the Custom card tab.</p>'}`;
      }
      body.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>add(b.dataset.id));
    }
    el.querySelector('#pq').oninput=e=>{q=e.target.value;if(tab==='custom'||tab==='tokens'){tab='all';el.querySelectorAll('#ptabs .chip').forEach(x=>x.classList.toggle('on',x.dataset.t==='all'))}draw()};
    el.querySelector('#ptabs').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;tab=b.dataset.t;el.querySelectorAll('#ptabs .chip').forEach(x=>x.classList.toggle('on',x===b));draw()};
    draw();
  });
}

/* ============ DUEL THE COMPUTER (on the rules engine, 2026-11-20) ============
 The duel runs on js/engine.js: every rule and every scripted card effect is automatic. The page only shows the
 board and answers the engine's prompts: your free actions (tap a card for its menu), responses (Activate or Pass),
 picks (tap the glowing cards), and yes/no or option choices (buttons). The computer (js/ai.js) answers its own
 prompts, a short pause apart so you can follow. Cards from decks beyond the 5 Best decks may play without their
 effect until they are scripted; the setup screen marks which decks are fully automated. */
const DIFFS={easy:['Easy','Often plays at random and walks into traps.'],normal:['Normal','Tries every play it has and picks the one that leaves it best off.'],hard:['Hard','Also looks a move further ahead and attacks carefully into Set cards.']};
let G=null;
let DSET=Object.assign({you:'d:Blackwing',cpu:'random',diff:'normal',first:'random'},store.get('duelsetup',{}));
const dnum=v=>{const x=parseInt(v,10);return isNaN(x)?0:x};
const dAtk=x=>dnum(getC(x).atk),dDef=x=>dnum(getC(x).def);
const isMonC=cd=>!['spell','trap'].includes(cd.kind);
const tribNeeded=cd=>cd.lv>=7?2:cd.lv>=5?1:0;
const freeZone=a=>a.findIndex(z=>!z);
const EG=()=>window.EdisonEngine;
let ENGINE_READY=false;
function engineReady(){if(!ENGINE_READY&&window.EdisonEngine){EG().init(DB);ENGINE_READY=true}return ENGINE_READY}
function deckChoices(){const saved=Object.values(BS.saved||{}).filter(d=>d.main.length>=20).map(d=>({key:'s:'+d.name,name:d.name+' (yours)',d}));return [...saved,...DECKS.map(d=>({key:'d:'+d.name,name:d.name,d}))]}
const deckAuto=d=>engineReady()&&[...d.main,...(d.extra||[])].every(id=>{const r=BYID.get(id);return !r||EG().scripted(r.n)});
function pickDeck(key){const all=deckChoices();if(key==='random'){const auto=all.filter(c=>c.key.startsWith('d:')&&deckAuto(c.d));const pool=auto.length?auto:all.filter(c=>c.key.startsWith('d:'));return pool[Math.floor(Math.random()*pool.length)]}return all.find(c=>c.key===key)||all.find(c=>c.key.startsWith('d:'))}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startDuel(){
  engineReady();
  const you=pickDeck(DSET.you),cpu=pickDeck(DSET.cpu);
  const first=DSET.first==='you'?0:DSET.first==='cpu'?1:Math.round(Math.random());
  const g=EG().newDuel({decks:[{name:you.name,main:you.d.main,extra:you.d.extra||[]},{name:cpu.name,main:cpu.d.main,extra:cpu.d.extra||[]}],first,names:['You','The computer']});
  G={g,level:DSET.diff,sel:[],hint:false,lastTurn:0,busy:false,auto:[deckAuto(you.d),deckAuto(cpu.d)]};
  duelStep();
}
/* Run the computer's prompts, a short pause apart; stop on the player's prompt. */
function duelStep(){
  if(!G)return;const g=G.g;
  if(G.lastTurn!==g.turnNo){G.hint=false;G.lastTurn=g.turnNo}
  clearTimeout(G.timer);
  if(g.prompt&&g.prompt.p===1){G.busy=true;renderDuel();const mine=G;
    G.timer=setTimeout(()=>{if(G!==mine)return;let k;try{k=EdisonAI.decide(g,1,G.level)}catch(e){console.error(e);k=[g.prompt.opts.find(o=>o.key==='pass'||o.key==='end'||o.key==='endbp')?.key||g.prompt.opts[0].key]}
      EG().act(g,k);duelStep()},g.prompt.type==='idle'?650:450);return}
  G.busy=false;renderDuel();
}
function duelAct(keys){if(!G||G.busy)return;closePop();if(modal.innerHTML)closeModal();G.sel=[];EG().act(G.g,keys);duelStep()}
const eFind=u=>{const g=G.g;for(const P of g.p)for(const z of ['hand','m','st','gy','ban','deck','extra'])for(const c of P[z])if(c&&c.u===u)return c;if(g.p[0].fz&&g.p[0].fz.u===u)return g.p[0].fz;if(g.p[1].fz&&g.p[1].fz.u===u)return g.p[1].fz;return null};
const TOKEN_ART={'tok-sheep':73915052,'tok-sheep-token':73915052,'tok-gorz':44330099,'tok-emissary-of-darkness-token':44330099,'tok-fluff-token':15341822};
const eNoArt=c=>typeof c.id==='string'&&c.id.startsWith('tok-')&&!TOKEN_ART[c.id];
const eArt=c=>{if(eNoArt(c))return BACK;const id=TOKEN_ART[c.id]||c.id;const r=BYID.get(id);if(r&&r.arts)return artURL({id:r.arts[c.u%r.arts.length]});return artURL({id})};
const eShow=c=>{if(eNoArt(c))return;const id=TOKEN_ART[c.id]||c.id;if(BYID.has(id))setTimeout(()=>showReal(id),0)};
/* ---- turn hints (Zack, 2026-11-17: "tooltips each turn that the player can reveal to see what they should do") ----
 The hint panel reads the engine's position through a small view (hintView) shaped like the first duel's state, so
 the teaching steps below work unchanged; it also shows the play the computer itself would pick in your seat. */
let HG=null;
function hintView(){
  const g=G.g;const pr=g.prompt;
  const conv=c=>c&&({u:c.u,id:simId(TOKEN_ART[c.id]||c.id),pos:c.pos==='up'?'atk':c.pos,turn:c.turnIn,attacked:c.attacks>0,posChanged:c.posChanged});
  const side=P=>({lp:P.lp,hand:P.hand.map(conv),m:P.m.map(conv),st:P.st.map(conv),gy:P.gy.map(conv),extra:P.extra.map(conv),deck:P.deck});
  return {p:[side(g.p[0]),side(g.p[1])],phase:g.phase,turnNo:g.turnNo,normalDone:g.ns[0]>=1,ui:pr&&pr.type==='pick'&&/hand limit/.test(pr.text)?{mode:'discard'}:null};
}
const dText=x=>{const cd=getC(x);const r=cd.rid&&BYID.get(cd.rid);return (r&&(r.ps||r.tx))||cd.text||''};
const dAttr=x=>{const cd=getC(x);const r=cd.rid&&BYID.get(cd.rid);return cd.attr||(r&&r.a)||''};
const dNm=x=>getC(x).name;
const canNormalC=x=>{const cd=getC(x);return isMonC(cd)&&!['synchro','fusion','token'].includes(cd.kind)&&!/Cannot be Normal Summoned/i.test(dText(x))};
const selfSS=x=>/Special Summon this card \(from your hand\)|Must (first )?be Special Summoned \(from your hand\)|You can Special Summon this card(?! from your (GY|Graveyard))|If you take battle damage while this card is in your hand: You can Special Summon it/i.test(dText(x));
const isFlip=x=>/^\s*①?\s*FLIP:/m.test(dText(x));
const HOLD=['Gorz the Emissary of Darkness','Tragoedia','Battle Fader','Necro Gardna','Honest'];
const HTIPS={
 'Mystical Space Typhoon':'A Quick-Play. Set it and you can use it on their turn too (not the turn you Set it), for example on a card they just flipped.',
 'Heavy Storm':'Destroys every Spell and Trap on the field, yours included. Best when they have more Set cards than you.',
 'Giant Trunade':'Returns every Spell and Trap to its owner’s hand, yours too. After it resolves, Set your own cards again.',
 'Solemn Judgment':'Costs half your LP. Save it for the summon or card that would swing the duel.',
 'Mirror Force':'When one of their monsters attacks, all their Attack Position monsters are destroyed. Set it and wait.',
 'Torrential Tribute':'Destroys every monster on the field when a monster is summoned. Best when they have more monsters than you.',
 'Bottomless Trap Hole':'Destroys and banishes a monster with 1500 or more ATK as it is summoned, so it can’t come back from the GY.',
 'Dimensional Prison':'Banishes the monster that attacks.',
 'Trap Dustshoot':'Only works while they hold 4 or more cards, so it is strongest early in the duel.',
 'Book of Moon':'Turns a face-up monster face-down. It stops an attack, or turns their big monster into a Defense Position target for your attack.',
 'Call of the Haunted':'Brings back a monster from your GY in Attack Position. A strong monster or a Tuner for a Synchro is the usual pick.',
 'Starlight Road':'Stops a card that would destroy 2 or more of your cards, like Heavy Storm or Torrential Tribute, and can bring out Stardust Dragon.',
 'Brain Control':'Pay 800 LP to take a face-up monster until the End Phase. Attack with it, then Tribute it or use it for a Synchro so it never goes back.',
 'Mind Control':'Takes a monster until the End Phase. It can’t attack or be Tributed, but it is off their field while you attack.',
 'Smashing Ground':'Destroys their face-up monster with the highest DEF. You don’t pick a target, so check which one that is.',
 'Allure of Darkness':'Draw 2, then banish a DARK from your hand. With no DARK in hand you lose your whole hand, so check first.',
 'Upstart Goblin':'Draws 1 card and gives them 1000 LP.',
 'Pot of Avarice':'Needs 5 monsters in your GY. Shuffles them back and draws 2.',
 'Gold Sarcophagus':'The card you banish comes to your hand in your second Standby Phase after this. Pick a card you will want then.',
 'Dust Tornado':'A Trap: destroy one of their Spells or Traps, then you can Set a card from your hand.',
 'Compulsory Evacuation Device':'A Trap that returns a monster to the hand. A Synchro sent back goes to the Extra Deck instead.',
 'Royal Oppression':'Either player can pay 800 LP to stop a Special Summon. Strong against decks that Special Summon a lot.',
 'Gorz the Emissary of Darkness':'Keep it in your hand. When their card deals you damage while you control no cards, it can come out for free.',
 'Tragoedia':'Keep it in your hand. When you take battle damage it can come out, and it gains 600 ATK and DEF for each card in your hand.',
 'Battle Fader':'Keep it in your hand. When they attack you directly, it comes out and ends the Battle Phase.',
 'Necro Gardna':'Its effect works from the GY: on their turn, banish it to stop one attack. Discarding it is fine.',
 'Caius the Shadow Monarch':'Tribute Summon it to banish any card on the field, with 1000 damage if that card is a DARK monster.',
 'Sangan':'When it goes from the field to the GY you add a monster with 1500 or less ATK from your Deck. Losing it in battle is a fair trade.',
 'Dark Armed Dragon':'Needs exactly 3 DARKs in your GY to Special Summon. Then it can banish a DARK from your GY to destroy any card.',
 'Cyber Dragon':'If only your opponent controls a monster, Special Summon it from your hand. It doesn’t use your Normal Summon.',
 'Chaos Sorcerer':'Special Summon it by banishing a LIGHT and a DARK monster from your GY. It can banish a face-up monster, but then it can’t attack that turn.',
 'Card Trooper':'Its effect sends up to 3 cards from your Deck to the GY for 500 ATK each, and you draw a card when it is destroyed.',
 'Spirit Reaper':'Can’t be destroyed by battle, so it blocks attacks well. It is destroyed if an effect targets it.',
 'Morphing Jar':'FLIP: both players discard their hands and draw 5. Set it when your hand is small.',
 'Ryko, Lightsworn Hunter':'FLIP: destroy a card on the field. Set it and let them attack into it, or Flip Summon it yourself.',
 'Super-Nimble Mega Hamster':'FLIP: Special Summon a Level 3 or lower Beast from your Deck face-down. Set it.',
 'Plaguespreader Zombie':'A Level 2 Tuner that can come back from the GY by putting a card from your hand on top of your Deck.',
 'Thunder King Rai-Oh':'1900 ATK for a Normal Summon, and while it is face-up neither player can search their Deck.',
 'D.D. Warrior Lady':'After it battles a monster you can banish both. Good against a monster you can’t beat.',
 'Honest':'Discard it when your LIGHT monster battles to add the opposing monster’s ATK. Keep it in hand.',
};
function dSynOptions(pool,must,extra){
  const out=[];const n=pool.length;
  for(let mask=1;mask<(1<<n);mask++){const mats=pool.filter((_,i)=>mask&(1<<i));if(mats.length<2||(must&&!mats.includes(must)))continue;
    for(const ex of extra)if(getC(ex).kind==='synchro'&&checkSyn(mats,ex).ok)out.push({ex,mats})}
  return out.sort((a,b)=>dAtk(b.ex)-dAtk(a.ex));
}
function dHint(){
  const P=HG.p[0],O=HG.p[1];const steps=[];const tips=[];
  const add=(t,why,us)=>steps.push({t,why,us:(us||[]).filter(Boolean).map(x=>x.u)});
  const hand=P.hand,inH=n=>hand.find(x=>dNm(x)===n);
  const myM=P.m.filter(Boolean),opM=O.m.filter(Boolean),opUp=opM.filter(z=>z.pos!=='set'),opDown=opM.filter(z=>z.pos==='set');
  const opAtk=opUp.filter(z=>z.pos==='atk');const opST=O.st.filter(Boolean).length,myST=P.st.filter(Boolean).length;
  const opBest=opAtk.slice().sort((a,b)=>dAtk(b)-dAtk(a))[0];const opBestAtk=opBest?dAtk(opBest):0;
  const opThreat=opUp.slice().sort((a,b)=>dAtk(b)-dAtk(a))[0];
  const canBattle=HG.turnNo>1;const freeST=P.st.filter(z=>!z).length;
  const nameList=a=>a.map(dNm).join(', ');
  hand.forEach(x=>{const t=HTIPS[dNm(x)];if(t&&!tips.some(q=>q[0]===dNm(x)))tips.push([dNm(x),t])});
  // Discarding at the End Phase
  if(HG.ui&&HG.ui.mode==='discard'){
    const val=x=>{const n=dNm(x);if(n==='Necro Gardna')return -1;if(HTIPS[n])return 3000;const cd=getC(x);return isMonC(cd)?dAtk(x)+(tribNeeded(cd)?-800:0):1200};
    const w=hand.slice().sort((a,b)=>val(a)-val(b))[0];
    add(`Discard ${dNm(w)}`,dNm(w)==='Necro Gardna'?'Necro Gardna works from the GY, so discarding it costs you nothing.':'It is the card you are least likely to need. Keep your staples and your best monsters.',[w]);
    return {head:'End Phase: discard down to 6',steps,tips};
  }
  if(HG.ui&&HG.ui.mode==='target'){const a=myM.find(z=>z.u===HG.ui.u);if(a){const beat=opM.filter(z=>z.pos==='atk'?dAtk(z)<dAtk(a):z.pos==='def'&&dDef(z)<dAtk(a));
    if(!opM.length)add('Attack directly','They have no monsters, so all of its ATK goes to their LP.');
    else if(beat.length){const t=beat.sort((x,y)=>dAtk(y)-dAtk(x))[0];add(`Attack ${dNm(t)}`,t.pos==='atk'?`${dAtk(a)} ATK beats its ${dAtk(t)} ATK: it is destroyed and they take ${dAtk(a)-dAtk(t)}.`:`${dAtk(a)} ATK beats its ${dDef(t)} DEF: it is destroyed (no damage to LP in Defense Position).`,[t])}
    else if(opDown.length)add('Attack the face-down monster, or cancel','You can’t see its DEF. Nothing face-up is weaker than this attacker.',opDown);
    else add('Cancel this attack',`${dNm(a)} beats none of their monsters, so the attack would cost you.`)}
    return {head:'Choosing a target',steps,tips}}
  // Battle Phase
  if(HG.phase==='battle'){
    const atk=myM.filter(z=>z.pos==='atk'&&!z.attacked).sort((a,b)=>dAtk(a)-dAtk(b));
    if(!atk.length){add('Go to Main Phase 2','None of your monsters can attack anymore.');return {head:'Battle Phase',steps,tips}}
    if(!opM.length){const tot=atk.reduce((s,z)=>s+dAtk(z),0);
      add(tot>=O.lp?`Attack directly with everything: that is game (${tot} damage, they have ${O.lp} LP)`:`Attack directly with ${atk.length>1?'every monster':dNm(atk[0])}`,`They control no monsters, so every attack hits their LP${tot<O.lp?` for ${tot} in total`:''}.`,atk);
    }else{
      const left=atk.slice();const plan=[];
      const targets=opUp.slice().sort((a,b)=>(b.pos==='atk'?dAtk(b):dDef(b))-(a.pos==='atk'?dAtk(a):dDef(a)));
      for(const t of targets){const v=t.pos==='atk'?dAtk(t):dDef(t);const a=left.find(z=>dAtk(z)>v);if(!a)continue;left.splice(left.indexOf(a),1);plan.push([a,t])}
      plan.forEach(([a,t])=>add(`Attack ${dNm(t)} with ${dNm(a)}`,t.pos==='atk'?`${dAtk(a)} ATK beats ${dAtk(t)} ATK: it is destroyed and they take ${dAtk(a)-dAtk(t)}.`:`${dAtk(a)} ATK beats ${dDef(t)} DEF. It is in Defense Position, so it is destroyed but they take no damage.`,[a,t]));
      const clearsUp=plan.length===opUp.length;
      if(opDown.length&&left.length){const a=left[left.length-1];left.splice(left.length-1,1);
        add(`Attack the face-down monster with ${dNm(a)}`,`You can’t see its DEF, so use your strongest free attacker. Set monsters are often FLIP monsters like Ryko or Morphing Jar.`,[a,...opDown])}
      else if(clearsUp&&!opDown.length&&left.length)add(`Then attack directly with ${nameList(left)}`,'Once their field is empty, your remaining monsters hit their LP.',left);
      const idle=left.filter(z=>!steps.some(s=>s.us.includes(z.u)));
      if(idle.length)add(`Don’t attack with ${nameList(idle)}`,`${idle.length>1?'They beat':'It beats'} none of their face-up monsters, so attacking would lose ${idle.length>1?'them':'it'} or cost you LP.`,idle);
      if(!plan.length&&!opDown.length)add('Go to Main Phase 2','No attack wins right now. Keep your monsters for defense.');
    }
    if(opST)tips.unshift(['Their Set cards',`They have ${opST} Set Spell/Trap card${opST>1?'s':''}. Attack with your weaker monster first: if it is a Trap like Dimensional Prison, you lose the smaller monster.`]);
    return {head:'Battle Phase',steps,tips};
  }
  // Main Phases
  const m1=HG.phase==='main1';
  if(m1&&opST>=2&&inH('Heavy Storm'))add('Activate Heavy Storm first',`They have ${opST} Set Spell/Trap cards. Clearing them before you summon or attack means no Bottomless Trap Hole or Mirror Force can stop you.${myST?` It hits your ${myST} too.`:''}`,[inH('Heavy Storm')]);
  else if(m1&&opST>=2&&inH('Giant Trunade'))add('Activate Giant Trunade first',`It sends their ${opST} Set cards back to their hand, so none of them can stop your plays this turn.`,[inH('Giant Trunade')]);
  else if(m1&&opST&&inH('Mystical Space Typhoon'))add('Mystical Space Typhoon one of their Set cards',`Removing a Set card before you summon or attack makes your play safer.`,[inH('Mystical Space Typhoon')]);
  if(m1){const darkH=hand.some(x=>isMonC(getC(x))&&dAttr(x)==='DARK');const gyMon=P.gy.filter(x=>isMonC(getC(x))).length;
    const draw=[inH('Upstart Goblin'),darkH&&inH('Allure of Darkness'),gyMon>=5&&inH('Pot of Avarice'),inH('Reinforcement of the Army'),inH('Charge of the Light Brigade'),inH('Foolish Burial'),inH('Gold Sarcophagus')].filter(Boolean);
    if(draw.length)add(`Activate ${nameList(draw)}`,'Draw and search before you choose your summon: the new cards can change the best play.',draw);}
  // Their monster is too big
  const potential=Math.max(0,...myM.filter(z=>z.pos!=='set').map(dAtk),...(HG.normalDone?[]:hand.filter(x=>canNormalC(x)&&tribNeeded(getC(x))<=myM.length).map(dAtk)));
  if(m1&&canBattle&&opThreat&&dAtk(opThreat)>=potential){
    const bc=inH('Brain Control'),sg=inH('Smashing Ground'),mc=inH('Mind Control'),bm=inH('Book of Moon');
    const highDef=opUp.slice().sort((a,b)=>dDef(b)-dDef(a))[0];
    if(bc&&P.lp>800)add(`Brain Control ${dNm(opThreat)}`,`Nothing you have beats its ${dAtk(opThreat)} ATK. Take it for 800 LP, attack with it, then Tribute it or use it as Synchro material so it never goes back.`,[bc,opThreat]);
    else if(sg)add('Activate Smashing Ground',`It destroys their face-up monster with the highest DEF: ${dNm(highDef)} (${dDef(highDef)} DEF).`,[sg,highDef]);
    else if(mc)add(`Mind Control ${dNm(opThreat)}`,`It takes their biggest monster off their field while you attack.`,[mc,opThreat]);
    else if(bm)add(`Book of Moon ${dNm(opThreat)}`,`It turns face-down in Defense Position, so you attack its ${dDef(opThreat)} DEF instead of its ${dAtk(opThreat)} ATK.`,[bm,opThreat]);
  }
  // Special Summons from the hand that don't use the Normal Summon
  const cy=inH('Cyber Dragon'),dad=inH('Dark Armed Dragon');
  if(cy&&!myM.length&&opM.length&&freeZone(P.m)>-1)add('Special Summon Cyber Dragon','Only they control a monster, so it comes out from your hand and you still have your Normal Summon.',[cy]);
  if(dad&&P.gy.filter(x=>isMonC(getC(x))&&dAttr(x)==='DARK').length===3)add('Special Summon Dark Armed Dragon','You have exactly 3 DARKs in your GY. Then use its effect: banish a DARK from your GY to destroy any card.',[dad]);
  // Synchro with what is already on the field
  const up=myM.filter(z=>z.pos!=='set');
  const now=dSynOptions(up,null,P.extra)[0];
  if(now&&dAtk(now.ex)>Math.max(...now.mats.map(dAtk)))add(`Synchro Summon ${dNm(now.ex)}`,`${nameList(now.mats)} add up to Level ${getC(now.ex).lv}. ${dNm(now.ex)} has ${dAtk(now.ex)} ATK, more than its materials.`,now.mats);
  // The Normal Summon
  if(!HG.normalDone){
    const cands=hand.filter(x=>canNormalC(x)&&!HOLD.includes(dNm(x))&&tribNeeded(getC(x))<=myM.length&&(tribNeeded(getC(x))>0||freeZone(P.m)>-1));
    const worthIt=x=>{const n=tribNeeded(getC(x));if(!n)return true;const fod=myM.slice().sort((a,b)=>dAtk(a)-dAtk(b)).slice(0,n);return dAtk(x)>Math.max(...fod.map(dAtk))+500||dNm(x)==='Caius the Shadow Monarch'};
    const ok=cands.filter(worthIt);
    let synVia=null;if(!now&&freeZone(P.m)>-1)for(const c of ok.filter(x=>!tribNeeded(getC(x)))){const o=dSynOptions([...up,c],c,P.extra)[0];if(o&&(!synVia||dAtk(o.ex)>dAtk(synVia.ex)))synVia=o}
    if(synVia&&(canBattle?dAtk(synVia.ex)>opBestAtk:true))
      add(`Normal Summon ${dNm(synVia.mats.find(m=>hand.includes(m)))}, then Synchro Summon ${dNm(synVia.ex)}`,`${nameList(synVia.mats)} add up to Level ${getC(synVia.ex).lv} with one Tuner. ${dNm(synVia.ex)} has ${dAtk(synVia.ex)} ATK${opBestAtk?`, more than their best ${opBestAtk}`:''}.`,synVia.mats.filter(m=>hand.includes(m)));
    else if(ok.length){
      const byAtk=ok.slice().sort((a,b)=>dAtk(b)-dAtk(a)||tribNeeded(getC(a))-tribNeeded(getC(b)));
      const beaters=byAtk.filter(x=>dAtk(x)>opBestAtk);
      const flips=ok.filter(x=>isFlip(x)&&!tribNeeded(getC(x)));
      const trib=x=>{const n=tribNeeded(getC(x));return n?` by Tributing ${nameList(myM.slice().sort((a,b)=>dAtk(a)-dAtk(b)).slice(0,n))}`:''};
      if(!canBattle){const best=byAtk[0];
        if(flips.length)add(`Set ${dNm(flips[0])} face-down`,`You go first and can’t attack this turn. Its FLIP effect triggers when they attack into it or when you flip it later.`,[flips[0]]);
        else if(dAtk(best)>=1800)add(`Normal Summon ${dNm(best)}${trib(best)}`,`You can’t attack this turn, but ${dAtk(best)} ATK is hard for them to beat in battle next turn without a card effect.`,[best]);
        else{const d=ok.slice().sort((a,b)=>dDef(b)-dDef(a))[0];add(`Set ${dNm(d)} face-down`,`You go first and can’t attack this turn. A Set monster hides what it is, and in Defense Position you take no damage when it is attacked. Its ${dDef(d)} DEF is your best.`,[d])}}
      else if(!opM.length){const b=byAtk[0];add(`Normal Summon ${dNm(b)}${trib(b)}`,`They have no monsters. Summon in Attack Position and attack directly for ${dAtk(b)}.`,[b])}
      else if(!beaters.length&&myM.some(z=>z.pos==='atk'&&dAtk(z)>opBestAtk)){const strong=myM.filter(z=>z.pos==='atk').sort((a,b)=>dAtk(b)-dAtk(a))[0];const d=(flips[0])||ok.slice().sort((a,b)=>dDef(b)-dDef(a))[0];
        add(`Set ${dNm(d)} face-down`,`${dNm(strong)} already beats their monsters, and nothing in your hand would. Set ${dNm(d)} as an extra blocker in Defense Position.`,[d])}
      else if(beaters.length){const b=beaters[0];add(`Normal Summon ${dNm(b)}${trib(b)}`,opBest?`Its ${dAtk(b)} ATK beats their strongest Attack Position monster, ${dNm(opBest)} (${opBestAtk}).`:`Their monsters are in Defense Position or face-down. ${dAtk(b)} ATK is your best attacker.`,[b])}
      else{const d=(flips[0])||ok.slice().sort((a,b)=>dDef(b)-dDef(a))[0];add(`Set ${dNm(d)} face-down`,`${opBest?`Nothing in your hand beats ${dNm(opBest)} (${opBestAtk} ATK).`:'None of your monsters can attack well into their field.'} Set a monster in Defense Position so you take no damage, and look for removal.${isFlip(d)?' Its FLIP effect triggers if they attack it.':''}`,[d])}
    }else if(hand.some(x=>canNormalC(x)&&!HOLD.includes(dNm(x))))tips.unshift(['Tributes',`Your Level 5 or higher monsters need Tributes: 1 for Level 5 and 6, 2 for Level 7 and up. Summon smaller monsters first.`]);
  }
  // Back to Attack Position when the way is clear
  if(m1&&canBattle)myM.filter(z=>z.pos==='def'&&z.turn!==HG.turnNo&&!z.posChanged&&dAtk(z)>(opM.length?Math.max(opBestAtk,...opUp.filter(q=>q.pos==='def').map(dDef)):0)&&!opDown.length).forEach(z=>add(`Switch ${dNm(z)} to Attack Position`,opM.length?`Its ${dAtk(z)} ATK beats their monsters, so it can attack.`:`They have no monsters, so it can attack directly for ${dAtk(z)}.`,[z]));
  // Flip Summon
  const flipNow=myM.filter(z=>z.pos==='set'&&z.turn!==HG.turnNo&&canBattle&&m1&&(isFlip(z)||dAtk(z)>opBestAtk));
  flipNow.forEach(z=>add(`Flip Summon ${dNm(z)}`,isFlip(z)?'Flipping it triggers its FLIP effect.':`Its ${dAtk(z)} ATK beats their strongest face-up attacker, so it can attack.`,[z]));
  // Switch weak monsters to Defense (Main Phase 2)
  if(!m1)myM.filter(z=>z.pos==='atk'&&z.turn!==HG.turnNo&&!z.posChanged&&!z.attacked&&opBestAtk>dAtk(z)&&dDef(z)>=dAtk(z)).forEach(z=>add(`Switch ${dNm(z)} to Defense Position`,`${dNm(opBest)} (${opBestAtk} ATK) would beat it and deal damage. In Defense Position you take none.`,[z]));
  // Set Spells and Traps
  const setters=hand.filter(x=>{const cd=getC(x);return cd.kind==='trap'||(cd.kind==='spell'&&cd.sub==='Quick-Play')});
  const attackLater=m1&&canBattle&&(myM.some(z=>z.pos==='atk')||steps.length);
  if(setters.length&&freeST){const s=setters.slice(0,freeST);
    if(attackLater)add(`After battle, Set ${nameList(s)}`,'Set Traps in Main Phase 2. They can’t be used the turn you Set them anyway, and holding them hides your plan during battle.',s);
    else add(`Set ${nameList(s)}`,`A Trap or Quick-Play has to be Set before it can be used, and it is ready from their turn on.${s.some(x=>dNm(x)==='Trap Dustshoot')?' Trap Dustshoot needs them to hold 4 or more cards.':''}`,s)}
  if(m1&&canBattle&&(myM.some(z=>z.pos==='atk'&&!z.attacked)||steps.some(s=>/Summon|Attack Position|Brain Control|Smashing Ground|Mind Control|Book of Moon/.test(s.t))))add('Go to the Battle Phase','Attack once your summons are done. Tap Hint again there for the best attacks.');
  if(P.hand.length>6&&!m1)add('Set or use cards before you end','You hold more than 6 cards and will have to discard down to 6 at the end of your turn.');
  if(!steps.length)add('End your turn',m1&&!canBattle?'You go first and can’t attack. Nothing else in your hand helps right now.':'Nothing else here improves your position. Keep your remaining cards for later.');
  return {head:m1?'Main Phase 1':'Main Phase 2',steps,tips};
}
function hintPanel(h){
  return `<div class="hhead"><b>💡 ${esc(h.head)}</b><button type="button" class="hx" id="dhintx" aria-label="Hide the hint">×</button></div>
  <ol>${h.steps.map(s=>`<li><b>${esc(s.t)}</b><span>${esc(s.why)}</span></li>`).join('')}</ol>
  ${h.tips.length?`<div class="htips">${h.tips.slice(0,3).map(([n,t])=>`<p><b>${esc(n)}:</b> ${esc(t)}</p>`).join('')}</div>`:''}
  <p class="hnote">A suggestion from what you can see. It can’t know their hand or face-down cards.</p>`;
}
function hintPanelE(){
  HG=hintView();let h;try{h=dHint()}catch(e){console.error(e);h={head:'Hint',steps:[],tips:[]}}
  let best='';
  try{const k=EdisonAI.decide(G.g,0,'normal');const o=G.g.prompt.opts.find(x=>x.key===k[0]);if(o){const c=o.u!=null?eFind(o.u):null;best=`${o.label}${c&&o.kind!=='atk'?': '+esc(EG().name(c)):''}`}}catch(e){console.error(e)}
  return `${best?`<p class="hbest"><b>The computer's pick in your seat:</b> ${esc(best)}</p>`:''}${hintPanel(h)}`;
}
/* ---- screens ---- */
/* Duel the computer stays "coming soon" on the live site until it is fully ready (Zack, 2026-11-22). To try it in a
 browser before then, run localStorage.setItem('edison:duelpreview','1') in the console; to open it for everyone,
 make DUEL_READY return true. */
const DUEL_READY=()=>{try{return localStorage.getItem('edison:duelpreview')==='1'}catch(e){return false}};
function renderDuelSoon(){
  /* since 2026-11-24 the duel game is its own site, play.learnretro.com (Zack: "set up play.learnretro.com for launch") */
  app.innerHTML=`<div class="read" style="max-width:720px"><h1 style="font-size:32px;margin-bottom:6px">Duel the computer</h1>
    <p style="font-size:17px">Duel the computer in Edison and Goat format at <b>Learn Retro Play</b>, our free duel game. It runs in your browser: pick a deck, pick one of four computer levels, and play with the real rules.</p>
    <p><a class="btn" href="https://play.learnretro.com/" target="_blank" rel="noopener" style="display:inline-block;margin-top:10px">Play now &rarr;</a></p></div>`;
}
function renderDuel(){if(!DB.length){app.innerHTML=noData();return}if(!window.EdisonEngine){app.innerHTML='<p class="note">Loading the duel…</p>';return}engineReady();if(!G){renderDuelSetup();return}renderDuelGame()}
function renderDuelSetup(){
  const opts=sel=>deckChoices().map(c=>`<option value="${esc(c.key)}" ${c.key===sel?'selected':''}>${esc(c.name)}${deckAuto(c.d)?' ✓':''}</option>`).join('');
  app.innerHTML=`<div class="read" style="max-width:860px"><h1 style="font-size:32px;margin-bottom:6px">Duel the computer</h1>
  <p class="note" style="margin:0 0 16px">A full duel under the April 2010 rules: chains, Spell Speed, the Damage Step and card effects all happen on their own. Every card in all 55 decks has its effect automated (decks you build yourself get a ✓ when every card in them is). The computer only knows what you could see: it never peeks at your hand or face-down cards.</p>
  <div class="dsetup">
    <label>Your deck<select id="ds-you">${opts(DSET.you)}</select></label>
    <label>Computer's deck<select id="ds-cpu"><option value="random" ${DSET.cpu==='random'?'selected':''}>Random deck ✓</option>${opts(DSET.cpu)}</select></label>
    <label>Who goes first<select id="ds-first">${[['random','Random'],['you','You'],['cpu','The computer']].map(([v,t])=>`<option value="${v}" ${DSET.first===v?'selected':''}>${t}</option>`).join('')}</select></label>
  </div>
  <h2 style="font-size:18px;margin:18px 0 8px">Difficulty</h2>
  <div class="diffs">${Object.entries(DIFFS).map(([k,[t,b]])=>`<button type="button" class="diff ${DSET.diff===k?'on':''}" data-diff="${k}"><b>${t}</b><span>${b}</span></button>`).join('')}</div>
  <div class="hero-btns" style="margin-top:18px"><button class="btn primary" id="dstart">Start the duel</button><a class="btn" href="#builder">Build your own deck</a></div></div>`;
  app.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{DSET.diff=b.dataset.diff;app.querySelectorAll('[data-diff]').forEach(x=>x.classList.toggle('on',x===b))});
  document.getElementById('dstart').onclick=()=>{DSET.you=document.getElementById('ds-you').value;DSET.cpu=document.getElementById('ds-cpu').value;DSET.first=document.getElementById('ds-first').value;store.set('duelsetup',DSET);startDuel()};
}
/* Which cards the current prompt lets the player use, and which are picked */
function promptCards(){
  const g=G.g,pr=g.prompt;const s=new Set();if(!pr||pr.p!==0||G.busy)return s;
  for(const o of pr.opts)if(o.u!=null)s.add(o.u);
  return s;
}
function eZone(pi,kind,i,can){
  const g=G.g,P=g.p[pi];const x=kind==='fz'?P.fz:P[kind][i];
  let cls='zone'+(kind==='st'||kind==='fz'?' st':'');
  if(!x)return `<button class="${cls}" aria-label="Empty zone" disabled></button>`;
  const down=x.pos==='set',hidden=down&&pi===1;
  if(kind==='m'&&(x.pos==='def'||down))cls+=' def';
  if(can.has(x.u))cls+=' can';if(G.sel.includes(x.u))cls+=' sel';
  const inner=down?`<span class="facedown">${hidden?'':esc(EG().name(x))}</span>`:eNoArt(x)?`<span class="etok">${esc(EG().name(x))}<small>${EG().atk(g,x)}/${EG().def(g,x)}</small></span>`:`<span class="zimg" style="background-image:url('${eArt(x)}')"></span>`;
  const badge=kind==='m'&&!down?`<span class="lvbadge">${EG().atk(g,x)}</span>`:'';
  return `<button class="${cls}" data-eu="${x.u}" aria-label="${hidden?'Face-down card':esc(EG().name(x))}">${badge}${inner}</button>`;
}
function renderDuelGame(){
  const g=G.g,P=g.p[0],O=g.p[1],pr=g.prompt,mine=pr&&pr.p===0&&!G.busy;
  const can=promptCards();
  const zones=(pi,k)=>[0,1,2,3,4].map(i=>eZone(pi,k,i,can)).join('');
  const top=a=>a.length?eArt(a[a.length-1]):null;
  const slots=pi=>{const X=g.p[pi];return {deck:pileZ('disabled','Deck',X.deck.length,null,true),gy:pileZ(`data-dp="${pi}|gy"`,'GY',X.gy.length+X.ban.length?X.gy.length:0,top(X.gy)),
    extra:pileZ(pi===0?'data-dp="0|extra"':'disabled','Extra',X.extra.length,null,true),field:X.fz?eZone(pi,'fz',0,can):pileZ(X.ban.length?`data-dp="${pi}|ban"`:'disabled','Banished',X.ban.length,top(X.ban))}};
  const phaseName={draw:'Draw Phase',standby:'Standby Phase',main1:'Main Phase 1',battle:'Battle Phase',main2:'Main Phase 2',end:'End Phase'}[g.phase]||'';
  let bar='';
  if(g.winner!=null)bar=`<p class="amsg">${g.winner===0?'You win!':g.winner===1?'The computer wins.':'The duel is a draw.'} ${esc(g.why)}.</p><button class="btn primary" id="dagain">Play again</button><button class="btn" id="dsetup">Change decks</button>`;
  else if(!mine)bar=`<p class="amsg">The computer is thinking…</p>`;
  else if(pr.type==='idle'){const glob=pr.opts.filter(o=>o.u==null);bar=`<p class="amsg">${esc(pr.text)}: tap a glowing card to use it.</p>${glob.map(o=>`<button class="btn ${o.key==='end'||o.key==='endbp'?'primary':''}" data-k="${o.key}">${esc(o.label)}</button>`).join('')}`}
  else if(pr.type==='respond')bar=`<p class="amsg">${esc(pr.text)}</p>${pr.opts.map(o=>`<button class="btn ${o.key==='pass'?'primary':''}" data-k="${o.key}">${esc(o.label)}</button>`).join('')}`;
  else if(pr.type==='yesno'||pr.type==='choose')bar=`<p class="amsg">${esc(pr.text)}</p>${pr.opts.map((o,i)=>`<button class="btn ${i===0?'primary':''}" data-k="${o.key}">${esc(o.label)}</button>`).join('')}`;
  else if(pr.type==='pick'){const n=G.sel.length;const okN=n>=pr.min&&n<=pr.max;
    bar=`<p class="amsg">${esc(pr.text)}${pr.max>1?` (${n} of ${pr.min===pr.max?pr.max:pr.min+' to '+pr.max})`:''}. Tap the glowing cards.</p>${pickOffBoard()?`<button class="btn" id="dpickopen">Show the cards</button>`:''}${pr.max>1?`<button class="btn primary" id="dpickok" ${okN?'':'disabled'}>Confirm</button>`:''}`}
  if(mine&&(pr.type==='idle'||pr.type==='respond'))bar+=`<button class="btn hintbtn${G.hint?' on':''}" id="dhint" aria-expanded="${!!G.hint}">💡 ${G.hint?'Hide hint':'Hint'}</button>`;
  const hint=mine&&G.hint&&(pr.type==='idle')?hintPanelE():'';
  const hand=P.hand.map(x=>`<button type="button" class="himg${can.has(x.u)?' can':''}${G.sel.includes(x.u)?' sel':''}" data-eu="${x.u}" aria-label="${esc(EG().name(x))}" style="background-image:url('${eArt(x)}')"></button>`).join('')||'<span class="empty">No cards in hand.</span>';
  mountArena(arenaHTML({
    title:'Duel the computer',sub:`${DIFFS[G.level][0]} · ${esc(P.deckName)} vs ${esc(O.deckName)}${G.auto[0]&&G.auto[1]?'':' · some effects not automated'}`,
    tools:`<button class="btn small" id="dsetup2">New duel</button>`,
    oppPanel:lpRO('The computer',`Hand ${O.hand.length} · Deck ${O.deck.length}`,O.lp,g.tp===1),youPanel:lpRO('You',`Deck ${P.deck.length}`,P.lp,g.tp===0),
    opp:slots(1),you:slots(0),oppST:zones(1,'st'),oppM:zones(1,'m'),youM:zones(0,'m'),youST:zones(0,'st'),
    strip:`Turn ${g.turnNo} · ${g.tp===0?'Your turn':"Computer's turn"} · ${phaseName}${g.chain.length?` · Chain ${g.chain.length}`:''}`,
    actions:bar,log:g.log.slice().reverse().map(l=>`<div>${esc(l)}</div>`).join(''),hand,hint}));
  bindDuel();
}
const lpRO=(who,sub,lp,isTurn)=>`<div class="lpbox ${isTurn?'turn':''}"><span class="who">${who}</span>${sub?`<span class="sub">${esc(sub)}</span>`:''}<div class="lpv"><span>LP</span><b class="lpnum">${lp}</b></div></div>`;
/* Cards to pick that aren't on the board or in your hand (Deck, GY, Extra Deck, banished, the opponent's hand) */
function pickOffBoard(){const pr=G.g.prompt;return pr&&pr.type==='pick'&&pr.opts.some(o=>{const c=eFind(o.u);return c&&!(EG().onField(c)||(c.zone==='hand'&&c.owner===0))})}
function openPicker(){
  const pr=G.g.prompt;
  openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>${esc(pr.text)}</h3><p class="note">${pr.max>1?`Pick ${pr.min===pr.max?pr.max:pr.min+' to '+pr.max}, then confirm.`:'Tap a card to pick it.'}</p>
  <div class="cthumbs sm" style="margin-top:10px">${pr.opts.map(o=>{const c=eFind(o.u);return `<button type="button" class="cthumb ${G.sel.includes(o.u)?'on':''}" data-pk="${o.u}"><img src="${eArt(c)}" alt="">${esc(o.label)}</button>`}).join('')}</div>
  ${pr.max>1?`<div class="actions" style="margin-top:12px"><button class="btn primary" id="pkok">Confirm</button></div>`:''}`,el=>{
    el.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const u=+b.dataset.pk;if(pr.max===1){closeModal();duelAct(['u'+u]);return}G.sel=G.sel.includes(u)?G.sel.filter(x=>x!==u):G.sel.length<pr.max?[...G.sel,u]:G.sel;b.classList.toggle('on',G.sel.includes(u))});
    const ok=el.querySelector('#pkok');if(ok)ok.onclick=()=>{if(G.sel.length>=pr.min&&G.sel.length<=pr.max){closeModal();duelAct(G.sel.map(u=>'u'+u))}};
  });modal.querySelector('.sheet').classList.add('wide');
}
function bindDuel(){
  const $=id=>document.getElementById(id);const on=(id,f)=>{const el=$(id);if(el)el.onclick=f};const g=G.g,pr=g.prompt;
  on('dagain',startDuel);on('dsetup',()=>{G=null;renderDuel()});on('dsetup2',()=>{if(g.winner!=null||confirm('Leave this duel and start a new one?')){clearTimeout(G.timer);G=null;renderDuel()}});
  on('dhint',()=>{G.hint=!G.hint;renderDuel()});on('dhintx',()=>{G.hint=false;renderDuel()});
  on('dpickopen',openPicker);on('dpickok',()=>{if(G.sel.length>=pr.min&&G.sel.length<=pr.max)duelAct(G.sel.map(u=>'u'+u))});
  app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>duelAct([b.dataset.k]));
  app.querySelectorAll('[data-dp]').forEach(b=>b.onclick=()=>{const [pi,k]=b.dataset.dp.split('|');const X=g.p[+pi];
    const list=k==='extra'?X.extra:X[k];const title=`${+pi===0?'Your':"The computer's"} ${k==='gy'?'Graveyard':k==='ban'?'banished cards':'Extra Deck'} (${list.length})`;
    openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>${title}</h3>${k==='gy'&&X.ban.length?`<p class="note">Banished: ${X.ban.map(c=>esc(EG().name(c))).join(', ')}</p>`:''}<div class="cthumbs sm" style="margin-top:10px">${list.slice().reverse().map(c=>`<button type="button" class="cthumb" data-vu="${c.u}"><img src="${eArt(c)}" alt="">${esc(EG().name(c))}</button>`).join('')||'<p class="note">Empty.</p>'}</div>`,el=>el.querySelectorAll('[data-vu]').forEach(b=>b.onclick=()=>{closeModal();eShow(eFind(+b.dataset.vu))}));modal.querySelector('.sheet').classList.add('wide')});
  if(pr&&pr.type==='pick'&&pickOffBoard()&&!G.busy&&pr.p===0&&!G.pickerShown){G.pickerShown=true;openPicker()}
  if(!pr||pr.type!=='pick')G.pickerShown=false;
  app.querySelectorAll('[data-eu]').forEach(b=>b.onclick=()=>{
    const u=+b.dataset.eu;const c=eFind(u);if(!c)return;const pr=g.prompt;const hidden=c.ctrl===1&&c.pos==='set'&&EG().onField(c);
    const view=hidden?[]:[['View card',()=>eShow(c)]];
    if(pr&&pr.p===0&&!G.busy&&pr.type==='pick'&&pr.opts.some(o=>o.u===u)){
      if(pr.max===1){duelAct(['u'+u]);return}
      G.sel=G.sel.includes(u)?G.sel.filter(x=>x!==u):G.sel.length<pr.max?[...G.sel,u]:G.sel;renderDuel();return}
    const mineOpts=pr&&pr.p===0&&!G.busy&&(pr.type==='idle'||pr.type==='respond')?pr.opts.filter(o=>o.u===u):[];
    const btns=[...mineOpts.map((o,i)=>[esc(o.label),()=>duelAct([o.key]),i===0?'primary':'']),...view];
    if(!btns.length)return;
    if(btns.length===1&&!mineOpts.length){eShow(c);return}
    const sub=EG().onField(c)&&c.zone==='m'&&c.pos!=='set'?`ATK ${EG().atk(g,c)} / DEF ${EG().def(g,c)}`:c.zone==='hand'?'In your hand':'';
    if(window.innerWidth>=820)popMenu(b,hidden?'Face-down card':EG().name(c),btns,sub);
    else openModal(`<button class="closex" data-close aria-label="Close">×</button><h3>${esc(hidden?'Face-down card':EG().name(c))}</h3><div class="meta">${sub}</div><div class="actions">${btns.map((x,i)=>`<button class="btn ${x[2]||''}" data-a="${i}">${x[0]}</button>`).join('')}</div>`,el=>el.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{closeModal();btns[+x.dataset.a][1]()}));
  });
}

route();

