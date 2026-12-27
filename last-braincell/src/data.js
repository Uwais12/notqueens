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
  b_papera:{ name: 'Papera Betoniera', tag: 'Quacks in wet cement', hp: 1000, spd: .4, dmg: 45, r: 1.15, s: 1.5, moves: ['charge', 'barrage'] },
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
  rush: { name: 'Boss Rush', d: 'All five bosses back to back.', icon: 'b_algo', unlock: 20 },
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

export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** Builds a stage. n is 0-based. */
export function stageDef(n, hard = false) {
  const w = Math.floor(n / PER_WORLD) % WORLDS.length, i = n % PER_WORLD, W = WORLDS[w], r = rng(n * 977 + (hard ? 5e5 : 13));
  const last = i === PER_WORLD - 1, mini = !last && i % 5 === 4, T = hard ? n + 60 : n, waves = [], count = 5 + Math.min(3, Math.floor(i / 5));
  const pool = W.foes.slice(0, Math.min(W.foes.length, 1 + Math.ceil((i + 1) / 2) + (w ? 1 : 0)));
  for (let k = 0; k < count; k++) {
    const groups = [], kinds = 1 + Math.min(2, Math.floor(r() * (1.3 + i * .12))), size = 7 + Math.floor(T * .1) + k * 2;
    for (let q = 0; q < kinds; q++) { const id = k === 0 ? pool[0] : pool[Math.floor(r() * pool.length)]; groups.push([id, Math.max(2, Math.round(size / kinds * (ENEMIES[id].xp > 1 ? .5 : 1)))]); }
    waves.push({ groups, form: ['stream', 'line', 'vee', 'sides'][Math.floor(r() * 4)] });
  }
  if (last) waves.push({ boss: W.boss, groups: [[pool[0], 4]] }); else if (mini) waves.push({ elite: pool[pool.length - 1], groups: [[pool[0], 6]] });
  return { id: n, world: w, idx: i, name: `${w + 1}-${i + 1}`, waves, hard, hpK: (1.1 + T * .17 + T * T * .0068) * (hard ? 1.35 : 1), dmgK: (1.15 + T * .09 + T * T * .0012) * (hard ? 1.3 : 1), last, coins: Math.round((60 + T * 16) * (hard ? 1.6 : 1)), };
}
export function modeDef(mode, seed, top) {
  const base = stageDef(Math.min(STAGES - 1, top)); const r = rng(seed);
  if (mode === 'doom') return { ...base, mode, endless: true, name: 'Doomscroll', waves: [], world: 4, hpK: 1, dmgK: 1 };
  if (mode === 'rush') return { ...base, mode, name: 'Boss Rush', waves: WORLDS.map(w => ({ boss: w.boss, groups: [[w.foes[0], 5]] })), world: 3, hpK: base.hpK * .55, dmgK: base.dmgK * .7, coins: base.coins * 3 };
  if (mode === 'heist') return { ...base, mode, name: 'Coin Heist', timed: 90, endless: true, waves: [], world: 1, hpK: base.hpK * .5, dmgK: base.dmgK * .3 };
  const ks = Object.keys(MUTATORS), a = ks.splice(Math.floor(r() * ks.length), 1)[0], b = ks[Math.floor(r() * ks.length)];
  const s = stageDef(Math.max(0, Math.min(STAGES - 1, Math.floor(top * (.7 + r() * .3)))));
  return { ...s, mode, name: 'Daily Remix', world: Math.floor(r() * 5), muts: [a, b], coins: s.coins * 3 };
}
