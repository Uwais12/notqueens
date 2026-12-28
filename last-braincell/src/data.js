// All content for Last Braincell. Original characters, items, levels and numbers.
export const HEROES = {
  gnocco:   { name: 'Gnocco Colandrino', role: 'Piercing forks', shot: 'p_fork', dmg: 12, rate: 1.9, spd: 17, pierce: 1, ult: 'Cutlery Drawer', ultD: 'Empties the whole drawer: a wall of forks sweeps the feed.', bio: 'A dumpling who mistook a colander for a helmet and has never been corrected.', cost: 0 },
  radicchia:{ name: 'Radicchia Gufetta', role: 'Leaf spread', shot: 'p_leaf', dmg: 7, rate: 1.55, spd: 14, multi: 2, ult: 'Salad Storm', ultD: 'Leaves spiral outward, slicing everything twice.', bio: 'Half owl, half lettuce. Reads the terms and conditions at 3 a.m.', cost: 20 },
  polpo:    { name: 'Polpo Ombrellone', role: 'Splash bubbles', shot: 'p_drop', dmg: 15, rate: 1.15, spd: 12, splash: 1.5, ult: 'High Tide', ultD: 'A tide shoves the entire feed back up the screen.', bio: 'Grew its own beach umbrella. Charges twelve euros to sit under it.', cost: 30 },
  lumaca:   { name: 'Lumaca Abat-Jour', role: 'Chain lightning', shot: 'p_spark', dmg: 10, rate: 1.45, spd: 20, chain: 2, ult: 'Lights On', ultD: 'Lightning strikes every enemy at once.', bio: 'Carries a lamp for a house. Always home, never in the dark.', cost: 40 },
  frigo:    { name: 'Pinguino Frigo', role: 'Slow and freeze', shot: 'p_ice', dmg: 13, rate: 1.3, spd: 14, slow: .35, ult: 'Door Left Open', ultD: 'Freezes everything solid for four seconds.', bio: 'The light inside goes off when he closes his eyes. Probably.', cost: 50 },
  volpe:    { name: 'Volpe Tostapane', role: 'Burning toast', shot: 'p_toast', dmg: 11, rate: 1.4, spd: 13, burn: .5, ult: 'Setting Eleven', ultD: 'A rain of burning toast sets the feed alight.', bio: 'Only two settings: raw bread and small house fire.', cost: 60 },
};
// k: behaviour flags understood by sim.js
export const ENEMIES = {
  pollicione:{ name: 'Pollicione Scrollante', hp: 20, spd: 1.15, dmg: 6, r: .42, s: .95, xp: 1, note: 'A thumb. It has not stopped since 2019.' },
  cetriolo:  { name: 'Cetriolo Monociclo', hp: 15, spd: 1.5, dmg: 7, r: .35, s: .95, xp: 1, dash: 1, note: 'Leans in and sprints when it sees the wall.' },
  piccione:  { name: 'Piccione Ciabatta', hp: 13, spd: 1.85, dmg: 5, r: .4, s: 1, xp: 1, fly: 1.1, note: 'Lives in the bread. Is the bread.' },
  budino:    { name: 'Budino Tremolo', hp: 44, spd: .85, dmg: 9, r: .52, s: 1, xp: 2, split: 2, note: 'Pop it and you get two smaller puddings.' },
  granchio:  { name: 'Granchio Sveglia', hp: 52, spd: .95, dmg: 11, r: .58, s: 1, xp: 2, zig: 1, note: 'Scuttles sideways. It is always 7 a.m.' },
  riccio:    { name: 'Riccio Spazzola', hp: 30, spd: .95, dmg: 7, r: .45, s: 1, xp: 2, shoot: 3, note: 'Stops halfway and flings its bristles.' },
  pecora:    { name: 'Pecora Nuvola', hp: 42, spd: .8, dmg: 6, r: .5, s: 1, xp: 3, fly: .75, heal: .025, note: 'Rains on its friends and heals them. Pop it first.' },
  valigia:   { name: 'Tartaruga Valigia', hp: 85, spd: .62, dmg: 16, r: .58, s: 1.05, xp: 3, armor: .3, note: 'Hard shell. Shrugs off part of every hit.' },
  fungo:     { name: 'Fungo Megafono', hp: 46, spd: .85, dmg: 7, r: .45, s: 1, xp: 3, haste: 1, note: 'Shouts. Everyone nearby speeds up.' },
};
export const BOSSES = {
  b_ippo:  { name: 'Ippo Centrifuga', tag: 'Spin cycle: eternal', hp: 900, spd: .36, dmg: 40, r: 1.15, s: 1.55, moves: ['barrage', 'summon:budino'] },
  b_papera:{ name: 'Papera Betoniera', tag: 'Quacks in wet cement', hp: 860, spd: .4, dmg: 45, r: 1.15, s: 1.5, moves: ['charge', 'barrage'] },
  b_cozza: { name: 'Re Cozza Karaoke', tag: 'Knows one song. Badly.', hp: 1050, spd: .34, dmg: 45, r: 1.1, s: 1.45, moves: ['shell', 'rings', 'summon:granchio'] },
  b_cactus:{ name: 'Barone Zuccone', tag: 'Old gourd, old money', hp: 1150, spd: .36, dmg: 50, r: 1.1, s: 1.55, moves: ['summon:piccione', 'charge', 'rings'] },
  b_algo:  { name: "L'Algoritmo Supremo", tag: 'It knows what you like', hp: 1400, spd: .3, dmg: 60, r: 1.2, s: 1.65, moves: ['rings', 'summon:fungo', 'shell', 'barrage'] },
};
export const WORLDS = [
  { name: 'Thumb Meadow', sub: 'Where scrolling begins', boss: 'b_ippo', prop: ['s_tree', 's_rock', 's_phone'], sky: '#8fd8ff', fog: '#b9e6ff', g1: '#7ed957', g2: '#6cc748', path: '#f3dca4', path2: '#e8cc8a', sun: '#fff0cf', foes: ['pollicione', 'cetriolo', 'piccione', 'budino'], bpm: 112, scale: [0, 2, 4, 7, 9], root: 57 },
  { name: 'Sugar Crash', sub: 'Five more minutes', boss: 'b_papera', prop: ['s_lolly', 's_rock', 's_lolly'], sky: '#ffb3dc', fog: '#ffd0ea', g1: '#ff9ccb', g2: '#ff8bc0', path: '#fff1dc', path2: '#ffe0c0', sun: '#fff1e4', foes: ['pollicione', 'budino', 'cetriolo', 'granchio', 'pecora'], bpm: 122, scale: [0, 2, 4, 5, 7, 9, 11], root: 60 },
  { name: 'Brain Freeze', sub: 'Tabs open: 4,000', boss: 'b_cozza', prop: ['s_ice', 's_rock', 's_ice'], sky: '#7fb2ff', fog: '#b8d7ff', g1: '#e4f2ff', g2: '#cfe6fb', path: '#a9cdf2', path2: '#98bfe9', sun: '#eaf4ff', foes: ['pollicione', 'riccio', 'piccione', 'valigia', 'pecora'], bpm: 104, scale: [0, 2, 3, 7, 8], root: 55 },
  { name: 'Hot Take Caldera', sub: 'Everyone is wrong here', boss: 'b_cactus', prop: ['s_lava', 's_rock', 's_lava'], sky: '#ff9668', fog: '#ffb38a', g1: '#7a4560', g2: '#6d3b55', path: '#c97f5f', path2: '#b86f52', sun: '#ffd9a8', foes: ['cetriolo', 'granchio', 'riccio', 'fungo', 'valigia', 'budino'], bpm: 132, scale: [0, 1, 4, 5, 7, 8], root: 52 },
  { name: 'The Endless Feed', sub: 'There is no bottom', boss: 'b_algo', prop: ['s_disco', 's_phone', 's_phone'], sky: '#3c1d7a', fog: '#5a2ea6', g1: '#4a2a94', g2: '#412386', path: '#7d55e0', path2: '#6f48d2', sun: '#ffd7ff', foes: ['pollicione', 'piccione', 'granchio', 'riccio', 'pecora', 'fungo', 'valigia', 'budino', 'cetriolo'], bpm: 138, scale: [0, 3, 5, 7, 10], root: 50 },
];
WORLDS.push(
  { name: 'Lost Sock Lagoon', sub: 'Cycle three of nine', boss: 'b_tricheco', prop: ['s_lavatrice', 's_corallo', 's_rock'], sky: '#66d9d0', fog: '#a2ece3', g1: '#38b6a8', g2: '#2fa799', path: '#e9e2ff', path2: '#d9cff8', sun: '#f4ffee', foes: ['calzino', 'rana', 'pesce', 'cetriolo', 'pecora', 'granchio'], haz: 'wind', bpm: 108, scale: [0, 2, 5, 7, 9], root: 58 },
  { name: 'Midnight Snack', sub: 'The fridge light is on', boss: 'b_regina', prop: ['s_candela', 's_forchetta', 's_candela'], sky: '#2a2560', fog: '#4a3f8f', g1: '#5a4a9c', g2: '#51428f', path: '#e6b877', path2: '#d8a662', sun: '#ffd9a0', foes: ['formica', 'procione', 'budino', 'gallina', 'piccione', 'fungo'], bpm: 116, scale: [0, 2, 3, 5, 7, 10], root: 53 },
  { name: 'Rush Hour', sub: 'Everyone is late', boss: 'b_toro', prop: ['s_cono', 's_rock', 's_cono'], sky: '#ffd36b', fog: '#ffe4a0', g1: '#b5cf5a', g2: '#a7c24d', path: '#8b8fa8', path2: '#7e829c', sun: '#fff0c8', foes: ['formica', 'cetriolo', 'struzzo', 'bruco', 'riccio', 'procione'], haz: 'meteor', bpm: 142, scale: [0, 2, 4, 7, 9, 10], root: 57 },
  { name: 'High Tea, Low Tide', sub: 'Pinkies out', boss: 'b_balena', prop: ['s_corallo', 's_candela', 's_corallo'], sky: '#7aa8ff', fog: '#a9c8ff', g1: '#4d7fe0', g2: '#4474d4', path: '#ffe3ec', path2: '#ffd2e0', sun: '#fff6ff', foes: ['rubinetto', 'pesce', 'gallina', 'rana', 'valigia', 'calzino', 'pecora'], haz: 'wind', bpm: 126, scale: [0, 2, 4, 6, 7, 9, 11], root: 55 },
  { name: 'Donut Horizon', sub: 'Nothing escapes dessert', boss: 'b_ciambella', prop: ['s_pianeta', 's_forchetta', 's_pianeta'], sky: '#1a0f45', fog: '#38207a', g1: '#2c1c66', g2: '#261859', path: '#c94fb0', path2: '#b944a1', sun: '#ffd0f4', foes: ['calzino', 'struzzo', 'bruco', 'rubinetto', 'gallina', 'formica', 'procione', 'fungo', 'pesce'], haz: 'meteor', bpm: 146, scale: [0, 1, 5, 7, 8], root: 49 },
);
export const PER_WORLD = 20, STAGES = WORLDS.length * PER_WORLD; // each stage also has a Nightmare version

