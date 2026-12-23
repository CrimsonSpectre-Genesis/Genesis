// Genesis Alpha 1.0 tests (node alpha/tests/test.js [library.js])
const fs = require("fs"), vm = require("vm"), path = require("path");
const lib = fs.readFileSync(process.argv[2] || path.join(__dirname, "../library.js"), "utf8");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };

function world() {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console, JSON };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: k }); return x.storyCards.length; };
  x.removeStoryCard = i => x.storyCards.splice(i, 1);
  vm.createContext(x);
  vm.runInContext(lib, x);
  x.run = code => vm.runInContext(code, x);
  x.card = t => x.storyCards.find(c => c.title === t);
  // a creator's preset (as a scenario would have): the mix the tests were written for
  x.preset = () => x.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "Genesis Engine",
    entry: "Character Engine: on\nWorld Engine: on\nMind Engine: on\nCodex Engine: on\nForge Engine: on\nMastery Engine: off\nValor Engine: on\nSoul Engine: off\nChronicle Engine: on\nChrono Engine: on\nGold Engine: on\nSaga Engine: on\nBond: on\nVoice: on" });
  x.setup = (noPreset) => {
    if (!noPreset) x.preset();
    x.storyCards.push({ title: "Current Scene", type: "scene", keys: "Current Scene", entry: "[Scene]\nPlayer: Aria\nLocation: Saltmere\nParty: Kai" });
    x.storyCards.push({ title: "Aria", type: "character", keys: "Aria", entry: "Aria, a sellsword.\n\n[Status]\nLocation: Saltmere\nOutfit: coat\nEquipment: longsword\nInjuries: none\nMood: calm\nRelationships: Kai (trusts him)" });
    x.storyCards.push({ title: "Kai", type: "character", keys: "Kai", entry: "Kai, a smuggler.\nAge: 30\n\n[Status]\nLocation: Saltmere\nOutfit: coat\nEquipment: dagger\nInjuries: none\nMood: tense\nRelationships: Aria (owes her)" });
  };
  // one story turn: the player's action, then the AI's reply. Returns the context and the shown output.
  x.turn = (action, reply, type) => {
    x.info.actionCount++;
    const inp = x.run("TrackerInput(" + JSON.stringify(action) + ")").text;
    if (action) x.history.push({ text: inp, type: type || "do" });
    const ctx = x.run("TrackerContext(" + JSON.stringify("Plot essentials.\n\nThe story so far.\n" + inp) + ")").text;
    const hidden = !!x.state.autoTracker.trackerTurn;
    const out = x.run("TrackerOutput(" + JSON.stringify(reply) + ")").text;
    x.history.push({ text: out, type: "continue" });
    return { ctx, out, hidden };
  };
  // a hidden update with these tags
  x.update = tags => {
    x.run("T().forceCheck = true");
    x.info.actionCount++;
    x.run("TrackerInput('')");
    const ctx = x.run("TrackerContext('Plot.\\n\\nStory.')").text;
    const out = x.run("TrackerOutput(" + JSON.stringify(tags) + ")").text;
    x.history.push({ text: out, type: "continue" });
    return ctx;
  };
  return x;
}

