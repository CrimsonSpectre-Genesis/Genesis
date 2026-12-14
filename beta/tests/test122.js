// Genesis Beta 1.2.2: tidier cards on long stories (node test122.js [library.js])
// Cases come from a real 268-turn Omertà playthrough.
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const VILLA_PARA = "The Villa. A luxurious mansion on a private island, home of the Morelli Family. Its grounds include a private jet, a helipad, a swimming pool and a tennis court. The security systems are state-of-the-art, including biometric scanners";

function world() {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(lib + ";this.I=TrackerInput;this.C=TrackerContext;this.O=TrackerOutput;this.T=T;this.placeName=placeName;this.shortNote=shortNote;", x);
  const add = (title, type, keys, entry) => x.storyCards.push({ title, type, keys, entry });
  add("Current Scene", "scene", "Current Scene", "[Scene]\nPlayer: Izzy\nLocation: The Villa\nParty: Nico Ferraro");
  add("Izzy", "character", "Izzy", "Izzy. Age: 26.\n\n[Status]\nLocation: The Villa\nOutfit: shirt\nEquipment: a suitcase\nInjuries: none\nMood: calm\nRelationships: none");
  add("Nico Ferraro", "character", "Nico, Nicoletta, Ferraro, Nico Ferraro, the bodyguard", "Nicoletta \"Nico\" Ferraro, Valentina's bodyguard, a 26-year-old Italian woman.\n\n[Status]\nLocation: The Villa\nOutfit: a black suit\nEquipment: a pistol\nInjuries: none\nMood: watchful\nRelationships: Izzy (cautious)\n\n[Mind]\nGoal: keep Valentina safe\nThoughts: none\nMemories: the Morellis took her in");
  add("Valentina Morelli", "character", "Valentina, Val, Morelli", "The Morelli Heir, a 25-year-old Italian woman.\n\n[Status]\nLocation: the Table\nOutfit: a suit\nEquipment: a ring\nInjuries: none\nMood: cold\nRelationships: Izzy (wary)");
  add("The Villa", "location", "the Villa, Morelli Turf, Morelli Villa", "Morelli Turf: a marble villa with a lemon-tree courtyard.");
  add("The Table", "location", "the Table, dining hall, great hall", "The academy's great hall.");
  add("The Docks", "location", "the Docks, Keane Turf, the pub", "Warehouses by the harbour.");
  add("The Archive", "location", "the Archive, library, vault", "The academy's library.");
  add("The Morelli Family", "faction", "Morelli Family", "The oldest Italian mafia Family.");
  return x;
}
const card = (x, t) => x.storyCards.find(c => c.title === t);
const field = (x, t, f) => ((card(x, t) || {}).entry || "").match(new RegExp("^" + f + ":[ \\t]*(.*)$", "m"))?.[1];
// an engine update turn: the AI writes these tags
function update(x, tags) {
  x.info.actionCount += 12;
  x.T().forceCheck = true;
  x.C("Plot...\nThe night goes on.");
  // the primer "@@Scene|player|Izzy@@\n@@Scene|loc|" is re-attached by the output hook,
  // so the AI's reply starts with the scene's location
  x.O(tags.startsWith("@@Scene|loc|") ? tags.slice("@@Scene|loc|".length) : "The Villa@@\n" + tags);
  x.history.push({ text: "​", type: "continue" });
}
function story(x, aiText, typed) {
  x.info.actionCount++;
  if (typed) { x.I(typed); x.history.push({ text: typed, type: "do" }); }
  x.C("Plot...\n" + (typed || ""));
  x.O(aiText);
  x.history.push({ text: aiText, type: "continue" });
}

// placeName
const pn = world().placeName;
ok(pn(VILLA_PARA) === "The Villa", "a paragraph becomes the place's name");
ok(pn("The Villa, the living room") === "The Villa, the living room", "a short 'place, part' is kept");
ok(pn("St. Mary's Church") === "St. Mary's Church", "St. is not a sentence end");
ok(pn("Gilded Anchor, Saltmere") === "Gilded Anchor, Saltmere", "'place, town' is kept");
ok(pn("The Docks - noisy warehouses by the harbour") === "The Docks", "a dash description is cut");
ok(pn("Old Mill.") === "Old Mill", "trailing full stop removed");

// 1. a location paragraph from the AI never becomes a Location or a place card
let x = world();
update(x, "@@Scene|loc|" + VILLA_PARA + "@@\n@@Nico Ferraro|mood|tense@@");
ok(field(x, "Current Scene", "Location") === "The Villa", "scene Location is just 'The Villa'");
ok(field(x, "Izzy", "Location") === "The Villa", "the player's Location is just 'The Villa'");
ok(field(x, "Nico Ferraro", "Location") === "The Villa", "party member's Location is just 'The Villa'");
ok(!x.storyCards.some(c => /luxurious/.test(c.title)), "no junk place card made from the paragraph");