// In-run upgrades. eff values are added per level.
export const SKILLS = {
  dmg:     { name: 'Heavier Cutlery', icon: 'g_padella', max: 6, eff: { dmg: .22 }, d: 'Shots deal +22% damage' },
  rate:    { name: 'Double Espresso', icon: 'bolt', max: 5, eff: { rate: .16 }, d: 'Fire 16% faster' },
  multi:   { name: 'Second Helping', icon: 'p_fork', max: 3, eff: { multi: 1, dmg: -.08 }, d: '+1 shot per volley, each slightly weaker' },
  pierce:  { name: 'Al Dente', icon: 'g_fionda', max: 3, eff: { pierce: 1 }, d: 'Shots pass through 1 more enemy' },
  crit:    { name: 'Main Character', icon: 'i_bersaglio', max: 5, eff: { crit: .08 }, d: '+8% critical chance' },
  critD:   { name: 'Plot Twist', icon: 'shard', max: 4, eff: { critD: .35 }, d: 'Criticals hit +35% harder' },
  splash:  { name: 'Messy Eater', icon: 'p_drop', max: 3, eff: { splash: .55 }, d: 'Shots splash nearby enemies' },
  burn:    { name: 'Extra Spicy', icon: 'i_fuoco', max: 4, eff: { burn: .22 }, d: 'Hits burn for 22% damage each second' },
  slow:    { name: 'Cold Shoulder', icon: 'p_ice', max: 3, eff: { slow: .14 }, d: 'Hits slow enemies by 14%' },
  chain:   { name: 'Group Chat', icon: 'p_spark', max: 3, eff: { chain: 1 }, d: 'Hits arc to 1 more enemy' },
  knock:   { name: 'Personal Space', icon: 'i_tromba', max: 3, eff: { knock: .16 }, d: 'Hits push enemies back' },
  wall:    { name: 'Thicker Skull', icon: 'i_scudo', max: 4, eff: { wall: .25 }, d: '+25% Focus Wall health, and repairs that much' },
  regen:   { name: 'Touch Grass', icon: 'i_cuore', max: 4, eff: { regen: .006 }, d: 'The wall slowly repairs itself' },
  magnet:  { name: 'Clingy', icon: 'i_magnete', max: 3, eff: { xp: .15, luck: .12 }, d: '+15% brainwaves, more snack drops' },
  meatball:{ name: 'Meatball Forecast', icon: 'p_meatball', max: 5, weapon: 1, d: 'Meatballs fall on the densest crowd' },
  plate:   { name: 'Flying Crockery', icon: 'p_plate', max: 5, weapon: 1, d: 'A plate sails out and comes back' },
  bolt:    { name: 'Bad Idea', icon: 'bolt', max: 5, weapon: 1, d: 'Lightning strikes random enemies' },
  freeze:  { name: 'Awkward Silence', icon: 's_ice', max: 5, weapon: 1, d: 'Regularly freezes everything near the wall' },
  drone:   { name: 'Camera Drone', icon: 'p_drone', max: 4, weapon: 1, d: 'A drone joins you and shoots' },
  horn:    { name: 'Reply All', icon: 'i_tromba', max: 5, weapon: 1, d: 'A shockwave rolls up the feed, pushing foes back' },
  // Fusions appear once the weapon is maxed and you own the partner skill
  F_meatball:{ name: 'Sunday Lunch', icon: 'p_meatball', max: 1, fuse: ['meatball', 'burn'], d: 'Triple meatballs that leave everything burning' },
  F_plate:   { name: 'Greek Wedding', icon: 'p_plate', max: 1, fuse: ['plate', 'multi'], d: 'Throws five plates at once' },
  F_bolt:    { name: 'Terrible Idea', icon: 'bolt', max: 1, fuse: ['bolt', 'chain'], d: 'Every strike chains across the crowd' },
  F_freeze:  { name: 'Left On Read', icon: 's_ice', max: 1, fuse: ['freeze', 'slow'], d: 'Frozen enemies take double damage' },
  F_drone:   { name: 'Film Crew', icon: 'p_drone', max: 1, fuse: ['drone', 'crit'], d: 'Drones fire twice as fast and always crit' },
  F_horn:    { name: 'Company-Wide Email', icon: 'i_tromba', max: 1, fuse: ['horn', 'knock'], d: 'The shockwave hits three times' },
};
export const RARITY = [['Mid', '#a9b4c8'], ['Decent', '#4fd17b'], ['Unhinged', '#38b6ff'], ['Cursed', '#b45cff'], ['Ascended', '#ffb81f']];
export const SLOTS = { weapon: 'Utensil', hat: 'Headgear', coat: 'Outerwear', charm: 'Trinket' };
// base stat per slot; perk unlocks at Cursed
export const GEAR = {
  g_fionda: { name: 'Dumpling Slingshot', slot: 'weapon', atk: 6, perk: { pierce: 1 }, p: 'Start with +1 pierce' },
  g_padella: { name: 'Breakfast Pan', slot: 'weapon', atk: 7, perk: { knock: .15 }, p: 'Hits knock enemies back' },
  g_ventaglio: { name: 'Rainbow Fan', slot: 'weapon', atk: 5, perk: { multi: 1, dmg: -.1 }, p: 'Start with +1 shot' },
  g_frusta: { name: 'Panic Whisk', slot: 'weapon', atk: 5.5, perk: { rate: .15 }, p: 'Fire 15% faster' },
  g_elmo: { name: 'Service Bell Helmet', slot: 'hat', hp: 26, perk: { armor: .1 }, p: 'Wall takes 10% less damage' },
  g_cuffie: { name: 'Do-Not-Disturb Cans', slot: 'hat', hp: 22, perk: { crit: .08 }, p: '+8% critical chance' },
  g_corona: { name: 'Crown of Nobody', slot: 'hat', hp: 20, perk: { coin: .25 }, p: '+25% coins' },
  g_fungo: { name: 'Mushroom Beret', slot: 'hat', hp: 24, perk: { regen: .004 }, p: 'Wall slowly repairs' },
  g_felpa: { name: 'Three-Day Hoodie', slot: 'coat', hp: 32, perk: { wall: .15 }, p: '+15% wall health' },
  g_barile: { name: 'Judgemental Barrel', slot: 'coat', hp: 36, perk: { armor: .1 }, p: 'Wall takes 10% less damage' },
  g_giacca: { name: 'Inflatable Puffer', slot: 'coat', hp: 28, perk: { slow: .1 }, p: 'Hits slow by 10%' },
  g_guscio: { name: 'Watermelon Vest', slot: 'coat', hp: 30, perk: { splash: .5 }, p: 'Shots splash a little' },
  g_anello: { name: 'Ring of Overthinking', slot: 'charm', atk: 4, perk: { critD: .4 }, p: 'Criticals hit +40% harder' },
  g_papera: { name: 'Emotional Support Duck', slot: 'charm', atk: 3, perk: { revive: 1 }, p: 'Once per run, the wall survives at 30%' },
  g_telecomando: { name: 'Remote for Nothing', slot: 'charm', atk: 3.5, perk: { ult: .3 }, p: 'Brainwave charges 30% faster' },
  g_calzino: { name: 'The Other Sock', slot: 'charm', atk: 3.2, perk: { luck: .3 }, p: 'More snack drops' },
};
export const TALENTS = {
  atk: { name: 'Hot Takes', icon: 'i_fuoco', d: '+4% damage per level', max: 50, eff: { dmgMul: .04 } },
  hp: { name: 'Thick Skull', icon: 'i_scudo', d: '+5% wall health per level', max: 50, eff: { hpMul: .05 } },
  crit: { name: 'Lucky Guess', icon: 'i_bersaglio', d: '+0.5% critical chance per level', max: 20, eff: { crit: .005 } },
  coin: { name: 'Side Hustle', icon: 'coin', d: '+3% coins per level', max: 30, eff: { coin: .03 } },
  xp: { name: 'Fast Learner', icon: 'xp', d: '+1% brainwaves per level', max: 20, eff: { xp: .01 } },
  ult: { name: 'Big Think', icon: 'brain', d: '+2% ultimate charge per level', max: 25, eff: { ult: .02 } },
  reroll: { name: 'Change of Mind', icon: 'g_telecomando', d: '+1 reroll each run', max: 4, eff: { reroll: 1 }, steep: 6 },
  start: { name: 'Head Start', icon: 'bolt', d: 'Begin runs with 1 more upgrade pick', max: 3, eff: { start: 1 }, steep: 10 },
};
export const MODES = {
  doom: { name: 'Doomscroll', d: 'Endless waves. How far down does it go?', icon: 's_phone', unlock: 5 },
  rush: { name: 'Boss Rush', d: 'Every boss you have met, back to back.', icon: 'b_algo', unlock: 20 },
  heist: { name: 'Coin Heist', d: 'Ninety seconds. Everything drops coins. 3 tries a day.', icon: 'coin', unlock: 8 },
  daily: { name: 'Daily Remix', d: 'One stage, two strange rules, new every day.', icon: 'g_cuffie', unlock: 10 },
};
export const MUTATORS = {
  tiny: { name: 'Fun Size', d: 'Enemies are tiny and quick', foe: { s: .65, spd: 1.35, hp: .8 } }, big: { name: 'Absolute Units', d: 'Enemies are huge and slow', foe: { s: 1.4, spd: .75, hp: 1.7 } },
  caffeine: { name: 'Caffeinated', d: 'Everyone, you included, is faster', foe: { spd: 1.3 }, m: { rate: .4 } }, glass: { name: 'Glass Brain', d: 'Double damage, half a wall', m: { dmg: 1 }, hp: .5 },
  swarm: { name: 'Comment Section', d: 'Twice the enemies, half the health', count: 2, foe: { hp: .5 } }, crit: { name: 'Plot Armour', d: 'You crit constantly', m: { crit: .35 }, foe: { hp: 1.35 } },
};
export const QUESTS = [['kill', 150, 'Pop 150 enemies'], ['stage', 2, 'Clear 2 stages'], ['ult', 5, 'Use Brainwave 5 times'], ['merge', 1, 'Merge gear once'], ['mode', 1, 'Play any special mode'], ['snack', 8, 'Catch 8 snacks']];
export const FEATS = [['kill', [100, 1000, 5000, 20000, 100000], 'Enemies popped'], ['boss', [1, 10, 50, 200], 'Bosses defeated'], ['stage', [5, 25, 60, 100, 200], 'Stages cleared'], ['fuse', [1, 10, 50], 'Fusions discovered'], ['merge', [1, 20, 100], 'Gear merged'], ['doomBest', [10, 20, 40, 80], 'Doomscroll wave reached']];
export const DAILY = [['coins', 300], ['gems', 20], ['coins', 600], ['shards', 5], ['gems', 40], ['coins', 1500], ['gems', 100]];
export const CHESTS = { small: { name: 'Lunchbox', gems: 30, n: 1, odds: [.6, .3, .09, .01, 0] }, big: { name: 'Mystery Fridge', gems: 250, n: 10, odds: [.42, .36, .17, .05, 0], floor: 2 } };

