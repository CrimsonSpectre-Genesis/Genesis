// Genesis Alpha: how much each engine costs per turn, against a long story (node alpha/tests/bench.js [cards])
// For each engine alone (all others off) and for the default mix, it times the slowest hook on story
// turns and update turns, and measures how many characters the engine adds to the AI's context on a story turn.
const fs = require("fs"), vm = require("vm"), path = require("path");
const lib = fs.readFileSync(path.join(__dirname, "../library.js"), "utf8");
const N = parseInt(process.argv[2] || "1000", 10);
const ENGINES = ["Character", "World", "Mind", "Codex", "Forge", "Mastery", "Valor", "Soul", "Chronicle", "Chrono", "Gold", "Saga"];
const names = ["Aria", "Kai", "Mara", "Rhea", "Jon", "Tess", "Bram", "Ilse", "Odo", "Pell", "Quin", "Rook"];
const STORY = "Aria and Kai walk through the market of Saltmere. That evening, Kai pays 5 gold for bread and they eat by the fire. " +
  "Mara thinks about the Iron Guild. Kai unleashes Dragon's Wrath on a bandit and is wounded. Rhea asks you to find the Moonblade. ";

function makeWorld(on, parts) {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console, JSON };
  x.log = () => {};
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(lib, x);
  x.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "\u2699script-switches\u2699",
    entry: ENGINES.map(e => e + " Engine: " + (on.includes(e) ? "on" : "off")).join("\n") + "\n" + ["Bond", "Voice", "Vigor", "Weather", "Seasons", "Aging"].map(p => p + ": " + ((parts || []).includes(p) ? "on" : "off")).join("\n") });
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Aria\nLocation: Saltmere\nParty: Kai, Mara" });
  const chars = Math.round(N * 2 / 3), places = N - chars - 40;
  for (let i = 0; i < chars; i++) {
    const n = i < names.length ? names[i] : names[i % names.length] + " " + "Ab" + i;
    x.storyCards.push({ title: n, type: "character", keys: n, entry: n + ", a traveller of the coast.\nPersonality: steady, wry\n\n[Status]\nLocation: Place " + (i % 50) +
      "\nOutfit: coat\nEquipment: dagger, rope\nInjuries: none\nMood: calm\nRelationships: Aria (knows her), Kai (wary)\n\n[Mind]\nGoal: get home\nThoughts: the road is long\nMemories: the storm" });
  }
  for (let i = 0; i < places; i++) x.storyCards.push({ title: "Place " + i, type: "location", keys: "Place " + i, entry: "A coastal place.\n\n[World]\nCondition: fine\nControl: the town\nRecent known events: none\nRumors: none" });
  for (let i = 0; i < 20; i++) x.storyCards.push({ title: "Guild " + i, type: "faction", keys: "Guild " + i, entry: "A guild.\n\n[Codex]\nKnown: they trade" });
  for (let i = 0; i < 20; i++) x.storyCards.push({ title: "Blade " + i, type: "equipment", keys: "Blade " + i, entry: "A blade.\n\n[Forge]\nOwner: Kai\nType: weapon\nCondition: worn\nWhere: none\nAbilities: none\nHistory: none" });
  return x;
}
const ms = f => { const t = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - t) / 1e6; };
function measure(on, parts) {
  const x = makeWorld(on, parts);
  const run = c => vm.runInContext(c, x);
  let storyMax = 0, updMax = 0, ctxAdd = 0, storyTurns = 0;
  for (let t = 1; t <= 24; t++) {
    x.info.actionCount = t;
    const upd = t % 8 === 0;
    if (upd) run("T().forceCheck = true");
    const action = upd ? "" : "> You walk on.";
    let tIn = ms(() => run("TrackerInput(" + JSON.stringify(action) + ")"));
    if (action) x.history.push({ text: action, type: "do" });
    const base = "Plot.\n\n" + STORY + "\n" + action;
    let out;
    const tCtx = ms(() => { out = run("TrackerContext(" + JSON.stringify(base) + ")").text; });
    const hidden = run("!!T().trackerTurn");
    const reply = hidden ? "Saltmere@@\n@@Kai|mood|tired@@\n@@Kai|hp-|10@@\n@@Find the Moonblade|quest|find it (from Rhea)@@\n@@Scene|time|evening@@\n@@Chronicle|chapter|Aria and Kai reached Saltmere and took Rhea's quest.@@" : STORY;
    const tOut = ms(() => run("TrackerOutput(" + JSON.stringify(reply) + ")"));
    x.history.push({ text: hidden ? "\u200B" : reply, type: "continue" });
    if (t <= 2) continue;                                       // warm-up
    const worst = Math.max(tIn, tCtx, tOut);
    if (hidden) updMax = Math.max(updMax, worst);
    else { storyMax = Math.max(storyMax, worst); ctxAdd += out.length - base.length; storyTurns++; }
  }
  return { storyMax, updMax, ctx: Math.round(ctxAdd / Math.max(1, storyTurns)) };
}
const fmt = r => "story " + r.storyMax.toFixed(0).padStart(5) + " ms   update " + r.updMax.toFixed(0).padStart(5) + " ms   context +" + String(r.ctx).padStart(4) + " chars";
// each setup is run 5 times; the middle result is kept (less noise)
function steady(on, parts) {
  const rs = [];
  for (let i = 0; i < 5; i++) rs.push(measure(on, parts));
  const mid = k => rs.map(r => r[k]).sort((a, b) => a - b)[2];
  return { storyMax: mid("storyMax"), updMax: mid("updMax"), ctx: mid("ctx") };
}
console.log("Cards: about " + N);
if (process.env.QUICK) { const P = ["Bond", "Voice", "Vigor", "Weather", "Seasons", "Aging"]; console.log("Everything on".padEnd(34) + fmt(steady(ENGINES, P))); console.log("Beta engines only".padEnd(34) + fmt(steady(["Character", "World", "Mind", "Codex", "Forge"]))); process.exit(0); }
const PARTS = ["Bond", "Voice", "Vigor", "Weather", "Seasons", "Aging"];
const all = steady(ENGINES, PARTS);
console.log("Everything on".padEnd(34) + fmt(all));
const out = [];
for (const e of ENGINES) {
  const r = steady(ENGINES.filter(x => x !== e), PARTS);
  const d = { story: all.storyMax - r.storyMax, upd: all.updMax - r.updMax, ctx: all.ctx - r.ctx };
  out.push([e, d]);
  console.log(("without " + e).padEnd(34) + fmt(r) + "   -> " + e + " costs " + d.story.toFixed(0) + " ms story, " + d.upd.toFixed(0) + " ms update, " + d.ctx + " chars");
}
for (const p of PARTS) {
  const r = steady(ENGINES, PARTS.filter(x => x !== p).concat([]));
  // a part missing from the card falls back to its default, so write it off explicitly
  out.push([p, { story: all.storyMax - r.storyMax, upd: all.updMax - r.updMax, ctx: all.ctx - r.ctx }]);
}
const def = ["Character", "World", "Mind", "Codex", "Forge", "Valor", "Chronicle", "Chrono", "Gold", "Saga"];
console.log("Default mix".padEnd(34) + fmt(steady(def)));
console.log("Beta engines only".padEnd(34) + fmt(steady(["Character", "World", "Mind", "Codex", "Forge"])));
console.log("JSON:" + JSON.stringify(out.map(([e, d]) => [e, Math.round(d.story), Math.round(d.upd), d.ctx])));
