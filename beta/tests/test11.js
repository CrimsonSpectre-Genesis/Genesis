// Genesis Beta 1.1 tests (run: node test11.js path/to/library.js)
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname,"../library.js"), "utf8");
function world() {
  const ctx = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  ctx.log = m => ctx.logs.push(String(m));
  ctx.addStoryCard = (k, e, t) => { ctx.storyCards.push({ keys: k, entry: e, type: t, title: k }); return ctx.storyCards.length; };
  ctx.removeStoryCard = i => ctx.storyCards.splice(i, 1);
  vm.createContext(ctx);
  vm.runInContext(lib + ";this.I=TrackerInput;this.C=TrackerContext;this.O=TrackerOutput;this.T=T;", ctx);
  return ctx;
}
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const card = (x, t) => x.storyCards.find(c => c.title === t);
let turnText = "You walk into the Old Mill with Mara and Kai. ";
function turn(x, input, aiReply) {
  x.info.actionCount++;
  if (input !== null) x.I(input);
  const ctxText = x.C("Plot essentials...\n" + turnText + "\n> " + (input || "")).text;
  x.history.push({ text: input || "" });
  const out = x.O(aiReply === undefined ? "Mara laughs." : aiReply).text;
  return { ctxText, out };
}

// ---- 1. a new adventure ----
const x = world();
x.storyCards.push({ title: "Mara", type: "character", keys: "Mara", entry: "Mara, a ranger in her thirties.\n\n[Status]\nLocation: Old Mill\nOutfit: green cloak\nEquipment: none\nInjuries: none\nMood: wary\nRelationships: none" });
x.storyCards.push({ title: "Kai", type: "character", keys: "Kai", entry: "Kai, a young thief." });
x.storyCards.push({ title: "Moonblade", type: "equipment", keys: "Moonblade", entry: "A silver dagger.\n\n[Forge]\nOwner: Mara\nType: weapon\nCondition: fine\nWhere: none\nAbilities: none\nHistory: none" });
turn(x, "> You look around.");
const sw = card(x, "Genesis Engine"), cmd = card(x, "Genesis Commands");
ok(sw && /Mastery Engine: off/.test(sw.entry) && /\nSkills: on\nMagic: on\nPowers: on\nAbilities: on/.test(sw.entry), "switch card: Mastery off, 4 part switches");
ok(cmd && cmd.keys === "⚙genesis-commands⚙" && cmd.type === "settings", "commands card made, non-triggering keys");
ok(cmd && /Mastery Engine \(off\)/.test(cmd.entry) && /Character Engine\n/.test(cmd.entry), "commands grouped, off engine marked");
const kai = card(x, "Kai").entry;
ok(/Outfit: not yet known/.test(kai) && /Injuries: none/.test(kai) && !/Outfit: none/.test(kai), "blank fields pending, injuries none");
ok(/Equipment: none/.test(card(x, "Mara").entry), "creator's 'none' kept on purpose");
ok((x.T().keepNone || {}).mara && x.T().keepNone.mara.includes("gear"), "keepNone recorded for Mara gear");

// ---- 2. update asks for blanks ----
let r = turn(x, "/update", "");
// the /update turn: check happens this turn
ok(/These cards still have blanks/.test(r.ctxText) && /Kai \(loc, outfit, gear\+, mood, rel/.test(r.ctxText), "update asks for Kai's blanks: " + (r.ctxText.match(/Kai \([^)]*\)/) || [""])[0]);
ok(!/Mara \([^)]*gear/.test(r.ctxText), "Mara's gear (none on purpose) not asked");
ok(/only include the player once they have actually met/.test(r.ctxText), "rel prompt: player only after meeting");
// AI answers
r = turn(x, null, "Old Mill@@\n@@Kai|outfit|patched leather jerkin@@\n@@Kai|gear+|lockpicks, knife@@\n@@Kai|mood|restless@@\n@@Kai|rel|Mara: owes her a favour@@\n@@Mara|rel|Kai: watches him closely@@");
const k2 = card(x, "Kai").entry;
ok(/Outfit: patched leather jerkin/.test(k2) && /Relationships: Mara \(owes her a favour\)/.test(k2) && /Equipment: lockpicks, knife/.test(k2), "Kai filled in");

// ---- 3. typed none ----
turn(x, "/track Kai | gear | none");
ok(/Equipment: none/.test(card(x, "Kai").entry) && x.T().keepNone.kai.includes("gear"), "typed none sets it on purpose");

// ---- 4. mastery off ignores tags ----
turn(x, "/track Kai | skill+ | lockpicking (novice)");
ok(!/\[Mastery\]/.test(card(x, "Kai").entry), "Mastery off: no section");