Object.assign(HEROES, {
  cannolo:  { name: 'Cannolo Capitano', role: 'Big cream cannon', shot: 'p_cream', dmg: 24, rate: .85, spd: 12, splash: 1.7, knock: .2, ult: 'Dessert Course', ultD: 'A barrage of cream shells flattens the whole feed.', bio: 'Retired from a navy that does not exist. Still salutes.', cost: 70 },
  medusa:   { name: 'Medusa Lavalampa', role: 'Healing ricochets', shot: 'p_blob', dmg: 10, rate: 1.4, spd: 13, bounce: 2, leech: .003, ult: 'Mood Lighting', ultD: 'Mends a third of the wall and stuns everything briefly.', bio: 'Extremely relaxed. Technically hot to the touch.', cost: 80 },
  bradipo:  { name: 'Bradipo Turbo', role: 'Rapid fire', shot: 'p_can', dmg: 5.2, rate: 4.2, spd: 20, ult: 'Fourth Soda', ultD: 'Sprays a storm of cans in every direction.', bio: 'Slow by nature, fast by beverage.', cost: 90 },
  forbicina:{ name: 'Fenicottera Forbicina', role: 'Criticals and finishers', shot: 'p_scissor', dmg: 13, rate: 1.6, spd: 18, crit: .2, exec: .08, ult: 'Final Cut', ultD: 'Snips every enemy; the weak ones are simply gone.', bio: 'Will fix your fringe. Will not ask first.', cost: 100 },
  talpa:    { name: 'Talpa Trapana', role: 'Drills through everything', shot: 'p_drill', dmg: 14, rate: 1.2, spd: 15, pierce: 5, ult: 'Roadworks', ultD: 'Giant drills grind up every lane.', bio: 'Has been resurfacing the same street for eleven years.', cost: 120 },
  gallo:    { name: 'Gallo Giradischi', role: 'Bouncing records', shot: 'p_vinyl', dmg: 11, rate: 1.35, spd: 15, bounce: 3, pierce: 1, ult: 'Drop the Beat', ultD: 'Three bass drops push and crush the crowd.', bio: 'Only plays sunrise sets.', cost: 140 },
});
Object.assign(ENEMIES, {
  calzino:   { name: 'Calzino Fantasma', hp: 34, spd: 1.05, dmg: 8, r: .42, s: .95, xp: 2, phase: 1, note: 'Fades in and out. Hits barely land while it is see-through.' },
  bruco:     { name: 'Bruco Termosifone', hp: 90, spd: .6, dmg: 15, r: .6, s: 1, xp: 3, guard: 7, note: 'Cast iron. The first seven hits just go clang.' },
  rana:      { name: 'Rana Sturalavandini', hp: 38, spd: .85, dmg: 9, r: .48, s: .95, xp: 2, hop: 1, note: 'Sits still, then leaps. Never when you expect it.' },
  pesce:     { name: 'Pesce Palloncino', hp: 24, spd: .95, dmg: 13, r: .48, s: .9, xp: 2, fly: .7, bomb: 1, note: 'Bursts. Pop it next to its friends.' },
  gallina:   { name: 'Gallina Matrioska', hp: 48, spd: .8, dmg: 9, r: .48, s: 1.1, xp: 2, nest: 3, note: 'Inside the hen is a hen. Inside that hen, a hen.' },
  rubinetto: { name: 'Cavalluccio Rubinetto', hp: 40, spd: .9, dmg: 8, r: .42, s: 1, xp: 3, shoot: 2.4, twin: 1, note: 'Drips two shots at a time. Turn it off.' },
  formica:   { name: 'Formica Carrello', hp: 17, spd: 1.65, dmg: 6, r: .42, s: .85, xp: 1, dash: 1, note: 'One wheel wobbles. It does not care.' },
  struzzo:   { name: 'Struzzo Aspiratutto', hp: 66, spd: 1.0, dmg: 11, r: .5, s: 1, xp: 3, vac: 1, guard: 3, note: 'Hoovers up snacks before you can catch them.' },
  procione:  { name: 'Procione Bidone', hp: 44, spd: 1.25, dmg: 7, r: .45, s: .95, xp: 2, thief: 1, note: 'Grabs coins at the wall and runs. Catch it for a refund.' },
});
Object.assign(BOSSES, {
  b_tricheco: { name: 'Tricheco Ventilatore', tag: 'Biggest fan', hp: 1150, spd: .33, dmg: 48, r: 1.15, s: 1.55, moves: ['gust', 'barrage', 'summon:pesce'] },
  b_regina:   { name: 'Regina Frullatrice', tag: 'Pulse, blend, reign', hp: 1150, spd: .38, dmg: 48, r: 1.0, s: 1.55, moves: ['summon:formica', 'rings', 'charge'] },
  b_toro:     { name: 'Toro Trattore', tag: 'Does not indicate', hp: 1250, spd: .4, dmg: 55, r: 1.15, s: 1.45, moves: ['charge', 'charge', 'barrage', 'summon:cetriolo'] },
  b_balena:   { name: 'Balena Teiera', tag: 'Four o\'clock, sharp', hp: 1300, spd: .32, dmg: 52, r: 1.2, s: 1.55, moves: ['rings', 'mend', 'gust', 'summon:rubinetto'] },
  b_ciambella:{ name: 'Ciambella Buco Nero', tag: 'The hole is looking at you', hp: 1500, spd: .28, dmg: 60, r: 1.2, s: 1.6, moves: ['pull', 'rings', 'summon:calzino', 'shell', 'barrage'] },
});
Object.assign(SKILLS, {
  bounce: { name: 'Rubber Personality', icon: 'i_molla', max: 3, eff: { bounce: 1 }, d: 'Shots bounce to 1 more enemy' },
  exec:   { name: 'Seen Enough', icon: 'i_occhio', max: 3, eff: { exec: .05 }, d: 'Instantly finish enemies below 5% more health' },
  leech:  { name: 'Emotional Eating', icon: 'i_ciuccio', max: 4, eff: { leech: .0025 }, d: 'Each pop repairs a sliver of wall' },
  fury:   { name: 'Deadline', icon: 'i_clessidra', max: 4, eff: { fury: .3 }, d: 'Up to +30% damage as the wall gets low' },
  mine:   { name: 'Upturned Plug', icon: 'p_plug', max: 5, weapon: 1, d: 'Leaves plugs on the path. Everyone steps on them' },
  beam:   { name: 'Overhead Projector', icon: 'i_proiettore', max: 5, weapon: 1, d: 'A beam burns the lane in front of you' },
  goose:  { name: 'Honk Squad', icon: 'p_goose', max: 5, weapon: 1, d: 'Angry geese hunt down enemies' },
  soup:   { name: 'Soup Spill', icon: 'p_soup', max: 5, weapon: 1, d: 'Hot puddles scald and slow whoever wades in' },
  F_mine:  { name: 'Barefoot At Night', icon: 'p_plug', max: 1, fuse: ['mine', 'crit'], d: 'Plugs come in threes and always crit' },
  F_beam:  { name: 'Quarterly Review', icon: 'i_proiettore', max: 1, fuse: ['beam', 'dmg'], d: 'The beam is twice as wide and lasts longer' },
  F_goose: { name: 'Untitled Flock', icon: 'p_goose', max: 1, fuse: ['goose', 'bounce'], d: 'Geese bounce between five extra enemies' },
  F_soup:  { name: 'Bottomless Minestrone', icon: 'p_soup', max: 1, fuse: ['soup', 'leech'], d: 'Two huge puddles that also repair the wall' },
});
Object.assign(SLOTS, { shoes: 'Footwear', snack: 'Snack' });
Object.assign(GEAR, {
  g_mestolo: { name: 'Ladle of Authority', slot: 'weapon', atk: 6.5, perk: { splash: .5 }, p: 'Shots splash a little' },
  g_cavatappi: { name: 'Corkscrew of Doubt', slot: 'weapon', atk: 5.5, perk: { bounce: 1 }, p: 'Shots bounce once' },
  g_turbante: { name: 'Overproofed Chef Hat', slot: 'hat', hp: 25, perk: { burn: .15 }, p: 'Hits burn a little' },
  g_pentola: { name: 'Pot, Worn Proudly', slot: 'hat', hp: 28, perk: { leech: .0015 }, p: 'Pops repair the wall' },
  g_accappatoio: { name: 'Bathrobe of Leisure', slot: 'coat', hp: 31, perk: { regen: .004 }, p: 'Wall slowly repairs' },
  g_scatola: { name: 'Box That Stares Back', slot: 'coat', hp: 34, perk: { fury: .3 }, p: 'Damage rises as the wall gets low' },
  g_dadi: { name: 'Suspicious Dice', slot: 'charm', atk: 3.6, perk: { crit: .1 }, p: '+10% critical chance' },
  g_tazza: { name: 'Mug, World\'s Okayest', slot: 'charm', atk: 3.8, perk: { rate: .1 }, p: 'Fire 10% faster' },
  g_pantofole: { name: 'Bunny Slippers', slot: 'shoes', hp: 20, perk: { luck: .3 }, p: 'More snack drops' },
  g_molle: { name: 'Spring Heels', slot: 'shoes', hp: 18, perk: { bounce: 1 }, p: 'Shots bounce once' },
  g_anguria: { name: 'Melon Loafers', slot: 'shoes', hp: 23, perk: { wall: .12 }, p: '+12% wall health' },
  g_rotelle: { name: 'Unbraked Skates', slot: 'shoes', hp: 19, perk: { rate: .12 }, p: 'Fire 12% faster' },
  g_barretta: { name: 'Emergency Chocolate', slot: 'snack', atk: 3.4, perk: { dmg: .15 }, p: '+15% damage' },
  g_sushi: { name: 'Petrol Station Sushi', slot: 'snack', atk: 3.8, perk: { exec: .05 }, p: 'Finish enemies below 5% health' },
  g_cetriolini: { name: 'Jar Nobody Can Open', slot: 'snack', atk: 3, perk: { armor: .1 }, p: 'Wall takes 10% less damage' },
  g_gelato: { name: 'Triple Scoop Regret', slot: 'snack', atk: 3.2, perk: { slow: .12 }, p: 'Hits slow by 12%' },
});
// Set bonuses: wear 2 or 4 matching pieces
export const SETS = {
  kitchen: { name: 'Kitchen Nightmare', of: ['g_padella', 'g_mestolo', 'g_frusta', 'g_turbante', 'g_pentola', 'g_barile', 'g_tazza', 'g_cetriolini'], b2: { dmg: .12 }, d2: '+12% damage', b4: { burn: .3 }, d4: 'Hits burn for 30%' },
  couch: { name: 'Couch Goblin', of: ['g_telecomando', 'g_calzino', 'g_felpa', 'g_accappatoio', 'g_scatola', 'g_cuffie', 'g_pantofole', 'g_barretta'], b2: { wall: .15 }, d2: '+15% wall', b4: { regen: .008 }, d4: 'Strong wall repair' },
  party: { name: 'Party Animal', of: ['g_corona', 'g_ventaglio', 'g_elmo', 'g_giacca', 'g_dadi', 'g_rotelle', 'g_gelato', 'g_anello'], b2: { rate: .1 }, d2: '10% faster fire', b4: { multi: 1 }, d4: '+1 shot' },
  garden: { name: 'Garden Variety', of: ['g_fionda', 'g_cavatappi', 'g_fungo', 'g_guscio', 'g_papera', 'g_anguria', 'g_molle', 'g_sushi'], b2: { crit: .06 }, d2: '+6% critical chance', b4: { bounce: 2 }, d4: 'Shots bounce twice' },
};
for (const k in SETS) for (const g of SETS[k].of) GEAR[g].set = k;
// Crumbs: tiny companions that follow you, fetch snacks and give one bonus that grows with level
export const CRUMBS = {
  c_pisello: { name: 'Pisellino', d: 'Damage', eff: { dmg: .05 }, by: .01, cost: 15 }, c_popcorn: { name: 'Pop', d: 'Fire rate', eff: { rate: .04 }, by: .007, cost: 25 }, c_bottone: { name: 'Bottoncino', d: 'Wall health', eff: { wall: .06 }, by: .012, cost: 25 }, c_oliva: { name: 'Olivetta', d: 'Critical chance', eff: { crit: .03 }, by: .004, cost: 40 },
  c_dado: { name: 'Dadino', d: 'Snack drops', eff: { luck: .2 }, by: .03, cost: 40 }, c_ditale: { name: 'Ditalino', d: 'Damage taken', eff: { armor: .03 }, by: .004, cost: 55 }, c_fagiolo: { name: 'Fagiolo Artista', d: 'Coins', eff: { coin: .1 }, by: .02, cost: 55 }, c_stella: { name: 'Stellina', d: 'Ultimate charge', eff: { ult: .1 }, by: .02, cost: 75 },
};
export const CRUMB_MAX = 30, STAR_MAX = 20, starCost = s => 20 + s * 25;
MODES.tower = { name: 'Tower of Tabs', d: 'One floor at a time, forever. A boss every tenth.', icon: 'tower', unlock: 15 };
MUTATORS.windy = { name: 'Open Window', d: 'Gusts push you around', haz: 'wind' }; MUTATORS.hail = { name: 'Falling Crockery', d: 'Things drop from the sky', haz: 'meteor' }; MUTATORS.bouncy = { name: 'Bouncy Castle', d: 'Your shots ricochet; enemies are tougher', m: { bounce: 3 }, foe: { hp: 1.3 } };
QUESTS.push(['tower', 2, 'Climb 2 tower floors'], ['boss', 1, 'Beat a boss']);
FEATS[2][1].push(300, 400); FEATS.push(['tower', [5, 25, 50, 100, 200], 'Tower floors climbed'], ['fuseKinds', [3, 6, 10], 'Different fusions found']);
TALENTS.atk.max = TALENTS.hp.max = 120; TALENTS.crumb = { name: 'Crumb Whisperer', icon: 'c_pisello', d: 'Crumb bonuses +4% per level', max: 25, eff: { crumb: .04 } };

