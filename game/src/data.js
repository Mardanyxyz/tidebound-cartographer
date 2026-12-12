// Tidebound Cartographer — all card, relic and enemy data.
// A card is pure data: cost, tide affinity (flood / ebb / still), rarity,
// and a list of ops the combat interpreter in engine.js resolves in order.
// Flood cards grow stronger while the tide is high, Ebb cards while it is
// low, and alternating Flood -> Ebb (or Ebb -> Flood) triggers the
// signature CROSSCURRENT combo: +1 energy and draw 1.

export const TIDE = { FLOOD: "flood", EBB: "ebb", STILL: "still" };

export const CARDS = {
  // ---- starter deck ----
  harpoon:      { name: "Harpoon Toss",    cost: 1, tide: "flood", kind: "attack", rarity: "starter", art: "harpoon",
                  text: "Deal 7 damage.", ops: [{ dmg: 7 }],
                  upText: "Deal 10 damage.", upOps: [{ dmg: 10 }] },
  reefwall:     { name: "Reef Wall",       cost: 1, tide: "ebb",   kind: "guard",  rarity: "starter", art: "reef",
                  text: "Gain 6 Block.", ops: [{ block: 6 }],
                  upText: "Gain 9 Block.", upOps: [{ block: 9 }] },
  chartcourse:  { name: "Chart a Course",  cost: 0, tide: "still", kind: "skill",  rarity: "starter", art: "compass",
                  text: "Draw 1 card.", ops: [{ draw: 1 }],
                  upText: "Draw 2 cards.", upOps: [{ draw: 2 }] },
  // ---- common rewards ----
  undertow:     { name: "Undertow",        cost: 1, tide: "ebb",   kind: "attack", rarity: "common", art: "wave",
                  text: "Deal 5 damage. Apply 2 Drag (enemy hits softer).", ops: [{ dmg: 5 }, { drag: 2 }],
                  upText: "Deal 7 damage. Apply 3 Drag.", upOps: [{ dmg: 7 }, { drag: 3 }] },
  surge:        { name: "Breaker Surge",   cost: 2, tide: "flood", kind: "attack", rarity: "common", art: "breaker",
                  text: "Deal 13 damage.", ops: [{ dmg: 13 }],
                  upText: "Deal 17 damage.", upOps: [{ dmg: 17 }] },
  saltveil:     { name: "Salt Veil",       cost: 1, tide: "ebb",   kind: "guard",  rarity: "common", art: "veil",
                  text: "Gain 5 Block. Draw 1 card.", ops: [{ block: 5 }, { draw: 1 }],
                  upText: "Gain 8 Block. Draw 1 card.", upOps: [{ block: 8 }, { draw: 1 }] },
  riptide:      { name: "Riptide Jab",     cost: 0, tide: "flood", kind: "attack", rarity: "common", art: "jab",
                  text: "Deal 4 damage.", ops: [{ dmg: 4 }],
                  upText: "Deal 6 damage.", upOps: [{ dmg: 6 }] },
  lowtide:      { name: "Low-Tide Loot",   cost: 1, tide: "ebb",   kind: "skill",  rarity: "common", art: "shell",
                  text: "Draw 2 cards.", ops: [{ draw: 2 }],
                  upText: "Draw 3 cards.", upOps: [{ draw: 3 }] },
  barnacle:     { name: "Barnacle Skin",   cost: 1, tide: "still", kind: "guard",  rarity: "common", art: "barnacle",
                  text: "Gain 4 Block now and 4 next turn.", ops: [{ block: 4 }, { blockNext: 4 }],
                  upText: "Gain 6 Block now and 6 next turn.", upOps: [{ block: 6 }, { blockNext: 6 }] },
  gaff:         { name: "Gaff Hook",       cost: 1, tide: "ebb",   kind: "attack", rarity: "common", art: "hook",
                  text: "Deal 6 damage. If the tide is LOW, +5.", ops: [{ dmg: 6 }, { dmgLowTide: 5 }],
                  upText: "Deal 8 damage. If the tide is LOW, +7.", upOps: [{ dmg: 8 }, { dmgLowTide: 7 }] },
  crest:        { name: "Crest Rider",     cost: 1, tide: "flood", kind: "attack", rarity: "common", art: "crest",
                  text: "Deal 6 damage. If the tide is HIGH, +5.", ops: [{ dmg: 6 }, { dmgHighTide: 5 }],
                  upText: "Deal 8 damage. If the tide is HIGH, +7.", upOps: [{ dmg: 8 }, { dmgHighTide: 7 }] },
  // ---- uncommon ----
  whirlpool:    { name: "Whirlpool",       cost: 2, tide: "flood", kind: "attack", rarity: "uncommon", art: "whirl",
                  text: "Deal 8 damage to ALL enemies.", ops: [{ dmgAll: 8 }],
                  upText: "Deal 11 damage to ALL enemies.", upOps: [{ dmgAll: 11 }] },
  mooring:      { name: "Storm Mooring",   cost: 2, tide: "ebb",   kind: "guard",  rarity: "uncommon", art: "anchor",
                  text: "Gain 14 Block.", ops: [{ block: 14 }],
                  upText: "Gain 19 Block.", upOps: [{ block: 19 }] },
  sextant:      { name: "Brass Sextant",   cost: 1, tide: "still", kind: "skill",  rarity: "uncommon", art: "sextant",
                  text: "Gain 1 Energy. Draw 1 card.", ops: [{ energy: 1 }, { draw: 1 }],
                  upText: "Gain 1 Energy. Draw 2 cards.", upOps: [{ energy: 1 }, { draw: 2 }] },
  brine:        { name: "Brine Flask",     cost: 1, tide: "ebb",   kind: "attack", rarity: "uncommon", art: "flask",
                  text: "Apply 4 Brine (takes damage each turn).", ops: [{ brine: 4 }],
                  upText: "Apply 6 Brine.", upOps: [{ brine: 6 }] },
  lantern:      { name: "Storm Lantern",   cost: 1, tide: "flood", kind: "skill",  rarity: "uncommon", art: "lantern",
                  text: "Next attack deals +6. Draw 1.", ops: [{ empower: 6 }, { draw: 1 }],
                  upText: "Next attack deals +9. Draw 1.", upOps: [{ empower: 9 }, { draw: 1 }] },
  twinhooks:    { name: "Twin Hooks",      cost: 1, tide: "ebb",   kind: "attack", rarity: "uncommon", art: "hooks",
                  text: "Deal 4 damage twice.", ops: [{ dmg: 4 }, { dmg: 4 }],
                  upText: "Deal 6 damage twice.", upOps: [{ dmg: 6 }, { dmg: 6 }] },
  springtide:   { name: "Spring Tide",     cost: 0, tide: "flood", kind: "skill",  rarity: "uncommon", art: "spring",
                  text: "Raise the tide to HIGH. Draw 1.", ops: [{ setTide: 3 }, { draw: 1 }],
                  upText: "Raise the tide to HIGH. Draw 2.", upOps: [{ setTide: 3 }, { draw: 2 }] },
  deadcalm:     { name: "Dead Calm",       cost: 0, tide: "ebb",   kind: "skill",  rarity: "uncommon", art: "calm",
                  text: "Drop the tide to LOW. Gain 5 Block.", ops: [{ setTide: 0 }, { block: 5 }],
                  upText: "Drop the tide to LOW. Gain 8 Block.", upOps: [{ setTide: 0 }, { block: 8 }] },
  // ---- rare ----
  leviathan:    { name: "Leviathan's Wake", cost: 3, tide: "flood", kind: "attack", rarity: "rare", art: "leviathan",
                  text: "Deal 24 damage to ALL enemies.", ops: [{ dmgAll: 24 }],
                  upText: "Deal 32 damage to ALL enemies.", upOps: [{ dmgAll: 32 }] },
  fullmoon:     { name: "Full Moon Chart", cost: 2, tide: "still", kind: "skill",  rarity: "rare", art: "moon",
                  text: "Every turn: +1 Energy, draw +1. (Power)", ops: [{ power: "moon" }],
                  upText: "Every turn: +1 Energy, draw +2. (Power)", upOps: [{ power: "moon2" }] },
  kraken:       { name: "Kraken Bargain",  cost: 2, tide: "ebb",   kind: "attack", rarity: "rare", art: "kraken",
                  text: "Deal 18 damage. Heal 6.", ops: [{ dmg: 18 }, { heal: 6 }],
                  upText: "Deal 24 damage. Heal 9.", upOps: [{ dmg: 24 }, { heal: 9 }] },
  admiral:      { name: "Admiral's Broadside", cost: 3, tide: "flood", kind: "attack", rarity: "rare", art: "cannon",
                  text: "Deal 10 damage 3 times.", ops: [{ dmg: 10 }, { dmg: 10 }, { dmg: 10 }],
                  upText: "Deal 13 damage 3 times.", upOps: [{ dmg: 13 }, { dmg: 13 }, { dmg: 13 }] },
  // ---- curse / status (added by enemies & events) ----
  waterlog:     { name: "Waterlogged Chart", cost: 1, tide: "still", kind: "curse", rarity: "curse", art: "soggy",
                  text: "Unplayable. Soggy dead weight.", ops: [{ unplayable: true }],
                  upText: "Unplayable.", upOps: [{ unplayable: true }] },
};

