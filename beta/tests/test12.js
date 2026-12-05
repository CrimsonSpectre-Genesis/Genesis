// Genesis Beta 1.2 tests: hidden-turn spacing and retries (node test12.js [library.js])
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname,"../library.js"), "utf8");
function world() {
  const ctx = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  ctx.log = m => ctx.logs.push(String(m));
  ctx.addStoryCard = (k, e, t) => { ctx.storyCards.push({ keys: k, entry: e, type: t, title: k }); return ctx.storyCards.length; };
  ctx.removeStoryCard = i => ctx.storyCards.splice(i, 1);
  vm.createContext(ctx);
  vm.runInContext(lib + ";this.I=TrackerInput;this.C=TrackerContext;this.O=TrackerOutput;this.T=T;", ctx);
  ctx.storyCards.push({ title: "Mara", type: "character", keys: "Mara", entry: "Mara, a ranger.\n\n[Status]\nLocation: Old Mill\nOutfit: cloak\nEquipment: bow\nInjuries: none\nMood: wary\nRelationships: none" });
  return ctx;
}
let fails = 0, n = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
// play: input null = Continue; reply(hidden) gives the AI's answer
function play(x, turns, reply, typedEvery = 0) {
  const hidden = [];
  for (let i = 1; i <= turns; i++) {
    x.info.actionCount++;
    const typed = typedEvery && i % typedEvery === 0;
    if (typed) x.I("> You wait.");
    x.C("Plot...\nYou walk into the Old Mill with Mara. " + i + "\n> ");
    const h = !!x.T().trackerTurn;
    x.history.push({ text: "turn " + i + " " + "x".repeat(i) });
    x.O(reply(h, i));
    if (h) hidden.push(x.info.actionCount);
  }
  return hidden;
}
const empty = h => h ? "" : "Mara laughs.";
const good = h => h ? "Old Mill@@\n@@Mara|mood|calm@@" : "Mara laughs.";
const consec = a => a.some((v, i) => i && v - a[i - 1] <= 1);

// 1. AI always returns an empty update
let x = world(); let hid = play(x, 40, empty);
console.log("  empty updates, hidden turns at: " + hid.join(","));
ok(!consec(hid), "never two hidden turns in a row");
ok(hid.length <= 12, "hidden turns kept down (" + hid.length + " in 40)");
// each failed update gets one retry, 3 turns after (2 story turns in between)
const gaps = hid.slice(1).map((v, i) => v - hid[i]);
ok(gaps.includes(3), "a retry comes 2 story turns later");
ok(x.logs.some(l => /one retry in 2 turns/.test(l)), "retry logged");
ok(Object.values(x.state).some(v => v && JSON.stringify(v).includes("came back empty twice")) || JSON.stringify(x.storyCards).includes("came back empty twice"), "gave up after one retry (Genesis Log)");

// 2. good updates: no retries at all
x = world(); hid = play(x, 40, good);
const g2 = hid.slice(1).map((v, i) => v - hid[i]);
console.log("  good updates, hidden turns at: " + hid.join(","));
ok(!consec(hid) && !g2.some(g => g < 4), "good updates: no quick retries");
ok(!x.logs.some(l => /retry in/.test(l)), "no retry logged");

// 3. a one-tag update ("Scene|loc|Old Mill") counts as done (Character Engine scripts only)
if (!/STANDALONE = "(?!character")/.test(lib)) {
x = world(); hid = play(x, 25, h => h ? "Old Mill@@" : "Mara laughs.");
ok(!x.logs.some(l => /retry in/.test(l)), "one real tag counts as a good update");
}

// 4. /update still runs straight away, even right after a hidden turn
x = world(); play(x, 3, good);
x.info.actionCount++; x.I("/update"); x.C("Plot...\n> "); const forced = !!x.T().trackerTurn; x.history.push({ text: "u" }); x.O(good(true));
ok(forced, "/update runs right away");

// 5. typed turns never run a retry
x = world(); hid = play(x, 30, empty, 1);   // player types every turn
const sinceFirst = hid.length ? hid.slice(1).map((v, i) => v - hid[i]) : [];
ok(!sinceFirst.some(g => g < 4), "no retry on typed turns: " + hid.join(","));

console.log(fails ? fails + " failed" : "all passed");