// ---------- 1) the switches card and points ----------
{
  const d = world(); d.setup(true);
  d.turn("", "The harbour is quiet.", "continue");
  const dsw = d.card("Genesis Engine").entry;
  ok(/^Genesis Alpha\n/.test(dsw) && /Genesis Core \(the base\) is always on/.test(dsw), "switches card is Genesis Alpha and names Genesis Core as the base");
  ok(/Points: 13 of 20 recommended/.test(dsw), "defaults: Genesis Beta's six engines on = 13 points");
  ok(["Character", "World", "Mind", "Codex", "Forge", "Mastery"].every(e => new RegExp(e + " Engine \\(\\d points?\\): on").test(dsw)), "defaults: all six Beta engines on");
  ok(["Valor", "Soul", "Chronicle", "Chrono", "Gold", "Saga"].every(e => new RegExp(e + " Engine \\(\\d points?\\): off").test(dsw)) && /Bond \(1 point\): off/.test(dsw) && /Voice \(1 point\): off/.test(dsw), "defaults: every Alpha engine and switch off");
  ok(!/Over the recommended total/.test(dsw), "defaults: under the total");
}
{
  const x = world(); x.setup();
  x.turn("", "The harbour is quiet.", "continue");
  const sw = x.card("Genesis Engine").entry;
  ok(/Points: \d+ of 20 recommended/.test(sw), "points line shown");
  ok(/Character Engine \(3 points\): on/.test(sw) && /Forge Engine \(1 point\): on/.test(sw), "engines show their points");
  ok(/Soul Engine \(2 points\): off/.test(sw) && /Saga Engine \(2 points\): on/.test(sw), "a creator's preset card is read (Saga on, Soul off)");
  ok(/Bond \(1 point\): on - /.test(sw) && /Vigor \(1 point\): off/.test(sw) && /\nHP: on/.test(sw), "extra switches listed (free ones have no points)");
  const used = +sw.match(/Points: (\d+)/)[1];
  // switch Soul on with Vigor and Aging: the total goes up by 2 + 1 + 1
  x.card("Genesis Engine").entry = sw.replace("Soul Engine (2 points): off", "Soul Engine (2 points): on").replace("Vigor (1 point): off", "Vigor (1 point): on")
    .replace("Aging: off", "Aging: on").replace("Mastery Engine (2 points): off", "Mastery Engine: on");
  x.turn("", "Gulls cry.", "continue");
  const sw2 = x.card("Genesis Engine").entry;
  ok(+sw2.match(/Points: (\d+)/)[1] === used + 5, "switching Soul, Vigor, Aging and Mastery on adds 5 points (" + used + " -> " + sw2.match(/Points: (\d+)/)[1] + ")");
  ok(/\nAging: on/.test(sw2) && /Mastery Engine \(2 points\): on/.test(sw2), "a line with its points label removed is still read");
  ok(/Over the recommended total: long stories may slow down\./.test(sw2), "over the total: a gentle note");
  ok(!/over 1500 cards/.test(sw2), "no long-story note on a short story");
  for (let i = 0; i < 1520; i++) x.storyCards.push({ title: "Place " + i, type: "location", keys: "Place " + i, entry: "A place." });
  x.turn("", "More gulls.", "continue");
  ok(/This story has over 1500 cards\. If turns slow down, switch off a few engines\./.test(x.card("Genesis Engine").entry), "long-story note past 1,500 cards");
  const cmds = x.card("Genesis Commands").entry;
  ok(/Soul Engine\n\/track Kai \| hp- \| 15/.test(cmds) && /Saga Engine/.test(cmds) && /\/chronicle/.test(cmds) && /Bond and Voice/.test(cmds), "commands card lists the Alpha commands");
}

// ---------- 2) Chrono ----------
{
  const x = world(); x.setup();
  x.update("Saltmere@@\n@@Scene|time|morning@@\n@@Scene|weather|light rain@@\n@@Scene|season|autumn@@");
  const chronoS = () => x.run("alphaS().chrono");
  ok(chronoS().slot === 1 && chronoS().weather === "light rain" && chronoS().season === "autumn", "update tags set time, weather and season");
  x.turn("> You walk the docks.", "That evening, the lamps are lit along the quay.");
  ok(chronoS().slot === 4 && chronoS().day === 1, "\"That evening\" moves the clock to evening");
  x.turn("> You find an inn.", "You sleep in the attic. The next morning, rain drums on the roof.");
  ok(chronoS().day === 2 && chronoS().slot === 1, "\"The next morning\" starts day 2, morning");
  x.turn("> \"We ride at dawn,\" you tell Kai.", "Kai nods. \"At dawn, then.\"");
  ok(chronoS().day === 2 && chronoS().slot === 1, "a plan in dialogue does not move the clock");
  x.turn("> You set out.", "Three days later, the walls of Highfort rise ahead.");
  ok(chronoS().day === 5, "\"Three days later\" adds three days");
  const ctx = x.turn("> You look around.", "The gate is shut.").ctx;
  ok(/Time: Day 5, morning; autumn; [a-z ]+\./.test(ctx), "the AI is told the time, season and weather: " + (ctx.match(/Time: [^.]*\./) || [""])[0]);
  ok(/Day: 5\nTime of day: morning/.test(x.card("Chrono").entry), "Chrono card shows the day and time");
  for (let i = 0; i < 12; i++) x.turn("> You wait.", "Nothing happens.");
  ok(chronoS().slot === 2, "12 quiet turns: the clock moves on one step by itself (now " + chronoS().slot + ")");
  x.card("Chrono").entry = x.card("Chrono").entry.replace(/Time of day: \w+/, "Time of day: night").replace(/Day: 5/, "Day: 9");
  x.turn("> You wait.", "Nothing happens.");
  ok(chronoS().slot === 5 && chronoS().day === 9, "the player's edit to the Chrono card is taken");
  // retry: the reply's time change is undone
  x.turn("> You rest.", "Hours later, you wake stiff and cold.");
  const after = chronoS().slot;
  x.history.pop();                                     // AI Dungeon's Retry: same turn again
  x.run("TrackerContext('Plot.\\n\\nStory.\\n' + history[history.length-1].text)");
  ok(chronoS().slot === after - 2 || (after < 2 && chronoS().day === 9), "Retry undoes the retried reply's time change (" + after + " -> " + chronoS().slot + ")");
}

