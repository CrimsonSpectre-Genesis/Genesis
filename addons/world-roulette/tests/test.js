// World Roulette 1.0 with Genesis Beta 1.2 (and Ember) above it (node test.js)
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = process.env.REPO || path.join(__dirname, "../../..");
const glib = fs.readFileSync(path.join(root, "beta/library.js"), "utf8");
const elib = fs.readFileSync(path.join(root, "addons/ember/library.js"), "utf8");
const wlib = fs.readFileSync(path.join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function world(withEmber) {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(glib + ";this.GI=TrackerInput;this.GC=TrackerContext;this.GO=TrackerOutput;", x);
  vm.runInContext(elib + ";this.E=Ember;", x);
  vm.runInContext(wlib + ";this.W=WorldRoulette;", x);
  x.ember = !!withEmber;
  x.storyCards.push({ title: "World Roulette", type: "settings", keys: "World Roulette", entry: "Current world: The Kingdom of Ever-After\nDisruption: Peak" });
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Sam\nLocation: the Emporium\nParty: Puss in Boots" });
  x.storyCards.push({ title: "Tilly", type: "character", keys: "Tilly", entry: "The talking cash register." });
  x.storyCards.push({ title: "Sam", type: "character", keys: "Sam", entry: "Sam, 28, the shopkeeper." });
  x.storyCards.push({ title: "Elena", type: "character", keys: "Elena", entry: "Elena, a 30-year-old merchant who flirts with Sam." });
  return x;
}
const story = "The Bell tolls over Ever-After. Elena kisses you slowly behind the counter.";
function turn(x, input, reply) {
  x.info.actionCount++;
  const I = t => x.W.Input(x.ember ? x.E.Input(x.GI(t).text).text : x.GI(t).text).text;
  const C = t => x.W.Context(x.ember ? x.E.Context(x.GC(t).text).text : x.GC(t).text).text;
  const O = t => x.W.Output(x.ember ? x.E.Output(x.GO(t).text).text : x.GO(t).text).text;
  if (input !== null) I(input);
  const c = C("Plot...\n" + story + "\n> " + (input || ""));
  const g = /\[TRACKER UPDATE/.test(c), e = /\[HEART UPDATE/.test(c);
  const o = O(reply !== undefined ? reply : g ? "the Emporium@@" : e ? "30%%\n%%Elena|spark|warm%%" : "Tilly sighs.");
  x.history.push({ text: o });
  return { c, o, hidden: g || e, g, e };
}
const R = x => x.state.roulette;
const card = (x, t) => x.storyCards.find(c => c.title === t);
const toll = c => (c.match(/toll (\d) of 3/) || [])[1];

// 1. starts at Peak: tolls 1, 2, 3, then the jump on the 4th story turn
let x = world(), log = [];
for (let i = 0; i < 6; i++) { const r = turn(x, "> You look around."); log.push(r.hidden ? "H" : toll(r.c) || (/brand-new world/.test(r.c) ? "J" : ".")); }
console.log("  turns: " + log.join(" "));
ok(log.filter(v => v !== "H").slice(0, 4).join("") === "123J", "toll 1, 2, 3, then the jump");
ok(R(x).world !== "The Kingdom of Ever-After" && R(x).stage === 0 && R(x).visited.includes("The Kingdom of Ever-After"), "new world at Calm; Ever-After in Worlds visited: " + R(x).world);
ok(/Location: the Emporium/.test(card(x, "Current Scene").entry) && /Party: none/.test(card(x, "Current Scene").entry), "Current Scene: the Emporium, nobody from the old world follows");
const wc = card(x, "World Roulette");
ok(wc.keys === "⚙world-roulette⚙" && /Current world: /.test(wc.entry) && /Disruption: Calm/.test(wc.entry), "card updated, never triggers");
ok(card(x, "World Roulette") && !x.logs.some(l => /World Roulette/.test(l) && /removed|dropped/i.test(l)), "Genesis Core keeps the settings card");
const cmds = card(x, "Genesis Commands");
ok(cmds && /World Roulette/.test(cmds.entry) && /\/bell/.test(cmds.entry), "World Roulette section on the Genesis Commands card");

// 2. Genesis's hidden turn: no note, no toll
x = world(); turn(x, "> hi");
const r2 = turn(x, "/update");
ok(r2.g && !/World Roulette:/.test(r2.c.slice(-1500)), "no note on Genesis's hidden turn");
ok(toll(turn(x, "> wait").c) === "2", "hidden turn did not use up a toll");

// 3. with Ember (Genesis, Ember, World Roulette): Ember's hidden turn is skipped too
x = world(true); turn(x, "> hi");
const sw = card(x, "Ember Engine"); sw.entry = sw.entry.replace("Ember Engine: off", "Ember Engine: on").replace("confirmed: no", "confirmed: yes");
const r3 = turn(x, "/ember");
ok(r3.e && !/World Roulette:/.test(r3.c.slice(-1500)), "no note on Ember's hidden turn");
let seq = []; for (let i = 0; i < 4; i++) { const r = turn(x, "> wait"); seq.push(r.hidden ? "H" : toll(r.c) || (/brand-new world/.test(r.c) ? "J" : ".")); }
ok(seq.filter(v => v !== "H").slice(0, 2).join("") === "2J" || seq.filter(v => v !== "H").slice(0, 2).join("") === "23", "Bell keeps counting after Ember's turn: " + seq.join(" "));

// 4. commands
x = world(); turn(x, "> hi");
ok(x.W.Input(x.GI("/disruption calm").text).text === "​", "command alone sends an invisible character");
x.info.actionCount++; x.W.Context(x.GC("Plot...\n> ").text); x.history.push({ text: "a" });
ok(R(x).stage === 0, "/disruption calm");
turn(x, "/disruption up You wave."); ok(R(x).stage === 1, "/disruption up");
turn(x, "/disruption down"); ok(R(x).stage === 0, "/disruption down");
turn(x, "/disruption unstable"); const r4 = turn(x, "> You wait.");
ok(R(x).stage === 3 && /the Auditors have arrived/.test(r4.c), "/disruption unstable: the Auditors arrive in the note");
const before = R(x).world; const r5 = turn(x, "/bell");
ok(R(x).world !== before && /brand-new world/.test(r5.c), "/bell: the shop jumps on this turn");

// 4b. Unstable/Critical: a line at the very end asks the AI to show the Auditors, until the story does; the world idea stays in every note
x = world(); for (let i = 0; i < 5; i++) turn(x, "> wait");     // jumped, now Calm in a new world
const idea = x.state.roulette.arrivalIdea;
let rn = turn(x, "> wait");
ok(rn.c.includes("This world: " + idea), "the world idea is repeated in a later turn's note");
rn = turn(x, "/disruption unstable", "Snow falls on the longships.");
ok(/\[In this reply: the Auditors arrive[^\]]*\]\s*$/.test(rn.c), "Unstable: 'show the Auditors' line at the very end");
rn = turn(x, "> wait", "Three grey-coated figures with ledgers watch the door.");
ok(/In this reply: the Auditors arrive/.test(rn.c), "still asked while the story hasn't shown them");
rn = turn(x, "> wait");
ok(!/In this reply/.test(rn.c) && /Auditors have arrived/.test(rn.c), "stops once the story shows them");
rn = turn(x, "/disruption up", "Nothing much happens.");
while (rn.hidden) rn = turn(x, "> wait", "Nothing much happens.");
const rc = turn(x, "> wait", "Tilly glares at the Auditors outside."); while (rc.hidden) break;
ok(/In this reply: the Auditors close in/.test(rc.c) || rc.hidden, "Critical: a mere mention of the Auditors doesn't end the request");
ok(/In this reply: the Auditors close in/.test(rn.c), "Critical: 'close in' line" + (rn.hidden ? " (hidden turn)" : "") + " stage " + x.state.roulette.stage + " show " + x.state.roulette.showStage);
for (let i = 0; i < 4; i++) turn(x, "> wait", "Nothing."); rn = turn(x, "> wait"); while (rn.hidden) rn = turn(x, "> wait");
ok(!/In this reply/.test(rn.c), "gives up after 3 turns if the story never shows them");
const x0 = world(); const r0 = turn(x0, "> hi");
ok(r0.c.includes("This world: The Kingdom of Ever-After"), "the author's starting world is named in the note");

// 5. auto rise every 30 turns, switchable on the card, stage editable on the card
x = world(); for (let i = 0; i < 6; i++) turn(x, "> wait");
for (let i = 0; i < 31; i++) turn(x, "> wait");
ok(R(x).stage === 1, "auto rise after 30 turns: " + R(x).stage);
let c5 = card(x, "World Roulette"); c5.entry = c5.entry.replace("Auto rise: on", "Auto rise: off");
for (let i = 0; i < 35; i++) turn(x, "> wait");
ok(R(x).stage === 1 && R(x).autoRise === false, "Auto rise off from the card");
c5 = card(x, "World Roulette"); c5.entry = c5.entry.replace(/Disruption: \w+/, "Disruption: Critical"); turn(x, "> wait");
ok(R(x).stage === 4, "stage edited on the card");
c5 = card(x, "World Roulette"); c5.entry = c5.entry.replace("World Roulette: on", "World Roulette: off");
const r6 = turn(x, "> wait"); ok(!/World Roulette:/.test(r6.c) && R(x).on === false, "switched off from the card: no note");

// 6. no repeats until all 50 are used
x = world(); const seen = new Set(); let repeats = 0;
for (let j = 0; j < 50; j++) { turn(x, "/bell"); turn(x, "> wait"); if (seen.has(R(x).world)) repeats++; seen.add(R(x).world); }
ok(repeats === 0 && seen.size === 50, "50 jumps, no repeats (" + seen.size + ")");

// 7. Retry: same turn again gives no extra toll
x = world(); turn(x, "> hi");
const t0 = R(x).tolls; x.W.Context(x.GC("Plot...\n> again").text);
ok(R(x).tolls === t0, "Retry does not toll again");
ok(!x.logs.some(l => /error/i.test(l)), "no errors " + x.logs.filter(l => /error/i.test(l)).join("|"));
console.log(fails ? fails + " failed" : "all passed");
process.exit(fails ? 1 : 0);
