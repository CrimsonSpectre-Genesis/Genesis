// Genesis Beta 1.2.3: stray quote marks in Mind notes (node test123.js [library.js])
const fs = require("fs"), vm = require("vm");
const lib = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
x.log = m => x.logs.push(String(m));
x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
x.removeStoryCard = i => x.storyCards.splice(i, 1);
vm.createContext(x);
vm.runInContext(lib + ";this.shortNote=shortNote;this.tidyQuotes=tidyQuotes;", x);
const t = x.tidyQuotes;
// 1) the case from the 16 December Mind test
ok(t("\"If Aria's lying about the money, I'll have both their hides") === "If Aria's lying about the money, I'll have both their hides", "a lone opening quote is removed");
ok(t("she can't know\"") === "she can't know", "a lone closing quote is removed");
ok(t("\u201Cshe can't know") === "she can't know", "a curly lone quote is removed");
ok(t("\"she can't know\"") === "she can't know", "quotes around the whole note are removed");
// 2) quotes that belong are kept
ok(t('Nico said "never again" at the docks') === 'Nico said "never again" at the docks', "a quoted phrase inside is kept");
ok(t('"Never again," Nico said, "not for anyone"') === '"Never again," Nico said, "not for anyone"', "two quoted phrases are kept");
ok(t("Mara's 'sorry' felt hollow") === "Mara's 'sorry' felt hollow", "apostrophes and single quotes are untouched");
ok(t("pay off his debt") === "pay off his debt", "a plain note is unchanged");
ok(t("") === "" && t(undefined) === "", "empty notes are fine");
// 3) shortNote uses it, and long notes are still shortened
ok(x.shortNote("\"keep Valentina safe") === "keep Valentina safe", "shortNote tidies the quote");
const long = "\"" + "She remembers the night at the harbour when Kai pulled her out of the cold water. ".repeat(4);
const s = x.shortNote(long);
ok(!s.startsWith("\"") && s.length <= 223, "a long note is tidied and shortened");
// 4) a full Genesis run tidies an old card
x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Izzy\nLocation: The Harbour\nParty: none" });
x.storyCards.push({ title: "Izzy", type: "character", keys: "Izzy", entry: "Izzy.\n\n[Status]\nLocation: The Harbour\nOutfit: coat\nEquipment: none\nInjuries: none\nMood: calm\nRelationships: none" });
x.storyCards.push({ title: "Kai", type: "character", keys: "Kai", entry: "Kai, a smuggler.\n\n[Status]\nLocation: The Harbour\nOutfit: coat\nEquipment: none\nInjuries: none\nMood: tense\nRelationships: none\n\n[Mind]\nGoal: \"survive the night\nThoughts: \"If Aria's lying, I'll have both their hides\nMemories: Mara saved him at the docks\"; he owes the harbour master" });
vm.runInContext("T().fullCheckNow = true; TrackerInput('> You wait.'); TrackerContext('Plot...\\nThe night goes on.'); TrackerOutput('The tide turns.');", x);
const kai = x.storyCards.find(c => c.title === "Kai").entry;
ok(/Goal: survive the night\n/.test(kai), "old card: Goal tidied");
ok(/Thoughts: If Aria's lying, I'll have both their hides\n/.test(kai), "old card: Thoughts tidied");
ok(/Memories: Mara saved him at the docks; he owes the harbour master/.test(kai), "old card: each memory tidied");
console.log(fails ? fails + " FAILED" : "ALL PASS");
process.exit(fails ? 1 : 0);
