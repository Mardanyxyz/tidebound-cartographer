// Tidebound Cartographer — rendering. Every screen is a pure function of
// run state returning HTML; main.js owns input and re-renders after each
// action. Screens: title, map, combat, reward, shop, rest, event,
// deck-picker (remove/upgrade), and the run-end screen.

import { CARDS, NODE_TYPES, RELICS } from "./data.js";
import { cardDef, cardText, enemyIntent, livingEnemies, mapNode } from "./engine.js";
import { enemyArt, glyph, heroArt } from "./art.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function tideLabel(tide) {
  return ["LOW TIDE", "EBBING", "RISING", "HIGH TIDE"][tide];
}

export function cardHTML(card, opts = {}) {
  const def = cardDef(card);
  const classes = ["card", def.tide, def.kind === "curse" ? "curse" : "",
    opts.unaffordable ? "unaffordable" : ""].join(" ");
  const tideTag = def.tide === "flood" ? "▲ FLOOD" : def.tide === "ebb" ? "▼ EBB" : "● STILL";
  return `<button class="${classes}" data-action="${opts.action || "play"}" data-index="${opts.index ?? ""}"
      aria-label="${esc(def.name)}: ${esc(cardText(card))}">
    <span class="cost">${def.cost}</span>
    <div class="cname">${esc(def.name)}${card.upgraded ? "+" : ""}</div>
    <div class="cart">${glyph(def.art, def.tide === "flood" ? "#075985" : def.tide === "ebb" ? "#134e4a" : "#92400e", 6)}</div>
    <span class="ctide">${tideTag} · ${def.kind.toUpperCase()}</span>
    <div class="ctext">${esc(cardText(card))}</div>
    ${opts.key ? `<span class="key">[${opts.key}]</span>` : ""}
    ${opts.price !== undefined ? `<div class="price">${opts.sold ? "SOLD" : `🪙 ${opts.price} gold`}</div>` : ""}
  </button>`;
}

