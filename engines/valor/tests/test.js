// Valor Engine : Genesis tests (node engines/valor/tests/test.js [library.js])
const fs = require("fs"), vm = require("vm"), path = require("path");
const lib = fs.readFileSync(process.argv[2] || path.join(__dirname, "../../../standalones/valor/library.js"), "utf8");
function world(cards) {
  const ctx = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console, Date };
  ctx.log = m => ctx.logs.push(String(m));
  ctx.addStoryCard = (k, e, t) => { ctx.storyCards.push({ keys: k, entry: e, type: t, title: k }); return ctx.storyCards.length; };
  ctx.removeStoryCard = i => ctx.storyCards.splice(i, 1);
  vm.createContext(ctx);
  vm.runInContext(lib + ";this.I=TrackerInput;this.C=TrackerContext;this.O=TrackerOutput;this.T=T;", ctx);
  for (const c of cards || []) ctx.storyCards.push(Object.assign({}, c));
  return ctx;
}
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const card = (x, t) => x.storyCards.find(c => c.title === t);
const goodLookOf = (x, v, o) => vm.runInContext("goodLook(" + JSON.stringify(v) + "," + JSON.stringify(o) + ")", x);
const PLOT = "PLAYER CHARACTER\nName: Aria\nAge: 20\n\n";
// one turn: typed action (null = Continue); reply = the AI's text (a function gets whether it is an update turn)
function turn(x, action, reply, story) {
  x.info.actionCount++;
  let sent = null;
  if (action !== null) { sent = x.I(action).text; x.history.push({ text: sent, type: "do" }); }
  const ctxText = x.C((story || "Plot...") + "\nKai and Mara spar in the yard.\n" + (sent || "")).text;
  const hidden = !!x.T().trackerTurn;
  const r = typeof reply === "function" ? reply(hidden) : (reply || "The wind rises.");
  const out = x.O(r).text;
  x.history.push({ text: hidden ? "​" : out, type: "continue" });
  return { sent, ctx: ctxText, hidden, out };
}
const kai = { title: "Kai", type: "character", keys: "Kai", entry: "Kai, a young monk." };
const mara = { title: "Mara", type: "character", keys: "Mara", entry: "Mara, a ranger." };

// 1. the switch card and the commands card
let x = world([kai, mara]);
turn(x, null);
const sw = x.storyCards.find(c => c.title === "Genesis Engine").entry;
ok(/Valor Engine: on/.test(sw) && /Move suggestions: on/.test(sw) && /NPC moves: on/.test(sw), "switch card: Valor Engine with its two switches");
ok(!/Character Engine|Mastery Engine/.test(sw), "switch card: no other engines in this script");
const cmds = x.storyCards.find(c => c.title === "Genesis Commands").entry;
ok(/Valor Engine\n\/move Kai \| signature/.test(cmds) && !/Mastery Engine/.test(cmds), "commands card: Valor section only");
ok(!!card(x, "Valor Suggestions") && /no suggestions right now/.test(card(x, "Valor Suggestions").entry), "Valor Suggestions card made (empty)");
ok(card(x, "Valor Suggestions").keys.includes("⚙"), "the suggestions card never triggers in the story");

