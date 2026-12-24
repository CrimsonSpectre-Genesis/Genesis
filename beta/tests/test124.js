// Genesis Beta 1.2.4: a Guide never comes back blank (node test124.js [library.js])
// AI Dungeon's Guide runs no Input hook and looks like a Continue to scripts; the guide is added
// after the scripts, so on an update turn the AI may write story instead of tags.
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const ZW = "\u200B";
function world() {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(lib, x);
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Izzy\nLocation: The Harbour\nParty: Kai" });
  x.storyCards.push({ title: "Izzy", type: "character", keys: "Izzy", entry: "Izzy.\n\n[Status]\nLocation: The Harbour\nOutfit: coat\nEquipment: none\nInjuries: none\nMood: calm\nRelationships: none" });
  x.storyCards.push({ title: "Kai", type: "character", keys: "Kai", entry: "Kai, a smuggler.\n\n[Status]\nLocation: The Harbour\nOutfit: coat\nEquipment: none\nInjuries: none\nMood: tense\nRelationships: none" });
  return x;
}
const STORY = "Plot...\n\nThe guard blocks the way to the Grey Gull. Kai smiles too widely.";
// kind: do | continue | guide | retry. ai(ctx, kind) gives the AI's reply.
function step(x, kind, ai) {
  // AI Dungeon's history: a typed action is its own entry, then the AI's reply ("continue")
  if (kind === "retry") x.history.pop(); else x.info.actionCount++;
  let ctx;
  x.input = kind === "do" ? "> You wait." : "";
  if (kind === "do") { vm.runInContext("TrackerInput(input)", x); x.history.push({ text: "\n> You wait.", type: "do" }); }
  x.ctxIn = STORY + (kind === "do" ? "\n> You wait." : "");
  ctx = vm.runInContext("TrackerContext(ctxIn).text", x);
  x.reply = ai(ctx, kind);
  const out = vm.runInContext("TrackerOutput(reply).text", x);
  x.history.push({ text: out, type: "continue" });
  return { ctx, out, update: /\[TRACKER UPDATE/.test(ctx.slice(-4000)) };
}
const GUIDED = "Kai knocks a crate of eels into the water, and while the guard shouts, you slip past him toward the boat.";
const guideAi = (ctx, kind) => (kind === "guide" ? GUIDED : /\[TRACKER UPDATE/.test(ctx.slice(-4000)) ? "The Harbour Steps@@" : "The tide turns.");

// 1) a Guide on an update turn that the AI answers with story: the story is shown
let x = world(), r, seen = 0, shown = 0, blank = 0;
for (let i = 0; i < 40; i++) {
  r = step(x, i % 3 === 2 ? "guide" : "do", guideAi);
  if (i % 3 === 2 && r.update) { seen++; if (r.out.includes("crate of eels")) shown++; if (!/[^\s\u200B]/.test(r.out)) blank++; }
}
ok(seen >= 2, "Guides landed on update turns (" + seen + ")");
ok(shown === seen && blank === 0, "every one of them showed the guided story, none blank");
ok(x.logs.some(l => /came back as story/.test(l)), "the log says the update turn came back as story");
// 2) the update is not lost: it runs on the next plain Continue
x = world();
for (let i = 0; i < 4; i++) step(x, "do", guideAi);
let g = null;
for (let i = 0; i < 12 && !g; i++) { r = step(x, "guide", guideAi); if (r.update) g = r; else step(x, "do", guideAi); }
ok(!!g && g.out.includes("crate of eels"), "a Guide on an update turn shows its story");
step(x, "do", guideAi);
r = step(x, "continue", guideAi);
ok(r.update && r.out === ZW, "the waiting update runs on the next Continue");
ok(x.logs.some(l => /tag\(s\).*Scene\|loc\|The Harbour Steps@@/.test(l)), "and its tags are read");
// 3) a story reply is never mistaken for tags, and a normal update still hides
x = world();
for (let i = 0; i < 4; i++) step(x, "do", guideAi);
let u = null;
for (let i = 0; i < 12 && !u; i++) { r = step(x, "continue", guideAi); if (r.update) u = r; }
ok(!!u && u.out === ZW, "a normal update turn with tags still shows nothing");
// 4) a Guide on an update turn that the AI answers with tags: blank once, Retry gives a story
x = world();
for (let i = 0; i < 4; i++) step(x, "do", guideAi);
const tagAi = (ctx, kind) => (/\[TRACKER UPDATE/.test(ctx.slice(-4000)) ? "The Harbour Steps@@" : GUIDED);
let h = null;
for (let i = 0; i < 12 && !h; i++) { r = step(x, "guide", tagAi); if (r.update) h = r; else step(x, "do", tagAi); }
ok(!!h && h.out === ZW, "a Guide answered with tags is a hidden update");
r = step(x, "retry", tagAi);
ok(!r.update && r.out.includes("crate of eels"), "Retry gives the guided story");
// 5) half-written tags with story are not shown as story
ok(!vm.runInContext("looksLikeStory('Scene|loc|The Harbour and some more words here to make it long enough to count')", x), "a tag piece is never shown");
ok(vm.runInContext("storyPart('@@Kai|mood|wary@@ ' + " + JSON.stringify(GUIDED) + ")", x) === GUIDED, "storyPart drops tags");
console.log(fails ? fails + " FAILED" : "ALL PASS");
process.exit(fails ? 1 : 0);