export function topbarHTML(run, muted) {
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${glyph(RELICS[id].icon, "#451a03", 7)}</span>`).join("");
  return `<span class="brand">⚓ TIDEBOUND <b>CARTOGRAPHER</b></span>
    <span class="pill hp">♥ ${run.hp}/${run.maxHp} HP</span>
    <span class="pill gold">🪙 ${run.gold} gold</span>
    <span class="pill deck">🂠 Deck ${run.deck.length} cards</span>
    <span class="pill">Seed ${run.seed}</span>
    <span class="relicbar">${relics}
      <button class="iconbtn" data-action="mute">${muted ? "🔇 Sound off" : "🔊 Sound on"}</button>
      <button class="iconbtn" data-action="restart">↻ New run</button>
    </span>`;
}

function fighterHTML(run, enemy, index) {
  const c = run.combat;
  const dead = enemy.hp <= 0;
  const targeted = !dead && c.enemies[c.target] === enemy;
  const intents = dead ? "" : enemyIntent(enemy).map((p) =>
    `<span class="badge ${p.kind}" title="Intent: ${p.kind} ${esc(p.label)}">${glyph(p.icon, "#fff", 8)}${esc(p.label)}</span>`).join("");
  const statuses = [
    enemy.block ? `<span class="status block">🛡 ${enemy.block} Block</span>` : "",
    enemy.strength ? `<span class="status str">💪 +${enemy.strength} Str</span>` : "",
    enemy.drag ? `<span class="status drag">⚓ ${enemy.drag} Drag</span>` : "",
    enemy.brine ? `<span class="status brine">🧂 ${enemy.brine} Brine</span>` : "",
  ].join("");
  return `<div class="fighter enemy ${dead ? "dead" : ""} ${targeted ? "targeted" : ""}"
      style="right:${36 + index * 196}px" data-action="target" data-index="${index}" role="button"
      aria-label="${esc(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} HP">
    <div class="intent">${intents}</div>
    <div class="art">${enemyArt(enemy.art, enemy.hue)}</div>
    <div class="fname">${enemy.boss ? "👑 " : enemy.elite ? "★ " : ""}${esc(enemy.name)}</div>
    <div class="hpbar"><i style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></i>
      <span>${Math.max(0, enemy.hp)} / ${enemy.maxHp} HP</span></div>
    <div class="statusrow">${statuses}</div>
    <div class="targetring">▼ TARGET ▼</div>
  </div>`;
}

export function combatHTML(run) {
  const c = run.combat;
  const orbs = Array.from({ length: Math.max(3, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? "" : "spent"}"></span>`).join("");
  const hand = c.hand.map((card, i) => cardHTML(card, {
    index: i, key: i + 1, unaffordable: CARDS[card.id].cost > c.energy || CARDS[card.id].kind === "curse",
  })).join("");
  const tideBars = [0, 1, 2, 3].map((i) =>
    `<i class="${i <= c.tide ? "on" : ""}" style="height:${10 + i * 8}px"></i>`).join("");
  return `<div id="arena">
      <div class="sea"></div>
      <div id="banner">${esc(c.message)}</div>
      <div id="combo" class="${c.comboFlash ? "show" : ""}">⚡ CROSSCURRENT! +1 Energy · Draw 1 ⚡</div>
      <div class="fighter" style="left:36px">
        <div class="art">${heroArt()}</div>
        <div class="fname">You, the Cartographer</div>
        <div class="hpbar"><i style="width:${(run.hp / run.maxHp) * 100}%"></i>
          <span>${run.hp} / ${run.maxHp} HP</span></div>
        <div class="statusrow">
          ${c.block ? `<span class="status block">🛡 ${c.block} Block</span>` : ""}
          ${c.empower ? `<span class="status str">🗡 next attack +${c.empower}</span>` : ""}
          ${c.powers.length ? `<span class="status drag">🌕 Full Moon Chart</span>` : ""}
        </div>
      </div>
      <div id="tidebox">
        <div class="tlabel">🌊 THE TIDE</div>
        <div class="tstate">${tideLabel(c.tide)}</div>
        <div class="tidebars">${tideBars}</div>
        <div class="thint">Alternate ▲Flood / ▼Ebb once a turn:<br><b>CROSSCURRENT</b> +1⚡ draw 1</div>
      </div>
      ${c.enemies.map((e, i) => fighterHTML(run, e, i)).join("")}
    </div>
    <div id="handrow">
      <div id="energybox">
        <div class="elabel">⚡ ENERGY</div>
        <div class="orbs">${orbs}</div>
        <div class="enum">${c.energy} / 3</div>
      </div>
      <div id="hand">${hand || `<p style="font-size:19px;padding-bottom:60px">Hand empty — end your turn.</p>`}</div>
      <div id="pilebox">
        <span class="pile"><b>${c.drawPile.length}</b><span>DRAW PILE</span></span>
        <span class="pile"><b>${c.discard.length}</b><span>DISCARD</span></span>
        <button id="endturn" data-action="endturn">End Turn ⏎</button>
      </div>
    </div>`;
}

const NODE_X = (col) => 70 + col * 156;
const NODE_Y = (row, count) => count === 1 ? 154 : count === 2 ? 88 + row * 132 : 58 + row * 96;

