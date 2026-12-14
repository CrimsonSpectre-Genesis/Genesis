// Ember 1.2.3: steadier hearts on long stories (cases from a 268-turn Omertà playthrough)
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function world() {
  const x = { storyCards: [], state: {}, info: { actionCount: 3 }, logs: [], Math };
  x.log = m => x.logs.push(m);
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
  vm.createContext(x); vm.runInContext(lib + ";this.Ember=Ember;", x);
  const add = (title, keys, entry, type) => x.storyCards.push({ title, type: type || "character", keys, entry });
  add("Genesis Engine", "⚙script-switches⚙", "x", "settings");
  add("Ember Engine", "⚙ember-switch⚙", "Ember Engine: on\nMature rating confirmed: yes", "settings");
  add("Current Scene", "Current Scene", "[Scene]\nPlayer: Izzy\nLocation: The Villa", "scene");
  add("Izzy", "Izzy", "Izzy. Age: 26.");
  add("Valentina Morelli", "Valentina, Val", "The Morelli Heir, a 25-year-old Italian woman.\nRelationships: Chen Mei Lin (former lover), Izzy (cousin, lover)");
  add("Chen Mei Lin", "Mei Lin, Chen", "The Chen Heir, a 24-year-old Chinese woman.\nRelationships: Valentina Morelli (former lover), Izzy (a pawn, or a prize)\nMemories: was Valentina's secret lover until their fathers' feud ended it");
  add("Nico Ferraro", "Nico, Nicoletta", "Valentina's bodyguard, a 26-year-old Italian woman.");
  return x;
}
function turn(x, tags) { x.info.actionCount += 9; x.Ember.Input("/ember"); x.Ember.Context("story"); x.Ember.Output(tags); x.Ember.Context("story"); }
const hearts = x => x.storyCards.find(c => c.title === "Ember Hearts").entry;
const section = (x, n) => (hearts(x).split("\n\n").find(b => b.startsWith(n)) || "");

// exes
let x = world();
turn(x, "Chen Mei Lin|romance|You: exes, cooling%%\n%%Chen Mei Lin|nature|calculating%%\n%%Valentina Morelli|romance|Chen Mei Lin: exes, cooling%%");
ok(!/Romance: You \(exes/.test(section(x, "Chen Mei Lin")), "Chen is not listed as the player's ex (no card says so)");
ok(/Chen Mei Lin \(exes/.test(section(x, "Valentina Morelli")), "Valentina and Chen are exes (their cards say so)");
x = world();
x.storyCards.find(c => c.title === "Nico Ferraro").entry += "\nMemories: Izzy was her lover years ago, before they broke up";
turn(x, "Nico Ferraro|romance|You: exes, cooling%%");
ok(/Romance: You \(exes/.test(section(x, "Nico Ferraro")), "exes allowed when a card says they were lovers");
x = world();
turn(x, "Nico Ferraro|romance|You: lovers, in love%%");
turn(x, "Nico Ferraro|romance|You: exes, cooling%%");
ok(/Romance: You \(exes/.test(section(x, "Nico Ferraro")), "lovers who split up become exes");

// never back to strangers
x = world();
turn(x, "Nico Ferraro|romance|You: flirting, drawn%%");
turn(x, "Nico Ferraro|romance|You: strangers, drawn%%");
ok(/Romance: You \(flirting/.test(section(x, "Nico Ferraro")), "flirting does not slip back to strangers");
x.Ember.Input("/ember Nico Ferraro | romance | You: strangers, curious"); x.Ember.Context("s"); x.Ember.Output("x");
ok(/Romance: You \(strangers/.test(section(x, "Nico Ferraro")), "the player can still set strangers by command");

// repeated secrets
x = world();
turn(x, "Nico Ferraro|romance|You: flirting, drawn%%\n%%Nico Ferraro|secret+|desires the ward%%\n%%Nico Ferraro|secret+|attracted to the ward%%\n%%Nico Ferraro|secret+|desire for Izzy%%");
let sec = (section(x, "Nico Ferraro").match(/Secrets: (.*)/) || [])[1] || "";
ok(sec.split(",").length === 1, "three ways of saying 'wants Izzy' are kept once (" + sec + ")");
turn(x, "Nico Ferraro|secret+|wants to protect Valentina from the Commission%%");
sec = (section(x, "Nico Ferraro").match(/Secrets: (.*)/) || [])[1] || "";
ok(sec.split(",").length === 2, "a different secret is still added (" + sec + ")");
x = world();
turn(x, "Valentina Morelli|romance|You: lovers, drawn%%\n%%Valentina Morelli|secret+|wants to keep the ward away from rivals%%\n%%Valentina Morelli|secret+|desires to break you%%\n%%Valentina Morelli|secret+|Desire to dominate You%%");
sec = (section(x, "Valentina Morelli").match(/Secrets: (.*)/) || [])[1] || "";
ok(sec.split(",").length === 2, "'break you' and 'dominate You' kept once, 'away from rivals' kept (" + sec + ")");
// old hearts cards are tidied
x = world();
turn(x, "Nico Ferraro|romance|You: flirting, drawn%%");
const card = x.storyCards.find(c => c.title === "Ember Hearts");
card.entry = card.entry.replace(/Secrets: .*/, "Secrets: desires the ward, attracted to the ward, desire for Izzy").replace(/(Nico Ferraro[\s\S]*?Secrets: )unknown/, "$1desires the ward, attracted to the ward, desire for Izzy");
x.Ember.Context("story"); x.Ember.Output("Nico smiles."); x.Ember.Context("story");
sec = (section(x, "Nico Ferraro").match(/Secrets: (.*)/) || [])[1] || "";
ok(sec.split(",").length === 1, "an older card's repeated secrets are tidied (" + sec + ")");
ok(!x.logs.some(l => /error/i.test(l)), "no errors " + x.logs.filter(l => /error/i.test(l)).join(" | "));
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