export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
Object.assign(HEROES, {
  lama:   { name: 'Lama Materasso', role: 'Knockback pillows', shot: 'p_pillow', dmg: 16, rate: 1.15, spd: 13, knock: .35, slow: .2, ult: 'Nap Time', ultD: 'Everyone dozes off for three seconds and drifts back.', bio: 'Medium firm. Judges your sleep schedule.', cost: 160 },
  geco:   { name: 'Geco Stampante', role: 'Paper plane spread', shot: 'p_plane', dmg: 6.5, rate: 1.45, spd: 16, multi: 3, ult: 'Print All Pages', ultD: 'Four hundred copies, all of them planes.', bio: 'PC LOAD LETTUCE. Nobody knows what it means.', cost: 180 },
  grillo: { name: 'Grillo Violino', role: 'Chaining notes', shot: 'p_note', dmg: 11, rate: 1.5, spd: 15, chain: 3, crit: .08, ult: 'Encore', ultD: 'A solo so sharp it strikes everyone twice.', bio: 'Practises at 4 a.m. in your wall.', cost: 200 },
  cervo:  { name: 'Cervo Attaccapanni', role: 'Bouncing hats', shot: 'p_hat', dmg: 13, rate: 1.3, spd: 14, bounce: 4, ult: 'Lost Property', ultD: 'Returns every hat ever left on him, at speed.', bio: 'Went to one party in 1987 and never left the hallway.', cost: 230 },
  bisonte:{ name: 'Bisonte Barbecue', role: 'Burning sausages', shot: 'p_sausage', dmg: 13, rate: 1.35, spd: 14, burn: .7, pierce: 2, ult: 'All You Can Eat', ultD: 'A flaming sausage storm across the feed.', bio: 'Will cook in any weather. Will mention it.', cost: 260 },
  topo:   { name: 'Topo Telescopio', role: 'Long-range sniper', shot: 'p_star', dmg: 46, rate: .55, spd: 34, crit: .25, pierce: 3, ult: 'Meteor Shower', ultD: 'Wishes on twenty stars. All of them land.', bio: 'Discovered a planet. It was a biscuit.', cost: 300 },
});
Object.assign(ENEMIES, {
  zanzara:  { name: 'Zanzara Cannuccia', hp: 20, spd: 1.9, dmg: 5, r: .36, s: .9, xp: 1, fly: .9, sip: 1, note: 'Heals itself every time it bites the wall.' },
  armadillo:{ name: 'Armadillo Gomma', hp: 56, spd: 1.0, dmg: 12, r: .48, s: .95, xp: 2, dash: 1, guard: 2, note: 'Rolls. Erases your confidence.' },
  semaforo: { name: 'Camaleonte Semaforo', hp: 50, spd: 1.5, dmg: 10, r: .42, s: .95, xp: 3, light: 1, note: 'Red: stands still and shrugs off damage. Green: run.' },
  orsetto:  { name: 'Orsetto Saccoapelo', hp: 78, spd: .55, dmg: 15, r: .48, s: 1, xp: 3, rage: 1, note: 'Fine while asleep. Furious at half health.' },
  cicogna:  { name: 'Cicogna Raccomandata', hp: 40, spd: 1.1, dmg: 9, r: .45, s: 1, xp: 3, fly: 1, shoot: 2.8, note: 'You must sign for it.' },
  blatta:   { name: 'Blatta Vigile', hp: 34, spd: 1.05, dmg: 8, r: .4, s: .95, xp: 3, undead: 1, note: 'Gets back up once. Holds up a sign about it.' },
});
Object.assign(BOSSES, {
  b_drago:  { name: 'Drago Asciugacapelli', tag: 'Three heat settings', hp: 1350, spd: .34, dmg: 55, r: 1.1, s: 1.5, moves: ['gust', 'barrage', 'charge', 'summon:zanzara'] },
  b_gorilla:{ name: 'Gorilla Jukebox', tag: 'Only takes exact change', hp: 1450, spd: .33, dmg: 56, r: 1.2, s: 1.5, moves: ['rings', 'summon:blatta', 'mend', 'barrage'] },
});
Object.assign(GEAR, {
  g_mattarello: { name: 'Rolling Pin of Reason', slot: 'weapon', atk: 6.8, perk: { knock: .15, dmg: .05 }, p: '+5% damage and knockback' }, g_scopino: { name: 'Brush We Do Not Discuss', slot: 'weapon', atk: 6, perk: { burn: .2 }, p: 'Hits burn a little' },
  g_boccia: { name: 'Occupied Fishbowl', slot: 'hat', hp: 27, perk: { slow: .1 }, p: 'Hits slow by 10%' }, g_conetto: { name: 'Mandatory Fun Hat', slot: 'hat', hp: 22, perk: { ult: .25 }, p: 'Brainwave charges 25% faster' },
  g_pluriball: { name: 'Bubble Wrap Suit', slot: 'coat', hp: 33, perk: { armor: .08, luck: .1 }, p: 'Wall takes 8% less damage' }, g_impermeabile: { name: 'Indoor Raincoat', slot: 'coat', hp: 32, perk: { leech: .0015 }, p: 'Pops repair the wall' },
  g_palla: { name: 'Shaken Snow Globe', slot: 'charm', atk: 3.7, perk: { chain: 1 }, p: 'Hits arc to 1 enemy' }, g_yoyo: { name: 'Yo-Yo of Commitment', slot: 'charm', atk: 3.6, perk: { bounce: 1 }, p: 'Shots bounce once' },
  g_pinne: { name: 'Dry Land Flippers', slot: 'shoes', hp: 21, perk: { splash: .4 }, p: 'Shots splash a little' }, g_zoccoli: { name: 'Clogs of Warning', slot: 'shoes', hp: 22, perk: { crit: .07 }, p: '+7% critical chance' },
  g_pretzel: { name: 'Knot of Knots', slot: 'snack', atk: 3.6, perk: { critD: .35 }, p: 'Criticals hit +35% harder' }, g_pannocchia: { name: 'Corn With Opinions', slot: 'snack', atk: 3.5, perk: { rate: .1 }, p: 'Fire 10% faster' },
});
SETS.kitchen.of.push('g_mattarello', 'g_scopino', 'g_pretzel'); SETS.couch.of.push('g_pluriball', 'g_palla', 'g_boccia'); SETS.party.of.push('g_conetto', 'g_yoyo', 'g_zoccoli'); SETS.garden.of.push('g_impermeabile', 'g_pinne', 'g_pannocchia');
for (const k in SETS) for (const g of SETS[k].of) GEAR[g].set = k;
Object.assign(CRUMBS, { c_raviolo: { name: 'Raviolino', d: 'Critical damage', eff: { critD: .12 }, by: .02, cost: 90 }, c_ghiaccio: { name: 'Cubetto', d: 'Slow on hit', eff: { slow: .05 }, by: .004, cost: 90 }, c_mirtillo: { name: 'Mirtillo', d: 'Brainwaves', eff: { xp: .06 }, by: .008, cost: 110 }, c_tappo: { name: 'Tappino', d: 'Low-wall damage', eff: { fury: .12 }, by: .02, cost: 110 } });
RARITY.push(['Cosmic', '#ff5a8a'], ['Forbidden', '#d43a3a'], ['Primordial', '#1fc7b6'], ['Final Form', '#2a1650']);
TALENTS.atk.max = TALENTS.hp.max = 600; TALENTS.coin.max = 100;
export const masteryLevel = xp => Math.floor((xp / 40) ** (1 / 1.7)), masteryNeed = l => Math.ceil(40 * l ** 1.7);
export const POP_TIERS = [50, 500, 3000, 15000, 60000, 250000, 1e6];