export const STARTER_DECK = [
  "harpoon", "harpoon", "harpoon", "harpoon",
  "reefwall", "reefwall", "reefwall", "reefwall",
  "chartcourse", "crest",
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => ["common", "uncommon", "rare"].includes(CARDS[id].rarity),
);

export const RELICS = {
  tidebell:   { name: "Tide Bell",      icon: "bell",    text: "Crosscurrent also grants 4 Block." },
  brasskey:   { name: "Brass Key",      icon: "key",     text: "Start each fight with +1 Energy." },
  coralheart: { name: "Coral Heart",    icon: "heart",   text: "+12 Max HP. Heal 12 now." },
  gullfeather:{ name: "Gull Feather",   icon: "feather", text: "Draw +1 card on turn 1 of each fight." },
  ironkeel:   { name: "Iron Keel",      icon: "keel",    text: "Start each fight with 8 Block." },
  mooncoin:   { name: "Moon Coin",      icon: "coin",    text: "Gain 25% more gold." },
  stormglass: { name: "Storm Glass",    icon: "glass",   text: "Flood and Ebb bonuses are +2 stronger." },
  chartcase:  { name: "Chart Case",     icon: "case",    text: "Card rewards offer 4 choices." },
};

export const RELIC_POOL = Object.keys(RELICS);