export function mapHTML(run) {
  const here = mapNode(run, run.at);
  const reachable = new Set(here.next);
  let edges = "";
  for (const col of run.map) for (const n of col) for (const nextId of n.next) {
    const t = mapNode(run, nextId);
    const live = n.id === run.at;
    edges += `<path d="M ${NODE_X(n.col)} ${NODE_Y(n.row, run.map[n.col].length)}
      C ${NODE_X(n.col) + 70} ${NODE_Y(n.row, run.map[n.col].length)},
        ${NODE_X(t.col) - 70} ${NODE_Y(t.row, run.map[t.col].length)},
        ${NODE_X(t.col)} ${NODE_Y(t.row, run.map[t.col].length)}"
      fill="none" stroke="${live ? "#7dd3fc" : "rgba(243,233,210,.4)"}"
      stroke-width="${live ? 4 : 2.5}" stroke-dasharray="7 6"/>`;
  }
  const nodes = run.map.flat().map((n) => {
    const type = NODE_TYPES[n.type];
    const cls = ["node", n.type === "boss" ? "bossnode" : "",
      n.id === run.at ? "here" : run.visited.includes(n.id) ? "visited" : "",
      reachable.has(n.id) ? "reachable" : ""].join(" ");
    return `<button class="${cls}" style="left:${NODE_X(n.col)}px;top:${NODE_Y(n.row, run.map[n.col].length)}px"
        data-action="node" data-id="${n.id}" ${reachable.has(n.id) ? "" : "disabled"}
        aria-label="${type.label} room">
      ${glyph(type.icon, type.color, 6)}
      <span class="nlabel" style="color:${type.color}">${n.id === run.at ? "⚓ YOU · " : ""}${type.label}</span>
    </button>`;
  }).join("");
  const legend = ["fight", "elite", "rest", "shop", "event", "boss"].map((t) =>
    `<span>${glyph(NODE_TYPES[t].icon, NODE_TYPES[t].color, 7)} ${NODE_TYPES[t].label}</span>`).join("");
  return `<div class="screenpad">
    <h1 class="title">Chart the Drowned Archipelago
      <span class="sub">— every route ends at the Drowned Admiral. Choose a glowing room.</span></h1>
    <div id="mapwrap"><svg class="edges" viewBox="0 0 1228 308" preserveAspectRatio="none">${edges}</svg>${nodes}</div>
    <div class="legend">${legend}
      <span style="margin-left:auto">♥ ${run.hp}/${run.maxHp} · 🪙 ${run.gold} · 🂠 ${run.deck.length} cards · ★ ${run.relics.length} relics</span>
    </div>
  </div>`;
}

