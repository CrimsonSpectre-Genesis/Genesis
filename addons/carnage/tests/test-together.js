// Genesis Beta + Ember + Carnage together, in the run order Genesis -> Ember -> Carnage (node test-together.js)
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "../../..");
const src = ["beta/library.js", "addons/ember/library.js", "addons/carnage/library.js"].map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n;\n");
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const ZW = "\u200B";
const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
x.log = m => x.logs.push(String(m));
x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
x.removeStoryCard = i => x.storyCards.splice(i, 1);
vm.createContext(x);
vm.runInContext(src + ";this.G={I:TrackerInput,C:TrackerContext,O:TrackerOutput};this.Em=Ember;this.Ca=Carnage;", x);
const card = t => x.storyCards.find(c => c.title === t);
x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Ren\nLocation: The Gate\nParty: Mara Vance" });
x.storyCards.push({ title: "Ren", type: "character", keys: "Ren", entry: "Ren, 28, a ranger.\n\n[Status]\nLocation: The Gate\nOutfit: leathers\nEquipment: a bow\nInjuries: none\nMood: tense\nRelationships: none" });
x.storyCards.push({ title: "Mara Vance", type: "character", keys: "Mara, Mara Vance", entry: "Mara Vance, 34, a sellsword.\n\n[Status]\nLocation: The Gate\nOutfit: mail\nEquipment: a sword\nInjuries: none\nMood: grim\nRelationships: Ren (ally)" });
function turn(typed, ai) {
  x.info.actionCount++;
  let t = typed || ZW;
  if (typed) for (const h of [x.G.I, x.Em.Input, x.Ca.Input]) { const r = h(t); t = r && r.text !== undefined ? r.text : t; }   // AI Dungeon skips Input on Continue
  let ctx = "Plot essentials...\n\nThe battle at the gate rages. Mara Vance cuts down a raider, blood on the snow." + (typed ? "\n" + typed : "");
  for (const h of [x.G.C, x.Em.Context, x.Ca.Context]) { const r = h(ctx); ctx = r && r.text !== undefined ? r.text : ctx; }
  const reply = ai(ctx);
  let o = reply;
  for (const h of [x.G.O, x.Em.Output, x.Ca.Output]) { const r = h(o); o = r && r.text !== undefined ? r.text : o; }
  x.history.push({ text: o, type: typed ? "do" : "continue" });
  return { ctx, out: o };
}
// first turns build the Genesis cards; then switch Carnage on
for (let i = 0; i < 3; i++) turn("> You loose an arrow.", () => "The raider falls.");
const sw = card("Carnage Engine");
ok(!!sw, "Carnage card made alongside Genesis");
sw.entry = sw.entry.replace("Carnage Engine: off", "Carnage Engine: on").replace("confirmed: no", "confirmed: yes");
let seen = { genesis: 0, carnage: 0, both: 0, notes: 0 };
for (let i = 0; i < 30; i++) {
  const typed = i % 3 === 0 ? "> You strike the raider with your knife." : null;
  const r = turn(typed, ctx => {
    const g = /\[TRACKER UPDATE/.test(ctx.slice(-4000)), c = /\[WOUND UPDATE/.test(ctx.slice(-4000));
    if (g) seen.genesis++; if (c) seen.carnage++; if (g && c) seen.both++;
    if (/\[Carnage:/.test(ctx)) seen.notes++;
    if (c) return "fine##\n##Mara Vance|wound+|gash across the thigh, serious##";
    if (g) return "The Gate@@\n@@Mara Vance|mood|fierce@@";
    return "Steel rings out as the raiders press the gate.";
  });
}
ok(seen.carnage >= 1, "Carnage ran its own hidden update (" + seen.carnage + ")");
ok(seen.genesis >= 1, "Genesis still ran its updates (" + seen.genesis + ")");
ok(seen.both === 0, "never both on the same turn");
ok(seen.notes >= 5, "Carnage notes on normal turns (" + seen.notes + ")");
ok(/Mara Vance\nWounds: gash across the thigh \(serious\)/.test(card("Carnage Wounds").entry), "wound recorded with all three running");
ok(!x.history.some(h => /##|@@|%%/.test(h.text)), "no tags leak into the story");
const hid = x.history.map(h => h.text === ZW || !/[^\s\u200B]/.test(h.text));
ok(!hid.some((v, i) => v && hid[i - 1] && x.history[i].type === "continue" && x.history[i - 1].type === "continue"), "no two hidden turns in a row");
console.log(fails ? fails + " FAILED" : "ALL PASS"); process.exit(fails ? 1 : 0);
