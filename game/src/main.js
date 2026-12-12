// Tidebound Cartographer — boot, input and screen flow.
// ?seed=N fixes the archipelago; ?shot=cover|map|reward|boss stages a
// deterministic mid-run state so screenshots are real renders of the
// game's own screens (used for the entry's screenshot set).

import {
  applyEventChoice, endTurn, gainRelic, livingEnemies, makeCard, mapNode,
  newRun, openEvent, openShop, playCard, restHeal, startCombat,
} from "./engine.js";
import { screenHTML, topbarHTML } from "./ui.js";
import { isMuted, setMuted, sfx } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || Math.floor(Math.random() * 900000) + 1000;
let run = newRun(seed);
run.screen = "title";
let pickerMode = null;      // "remove" | "upgrade" | null
let pickerReturn = "map";   // screen to show after picking

const stage = document.getElementById("stage");
const topbar = document.getElementById("topbar");
const screen = document.getElementById("screen");
const status = document.getElementById("status");

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 480);
  stage.style.transform = `scale(${scale})`;
}
addEventListener("resize", fitStage);
fitStage();

function render(announce) {
  topbar.innerHTML = topbarHTML(run, isMuted());
  screen.innerHTML = screenHTML(run, pickerMode);
  if (announce) status.textContent = announce;
  if (run.screen === "combat" && run.combat) status.textContent = run.combat.message;
}

function goToNode(id) {
  const node = mapNode(run, id);
  run.at = id;
  run.visited.push(id);
  sfx.click();
  if (node.type === "fight" || node.type === "elite" || node.type === "boss") startCombat(run, node.type);
  else if (node.type === "shop") openShop(run);
  else if (node.type === "event") openEvent(run);
  else if (node.type === "rest") run.screen = "rest";
  else run.screen = "map";
  render();
}

function afterReward() {
  if (run.reward?.relic) gainRelic(run, run.reward.relic);
  run.reward = null;
  run.combat = null;
  run.screen = "map";
  render();
}

const actions = {
  start() { run.screen = "map"; sfx.turn(); render("Choose a glowing room on the map."); },
  restart() {
    const nextSeed = params.get("seed") ? seed : Math.floor(Math.random() * 900000) + 1000;
    run = newRun(nextSeed);
    run.screen = "title";
    pickerMode = null;
    render();
  },
  mute() { setMuted(!isMuted()); render(); },
  node(el) { goToNode(el.dataset.id); },
  target(el) {
    const i = Number(el.dataset.index);
    if (run.combat?.enemies[i]?.hp > 0) { run.combat.target = i; sfx.click(); render(); }
  },
  play(el) {
    const before = run.hp;
    const result = playCard(run, Number(el.dataset.index));
    if (result) {
      if (result.includes("CROSSCURRENT")) sfx.combo();
      else if (result.includes("dmg")) sfx.hit();
      else sfx.play();
      if (run.screen === "end") (run.over === "victory" ? sfx.win : sfx.lose)();
      render(result);
    } else {
      status.textContent = "Cannot play that card — check its energy cost.";
    }
    void before;
  },
  endturn() {
    const hpBefore = run.hp;
    endTurn(run);
    if (run.hp < hpBefore) sfx.hurt(); else sfx.turn();
    if (run.screen === "end") sfx.lose();
    render();
  },
  "reward-card"(el) {
    run.deck.push(run.reward.cards[Number(el.dataset.index)]);
    sfx.coin();
    afterReward();
  },
  "reward-skip"() { afterReward(); },
  "shop-card"(el) {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.card);
      sfx.coin();
      render();
    }
  },
  "shop-relic"() {
    if (!run.shop.relicSold && run.gold >= run.shop.relicPrice) {
      run.gold -= run.shop.relicPrice;
      run.shop.relicSold = true;
      gainRelic(run, run.shop.relic);
      sfx.coin();
      render();
    }
  },
  "shop-remove"() { pickerMode = "remove"; pickerReturn = "shop"; render(); },
  leave() { run.shop = null; run.screen = "map"; render(); },
  "rest-heal"() { restHeal(run); run.screen = "map"; sfx.heal?.(); render(); },
  "rest-upgrade"() { pickerMode = "upgrade"; pickerReturn = "map"; render(); },
  "event-choice"(el) {
    const follow = applyEventChoice(run, run.event.choices[Number(el.dataset.index)]);
    if (follow === "poor") { status.textContent = "Not enough gold."; return; }
    run.event = null;
    if (follow === "remove" || follow === "upgrade") { pickerMode = follow; pickerReturn = "map"; }
    else if (follow !== "fight" && run.screen !== "end") run.screen = "map";
    render();
  },
  "pick-card"(el) {
    const i = Number(el.dataset.index);
    if (pickerMode === "remove") {
      run.deck.splice(i, 1);
      if (pickerReturn === "shop") { run.gold -= run.shop.removePrice; run.shop.removed = true; }
    } else if (pickerMode === "upgrade") {
      run.deck[i].upgraded = true;
    }
    pickerMode = null;
    run.screen = pickerReturn;
    sfx.coin();
    render();
  },
  "picker-cancel"() { pickerMode = null; run.screen = pickerReturn; render(); },
};

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (run.screen === "title" && (key === "enter" || key === " ")) { actions.start(); return; }
  if (run.screen === "end" && key === "enter") { actions.restart(); return; }
  if (run.screen !== "combat" || pickerMode) return;
  if (key >= "1" && key <= "9") {
    const i = Number(key) - 1;
    if (run.combat.hand[i]) actions.play({ dataset: { index: String(i) } });
  } else if (key === "e" || key === "enter") {
    actions.endturn();
  } else if (key === "t") {
    const alive = livingEnemies(run);
    const current = alive.indexOf(run.combat.enemies[run.combat.target]);
    const next = alive[(current + 1) % alive.length];
    run.combat.target = run.combat.enemies.indexOf(next);
    render();
  }
});