// 2. a nickname name never makes a second card
x = world();
update(x, "@@Nicoletta \"Nico\" Ferraro|mood|conflicted@@\n@@Nicoletta \"Nico\" Ferraro|goal|escort the ward@@");
ok(x.storyCards.filter(c => c.type === "character" && /Nico/.test(c.title)).length === 1, "no 'Nicoletta \"Nico\" Ferraro' twin");
ok(field(x, "Nico Ferraro", "Mood") === "conflicted", "the update went to Nico's own card");

// 3. a person is never filed as a faction
x = world();
update(x, "@@Nicoletta|faction|The Morelli Family, a powerful Italian crime syndicate@@\n@@Nicoletta|goal|keep Valentina alive@@");
ok(!x.storyCards.some(c => c.type === "faction" && c.title === "Nicoletta"), "no faction card for a character's name");
ok(/keep Valentina alive/.test(card(x, "Nico Ferraro").entry), "her goal went to her character card");
update(x, "@@Dario|faction|a 40-year-old smuggler who works the caves@@");
ok(!x.storyCards.some(c => c.title === "Dario" && c.type === "faction"), "an '...-year-old' description is a person, not a faction");
update(x, "@@The Silver Hand|faction|A secret society of thieves@@");
ok(!!card(x, "The Silver Hand"), "real factions are still made");

// 4. older stories are repaired by Genesis Core (cards made by an earlier version)
x = world();
const villaJunk = { title: "The Villa. A luxurious mansion on a private island", type: "location", keys: "The Villa. A luxurious mansion on a private island", entry: "The Villa. A luxurious mansion on a private island." };
const nickJunk = { title: "Nicoletta \"Nico\" Ferraro", type: "character", keys: "Nicoletta \"Nico\" Ferraro", entry: "Athletic Morelli Heir.\n\n[Status]\nLocation: The Villa\nOutfit: a black suit\nEquipment: an earpiece\nInjuries: none\nMood: conflicted, tense\nRelationships: Izzy (cautious)\n\n[Mind]\nGoal: escort the ward\nThoughts: I can't trust my finger on the trigger\nMemories: none" };
const facJunk = { title: "Nicoletta", type: "faction", keys: "Nicoletta", entry: "The Morelli Family.\n\n[Mind]\nGoal: keep Valentina and the ward alive\nThoughts: none\nMemories: none" };
x.storyCards.push(villaJunk, nickJunk, facJunk);
x.T().made = [{ n: lc(villaJunk.title), t: "location" }, { n: lc(nickJunk.title), t: "character" }, { n: "nicoletta", t: "faction" }];
function lc(s) { return (s || "").trim().toLowerCase(); }
card(x, "Current Scene").entry = "[Scene]\nPlayer: Izzy\nLocation: " + VILLA_PARA + "\nParty: Nico Ferraro";
card(x, "Izzy").entry = card(x, "Izzy").entry.replace("Location: The Villa", "Location: " + VILLA_PARA);
const longMem = "The night Izzy first came to the Villa, when I saw the way Valentina looked at him. Like a predator eyeing fresh prey. Like she wasn't sure if she wanted to devour him or own him, and it made something hot and aching coil in my stomach that I could not name or stop";
card(x, "Nico Ferraro").entry = card(x, "Nico Ferraro").entry.replace("Memories: the Morellis took her in", "Memories: the Morellis took her in; " + longMem);
story(x, "The fire crackles.", "> You pour a drink.");
ok(!x.storyCards.includes(villaJunk), "junk 'The Villa. A luxurious...' card merged away");
ok(!x.storyCards.includes(nickJunk), "nickname twin merged into Nico Ferraro");
ok(!x.storyCards.includes(facJunk), "the 'Nicoletta' faction card joined Nico's card");
ok(/keep Valentina and the ward alive|escort the ward/.test(card(x, "Nico Ferraro").entry), "the twins' Mind news was kept on Nico's card");
ok(/Nicoletta "Nico" Ferraro/.test(card(x, "Nico Ferraro").keys), "the nickname name still triggers Nico's card");
ok(field(x, "Current Scene", "Location") === "The Villa", "old scene Location shortened");
ok(field(x, "Izzy", "Location") === "The Villa", "old player Location shortened");
const mem = field(x, "Nico Ferraro", "Memories");
ok(mem && mem.length < 300 && /devour|predator|first came/.test(mem), "a very long memory is shortened, not lost (" + (mem || "").length + " chars)");
ok(/shortened/.test(card(x, "Genesis Log")?.entry || ""), "the Genesis Log says what was shortened");
// a player's own card is never touched by the repairs
x = world();
const mine = { title: "Ravenna \"Raven\" Cole", type: "character", keys: "Raven", entry: "A courier.\n\n[Status]\nLocation: The Docks\nOutfit: coat\nEquipment: satchel\nInjuries: none\nMood: calm\nRelationships: none" };
x.storyCards.push(mine);
story(x, "Rain.", "> You wait.");
ok(x.storyCards.includes(mine), "a card the player made is never merged away");

