// Tidebound Cartographer — run engine.
// Seeded RNG (mulberry32) drives the map, shuffles, rewards and enemy HP,
// so a seed always replays the same archipelago. Combat is a queue: card
// ops resolve left-to-right, then enemies act on their shown intents.

import { CARDS, ENEMIES, EVENTS, RELIC_POOL, REWARD_POOL, STARTER_DECK } from "./data.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let uidCounter = 1;
export const makeCard = (id, upgraded = false) => ({ uid: uidCounter++, id, upgraded });
export const cardDef = (card) => CARDS[card.id];
export const cardText = (card) => (card.upgraded ? CARDS[card.id].upText : CARDS[card.id].text);
export const cardOps = (card) => (card.upgraded ? CARDS[card.id].upOps : CARDS[card.id].ops);

// ---------- map generation ----------
// 8 columns of rooms. Column 0 is the harbour, column 7 is the boss;
// every middle column branches, and edges only run forward, so the run
// always ends at the Drowned Admiral.
export function generateMap(rng) {
  const cols = [];
  cols.push([{ id: "0-0", col: 0, row: 1, type: "start", next: [] }]);
  const midTypes = ["fight", "fight", "fight", "event", "shop", "rest", "elite", "fight"];
  for (let c = 1; c <= 6; c++) {
    const rows = c === 1 ? 2 : randInt(rng, 2, 3);
    const col = [];
    for (let r = 0; r < rows; r++) {
      let type = pick(rng, midTypes);
      if (c === 1) type = "fight";                    // gentle first landing
      if (c === 6) type = r === 0 ? "rest" : "elite"; // breathe, or gamble, before the boss
      if (c === 3 && r === 0) type = "shop";          // a shop is guaranteed mid-run
      col.push({ id: `${c}-${r}`, col: c, row: r, type, next: [] });
    }
    cols.push(col);
  }
  cols.push([{ id: "7-0", col: 7, row: 1, type: "boss", next: [] }]);
  for (let c = 0; c < cols.length - 1; c++) {
    for (const node of cols[c]) {
      const targets = cols[c + 1].filter(
        (t) => Math.abs(t.row - node.row) <= 1 || cols[c + 1].length === 1,
      );
      node.next = shuffle(rng, targets).slice(0, randInt(rng, 1, Math.min(2, targets.length)))
        .map((t) => t.id);
      if (!node.next.length) node.next = [cols[c + 1][0].id];
    }
    // guarantee every node is reachable from somewhere
    for (const t of cols[c + 1]) {
      if (!cols[c].some((n) => n.next.includes(t.id))) {
        pick(rng, cols[c]).next.push(t.id);
      }
    }
  }
  return cols;
}

export const mapNode = (run, id) => run.map.flat().find((n) => n.id === id);

// ---------- run state ----------
export function newRun(seed) {
  const rng = mulberry32(seed);
  return {
    seed, rng,
    hp: 68, maxHp: 68, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], map: generateMap(rng),
    at: "0-0", visited: ["0-0"], screen: "map",
    combat: null, reward: null, shop: null, event: null,
    log: [], kills: 0, turns: 0, over: null,
  };
}

export const hasRelic = (run, id) => run.relics.includes(id);

// ---------- combat ----------
function spawnEnemy(rng, id, scale = 1, strength = 0) {
  const def = ENEMIES[id];
  const hp = Math.round(randInt(rng, def.hp[0], def.hp[1]) * scale);
  return {
    id, name: def.name, art: def.art, hue: def.hue,
    hp, maxHp: hp, block: 0, strength, drag: 0, brine: 0,
    moveIndex: randInt(rng, 0, def.moves.length - 1),
    elite: !!def.elite, boss: !!def.boss, flash: 0,
  };
}

export function enemyIntent(enemy) {
  const move = ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
  const parts = [];
  if (move.atk) {
    const per = Math.max(0, move.atk + enemy.strength - enemy.drag);
    parts.push({ icon: "swords", label: move.hits ? `${per}×${move.hits}` : `${per}`, kind: "atk" });
  }
  if (move.block) parts.push({ icon: "shield", label: `${move.block}`, kind: "block" });
  if (move.buff) parts.push({ icon: "buff", label: `+${move.buff}`, kind: "buff" });
  if (move.curse) parts.push({ icon: "curse", label: `${move.curse}`, kind: "curse" });
  if (move.heal) parts.push({ icon: "heal", label: `${move.heal}`, kind: "heal" });
  if (move.summon) parts.push({ icon: "summon", label: "calls help", kind: "summon" });
  return parts;
}

const FIGHT_TABLES = [
  ["crab"], ["gull", "gull"], ["eel"], ["hermit"], ["gull", "crab"],
  ["wraith"], ["siren", "gull"], ["brute"], ["eel", "wraith"], ["hermit", "siren"],
];

