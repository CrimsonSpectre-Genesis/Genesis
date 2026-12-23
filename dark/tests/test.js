// Genesis Beta: Dark Edition tests (node dark/tests/test.js): the built script and its three hooks, run as AI Dungeon runs them.
const fs = require("fs"), vm = require("vm"), path = require("path");
const dir = path.join(__dirname, "..");
const lib = fs.readFileSync(path.join(dir, "library.js"), "utf8");
const hookSrc = h => fs.readFileSync(path.join(dir, h + ".js"), "utf8").replace(/modifier\(text\);\s*$/, "return modifier(text);");
const HOOK = { input: hookSrc("input"), context: hookSrc("context"), output: hookSrc("output") };
let fails = 0, n = 0;
const ok = (c, m) => { n++; console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const ZW = "\u200B";

function world(extraLib) {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console, Date };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(lib + "\n;" + (extraLib || ""), x);
  x.run = (h, text) => { x.text = text; const r = vm.runInContext("(function(){" + HOOK[h] + "})()", x); return r && typeof r.text === "string" ? r.text : text; };
  return x;
}
const card = (x, t) => x.storyCards.find(c => c.title === t);
const STORY = "Plot essentials...\n\nThe battle at the gate rages. Screams in the dark; Mara Vance cuts down a raider, blood on the snow, terror everywhere.";
function setup(x) {
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Ren\nLocation: The Gate\nParty: Mara Vance" });
  x.storyCards.push({ title: "Ren", type: "character", keys: "Ren", entry: "Ren, 28, a ranger.\n\n[Status]\nLocation: The Gate\nOutfit: leathers\nEquipment: a bow\nInjuries: none\nMood: tense\nRelationships: none" });
  x.storyCards.push({ title: "Mara Vance", type: "character", keys: "Mara, Mara Vance", entry: "Mara Vance, 34, a sellsword.\n\n[Status]\nLocation: The Gate\nOutfit: mail\nEquipment: a sword\nInjuries: none\nMood: grim\nRelationships: Ren (ally)" });
  x.storyCards.push({ title: "Pip Callan", type: "character", keys: "Pip, Pip Callan", entry: "Pip Callan, 21, a scout." });
}
function turn(x, typed, ai, story) {
  x.info.actionCount++;
  let t = typed || ZW;
  if (typed) t = x.run("input", t);
  const ctx = x.run("context", (story || STORY) + (typed ? "\n" + t : ""));
  const flag = !!(x.state.darkEdition && x.state.darkEdition.hiddenTurn);
  const o = x.run("output", ai(ctx));
  x.history.push({ text: o, type: typed ? "do" : "continue" });
  return { ctx, out: o, flag };
}
const S = x => card(x, "Dark Edition Settings").entry;
const confirm = x => { const c = card(x, "Dark Edition Settings"); c.entry = c.entry.replace("Mature rating confirmed: no", "Mature rating confirmed: yes"); };

// 1. one settings card, one commands card, nothing else
let x = world(); setup(x);
turn(x, "> You look around.", () => "The wind howls.");
ok(!!card(x, "Dark Edition Settings") && !!card(x, "Dark Edition Commands"), "the two Dark Edition cards are made");
ok(!card(x, "Genesis Engine") && !card(x, "Carnage Engine") && !card(x, "Nightmare Engine") && !card(x, "Genesis Commands"), "no separate Genesis, Carnage or Nightmare cards");
for (const s of ["Character Engine: on", "Mind Engine: on", "Mastery Engine: off", "Valor Engine: on", "Move suggestions: on", "NPC moves: on",
  "Mature rating confirmed: no", "Carnage Engine: on", "Carnage intensity: brutal", "Carnage style: cinematic", "Lasting wounds: on", "Aftermath: on",
  "Named deaths: story decides", "Nightmare Engine: on", "Nightmare intensity: disturbing", "Nightmare focus: both", "Dread meter: on", "Dreams: on"])
  ok(S(x).includes(s), "settings card has \"" + s + "\"");
ok(!/Ember/i.test(S(x) + card(x, "Dark Edition Commands").entry), "Ember is never mentioned");
ok(/Carnage status: Asleep: confirm the Mature rating first/.test(S(x)) && /Nightmare status: Asleep: confirm the Mature rating first/.test(S(x)), "Carnage and Nightmare wait for the Mature confirmation");
const cmds = card(x, "Dark Edition Commands").entry;
ok(/^Dark Edition Commands/.test(cmds) && /Valor Engine\n\/move/.test(cmds) && /\/carnage intensity/.test(cmds) && /\/nightmare focus/.test(cmds) && /Dark Edition Settings/.test(cmds), "commands card lists Genesis, Valor, Carnage and Nightmare commands");

