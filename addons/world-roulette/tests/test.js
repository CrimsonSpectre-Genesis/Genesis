// World Roulette 1.4 with Genesis Beta 1.2 (and Ember) above it (node test.js)
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = process.env.REPO || path.join(__dirname, "../../..");
const glib = fs.readFileSync(path.join(root, "beta/library.js"), "utf8");
const elib = fs.readFileSync(path.join(root, "addons/ember/library.js"), "utf8");
const wlib = fs.readFileSync(path.join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
function world(withEmber) {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return 1; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(glib + ";this.GI=TrackerInput;this.GC=TrackerContext;this.GO=TrackerOutput;", x);
  vm.runInContext(elib + ";this.E=Ember;", x);
  vm.runInContext(wlib + ";this.W=WorldRoulette;", x);
  x.ember = !!withEmber;
  x.storyCards.push({ title: "World Roulette", type: "settings", keys: "World Roulette", entry: "Current world: The Kingdom of Ever-After\nDisruption: Peak" });
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Sam\nLocation: the Emporium\nParty: Puss in Boots" });
  x.storyCards.push({ title: "Tilly", type: "character", keys: "Tilly", entry: "The talking cash register." });
  x.storyCards.push({ title: "Sam", type: "character", keys: "Sam", entry: "Sam, 28, the shopkeeper." });
  x.storyCards.push({ title: "Elena", type: "character", keys: "Elena", entry: "Elena, a 30-year-old merchant who flirts with Sam." });
  return x;
}
const story = "The Bell tolls over Ever-After. Elena kisses you slowly behind the counter.";
function turn(x, input, reply, out) {
  x.info.actionCount++;
  const I = t => x.W.Input(x.ember ? x.E.Input(x.GI(t).text).text : x.GI(t).text).text;
  const C = t => x.W.Context(x.ember ? x.E.Context(x.GC(t).text).text : x.GC(t).text).text;
  const O = t => x.W.Output(x.ember ? x.E.Output(x.GO(t).text).text : x.GO(t).text).text;
  if (input !== null) I(input);
  const c = C("Plot...\n" + story + "\n> " + (input || ""));
  const g = /\[TRACKER UPDATE/.test(c), e = /\[HEART UPDATE/.test(c), w = /\[WORLD UPDATE/.test(c);
  const o = O(out !== undefined && !g && !e && !w ? out : reply !== undefined && !w ? reply : g ? "the Emporium@@" : e ? "30%%\n%%Elena|spark|warm%%" : w ? "Gearholm##\n##tech|steam engines, no magic##\n##money|brass cogs##\n##rulers|the Guild of Gears##\n##catalogue|a brass-bound ledger with ticking gears##\n##shop|a riveted brass workshop with porthole windows##" : "Tilly sighs.");
  x.history.push({ text: o });
  return { c, o, hidden: g || e || w, g, e, w };
}
const R = x => x.state.roulette;
const card = (x, t) => x.storyCards.find(c => c.title === t);
const toll = c => (c.match(/toll (\d) of 3/) || [])[1];

// 1. starts at Peak: tolls 1, 2, and the jump on the 3rd toll itself
let x = world(), log = [];
for (let i = 0; i < 6; i++) { const r = turn(x, "> You look around."); log.push(r.hidden ? (r.w ? "W" : "H") : toll(r.c) || (/brand-new world/.test(r.c) ? "J" : ".")); }
console.log("  turns: " + log.join(" "));
ok(log.filter(v => v !== "H").slice(0, 3).join("") === "12J", "toll 1, 2, then the jump on the third toll");
ok(R(x).world !== "The Kingdom of Ever-After" && R(x).stage === 0 && R(x).visited.includes("The Kingdom of Ever-After"), "new world at Calm; Ever-After in Worlds visited: " + R(x).world);
ok(/Location: the Emporium/.test(card(x, "Current Scene").entry) && /Party: none/.test(card(x, "Current Scene").entry), "Current Scene: the Emporium, nobody from the old world follows");
const wc = card(x, "World Roulette");
ok(wc.keys === "⚙world-roulette⚙" && /Current world: /.test(wc.entry) && /Disruption: Calm/.test(wc.entry), "card updated, never triggers");
ok(card(x, "World Roulette") && !x.logs.some(l => /World Roulette/.test(l) && /removed|dropped/i.test(l)), "Genesis Core keeps the settings card");
const cmds = card(x, "Genesis Commands");
ok(cmds && /World Roulette/.test(cmds.entry) && /\/bell/.test(cmds.entry), "World Roulette section on the Genesis Commands card");

// 2. Genesis's hidden turn: no note, no toll
x = world(); turn(x, "> hi");
const r2 = turn(x, "/update");
ok(r2.g && !/World Roulette:/.test(r2.c.slice(-1500)), "no note on Genesis's hidden turn");
ok(toll(turn(x, "> wait").c) === "2", "hidden turn did not use up a toll");

// 3. with Ember (Genesis, Ember, World Roulette): Ember's hidden turn is skipped too
x = world(true); turn(x, "> hi");
const sw = card(x, "Ember Engine"); sw.entry = sw.entry.replace("Ember Engine: off", "Ember Engine: on").replace("confirmed: no", "confirmed: yes");
const r3 = turn(x, "/ember");
ok(r3.e && !/World Roulette:/.test(r3.c.slice(-1500)), "no note on Ember's hidden turn");
let seq = []; for (let i = 0; i < 4; i++) { const r = turn(x, "> wait"); seq.push(r.hidden ? "H" : toll(r.c) || (/brand-new world/.test(r.c) ? "J" : ".")); }
ok(seq.filter(v => v !== "H").slice(0, 2).join("") === "2J" || seq.filter(v => v !== "H").slice(0, 2).join("") === "23", "Bell keeps counting after Ember's turn: " + seq.join(" "));

// 4. commands
x = world(); turn(x, "> hi");
ok(x.W.Input(x.GI("/disruption calm").text).text === "​", "command alone sends an invisible character");
x.info.actionCount++; x.W.Context(x.GC("Plot...\n> ").text); x.history.push({ text: "a" });
ok(R(x).stage === 0, "/disruption calm");
turn(x, "/disruption up You wave."); ok(R(x).stage === 1, "/disruption up");
turn(x, "/disruption down"); ok(R(x).stage === 0, "/disruption down");
turn(x, "/disruption unstable"); const r4 = turn(x, "> You wait.");
ok(R(x).stage === 3 && /the Auditors have arrived/.test(r4.c), "/disruption unstable: the Auditors arrive in the note");
const before = R(x).world; const r5 = turn(x, "/bell");
ok(R(x).world !== before && /brand-new world/.test(r5.c), "/bell: the shop jumps on this turn");

// 4b. Unstable/Critical: a line at the very end asks the AI to show the Auditors, until the story does; the world idea stays in every note
x = world(); for (let i = 0; i < 5; i++) turn(x, "> wait");     // jumped, now Calm in a new world
const idea = x.state.roulette.arrivalIdea;
let rn = turn(x, "> wait");
ok(rn.c.includes("This world: " + idea), "the world idea is repeated in a later turn's note");
rn = turn(x, "/disruption unstable", "Snow falls on the longships.");
ok(/\[In this reply: the Auditors arrive[^\]]*\]\s*$/.test(rn.c), "Unstable: 'show the Auditors' line at the very end");
rn = turn(x, "> wait", "Three grey-coated figures with ledgers watch the door.");
ok(/In this reply: the Auditors arrive/.test(rn.c), "still asked while the story hasn't shown them");
rn = turn(x, "> wait");
ok(!/In this reply/.test(rn.c) && /Auditors have arrived/.test(rn.c), "stops once the story shows them");
rn = turn(x, "/disruption up", "Nothing much happens.");
while (rn.hidden) rn = turn(x, "> wait", "Nothing much happens.");
const rc = turn(x, "> wait", "Tilly glares at the Auditors outside."); while (rc.hidden) break;
ok(/In this reply: the Auditors close in/.test(rc.c) || rc.hidden, "Critical: a mere mention of the Auditors doesn't end the request");
ok(/In this reply: the Auditors close in/.test(rn.c), "Critical: 'close in' line" + (rn.hidden ? " (hidden turn)" : "") + " stage " + x.state.roulette.stage + " show " + x.state.roulette.showStage);
for (let i = 0; i < 4; i++) turn(x, "> wait", "Nothing."); rn = turn(x, "> wait"); while (rn.hidden) rn = turn(x, "> wait");
ok(!/In this reply/.test(rn.c), "gives up after 3 turns if the story never shows them");
const x0 = world(); const r0 = turn(x0, "> hi");
ok(r0.c.includes("This world: The Kingdom of Ever-After"), "the author's starting world is named in the note");

// 5. 1.5: sales. Every sale counts toward the quota; damaging ones raise Disruption; the quota rings the Bell
x = world(); for (let i = 0; i < 4; i++) turn(x, "> wait");       // jumped: Calm, quota 3
ok(R(x).quota === 3 && R(x).sales === 0 && R(x).stage === 0, "a new world: Calm, quota 3");
let rs = turn(x, "> You sell a loaf of bread.", undefined, "Old Bess pays two coppers for the bread.\n##sale|a loaf of bread|safe##");
ok(R(x).sales === 1 && R(x).stage === 0 && !/##/.test(x.history[x.history.length - 1].text), "a safe sale counts and leaves Disruption alone; the tag is removed");
ok(/If anyone buys something from the shop in your reply, end the reply with one tag for each different item sold, with how many/.test(rs.c), "the note asks the AI to tag sales");
turn(x, "> wait", undefined, "The duke buys a flamethrower.\n##sale|a flamethrower|severe##");
ok(R(x).sales === 2 && R(x).stage === 2, "a severe sale: +2 stages");
turn(x, "> wait", undefined, "A farmer buys a tractor. ##sale|a tractor|mild##");
ok(R(x).sales === 3 && R(x).stage === 3, "a mild sale: +1 stage");
const q1 = turn(x, "> wait");
ok(R(x).ringing && R(x).bellWhy === "quota" && /has met its sales quota for this world, and the Closing Bell is ringing \(toll 1 of 3\)/.test(q1.c), "the quota met: the Bell rings (toll 1)");
turn(x, "> wait", undefined, "Someone sells it back. ##sale|the flamethrower|buyback##");
ok(R(x).stage === 2 && R(x).ringing, "a buy-back lowers Disruption by one; the quota Bell keeps ringing");
let qj = turn(x, "> wait"); if (!/brand-new world/.test(qj.c)) qj = turn(x, "> wait");
ok(/brand-new world/.test(qj.c) && R(x).met === 1 && R(x).quota === 4 && /delighted: the shop met its sales quota/.test(qj.c) && /quota for this world is 4 sales/.test(qj.c), "the jump: quota met (1), next quota 4");
ok(/Sales quota: 0 of 4 sales in this world\nQuotas met: 1/.test(card(x, "World Roulette").entry), "the card shows the quota");
// a missed quota: Peak first
turn(x, "/disruption peak"); for (let i = 0; i < 4 && R(x).quotaResult !== "missed"; i++) turn(x, "> wait");
ok(R(x).quotaResult === "missed" && R(x).strikes === 1 && R(x).early, "Peak before the quota: missed, strike 1, the Auditors come early");
const se = turn(x, "/disruption stirring");
ok(/Auditors are already here, watching the shop: it is behind on its quotas/.test(se.c), "after a miss, the Auditors are already there at Stirring");
const missWorld = y => { turn(y, "/disruption peak"); const d = R(y).worldsDone; for (let i = 0; i < 6 && R(y).worldsDone === d; i++) turn(y, "> wait"); };
missWorld(x); ok(R(x).strikes === 2 && !R(x).repo, "two misses in a row");
missWorld(x);
ok(R(x).repo && R(x).strikes === 0, "three misses in a row: the Auditors come to repossess");
const rp = turn(x, "/disruption unstable");
ok(/they have come to repossess the shop/.test(rp.c), "the repossession note");
turn(x, "/sale mild"); ok(R(x).sales === 1 && R(x).stage === 4, "/sale mild counts by hand");
// Peak stops ringing if Disruption drops (when the quota isn't met)
x = world(); for (let i = 0; i < 4; i++) turn(x, "> wait");
turn(x, "/disruption peak"); turn(x, "> wait"); ok(R(x).ringing && R(x).bellWhy === "peak", "Peak rings the Bell");
turn(x, "/disruption down"); ok(!R(x).ringing, "dropping below Peak stops it");
c5 = card(x, "World Roulette"); c5.entry = c5.entry.replace(/Disruption: \w+/, "Disruption: Critical"); turn(x, "> wait");
ok(R(x).stage === 4, "stage edited on the card");
c5 = card(x, "World Roulette"); c5.entry = c5.entry.replace("World Roulette: on", "World Roulette: off");
const r6 = turn(x, "> wait"); ok(!/World Roulette:/.test(r6.c) && R(x).on === false, "switched off from the card: no note");

// 6. no repeats until all 50 are used
x = world(); const seen = new Set(); let repeats = 0;
for (let j = 0; j < 50; j++) { turn(x, "/bell"); turn(x, "> wait"); if (seen.has(R(x).world)) repeats++; seen.add(R(x).world); }
ok(repeats === 0 && seen.size === 50, "50 jumps, no repeats (" + seen.size + ")");

// 7. Retry: same turn again gives no extra toll
x = world(); turn(x, "> hi");
const t0 = R(x).tolls; x.W.Context(x.GC("Plot...\n> again").text);
ok(R(x).tolls === t0, "Retry does not toll again");
ok(!x.logs.some(l => /error/i.test(l)), "no errors " + x.logs.filter(l => /error/i.test(l)).join("|"));
// 8. World Roulette 1.1: the "Current World" card
x = world(); let seq8 = [];
x.storyCards.push({ title: "The Catalogue", type: "equipment", keys: "Catalogue", entry: "The player's ordering tablet.\nCurrent form: a gilt-edged fairy-tale order book.\n\n[Forge]\nOwner: the player" });
let jumpNote8 = "";
for (let i = 0; i < 8; i++) { const r = turn(x, null); if (/brand-new world/.test(r.c)) jumpNote8 = r.c; seq8.push(r.w ? "W" : r.hidden ? "H" : toll(r.c) || (/brand-new world/.test(r.c) ? "J" : ".")); }
console.log("  turns: " + seq8.join(" "));
const wcard = card(x, "Current World");
ok(seq8.includes("W") && seq8.indexOf("W") > seq8.indexOf("J"), "one hidden world-details turn after the jump");
ok(!/[HW][HW]/.test(seq8.join("")), "never two hidden turns in a row");
ok(wcard && wcard.type === "lore" && /Name: Gearholm/.test(wcard.entry) && /Technology and magic: steam engines, no magic/.test(wcard.entry) && /Money: brass cogs/.test(wcard.entry) && /Who's in charge: the Guild of Gears/.test(wcard.entry), "Current World card filled in");
const cat8 = card(x, "The Catalogue").entry;
ok(/The Catalogue here: a brass-bound ledger with ticking gears/.test(wcard.entry), "Current World card: what the Catalogue looks like here");
ok(/^Current form: a brass-bound ledger with ticking gears\.$/m.test(cat8) && cat8.match(/Current form/g).length === 1 && /Current form[^\n]*\n(Sales quota[^\n]*\n)?\n\[Forge\]/.test(cat8), "the Catalogue card's form changes, above its [Forge] block");
ok(/The Catalogue, the player's ordering tablet, has changed its form/.test(jumpNote8), "the arrival note says the Catalogue changed form");
ok(/The shop here: a riveted brass workshop with porthole windows/.test(wcard.entry), "Current World card: what the shop looks like here");
ok(/reshaped itself completely to fit this world's own look and style[^.]*nothing like it did in The Kingdom of Ever-After/.test(jumpNote8), "the arrival note: the shop looks nothing like the old world's");
ok(wcard && /^Gearholm, this world, here$/.test(wcard.keys), "card keys: the world's name, this world, here");
ok(seq8.filter(v => v === "W").length === 1, "only one world-details turn per world");
const rn8 = turn(x, "> You look around.");
ok(rn8.c.includes("The shop looks like it belongs in this world: a riveted brass workshop with porthole windows."), "every turn: the shop's look in this world");
ok(rn8.c.includes("This world: Gearholm, ") && rn8.c.includes("Money: brass cogs") && rn8.c.includes("except what the shop sells"), "the note names the world, its money, and 'nothing from other worlds'");
{ let re = turn(x, "> wait", "A woman called Elara buys a lamp. ##money|stray## "); while (re.hidden) re = turn(x, "> wait", "A woman called Elara buys a lamp. ##money|stray## "); }
ok(/Familiar Names spotted: Elara/.test(card(x, "Current World").entry), "Familiar Names spotted: Elara");
ok(!/##/.test(x.history[x.history.length - 1].text), "stray tags removed from the story");
// a reply with only the name and money gets one more try later
x = world(); { let fake = 0; const origO = null; }
for (let i = 0; i < 3; i++) turn(x, null);          // tolls and jump
let tries = 0, k = 0;
while (k++ < 12) { const r = turn(x, null, undefined); if (r.w) tries++; }
ok(tries === 1, "full answer: one world-details turn");
x = world(); for (let i = 0; i < 3; i++) turn(x, null);
let partial = 0; k = 0;
while (k++ < 14) {
  x.info.actionCount++;
  const c = x.W.Context(x.GC("Plot...\nThe shop sits in the clouds.\n> ").text).text;
  const w = /\[WORLD UPDATE/.test(c), g = /\[TRACKER UPDATE/.test(c);
  const o = x.W.Output(x.GO(w ? "Windward##\n##money|glass orbs##" : g ? "the Emporium@@" : "Wind howls.").text).text;
  x.history.push({ text: o }); if (w) partial++;
}
ok(partial === 2 && /Name: Windward/.test(card(x, "Current World").entry), "partial answer: a second world-details turn, then it stops");

// typed turns never take the world-details turn
x = world(); for (let i = 0; i < 3; i++) turn(x, "> wait"); const rj = turn(x, "> wait");
const rt = turn(x, "> You open the shop."); ok(!rt.w, "a typed turn is never the world-details turn");
// the author's starting card is read and kept
x = world(); x.storyCards.push({ title: "Current World", type: "lore", keys: "Ever-After, this world, here", entry: "[Current World]\nName: the Kingdom of Ever-After\nIdea: a fairy-tale kingdom where every story lives side by side\nTechnology and magic: fairy-tale magic, no technology except the shop's goods\nMoney: gold coins (now worthless)\nWho's in charge: nobody right now\nDisruption: Peak\nFamiliar Names spotted: none yet" });
const r9 = turn(x, "> hi");
ok(r9.c.includes("This world: the Kingdom of Ever-After") && r9.c.includes("Money: gold coins"), "author's Current World card read at the start");
ok(!r9.w, "no world-details turn for the starting world");
// with Ember: Genesis, Ember, World Roulette never take hidden turns back to back
x = world(true); turn(x, "> hi"); { const s2 = card(x, "Ember Engine"); s2.entry = s2.entry.replace("Ember Engine: off", "Ember Engine: on").replace("confirmed: no", "confirmed: yes"); }
let seq9 = ""; for (let i = 0; i < 40; i++) { const r = turn(x, null); seq9 += r.w ? "W" : r.g ? "G" : r.e ? "E" : "."; }
console.log("  with Ember: " + seq9);
ok(/W/.test(seq9) && !/[GEW][GEW]/.test(seq9), "Genesis, Ember and World Roulette never back to back");
ok(!x.logs.some(l => /error/i.test(l)), "no errors " + x.logs.filter(l => /error/i.test(l)).join("|"));

// 9. World Roulette 1.2: the bedroom rule
x = world();
x.storyCards.push({ title: "Humpty Dumpty", type: "character", keys: "Humpty, Humpty Dumpty", entry: "A nervous egg.\n\n[Status]\nLocation: under the Emporium's counter\nMood: terrified" });
x.storyCards.push({ title: "Puss in Boots", type: "character", keys: "Puss, Puss in Boots", entry: "A swashbuckling cat.\n\n[Status]\nLocation: the castle steps\nMood: triumphant" });
x.storyCards.push({ title: "Pinocchio", type: "character", keys: "Pinocchio", entry: "A puppet.\n\n[Status]\nLocation: outside the Emporium\nMood: nervous" });
x.storyCards.push({ title: "Mortise", type: "character", keys: "Mortise", entry: "The workbench.\n\n[Status]\nLocation: the Emporium" });
x.storyCards.push({ title: "The Bedroom", type: "location", keys: "bedroom, back room, private room, the player's room", entry: "The player's private bedroom." });
x.storyCards.find(c => c.title === "Elena").entry = "Elena, a 30-year-old merchant.\n\n[Status]\nLocation: the player's bedroom\nMood: curious";
let peak = turn(x, "> wait");
ok(/Only those inside the player's bedroom/.test(peak.c), "at Peak the Bell note reminds: only the bedroom travels");
turn(x, "> You grab Puss in Boots and pull him through the door into the bedroom.", "Puss in Boots tumbles into the bedroom, protesting. Pinocchio refuses to go into the bedroom.");
x.Math = Object.create(Math); x.Math.random = () => 0.1;     // force "someone is sick" and the first traveller
vm.runInContext("Math = this.Math", x);
let rj9; for (let i = 0; i < 4; i++) { rj9 = turn(x, "> wait"); if (/brand-new world/.test(rj9.c)) break; }
const loc = t => (card(x, t).entry.match(/Location: ([^\n]*)/) || [])[1];
ok(/brand-new world/.test(rj9.c), "jumped");
ok(/Elena and Puss in Boots came along|Puss in Boots and Elena came along/.test(rj9.c), "arrival note names the travellers (Genesis location + the story line)");
ok(loc("Elena") === "the Bedroom" && loc("Puss in Boots") === "the Bedroom", "travellers' Location: the Bedroom");
ok(/^left behind in The Kingdom of Ever-After$/.test(loc("Humpty Dumpty")) && /^left behind/.test(loc("Pinocchio")), "the egg under the counter and the puppet who refused are left behind");
ok(loc("Mortise") === "the Emporium", "Mortise is part of the shop: untouched");
ok(/Party: (Elena, Puss in Boots|Puss in Boots, Elena)/.test(card(x, "Current Scene").entry) && /Location: the Bedroom/.test(card(x, "Current Scene").entry), "Current Scene: travellers in the party, in the Bedroom");
ok(/dizzy and disoriented; the player is sick/.test(rj9.c) && /Tilly and Mortise[^.]*unaffected/.test(rj9.c), "dizzy, someone sick (forced), Tilly and Mortise unaffected");
ok(/\[In this reply: the jump\. The only ones present in the new world are the player, (Elena, Puss in Boots|Puss in Boots, Elena), Tilly and Mortise\.[^\]]*Humpty Dumpty[^\]]*NOT here[^\]]*\]\s*$/.test(rj9.c), "arrival line at the very end names who stayed behind");
// the live-test case: the bedroom paragraph several turns back, a hidden turn in between, "bed" not "bedroom" in the sentence with the name
{
  const y = world();
  y.storyCards.push({ title: "Humpty Dumpty", type: "character", keys: "Humpty, Humpty Dumpty", entry: "A nervous egg.\n\n[Status]\nLocation: under the Emporium's counter" });
  turn(y, "> You carry Humpty Dumpty through the door behind the counter into your bedroom.", "The bedroom welcomes you with gingerbread furniture. \"I'm being kidnapped!\" Humpty wails as you deposit him onto the bed.\n\nBehind you, the door stands open.");
  turn(y, null, "The Bell tolls again."); turn(y, "/update"); let rj; for (let i = 0; i < 4; i++) { rj = turn(y, null); if (/brand-new world/.test(rj.c)) break; }
  ok(/Location: the Bedroom/.test(card(y, "Humpty Dumpty").entry), "Humpty carried into the bedroom 3 turns earlier still travels");
}
// "The" in a name doesn't count as a mention: "The bedroom walls thrum" doesn't bring The Little Mermaid along
{
  const y = world();
  y.storyCards.push({ title: "The Little Mermaid", type: "character", keys: "mermaid", entry: "A mermaid.\n\n[Status]\nLocation: the Emporium" });
  y.storyCards.push({ title: "Humpty Dumpty", type: "character", keys: "Humpty", entry: "An egg.\n\n[Status]\nLocation: under the counter" });
  y.history.push({ text: "You carry Humpty Dumpty into your bedroom and set him on the bed.\n\nOutside, the Little Mermaid shrieks. The bedroom walls thrum." });
  let rj; for (let i = 0; i < 5; i++) {
    y.info.actionCount++;
    const c = y.W.Context(y.GC("The Bell tolls.\n> ").text).text;
    y.history.push({ text: y.W.Output(y.GO(/\[TRACKER UPDATE/.test(c) ? "the Emporium@@" : "Tilly sighs.").text).text });
    if (/brand-new world/.test(c)) { rj = c; break; }
  }
  ok(/left behind/.test(card(y, "The Little Mermaid").entry) && /the Bedroom/.test(card(y, "Humpty Dumpty").entry), "'The' and 'Outside' don't make the Mermaid a traveller; Humpty still goes");
}
// the jump turn's context already shows the updated card text (cards are put into the context before the scripts run)
{
  const y = world();
  const pig = { title: "The Three Little Pigs", type: "character", keys: "pigs", entry: "Three pigs.\n\n[Status]\nLocation: the Emporium's doorway" };
  y.storyCards.push(pig);
  let rj; for (let i = 0; i < 5; i++) {
    y.info.actionCount++;
    const c = y.W.Context(y.GC("World Info: " + pig.entry + "\nThe Bell tolls.\n> ").text).text;
    y.history.push({ text: y.W.Output(y.GO(/\[TRACKER UPDATE/.test(c) ? "the Emporium@@" : "Tilly sighs.").text).text });
    if (/brand-new world/.test(c)) { rj = c; break; }
  }
  ok(rj && /Location: left behind in The Kingdom of Ever-After/.test(rj) && !/Location: the Emporium's doorway/.test(rj), "on the jump turn the context's copy of the card says 'left behind'");
  let after = "";
  for (let k = 0; k < 4 && !/This world:/.test(after); k++) {
    y.info.actionCount++;
    after = y.W.Context(y.GC("Sand everywhere.\n> ").text).text;
    y.history.push({ text: y.W.Output(y.GO(/\[TRACKER UPDATE|\[WORLD UPDATE/.test(after) ? "x@@" : "Sand.").text).text });
  }
  ok(/Left behind in The Kingdom of Ever-After and not in this world: [^.]*The Three Little Pigs/.test(after), "the turn after the jump still names who stayed behind");
}
ok(/The shop jumps on the Closing Bell's third toll\. You always go with it; of everyone else, only characters in the Bedroom \(or its bathroom\)/.test(card(x, "World Roulette").entry), "World Roulette card states the bedroom rule");
// next jump: those left behind stay left behind; nobody in the bedroom -> nobody comes
x.Math.random = () => 0.9;
for (let i = 0; i < 3; i++) turn(x, "> wait", "Tilly hums.");
{ const e = card(x, "Elena"); e.entry = e.entry.replace(/Location:[^\n]*/, "Location: at the counter"); }
const r10 = turn(x, "/bell");
ok(/^left behind in The Kingdom of Ever-After$/.test(loc("Humpty Dumpty")), "already left behind: not moved again");
ok(/^left behind in /.test(loc("Elena")) && !/Kingdom/.test(loc("Elena")), "a traveller now at the counter is left behind in the world they had reached");
ok(loc("Puss in Boots") === "the Bedroom" && /Party: Puss in Boots$/m.test(card(x, "Current Scene").entry), "a traveller still in the bedroom comes along again");
ok(!/is sick/.test(r10.c), "no one sick this time (random)");

// 1.3 scenario extras: a scenario-defined object can choose the next world, adjust travellers and add arrival lines
{
  const y = world();
  vm.runInContext(`var WorldRouletteExtra = {
    nextWorld: r => ({ world: "Testland", idea: "a test world", info: { name: "Testland", tech: "none", money: "beans", rulers: "nobody", catalogue: "a slate" }, skipFamiliar: ["Elara"] }),
    travellers: (list, r) => list.concat(["Elena"]),
    afterJump: r => { r.extraRan = true; },
    arrivalLine: r => "[EXTRA LINE]",
    endLine: (r, t) => r.world === "Testland" && !r.seenOut ? "[END LINE]" : null,
    output: (text, r) => { if (/Tilly/.test(text)) r.seenOut = true; }
  };`, y);
  let rj; for (let i = 0; i < 6; i++) { const r = turn(y, "> wait"); if (/a test world/.test(r.c)) { rj = r; break; } }
  ok(rj && R(y).world === "Testland" && R(y).extraRan && /\[EXTRA LINE\]\s*$/.test(rj.c), "extras: chosen world, afterJump and an extra arrival line");
  ok(R(y).seenOut === true, "extras: output hook sees the story");
  ok(R(y).travellers.includes("Elena") && /Party: [^\n]*Elena/.test(card(y, "Current Scene").entry), "extras: travellers adjusted");
  ok(R(y).needInfo === false && /Name: Testland/.test(card(y, "Current World").entry) && /The Catalogue here: a slate/.test(card(y, "Current World").entry), "extras: world details given, so no hidden world-details turn");
  turn(y, "> Elara waves.");
  ok(!(R(y).info.familiar || []).includes("Elara"), "extras: skipFamiliar");
  const y2 = world();
  vm.runInContext(`var WorldRouletteExtra = { nextWorld: () => { throw new Error("boom"); } };`, y2);
  for (let i = 0; i < 6; i++) turn(y2, "> wait");
  ok(R(y2).visited.includes("The Kingdom of Ever-After") && y2.logs.some(l => /extra \(nextWorld\) error/.test(l)), "extras: an error in an extra is logged and the jump still happens");
}

// 1.4: the jump on the third toll; outside stays behind; the player always goes; the attached bathroom; this turn's typed action
{
  const y = world();
  y.storyCards.push({ title: "Marco", type: "character", keys: "Marco", entry: "A smuggler.\n\n[Status]\nLocation: the docks" });
  y.storyCards.push({ title: "Nell", type: "character", keys: "Nell", entry: "A maid.\n\n[Status]\nLocation: the bathroom" });
  card(y, "Sam").entry = "Sam, 28.\n\n[Status]\nLocation: the market square";
  turn(y, "> You wait."); turn(y, "> You wait.");
  const r = turn(y, "> You pull Marco through the door behind the counter into your bedroom.");
  ok(/brand-new world/.test(r.c) && /The third toll of the Closing Bell has struck/.test(r.c) && /vortex/.test(r.c) && /the Auditors included, stayed behind/.test(r.c), "the jump on the third toll: vanishes outside, vortex inside, the Auditors stay behind");
  ok(R(y).travellers.includes("Marco"), "what the player typed on the jump turn counts");
  ok(R(y).travellers.includes("Nell") && /Location: the Bedroom/.test(card(y, "Nell").entry), "the attached bathroom counts as the bedroom");
  ok(/Location: the Emporium/.test(card(y, "Sam").entry) && /wherever they were, they arrive inside it/.test(r.c), "the player outside the shop arrives inside it");
}
{
  const y = world();
  vm.runInContext(`var WorldRouletteExtra = { start: r => { r.tolls = 3; }, travellers: (list, r) => list.concat(["Elena"]) };`, y);
  card(y, "Elena").entry = "Elena.\n\n[Status]\nLocation: outside the shop";
  const a = turn(y, "> wait"), b = turn(y, "> wait");
  ok(toll(a.c) === "2" && /The third toll/.test(b.c), "extras start(): one toll already rung, so toll 2, then the jump");
  ok(/Location: the Emporium/.test(card(y, "Elena").entry) && /Elena came along too, as they always travel with the shop/.test(b.c), "a traveller added by an extra (not in the bedroom) arrives in the shop");
}

// 1.5 (writer's notes): the quota on the Catalogue card; the Auditors' quiet reactions; the goods categories
{
  const y = world(); y.storyCards.push({ title: "The Catalogue", type: "equipment", keys: "Catalogue", entry: "The player's ordering tablet.\n\n[Forge]\nOwner: the player" }); for (let i = 0; i < 4; i++) turn(y, "> wait");
  ok(/^Sales quota: 0 of 3 sales in this world\.$/m.test(card(y, "The Catalogue").entry), "the Catalogue card shows the new world's quota");
  const calm = turn(y, "> wait", undefined, "A boy buys a kite. ##sale|a kite|safe##");
  const c1 = turn(y, "> wait");
  ok(/^Sales quota: 1 of 3 sales in this world\.$/m.test(card(y, "The Catalogue").entry), "the Catalogue's quota line counts sales");
  ok(!/makes a small tick/.test(c1.c), "no Auditor reaction while they aren't in this world (Calm)");
  turn(y, "/disruption unstable");
  turn(y, "> wait", undefined, "A woman buys soap. ##sale|soap|safe##");
  let t1 = turn(y, "> wait"); while (t1.hidden) t1 = turn(y, "> wait");
  ok(/one of the Auditors makes a small tick in their ledger/.test(t1.c), "Unstable: a safe sale gets a small tick in a ledger");
  let t2 = turn(y, "> wait"); while (t2.hidden) t2 = turn(y, "> wait");
  ok(!/small tick/.test(t2.c), "the reaction is shown once");
  ok(/simple medicine/.test(t2.c) && /mass-production machines/.test(t2.c) && /Mortise disapproves loudly/.test(t2.c), "the note lists the goods categories and makes dangerous sales tempting");
}

// a story turn: retry while a hidden turn takes the slot
function sturn(x, input, reply, out) { let r = turn(x, input, reply, out); for (let i = 0; i < 4 && r.hidden; i++) r = turn(x, input, reply, out); return r; }
// 1.5 (user playtest): quantities, several items, forgiving tags, and sales the AI forgot to tag
{
  const y = world(); for (let i = 0; i < 4; i++) turn(y, "> wait");
  const s0 = () => R(y).sales;
  sturn(y, "> wait", undefined, "The baker buys lamps and bread. ##sale|lamps|safe|3## ##sale|a loaf of bread|safe##");
  ok(s0() === 4 && R(y).stage === 0, "a quantity counts: 3 lamps + 1 loaf = 4 sales");
  R(y).needInfo = false; sturn(y, "> wait", undefined, "Done. ## sale: two rifles | dangerous ##");
ok(s0() === 6 && R(y).stage === 2, "forgiving tags: ## sale: two rifles | dangerous ## = 2 sales, severe");
  ok(!/sale\|/.test(y.history[y.history.length - 1].text), "the forgiving tag is removed from the story");
  const y2 = world(); for (let i = 0; i < 4; i++) turn(y2, "> wait");
  sturn(y2, "> You sell three loaves of bread and a hunting rifle to the duke for ten gold.", undefined, "The duke pays and leaves happy.");
ok(R(y2).sales === 4 && R(y2).stage === 2, "no tag: the typed sale counts (3 loaves safe, 1 rifle severe)");
  sturn(y2, "> You refuse to sell the rocket launcher.", undefined, "The duke storms off.");
  ok(R(y2).sales === 4, "a refusal doesn't count");
  sturn(y2, "> You sell two radios.", undefined, "Sold. ##sale|two radios|mild|2##");
  ok(R(y2).sales === 6 && R(y2).stage === 3, "with a tag, the typed sale isn't counted twice");
}
// free mode (a scenario extra sets r.free / r.travel): no quota, no Auditors, no Bell at Peak, travel by choice
{
  const y = world(); for (let i = 0; i < 4; i++) turn(y, "> wait");
  R(y).free = true; R(y).travel = true; R(y).quota = 0;
  let c = turn(y, "/disruption peak"); c = turn(y, "> wait"); while (c.hidden) c = turn(y, "> wait");
  ok(!R(y).ringing && !/Closing Bell is ringing/.test(c.c) && /the Auditors no longer come/.test(c.c) && !/In this reply: the Auditors/.test(c.c), "free: Peak rings no Bell, no Auditors");
  ok(card(y, "Destinations") && /A dinosaur jungle/.test(card(y, "Destinations").entry), "free travel: a Destinations card lists the worlds");
  const j = turn(y, "> You open the Catalogue and travel to the dinosaur jungle.");
  ok(R(y).world === "A dinosaur jungle" && /brand-new world/.test(j.c) && /chose a new world in the Catalogue/.test(j.c) && !/third toll/.test(j.c), "travel to <world>: the shop goes there, no Bell");
  turn(y, "/travel candy kingdom");
  ok(R(y).world === "A candy kingdom at war" && !R(y).quota, "/travel <world> works too; still no quota");
}

// a typed turn whose input the script never saw (history says it was a "do") never gets the hidden world-details turn
{
  const y = world(); for (let i = 0; i < 4; i++) turn(y, "> wait");
  R(y).needInfo = true; R(y).infoTries = 0; R(y).arrivalTurn = -1;
  y.history.push({ text: "Story so far.", type: "continue" });
  y.history.push({ text: "> You brace for the toll.", type: "do" });
  y.info.actionCount++;
  const c = y.W.Context(y.GC("Plot...\nThe shop hums.\n> You brace for the toll.").text).text;
  ok(!/WORLD UPDATE|##name\|$/.test(c), "a typed turn (history type do) never gets the world-details turn");
}

console.log(fails ? fails + " failed" : "all passed");
process.exit(fails ? 1 : 0);
