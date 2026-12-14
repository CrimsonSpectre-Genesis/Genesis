// Ember 1.2.3: Hearts card damaged by 1.2.2's reader (real card from an 880-turn playthrough) is repaired
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "../library.js"), "utf8");
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function world() {
  const x = { storyCards: [], state: {}, info: { actionCount: 880 }, logs: [], Math };
  x.log = m => x.logs.push(m); x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
  vm.createContext(x); vm.runInContext(lib + ";this.Ember=Ember;", x);
  const add = (title, keys, entry, type) => x.storyCards.push({ title, type: type || "character", keys, entry });
  add("Genesis Engine", "⚙script-switches⚙", "x", "settings");
  add("Ember Engine", "⚙ember-switch⚙", "Ember Engine: on\nMature rating confirmed: yes\nHeat: explicit", "settings");
  add("Current Scene", "Current Scene", "[Scene]\nPlayer: Izzy\nLocation: The Villa", "scene");
  add("Izzy", "Izzy", "Izzy. Age: 26.");
  add("Valentina Morelli", "Valentina, Val", "The Morelli Heir, a 25-year-old woman. Relationships: Chen Mei Lin (former lover)");
  add("Chen Mei Lin", "Mei Lin, Chen", "The Chen Heir, a 24-year-old woman. Relationships: Valentina Morelli (former lover)");
  add("Nico Ferraro", "Nico, Nicoletta", "A 26-year-old bodyguard.");
  return x;
}
const DAMAGED = `Ember Hearts
Adult characters (18+) in a romance. Edit freely; Ember keeps your changes. Limits are firm.

Chen Mei Lin
Nature: calculating, insatiable
Experience: experienced
Romance: You (flirting, drawn); cooling) (); curious) (); You (strangers (); Valentina Morelli (exes, cooling); Valentina Morelli (exes ()
Spark: cool
Curious about: wants to test the boundaries of her control
Limits: unknown
Secrets: unknown

Nico Ferraro
Nature: flirtatious|experienced
Experience: experienced
Romance: You (lovers, drawn); drawn) (); Valentina (lovers|drawn); You (flirting (); Valentina Morelli (lovers, drawn)
Spark: heated
Curious about: to be claimed
Limits: leaving your side
Secrets: desires Izzy, desires Izzy's dominance

Valentina Morelli
Nature: possessive, ruthless
Experience: experienced
Romance: You (lovers, in love); Nico (lovers|drawn); drawn) (); cooling) (); You (lovers (); Chen Mei Lin (exes, cooling); Nico Ferraro (lovers, drawn); Chen Mei Lin (exes ()
Spark: cool
Curious about: to be the only one he looks at
Limits: unknown
Secrets: wants to keep you away from rivals`;
const x = world();
x.Ember.Context("story"); x.Ember.Output("Valentina smiles."); // make the card
x.storyCards.find(c => c.title === "Ember Hearts").entry = DAMAGED;     // as the player's card now looks
x.Ember.Context("story"); x.Ember.Output("Valentina smiles."); x.Ember.Context("story"); x.Ember.Output("Nico watches.");
const e = x.storyCards.find(c => c.title === "Ember Hearts").entry;
const rom = n => ((e.split("\n\n").find(b => b.startsWith(n)) || "").match(/Romance: (.*)/) || [])[1];
ok(rom("Chen Mei Lin") === "You (flirting, drawn); Valentina Morelli (exes, cooling)", "Chen: " + rom("Chen Mei Lin"));
ok(rom("Nico Ferraro") === "You (lovers, drawn); Valentina Morelli (lovers, drawn)", "Nico: " + rom("Nico Ferraro"));
ok(rom("Valentina Morelli") === "You (lovers, in love); Nico Ferraro (lovers, drawn); Chen Mei Lin (exes, cooling)", "Valentina: " + rom("Valentina Morelli"));
ok(/Nature: flirtatious, experienced/.test(e), "'flirtatious|experienced' cleaned");
ok(!/\(\)|\(\s*;|[a-z]\) \(/.test(e), "no broken brackets left");
// edit the card again (as a player would): nothing breaks this time
x.storyCards.find(c => c.title === "Ember Hearts").entry = e.replace("Spark: heated", "Spark: burning");
x.Ember.Context("story"); x.Ember.Output("Nico watches."); 
const e2 = x.storyCards.find(c => c.title === "Ember Hearts").entry;
ok(/Spark: burning/.test(e2) && !/\(\)/.test(e2), "a player's edit is kept and nothing breaks");
ok(e2.split("Romance: ").length === e.split("Romance: ").length && /You \(lovers, drawn\); Valentina Morelli \(lovers, drawn\)/.test(e2), "romances survive a second read");
// Ember starting fresh (no saved state) on a story that already has a Hearts card keeps it
const y = world();
y.storyCards.push({ title: "Ember Hearts", type: "settings", keys: "⚙ember-hearts⚙", entry: DAMAGED });
y.Ember.Context("story"); y.Ember.Output("Valentina smiles."); y.Ember.Context("story");
const ey = y.storyCards.find(c => c.title === "Ember Hearts").entry;
ok(/Chen Mei Lin\nNature/.test(ey) && /Nico Ferraro\nNature/.test(ey) && /Valentina Morelli\nNature/.test(ey), "a fresh Ember keeps all three hearts from the card");
ok(/You \(flirting, drawn\); Valentina Morelli \(exes, cooling\)/.test(ey), "and repairs them");
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