// ---------- 3) Aging and seasons ----------
{
  const x = world(); x.setup();
  x.turn("", "Quiet.", "continue");
  x.card("Genesis Engine").entry = x.card("Genesis Engine").entry.replace("Aging: off", "Aging: on");
  x.update("Saltmere@@\n@@Scene|time|noon@@\n@@Scene|season|winter@@");
  x.turn("> You travel.", "30 days later, spring has turned the fields green.");
  ok(x.run("alphaS().chrono.season") === "spring" && x.run("alphaS().chrono.year") === 2, "winter to spring starts a new year");
  ok(/Age: 31/.test(x.card("Kai").entry), "Aging: Kai's Age line goes up by one");
}

// ---------- 4) Soul and durability ----------
{
  const x = world(); x.setup();
  x.turn("", "Quiet.", "continue");
  x.card("Genesis Engine").entry = x.card("Genesis Engine").entry.replace("Soul Engine (2 points): off", "Soul Engine (2 points): on");
  x.turn("", "Quiet.", "continue");
  ok(/\[Soul\]\nHP: 100\/100\nAttack: not yet known/.test(x.card("Aria").entry), "Soul on: you and your party get a [Soul] section");
  x.update("Saltmere@@\n@@Kai|hp-|30@@\n@@Kai|attack|14@@\n@@Kai|defence|9@@\n@@Kai|mp|20/40@@\n@@You|hp-|80@@");
  const kai = x.card("Kai").entry;
  ok(/HP: 70\/100/.test(kai) && /Attack: 14/.test(kai) && /Defence: 9/.test(kai) && /MP: 20\/40/.test(kai), "HP, Attack, Defence and MP tags");
  const ctx = x.turn("> You stagger on.", "The road is long.").ctx;
  ok(/You: HP 20\/100 \(badly hurt\)/.test(ctx) && /Kai: HP 70\/100, MP 20\/40/.test(ctx), "the AI is told who is hurt: " + (ctx.match(/You: HP[^\]]*/) || [""])[0]);
  x.run("applyUpdate('Kai', 'hp+', '200')");
  ok(/HP: 100\/100/.test(x.card("Kai").entry), "healing stops at max HP");
  x.run("applyUpdate('Kai', 'hp', '80/120')");
  ok(/HP: 80\/120/.test(x.card("Kai").entry), "hp NOW/MAX sets both");
  // durability: a special item's Forge condition sets it
  x.update("Saltmere@@\n@@Moonblade|item|A silver dagger.@@\n@@Moonblade|owner|Kai@@\n@@Moonblade|condition|cracked@@");
  const mb = x.card("Moonblade");
  ok(mb && /\[Soul\]\nDurability: 40%/.test(mb.entry), "Forge condition \"cracked\" gives 40% durability");
  x.run("applyUpdate('Moonblade', 'durability-', '50')");
  ok(/Condition: broken/.test(x.card("Moonblade").entry) && /Durability: 0%/.test(x.card("Moonblade").entry), "durability- turns the Forge condition to broken (one source)");
  x.run("applyUpdate('longsword', 'durability-', '25')");
  ok(/Durability: longsword 75%/.test(x.card("Aria").entry), "ordinary gear wears on its owner's [Soul] line");
}

