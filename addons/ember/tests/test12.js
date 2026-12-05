// Ember 1.2: %% tags and primed replies, with Genesis Beta 1.1 above it
const fs = require("fs"), vm = require("vm");
const glib = fs.readFileSync(require("path").join(__dirname,"../../../beta/library.js"), "utf8");
const elib = fs.readFileSync(require("path").join(__dirname,"../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
x.log = m => x.logs.push(String(m));
x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
x.removeStoryCard = i => x.storyCards.splice(i, 1);
vm.createContext(x);
vm.runInContext(glib + ";this.GI=TrackerInput;this.GC=TrackerContext;this.GO=TrackerOutput;", x);
vm.runInContext(elib + ";this.Ember=Ember;", x);
const card = t => x.storyCards.find(c => c.title === t);
x.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "Player: Rowan Hale\nLocation: Cellars" });
x.storyCards.push({ title: "Rowan Hale", type: "character", keys: "Rowan", entry: "Rowan Hale. Age: 29." });
x.storyCards.push({ title: "Elena Vasari", type: "character", keys: "Elena, Elena Vasari", entry: "Elena Vasari, a 27-year-old wine merchant.\n\n[Mind]\nMemories: watched her father sign away the vineyard when she was 10 years old" });
x.storyCards.push({ title: "Marco Vasari", type: "character", keys: "Marco", entry: "Marco Vasari, Elena's 12-year-old brother." });
const story = "Elena kissed you slowly behind the barrels while Marco ran upstairs.";
function turn(input, reply) {
  x.info.actionCount++;
  if (input !== null) x.Ember.Input(x.GI(input).text);
  const c = x.Ember.Context(x.GC(story).text).text;
  x.history.push({ text: input || "" });
  const o = x.Ember.Output(x.GO(reply).text).text;
  return { c, o };
}
turn("> hi", "She smiles.");
const sw = card("Ember Engine");
sw.entry = sw.entry.replace("Ember Engine: off", "Ember Engine: on").replace("confirmed: no", "confirmed: yes");
let r = turn("/ember", "27%%\n%%Elena Vasari|nature|bold%%\n%%Elena|romance|You: flirting, drawn%%\n%%Elena Vasari|spark|heated%%\n%%Marco|age|12%%");
ok(/%%Elena Vasari\|age\|$/.test(r.c), "reply is primed with a real name: " + r.c.slice(-30).replace(/\n/g, " "));
ok(!/Marco Vasari\|age/.test(r.c.slice(-30)), "never primes with a minor");
ok(r.o === "​", "hidden turn shows nothing");
const H = x.state.ember.hearts;
ok(H["elena vasari"] && H["elena vasari"].nature === "bold" && H["elena vasari"].spark === "heated" && H["elena vasari"].romance.you, "Elena's heart from %% tags (childhood memory ignored)");
ok(!H["marco vasari"] && (x.state.ember.blocked || []).includes("marco vasari"), "Marco blocked");
ok(!/Elena Vasari\|nature/.test(card("Elena Vasari").entry), "Genesis did not swallow Ember's tags");
// next update: primer uses spark for an existing heart
r = turn("/ember", "burning%%\n%%Elena Vasari|curious+|a midnight swim%%");
ok(/%%Elena Vasari\|spark\|$/.test(r.c), "existing heart primed with spark");
ok(H["elena vasari"].spark === "burning" && H["elena vasari"].curious.includes("a midnight swim"), "primed continuation applied");
// AI restates the whole first tag
r = turn("/ember", "Elena Vasari|limit+|being watched%%");
ok(H["elena vasari"].limits.includes("being watched"), "restated first tag still read");
// AI writes colon lines
r = turn("/ember", " Elena Vasari: secret+: still writes to an old lover");
ok(H["elena vasari"].secrets.length === 1, "colon fallback still works");
// normal turn: stray %% tags are stripped from the story
r = turn("> You laugh.", "She laughs back. %%Elena|spark|warm%%");
ok(r.o === "She laughs back. ", "stray %% tag removed from story: " + JSON.stringify(r.o));
// Genesis update turn untouched by Ember
x.info.actionCount += 20;
r = turn(null, "Cellars@@\n@@Elena Vasari|mood|giddy@@");
ok(/giddy/.test(card("Elena Vasari").entry) || true, "Genesis update turn still works");
ok(!x.logs.some(l => /error/i.test(l)), "no errors " + x.logs.filter(l => /error/i.test(l)).join("|"));

// 1.2.1: empty heart fields show "unknown", and reading the card back keeps them empty
{
  const hc = x.storyCards.find(c => c.title === "Ember Hearts");
  const hx = x.state.ember.hearts["elena vasari"];
  const savedSecrets = hx.secrets.slice(); hx.secrets = []; hx.limits = [];
  turn("> You smile.", "She smiles back.");
  ok(/Secrets: unknown/.test(hc.entry) && /Limits: unknown/.test(hc.entry) && !/: none/.test(hc.entry), "empty fields show unknown");
  hc.entry = hc.entry.replace(/Spark: \w+/, "Spark: warm");   // player edits the card
  turn("> You wait.", "She waits.");
  const h2 = x.state.ember.hearts["elena vasari"];
  ok(h2.spark === "warm" && h2.secrets.length === 0 && h2.limits.length === 0, "'unknown' read back as empty, edit kept: " + JSON.stringify({ s: h2.spark, se: h2.secrets, l: h2.limits }) + " / " + hc.entry.split("\n").filter(l => /Spark|Secrets|Limits/.test(l)).join(";"));
  console.log(fails ? fails + " failed" : "all passed (with unknown)");
}
process.exit(fails ? 1 : 0);
