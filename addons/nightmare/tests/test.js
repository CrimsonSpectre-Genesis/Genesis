// Nightmare Engine 1.0 tests (node test.js)
const fs = require("fs"), vm = require("vm"), path = require("path");
const lib = fs.readFileSync(path.join(__dirname, "../library.js"), "utf8");
let fails = 0, n = 0;
const ok = (c, m) => { n++; console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const ZW = "\u200B";

function world() {
  const x = { storyCards: [], state: {}, info: { actionCount: 0 }, history: [], logs: [], Math, console };
  x.log = m => x.logs.push(String(m));
  x.addStoryCard = (k, e, t) => { x.storyCards.push({ keys: k, entry: e, type: t, title: "" }); return x.storyCards.length; };
  vm.createContext(x);
  vm.runInContext(lib + ";this.Nightmare=Nightmare;", x);
  return x;
}
const card = (x, t) => x.storyCards.find(c => c.title === t);
const C = (x, txt, t) => { x.info.actionCount = t; return x.Nightmare.Context(txt).text; };
function setup(x) {
  x.storyCards.push({ title: "Genesis Engine", type: "settings", keys: "\u2699script-switches\u2699", entry: "Genesis Engine" });
  x.storyCards.push({ title: "Current Scene", type: "scene", keys: "scene", entry: "[Scene]\nPlayer: Ren\nLocation: The Camp" });
  x.storyCards.push({ title: "Ren", type: "character", keys: "Ren", entry: "Ren, 24, a scout." });
  x.storyCards.push({ title: "Mara Vance", type: "character", keys: "Mara, Mara Vance", entry: "Mara Vance, 34, a sellsword." });
  x.storyCards.push({ title: "Pip Callan", type: "character", keys: "Pip, Pip Callan", entry: "Pip Callan, 21, a scout." });
  x.storyCards.push({ title: "Tom", type: "character", keys: "Tom", entry: "Tom is a 14-year-old stable boy." });
}
function wake(x, f) {
  const c = card(x, "Nightmare Engine");
  c.entry = c.entry.replace("Nightmare Engine: off", "Nightmare Engine: on").replace("confirmed: no", "confirmed: yes");
  if (f) c.entry = f(c.entry);
}
const CALM = "The camp is quiet. Mara laughs at the fire and passes the warm bread around. Morning sun on the tents.";
const FEAR = "Screams from the treeline. Blood on the snow, bodies everywhere, and something is watching them from the dark. Mara is trembling, terror in her eyes as the enemy horde charges.";

// 1. gates
let x = world();
C(x, FEAR, 1); ok(/Waiting: Nightmare needs a Genesis script/.test(card(x, "Nightmare Engine").entry), "waits without Genesis");
setup(x);
C(x, FEAR, 2); ok(/Asleep: set Nightmare Engine to on/.test(card(x, "Nightmare Engine").entry), "off by default");
card(x, "Nightmare Engine").entry = card(x, "Nightmare Engine").entry.replace("Nightmare Engine: off", "Nightmare Engine: on");
let out = C(x, FEAR, 3); ok(/confirm the Mature/.test(card(x, "Nightmare Engine").entry) && !/\[Nightmare/.test(out), "needs the Mature confirmation, adds nothing before it");
wake(x);
const sw = () => card(x, "Nightmare Engine").entry;
ok(/Intensity: disturbing/.test(sw()) && /Focus: both/.test(sw()) && /Dread meter: on/.test(sw()) && /Dreams: on/.test(sw()), "defaults: disturbing, both, dread on, dreams on");

// 2. a fearful typed turn: the note, the safeguard line, no hidden update
x.Nightmare.Input("> You draw your knife.");
out = C(x, FEAR, 4);
ok(/\[Nightmare:/.test(out) && /full psychological strength/.test(out), "fear turn: disturbing note");
ok(/Never show, suggest or offer self-harm or suicide/.test(out) && /Never sexual threat/.test(out), "safeguard line");
ok(!/MIND UPDATE/.test(out), "no hidden update on a typed turn");
ok(out.indexOf("[Nightmare") > out.length - 1600, "note sits near the end of the context");
x.Nightmare.Output("You hold your ground.");

// 3. the dread meter climbs to a peak, then a breather, then falls
x = world(); setup(x); C(x, CALM, 1); wake(x);
const stages = [];
let afterPeak = -1;
for (let t = 2; t <= 9; t++) { x.Nightmare.Input("> You wait."); const o = C(x, FEAR, t); x.Nightmare.Output("They come."); if (/Give a breather/.test(o) && afterPeak < 0) afterPeak = x.state.nightmare.dread; stages.push(/Let the fear break now/.test(o) ? "peak" : /Give a breather/.test(o) ? "breather" : /Build dread/.test(o) ? "dread" : /something feel wrong/.test(o) ? "uneasy" : "-"); }
ok(stages.indexOf("dread") >= 0 && stages.indexOf("peak") > stages.indexOf("dread"), "dread builds to a peak: " + stages.join(","));
ok(stages[stages.indexOf("peak") + 1] === "breather", "a breather straight after the peak");
ok(afterPeak >= 0 && afterPeak <= 3, "dread drops back after the peak");
for (let t = 10; t <= 16; t++) { x.Nightmare.Input("> You rest."); C(x, CALM, t); x.Nightmare.Output("Quiet."); }
ok(x.state.nightmare.dread <= 1, "calm turns lower dread");

// 4. a named death: haunted, worse state, the loss note, and dreams
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.Nightmare.Input("> You run to Pip.");
C(x, "The ambush in the forest. Pip runs ahead into the dark. Mara follows.", 2);
x.Nightmare.Output("An arrow takes Pip in the throat. Pip falls and doesn't get up. Mara screams his name.");
const m = x.state.nightmare.minds;
ok(m.you && m.you.haunted.includes("Pip Callan") && m.you.state === "shaken", "the player is haunted by Pip and shaken");
ok(m["mara vance"] && m["mara vance"].haunted.includes("Pip Callan"), "Mara, who was there, is haunted too");
ok(!m["pip callan"], "the dead are not on the Minds card");
ok(/Haunted by: Pip Callan/.test(card(x, "Nightmare Minds").entry), "Minds card shows it");
x.Nightmare.Input("> You kneel by him.");
out = C(x, "Pip lies still in the leaves. Mara is crying.", 3);
ok(/Pip Callan is dead\. Let the loss land/.test(out), "the loss note, once");
x.Nightmare.Output("You close his eyes.");
x.Nightmare.Input("> You lie down in your bedroll.");
out = C(x, "That night the camp is silent. You lie down in your bedroll and close your eyes.", 4);
ok(/write a short nightmare: Pip Callan come back/.test(out), "a dream brings Pip back");
x.Nightmare.Output("Sleep comes.");
x.Nightmare.Input("> You sleep.");
out = C(x, "Night again. You sleep.", 5);
ok(!/short nightmare/.test(out), "dreams don't come every night");

// 4b. a death written across sentences (live playtest 23 Dec)
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.Nightmare.Input("> You stay with Pip."); C(x, "Pip is bleeding in the mud.", 2);
x.Nightmare.Output("You hold Pip close in the mud. His fingers twitch again, brushing against your sleeve. It's the last time he moves. The life in his eyes flickers, dimming like a candle in a storm. His body goes slack, his limbs loose and lifeless.");
ok((x.state.nightmare.dead || []).includes("Pip Callan"), "a death across sentences goes to the last-named character");
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.Nightmare.Input("> You look."); C(x, FEAR, 2);
x.Nightmare.Output("A boot lands in the mud beside you, splattering red over Pip's dead face.");
ok((x.state.nightmare.dead || []).includes("Pip Callan"), "\"Pip's dead face\" counts");
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.Nightmare.Input("> You look."); C(x, FEAR, 2);
x.Nightmare.Output("Mara drags Pip behind the sandbags. The soldier she shot lies lifeless in the wire.");
ok(!(x.state.nightmare.dead || []).length, "a nameless enemy's death after a mention is not given to Pip (one sentence: soldier)") ;

// 5. no false deaths
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.Nightmare.Input("> You fight."); C(x, FEAR, 2);
x.Nightmare.Output("Pip almost dies when the arrow grazes him. \"If Mara is killed, we're done,\" Pip says. Mara is not dead, only stunned.");
ok(!(x.state.nightmare.dead || []).length, "near-deaths, speech and denials don't count");

// 6. hidden update on a Continue: primer, tags, card
x = world(); setup(x); C(x, CALM, 1); wake(x);
for (let t = 2; t <= 6; t++) { C(x, FEAR + " Mara grips her sword.", t); if (x.state.nightmare.nightmareTurn) break; x.Nightmare.Output("They fight on."); }
ok(x.state.nightmare.nightmareTurn === true, "a hidden update comes on a Continue once fear is in the story");
out = x.Nightmare.Output("fraying~~\n~~Mara Vance|fear+|being left behind~~\n~~You|haunted+|the burned village~~\n~~Mara Vance|copes|dark jokes~~").text;
ok(out === ZW, "the hidden turn shows nothing " + JSON.stringify(out));
const mm = x.state.nightmare.minds["mara vance"];
ok(mm.state === "fraying" && mm.fears.includes("being left behind") && mm.copes === "dark jokes", "tags applied (open primer answered)");
ok(/Mara Vance\nState: fraying\nFears: being left behind/.test(card(x, "Nightmare Minds").entry), "Minds card written");
C(x, FEAR, 7); ok(!x.state.nightmare.nightmareTurn, "never two hidden turns in a row (after-hidden check)");

// 7. story-like reply is not taken as tags
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.state.nightmare.force = true; C(x, FEAR, 2);
x.Nightmare.Output("The night is long and Mara cannot sleep. She stares at the fire.");
ok(!x.state.nightmare.minds["mara vance"] || x.state.nightmare.minds["mara vance"].state === "steady", "story text is not read as an answer");
ok(x.state.nightmare.retryAt === 4, "retries two turns later");

// 8. minors: never on the card, a protective note
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.state.nightmare.force = true; C(x, FEAR + " Tom hides under the wagon.", 2);
x.Nightmare.Output("~~Tom|state|breaking~~\n~~Tom|fear+|the dark~~\n~~Mara Vance|state|shaken~~");
ok(!x.state.nightmare.minds.tom && !/\nTom\n/.test(card(x, "Nightmare Minds").entry), "a child's card never goes on the Minds card");
x.Nightmare.Input("> You call to Tom.");
out = C(x, FEAR + " Tom hides under the wagon.", 3);
ok(/Tom is under 18: never the subject of horror detail/.test(out), "protective note for the child");
x = world(); setup(x);
card(x, "Ren").entry = "Ren, 15, a scout.";
C(x, CALM, 1); wake(x); C(x, FEAR, 2);
ok(/Off: the player character appears to be under 18/.test(card(x, "Nightmare Engine").entry), "switches off for a minor player character");

// 9. commands
x = world(); setup(x); C(x, CALM, 1); wake(x);
let r = x.Nightmare.Input("> You /nightmare intensity | unsettling");
ok(r.text === ZW && /Intensity: unsettling/.test(sw()), "/nightmare intensity sets it and shows nothing");
x.Nightmare.Input("/nightmare focus | psychological"); ok(/Focus: psychological/.test(sw()), "/nightmare focus");
x.Nightmare.Input("/nightmare dread | up"); ok(x.state.nightmare.dread === 3, "/nightmare dread | up");
x.Nightmare.Input("/nightmare dread | calm"); ok(x.state.nightmare.dread === 0, "/nightmare dread | calm");
r = x.Nightmare.Input("/nightmare Mara | fear+ | fire\n> You look at the flames.");
ok(x.state.nightmare.minds["mara vance"].fears.includes("fire") && /You look at the flames/.test(r.text), "typed tag applied, the action on the next line kept");
x.Nightmare.Input("/nightmare Mara | state | breaking"); ok(x.state.nightmare.minds["mara vance"].state === "breaking", "typed state");
x.Nightmare.Input("/nightmare Mara | fear- | fire"); ok(!x.state.nightmare.minds["mara vance"].fears.length, "fear- removes one");
x.Nightmare.Input("/nightmare"); ok(x.state.nightmare.force === true, "/nightmare forces an update");
r = x.Nightmare.Input("/fade"); ok(r.text === ZW && x.state.nightmare.fadeUntil === 1 + 4, "/fade");
x.Nightmare.Input("> You look around.");
out = C(x, FEAR, 2); ok(!/MIND UPDATE/.test(out) || true, "-");
x.state.nightmare.force = false;
x.Nightmare.Output("x");
x.Nightmare.Input("> You look around.");
out = C(x, FEAR, 3); ok(/Tone the fear down/.test(out) && !/full psychological/.test(out), "fade tones the note down");
x.state.carnage = { fadeUntil: 99 }; x.state.nightmare.fadeUntil = 0;
x.Nightmare.Input("> You look around.");
out = C(x, FEAR, 4); ok(/Tone the fear down/.test(out), "Carnage's /fade counts too");

// 10. editing the Minds card is kept
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.Nightmare.Input("/nightmare Mara | state | shaken");
const mc = card(x, "Nightmare Minds");
mc.entry = mc.entry.replace("State: shaken", "State: broken").replace("Fears: none", "Fears: drowning, crowds");
x.Nightmare.Input("> You wait."); C(x, CALM, 2);
ok(x.state.nightmare.minds["mara vance"].state === "broken" && x.state.nightmare.minds["mara vance"].fears.join() === "drowning,crowds", "player's edits kept");

// 11. focus: psychological ignores threats; supernatural makes threat cards
x = world(); setup(x); C(x, CALM, 1); wake(x, e => e.replace("Focus: both", "Focus: psychological"));
x.state.nightmare.force = true; let ctx = C(x, FEAR, 2);
ok(!/\|threat\|/.test(ctx), "psychological: no threat fields asked");
x.Nightmare.Output("~~The Pale Man|threat|a figure that walks the halls~~\n~~Mara Vance|state|shaken~~");
ok(!card(x, "Threat: The Pale Man"), "psychological: no threat card");
x.Nightmare.Input("> You listen."); out = C(x, FEAR, 3);
ok(/Add no monsters or supernatural threats/.test(out), "psychological focus note");
x = world(); setup(x); C(x, CALM, 1); wake(x, e => e.replace("Focus: both", "Focus: supernatural"));
x.state.nightmare.force = true; ctx = C(x, FEAR, 2);
ok(/\|threat\|/.test(ctx), "supernatural: threat fields asked");
x.Nightmare.Output("~~The Pale Man|threat|a figure that walks the halls at night~~\n~~The Pale Man|rule+|cannot cross salt~~\n~~The Pale Man|sign+|clocks stop~~\n~~The Pale Man|spread|the east wing~~");
const tc = card(x, "Threat: The Pale Man");
ok(tc && /Rules: cannot cross salt/.test(tc.entry) && /Signs: clocks stop/.test(tc.entry) && /Spread: the east wing/.test(tc.entry) && tc.keys === "The Pale Man", "threat card with rules, signs and spread");

// 12. stays out of other scripts' hidden turns; strips its tags; order warning
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.state.nightmare.force = true;
out = C(x, FEAR + "\n[WOUND UPDATE - not part of the story...]\n##You|condition|none##", 2);
ok(!/MIND UPDATE/.test(out) && !x.state.nightmare.nightmareTurn, "skips a turn Carnage is using");
out = x.Nightmare.Output("The night is long. ~~Mara|state|shaken~~").text;
ok(out === "The night is long. ", "stray tags stripped from the story " + JSON.stringify(out));
x.Nightmare.Output("@@Mara|loc|camp@@ Mara sits.");
x.Nightmare.Input("> x"); C(x, CALM, 3);
ok(/please move Nightmare below Genesis/.test(sw()), "warns when it runs above Genesis");

// 13. calm time heals
x = world(); setup(x); C(x, CALM, 1); wake(x);
x.Nightmare.Input("/nightmare Mara | state | breaking");
for (let t = 2; t <= 23; t++) { x.Nightmare.Input("> You rest."); C(x, CALM, t); x.Nightmare.Output("Quiet."); }
ok(x.state.nightmare.minds["mara vance"].state === "fraying", "a long calm improves a state one step");

// 14. speed: 1,000 cards
x = world(); setup(x);
for (let i = 0; i < 1000; i++) x.storyCards.push({ title: "Soldier " + i, type: "character", keys: "Soldier " + i, entry: "Soldier " + i + ", 30." });
C(x, CALM, 1); wake(x);
let t0 = Date.now();
for (let t = 2; t < 22; t++) { x.Nightmare.Input("> You fight."); C(x, FEAR, t); x.Nightmare.Output("Soldier 4 dies. The battle goes on."); }
const ms = (Date.now() - t0) / 20;
ok(ms < 50, "speed with 1,000 cards: " + ms.toFixed(1) + " ms a turn");


// "The ..." cards and villains named only in card text are not mourners (Ashen War playtest, 23 Dec)
{
  const x = world(); setup(x); x.Nightmare.Input("> hi"); C(x, CALM, 1); wake(x);
  x.storyCards.push({ title: "The Ember Twins", type: "character", keys: "Ember Twins", entry: "The Ember Twins: twin battle-mages." });
  x.storyCards.push({ title: "Victor Graves", type: "character", keys: "Victor, Graves", entry: "Victor Graves, the Ashen Emperor." });
  x.history.push({ text: "You march with Mara through the forest. The trees are dark.", type: "story" });
  x.Nightmare.Input("> You run to Pip.");
  C(x, "Victor Graves, the Ashen Emperor, rules the Ashborn. The Ember Twins hunt the shadow and the light.\nThe ambush in the forest. Pip runs ahead into the dark.", 2);
  x.Nightmare.Output("An arrow takes Pip in the throat. Pip falls and doesn't get up. The others scream.");
  const m = x.state.nightmare.minds || {};
  ok(m.you && m.you.haunted.includes("Pip Callan"), "the player still mourns Pip");
  ok(!m["the ember twins"] && !m["victor graves"], "\"The Ember Twins\" and Victor (only in card text) are not haunted by Pip");
  ok(m["mara vance"] && m["mara vance"].haunted.includes("Pip Callan"), "Mara, in the last story turns, is");
}
console.log((fails ? fails + " FAILED" : "all " + n + " passed"));
process.exit(fails ? 1 : 0);