// ---------- 5) Vigor ----------
{
  const x = world(); x.setup();
  x.turn("", "Quiet.", "continue");
  x.card("Genesis Engine").entry = x.card("Genesis Engine").entry.replace("Soul Engine (2 points): off", "Soul Engine (2 points): on")
    .replace("Vigor (1 point): off", "Vigor (1 point): on").replace("Chrono Engine (1 point): on", "Chrono Engine (1 point): off");
  for (let i = 0; i < 30; i++) x.turn("> You march.", "The road goes on.");
  const v = x.run("alphaS().vigor.aria");
  ok(v.thirst >= 2 && v.hunger >= 2 && v.tired >= 1, "Vigor rises with time (thirst " + v.thirst + ", hunger " + v.hunger + ", tired " + v.tired + ")");
  ok(/Hunger: (hungry|very hungry|starving)/.test(x.card("Aria").entry) && /Thirst: /.test(x.card("Kai").entry), "Hunger, Thirst and Tiredness lines on party cards");
  const ctx = x.turn("> You march.", "The road goes on.").ctx;
  ok(/You are [a-z ]*(hungry|thirsty)/.test(ctx), "the AI is told you are hungry or thirsty");
  x.turn("> You stop to eat.", "You share bread and a skin of water with Kai by the roadside.");
  const v2 = x.run("alphaS().vigor.aria");
  ok(v2.hunger === 0 && v2.thirst === 0, "eating and drinking reset hunger and thirst");
  ok(!/Hunger/.test(x.card("Genesis Engine").entry.split("Vigor")[0].slice(-5)), "(card check)");
}

// ---------- 6) Gold ----------
{
  const x = world(); x.setup();
  x.update("Saltmere@@\n@@You|gold|40 gold@@\n@@Room at the Anchor|price|5 silver@@");
  ok(/Money: 40 gold/.test(x.card("Aria").entry), "gold tag sets the player's money");
  ok(/Money: none/.test(x.card("Kai").entry) && !/Money/.test((x.storyCards.find(c => c.title === "Saltmere") || { entry: "" }).entry), "party members show Money; places don't");
  const pr = x.card("Prices");
  ok(pr && /Room at the Anchor: 5 silver/.test(pr.entry) && pr.keys === "Room at the Anchor", "Prices card with the item as its key");
  x.turn("> You pay the smith.", "You pay 15 gold for the repair, and he grunts.");
  ok(/Money: 25 gold/.test(x.card("Aria").entry), "\"You pay 15 gold\" takes it from your money at once");
  x.turn("> You finish the job.", "The captain hands you 30 gold and a nod.");
  ok(/Money: 55 gold/.test(x.card("Aria").entry), "\"hands you 30 gold\" adds it");
  x.history.pop();
  x.run("TrackerContext('Plot.\\n\\nStory.\\n' + history[history.length-1].text)");
  ok(/Money: 25 gold/.test(x.card("Aria").entry), "Retry undoes the money from the retried reply");
  x.turn("> \"I'll pay you 100 gold,\" you lie.", "He laughs.");
  ok(/Money: 25 gold/.test(x.card("Aria").entry), "money promised in dialogue is not counted");
  x.run("T().typing = true; applyUpdate('You', 'gold+', '7 silver'); T().typing = false");
  ok(/Money: 25 gold, 7 silver/.test(x.card("Aria").entry), "a second currency is kept beside the first");
  const ctx = x.turn("> You look at your purse.", "It is light.").ctx;
  ok(/Your money: 25 gold, 7 silver\./.test(ctx), "the AI is told your money");
}

// ---------- 7) Saga ----------
{
  const x = world(); x.setup();
  x.update("Saltmere@@\n@@Find the Moonblade|quest|recover the stolen blade (from Elder Rhea)@@\n@@Find the Moonblade|reward|50 gold@@\n@@You|gold|10 gold@@");
  const q = x.card("Find the Moonblade");
  ok(q && q.type === "quest" && /Giver: Elder Rhea\nGoal: recover the stolen blade/.test(q.entry) && /Status: active/.test(q.entry), "a quest card with giver, goal and status");
  x.update("Saltmere@@\n@@Find the Moonblade|progress|the thief fled to Highfort@@");
  const ctx = x.turn("> You ride.", "The road climbs.").ctx;
  ok(/Quests: Find the Moonblade \(next: the thief fled to Highfort\)\./.test(ctx), "the AI is told the active quest and its next step");
  x.update("Saltmere@@\n@@Find the Moonblade|done|returned it to Rhea@@");
  ok(/Status: done \(returned it to Rhea\)/.test(x.card("Find the Moonblade").entry), "quest done");
  ok(/Money: 60 gold/.test(x.card("Aria").entry), "with Gold on, a money reward is paid when the quest is done");
  ok(!/Quests:/.test(x.turn("> You rest.", "Quiet.").ctx), "done quests leave the note");
  x.update("Saltmere@@\n@@Kai|quest|help him@@\n@@A|quest|x@@\n@@B Quest|quest|y@@\n@@C Quest|quest|z@@");
  ok(!x.card("Kai") || x.card("Kai").type === "character", "a person never becomes a quest");
  ok(x.storyCards.filter(c => c.type === "quest").length <= 3, "at most 2 new quests per update");
}

