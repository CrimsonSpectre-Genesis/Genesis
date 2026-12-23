// Carnage Engine 1.0 tests (node test.js)
const fs = require("fs"), vm = require("vm"), path = require("path");
const lib = fs.readFileSync(path.join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const ZW = "\u200B";

function world(extra) {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: "" }); return x.storyCards.length; };
  vm.createContext(x);
  vm.runInContext(lib + (extra || "") + ";this.Carnage=Carnage;", x);
  return x;
}
const card = (x, t) => x.storyCards.find(c => c.title === t);
const C = (x, txt, t) => { x.info.actionCount = t; return x.Carnage.Context(txt).text; };
function setup(x) {
  x.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "\u2699script-switches\u2699", entry: "Genesis Engine" });
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "[Scene]\nPlayer: Ren\nLocation: The Gate" });
  x.storyCards.push({ title: "Ren", type: "character", keys: "Ren", entry: "Ren, 28, a ranger." });
  x.storyCards.push({ title: "Mara Vance", type: "character", keys: "Mara, Mara Vance", entry: "Mara Vance, 34, a sellsword." });
  x.storyCards.push({ title: "Tom", type: "character", keys: "Tom", entry: "Tom is a 14-year-old stable boy." });
}
function wake(x, extra) {
  const c = card(x, "Carnage Engine");
  c.entry = c.entry.replace("Carnage Engine: off", "Carnage Engine: on").replace("confirmed: no", "confirmed: yes");
  if (extra) c.entry = extra(c.entry);
}
const FIGHT = "The bandit lunges. Mara Vance parries and drives her sword into his chest, blood spraying across the snow. Tom screams from the wagon.";
const CALM = "The road is quiet. Snow falls on the pines and the wagon creaks along.";
const BLAST = "Your spell twists out of control. The backlash erupts into a blinding explosion that levels the village and leaves a smoking crater.";

