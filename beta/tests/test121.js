// Genesis Beta 1.2.1: a typed turn always gets a story reply (node test121.js [library.js])
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "../library.js"), "utf8");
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
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const good = h => h ? "Old Mill@@\n@@Mara|mood|calm@@" : "Mara laughs.";
// one turn: action = text typed (null = Continue); useInput=false simulates the input hook not seeing it
function turn(x, i, action, useInput = true) {
  x.info.actionCount++;
  if (action !== null) { if (useInput) x.I(action); x.history.push({ text: action, type: "do" }); }
  x.C("Plot...\nYou walk into the Old Mill with Mara. " + i + "\n" + (action || ""));
  const h = !!x.T().trackerTurn;
  x.O(good(h, i));
  x.history.push({ text: h ? "​" : "Mara laughs " + i, type: "continue" });
  return h;
}
// 1. a player who only ever types: no hidden turn at all, however long
let x = world(), hiddenTyped = 0;
for (let i = 1; i <= 60; i++) if (turn(x, i, "> You look around " + i)) hiddenTyped++;
ok(hiddenTyped === 0, "60 typed turns: never a blank reply (" + hiddenTyped + " hidden)");
ok(JSON.stringify(x.storyCards).includes("due an update"), "Genesis Log says an update is due");
ok((JSON.stringify(x.storyCards).match(/due an update/g) || []).length === 1, "the due note is written once, not every turn");
// ...then the first Continue runs the overdue update
ok(turn(x, 61, null), "the next Continue runs the overdue update");

// 2. same, but the input hook never saw the typing (history type only)
x = world(); hiddenTyped = 0;
for (let i = 1; i <= 40; i++) if (turn(x, i, "> You wait " + i, false)) hiddenTyped++;
ok(hiddenTyped === 0, "typed turns caught from history too");

// 3. a pending update (e.g. after a Retry) waits for Continue, not the next typed turn
x = world();
for (let i = 1; i <= 8; i++) turn(x, i, null);
x.T().pendingCheck = true; x.T().lastCheckTurn = 0;
ok(!turn(x, 9, "> You draw your bow"), "pending update skips a typed turn");
ok(turn(x, 10, null), "pending update runs on the next Continue");

// 4. /update typed still runs right away
x = world(); for (let i = 1; i <= 4; i++) turn(x, i, null);
ok(turn(x, 5, "/update"), "/update still runs straight away");

// 5. Continue-only play still updates on schedule, never two hidden in a row
x = world(); const hid = [];
for (let i = 1; i <= 40; i++) if (turn(x, i, null)) hid.push(i);
ok(hid.length >= 3 && !hid.some((v, k) => k && v - hid[k - 1] <= 1), "Continue-only: updates at " + hid.join(","));

// 6. mixed play: hidden turns land only on Continues
x = world(); let bad = 0, hs = 0;
for (let i = 1; i <= 60; i++) { const typed = i % 3 !== 0; const h = turn(x, i, typed ? "> You act " + i : null); if (h) { hs++; if (typed) bad++; } }
ok(bad === 0 && hs > 0, "mixed play: " + hs + " updates, all on Continue");
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