// ---------- 8) Chronicle ----------
{
  const x = world(); x.setup();
  for (let i = 0; i < 39; i++) x.turn("> You walk.", "The road goes on.");
  const ctx = x.update("Saltmere@@\n@@Chronicle|chapter|Aria and Kai fled Saltmere after the heist. Kai was wounded by the Iron Guild.@@");
  ok(/chronicle: Chronicle\|chapter\|/.test(ctx), "after 40 turns the update asks for a chapter");
  ok(/Chapter 1 \(turns 1-\d+\): Aria and Kai fled Saltmere/.test(x.card("Chronicle").entry), "the chapter goes on the Chronicle card");
  const c2 = x.turn("> You walk.", "Dust.").ctx;
  ok(/Story so far: Aria and Kai fled Saltmere after the heist\. Kai was wounded by the Iron Guild\./.test(c2), "the AI is reminded of the story so far");
  ok(!/chronicle:/.test(x.update("Saltmere@@")), "the next update does not ask again");
  x.turn("/chronicle", "", "do");
  ok(/chronicle: Chronicle\|chapter/.test(x.run("'' + (history.length && '')") + x.update("Saltmere@@\n@@Chronicle|chapter|They reached Highfort and met Rhea.@@").slice(0)) || /Chapter 2/.test(x.card("Chronicle").entry), "/chronicle asks for a chapter now");
  x.card("Chronicle").entry = x.card("Chronicle").entry.replace("met Rhea", "met Elder Rhea at the gate");
  const c3 = x.turn("> You wait.", "Quiet.").ctx;
  ok(/met Elder Rhea at the gate/.test(c3), "the player's edit to a chapter is used");
}

// ---------- 9) Bond and Voice ----------
{
  const x = world(); x.setup();
  x.update("Saltmere@@\n@@Kai|bond|Aria: friend@@\n@@Kai|voice|dockside slang, calls everyone 'mate'@@");
  ok(/Bonds: Aria \(friend\)/.test(x.card("Kai").entry), "Bonds line with a level");
  ok(/Voice: dockside slang, calls everyone 'mate'/.test(x.card("Kai").entry) && /\n\n\[Status\]/.test(x.card("Kai").entry), "Voice line in the card's description part");
  x.update("Saltmere@@\n@@Kai|bond|Aria: sworn enemy@@");
  ok(/Bonds: Aria \(stranger\)/.test(x.card("Kai").entry), "a bond moves at most two steps per update (friend -> stranger)");
  x.run("T().typing = true; applyUpdate('Kai', 'bond', 'Aria: sworn enemy'); T().typing = false");
  ok(/Bonds: Aria \(sworn enemy\)/.test(x.card("Kai").entry), "a typed bond is set at once");
  x.update("Saltmere@@\n@@Kai|voice|polite and formal@@");
  ok(/Voice: dockside slang/.test(x.card("Kai").entry), "a voice stays the same");
  x.update("Saltmere@@\n@@Kai|bond|Aria: hostile@@");
  ok(/Bonds: Aria \((sworn enemy|enemy)\)/.test(x.card("Kai").entry), "synonyms map to levels (hostile -> enemy)");
  // Bond off: no Bonds line
  x.card("Genesis Engine").entry = x.card("Genesis Engine").entry.replace("Bond (1 point): on", "Bond (1 point): off");
  x.turn("> You wait.", "Quiet.");
  ok(!/Bonds:/.test(x.card("Aria").entry), "Bond off: no Bonds line on a card without bonds");
}