// 2. settings: edits and commands stick through Genesis rewriting the card
confirm(x);
const c0 = card(x, "Dark Edition Settings");
c0.entry = c0.entry.replace("Carnage style: cinematic", "Carnage style: realistic").replace("Nightmare focus: both", "Nightmare focus: psychological").replace("Character Engine: on", "Character Engine: off");
turn(x, "> You draw your bow.", () => "Steel rings out.");
ok(S(x).includes("Carnage style: realistic") && S(x).includes("Nightmare focus: psychological") && S(x).includes("Character Engine: off"), "the player's edits on the card are kept");
ok(/Carnage status: Awake/.test(S(x)) && /Nightmare status: Awake/.test(S(x)), "both wake once the Mature rating is confirmed");
turn(x, "/carnage intensity | gritty /nightmare intensity | unsettling", () => "x");
turn(x, "> You wait.", () => "The night is quiet.");
turn(x, "> You wait.", () => "The night is quiet.");
ok(S(x).includes("Carnage intensity: gritty") && S(x).includes("Nightmare intensity: unsettling"), "commands change the card, and the change lasts");
const cc = card(x, "Dark Edition Settings"); cc.entry = cc.entry.replace("Character Engine: off", "Character Engine: on");

// 3. a long fight: merged updates, no clashes, no leaks, the flag
x = world(); setup(x);
turn(x, "> You look around.", () => "The wind howls.");
confirm(x);
const seen = { genesis: 0, carnage: 0, nightmare: 0, merged: 0, clash: 0, flagged: 0, hidden: 0, nNotes: 0, cNotes: 0 };
for (let i = 0; i < 60; i++) {
  const typed = i % 3 === 0 ? "> You strike the raider with your knife." : null;
  const r = turn(x, typed, ctx => {
    const tail = ctx.slice(-4000);
    const g = /\[TRACKER UPDATE/.test(tail), c = /\[WOUND UPDATE/.test(tail), m = /\[MIND UPDATE/.test(tail);
    if (g) seen.genesis++; if (c) seen.carnage++; if (m) seen.nightmare++; if (c && m) seen.merged++;
    if ((g && c) || (g && m)) seen.clash++;
    if (/\[Carnage:/.test(ctx)) seen.cNotes++; if (/\[Nightmare:/.test(ctx)) seen.nNotes++;
    if (c && m) return "limping##\n##Mara Vance|wound+|gash across the thigh, serious##\n~~Mara Vance|state|fraying~~\n~~Mara Vance|fear+|the gate falling~~";
    if (c) return "Mara Vance|wound+|gash across the thigh, serious##";
    if (m) return "fraying~~\n~~Mara Vance|fear+|the gate falling~~";
    if (g) return "The Gate@@\n@@Mara Vance|mood|fierce@@";
    return "Steel rings out as the raiders press the gate.";
  });
  if (r.out === ZW || !/[^\s\u200B]/.test(r.out)) { seen.hidden++; if (r.flag) seen.flagged++; }
  if (x.state.darkEdition && x.state.darkEdition.hiddenTurn) seen.clash += 100;   // the flag must be cleared after output
}
ok(seen.merged >= 1, "Nightmare's mind update rides in Carnage's wound update (" + seen.merged + " merged, " + seen.carnage + " wound updates)");
ok(seen.nightmare === seen.merged, "no separate Nightmare hidden turns while Carnage is awake");
ok(seen.genesis >= 1, "Genesis still ran its updates (" + seen.genesis + ")");
ok(seen.clash === 0, "never two scripts' updates on one turn, and the hidden-turn flag is cleared after each output");
ok(seen.hidden >= 2 && seen.flagged === seen.hidden, "the hidden-turn flag is set on every hidden turn (" + seen.flagged + "/" + seen.hidden + ")");
ok(seen.cNotes >= 10 && seen.nNotes >= 10, "both add notes on story turns (" + seen.cNotes + ", " + seen.nNotes + ")");
ok(/Mara Vance\nState: fraying\nFears: the gate falling/.test(card(x, "Nightmare Minds").entry), "minds recorded");
ok(/Mara Vance\nWounds: gash across the thigh \(serious\)/.test(card(x, "Carnage Wounds").entry), "wounds recorded");
ok(!x.history.some(h => /##|@@|%%|~~/.test(h.text)), "no tags leak into the story");
const hid = x.history.map(h => h.text === ZW || !/[^\s\u200B]/.test(h.text));
ok(!hid.some((v, i) => v && hid[i - 1] && x.history[i].type === "continue" && x.history[i - 1].type === "continue"), "no two hidden turns in a row");

// 4. who may die now: a scenario's own script names them
x = world(); setup(x);
turn(x, "> You look around.", () => "The wind howls.");
confirm(x);
const c4 = card(x, "Dark Edition Settings"); c4.entry = c4.entry.replace("Named deaths: story decides", "Named deaths: protected");
let r = turn(x, "> You fight beside Pip.", () => "x", STORY + " Pip Callan fights at your side.");
ok(/never killed unless the player clearly chooses it/.test(r.ctx) && !/except Pip/.test(r.ctx), "protected: no one may die");
r = turn(x, "> You fight beside Pip.", () => "x", "\u2063de:maydie=Pip Callan\u2063\n" + STORY + " Pip Callan fights at your side.");
ok(/never killed, except Pip Callan: this one may die here, when the moment comes/.test(r.ctx), "the scenario's mayDie list opens one exception");

// 5. Valor works inside the Dark Edition
x = world(); setup(x);
turn(x, "> You look around.", () => "The wind howls.");
turn(x, "/move You | signature | Shadow Slip | you sink into one shadow and step out of another", () => "x");
const mv = card(x, "Shadow Slip");
ok(mv && mv.type === "move" && /Owner: Ren|Owner: You/.test(mv.entry), "/move makes a Valor move card");
r = turn(x, "> You use Shadow Slip.", () => "You sink into the dark.");
ok(/Shadow Slip/.test(r.ctx) && /sink into one shadow/.test(r.ctx), "a named move reminds the AI how it looks");

// 6. Ember added below still finds Genesis (it is never bundled or advertised)
const ember = fs.readFileSync(path.join(dir, "../addons/ember/library.js"), "utf8");
x = world(ember); setup(x);
x.run("context", STORY); x.Ember = vm.runInContext("Ember", x);
x.Ember.Context(STORY);
ok(card(x, "Ember Engine") && !/needs a Genesis script/i.test((card(x, "Ember Engine").entry.match(/Status:.*/) || [""])[0]), "Ember below Dark Edition sees a Genesis script");

// 7. speed: 1,000 cards
x = world(); setup(x);
for (let i = 0; i < 1000; i++) x.storyCards.push({ title: "Soldier " + i, type: "character", keys: "Soldier " + i, entry: "Soldier " + i + ", 30." });
turn(x, "> You look around.", () => "The wind howls."); confirm(x);
let t0 = Date.now();
for (let i = 0; i < 10; i++) turn(x, i % 2 ? null : "> You fight.", () => "Soldier 4 dies. The battle goes on.");
const ms = (Date.now() - t0) / 10;
ok(ms < 400, "speed with 1,000 cards: " + ms.toFixed(0) + " ms a turn (AI Dungeon allows 2,000 ms per hook)");

// a scenario's markers (AI Dungeon gives every script its own state, so the scenario says it in the text)
{
  const x = world(); setup(x); turn(x, "> You look around.", () => "The gate is quiet."); confirm(x);
  let hidden = 0;
  for (let i = 0; i < 30; i++) { const r = turn(x, i % 3 === 0 ? "> You strike the raider with your knife." : null, ctx => "Steel rings out as the raiders press the gate."); if (r.flag) hidden++; }
  ok(hidden > 0, "hidden turns happen normally (" + hidden + ")");
  const P = "\u2063de:pause\u2063\n";
  let paused = 0, changed = 0, leaked = 0;
  for (let i = 0; i < 30; i++) {
    x.info.actionCount++;
    const ctx = x.run("context", P + STORY);
    if (x.state.darkEdition.hiddenTurn || /\[(WOUND|MIND|TRACKER) UPDATE/.test(ctx)) paused++;
    if (/\u2063/.test(ctx)) leaked++;
    const o = x.run("output", P + "THE END");
    if (o !== "THE END") changed++;
    x.history.push({ text: o, type: "continue" });
  }
  ok(paused === 0 && changed === 0 && leaked === 0, "the pause marker: no hidden turns, text untouched, marker stripped (" + paused + "/" + changed + "/" + leaked + ")");
  x.info.actionCount++;
  const ctx = x.run("context", "\u2063de:maydie=Pip Callan|Mara Vance\u2063\n" + STORY);
  ok(JSON.stringify(x.state.darkEdition.mayDie) === JSON.stringify(["Pip Callan", "Mara Vance"]) && !/\u2063/.test(ctx), "the maydie marker sets Dark Edition's own list and is stripped");
  x.info.actionCount++; x.run("context", STORY);
  ok(x.state.darkEdition.mayDie.length === 0 && !x.state.darkEdition.pause, "no marker: no pause, no one may die");
}
console.log(fails ? fails + " FAILED" : "all " + n + " passed");
process.exit(fails ? 1 : 0);