export function rewardHTML(run) {
  const r = run.reward;
  const cards = r.cards.map((card, i) => cardHTML(card, { action: "reward-card", index: i })).join("");
  const relic = r.relic ? ` · Elite relic: <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : "";
  return `<div class="screenpad center">
    <h1 class="title">⚔ Victory! Choose a card for your deck</h1>
    <p class="rewardline">Spoils: <b>+${r.gold} gold</b>${relic}</p>
    <div class="choices">${cards}</div>
    <p style="margin-top:16px"><button class="ghostbtn" data-action="reward-skip">Skip — a lean deck draws its best cards</button></p>
  </div>`;
}

export function shopHTML(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => cardHTML(item.card, {
    action: "shop-card", index: i, price: item.price, sold: item.sold,
    unaffordable: item.sold || run.gold < item.price,
  })).join("");
  const relicBtn = s.relic ? `<button class="bigbtn" data-action="shop-relic" ${s.relicSold || run.gold < s.relicPrice ? "disabled" : ""}>
      ${s.relicSold ? "Relic sold" : `★ ${esc(RELICS[s.relic].name)} — ${s.relicPrice} gold`}</button>
    <div style="font-size:14px;margin-top:4px">${esc(RELICS[s.relic].text)}</div>` : "";
  return `<div class="screenpad center">
    <h1 class="title">🪙 The Gull-Market <span class="sub">— you carry ${run.gold} gold</span></h1>
    <div class="choices">${cards}</div>
    <div style="display:flex;gap:16px;justify-content:center;align-items:flex-start;margin-top:16px">
      <span>${relicBtn}</span>
      <button class="ghostbtn" data-action="shop-remove" ${s.removed || run.gold < s.removePrice ? "disabled" : ""}>
        ✂ Remove a card — ${s.removePrice} gold</button>
      <button class="bigbtn" data-action="leave">Sail on →</button>
    </div>
  </div>`;
}

export function restHTML(run) {
  const heal = Math.round(run.maxHp * 0.3);
  return `<div class="screenpad"><div class="panel">
    <h2>🏕 A Quiet Cove</h2>
    <p>The tide laps at a sheltered beach. Rest and mend your charts,
       or spend the calm sharpening one card forever.</p>
    <div class="row">
      <button class="bigbtn" data-action="rest-heal">♥ Rest — heal ${heal} HP</button>
      <button class="bigbtn" data-action="rest-upgrade">⬆ Upgrade a card</button>
    </div>
  </div></div>`;
}

export function eventHTML(run) {
  const ev = run.event;
  const choices = ev.choices.map((ch, i) =>
    `<button class="bigbtn" data-action="event-choice" data-index="${i}">${esc(ch.label)}</button>`).join("");
  return `<div class="screenpad"><div class="panel">
    <h2>📜 ${esc(ev.title)}</h2><p>${esc(ev.body)}</p>
    <div class="row">${choices}</div>
  </div></div>`;
}

export function pickerHTML(run, mode) {
  const cards = run.deck.map((card, i) => cardHTML(card, { action: "pick-card", index: i })).join("");
  return `<div class="screenpad center">
    <h1 class="title">${mode === "remove" ? "✂ Remove which card from your deck?" : "⬆ Upgrade which card?"}</h1>
    <div class="deckgrid">${cards}</div>
    <p style="margin-top:10px"><button class="ghostbtn" data-action="picker-cancel">Cancel</button></p>
  </div>`;
}

export function endHTML(run) {
  const won = run.over === "victory";
  return `<div class="screenpad center">
    <h1 class="title" style="font-size:52px;margin-top:26px">${won ? "👑 THE ARCHIPELAGO IS CHARTED!" : "🌊 THE TIDE TAKES ANOTHER CARTOGRAPHER"}</h1>
    <p class="rewardline">${won
      ? "The Drowned Admiral sinks beneath his own charts. Your map is complete."
      : "Your charts drift away on the ebb. The archipelago keeps its secrets — this time."}</p>
    <div class="howto">
      <div><b>Run summary</b>Seed ${run.seed} · ${run.kills} enemies sunk · ${run.turns} turns<br>
        ♥ ${run.hp}/${run.maxHp} HP · 🪙 ${run.gold} gold</div>
      <div><b>Your deck</b>${run.deck.length} cards · ${run.deck.filter((c) => c.upgraded).length} upgraded<br>
        ★ ${run.relics.length} relics: ${run.relics.map((id) => esc(RELICS[id].name)).join(", ") || "none"}</div>
      <div><b>Sail again</b>Every seed draws a new archipelago.<br>Press Enter or click below.</div>
    </div>
    <p style="margin-top:24px"><button class="bigbtn" data-action="restart">⚓ New run (new seed)</button></p>
  </div>`;
}

export function titleHTML(run) {
  return `<div class="screenpad center">
    <h1 class="title" style="font-size:54px;margin-top:8px">⚓ TIDEBOUND <span style="color:#7dd3fc">CARTOGRAPHER</span></h1>
    <p class="rewardline">A roguelike deckbuilder: chart a drowned archipelago, ride the tide,
      and out-draw the Drowned Admiral.</p>
    <div class="howto">
      <div><b>🌊 Ride the tide</b>▲Flood cards strike at high tide, ▼Ebb cards bite at low.
        Alternate them for <b style="display:inline">CROSSCURRENT</b>: +1 Energy, draw 1.</div>
      <div><b>👁 Read their intents</b>Every enemy shows its next move — ⚔ damage, 🛡 block,
        💪 buff. Plan your hand of 5 around it.</div>
      <div><b>🗺 One run, one map</b>Fights, elites, shops, rests and events branch toward the boss.
        Build your deck as you sail; death ends the run.</div>
    </div>
    <p style="margin-top:22px"><button class="bigbtn" data-action="start">⚓ Set sail — seed ${run.seed}</button>
    <span style="margin-left:14px;font-size:15px">Mouse or keys 1–9 · E end turn · T switch target</span></p>
  </div>`;
}

export function screenHTML(run, pickerMode) {
  if (pickerMode) return pickerHTML(run, pickerMode);
  switch (run.screen) {
    case "title": return titleHTML(run);
    case "map": return mapHTML(run);
    case "combat": return combatHTML(run);
    case "reward": return rewardHTML(run);
    case "shop": return shopHTML(run);
    case "rest": return restHTML(run);
    case "event": return eventHTML(run);
    case "end": return endHTML(run);
    default: return mapHTML(run);
  }
}

export { livingEnemies };