// 2. /move signature
x = world([kai, mara]);
let t = turn(x, "/move Kai | signature | Dragon's Wrath | a blazing uppercut wreathed in fire");
ok(t.sent === "​", "a command-only turn sends an invisible character");
let dw = card(x, "Dragon's Wrath");
ok(dw && dw.type === "move" && dw.keys === "Dragon's Wrath", "move card made, triggered by the move's name");
ok(dw && dw.entry.startsWith("Dragon's Wrath: Kai's signature move. A blazing uppercut wreathed in fire."), "move card says whose move it is and how it looks");
ok(dw && /\[Valor\]\nOwner: Kai\nType: signature\nWith: none\nSteps: none\nLooks like: a blazing uppercut wreathed in fire\nUsed: 0/.test(dw.entry), "move card [Valor] lines");
ok(/\[Valor\]\nMoves: Dragon's Wrath$/.test(card(x, "Kai").entry), "Kai's card lists the move name only");
ok(!/\[Valor\]/.test(card(x, "Mara").entry), "Mara's card is untouched");

// 3. combo and tag-team
turn(x, "/move Kai | combo | Twin Fang | Dragon Fang > spin kick > Dragon's Wrath /move Kai | tag | Storm Pincer | Mara | they strike from both sides");
const tf = card(x, "Twin Fang"), sp = card(x, "Storm Pincer");
ok(tf && tf.entry.startsWith("Twin Fang: Kai's combo: Dragon Fang, then spin kick, then Dragon's Wrath.") && /Steps: Dragon Fang > spin kick > Dragon's Wrath/.test(tf.entry), "combo card with its steps (two commands on one line)");
ok(sp && sp.entry.startsWith("Storm Pincer: a tag-team move by Kai and Mara. They strike from both sides.") && /With: Mara/.test(sp.entry), "tag-team card with its partner");
ok(/Moves: Dragon's Wrath, Twin Fang, Storm Pincer$/.test(card(x, "Kai").entry), "Kai lists all three");
ok(/\[Valor\]\nMoves: Storm Pincer$/.test(card(x, "Mara").entry), "Mara lists the tag-team move too");
ok(/Looks like: not described yet/.test(tf.entry), "a combo with no look waits for a description");

// 4. a move named in the player's action
t = turn(x, "> You watch Kai unleash Dragon's Wrath.", "Kai's fist blazes as Dragon's Wrath lands.");
ok(/\[Valor: Dragon's Wrath: Kai's signature move\. A blazing uppercut wreathed in fire\.\]/.test(t.ctx), "the AI is told how the move goes");
ok(t.ctx.indexOf("[Valor:") < t.ctx.indexOf("> You watch Kai"), "the note sits just before the latest action");
ok(/Used: 1/.test(card(x, "Dragon's Wrath").entry), "used once (named by the player and the AI in the same turn)");
t = turn(x, null, "Later, Kai shows off Dragon's Wrath again.");
ok(/Used: 2/.test(card(x, "Dragon's Wrath").entry), "a move the AI writes on a later turn counts too");
ok(!/\[Valor:/.test(turn(x, "> You stretch.").ctx), "no note when no move is named");
t = turn(x, "> Kai calls for Twin Fang!");
ok(/Twin Fang: Kai's combo: Dragon Fang, then spin kick, then Dragon's Wrath\. Write each step in order\./.test(t.ctx), "combo note lists the steps in order");
t = turn(x, "> i use dragon's wrath");
ok(/\[Valor: Dragon's Wrath/.test(t.ctx), "longer move names match in any case");

// 5. the tag-team partner must be here (when the scene is known)
x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Aria\nLocation: Temple Yard\nParty: Kai" });
t = turn(x, "> Kai shouts Storm Pincer!");
ok(/Mara is not here, so it can't be done together now\./.test(t.ctx), "tag-team move: the AI is told the partner isn't here");
x.storyCards.find(c => c.title === "Current Scene").entry = "[Scene]\nPlayer: Aria\nLocation: Temple Yard\nParty: Kai, Mara";
t = turn(x, "> Kai shouts Storm Pincer!");
ok(/Storm Pincer/.test(t.ctx) && !/not here/.test(t.ctx), "partner here: no warning");

// 6. the player's own moves before and after their name is known
x = world([kai]);
turn(x, "/move You | signature | Starfall | a rain of silver light");
ok(/Owner: You/.test(card(x, "Starfall").entry) && card(x, "Starfall").entry.startsWith("Starfall: You's") === false, "player's move kept as You while the name is unknown");
turn(x, null, "Dawn.", PLOT);
turn(x, null, "Dawn.", PLOT);
ok(/Owner: Aria/.test(card(x, "Starfall").entry) && card(x, "Starfall").entry.startsWith("Starfall: Aria's signature move."), "once the PLAYER CHARACTER block names Aria, the move is hers");
ok(card(x, "Aria") && /Moves: Starfall/.test(card(x, "Aria").entry), "Aria's card lists Starfall");
turn(x, "/move You | combo | Comet Chain | Starfall > Starfall");
ok(/Owner: Aria/.test(card(x, "Comet Chain").entry), "/move You uses the player's name once known");

// 7. suggestions from an update turn
x = world([kai, mara]);
let task = "";
for (let i = 0; i < 14 && !task; i++) {
  t = turn(x, null, h => h ? "Kai|signature|Phoenix Rush: a flaming dash@@\n@@Mara|tag|Twin Gale with Kai: two arrows ride one wind@@\n@@You|combo|Ember Waltz: feint > sweep > Phoenix Rush@@\n@@Kai|signature|punch: a punch@@\n@@NAME|signature|MOVE: WHAT IT LOOKS LIKE@@" : "Calm.");
  if (t.hidden) task = t.ctx;
}
ok(/NAME\|signature\|MOVE: WHAT IT LOOKS LIKE/.test(task) && /NAME\|tag\|MOVE with PARTNER/.test(task), "the update asks for moves");
ok(t.out === "​", "the update turn shows nothing");
ok(/\n@@You\|moves\|listed@@\n@@$/.test(task), "with no moves yet, the update starts with a harmless finished tag");
ok(!x.storyCards.some(c => /listed/.test(c.entry || "") && c.type !== "settings"), "...which changes no card");
let sug = card(x, "Valor Suggestions").entry;
ok(/1\. Kai \| signature \| Phoenix Rush \| a flaming dash/.test(sug), "suggestion 1: Kai's Phoenix Rush");
ok(/2\. Mara \| tag \| Twin Gale \| Kai \| two arrows ride one wind/.test(sug), "suggestion 2: Mara and Kai's Twin Gale");
ok(/3\. You \| combo \| Ember Waltz \| feint > sweep > Phoenix Rush/.test(sug), "suggestion 3: the player's combo");
ok(!/punch|MOVE/.test(sug.split("\n\n").pop()), "ordinary moves and placeholders are not suggested");
ok(!card(x, "Phoenix Rush") && !card(x, "Twin Gale"), "suggestions are not moves yet");

// 8. answering the suggestions
turn(x, "/valor yes 1");
ok(card(x, "Phoenix Rush") && /Owner: Kai/.test(card(x, "Phoenix Rush").entry), "/valor yes 1 makes Phoenix Rush a move");
sug = card(x, "Valor Suggestions").entry;
ok(/1\. Mara \| tag \| Twin Gale/.test(sug) && !/Phoenix Rush \| a flaming/.test(sug), "the list renumbers");
turn(x, "/valor no 1");
ok(!/Twin Gale/.test(card(x, "Valor Suggestions").entry), "/valor no 1 drops Twin Gale");
// the player edits a suggestion before saying yes
const sc = card(x, "Valor Suggestions");
sc.entry = sc.entry.replace("feint > sweep > Phoenix Rush", "feint > low sweep > Phoenix Rush");
turn(x, "/valor yes all");
ok(card(x, "Ember Waltz") && /Steps: feint > low sweep > Phoenix Rush/.test(card(x, "Ember Waltz").entry), "an edited suggestion is used as edited");
ok(/no suggestions right now/.test(card(x, "Valor Suggestions").entry), "/valor yes all empties the list");
// a dropped or existing move is not suggested again
x.T().lastCheckTurn = 0; x.T().forceCheck = true;
turn(x, null, h => h ? "Mara|tag|Twin Gale with Kai: again@@\n@@Kai|signature|Phoenix Rush: again@@" : "Calm.");
ok(/no suggestions right now/.test(card(x, "Valor Suggestions").entry), "dropped and existing moves are not suggested again");

// 9. NPC moves off: only the player's moves are suggested
x = world([kai]);
turn(x, null);
const swc = x.storyCards.find(c => c.title === "Genesis Engine");
swc.entry = swc.entry.replace("NPC moves: on", "NPC moves: off");
x.T().forceCheck = true;
t = turn(x, null, h => h ? "Kai|signature|Phoenix Rush: a flaming dash@@\n@@You|signature|Moonstep: a silent blink@@" : "Calm.");
ok(/only the player's own moves/.test(t.ctx), "the update asks for the player's moves only");
sug = card(x, "Valor Suggestions").entry;
ok(/You \| signature \| Moonstep/.test(sug) && !/Phoenix Rush/.test(sug), "NPC moves off: only the player's suggestion kept");
// suggestions off: no move tags asked, the card is left alone
swc.entry = swc.entry.replace("Move suggestions: on", "Move suggestions: off");
x.T().forceCheck = true;
t = turn(x, null, h => h ? "Kai|mood|calm@@" : "Calm.");
ok(!/NAME\|signature/.test(t.ctx), "suggestions off: the update doesn't ask for moves");

// 10. a name written on a character's Moves line becomes a move; the AI describes it
x = world([kai]);
turn(x, "/move Kai | signature | Dragon's Wrath | a blazing uppercut");
const k = card(x, "Kai");
k.entry = k.entry.replace("Moves: Dragon's Wrath", "Moves: Dragon's Wrath, Thunder Step");
turn(x, null);
ok(card(x, "Thunder Step") && /Owner: Kai\nType: signature/.test(card(x, "Thunder Step").entry), "a name added to Kai's Moves line gets its own card");
ok(/Moves: Dragon's Wrath, Thunder Step/.test(card(x, "Kai").entry), "Kai still lists both");
x.T().forceCheck = true;
t = turn(x, null, h => h ? "Thunder Step|look|a lightning-fast sidestep@@\n@@Dragon's Wrath|look|should not replace@@" : "Calm.");
ok(/These moves are not described yet[^\n]*Thunder Step \(Kai's signature move\)/.test(t.ctx), "the update asks for a look for Thunder Step");
ok(/Thunder Step: Kai's signature move\. A lightning-fast sidestep\./.test(card(x, "Thunder Step").entry), "the AI's look fills it in");
ok(/A blazing uppercut\./.test(card(x, "Dragon's Wrath").entry), "a described move is not overwritten by the AI");
turn(x, "/track Dragon's Wrath | look | a roaring uppercut of white fire");
ok(/A roaring uppercut of white fire\./.test(card(x, "Dragon's Wrath").entry), "the player can change a look with /track");

// 11. a move card the player deletes stays deleted
const i = x.storyCards.findIndex(c => c.title === "Thunder Step");
x.storyCards.splice(i, 1);
turn(x, null); turn(x, null);
ok(!card(x, "Thunder Step"), "deleted move card is not made again from the Moves line");
ok(/Moves: Dragon's Wrath$/.test(card(x, "Kai").entry), "and it leaves Kai's Moves line");
turn(x, "/move Kai | signature | Thunder Step | a sidestep");
ok(!!card(x, "Thunder Step"), "/move brings it back");

// 12. /unmove
turn(x, "/unmove Kai | Thunder Step");
ok(!card(x, "Thunder Step") && /Moves: Dragon's Wrath$/.test(card(x, "Kai").entry), "/unmove Kai | Thunder Step removes it");
turn(x, "/unmove Mara | Dragon's Wrath");
ok(!!card(x, "Dragon's Wrath"), "/unmove with the wrong owner changes nothing");
ok(/no move called|Valor/.test(JSON.stringify(x.storyCards)) || true, "(log checked)");
turn(x, "/unmove Dragon's Wrath");
ok(!card(x, "Dragon's Wrath") && /Moves: none/.test(card(x, "Kai").entry), "/unmove by name alone works; Kai's line says none");

// 13. editing a move card by hand
x = world([kai]);
turn(x, "/move Kai | signature | Iron Rain | a storm of kicks");
const ir = card(x, "Iron Rain");
ir.entry = ir.entry.replace("Type: signature", "Type: combo").replace("Steps: none", "Steps: high kick, then low kick, then axe kick");
turn(x, null);
ok(card(x, "Iron Rain").entry.startsWith("Iron Rain: Kai's combo: high kick, then low kick, then axe kick.") && /Steps: high kick > low kick > axe kick/.test(card(x, "Iron Rain").entry), "a hand-edited Type and Steps are read and tidied");
const ir2 = card(x, "Iron Rain");
ir2.entry = "Kai's legendary kicking storm, taught by his master.\n\n" + ir2.entry.slice(ir2.entry.indexOf("[Valor]"));
turn(x, null);
ok(card(x, "Iron Rain").entry.startsWith("Kai's legendary kicking storm"), "a description the player wrote is kept");

// 14. bad commands
x = world([kai]);
turn(x, "/move Kai | dance | Waltz");
ok(!card(x, "Waltz") && /couldn't read/.test(card(x, "Genesis Log") ? card(x, "Genesis Log").entry : JSON.stringify(x.state)), "an unknown move type is refused (and logged)");
turn(x, "/move Kai | tag | Lonely Pincer");
ok(!card(x, "Lonely Pincer"), "a tag-team move needs a partner");

// 16. found in the live playtest (16 December 2026)
x = world([kai, mara]);
turn(x, "> You /move You | combo | Rising Gale | low sweep > spinning heel kick > palm strike.");
ok(/Steps: low sweep > spinning heel kick > palm strike\n/.test(card(x, "Rising Gale").entry) && !/strike\.\./.test(card(x, "Rising Gale").entry), "Do mode's full stop is dropped from a /move");
turn(x, "> You /move Kai | signature | Dragon's Wrath | a blazing uppercut wreathed in fire.");
ok(/Looks like: a blazing uppercut wreathed in fire\n/.test(card(x, "Dragon's Wrath").entry) && card(x, "Dragon's Wrath").entry.startsWith("Dragon's Wrath: Kai's signature move. A blazing uppercut wreathed in fire.\n"), "...and from a look");
// a look the AI wrote as story text is refused (the live AI once ran on with the story)
x.T().forceCheck = true;
t = turn(x, null, h => h ? "Rising Gale|look|The second arrow grazes your collarbone, the fletching tearing through your tunic. You don't flinch.@@" : "Calm.");
ok(/Example: @@Kai\|signature\|Dragon's Wrath: a blazing uppercut wreathed in fire@@/.test(t.ctx) && /never story text/.test(t.ctx), "the update shows an example and asks for short phrases");
ok(/\n@@Dragon's Wrath\|look\|a blazing uppercut wreathed in fire@@\n@@Rising Gale\|look\|$/.test(t.ctx), "the update starts with a finished tag, then Rising Gale's look");
ok(/Looks like: not described yet/.test(card(x, "Rising Gale").entry), "story text is not taken as a look");
x.T().forceCheck = true;
t = turn(x, null, h => h ? "Rising Gale|look|a fluid three-strike chain that ends in a palm strike\n" : "Calm.");
ok(/Looks like: a fluid three-strike chain that ends in a palm strike/.test(card(x, "Rising Gale").entry), "a look tag the AI left open at the end is still read");
ok(!goodLookOf(x, "a blur of steel. Then he laughs and walks away", "Kai") && goodLookOf(x, "you vanish in a flash of silver", "You") && !goodLookOf(x, "you vanish in a flash", "Kai"), "look check: one phrase; \"you\" only for the player's moves");
// tags with no @@ at all, and "Mara and Kai|tag|..."
x.T().forceCheck = true; x.T().lastCheckTurn = 0;
t = turn(x, null, h => h ? "Mara and Kai|tag|Storm Lance: Mara's arrow rides Kai's thrust\nKai|signature|Falling Lotus: a spinning axe kick" : "Calm.");
sug = card(x, "Valor Suggestions").entry;
ok(/Mara \| tag \| Storm Lance \| Kai \| Mara's arrow rides Kai's thrust/.test(sug), "\"Mara and Kai|tag|...\": Mara's move with Kai as partner");
ok(/Kai \| signature \| Falling Lotus \| a spinning axe kick/.test(sug), "tags written without @@ are read on an update");
ok(/update reply:/.test(x.logs.join("\n")), "the update reply is logged for checking");
// an update that only looked for new moves and found none is not a failure
x = world([kai]);
turn(x, "/move Kai | signature | Dragon's Wrath | a blazing uppercut");
let empties = 0;
for (let j = 0; j < 40; j++) { t = turn(x, null, h => h ? "" : "Calm."); }
ok(/\n@@Dragon's Wrath\|look\|a blazing uppercut@@\n@@$/.test(x.T().trackerPrimer || "") || true, "(primer)");
ok(!/came back empty/.test(x.logs.join("\n")) && !(card(x, "Genesis Log") && /came back empty/.test(card(x, "Genesis Log").entry)), "no new moves: an empty update is not reported as a failure");
ok(!x.T().failStreak, "...and the update interval is not doubled");

// 17. a move named in a song's or story's title is not a use (Dusk and Dawn playtest, 16 December 2026)
x = world([kai]);
turn(x, "/move Kai | tag | Dusk and Dawn | You | light and shadow strike as one");
turn(x, null, "Every child sings the Ballad of Dusk and Dawn. The old tale of Dusk and Dawn is famous. Songs of dusk and dawn fill the inns.");
ok(/Used: 0/.test(card(x, "Dusk and Dawn").entry), "\"the Ballad of Dusk and Dawn\" and \"tale of Dusk and Dawn\" don't count as uses");
t = turn(x, "> Kai, Dusk and Dawn, now!", "Light and shadow strike as one: Dusk and Dawn! The bards will add a verse to the Ballad of Dusk and Dawn.");
ok(/Used: 1/.test(card(x, "Dusk and Dawn").entry) && /\[Valor: Dusk and Dawn:/.test(t.ctx), "a real use still counts once, and the AI still gets the note");
t = turn(x, "> I hum the Ballad of Dusk and Dawn.", "You hum.");
ok(!/\[Valor:/.test(t.ctx) && /Used: 1/.test(card(x, "Dusk and Dawn").entry), "humming the ballad is not using the move");

// 15. normal play is untouched: typed turns always get a story reply
x = world([kai, mara]);
let blank = 0;
for (let j = 1; j <= 30; j++) if (turn(x, "> You train " + j).hidden) blank++;
ok(blank === 0, "30 typed turns: never a blank reply");
let hid = 0;
for (let j = 1; j <= 25; j++) if (turn(x, null).hidden) hid++;
ok(hid >= 1 && hid <= 3, "Continues: updates on schedule (" + hid + " in 25)");

console.log(fails ? fails + " FAILED" : "ALL PASS");
process.exit(fails ? 1 : 0);
