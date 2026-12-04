// Ember 1.1.1: own-age check
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(require("path").join(__dirname,"../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function world(cards) {
  const x = { storyCards: [], state: {}, info: { actionCount: 3 }, logs: [], Math };
  x.log = m => x.logs.push(m);
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
  vm.createContext(x); vm.runInContext(lib + ";this.Ember=Ember;", x);
  x.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "⚙script-switches⚙", entry: "x" });
  x.storyCards.push({ title: "Ember Engine", type: "settings", keys: "⚙ember-switch⚙", entry: "Ember Engine: on\nMature rating confirmed: yes" });
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "Player: Ren\nLocation: Inn" });
  x.storyCards.push({ title: "Ren", type: "character", keys: "Ren", entry: "Ren, a 28-year-old ranger." });
  for (const c of cards) x.storyCards.push(Object.assign({ type: "character", keys: c.title }, c));
  return x;
}
function heartFor(card, ageTag) {
  const x = world([card]);
  x.Ember.Input("/ember"); x.Ember.Context("story");
  x.Ember.Output((ageTag ? card.title + "|age|" + ageTag + ">>\n<<" : "") + card.title + "|nature|bold>>\n<<" + card.title + "|romance|You: flirting>>");
  return { x, heart: !!x.state.ember.hearts[card.title.toLowerCase()], blocked: (x.state.ember.blocked || []).includes(card.title.toLowerCase()) };
}
const S = "\n\n[Status]\nLocation: Inn\nMood: calm\n\n[Mind]\nGoal: survive\nThoughts: none\nMemories: ";

// the bug: a childhood memory used to mark an adult as a minor
let r = heartFor({ title: "Valentina", entry: "Valentina, a 25-year-old Italian heiress." + S + "lost her mother when she was 9 years old" });
ok(r.heart && !r.blocked, "adult with a childhood memory gets a heart");
r = heartFor({ title: "Mara", entry: "Mara, 30, an innkeeper. She raises her 12-year-old brother Pip." });
ok(r.heart && !r.blocked, "adult whose description mentions a young sibling");
r = heartFor({ title: "Kai", entry: "Kai, a 24-year-old thief.\nShaped by: orphaned at age 6" + S + "ran away as a child" });
ok(r.heart && !r.blocked, "Shaped by / Memories with child words are ignored");

r = heartFor({ title: "Nia", entry: "Nia, 17, a stable hand." }, "25");
ok(!r.heart && r.blocked, "age right after the name (17) blocks");
// safeguards still hold
r = heartFor({ title: "Tom", entry: "Tom is a 15-year-old stable boy." }, "25");
ok(!r.heart && r.blocked, "card says 15: blocked even if the AI says 25");
r = heartFor({ title: "Lia", entry: "Lia, a shy schoolgirl who loves books." }, "adult");
ok(!r.heart && r.blocked, "no age, minor wording: blocked");
r = heartFor({ title: "Ivy", entry: "Ivy, a 25-year-old courier.\nAge: 16" });
ok(!r.heart && r.blocked, "an Age: line wins over the description");
r = heartFor({ title: "Zed", entry: "Zed, a 20-year-old who is actually underage." });
ok(!r.heart && r.blocked, "strong minor words still block an adult age");
r = heartFor({ title: "Ash", entry: "Ash, who joined at 14, is now a 26-year-old guard." });
ok(r.heart, "\"joined at 14\" is not her age; 26 is");
r = heartFor({ title: "Bo", entry: "Bo, a cook." }, "15");
ok(!r.heart && r.blocked, "AI age tag under 18 still blocks");
r = heartFor({ title: "Cy", entry: "Cy, a cook." });
ok(!r.heart, "no age anywhere: no heart");

// player card
const p = world([]);
p.storyCards.find(c => c.title === "Ren").entry = "Ren, a 28-year-old ranger." + S + "first held a sword at 8 years old";
p.Ember.Context("story");
ok(!/under 18/.test(p.storyCards.find(c => c.title === "Ember Engine").entry), "player with a childhood memory stays on");
p.storyCards.find(c => c.title === "Ren").entry = "Ren is a 16 year old squire.";
p.Ember.Context("story");
ok(/under 18/.test(p.storyCards.find(c => c.title === "Ember Engine").entry), "player who is 16 switches Ember off");
// the AI wrote "Name: field: value" lines (seen in the playtest)
const q = world([{ title: "Elena Vasari", keys: "Elena, Elena Vasari", entry: "Elena Vasari, a 27-year-old wine merchant." + S + "watched her father sign away half the vineyard when she was 10 years old" }, { title: "Marco Vasari", keys: "Marco", entry: "Marco Vasari, Elena's 12-year-old brother." }]);
q.Ember.Input("/ember"); q.Ember.Context("story");
q.Ember.Output(" You: age: 29\nYou: spark: heated\nElena Vasari: age: adult\nElena: nature: bold\nElena Vasari: romance: You: flirting, drawn\nElena Vasari: spark: heated\nMarco Vasari: age: 12\nMarco: romance: Elena: curious");
const qh = q.state.ember.hearts;
ok(qh["elena vasari"] && qh["elena vasari"].nature === "bold" && qh["elena vasari"].romance.you, "colon format read: Elena's heart made (childhood memory ignored)");
ok(!qh["marco vasari"] && (q.state.ember.blocked || []).includes("marco vasari"), "Marco (12) blocked");
process.exit(fails ? 1 : 0);
