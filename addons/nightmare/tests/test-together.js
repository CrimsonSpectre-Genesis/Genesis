// Genesis Beta + Carnage + Nightmare together, in the run order Genesis -> Carnage -> Nightmare (node test-together.js)
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "../../..");
const src = ["beta/library.js", "addons/carnage/library.js", "addons/nightmare/library.js"].map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n;\n");
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const ZW = "\u200B";
const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
x.log = m => x.logs.push(String(m));
x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
x.removeStoryCard = i => x.storyCards.splice(i, 1);
vm.createContext(x);
vm.runInContext(src + ";this.G={I:TrackerInput,C:TrackerContext,O:TrackerOutput};this.Ca=Carnage;this.Ni=Nightmare;", x);
const card = t => x.storyCards.find(c => c.title === t);
x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Ren\nLocation: The Gate\nParty: Mara Vance" });
x.storyCards.push({ title: "Ren", type: "character", keys: "Ren", entry: "Ren, 28, a ranger.\n\n[Status]\nLocation: The Gate\nOutfit: leathers\nEquipment: a bow\nInjuries: none\nMood: tense\nRelationships: none" });
x.storyCards.push({ title: "Mara Vance", type: "character", keys: "Mara, Mara Vance", entry: "Mara Vance, 34, a sellsword.\n\n[Status]\nLocation: The Gate\nOutfit: mail\nEquipment: a sword\nInjuries: none\nMood: grim\nRelationships: Ren (ally)" });
const H = [[x.G.I, x.Ca.Input, x.Ni.Input], [x.G.C, x.Ca.Context, x.Ni.Context], [x.G.O, x.Ca.Output, x.Ni.Output]];
function turn(typed, ai) {
  x.info.actionCount++;
  let t = typed || ZW;
  if (typed) for (const h of H[0]) { const r = h(t); t = r && r.text !== undefined ? r.text : t; }
  let ctx = "Plot essentials...\n\nThe battle at the gate rages. Screams in the dark; Mara Vance cuts down a raider, blood on the snow, terror everywhere." + (typed ? "\n" + typed : "");
  for (const h of H[1]) { const r = h(ctx); ctx = r && r.text !== undefined ? r.text : ctx; }
  let o = ai(ctx);
  for (const h of H[2]) { const r = h(o); o = r && r.text !== undefined ? r.text : o; }
  x.history.push({ text: o, type: typed ? "do" : "continue" });
  return { ctx, out: o };
}
for (let i = 0; i < 3; i++) turn("> You loose an arrow.", () => "The raider falls.");
for (const t of ["Carnage Engine", "Nightmare Engine"]) { const c = card(t); ok(!!c, t + " card made alongside Genesis"); c.entry = c.entry.replace(t + ": off", t + ": on").replace("confirmed: no", "confirmed: yes"); }
const seen = { genesis: 0, carnage: 0, nightmare: 0, clash: 0, cNotes: 0, nNotes: 0 };
for (let i = 0; i < 45; i++) {
  const typed = i % 3 === 0 ? "> You strike the raider with your knife." : null;
  turn(typed, ctx => {
    const tail = ctx.slice(-4000);
    const g = /\[TRACKER UPDATE/.test(tail), c = /\[WOUND UPDATE/.test(tail), n = /\[MIND UPDATE/.test(tail);
    if (g) seen.genesis++; if (c) seen.carnage++; if (n) seen.nightmare++; if (g + c + n > 1) seen.clash++;
    if (/\[Carnage:/.test(ctx)) seen.cNotes++; if (/\[Nightmare:/.test(ctx)) seen.nNotes++;
    if (n) return "fraying~~\n~~Mara Vance|fear+|the gate falling~~";
    if (c) return "Mara Vance|wound+|gash across the thigh, serious##";
    if (g) return "The Gate@@\n@@Mara Vance|mood|fierce@@";
    return "Steel rings out as the raiders press the gate.";
  });
}
ok(seen.nightmare >= 1, "Nightmare ran its own hidden update (" + seen.nightmare + ")");
ok(seen.carnage >= 1, "Carnage still ran its updates (" + seen.carnage + ")");
ok(seen.genesis >= 1, "Genesis still ran its updates (" + seen.genesis + ")");
ok(seen.clash === 0, "never two scripts' updates on the same turn");
ok(seen.nNotes >= 5 && seen.cNotes >= 5, "both add notes on normal turns (" + seen.cNotes + ", " + seen.nNotes + ")");
ok(/Mara Vance\nState: fraying\nFears: the gate falling/.test(card("Nightmare Minds").entry), "minds recorded with all three running");
ok(/Mara Vance\nWounds: gash across the thigh \(serious\)/.test(card("Carnage Wounds").entry), "wounds recorded with all three running");
ok(!x.history.some(h => /##|@@|%%|~~/.test(h.text)), "no tags leak into the story");
const hid = x.history.map(h => h.text === ZW || !/[^\s\u200B]/.test(h.text));
ok(!hid.some((v, i) => v && hid[i - 1] && x.history[i].type === "continue" && x.history[i - 1].type === "continue"), "no two hidden turns in a row");
console.log(fails ? fails + " FAILED" : "ALL PASS"); process.exit(fails ? 1 : 0);