export function startCombat(run, nodeType, forcedId = null) {
  const col = mapNode(run, run.at)?.col ?? 1;
  let ids;
  if (forcedId) ids = [forcedId];
  else if (nodeType === "boss") ids = ["admiral"];
  else if (nodeType === "elite") ids = [pick(run.rng, ["krakenling", "stormherald"])];
  else ids = pick(run.rng, FIGHT_TABLES.slice(0, 3 + col));
  const scale = nodeType === "fight" ? 0.9 + col * 0.06 : 1.05;
  const strength = nodeType === "boss" || nodeType === "elite" ? 1 : col >= 4 ? 1 : 0;
  run.combat = {
    nodeType,
    enemies: ids.map((id) => spawnEnemy(run.rng, id, scale, strength)),
    drawPile: shuffle(run.rng, [...run.deck]),
    hand: [], discard: [], exhaust: [],
    energy: 3 + (hasRelic(run, "brasskey") ? 1 : 0),
    block: hasRelic(run, "ironkeel") ? 8 : 0,
    blockNext: 0, empower: 0, powers: [],
    tide: 1,               // 0 low … 3 high; drifts up each turn, wraps down
    lastTidePlayed: null,  // for the Crosscurrent combo
    comboFlash: 0, comboUsed: false, turn: 1, target: 0,
    message: nodeType === "boss" ? "The Drowned Admiral rises. End the run — or be ended."
      : nodeType === "elite" ? "An elite guards these waters. A relic awaits."
      : "Chart your course. Watch their intents.",
  };
  run.screen = "combat";
  drawCards(run, 5 + (hasRelic(run, "gullfeather") ? 1 : 0));
  return run.combat;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(run.rng, c.discard);
      c.discard = [];
      c.message = "Discard shuffled back into the deck.";
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(run, enemy, amount) {
  const c = run.combat;
  let dmg = amount + (c.empower || 0);
  c.empower = 0;
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash = 1;
  if (enemy.hp <= 0) run.kills++;
  return dmg;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

// Play hand[index] at target enemy index. Returns a result string, or
// null when the play is illegal (cost, curse, no target).
export function playCard(run, index, targetIndex = null) {
  const c = run.combat;
  const card = c.hand[index];
  if (!card) return null;
  const def = cardDef(card);
  if (def.kind === "curse" || def.cost > c.energy) return null;
  const alive = livingEnemies(run);
  if (!alive.length) return null;
  let target = c.enemies[targetIndex ?? c.target];
  if (!target || target.hp <= 0) target = alive[0];

  c.energy -= def.cost;
  c.hand.splice(index, 1);
  const notes = [];

  // CROSSCURRENT: the first Flood<->Ebb alternation each turn feeds the
  // current (+1 Energy, draw 1). Once per turn, so it rewards sequencing
  // without letting a mixed hand play itself forever.
  if (def.tide !== "still" && c.lastTidePlayed && c.lastTidePlayed !== def.tide && !c.comboUsed) {
    c.comboUsed = true;
    c.energy += 1;
    drawCards(run, 1);
    c.comboFlash = 1;
    if (hasRelic(run, "tidebell")) c.block += 4;
    notes.push("CROSSCURRENT! +1 Energy, draw 1");
  }
  if (def.tide !== "still") c.lastTidePlayed = def.tide;

  const tideBonus = hasRelic(run, "stormglass") ? 2 : 0;
  for (const op of cardOps(card)) {
    if (op.dmg) notes.push(`${damageEnemy(run, target, op.dmg)} dmg to ${target.name}`);
    if (op.dmgAll) for (const e of livingEnemies(run)) damageEnemy(run, e, op.dmgAll);
    if (op.dmgHighTide && c.tide >= 2) damageEnemy(run, target, op.dmgHighTide + tideBonus);
    if (op.dmgLowTide && c.tide <= 1) damageEnemy(run, target, op.dmgLowTide + tideBonus);
    if (op.block) c.block += op.block;
    if (op.blockNext) c.blockNext += op.blockNext;
    if (op.draw) drawCards(run, op.draw);
    if (op.energy) c.energy += op.energy;
    if (op.drag) target.drag += op.drag;
    if (op.brine) target.brine += op.brine;
    if (op.empower) c.empower += op.empower;
    if (op.heal) run.hp = Math.min(run.maxHp, run.hp + op.heal);
    if (op.setTide !== undefined) c.tide = op.setTide;
    if (op.power) c.powers.push(op.power);
  }
  c.discard.push(card);
  c.message = `${def.name}${card.upgraded ? "+" : ""} — ${notes.join(" · ") || def.text}`;
  if (!livingEnemies(run).length) finishCombat(run);
  return c.message;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || run.screen !== "combat") return;
  c.discard.push(...c.hand);
  c.hand = [];
  // enemies act on the intents they showed
  for (const enemy of livingEnemies(run)) {
    const move = ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
    enemy.moveIndex++;
    if (move.block) enemy.block += move.block;
    if (move.buff) enemy.strength += move.buff;
    if (move.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
    if (move.curse) for (let i = 0; i < move.curse; i++) c.discard.push(makeCard("waterlog"));
    if (move.summon && livingEnemies(run).length < 3) {
      c.enemies.push(spawnEnemy(run.rng, move.summon));
      c.message = `${enemy.name} calls for help!`;
    }
    if (move.atk) {
      const per = Math.max(0, move.atk + enemy.strength - enemy.drag);
      for (let h = 0; h < (move.hits || 1); h++) {
        const blocked = Math.min(c.block, per);
        c.block -= blocked;
        run.hp -= per - blocked;
      }
      if (run.hp <= 0) { run.hp = 0; run.over = "defeat"; run.screen = "end"; return; }
    }
    if (enemy.brine > 0) {
      enemy.hp -= enemy.brine;
      enemy.brine = Math.max(0, enemy.brine - 1);
      if (enemy.hp <= 0) run.kills++;
    }
    enemy.drag = Math.max(0, enemy.drag - 1);
  }
  if (!livingEnemies(run).length) { finishCombat(run); return; }
  // new turn: block resets (plus any banked block), tide drifts
  c.turn++;
  run.turns++;
  c.block = c.blockNext;
  c.blockNext = 0;
  c.energy = 3 + c.powers.length;
  c.tide = (c.tide + 1) % 4;
  c.lastTidePlayed = null;
  c.comboUsed = false;
  c.comboFlash = 0;
  drawCards(run, 5 + (c.powers.includes("moon2") ? 2 : c.powers.includes("moon") ? 1 : 0));
  c.message = `Turn ${c.turn}. The tide ${c.tide >= 2 ? "runs HIGH — Flood cards sing" : "falls LOW — Ebb cards bite"}.`;
}

function finishCombat(run) {
  const c = run.combat;
  const isBoss = c.nodeType === "boss";
  const goldGain = Math.round(
    (isBoss ? 0 : c.nodeType === "elite" ? randInt(run.rng, 35, 55) : randInt(run.rng, 14, 28))
    * (hasRelic(run, "mooncoin") ? 1.25 : 1),
  );
  run.gold += goldGain;
  if (isBoss) { run.over = "victory"; run.screen = "end"; return; }
  const choices = hasRelic(run, "chartcase") ? 4 : 3;
  run.reward = {
    gold: goldGain,
    cards: Array.from({ length: choices }, () => rollRewardCard(run)),
    relic: c.nodeType === "elite" ? rollRelic(run) : null,
  };
  run.screen = "reward";
}

export function rollRewardCard(run, forceRare = false) {
  const roll = run.rng();
  const rarity = forceRare || roll > 0.92 ? "rare" : roll > 0.62 ? "uncommon" : "common";
  const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity);
  return makeCard(pick(run.rng, pool));
}

export function rollRelic(run) {
  const pool = RELIC_POOL.filter((id) => !run.relics.includes(id));
  return pool.length ? pick(run.rng, pool) : null;
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === "coralheart") { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}

// ---------- non-combat rooms ----------
export function openShop(run) {
  run.shop = {
    cards: [0, 1, 2].map(() => {
      const card = rollRewardCard(run);
      return { card, price: { common: 45, uncommon: 75, rare: 130 }[CARDS[card.id].rarity], sold: false };
    }),
    relic: rollRelic(run), relicPrice: 150, relicSold: false,
    removePrice: 75, removed: false,
  };
  run.screen = "shop";
}

export function openEvent(run) {
  run.event = { ...pick(run.rng, EVENTS), resolved: null };
  run.screen = "event";
}

// Apply an event choice; returns a follow-up screen hint for the UI
// ("remove" / "upgrade" pickers, "fight", or null to return to the map).
export function applyEventChoice(run, choice) {
  const fx = choice.fx;
  if (fx.gold && run.gold + fx.gold < 0) return "poor";
  if (fx.gold) run.gold += fx.gold;
  if (fx.hp) run.hp += fx.hp;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.relic) gainRelic(run, rollRelic(run));
  if (fx.rareCard) run.deck.push(rollRewardCard(run, true));
  if (fx.curse) run.deck.push(makeCard("waterlog"));
  if (run.hp <= 0) { run.hp = 0; run.over = "defeat"; run.screen = "end"; return null; }
  if (fx.remove) return "remove";
  if (fx.upgrade) return "upgrade";
  if (fx.fight) { startCombat(run, "fight", fx.fight); return "fight"; }
  return null;
}

export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
}