// Enemy intents cycle through a pattern; the next move is always shown
// above the enemy so every turn is a planning puzzle, never a guess.
export const ENEMIES = {
  crab:    { name: "Ledger Crab",      hp: [26, 32], art: "crab",    hue: 14,
             moves: [{ atk: 7 }, { block: 8 }, { atk: 10 }] },
  eel:     { name: "Ink Eel",          hp: [22, 28], art: "eel",     hue: 262,
             moves: [{ atk: 5, hits: 2 }, { curse: 1 }, { atk: 9 }] },
  gull:    { name: "Gale Gull",        hp: [20, 25], art: "gull",    hue: 205,
             moves: [{ atk: 6 }, { buff: 2 }, { atk: 8 }] },
  hermit:  { name: "Hermit Tollkeeper", hp: [34, 40], art: "hermit", hue: 36,
             moves: [{ block: 10 }, { atk: 11 }, { atk: 7, block: 6 }] },
  wraith:  { name: "Fog Wraith",       hp: [28, 34], art: "wraith",  hue: 190,
             moves: [{ atk: 8 }, { dragSelf: 0, atk: 6, curse: 1 }, { atk: 12 }] },
  brute:   { name: "Barnacle Brute",   hp: [44, 52], art: "brute",   hue: 130,
             moves: [{ atk: 12 }, { atk: 8 }, { buff: 3 }] },
  siren:   { name: "Reef Siren",       hp: [30, 36], art: "siren",   hue: 320,
             moves: [{ atk: 7 }, { heal: 8 }, { atk: 6, hits: 2 }] },
  // elites
  krakenling: { name: "Krakenling",    hp: [68, 76], art: "krakenling", hue: 275, elite: true,
             moves: [{ atk: 9, hits: 2 }, { block: 14 }, { atk: 16 }, { curse: 2 }] },
  stormherald:{ name: "Storm Herald",  hp: [62, 70], art: "herald", hue: 48, elite: true,
             moves: [{ buff: 3 }, { atk: 14 }, { atk: 7, hits: 3 }] },
  // boss — the run ends here, one way or the other
  admiral: { name: "The Drowned Admiral", hp: [108, 108], art: "admiral", hue: 222, boss: true,
             moves: [{ atk: 12 }, { summon: "gull" }, { atk: 9, hits: 2 }, { block: 18, buff: 2 }, { atk: 20 }] },
};

export const NODE_TYPES = {
  fight: { label: "Fight",  icon: "swords", color: "#e4572e" },
  elite: { label: "Elite",  icon: "skull",  color: "#c026d3" },
  rest:  { label: "Rest",   icon: "camp",   color: "#2fbf71" },
  shop:  { label: "Shop",   icon: "coin",   color: "#f2b705" },
  event: { label: "Event",  icon: "scroll", color: "#38bdf8" },
  boss:  { label: "BOSS",   icon: "crown",  color: "#ef4444" },
  start: { label: "Harbour", icon: "anchor", color: "#94a3b8" },
};

export const EVENTS = [
  { title: "A Shrine of Salt", body: "A tide-pool shrine hums. Offer blood, or offer coin?",
    choices: [
      { label: "Offer 8 HP — gain a random relic", fx: { hp: -8, relic: true } },
      { label: "Offer 40 gold — heal 20", fx: { gold: -40, heal: 20 } },
      { label: "Walk away", fx: {} },
    ] },
  { title: "The Sunken Library", body: "Waterlogged charts drift in a flooded reading room.",
    choices: [
      { label: "Study — add a rare card, gain a curse", fx: { rareCard: true, curse: true } },
      { label: "Dry your charts — remove a card", fx: { remove: true } },
      { label: "Leave the drowned books", fx: {} },
    ] },
  { title: "A Gull With a Ledger", body: "It taps a column of figures. It wants paying.",
    choices: [
      { label: "Pay 30 gold — upgrade a card", fx: { gold: -30, upgrade: true } },
      { label: "Refuse — fight the Ledger Crab", fx: { fight: "crab" } },
      { label: "Feed it — heal 10", fx: { heal: 10 } },
    ] },
];