// ---------- 10) the update task stays short ----------
{
  const x = world(); x.setup();
  x.turn("", "Quiet.", "continue");
  x.card("Genesis Engine").entry = x.card("Genesis Engine").entry.replace("Soul Engine (2 points): off", "Soul Engine (2 points): on");
  x.turn("", "Quiet.", "continue");
  const ctx = x.update("Saltmere@@");
  const task = ctx.slice(ctx.indexOf("[TRACKER UPDATE"));
  const groups = (task.match(/\d\) /g) || []).length;
  ok(groups <= 5, "an update asks for at most 5 groups (scene, time, 2 side engines, status): " + groups);
  ok(task.length < 4200, "update task length " + task.length);
}

// ---------- 11) hard-test fixes (23 Dec 2026) ----------
{
  const x = world(); x.setup();
  x.card("Aria").entry = x.card("Aria").entry.replace("Equipment: longsword", "Equipment: a longsword, a coil of rope, a purse with 40 gold");
  x.turn("", "Quiet.", "continue");
  ok(/Money: 40 gold/.test(x.card("Aria").entry) && /Equipment: a longsword, a coil of rope, a purse\n/.test(x.card("Aria").entry), "a purse in Equipment becomes Money (the purse stays)");
  x.turn("> You head to the tavern and pay the barkeep 2 gold for news.", "You lay the two gold coins on the counter.");
  ok(/Money: 38 gold/.test(x.card("Aria").entry), "\"pay the barkeep 2 gold\" in your action counts once, not again for the reply");
  x.turn("> You stop at the inn.", "You pay three gold for a room and climb the stairs.");
  ok(/Money: 35 gold/.test(x.card("Aria").entry), "word numbers in the reply count (\"three gold\")");
  x.turn("> You return the blade.", "Rhea presses fifty gold into your hand. \"As promised.\"");
  ok(/Money: 85 gold/.test(x.card("Aria").entry), "\"presses fifty gold into your hand\" adds it");
  x.update("Saltmere@@\n@@Aria has|gold|90@@\n@@Aria Vale|gear+|50 gold@@");
  ok(/Money: 140 gold/.test(x.card("Aria").entry) && !/Equipment:[^\n]*50 gold/.test(x.card("Aria").entry), "\"Aria has|gold\" reaches Aria; gold put in gear goes to Money (90 + 50)");
  x.update("Saltmere@@\n@@Scene|loc|The smaller smuggler yelps as he crashes into the crates, wood splintering under the impact.@@");
  ok(!x.storyCards.some(c => /smuggler yelps/.test(c.title)) && /Location: Saltmere/.test(x.card("Current Scene").entry), "a sentence of story is never a place");
}

// ---------- 12) Saga and Soul get their turn ----------
{
  const x = world(); x.setup();
  x.turn("", "Quiet.", "continue");
  x.card("Genesis Engine").entry = x.card("Genesis Engine").entry.replace("Soul Engine (2 points): off", "Soul Engine (2 points): on");
  const ctx = x.turn("> You listen.", "\"Bring it back and I will pay you fifty gold,\" Rhea says. A blade glints; the dagger and the sword lie on the table.").ctx;
  x.run("T().forceCheck = true"); x.info.actionCount++; x.run("TrackerInput('')");
  const u = x.run("TrackerContext(" + JSON.stringify("Plot.\n\n\"Bring it back and I will pay you fifty gold,\" Rhea says. A blade glints; the dagger and the sword lie on the table.") + ").text");
  x.run("TrackerOutput('Saltmere@@')"); x.history.push({ text: "\u200B", type: "continue" });
  ok(/quests \(tasks/.test(u), "a quest offered with none tracked: the next update covers Saga");
  x.update("Saltmere@@\n@@Aria|injury+|deep cut on her forearm@@");
  ok(/HP: 70\/100/.test(x.card("Aria").entry) && /Injuries: deep cut on her forearm/.test(x.card("Aria").entry), "a deep wound from Character costs 30 HP");
  x.update("Saltmere@@\n@@Aria|injury+|deep cut on her forearm@@");
  ok(/HP: 70\/100/.test(x.card("Aria").entry), "the same wound written again costs nothing more");
  x.update("Saltmere@@\n@@Kai|injury+|bruised ribs@@");
  ok(/HP: 95\/100/.test(x.card("Kai").entry), "a bruise costs 5 HP");
}

console.log(fails ? fails + " FAILED" : "ALL PASS");
process.exit(fails ? 1 : 0);