// Rotating daily dungeon: one per weekday, each with its own climbable difficulty
export const DUNGEONS = [
  { name: 'Leftovers Buffet', d: 'A bit of everything', give: 'mix', world: 6, mut: 'big' }, { name: 'Coin Laundry', d: 'Coins', give: 'coins', world: 5, mut: 'windy' }, { name: 'Shard Aisle', d: 'Shards', give: 'shards', world: 2, mut: 'swarm' }, { name: 'Armoury Drawer', d: 'Utensils, trinkets and snacks', give: 'atkGear', world: 0, mut: 'caffeine' },
  { name: 'Gem Vending Machine', d: 'Gems', give: 'gems', world: 4, mut: 'crit' }, { name: 'Lost and Found', d: 'Headgear, outerwear and footwear', give: 'hpGear', world: 7, mut: 'hail' }, { name: 'Night School', d: 'Hero mastery', give: 'mastery', world: 3, mut: 'bouncy' },
];
export const EVENTS = [
  { name: 'Shard Week', d: 'Twice the shards from every win', x: { shards: 2 } }, { name: 'Overtime', d: 'Half again as many coins', x: { coins: 1.5 } }, { name: 'Honk Season', d: 'Start every run with the Honk Squad', sk: 'goose' }, { name: 'Meatball Festival', d: 'Start every run with Meatball Forecast', sk: 'meatball' },
  { name: 'Gem Rush', d: 'Twice the gems from every win', x: { gems: 2 } }, { name: 'Study Leave', d: 'Double hero mastery', x: { mastery: 2 } }, { name: 'Soup Week', d: 'Start every run with Soup Spill', sk: 'soup' }, { name: 'Second Helpings', d: 'One free extra upgrade pick every run', m: { start: 1 } },
];
export const EVENT_GOAL = 25;
export const SEASONS = ['New Year, Same Brain', 'Awkward Valentine', 'Spring Cleaning', 'Fool Moon', 'Pollen Panic', 'Sunburn Season', 'Out of Office', 'Heatwave Hysteria', 'Back to Skool', 'Spooky Pantry', 'Soup Weather', 'Wrapped Too Tight'];
export const SEASON_XP = 120, SEASON_TIERS = 30;
export const seasonReward = t => t === SEASON_TIERS ? ['gems', 250] : t % 10 === 0 ? ['gems', 100] : t % 5 === 0 ? ['chest', 1] : t % 3 === 0 ? ['shards', 12 + t] : t % 3 === 1 ? ['coins', 1] : ['gems', 15];
Object.assign(MODES, { dungeon: { name: 'Daily Dungeon', d: '', icon: 'chest', unlock: 6 }, weekly: { name: 'The Weekly Big One', d: '', icon: 'b_ciambella', unlock: 12 } });
QUESTS.push(['dungeon', 2, 'Finish 2 dungeon runs']); FEATS[2][1].push(700, 1200, 2000, 3500, 6000); FEATS[0][1].push(500000, 2e6); FEATS.push(['weekly', [1, 10, 50, 150], 'Weekly bosses fought'], ['season', [1, 6, 12, 36], 'Season badges earned']);