// ---------- deterministic screenshot staging ----------
function stageShot(name) {
  document.body.classList.add("shot");
  run = newRun(7);
  run.relics = ["tidebell", "stormglass"];
  if (name === "cover") {
    run.hp = 54; run.gold = 137;
    run.at = "3-1"; run.visited = ["0-0", "1-0", "2-1", "3-1"];
    startCombat(run, "fight", "crab");
    run.combat.enemies.push(...startExtraEnemies());
    run.combat.hand = ["crest", "undertow", "reefwall", "harpoon", "springtide"]
      .map((id, i) => makeCard(id, i === 3));
    run.combat.drawPile = ["harpoon", "reefwall", "crest", "undertow", "saltveil", "riptide", "chartcourse"]
      .map((id) => makeCard(id));
    run.combat.discard = ["harpoon", "reefwall", "chartcourse"].map((id) => makeCard(id));
    run.combat.energy = 3;
    run.combat.block = 9;
    run.combat.tide = 3;
    run.combat.comboFlash = 1;
    run.combat.target = 0;
    run.combat.message = "Turn 3 — the tide runs HIGH. Alternating Flood and Ebb feeds the Crosscurrent.";
    run.deck = [...run.deck, makeCard("whirlpool"), makeCard("brine"), makeCard("sextant")];
  } else if (name === "map") {
    run.hp = 47; run.gold = 112;
    run.at = "3-0"; run.visited = ["0-0", "1-0", "2-0", "3-0"];
    if (!mapNode(run, "3-0")) run.at = run.map[3][0].id;
    run.deck = [...run.deck, makeCard("surge"), makeCard("saltveil"), makeCard("twinhooks")];
    run.screen = "map";
  } else if (name === "reward") {
    run.hp = 41; run.gold = 168;
    run.reward = {
      gold: 42,
      cards: [makeCard("leviathan"), makeCard("fullmoon"), makeCard("kraken", true)],
      relic: "chartcase",
    };
    run.screen = "reward";
  } else if (name === "boss") {
    run.hp = 38; run.gold = 64;
    run.at = "7-0";
    startCombat(run, "boss");
    run.combat.enemies[0].hp = 74;
    run.combat.enemies[0].moveIndex = 4; // the 20-damage broadside intent
    run.combat.enemies.push(...startExtraEnemies("gull"));
    run.combat.hand = ["admiral", "deadcalm", "mooring", "lantern", "gaff"]
      .map((id, i) => makeCard(id, i === 2));
    run.combat.drawPile = run.combat.drawPile.slice(0, 9);
    run.combat.discard = ["crest", "undertow", "reefwall", "harpoon", "lowtide"].map((id) => makeCard(id));
    run.combat.energy = 3;
    run.combat.block = 6;
    run.combat.tide = 3;
    run.combat.message = "The Drowned Admiral calls the gulls. His intent: a 21-damage broadside — block or sink him first.";
    run.deck = [...run.deck, makeCard("admiral"), makeCard("mooring"), makeCard("lantern"), makeCard("gaff")];
  }
  render();
}

function startExtraEnemies(only = null) {
  // Borrow spawn logic via a throwaway combat, keeping staging honest:
  // these are real enemy objects with real intents.
  const keep = run.combat;
  startCombat(run, "fight", only || "eel");
  const extras = run.combat.enemies;
  run.combat = keep;
  run.screen = "combat";
  return extras;
}

const shot = params.get("shot");
if (shot) stageShot(shot);
else render();
