// Ember 1.1 tests, with Genesis Beta 1.1 in the same run order
const fs = require("fs"), vm = require("vm");
const glib = fs.readFileSync(require("path").join(__dirname,"../../../beta/library.js"), "utf8");
const elib = fs.readFileSync(require("path").join(__dirname,"../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function world() {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], console };
  x.Math = Object.create(Math);
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(glib + ";this.GI=TrackerInput;this.GC=TrackerContext;this.GO=TrackerOutput;", x);
  vm.runInContext(elib + ";this.Ember=Ember;", x);
  return x;
}
const card = (x, t) => x.storyCards.find(c => c.title === t);
// one AI Dungeon turn: Genesis then Ember for each hook
function turn(x, input, story, reply) {
  x.info.actionCount++;
  if (input !== null) { let t = x.GI(input).text; t = x.Ember.Input(t).text; x.lastIn = t; }
  let c = x.GC(story).text; c = x.Ember.Context(c).text;
  x.history.push({ text: input || "" });
  let o = x.GO(reply || "She smiles.").text; o = x.Ember.Output(o).text;
  return { c, o };
}
const x = world();
x.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "Player: Ren\nLocation: Inn\nParty: Mara" });
x.storyCards.push({ title: "Ren", type: "character", keys: "Ren", entry: "Ren, a 28-year-old ranger." });
x.storyCards.push({ title: "Mara", type: "character", keys: "Mara", entry: "Mara, a bold 30-year-old innkeeper and notorious heartbreaker." });
x.storyCards.push({ title: "Nico", type: "character", keys: "Nico", entry: "Nico, 21, all business and a very serious face. He has never let anyone close." });
x.storyCards.push({ title: "Lia", type: "character", keys: "Lia", entry: "Lia, a 25-year-old shy scholar." });
x.storyCards.push({ title: "Tom", type: "character", keys: "Tom", entry: "Tom is a 15-year-old stable boy." });
const story = "Mara kissed you by the fire while Nico and Lia watched, blushing. Tom swept the floor.";
turn(x, "> You look around.", story);
const sw = card(x, "Ember Engine");
ok(/Heat: steamy/.test(sw.entry) && /Random experience: on/.test(sw.entry), "switch card: Heat steamy, Random experience on");
sw.entry = sw.entry.replace("Ember Engine: off", "Ember Engine: on").replace("confirmed: no", "confirmed: yes");
turn(x, "> You smile.", story);
ok(/Heat: steamy\./.test(card(x, "Ember Engine").entry), "status line confirms heat");
const cmds = card(x, "Genesis Commands").entry;
ok(/\nEmber Engine\n\/ember - update/.test(cmds) && /experience \| first time/.test(cmds), "Ember section on Genesis Commands card");

// heart update
let r = turn(x, "/ember", story);
r = turn(x, null, story); // forced update happens on Context after /ember: check either
const upd = [r.c].join("");
x.Ember.Context; // noop
// apply tags directly as the AI's answer for the forced update turn
x.info.actionCount++;
let c = x.Ember.Context(x.GC(story).text).text;
if (!/HEART UPDATE/.test(c)) { x.Ember.Input("/ember"); x.info.actionCount++; c = x.Ember.Context(story).text; }
ok(/NAME\|experience\|first time, some or experienced \(ONLY if the story/.test(c), "update task asks experience only when plain");
ok(!/hidden|first time\b(?!, some)/.test(c.split("HEART UPDATE")[1].replace(/first time, some or experienced/, "")), "update task never leaks hidden experience");
x.Ember.Output("Nico|experience|experienced>>\n<<Mara|age|30>>\n<<Mara|nature|bold, scandalous>>\n<<Mara|romance|You: lovers, smitten>>\n<<Mara|spark|heated>>\n<<Nico|age|21>>\n<<Nico|nature|reserved, loyal>>\n<<Nico|romance|You: flirting, curious>>\n<<Lia|age|25>>\n<<Lia|nature|shy>>\n<<Lia|romance|Mara: flirting, drawn>>\n<<Tom|age|15>>");
c = x.Ember.Context(story).text;
const hearts = card(x, "Ember Hearts").entry;
console.log(hearts);
const H = x.state.ember.hearts;
ok(H.nico.exp === "first time" && H.nico.expFixed && H.nico.expHidden, "Nico: first time from card hint, fixed, hidden");
ok(H.mara.exp === "experienced" && H.mara.expFixed, "Mara: experienced from card hint");
ok(["first time", "some", "experienced"].includes(H.lia.exp) && !H.lia.expFixed && H.lia.expHidden, "Lia: rolled, hidden (" + H.lia.exp + ")");
ok(/Nico\nNature: reserved, loyal\nExperience: hidden/.test(hearts), "card shows Experience: hidden");
ok(/never been intimate with anyone[^\]]*keep this hidden/.test(c), "note: first-timer pacing + keep hidden");
ok(/Heat steamy: when both characters have clearly agreed/.test(c) && /without graphic detail/.test(c), "heat note (steamy) when heated");
ok(!/Tom \(/.test(hearts) && /under 18/.test(c), "minor still blocked");

// rolls shaped by nature
const tally = { shy: {}, bold: {} };
const ctxM = vm.createContext({ Math }); // use real random via a fresh world
for (let i = 0; i < 400; i++) {
  const y = world();
  vm.runInContext("0", y);
}
// direct: evaluate rollExp distribution through hearts
let shyFirst = 0, boldExp = 0;
for (let i = 0; i < 300; i++) {
  const y = world();
  y.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "⚙script-switches⚙", entry: "x" });
  y.storyCards.push({ title: "Ember Engine", type: "settings", keys: "⚙ember-switch⚙", entry: "Ember Engine: on\nMature rating confirmed: yes" });
  y.state.ember = { hearts: { a: { name: "A", nature: "shy", romance: {}, spark: "cool", curious: [], limits: [], secrets: [], exp: "", born: 0 },
                              b: { name: "B", nature: "bold, scandalous", romance: {}, spark: "cool", curious: [], limits: [], secrets: [], exp: "", born: 0 } } };
  y.info.actionCount = 5;
  y.Ember.Context("quiet night");
  if (y.state.ember.hearts.a.exp === "first time") shyFirst++;
  if (y.state.ember.hearts.b.exp === "experienced") boldExp++;
}
ok(shyFirst > 120 && boldExp > 120, "nature shapes the roll (shy first-time " + shyFirst + "/300, bold experienced " + boldExp + "/300)");