export const TUNE = { hp: .03, dmg: .0045, hard: 1.8, hardDmg: 1.4, late: 1.6, ...(globalThis.__tune || {}) }; // difficulty curve; the balance test can override it
const poly = (T, a, b) => T * a + T * T * b;
/** Enemy strength at stage depth T. Past 200 it keeps climbing on a steeper power curve, for ever. */
export const hpAt = T => T <= 200 ? 1.1 + poly(T, .17, TUNE.hp) : (1.1 + poly(200, .17, TUNE.hp)) * (T / 200) ** (2 * TUNE.late);
export const dmgAt = T => T <= 200 ? 1.15 + poly(T, .09, TUNE.dmg) : (1.15 + poly(200, .09, TUNE.dmg)) * (T / 200) ** (1.72 * TUNE.late);
const PRE = ['Backwards', 'Haunted', 'Double-Booked', 'Unsupervised', 'Reheated', 'Off-Brand', 'Deep-Fried', 'Upside-Down', 'Buffering', 'Overcaffeinated', 'Unskippable', 'Slightly Damp', 'Passive-Aggressive', 'Leftover', 'Unlicensed', 'Echoing', 'Badly Translated', 'After-Hours', 'Autocorrected', 'Emotionally Unavailable'];
const RULES = ['tiny', 'big', 'caffeine', 'crit', 'windy', 'hail', 'bouncy'], MOVES = ['barrage', 'rings', 'charge', 'shell', 'gust', 'mend', 'pull'];
const cache = {};
/** Chapters past the ten hand-made worlds: each mixes its own cast, rule, colours and remixed boss. */
export function chapterDef(c) {
  if (cache[c]) return cache[c]; const r = rng(c * 7121 + 17), W = Math.floor(r() * WORLDS.length), ids = Object.keys(ENEMIES), foes = ['pollicione', 'formica', 'cetriolo', 'zanzara', 'calzino'].splice(Math.floor(r() * 5), 1); while (foes.length < 7) { const q = ids[Math.floor(r() * ids.length)]; if (!foes.includes(q)) foes.push(q); }
  const boss = Object.keys(BOSSES)[Math.floor(r() * Object.keys(BOSSES).length)], mv = []; while (mv.length < 4) { const q = r() < .3 ? 'summon:' + foes[1 + Math.floor(r() * 6)] : MOVES[Math.floor(r() * MOVES.length)]; if (!mv.includes(q)) mv.push(q); }
  return cache[c] = { world: W, foes, boss, moves: mv, hue: .08 + r() * .84, rule: RULES[Math.floor(r() * RULES.length)], name: `${PRE[Math.floor(r() * PRE.length)]} ${WORLDS[W].name.replace(/^The /, '')}` };
}
/** Builds a stage. n is 0-based and has no upper limit. */
export function stageDef(n, hard = false) {
  const c = Math.floor(n / PER_WORLD), i = n % PER_WORLD, ch = c >= WORLDS.length ? chapterDef(c) : null, w = ch ? ch.world : c, W = ch || WORLDS[w], r = rng(n * 977 + (hard ? 5e5 : 13));
  const last = i === PER_WORLD - 1, mini = !last && i % 5 === 4, T = hard ? n + 60 : n, waves = [], count = 5 + Math.min(3, Math.floor(i / 5));
  const pool = W.foes.slice(0, Math.min(W.foes.length, 1 + Math.ceil((i + 1) / 2) + (c ? 1 : 0)));
  for (let k = 0; k < count; k++) {
    const groups = [], kinds = 1 + Math.min(2, Math.floor(r() * (1.3 + i * .12))), size = 7 + Math.floor(Math.min(T, 200) * .1) + k * 2;
    for (let q = 0; q < kinds; q++) { const id = k === 0 ? pool[0] : pool[Math.floor(r() * pool.length)]; groups.push([id, Math.max(2, Math.round(size / kinds * (ENEMIES[id].xp > 1 ? .5 : 1)))]); }
    waves.push({ groups, form: ['stream', 'line', 'vee', 'sides'][Math.floor(r() * 4)] });
  }
  if (last) waves.push({ boss: W.boss, groups: [[pool[0], 4]] }); else if (mini) waves.push({ elite: pool[pool.length - 1], groups: [[pool[0], 6]] });
  const hk = hard ? TUNE.hard + n * .01 : 1, hd = hard ? TUNE.hardDmg + n * .004 : 1;
  return { id: n, world: w, idx: i, name: `${c + 1}-${i + 1}`, title: W.name, boss: W.boss, foes: W.foes, moves: ch?.moves, hue: ch?.hue || 0, muts: ch && i % 2 ? [ch.rule] : undefined, waves, hard, hpK: hpAt(T) * hk, dmgK: dmgAt(T) * hd, last, coins: Math.round((60 + T * 16) * (hard ? 1.6 : 1)) };
}
export function modeDef(mode, seed, top, tier = 0) {
  const base = stageDef(top); const r = rng(seed);
  if (mode === 'dungeon') { const g = DUNGEONS[seed % 7], T = 4 + tier * 9, q = rng(tier * 131 + seed % 7), W = WORLDS[g.world], pick = () => W.foes[Math.floor(q() * W.foes.length)]; const waves = [0, 1, 2, 3].map(k => ({ groups: [[pick(), 9 + k * 2], [pick(), 4 + k]], form: ['line', 'vee', 'sides', 'stream'][k] })); waves[3].elite = pick(); if (tier % 5 === 4) waves.push({ boss: W.boss, groups: [[W.foes[0], 4]] }); return { ...stageDef(0), mode, tier, dun: seed % 7, name: g.name, world: g.world, waves, muts: [g.mut], hpK: hpAt(T), dmgK: dmgAt(T), coins: 60 + T * 16, last: false }; }
  if (mode === 'weekly') { const B = Object.keys(BOSSES), b = B[seed % B.length], T = Math.max(1, top); return { ...stageDef(0), mode, name: BOSSES[b].name, world: seed % WORLDS.length, waves: [{ boss: b, groups: [[WORLDS[seed % WORLDS.length].foes[0], 5]] }], timed: 75, score: true, hpK: hpAt(T) * .5, dmgK: dmgAt(T) * .5, bossHp: 1e30, coins: 60 + T * 16, last: false }; }
  if (mode === 'doom') return { ...base, mode, endless: true, name: 'Doomscroll', waves: [], world: 4, hpK: 1, dmgK: 1 };
  if (mode === 'rush') return { ...base, mode, name: 'Boss Rush', waves: WORLDS.slice(0, Math.max(5, Math.ceil(top / PER_WORLD))).map(w => ({ boss: w.boss, groups: [[w.foes[0], 5]] })), world: 3, hpK: base.hpK * .55, dmgK: base.dmgK * .7, coins: base.coins * 3 };
  if (mode === 'heist') return { ...base, mode, name: 'Coin Heist', timed: 90, endless: true, waves: [], world: 1, hpK: base.hpK * .5, dmgK: base.dmgK * .3 };
  if (mode === 'tower') { // each floor: a short, dense fight; every tenth floor is a boss. Floors never run out.
    const f = top, q = rng(f * 7919 + 3), W = WORLDS[f % WORLDS.length], pick = () => W.foes[Math.floor(q() * W.foes.length)], waves = [0, 1, 2].map(k => ({ groups: [[pick(), 7 + k * 2 + Math.min(8, Math.floor(f / 12))], [pick(), 4 + k]], form: ['line', 'vee', 'sides'][Math.floor(q() * 3)] }));
    if (f % 10 === 9) waves.push({ boss: WORLDS[Math.floor(f / 10) % WORLDS.length].boss, groups: [[W.foes[0], 4]] }); else waves[2].elite = pick();
    const ks = Object.keys(MUTATORS); return { ...stageDef(0), mode, floor: f, name: `Floor ${f + 1}`, world: f % WORLDS.length, waves, muts: f % 3 === 2 ? [ks[Math.floor(q() * ks.length)]] : [], hpK: hpAt(4 + f * 2.2), dmgK: dmgAt(4 + f * 2.2), coins: 90 + f * 28, last: false };
  }
  const ks = Object.keys(MUTATORS), a = ks.splice(Math.floor(r() * ks.length), 1)[0], b = ks[Math.floor(r() * ks.length)];
  const s = stageDef(Math.max(0, Math.floor(top * (.7 + r() * .3))));
  return { ...s, mode, name: 'Daily Remix', world: Math.floor(r() * WORLDS.length), muts: [a, b], coins: s.coins * 3 };
}