// 1. waits and gates, like Ember
let x = world();
C(x, FIGHT, 1); ok(/Waiting: Carnage needs a Genesis script/.test(card(x, "Carnage Engine").entry), "waits without Genesis");
setup(x);
C(x, FIGHT, 2); ok(/Asleep: set Carnage Engine to on/.test(card(x, "Carnage Engine").entry), "off by default");
card(x, "Carnage Engine").entry = card(x, "Carnage Engine").entry.replace("Carnage Engine: off", "Carnage Engine: on");
let out = C(x, FIGHT, 3); ok(/confirm the Mature/.test(card(x, "Carnage Engine").entry) && !/\[Carnage/.test(out), "needs the Mature confirmation, adds nothing before it");
card(x, "Carnage Engine").entry = card(x, "Carnage Engine").entry.replace("confirmed: no", "confirmed: yes");
ok(/Intensity: brutal/.test(card(x, "Carnage Engine").entry) && /Style: cinematic/.test(card(x, "Carnage Engine").entry) && /Named deaths: story decides/.test(card(x, "Carnage Engine").entry), "defaults: brutal, cinematic, story decides");

// 2. a normal violent turn gets the note (typed turn: no hidden update)
x.Carnage.Input("> You draw your bow.");
out = C(x, FIGHT, 4);
ok(/\[Carnage:/.test(out) && /bones break/.test(out) && /cinematic/.test(out), "violent turn: brutal + cinematic note");
ok(/Tom is under 18: keep any harm to them brief and off-page/.test(out) === false, "Tom not yet known as a minor from tags (card check comes from tags or card use)");
ok(/Never sexual violence/.test(out) && /Named characters can die when the story makes it so/.test(out), "safeguard and named deaths lines");
ok(!/WOUND UPDATE/.test(out), "no hidden update on a typed turn");
ok(out.indexOf("[Carnage") > out.length - 1600, "note sits near the end of the context");
x.Carnage.Output("You loose an arrow.");

// 3. calm story: no note
out = C(x, CALM + " " + CALM + " " + CALM, 5);
ok(!/\[Carnage:/.test(out.replace(/\[Carnage: The violence is over[^\]]*\]/, "")), "calm turn: no violence note");
ok(/The violence is over/.test(out), "aftermath note once the violence stops");
out = C(x, CALM, 6); ok(!/aftermath/.test(out), "aftermath shown only once");

// 4. hidden update on a Continue, primed with a finished-tag start
out = C(x, FIGHT, 7);
ok(/WOUND UPDATE/.test(out) && /##You\|condition\|none##\n##Mara Vance\|condition\|$/.test(out), "hidden update on a Continue: a finished tag, then the latest named character's tag begun");
let r = x.Carnage.Output("bleeding##\n##Mara Vance|wound+|deep cut on the left arm, serious##\n##Tom|age|14##\n##Tom|wound+|bruised ribs, minor##\n##bandits|wound+|everything##");
ok(r.text === ZW, "hidden turn shows nothing");
let w = card(x, "Carnage Wounds").entry;
ok(/\nMara Vance\nWounds: deep cut on the left arm \(serious\)\nCondition: bleeding/.test(w), "wound and condition written under the card's name");
ok(!/\nTom\n/.test(w) && !/bandits/i.test(w), "minor and nameless groups kept off the card");
out = C(x, FIGHT, 8);
ok(/Tom is under 18: keep any harm to them brief and off-page, never graphic/.test(out), "minor note once known");
ok(/Wounds: Mara Vance deep cut on the left arm \(serious\) \(bleeding\)/.test(out), "present wounded listed in the note");

// 5. intensity, style and commands
r = x.Carnage.Input("/carnage intensity | graphic /carnage style | realistic");
ok(r.text === ZW, "commands only: invisible action");
out = C(x, FIGHT, 9);
ok(/full, vivid, graphic detail/.test(out) && /realistic and clinical/.test(out), "graphic + realistic note");
ok(/Intensity: graphic/.test(card(x, "Carnage Engine").entry) && /Style: realistic/.test(card(x, "Carnage Engine").entry), "card shows the new settings");
x.Carnage.Output("..."); 
x.Carnage.Input("/carnage Ren | wound+ | arrow in the shoulder (critical)");
w = card(x, "Carnage Wounds").entry;
ok(/\nYou\nWounds: arrow in the shoulder \(critical\)/.test(w), "player's own name counts as You");
x.Carnage.Input("/carnage Mara | scar+ | burn across the cheek");
x.Carnage.Input("/carnage Mara | condition- | bleeding");
w = card(x, "Carnage Wounds").entry;
ok(/Scars: burn across the cheek/.test(w) && /Mara Vance\nWounds: deep cut on the left arm \(serious\)\nCondition: none/.test(w), "scar added, condition removed");

// 6. healing over time: critical -> serious -> healing -> scar
let t = 10;
for (; t < 10 + 15 * 4; t++) { x.info.actionCount = t; x.Carnage.Input("> You rest."); C(x, CALM, t); x.Carnage.Output("Time passes."); }
w = card(x, "Carnage Wounds").entry;
ok(!/arrow in the shoulder \(/.test(w) && /scar from arrow in the shoulder/.test(w), "a critical wound heals step by step and leaves a scar: " + w.replace(/\n/g, " | "));
ok(/scar from deep cut on the left arm/.test(w), "the serious cut also scarred");

// 7. player edits kept
let wc = card(x, "Carnage Wounds");
wc.entry = wc.entry.replace(/You\nWounds: none/, "You\nWounds: lost two fingers (maimed)");
C(x, CALM, t++);
ok(/lost two fingers \(maimed\)/.test(card(x, "Carnage Wounds").entry), "player's edit kept");
for (let i = 0; i < 80; i++, t++) C(x, CALM, t);
ok(/lost two fingers \(maimed\)/.test(card(x, "Carnage Wounds").entry), "maimed never heals");

// 8. catastrophe scale, /fade, torture, Valor
x.Carnage.Input("> You cast the spell.");
out = C(x, BLAST, t++);
ok(/This is a catastrophe/.test(out), "catastrophe note for a magic backlash");
x.Carnage.Output("...");
x.Carnage.Input("/fade");
out = C(x, FIGHT, t++);
ok(/Tone this down for now/.test(out) && !/graphic detail:/.test(out), "/fade tones the scene down");
x.Carnage.Output("...");
for (let i = 0; i < 5; i++) C(x, CALM, t++);
x.Carnage.Input("> You interrogate the prisoner, the thumbscrews ready.");
out = C(x, "The prisoner is bound to the chair. Blood drips from his lip.", t++);
ok(/Follow the player's lead/.test(out), "torture: the player sets the pace");
x.Carnage.Output("...");
x.storyCards.push({ title: "Void Strike", type: "move", keys: "Void Strike", entry: "Void Strike: your combo." });
x.Carnage.Input("> You use Void Strike on the bandits.");
out = C(x, FIGHT, t++);
ok(/When a named move lands/.test(out), "Valor move named: lands at this intensity");
x.Carnage.Output("...");

// 9. stays out of Genesis's and Ember's hidden turns; strips stray tags
const g = "story\n[TRACKER UPDATE - not part of the story]\n@@Scene|loc|";
ok(C(x, g, t++) === g, "skips a Genesis update turn");
const e = "story\n[HEART UPDATE - not part of the story]\n%%Mara|spark|";
ok(C(x, e, t++) === e, "skips an Ember update turn");
r = x.Carnage.Output("He falls. ##Mara|condition|tired##");
ok(r.text === "He falls. ", "stray ## tag stripped from story text");
r = x.Carnage.Output("A %%Mara|spark|warm%% tag");
ok(/%%Mara\|spark\|warm%%/.test(r.text), "leaves Ember's %% tags alone");

// 10. named deaths: protected
let y = world(); setup(y); C(y, FIGHT, 1);
wake(y, s => s.replace("Named deaths: story decides", "Named deaths: protected"));
y.Carnage.Input("> You fight."); out = C(y, FIGHT, 2);
ok(/never killed unless the player clearly chooses it/.test(out), "protected deaths line");

// 11. player under 18 switches Carnage off
let z = world(); setup(z); C(z, FIGHT, 1); wake(z);
card(z, "Ren").entry = "Ren is a 16 year old squire.";
out = C(z, FIGHT, 2);
ok(/player character appears to be under 18/.test(card(z, "Carnage Engine").entry) && !/\[Carnage/.test(out), "player under 18: off");

// 12. Genesis Commands section
ok(x.state.genesisCommands && x.state.genesisCommands.carnage && x.state.genesisCommands.carnage.lines.length >= 6, "Carnage section for the Genesis Commands card");

// 13. failed hidden update retries in 2 turns
let q = world(); setup(q); C(q, FIGHT, 1); wake(q);
out = C(q, FIGHT, 5); ok(/WOUND UPDATE/.test(out), "first update after violence appears");
q.Carnage.Output("The fight goes on and on with no tags at all.");
out = C(q, FIGHT, 6); ok(!/WOUND UPDATE/.test(out), "no update right away after an empty one");
out = C(q, FIGHT, 7); ok(/WOUND UPDATE/.test(out), "retried two turns later");

// 13a. a setting command keeps the rest of the action
let kc = world(); setup(kc); C(kc, FIGHT, 1); wake(kc);
r = kc.Carnage.Input("/carnage intensity | graphic You drive your knife up under the orc's jaw.");
ok(r.text.trim() === "You drive your knife up under the orc's jaw." , "setting command keeps the action");
C(kc, FIGHT, 2); ok(/Intensity: graphic/.test(card(kc, "Carnage Engine").entry), "and still sets the intensity");

// 13b. live playtest cases: the AI carries on from the begun tag, with or without the ## marks
let lv = world(); setup(lv); C(lv, FIGHT, 1); wake(lv);
out = C(lv, FIGHT, 5); ok(/Example:\n##You\|condition\|bleeding, limping##/.test(out), "update shows an example");
lv.Carnage.Output("Mara Vance|wound+|two fingers severed, maimed\nYou|wound+|cracked ribs, serious\nYou|condition|struggling to breathe\n\nThe orcs regroup at the gate.");
// and the live 27th-turn case: one answer to the open tag, then story
let lw = world(); setup(lw); C(lw, FIGHT, 1); wake(lw); C(lw, FIGHT, 5);
lw.Carnage.Output(" missing two fingers, bleeding\n\nThe orcs regroup at the gate.");
ok(/Mara Vance\nWounds: none\nCondition: missing two fingers, bleeding/.test(card(lw, "Carnage Wounds").entry), "a one-line answer to the open tag is a real update");
w = card(lv, "Carnage Wounds").entry;
ok(/Mara Vance\nWounds: two fingers severed \(maimed\)/.test(w) && /You\nWounds: cracked ribs \(serious\)\nCondition: struggling to breathe/.test(w), "tag lines without ## are read; story after them ignored");
out = C(lv, FIGHT, 6); ok(!/WOUND UPDATE/.test(out), "a real update counts as done");
out = C(lv, FIGHT, 14); ok(/##You\|condition\|struggling to breathe##\n##Mara Vance\|condition\|$/.test(out), "the finished primer tag repeats the player's current condition");
lv.Carnage.Output("The orcs regroup at the gate and Mara curses. They charge again.");
ok(/Condition: struggling to breathe/.test(card(lv, "Carnage Wounds").entry), "a story-only reply changes nothing");
out = C(lv, FIGHT, 15); ok(!/WOUND UPDATE/.test(out), "and is retried later, not at once");

// 13c. a name from the update's example, not in the story and with no card, is ignored
let ex = world(); setup(ex); C(ex, FIGHT, 1); wake(ex); C(ex, FIGHT, 5);
ex.Carnage.Output("bleeding##\n##Kai|condition|bleeding, limping##\n##Mara Vance|wound+|gash to the thigh, serious##");
w = card(ex, "Carnage Wounds").entry;
ok(!/\nKai\n/.test(w) && /Mara Vance\nWounds: gash to the thigh \(serious\)/.test(w), "example name ignored, real character kept");
ex.Carnage.Input("/carnage Kai | wound+ | cut hand, minor");
ok(/\nKai\n/.test(card(ex, "Carnage Wounds").entry), "a typed command is trusted");

// 14. speed with 1,000 character cards
let s = world(); setup(s); C(s, FIGHT, 1); wake(s);
for (let i = 0; i < 1000; i++) s.storyCards.push({ title: "Guard " + i, type: "character", keys: "Guard " + i, entry: "Guard " + i + ", 30, a soldier." });
for (let i = 0; i < 40; i++) s.Carnage.Input("##Guard " + i + "|wound+|cut##");
let worst = 0;
for (let i = 0; i < 20; i++) {
  s.Carnage.Input("> You swing.");
  const a = process.hrtime.bigint(); C(s, FIGHT + " Guard 3 falls.", 10 + i); s.Carnage.Output("Steel rings."); const ms = Number(process.hrtime.bigint() - a) / 1e6;
  worst = Math.max(worst, ms);
}
ok(worst < 150, "fast with 1,000 cards (slowest turn " + worst.toFixed(1) + " ms)");

// 1.0.1: a scenario's pause marker (an ending or its Retry): no hidden turn, text untouched, marker stripped; and "The ..." cards
{
  const x = world(); setup(x); x.Carnage.Input("> hi"); C(x, CALM, 1); wake(x);
  let hidden = 0;
  for (let t = 2; t < 40; t++) { const c = C(x, FIGHT, t); if (x.state.carnage.carnageTurn) hidden++; x.Carnage.Output("Steel rings."); }
  ok(hidden > 0, "hidden wound turns happen normally (" + hidden + ")");
  let bad = 0;
  for (let t = 40; t < 80; t++) {
    const c = C(x, "\u2063de:pause\u2063\n" + FIGHT, t);
    if (x.state.carnage.carnageTurn || /\u2063|\[WOUND UPDATE|\[Carnage:/.test(c)) bad++;
    const o = x.Carnage.Output("\u2063de:pause\u2063\n\n\nTHE END").text;
    if (o !== "\n\nTHE END") bad++;
  }
  ok(bad === 0, "paused: no hidden turn, no notes, text untouched, marker stripped (" + bad + ")");
}
console.log(fails ? fails + " FAILED" : "ALL PASS");
process.exit(fails ? 1 : 0);