// 5. the scene follows you to a known place between updates (no hidden turn)
x = world();
story(x, "The night air is cool.", "> You head to the Docks.");
ok(field(x, "Current Scene", "Location") === "The Docks", "typed 'You head to the Docks' moves the scene");
ok(field(x, "Nico Ferraro", "Location") === "The Docks", "the party moves with you");
ok(!x.T().trackerTurn, "no hidden turn was used");
story(x, "You follow Nico into the Archive, dust heavy in the air.", null);
ok(field(x, "Current Scene", "Location") === "The Archive", "the story saying you go into the Archive moves the scene");
x = world();
story(x, "You walk to the table and pour a glass.", "> You walk to the table.");
ok(field(x, "Current Scene", "Location") === "The Villa", "'the table' (furniture) does not move you to the Table");
story(x, "Valentina heads to the Docks without you.", "> You stay.");
ok(field(x, "Current Scene", "Location") === "The Villa", "someone else going somewhere does not move you");
story(x, "You remember the night you walked into the Archive.", null);
ok(field(x, "Current Scene", "Location") === "The Villa", "a memory of going somewhere does not move you");
story(x, "Nico says you will go to the Docks tomorrow.", "> You won't go to the Docks.");
ok(field(x, "Current Scene", "Location") === "The Villa", "plans and refusals do not move you");
story(x, "You stride into the great hall.", null);
ok(field(x, "Current Scene", "Location") === "The Villa", "lower-case 'great hall' key is not a proper name: no move");
story(x, "You step into The Table, every head turning.", null);
ok(field(x, "Current Scene", "Location") === "The Table", "capitalised place name moves you");

// 6. normal behaviour unchanged
x = world();
update(x, "@@Scene|loc|The Villa, the living room@@");
ok(field(x, "Current Scene", "Location") === "The Villa", "a room of the Villa keeps the scene at the Villa (as before)");
ok(!x.storyCards.some(c => c.title === "The Villa, the living room"), "no card for the room; the Villa has one");

// 7. more from the same story at 880 turns
x = world();
const pn2 = x.placeName;
ok(pn2("The Villa Living Room is dimly lit with flickering candlelight") === "The Villa Living Room", "'... is dimly lit with candlelight' is cut off");
const rooms = [["Villa Living Room", "location", "Villa Living Room", "The opulent heart of the Morelli Villa."], ["Morelli Villa Dining", "location", "Morelli Villa Dining", "Formal dining area."], ["The Villa Living Room is dimly lit with flickering candlelight", "location", "x", "x."]];
for (const [t, ty, k, e] of rooms) x.storyCards.push({ title: t, type: ty, keys: k, entry: e });
x.T().made = rooms.map(r => ({ n: r[0].toLowerCase(), t: "location" }));
card(x, "Current Scene").entry = "[Scene]\nPlayer: Izzy\nLocation: Morelli Villa Living Room\nParty: Valentina, Nico";
card(x, "Nico Ferraro").entry = card(x, "Nico Ferraro").entry.replace("Relationships: Izzy (cautious)", "Relationships: Izzy (worshipful), Valentina Morelli (loyal sister), Valentina (devoted service)");
story(x, "The candles gutter.", "> You pour wine.");
ok(!x.storyCards.some(c => /Living Room|Dining/.test(c.title)), "room cards of the Villa joined the Villa (" + x.storyCards.filter(c => /Living Room|Dining/.test(c.title)).map(c => c.title).join(", ") + ")");
ok(field(x, "Current Scene", "Party") === "Valentina Morelli, Nico Ferraro", "party uses the names on the cards (" + field(x, "Current Scene", "Party") + ")");
ok(field(x, "Nico Ferraro", "Relationships") === "Izzy (worshipful), Valentina Morelli (devoted service)", "'Valentina' and 'Valentina Morelli' listed once (" + field(x, "Nico Ferraro", "Relationships") + ")");
ok(!x.storyCards.some(c => c.title === "The" || c.title === "Villa"), "no card called 'The' or 'Villa'");
update(x, "@@Scene|loc|The Library@@");
ok(!x.storyCards.some(c => c.title === "The"), "'The Library' never makes a card called 'The'");

let errs2 = x.logs.filter(l => /error/i.test(l));
ok(!errs2.length, "no script errors " + errs2.join(" | "));
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
