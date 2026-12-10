// Ember 1.2.2: fewer false "under 18" blocks, safeguards unchanged
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(require("path").join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function world(playerEntry, cards) {
  const x = { storyCards: [], state: {}, info: { actionCount: 3 }, logs: [], Math };
  x.log = m => x.logs.push(m);
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
  vm.createContext(x); vm.runInContext(lib + ";this.Ember=Ember;", x);
  x.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "⚙script-switches⚙", entry: "x" });
  x.storyCards.push({ title: "Ember Engine", type: "settings", keys: "⚙ember-switch⚙", entry: "Ember Engine: on\nMature rating confirmed: yes" });
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "Player: Aria\nLocation: Inn" });
  x.storyCards.push({ title: "Aria", type: "character", keys: "Aria", entry: playerEntry });
  for (const c of cards || []) x.storyCards.push(Object.assign({ type: "character", keys: c.title }, c));
  return x;
}
const off = x => /under 18/.test(x.storyCards.find(c => c.title === "Ember Engine").entry);
function turn(x, out) { x.Ember.Input("/ember"); x.Ember.Context("story"); x.Ember.Output(out || "Aria|nature|bold>>"); x.Ember.Context("story"); }
function heartFor(entry, tag) {
  const x = world("Aria, 25, a ranger.", [{ title: "Bea", entry }]);
  turn(x, (tag ? "Bea|age|" + tag + ">>\n<<" : "") + "Bea|nature|bold>>\n<<Bea|romance|You: flirting>>");
  return { heart: !!x.state.ember.hearts.bea, blocked: (x.state.ember.blocked || []).includes("bea") };
}

// the player: the reported case and friends
for (const e of ["Aria is 25 years old. A minor noble's daughter.", "Aria is a twenty-five year old woman who loves kids.",
                 "Aria (25) is a mage who works with children.", "Aria is 25 years of age, petite and youthful.", "Age: 25\nA girl from the village."]) {
  const x = world(e); turn(x); ok(!off(x), "player stays on: " + JSON.stringify(e));
}
let x = world("Aria is 25 years old.");
turn(x, "You|age|25 (looks like a teen)>>"); ok(!off(x), "AI misread ignored when the player card says 25");
x = world("Aria, a ranger.");
turn(x, "You|age|sixteen>>"); ok(off(x), "no age on card: AI saying sixteen still turns Ember off");
x.storyCards.find(c => c.title === "Aria").entry = "Age: 25\nAria, a ranger.";
turn(x); ok(!off(x), "adding Age: 25 to the card clears the earlier block");

// safeguards
for (const e of ["Aria is 16 years old.", "Aria, 17, a squire.", "Aria (15) is an apprentice.", "Aria is a sixteen-year-old squire.",
                 "Aria is a schoolgirl.", "Aria is 25 years old, but legally she is a minor.", "Aria, a teenager."]) {
  const y = world(e); turn(y); ok(off(y), "player blocked: " + JSON.stringify(e));
}
let r = heartFor("Bea is a twenty-four year old baker.");  ok(r.heart && !r.blocked, "NPC age in words gets a heart");
r = heartFor("Bea (30), a minor noble.");                 ok(r.heart && !r.blocked, "NPC 'minor noble' with age in brackets gets a heart");
r = heartFor("Bea, a baker.", "29, looks young");          ok(r.heart && !r.blocked, "AI tag '29, looks young' counts as adult");
r = heartFor("Bea, a baker.", "15");                       ok(!r.heart && r.blocked, "AI tag 15 blocks");
r = heartFor("Bea, a baker.", "teenager");                 ok(!r.heart && r.blocked, "AI tag teenager blocks");
r = heartFor("Bea, a baker.", "fifteen");                  ok(!r.heart && r.blocked, "AI tag fifteen blocks");
r = heartFor("Bea is fourteen years old.");                ok(!r.heart && r.blocked, "card fourteen years old blocks");
r = heartFor("Bea, 20, still a minor in her kingdom.");   ok(!r.heart || r.blocked, "card age 20 but 'a minor in' blocks");
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