// ---- 5. mastery on ----
sw.entry = sw.entry.replace("Mastery Engine: off", "Mastery Engine: on").replace("Magic: on", "Magic: off");
turn(x, "/track Kai | skill+ | lockpicking (novice)");
turn(x, "/track Kai | skill+ | lockpicking (master) /track Kai | skill+ | climbing");
turn(x, "/track Kai | ability+ | perfect memory /track Moonblade | ability+ | glows near the dead");
turn(x, "/track Kai | magic+ | fire magic");
let k3 = card(x, "Kai").entry;
console.log(k3);
ok(/Skills: lockpicking \(master\); climbing/.test(k3), "level replaces, list grows");
ok(/Abilities: perfect memory/.test(k3) && /glows near the dead/.test(card(x, "Moonblade").entry), "ability: person->Mastery, item->Forge");
ok(!/Magic:/.test(k3), "Magic part off: no line, no entry");
turn(x, "/track Kai | skill- | climbing");
ok(/Skills: lockpicking \(master\)\n/.test(card(x, "Kai").entry), "skill- removes");
ok(/Mastery Engine\n/.test(card(x, "Genesis Commands").entry), "commands card: Mastery no longer (off)");
ok(/\nMagic: off/.test(sw.entry), "sub-switch kept off");

// ---- 6. commands card remade, add-on section ----
x.storyCards.splice(x.storyCards.indexOf(card(x, "Genesis Commands")), 1);
x.state.genesisCommands = { ember: { title: "Ember Engine", on: false, lines: ["/ember - romance update now"] } };
turn(x, "> You wait.");
ok(card(x, "Genesis Commands") && /Ember Engine \(off\)\n\/ember/.test(card(x, "Genesis Commands").entry), "commands card remade with Ember section");
ok(x.storyCards.filter(c => c.title === "Genesis Commands").length === 1, "only one commands card");

// ---- 7. mastery prompt ----
turnText = "Kai trained hard and learned a new skill; he practiced the lesson his master taught. ";
r = turn(x, "/update", "");
ok((/mastery \(skills and gifts/.test(r.ctxText) || /blanks/.test(r.ctxText)) && /NAME\|skill\+\|SKILL \(LEVEL\)/.test(r.ctxText) && !/NAME\|magic\+/.test(r.ctxText), "mastery group in update prompt (magic off)");
ok(/mastery is not written down yet[^\n]*Mara/.test(r.ctxText), "asks starting mastery for Mara");
turn(x, null, "Old Mill@@\n@@Mara|skill+|tracking (master)@@\n@@You|skill+|haggling (skilled)@@");
ok(/Skills: tracking \(master\)/.test(card(x, "Mara").entry), "AI mastery tag applied");

// ---- 8. sooner checks while blanks remain ----
const y = world();
y.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "Player: Ren\nLocation: Inn\nParty: none" });
y.storyCards.push({ title: "Bo", type: "character", keys: "Bo", entry: "Bo, a cook." });
y.storyCards.push({ title: "Lu", type: "character", keys: "Lu", entry: "Lu, a guard." });
for (let i = 0; i < 4; i++) turn(y, "> act", "x");
y.T().lastCheckTurn = y.info.actionCount;
let checked = 0, at = 0;
for (let i = 0; i < 6; i++) { const rr = turn(y, null, "x"); if (/TRACKER UPDATE/.test(rr.ctxText)) { checked++; at = at || i + 1; break; } }
ok(checked && at === 5, "blanks: update after 5 turns, not 10 (at " + at + ")");

// ---- 9. upgrade from 1.0: engine-written none is not 'on purpose' ----
const z = world();
z.state.autoTracker = { lastTurnKey: "5:0:", made: [] , engines: {} };
z.storyCards.push({ title: "Old", type: "character", keys: "Old", entry: "Old man.\n\n[Status]\nLocation: none\nOutfit: none\nEquipment: none\nInjuries: none\nMood: none\nRelationships: none" });
turn(z, "> hi");
ok(/Outfit: not yet known/.test(card(z, "Old").entry) && !(z.T().keepNone || {}).old, "upgrade: old nones become pending");

// ---- 10. after the asks run out, show none ----
const w = world();
w.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "Player: Ren\nLocation: Inn\nParty: none" });
w.storyCards.push({ title: "Gil", type: "character", keys: "Gil", entry: "Gil, a hermit." });
for (let i = 0; i < 4; i++) { turn(w, "/update", ""); turn(w, null, "Inn@@"); }
ok(/Outfit: none/.test(card(w, "Gil").entry), "after " + "3 asks: none");

// ---- 11. story turns untouched, no errors ----
const errs = [x, y, z, w].flatMap(q => q.logs.filter(l => /error/i.test(l)));
ok(!errs.length, "no script errors " + errs.join(" | "));
process.exit(fails ? 1 : 0);
