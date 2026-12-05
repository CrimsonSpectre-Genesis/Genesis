// Genesis Beta 1.2 + Ember 1.2.1: never two hidden turns in a row
const fs = require("fs"), vm = require("vm"), path = require("path");
function run(glibPath, elibPath) {
  const glib = fs.readFileSync(glibPath, "utf8"), elib = fs.readFileSync(elibPath, "utf8");
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(glib + ";this.GI=TrackerInput;this.GC=TrackerContext;this.GO=TrackerOutput;", x);
  vm.runInContext(elib + ";this.Ember=Ember;", x);
  x.storyCards.push({ title: "Rowan Hale", type: "character", keys: "Rowan", entry: "Rowan Hale. Age: 29." });
  x.storyCards.push({ title: "Elena Vasari", type: "character", keys: "Elena, Elena Vasari", entry: "Elena Vasari, a 27-year-old wine merchant." });
  const seq = [];
  for (let i = 1; i <= 60; i++) {
    x.info.actionCount++;
    if (i === 1) x.Ember.Input(x.GI("> You walk in.").text);
    const c = x.Ember.Context(x.GC("Plot...\nYou are Rowan Hale at the Vasari Cellars. Elena kisses you slowly behind the barrels. " + i + "\n> ").text).text;
    const g = /\[TRACKER UPDATE/.test(c), e = /\[HEART UPDATE/.test(c);
    const reply = g ? "Vasari Cellars@@\n@@Elena Vasari|mood|playful@@" : e ? "27%%\n%%Elena Vasari|spark|warm%%" : "Elena laughs softly.";
    const o = x.Ember.Output(x.GO(reply).text).text;
    x.history.push({ text: o });
    if (i === 1) { const sw = x.storyCards.find(c => c.title === "Ember Engine"); sw.entry = sw.entry.replace("Ember Engine: off", "Ember Engine: on").replace("confirmed: no", "confirmed: yes"); }
    seq.push(g ? "G" : e ? "E" : ".");
  }
  return seq.join("");
}
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const s = run(process.env.GLIB || path.join(__dirname, "../../../beta/library.js"), path.join(__dirname, "../library.js"));
console.log("  turns (G Genesis, E Ember, . story): " + s);
ok(/G/.test(s) && /E/.test(s), "both scripts still update");
ok(!/[GE][GE]/.test(s), "never two hidden turns in a row");
if (process.argv[2] && process.argv[3]) console.log("  old: " + run(process.argv[2], process.argv[3]));
console.log(fails ? fails + " failed" : "all passed");