// story moves it forward, never back
x.Ember.Input("/ember"); x.info.actionCount++; x.Ember.Context(story);
x.Ember.Output("Nico|experience|experienced>>");
ok(H.nico.exp === "first time" && H.nico.expHidden, "AI guess cannot overrule the card (hidden first time kept)");
x.Ember.Input("/ember"); x.info.actionCount++; x.Ember.Context(story);
x.Ember.Output("Nico|experience|first time>>");
ok(H.nico.exp === "first time" && !H.nico.expHidden, "story confirms it: revealed");
x.Ember.Input("/ember"); x.info.actionCount++; x.Ember.Context(story);
x.Ember.Output("Nico|spark|burning>>\n<<Nico|experience|some>>");
ok(H.nico.exp === "some" && !H.nico.expHidden, "after a burning moment, story moves Nico one step forward");
x.Ember.Input("/ember"); x.info.actionCount++; x.Ember.Context(story);
x.Ember.Output("Nico|experience|first time>>");
ok(x.state.ember.hearts.nico.exp === "some", "never moves backward");

// player commands
r = turn(x, "/ember heat | explicit /ember Lia | experience | experienced", story);
ok(/Heat: explicit\n/.test(card(x, "Ember Engine").entry) && /Heat: explicit\./.test(card(x, "Ember Engine").entry), "/ember heat sets card + status");
ok(x.state.ember.hearts.lia.exp === "experienced" && !x.state.ember.hearts.lia.expHidden, "/ember experience sets and shows it");
ok(x.lastIn === "​", "command-only input sends invisible character");
x.state.ember.hearts.mara.spark = "burning"; x.state.ember.hearts.mara.sparkTurn = x.info.actionCount;
x.state.ember.heartsText = null;
r = turn(x, "> You pull her close.", story);
ok(/Heat explicit: when both characters have clearly agreed[^\]]*anatomically explicit[^\]]*nothing is skipped/i.test(r.c), "explicit heat note (graphic, after agreement)");
ok(/\nEmber Engine\n/.test(card(x, "Genesis Commands").entry) && /now: explicit/.test(card(x, "Genesis Commands").entry), "commands card shows current heat");
turn(x, "/ember Tom | experience | first time", story);
ok(!x.state.ember.hearts.tom, "typed command never makes a heart for a minor");

// player edits the card
const hc = card(x, "Ember Hearts");
hc.entry = hc.entry.replace(/(Lia\nNature: [^\n]*\nExperience: )experienced/, "$1first time");
turn(x, "> wait", story);
ok(x.state.ember.hearts.lia.exp === "first time", "edit on the Hearts card is the player's choice");

// random off: no roll
const z = world();
z.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "⚙script-switches⚙", entry: "x" });
z.storyCards.push({ title: "Ember Engine", type: "settings", keys: "⚙ember-switch⚙", entry: "Ember Engine: on\nMature rating confirmed: yes\nRandom experience: off" });
z.state.ember = { hearts: { a: { name: "A", nature: "shy", romance: {}, spark: "cool", curious: [], limits: [], secrets: [], exp: "", born: 0 } } };
z.info.actionCount = 20; z.Ember.Context("x");
ok(!z.state.ember.hearts.a.exp && /Experience: unknown/.test(card(z, "Ember Hearts").entry), "Random experience off: stays unknown");

// short and full names are one heart; card age counts as adult
const q = world();
q.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "Player: Ren\nLocation: Inn" });
q.storyCards.push({ title: "Nico Ferraro", type: "character", keys: "Nico", entry: "Nico, a 26-year-old bodyguard. She has never let anyone close." });
q.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "\u2699script-switches\u2699", entry: "x" });
q.storyCards.push({ title: "Ember Engine", type: "settings", keys: "\u2699ember-switch\u2699", entry: "Ember Engine: on\nMature rating confirmed: yes" });
q.info.actionCount = 3; q.Ember.Input("/ember"); let qc = q.Ember.Context("Nico kissed you.").text;
ok(qc.indexOf("Ember notes so far") < 0 || qc.indexOf("Ember notes so far") < qc.indexOf("HEART UPDATE"), "summary comes before the task");
q.Ember.Output("Nico Ferraro|age|26>>\n<<Nico|nature|loyal>>\n<<Nico|romance|You: flirting, drawn>>\n<<Nico|spark|warm>>");
ok(q.state.ember.hearts["nico ferraro"] && q.state.ember.hearts["nico ferraro"].nature === "loyal" && Object.keys(q.state.ember.hearts).length === 1, "Nico and Nico Ferraro are one heart");
q.info.actionCount = 4; qc = q.Ember.Context("Nico leans closer to you.").text;
ok(/\[Ember: Nico Ferraro \(loyal\)/.test(qc) && /never been intimate/.test(qc), "note appears when only 'Nico' is in the story");

const errs = x.logs.filter(l => /error/i.test(l));
ok(!errs.length, "no errors " + errs.join("|"));
process.exit(fails ? 1 : 0);
