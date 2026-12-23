/* ============================ GENESIS ALPHA ENGINES ============================ */
// Soul (with Vigor), Chronicle, Chrono (Weather, Seasons, Aging), Gold, Saga, and the
// Bond and Voice switches of the Character Engine. Added to Genesis Beta by
// tools/build_alpha.py (with the Valor Engine). Every engine has its own switch on the
// "Genesis Engine" card, and every engine and extra switch shows its points there.
const ALPHA = {
  // Chrono
  slots: ["dawn", "morning", "noon", "afternoon", "evening", "night", "midnight"],
  seasons: ["spring", "summer", "autumn", "winter"],
  daysPerSeason: 30,
  timeDrift: 12,                  // story turns with no sign of time passing before the clock moves on by itself
  chronoCard: { title: "Chrono", type: "settings", keys: "\u2699chrono\u2699" },
  weather: {
    spring: ["clear", "mild sunshine", "light rain", "showers", "cloudy", "morning fog"],
    summer: ["hot sun", "clear", "warm and humid", "thunderstorms", "clear", "hazy"],
    autumn: ["cool and clear", "overcast", "light rain", "blustery wind", "fog", "heavy rain"],
    winter: ["cold and clear", "snow", "sleet", "freezing fog", "overcast", "biting wind"],
    "": ["clear", "cloudy", "light rain", "fog", "windy", "clear"],
  },
  // Chronicle
  chapterEvery: 40,               // story turns per chapter
  keepChapters: 8,                // chapters kept in full; older ones are folded into "Earlier"
  noteChapters: 2,                // chapters the AI is reminded of every turn
  chronicleCard: { title: "Chronicle", type: "settings", keys: "\u2699chronicle\u2699" },
  // Gold
  currency: "gold",
  pricesCard: { title: "Prices", type: "lore" },
  keepPrices: 15,
  // Saga
  questType: "quest",
  questsPerUpdate: 2,
  noteQuests: 3,
  // Soul
  maxHp: 100,
  durabilityBands: [[0, "broken"], [40, "cracked"], [60, "battered"], [80, "worn"], [100, "good"]],
  // Vigor: levels 0 to 4
  vigor: {
    hunger: ["fed", "peckish", "hungry", "very hungry", "starving"],
    thirst: ["quenched", "thirsty", "very thirsty", "parched", "desperate for water"],
    tired:  ["rested", "a little tired", "tired", "exhausted", "about to collapse"],
  },
  vigorTurns: { thirst: 10, hunger: 14, tired: 18 },   // with Chrono off: story turns per step
  vigorSlots: { thirst: 2, hunger: 3, tired: 4 },      // with Chrono on: times of day per step
  // Bond
  bondLevels: ["sworn enemy", "enemy", "rival", "wary", "stranger", "acquaintance", "friend", "ally", "close ally"],
  bondStep: 2,                    // the most a bond moves in one update (typed commands move it freely)
  taskBudget: 3100,               // characters: a longer update task makes the AI write story instead of tags (hard test, 23 Dec 2026)
  // points: a guide only, never enforced
  pointsTotal: 20,
  longStory: 1500,                // cards: past this (measured 23 Dec 2026: about 0.5 s per hook at 2,000 cards, 1.4 s at 3,000), the card suggests switching a few engines off if turns slow down
};
const POINTS = { character: 3, world: 2, mind: 3, codex: 2, forge: 1, mastery: 2, valor: 2,
  soul: 2, chronicle: 3, chrono: 1, gold: 1, saga: 2 };
// extra switches: those that add a feature cost 1 point; those that only pick what an engine covers are free
const ALPHA_PARTS = [
  { key: "bond",       engine: "character", label: "Bond",       on: false, points: 1, about: "relationship levels from sworn enemy to close ally, on a Bonds line" },
  { key: "voice",      engine: "character", label: "Voice",      on: false, points: 1, about: "a Voice line on each character card, so they always sound the same" },
  { key: "hp",         engine: "soul",      label: "HP",         on: true,  points: 0 },
  { key: "attack",     engine: "soul",      label: "Attack",     on: true,  points: 0 },
  { key: "defence",    engine: "soul",      label: "Defence",    on: true,  points: 0 },
  { key: "mp",         engine: "soul",      label: "MP",         on: true,  points: 0 },
  { key: "durability", engine: "soul",      label: "Durability", on: true,  points: 0 },
  { key: "vigor",      engine: "soul",      label: "Vigor",      on: false, points: 1, about: "hunger, thirst and tiredness for you and your party" },
  { key: "weather",    engine: "chrono",    label: "Weather",    on: true,  points: 1 },
  { key: "seasons",    engine: "chrono",    label: "Seasons",    on: true,  points: 0 },
  { key: "aging",      engine: "chrono",    label: "Aging",      on: false, points: 0, about: "an Age line on a card goes up by one each year" },
];
const alphaS = () => (T().alpha = T().alpha || {});
const partOn = k => { const p = ALPHA_PARTS.find(x => x.key === k); return !!p && engineOn(p.engine) && (T().alphaParts || {})[k] !== false; };
const scenePlayer = () => readScene(findCard(TRACK.sceneTitle)).player || "";
const pointWord = n => n + (n === 1 ? " point" : " points");
function sceneGroup() {
  const sc = readScene(findCard(TRACK.sceneTitle));
  return [sc.player, ...sc.party].filter(Boolean);
}
const inGroup = n => sceneGroup().some(g => lc(g) === lc(n));
// "You" -> the player's name; "Valentina" -> "Valentina Morelli" (the name on the card)
function alphaWho(name) {
  name = (name || "").trim();
  if (isYou(name) || SCENE_NAMES.includes(lc(name))) return scenePlayer() || "";
  const c = findCard(name, TRACK.characterType);
  return c && isCharCard(c) ? c.title : name;
}
function settingsCard(spec) {
  let card = storyCards.find(c => c.keys === spec.keys || (lc(c.title) === lc(spec.title) && lc(c.type) === spec.type));
  if (!card) {
    if (typeof addStoryCard !== "function") return null;
    addStoryCard(spec.keys, "", spec.type);
    card = storyCards.find(c => c.keys === spec.keys);
    if (!card) return null;
    card.entry = "";
  }
  if (card.title !== spec.title) card.title = spec.title;
  if (card.type !== spec.type) card.type = spec.type;
  if (card.keys !== spec.keys) card.keys = spec.keys;        // never triggers in the story
  return card;
}
const cardLine = (entry, label) => { const m = (entry || "").match(new RegExp("^\\s*" + label + "\\s*:\\s*(.*)$", "mi")); return m ? m[1].trim() : ""; };
// story text with dialogue taken out: plans and memories in quotes never move the clock or the purse
const narration = t => (t || "").replace(/["\u201C][^"\u201D\n]*["\u201D]/g, " ");

/* ------------------------------- CHRONO ------------------------------- */
// Time of day, days passing, seasons and weather, on a "Chrono" card the player can edit.
function chronoS() {
  const a = alphaS();
  if (!a.chrono) a.chrono = { day: 1, slot: -1, season: "", dayInSeason: 1, year: 1, weather: "", quiet: 0 };
  return a.chrono;
}
const slotIndex = w => ALPHA.slots.indexOf(lc(w).replace(/^(the\s+)?(early|late)\s+/, "").replace(/time$/, "").trim());
function daysPerSeason() { return Math.max(1, parseInt(alphaS().dps, 10) || ALPHA.daysPerSeason); }
function rollWeather() {
  if (!partOn("weather")) return;
  const list = ALPHA.weather[partOn("seasons") ? chronoS().season : ""] || ALPHA.weather[""];
  chronoS().weather = list[Math.floor(Math.random() * list.length)];
}
function newDay(n) {
  const c = chronoS();
  n = Math.max(1, Math.min(400, n || 1));
  for (let i = 0; i < n; i++) {
    c.day++;
    c.dayInSeason++;
    if (c.dayInSeason > daysPerSeason()) {
      c.dayInSeason = 1;
      if (c.season) {
        const si = ALPHA.seasons.indexOf(c.season);
        c.season = ALPHA.seasons[(si + 1) % 4];
        if (c.season === "spring") newYear();
      }
    }
    if (!c.season && (c.day - 1) % (daysPerSeason() * 4) === 0) newYear();
  }
  rollWeather();
  soulRest(0.25);                 // a new day: everyone recovers a little
}
function newYear() {
  const c = chronoS();
  c.year++;
  if (!partOn("aging")) return;
  for (const card of storyCards) {
    if (!isCharCard(card)) continue;
    const re = /^([ \t]*Age[ \t]*:[ \t]*)(\d{1,3})\b/mi;
    if (re.test(card.entry || "")) {
      card.entry = card.entry.replace(re, (_, p, n) => p + (parseInt(n, 10) + 1));
      genesisLog(card.title + " is a year older");
    }
  }
}
// move the clock on by n times of day (wrapping past midnight starts a new day)
function advanceSlots(n) {
  const c = chronoS();
  if (c.slot < 0) return;
  for (let i = 0; i < n; i++) {
    c.slot++;
    if (c.slot >= ALPHA.slots.length) { c.slot = 0; newDay(1); }
    vigorTick("slot");
  }
}
// set the time of day; an earlier time than now means the next day has come
function setSlot(w, sameDay) {
  const c = chronoS(), i = slotIndex(w);
  if (i < 0) return false;
  if (c.slot < 0) { c.slot = i; return true; }
  if (i === c.slot) return true;
  if (i > c.slot) { advanceSlots(i - c.slot); return true; }
  if (sameDay) { c.slot = i; return true; }
  advanceSlots(ALPHA.slots.length - c.slot + i);
  return true;
}
const NUM_WORDS = { eleven: 11, twelve: 12, fifteen: 15, eighty: 80, seventy: 70, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, ninety: 90, hundred: 100, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, several: 3, few: 2, a_few: 2 };
const numWord = w => { w = lc(w); return /^\d+$/.test(w) ? parseInt(w, 10) : NUM_WORDS[w.replace(/\s+/g, "_")] || NUM_WORDS[w] || 0; };
const TIME_CUES = [
  [/\b(?:a|one|two|three|four|five|six|seven|ten|several|a few|\d+)\s+weeks?\s+later\b/i, m => ({ days: 7 * (numWord(m[0].split(/\s+week/i)[0].replace(/\s+/g, " ").trim()) || 1) })],
  [/\b(a|an|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|ninety|several|few|\d+)\s+days?\s+later\b/i, m => ({ days: numWord(m[1]) || 1 })],
  [/\b(?:the\s+)?(?:next|following)\s+(?:day|morning)\b|\bthe\s+morning\s+after\b/i, () => ({ days: 1, slot: "morning", keepDay: true })],
  [/\b(?:dawn\s+breaks|at\s+(?:first\s+light|dawn|daybreak)|sunrise|the\s+sun\s+rises|as\s+dawn)\b/i, () => ({ slot: "dawn" })],
  [/\b(?:at\s+noon|midday|high\s+noon)\b/i, () => ({ slot: "noon" })],
  [/\b(?:that\s+afternoon|in\s+the\s+afternoon|by\s+afternoon)\b/i, () => ({ slot: "afternoon" })],
  [/\b(?:dusk|sunset|the\s+sun\s+sets|that\s+evening|evening\s+falls|by\s+evening)\b/i, () => ({ slot: "evening" })],
  [/\b(?:night\s+falls|nightfall|that\s+night|darkness\s+falls|the\s+moon\s+rises|by\s+nightfall)\b/i, () => ({ slot: "night" })],
  [/\bmidnight\b/i, () => ({ slot: "midnight" })],
  [/\b(?:(?:a\s+few|several|some|many|two|three|\d+)\s+)?hours\s+(?:later|pass)\b/i, () => ({ slots: 2 })],
  [/\b(?:an|one)\s+hour\s+(?:later|passes)\b/i, () => ({ slots: 1 })],
];
const TIME_NOT = /\b(yesterday|last\s+night|tomorrow|tonight|remember|remembers|recall|recalls|dream|dreams|will|would|plan|plans)\b/i;
// signs of time passing in the story (outside dialogue) move the clock with no hidden turn
function chronoCues(text) {
  if (!engineOn("chrono")) return;
  const c = chronoS();
  let best = null;
  for (const sentence of narration(text).split(/(?<=[.!?])\s+/)) {
    if (TIME_NOT.test(sentence)) continue;
    for (const [re, f] of TIME_CUES) {
      const m = sentence.match(re);
      if (m) { best = f(m); break; }              // the latest sign in the text wins
    }
  }
  if (!best) {
    if (c.slot >= 0 && ++c.quiet >= ALPHA.timeDrift) { c.quiet = 0; advanceSlots(1); }
    return;
  }
  c.quiet = 0;
  if (best.days) { newDay(best.days); if (best.slot) c.slot = slotIndex(best.slot); }
  else if (best.slot) setSlot(best.slot);
  else if (best.slots) advanceSlots(best.slots);
}
function chronoTag(key, op, value) {
  const c = chronoS();
  value = lc(value).replace(/[.]+$/, "");
  if (key === "time") { setSlot(value, !!T().typing); return; }
  if (key === "day") {
    if (!T().typing) return;     // the AI adds a day too readily (hard test): days pass with the time of day and story cues
    const n = parseInt(value, 10);
    if (op === "+") newDay(n || 1);
    else if (n > 0) { if (n > c.day) newDay(n - c.day); else c.day = n; }
    return;
  }
  if (key === "season" && partOn("seasons")) {
    const s = ALPHA.seasons.find(x => value.includes(x)) || (/\bfall\b/.test(value) ? "autumn" : "");
    if (s && s !== c.season) { c.season = s; }
    return;
  }
  if (key === "weather" && partOn("weather")) { if (value && !EMPTY_WORDS.test(value)) c.weather = shortNote(value, 40); }
}
function chronoText() {
  const c = chronoS(), bits = [];
  bits.push("Day " + c.day + (c.slot >= 0 ? ", " + ALPHA.slots[c.slot] : ""));
  if (partOn("seasons") && c.season) bits.push(c.season);
  if (partOn("weather") && c.weather) bits.push(c.weather);
  return bits.join("; ");
}
function chronoNote() {
  if (!engineOn("chrono")) return "";
  return "Time: " + chronoText() + ".";
}
function writeChronoCard() {
  if (!engineOn("chrono")) return;
  const card = settingsCard(ALPHA.chronoCard);
  if (!card) return;
  const c = chronoS();
  let e = "Chrono - the world's clock. Change a value after its colon and the story follows it.\n" +
    "Day: " + c.day + "\nTime of day: " + (c.slot >= 0 ? ALPHA.slots[c.slot] : "unknown") + "\n(dawn, morning, noon, afternoon, evening, night or midnight)";
  if (partOn("seasons")) e += "\nSeason: " + (c.season || "unknown") + "\nDay of the season: " + c.dayInSeason + "\nDays per season: " + daysPerSeason();
  if (partOn("weather")) e += "\nWeather: " + (c.weather || "unknown");
  e += "\nYear: " + c.year;
  if (card.entry !== e) card.entry = e;
  alphaS().chronoWritten = e;
}
// the player changed the Chrono card: take their values
function readChronoCard() {
  if (!engineOn("chrono")) return;
  const card = storyCards.find(x => x.keys === ALPHA.chronoCard.keys);
  if (!card || card.entry === alphaS().chronoWritten) return;
  const c = chronoS(), e = card.entry || "";
  const day = parseInt(cardLine(e, "Day"), 10); if (day > 0) c.day = day;
  const si = slotIndex(cardLine(e, "Time of day")); if (si >= 0) c.slot = si;
  const se = lc(cardLine(e, "Season")); if (ALPHA.seasons.includes(se)) c.season = se;
  const ds = parseInt(cardLine(e, "Day of the season"), 10); if (ds > 0) c.dayInSeason = ds;
  const dps = parseInt(cardLine(e, "Days per season"), 10); if (dps > 0) alphaS().dps = dps;
  const w = cardLine(e, "Weather"); if (w && lc(w) !== "unknown") c.weather = w;
  const y = parseInt(cardLine(e, "Year"), 10); if (y > 0) c.year = y;
  alphaS().chronoWritten = "";
}

/* ------------------------------- SOUL ------------------------------- */
// HP, Attack, Defence and MP in a [Soul] section on character cards; durability for
// equipment. With the Forge Engine on, a special item's Forge condition sets its durability.
const SOUL_FIELDS = ["HP", "Attack", "Defence", "MP", "Durability", "Hunger", "Thirst", "Tiredness"];
function readSoul(card) { return readFields(splitCard(card.entry).blocks["[Soul]"] || "", SOUL_FIELDS); }
function writeSoul(card, o) {
  const sp = splitCard(card.entry);
  const lines = [];
  if (partOn("hp") || o.HP) lines.push("HP: " + (o.HP || ALPHA.maxHp + "/" + ALPHA.maxHp));
  if (partOn("attack") || o.Attack) lines.push("Attack: " + (o.Attack || TRACK.pending));
  if (partOn("defence") || o.Defence) lines.push("Defence: " + (o.Defence || TRACK.pending));
  if (partOn("mp") || o.MP) lines.push("MP: " + (o.MP || TRACK.pending));
  if (o.Durability) lines.push("Durability: " + o.Durability);
  if (partOn("vigor") && inGroup(card.title)) {
    const v = vigorOf(card.title);
    lines.push("Hunger: " + ALPHA.vigor.hunger[v.hunger], "Thirst: " + ALPHA.vigor.thirst[v.thirst], "Tiredness: " + ALPHA.vigor.tired[v.tired]);
  }
  sp.blocks["[Soul]"] = lines.join("\n");
  if (sp.blocks["[Status]"] === undefined && engineOn("character")) sp.blocks["[Status]"] = statusText(card, {});
  joinCard(card, sp.body, sp.blocks);
}
const parsePool = s => { const m = (s || "").match(/(-?\d+)\s*(?:\/\s*(\d+))?/); return m ? { now: parseInt(m[1], 10), max: m[2] ? parseInt(m[2], 10) : 0 } : null; };
// "60", "60/120", "-15" with op -, "+10" with op +
function poolValue(old, op, value, defMax) {
  const p = parsePool(old) || { now: defMax, max: defMax };
  if (!p.max) p.max = defMax || p.now;
  const v = parsePool(value);
  if (!v) return old;
  if (op === "-") p.now -= Math.abs(v.now);
  else if (op === "+") p.now += Math.abs(v.now);
  else { p.now = v.now; if (v.max) p.max = v.max; }
  if (v.max && op) p.max = v.max;
  if (p.max < 1) p.max = 1;
  p.now = Math.max(0, Math.min(p.max, p.now));
  return p.now + "/" + p.max;
}
function soulCard(name, create) {
  const who = alphaWho(name);
  if (!who) return null;
  const card = trackedCharCard(who, create);
  return card && isCharCard(card) ? card : null;
}
const DURA_WORDS = [[100, /\b(new|pristine|perfect|flawless|repaired|restored|reforged|polished|good|fine|sharp|mended)\b/i],
  [80, /\b(worn|scratched|nicked|chipped|scuffed|used)\b/i], [60, /\b(battered|dented|damaged|bent|notched|frayed|scorched)\b/i],
  [40, /\b(cracked|splintered|failing|badly damaged)\b/i], [0, /\b(broken|shattered|destroyed|ruined|snapped|useless)\b/i]];
function durabilityFromCondition(cond) {
  let best = null;
  for (const [n, re] of DURA_WORDS) if (re.test(cond || "")) best = best === null ? n : Math.min(best, n);
  return best;
}
const durabilityWord = n => { let w = "broken"; for (const [at, word] of ALPHA.durabilityBands) if (n >= at) w = word; return w; };
// a special item's durability, shown in a [Soul] section on its Forge card
function forgeDurability(card) {
  if (!card || !partOn("durability")) return;
  const f = readFields(splitCard(card.entry).blocks["[Forge]"] || "", FORGE);
  const n = durabilityFromCondition(f.Condition);
  const sp = splitCard(card.entry);
  const want = "Durability: " + (n === null ? 100 : n) + "%";
  if (sp.blocks["[Soul]"] !== want) { sp.blocks["[Soul]"] = want; joinCard(card, sp.body, sp.blocks); }
}
function durabilityTag(item, op, value) {
  if (!partOn("durability")) return;
  const v = parseInt(value, 10);
  if (isNaN(v)) return;
  const fc = engineOn("forge") ? findForgeCard(codexName(item)) : null;
  if (fc) {
    // Forge's condition is the one source: the new durability becomes a condition word
    const f = readFields(splitCard(fc.entry).blocks["[Forge]"] || "", FORGE);
    const now = durabilityFromCondition(f.Condition);
    const n = Math.max(0, Math.min(100, op === "-" ? (now === null ? 100 : now) - Math.abs(v) : op === "+" ? (now === null ? 100 : now) + Math.abs(v) : v));
    updateForge(fc.title, "condition", "", durabilityWord(n));
    forgeDurability(fc);
    return;
  }
  // ordinary gear: on its owner's [Soul] Durability line
  const owner = storyCards.find(c => isCharCard(c) && splitList(readStatus(c.entry).gear).some(g => baseItem(g) === baseItem(item) || lc(g) === lc(item)))
    || soulCard("You", true);
  if (!owner) return;
  const o = readSoul(owner);
  const list = splitList(o.Durability).map(x => { const m = x.match(/^(.*?)\s+(\d+)%$/); return m ? [m[1], parseInt(m[2], 10)] : null; }).filter(Boolean);
  const i = list.findIndex(x => lc(x[0]) === lc(item) || baseItem(x[0]) === baseItem(item));
  const now = i >= 0 ? list[i][1] : 100;
  const n = Math.max(0, Math.min(100, op === "-" ? now - Math.abs(v) : op === "+" ? now + Math.abs(v) : v));
  if (i >= 0) list[i][1] = n; else list.push([item.trim(), n]);
  o.Durability = list.map(x => x[0] + " " + x[1] + "%").join(", ");
  writeSoul(owner, o);
}
function soulTag(name, key, op, value) {
  if (key === "durability") { durabilityTag(name, op, value); return; }
  if (["hunger", "thirst", "tired"].includes(key)) { vigorTag(name, key, op, value); return; }
  const part = key === "defense" ? "defence" : key;
  if (!partOn(part)) return;
  for (const n of splitNames(name)) {
    const card = soulCard(n, true);
    if (!card) continue;
    const o = readSoul(card);
    if (part === "hp") o.HP = poolValue(o.HP, op, value, ALPHA.maxHp);
    else if (part === "mp") o.MP = poolValue(o.MP, op, value, (parsePool(value) || {}).max || (parsePool(value) || {}).now || 50);
    else {
      const label = part === "attack" ? "Attack" : "Defence";
      const v = parseInt(value, 10);
      if (isNaN(v)) continue;
      const now = parseInt(o[label], 10) || 0;
      o[label] = String(Math.max(0, op === "-" ? now - Math.abs(v) : op === "+" ? now + Math.abs(v) : v));
    }
    writeSoul(card, o);
  }
}
// rest: everyone with a [Soul] section gets back a share of their HP (and all MP after sleep)
function soulRest(share, sleep) {
  if (!engineOn("soul")) return;
  for (const card of storyCards) {
    if (!isCharCard(card) || splitCard(card.entry).blocks["[Soul]"] === undefined) continue;
    const o = readSoul(card);
    const hp = parsePool(o.HP), mp = parsePool(o.MP);
    let changed = false;
    if (hp && hp.max && hp.now < hp.max && hp.now > 0) { o.HP = Math.min(hp.max, hp.now + Math.ceil(hp.max * share)) + "/" + hp.max; changed = true; }
    if (mp && mp.max && mp.now < mp.max && sleep) { o.MP = mp.max + "/" + mp.max; changed = true; }
    if (changed) writeSoul(card, o);
  }
}
// you and your party always have a [Soul] section while Soul is on
function ensureSoul() {
  if (!engineOn("soul")) return;
  for (const n of sceneGroup()) {
    const card = trackedCharCard(n, false);
    if (!card || !isCharCard(card)) continue;
    const sp = splitCard(card.entry);
    const o = readSoul(card);
    const before = sp.blocks["[Soul]"];
    writeSoul(card, o);
    if (before === undefined) genesisLog("added a [Soul] section to " + card.title);
  }
}
// characters whose Attack, Defence or MP are still blank (asked for at most 2 updates each)
function needsSoul() {
  if (!engineOn("soul") || !["attack", "defence", "mp"].some(partOn)) return [];
  const asked = (alphaS().soulAsked = alphaS().soulAsked || {});
  return storyCards.filter(c => isCharCard(c) && splitCard(c.entry).blocks["[Soul]"] !== undefined && (asked[lc(c.title)] || 0) < 2)
    .filter(c => { const o = readSoul(c); return (partOn("attack") && !o.Attack) || (partOn("defence") && !o.Defence) || (partOn("mp") && !o.MP); })
    .map(c => c.title).slice(0, 4);
}
function soulNote() {
  if (!engineOn("soul")) return "";
  const bits = [];
  for (const n of sceneGroup()) {
    const card = trackedCharCard(n, false);
    if (!card || !isCharCard(card)) continue;
    const o = readSoul(card), hp = parsePool(o.HP), mp = parsePool(o.MP);
    const who = lc(n) === lc(scenePlayer()) ? "You" : n.split(/\s+/)[0];
    const s = [];
    if (partOn("hp") && hp) s.push("HP " + hp.now + "/" + hp.max + (hp.now <= 0 ? " (down: unconscious or dying, the story decides)" : hp.now <= hp.max * 0.25 ? " (badly hurt)" : hp.now <= hp.max * 0.5 ? " (hurt)" : ""));
    if (partOn("mp") && mp && mp.max) s.push("MP " + mp.now + "/" + mp.max + (mp.now <= 0 ? " (spent: no magic left)" : ""));
    if (s.length && (who === "You" || (hp && hp.now < hp.max) || (mp && mp.now < mp.max))) bits.push(who + ": " + s.join(", "));
  }
  return bits.length ? bits.join("; ") + "." : "";
}

/* ------------------------------- VIGOR ------------------------------- */
// Hunger, thirst and tiredness for you and your party (a Soul switch, off by default).
function vigorOf(name) {
  const v = (alphaS().vigor = alphaS().vigor || {});
  return (v[lc(name)] = v[lc(name)] || { hunger: 0, thirst: 0, tired: 0 });
}
function vigorTick(kind) {
  if (!partOn("vigor")) return;
  const a = alphaS();
  a.vigorClock = a.vigorClock || { thirst: 0, hunger: 0, tired: 0 };
  const every = kind === "slot" ? ALPHA.vigorSlots : ALPHA.vigorTurns;
  for (const k of Object.keys(every)) {
    if (++a.vigorClock[k] < every[k]) continue;
    a.vigorClock[k] = 0;
    for (const n of sceneGroup()) { const v = vigorOf(n); v[k] = Math.min(4, v[k] + 1); }
  }
}
const EAT = /\b(eat|eats|ate|eating|meal|breakfast|lunch|supper|dinner|feast|devour|devours|devoured|wolf(?:s|ed)?\s+down|bite\s+of|stew|bread)\b/i;
const DRINK = /\b(drink|drinks|drank|drinking|sip|sips|sipped|gulp|gulps|gulped|water|ale|wine|tea|coffee|canteen|waterskin)\b/i;
const SLEEP = /\b(sleep|sleeps|slept|sleeping|asleep|nap|naps|napped|doze|dozes|dozed|rest\s+for\s+the\s+night|turn\s+in|turned\s+in|bed\s+down|bedded\s+down|wake|wakes|woke|awaken|awakens|awoke)\b/i;
function vigorCues(text) {
  if (!partOn("vigor")) return;
  const t = narration(text);
  const reset = [];
  if (EAT.test(t)) reset.push("hunger");
  if (DRINK.test(t) || EAT.test(t) && /\b(drink|ale|wine|water)\b/i.test(t)) reset.push("thirst");
  if (SLEEP.test(t)) reset.push("tired");
  if (!reset.length) return;
  for (const n of sceneGroup()) { const v = vigorOf(n); for (const k of reset) v[k] = 0; }
  if (reset.includes("tired")) soulRest(0.5, true);
}
function vigorTag(name, key, op, value) {
  if (!partOn("vigor")) return;
  const words = ALPHA.vigor[key];
  const SHORT = { hungry: 2, starving: 4, tired: 2, exhausted: 3, thirsty: 1 };
  let lvl = words.findIndex(w => lc(value) === w);
  if (lvl < 0 && SHORT[lc(value)] !== undefined) lvl = SHORT[lc(value)];
  if (lvl < 0) lvl = words.findIndex(w => lc(value).includes(w));
  if (lvl < 0) { const n = parseInt(value, 10); if (!isNaN(n)) lvl = Math.max(0, Math.min(4, op === "+" ? vigorOf(alphaWho(name))[key] + n : n)); }
  if (lvl < 0) return;
  for (const n of splitNames(name)) { const who = alphaWho(n); if (who) vigorOf(who)[key] = lvl; }
}
function vigorNote() {
  if (!partOn("vigor")) return "";
  const bits = [];
  for (const n of sceneGroup()) {
    const v = vigorOf(n), s = [];
    if (v.hunger >= 2) s.push(ALPHA.vigor.hunger[v.hunger]);
    if (v.thirst >= 2) s.push(ALPHA.vigor.thirst[v.thirst]);
    if (v.tired >= 2) s.push(ALPHA.vigor.tired[v.tired]);
    if (s.length) bits.push((lc(n) === lc(scenePlayer()) ? "You are " : n.split(/\s+/)[0] + " is ") + s.join(" and "));
  }
  return bits.length ? bits.join("; ") + "." : "";
}

/* ------------------------------- GOLD ------------------------------- */
// Money on a "Money" line in each character's [Status]; prices on a "Prices" card.
const MONEY_UNIT = "(gold(?:\\s+(?:coins?|pieces?|crowns?))?|silver(?:\\s+(?:coins?|pieces?))?|copper(?:\\s+(?:coins?|pieces?))?|coins?|crowns?|marks?|credits?|dollars?|bucks|euros?|pounds?|yen|ducats?|florins?|shillings?|pennies|pence|denarii|drachmas?|bits|caps|zeni|gil|platinum)";
const unitKey = u => { u = lc(u || "").replace(/\s+(coins?|pieces?)$/, "").replace(/s$/, ""); return u === "coin" || u === "" ? (alphaS().currency || ALPHA.currency) : u === "penny" || u === "pennie" ? "penny" : u; };
function readPurse(s) {
  const purse = {};
  (s || "").replace(new RegExp("(\\d[\\d,]*)\\s*" + MONEY_UNIT + "?", "gi"), (_, n, u) => { purse[unitKey(u)] = (purse[unitKey(u)] || 0) + parseInt(n.replace(/,/g, ""), 10); return ""; });
  return purse;
}
const writePurse = p => Object.keys(p).filter(k => p[k] > 0).map(k => p[k] + " " + k).join(", ") || "none";
function goldChange(name, op, value) {
  if (!engineOn("gold")) return null;
  const card = soulCard(name, true);
  if (!card) return null;
  const s = readStatus(card.entry);
  const purse = readPurse(s.gold), add = readPurse(value);
  if (!Object.keys(add).length) {
    if (!op && value && !EMPTY_WORDS.test(value)) { s.gold = shortNote(value, 40); writeStatus(card, s); }
    return null;
  }
  if (!alphaS().currency) alphaS().currency = Object.keys(add)[0];
  if (!op) { for (const k of Object.keys(purse)) delete purse[k]; }
  for (const k of Object.keys(add)) purse[k] = Math.max(0, (purse[k] || 0) + (op === "-" ? -add[k] : add[k]));
  s.gold = writePurse(purse);
  writeStatus(card, s);
  return { card: card.title, add, op };
}
function goldTag(name, key, op, value) {
  if (key === "price") { priceTag(name, value); return; }
  for (const n of splitNames(name)) goldChange(n, op, value);
}
function priceTag(item, value) {
  if (!engineOn("gold") || !item || !value) return;
  let card = storyCards.find(c => lc(c.title) === lc(ALPHA.pricesCard.title) && lc(c.type) === ALPHA.pricesCard.type);
  if (!card) {
    if (typeof addStoryCard !== "function") return;
    addStoryCard(item.trim(), "", ALPHA.pricesCard.type);
    card = storyCards[storyCards.length - 1];
    card.title = ALPHA.pricesCard.title;
    card.entry = "Known prices:";
  }
  const lines = (card.entry || "").split("\n").slice(1).filter(l => l.includes(":") && !lc(l).startsWith(lc(item.trim()) + ":"));
  lines.push(item.trim() + ": " + shortNote(value, 40));
  while (lines.length > ALPHA.keepPrices) lines.shift();
  card.entry = "Known prices:\n" + lines.join("\n");
  card.keys = lines.map(l => l.split(":")[0].trim()).join(",");   // the AI sees prices when an item comes up
}
// money changing hands moves the purse at once, with no hidden turn. The player's own action is
// read first ("pay the barkeep 2 gold"); the reply only counts when the action named no money,
// so one payment is never counted twice ("you lay two gold coins on the counter").
const AMOUNT = "(\\d[\\d,]*|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|seventy|eighty|ninety|hundred)";
const amountNum = w => /^\d/.test(w) ? parseInt(w.replace(/,/g, ""), 10) : (numWord(w) || 0);
const PAY_VERB = "(?:pay|pays|paid|paying|spend|spends|spent|hand\\s+over|hands\\s+over|handed\\s+over|give|gives|gave|toss|tosses|tossed|slide|slides|slid|lay|lays|laid|place|places|placed|offer|offers|offered|drop|drops|dropped|count\\s+out|counted\\s+out)";
const GET_VERB = "(?:receive|receives|received|earn|earns|earned|find|finds|found|loot|loots|looted|pocket|pockets|pocketed|win|wins|won|collect|collects|collected|accept|accepts|accepted|take|takes|took|claim|claims|claimed)";
function moneyIn(text, verbs, you) {
  const out = [];
  const re = new RegExp((you ? "\\b(?:you|You|I)\\b[^.;!?\\n]{0,30}?" : "") + "\\b" + verbs + "\\b[^.;!?\\n]{0,40}?\\b" + AMOUNT + "\\s+(?:\\w+\\s+)?" + MONEY_UNIT, "g");
  let m;
  while ((m = re.exec(text))) { const n = amountNum(m[1]); if (n > 0) out.push(n + " " + m[2]); }
  return out;
}
function moneyTo(text) {
  const out = [];
  const re = new RegExp("\\b(?:hands?|gives?|pays?|tosses?|slides?|handed|gave|paid|tossed|slid|presses|pressed|counts\\s+out|counted\\s+out)\\s+(?:you|me)\\b[^.;!?\\n]{0,30}?\\b" + AMOUNT + "\\s+(?:\\w+\\s+)?" + MONEY_UNIT, "g");
  let m;
  while ((m = re.exec(text))) { const n = amountNum(m[1]); if (n > 0) out.push(n + " " + m[2]); }
  // "presses fifty gold into your hand", "slides ten silver to you"
  const re2 = new RegExp("\\b(?:presses|pressed|hands|handed|gives|gave|drops|dropped|places|placed|slides|slid|tosses|tossed|counts\\s+out|counted\\s+out|pays|paid)\\b[^.;!?\\n]{0,20}?\\b" + AMOUNT + "\\s+(?:\\w+\\s+)?" + MONEY_UNIT + "[^.;!?\\n]{0,25}?\\b(?:into|in|to)\\s+(?:your|you|my|me)\\b", "g");
  while ((m = re2.exec(text))) { const n = amountNum(m[1]); if (n > 0) out.push(n + " " + m[2]); }
  return out;
}
function goldCues(action, reply) {
  if (!engineOn("gold")) return [];
  const pl = scenePlayer() || "You", done = [];
  const act = narration(action || ""), rep = narration(reply || "");
  let pay = moneyIn(act, PAY_VERB, false), get = moneyIn(act, GET_VERB, false);
  if (!pay.length && !get.length) { pay = moneyIn(rep, PAY_VERB, true); get = moneyIn(rep, GET_VERB, true).concat(moneyTo(rep)); }
  for (const v of pay) { const r = goldChange(pl, "-", v); if (r) done.push(r); }
  for (const v of get) { const r = goldChange(pl, "+", v); if (r) done.push(r); }
  return done;
}
// money written as equipment ("a purse with 40 gold", "50 gold") goes to the Money line instead
const MONEY_ITEM = new RegExp("^(?:(?:a|an|the|his|her|your|my)\\s+)?(?:(?:small|heavy|leather|coin)\\s+)?(?:purse|pouch|bag|wallet)?\\s*(?:with|of|holding|containing)?\\s*" + AMOUNT + "\\s+(?:\\w+\\s+)?" + MONEY_UNIT + "$", "i");
function moneyFromGear() {
  if (!engineOn("gold")) return;
  for (const n of sceneGroup()) {
    const card = trackedCharCard(n, false);
    if (!card || !isCharCard(card)) continue;
    const s = readStatus(card.entry);
    const items = splitList(s.gear), keep = [];
    let found = "";
    for (const it of items) {
      const m = it.trim().match(MONEY_ITEM);
      if (!m) { keep.push(it); continue; }
      found += (found ? ", " : "") + amountNum(m[1]) + " " + m[2];
      if (/\b(purse|pouch|bag|wallet)\b/i.test(it)) keep.push(it.match(/\b(purse|pouch|bag|wallet)\b/i)[0].replace(/^/, "a "));
    }
    if (!found) continue;
    if (!readPurse(s.gold) || !Object.keys(readPurse(s.gold)).length) s.gold = writePurse(readPurse(found));
    s.gear = keep.join(", ");
    writeStatus(card, s);
  }
}
function goldNote() {
  if (!engineOn("gold")) return "";
  const card = trackedCharCard(scenePlayer(), false);
  if (!card) return "";
  const g = readStatus(card.entry).gold;
  return g ? "Your money: " + g + "." : "";
}
function goldKnown() {
  const out = [];
  for (const n of sceneGroup()) { const c = trackedCharCard(n, false); const g = c && readStatus(c.entry).gold; if (g) out.push((lc(n) === lc(scenePlayer()) ? "You" : n) + " " + g); }
  return out.join("; ");
}

/* ------------------------------- SAGA ------------------------------- */
// Quests and goals: one card per quest (type "quest") with a [Saga] section.
const SAGA = ["Giver", "Goal", "Progress", "Reward", "Status"];
const isQuestCard = c => lc(c.type) === ALPHA.questType;
function findQuest(name) {
  const k = normKey(name);
  return storyCards.find(c => isQuestCard(c) && normKey(c.title) === k) || null;
}
function readQuest(card) { return readFields(splitCard(card.entry).blocks["[Saga]"] || "", SAGA); }
function writeQuest(card, q) {
  const sp = splitCard(card.entry);
  sp.blocks["[Saga]"] = SAGA.map(l => l + ": " + (q[l] || (l === "Status" ? "active" : "none"))).join("\n");
  joinCard(card, sp.body, sp.blocks);
}
function sagaTag(name, key, op, value) {
  if (!engineOn("saga")) return;
  name = codexName(name).replace(/^quest\s*:\s*/i, "");
  if (!name || name.length > 60) return;
  let card = findQuest(name);
  if (!card) {
    if (key !== "quest" && !T().typing) return;                 // only a new quest makes a card
    if (findCard(name, TRACK.characterType) && isCharCard(findCard(name, TRACK.characterType))) return;   // a person is not a quest
    if (!T().typing && (alphaS().questsNew || 0) >= ALPHA.questsPerUpdate) return;
    alphaS().questsNew = (alphaS().questsNew || 0) + 1;
    addStoryCard(name, "", ALPHA.questType);
    card = storyCards[storyCards.length - 1];
    card.title = name;
    card.entry = name + ".";
  }
  const q = readQuest(card);
  if (key === "quest" || key === "objective") {
    const m = value.match(/^(.*?)\s*\((?:from|given by|for)\s+([^)]+)\)\s*$/i);
    q.Goal = shortNote(m ? m[1] : value, 160);
    if (m && !q.Giver) q.Giver = m[2].trim();
    if (!q.Status || q.Status === "none") q.Status = "active";
  } else if (key === "giver") q.Giver = value;
  else if (key === "progress") q.Progress = shortNote(value, 160);
  else if (key === "reward") q.Reward = shortNote(value, 80);
  else if (key === "done") {
    if (lc(q.Status).startsWith("done")) return;
    q.Status = "done" + (value && !/^(yes|done|true)$/i.test(value) ? " (" + shortNote(value, 80) + ")" : "");
    if (engineOn("gold") && q.Reward && Object.keys(readPurse(q.Reward)).length) {
      goldChange("You", "+", q.Reward);
      genesisLog("quest \"" + card.title + "\" done: reward " + q.Reward + " added to your money");
    }
  } else if (key === "failed") q.Status = "failed" + (value && !/^(yes|failed|true)$/i.test(value) ? " (" + shortNote(value, 80) + ")" : "");
  writeQuest(card, q);
}
const activeQuests = () => storyCards.filter(c => isQuestCard(c) && /^active/i.test(readQuest(c).Status || "active"));
function sagaNote() {
  if (!engineOn("saga")) return "";
  const q = activeQuests().slice(-ALPHA.noteQuests).map(c => { const r = readQuest(c); return c.title + (r.Progress ? " (next: " + shortNote(r.Progress, 70) + ")" : ""); });
  return q.length ? "Quests: " + q.join("; ") + "." : "";
}

/* ------------------------------- CHRONICLE ------------------------------- */
// Each chapter of the story is summed up on the "Chronicle" card so the AI remembers old events.
function chapters() { return (alphaS().chapters = alphaS().chapters || []); }
function chapterDue() {
  if (!engineOn("chronicle")) return false;
  if (alphaS().chronicleNow) return true;
  const last = alphaS().chapterAt || 0;
  return currentTurn() - last >= ALPHA.chapterEvery;
}
function chronicleTag(value) {
  if (!engineOn("chronicle")) return;
  value = shortNote(value, 400);
  if (!value || value.length < 15) return;
  const from = (alphaS().chapterAt || 0) + 1, to = currentTurn();
  chapters().push({ n: (alphaS().chapterNo || 0) + 1, from, to, text: value });
  alphaS().chapterNo = (alphaS().chapterNo || 0) + 1;
  alphaS().chapterAt = to;
  alphaS().chronicleNow = false;
  while (chapters().length > ALPHA.keepChapters) {
    const old = chapters().shift();
    alphaS().earlier = shortNote(((alphaS().earlier || "") + " " + old.text).trim(), 400);
  }
  genesisLog("Chronicle: chapter " + alphaS().chapterNo + " written");
}
function writeChronicleCard() {
  if (!engineOn("chronicle")) return;
  const card = settingsCard(ALPHA.chronicleCard);
  if (!card) return;
  let e = "Chronicle - the story so far, one chapter every " + ALPHA.chapterEvery + " turns. The AI is reminded of the latest chapters. Edit a chapter's text after its colon, or delete its line.";
  if (alphaS().earlier) e += "\nEarlier: " + alphaS().earlier;
  for (const ch of chapters()) e += "\nChapter " + ch.n + " (turns " + ch.from + "-" + ch.to + "): " + ch.text;
  if (!chapters().length && !alphaS().earlier) e += "\n(The first chapter is written after " + ALPHA.chapterEvery + " turns, or type /chronicle.)";
  if (card.entry !== e) card.entry = e;
  alphaS().chronicleWritten = e;
}
function readChronicleCard() {
  if (!engineOn("chronicle")) return;
  const card = storyCards.find(x => x.keys === ALPHA.chronicleCard.keys);
  if (!card || card.entry === alphaS().chronicleWritten || alphaS().chronicleWritten === undefined) return;
  const e = card.entry || "";
  const kept = [];
  e.replace(/^Chapter\s+(\d+)\s*\(turns\s+(\d+)-(\d+)\)\s*:\s*(.+)$/gmi, (_, n, f, t, x) => { kept.push({ n: +n, from: +f, to: +t, text: x.trim() }); return ""; });
  alphaS().chapters = kept;
  const earlier = cardLine(e, "Earlier");
  alphaS().earlier = earlier;
  alphaS().chronicleWritten = "";
}
function chronicleNote() {
  if (!engineOn("chronicle")) return "";
  const ch = chapters().slice(-ALPHA.noteChapters);
  if (!ch.length) return alphaS().earlier ? "Story so far: " + shortNote(alphaS().earlier, 200) : "";
  return "Story so far: " + ch.map(c => c.text.replace(/[.\s]+$/, "")).join(". ") + ".";
}

/* ------------------------------- BOND AND VOICE ------------------------------- */
const BOND_SYNONYMS = [["sworn enemy", /\b(sworn enemy|nemesis|mortal enemy|arch-?enemy|blood feud)\b/i], ["enemy", /\b(enemy|enemies|hostile|hates?|foe)\b/i],
  ["rival", /\b(rival|rivals|competitor)\b/i], ["wary", /\b(wary|suspicious|distrust(?:ful|s)?|uneasy|cautious|guarded)\b/i],
  ["stranger", /\b(stranger|strangers|unknown|neutral|just met)\b/i], ["acquaintance", /\b(acquaintance|acquainted|colleague|known|familiar)\b/i],
  ["close ally", /\b(close ally|best friend|sworn ally|inseparable|family|blood brother|blood sister)\b/i], ["ally", /\b(ally|allies|trusted|comrade|partner)\b/i],
  ["friend", /\b(friend|friends|friendly|fond)\b/i]];
function bondLevel(value) {
  const v = lc(value);
  const exact = ALPHA.bondLevels.slice().sort((a, b) => b.length - a.length).find(l => new RegExp("\\b" + l + "\\b").test(v));
  if (exact) return exact;
  for (const [lvl, re] of BOND_SYNONYMS) if (re.test(v)) return lvl;
  return "";
}
function bondTag(name, op, value) {
  if (!partOn("bond")) return;
  if (op === "-") { for (const n of splitNames(name)) { const w = alphaWho(n); if (w) setCharField(w, "bond", "-", value); } return; }
  const m = value.match(/^([^:]+):\s*(.+)$/);
  if (!m) return;
  let lvl = bondLevel(m[2]);
  if (!lvl) return;
  for (const n of splitNames(name)) {
    const who = alphaWho(n);
    if (!who) continue;
    const card = trackedCharCard(who, false);
    const other = alphaWho(m[1]) || m[1].trim();
    if (card && !T().typing) {
      // a bond moves at most a couple of steps per update
      const cur = (readStatus(card.entry).bond || "").split(/\s*,\s*/).map(p => p.match(/^(.*?)\s*\((.*)\)$/)).find(x => x && lc(x[1]) === lc(other));
      const from = cur ? ALPHA.bondLevels.indexOf(cur[2]) : -1, to = ALPHA.bondLevels.indexOf(lvl);
      if (from >= 0 && Math.abs(to - from) > ALPHA.bondStep) lvl = ALPHA.bondLevels[from + Math.sign(to - from) * ALPHA.bondStep];
    }
    setCharField(who, "bond", "", other + ": " + lvl);
  }
}
function voiceTag(name, value) {
  if (!partOn("voice")) return;
  for (const n of splitNames(name)) {
    const who = alphaWho(n);
    if (!who || lc(who) === lc(scenePlayer())) continue;        // the player's voice is the player's own
    const card = trackedCharCard(who, true);
    if (!card) continue;
    const p = bodyParts(card);
    if (p.traits.voice && !T().typing) continue;                // a voice stays the same
    p.traits.voice = shortNote(value, 120).replace(/\.$/, "");
    writeBody(card, p.text, p.traits);
  }
}
function needsVoice() {
  if (!partOn("voice")) return [];
  const asked = (alphaS().voiceAsked = alphaS().voiceAsked || {});
  return storyCards.filter(c => isCharCard(c) && !isYou(c.title) && lc(c.title) !== lc(scenePlayer()) && !isUntracked(c.title) && (asked[lc(c.title)] || 0) < 2)
    .filter(c => !bodyParts(c).traits.voice && !/\bvoice\s*:/i.test(bodyParts(c).text)).map(c => c.title).slice(0, 3);
}
function fieldShown(f, card, s) {
  if (f.key === "bond") return partOn("bond") || !!s.bond;
  if (f.key === "gold") return (engineOn("gold") && (inGroup(card.title) || !!s.gold)) || (!engineOn("gold") && !!s.gold);
  return true;
}

/* ------------------------------- ALPHA HOOK HELPERS ------------------------------- */
// update turns for the side engines that matter right now: a quest offered with none tracked yet (Saga),
// a fight or a wound (Soul)
const QUEST_OFFER = /\b(bring (?:it|him|her|them) back|(?:i|we)(?: will|'ll) pay you|reward|bounty|the job|a job|this job|hire[ds]?|quest|retrieve|rescue|find (?:the|my|our|him|her))\b/;
const FIGHT_WORDS = /\b(cut|cuts|slash|slashes|stab|stabbed|wound|wounded|bleed|bleeding|struck|strikes|hit|hits|punch|punched|arrow|bitten|burned|poison(?:ed)?|knocked)\b/g;
function alphaBoost(k, low) {
  if (k === "saga") return !activeQuests().length && QUEST_OFFER.test(low) ? 10 : 0;
  if (k === "soul") return Math.min(4, (low.match(FIGHT_WORDS) || []).length);
  return 0;
}
// Soul with Character: a new injury costs HP at once (a scratch a little, a deep wound a lot)
function injuryHp(name, value) {
  if (!engineOn("soul") || !partOn("hp")) return;
  const v = lc(value);
  const dmg = /\b(mortal|fatal|dying|severed|impaled|gut|gutted|broken|shattered|deep|stab|stabbed|run through|burned badly)\b/.test(v) ? 30
    : /\b(scratch|scrape|bruise|bruised|graze|grazed|nick|nicked|minor|sore)\b/.test(v) ? 5 : 12;
  for (const n of splitNames(name)) {
    const who = alphaWho(alphaFix(n)), card = who && trackedCharCard(who, false);
    // the same injury written again at the next update costs nothing more
    if (card && splitList(readStatus(card.entry).injury).some(i => lc(i).slice(0, 20) === v.slice(0, 20))) continue;
    soulTag(alphaFix(n), "hp", "-", String(dmg));
  }
}
// "Aria has" (the AI copied part of the instructions into the name) -> "Aria Vale", when the first word is someone's first name
function alphaFix(name) {
  name = (name || "").trim();
  if (isYou(name) || SCENE_NAMES.includes(lc(name)) || findCard(name, TRACK.characterType)) return name;
  const first = firstWord(name);
  const c = first.length > 1 && storyCards.find(x => isCharCard(x) && firstWord(x.title) === first);
  return c ? c.title : name;
}
// story text, not a name: many words, or words a name never has
const storyLike = v => { const w = (v || "").trim().split(/\s+/); return w.length > 9 || /\b(he|she|they|his|her|their|you|your|yells?|yelps?|crashes|screams?|gasps?)\b/i.test(v || ""); };
function alphaRoute(name, key, op, value) {
  if (key === "chapter") { chronicleTag(value); return true; }
  if (["time", "day", "season", "weather"].includes(key)) { if (engineOn("chrono")) chronoTag(key, op, value); return true; }
  if (["hp", "mp", "attack", "defence", "defense", "durability", "hunger", "thirst", "tired"].includes(key)) { if (engineOn("soul")) soulTag(key === "durability" ? name : alphaFix(name), key, op, value); return true; }
  if (key === "gold" || key === "price") { goldTag(alphaFix(name), key, op, value); return true; }
  if (key === "gear" && op !== "-" && engineOn("gold") && MONEY_ITEM.test((value || "").trim())) {
    const m = value.trim().match(MONEY_ITEM);
    goldTag(alphaFix(name), "gold", "+", amountNum(m[1]) + " " + m[2]);
    return true;
  }
  // a place name or location that is really a sentence of story (the AI wrote story instead of tags)
  if (key === "loc" && storyLike(value)) return true;
  if (key === "place" && storyLike(name)) return true;
  if (["quest", "objective", "giver", "progress", "reward", "done", "failed"].includes(key)) { sagaTag(name, key, op, value); return true; }
  if (key === "injury" && op === "+") injuryHp(name, value);   // and Character records the injury as usual
  if (key === "bond") { bondTag(name, op, value); return true; }
  if (key === "voice") { voiceTag(name, value); return true; }
  return false;
}
// every turn: take the player's edits to the Chrono and Chronicle cards
function alphaSync() {
  readChronoCard();
  readChronicleCard();
}
// the notes the AI reads on a story turn, in one line
function alphaNote() {
  const parts = [chronoNote(), soulNote(), vigorNote(), goldNote(), sagaNote(), chronicleNote()].filter(Boolean);
  return parts.length ? "[" + parts.join(" ") + "]" : "";
}
// a story turn's reply: time passing, meals and sleep, money changing hands. Saved first, so a Retry can undo it
function alphaCues(reply) {
  const a = alphaS();
  a.undo = { chrono: JSON.stringify(a.chrono || null), vigor: JSON.stringify(a.vigor || null), clock: JSON.stringify(a.vigorClock || null), gold: [] };
  const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
  const action = h && /^(do|say|story)$/i.test(h.type || "") ? (h.text || "") : "";
  const all = action + "\n" + (reply || "");
  if (!engineOn("chrono")) vigorTick("turn");
  chronoCues(all);
  vigorCues(all);
  a.undo.gold = goldCues(action, reply);
}
function alphaUndo() {
  const a = alphaS(), u = a.undo;
  if (!u) return;
  a.chrono = JSON.parse(u.chrono) || undefined;
  a.vigor = JSON.parse(u.vigor) || undefined;
  a.vigorClock = JSON.parse(u.clock) || undefined;
  for (const g of u.gold || []) goldChange(g.card, g.op === "-" ? "+" : "-", writePurse(g.add));
  a.undo = null;
  log("Genesis Alpha: retry, the last turn's time, vigor and money changes were undone");
}
// cards the Alpha engines keep up to date
function alphaUpkeep() {
  moneyFromGear();
  writeChronoCard();
  writeChronicleCard();
  ensureSoul();
  if (engineOn("soul") && engineOn("forge") && partOn("durability")) for (const c of storyCards) if (isForgeCard(c)) forgeDurability(c);
}
// the update task: extra groups for the Alpha engines
function alphaGroups(G) {
  if (engineOn("chrono")) G.chrono = "time: Scene|time|dawn/morning/noon/afternoon/evening/night/midnight" +
    (partOn("weather") ? ", Scene|weather|WEATHER" : "") + (partOn("seasons") ? ", Scene|season|SEASON" : "");
  const st = [];
  if (engineOn("gold")) st.push("NAME|gold|TOTAL (when money changed hands" + (goldKnown() ? "; was: " + goldKnown() : "") + ")");
  if (partOn("bond")) st.push("NAME|bond|OTHER NAME: LEVEL (sworn enemy, enemy, rival, wary, stranger, acquaintance, friend, ally, close ally)");
  if (partOn("voice") && needsVoice().length) st.push("NAME|voice|HOW THEY SPEAK (for those listed below)");
  if (st.length) G.status = (G.status ? G.status + ", " : "status: ") + st.join(", ");
  if (engineOn("soul")) {
    const s = [];
    if (partOn("hp")) s.push("NAME|hp-|DAMAGE, NAME|hp+|HEALING (out of " + ALPHA.maxHp + ")");
    if (partOn("mp")) s.push("NAME|mp-|MAGIC USED");
    if (partOn("attack") || partOn("defence")) s.push("NAME|attack|1-30, NAME|defence|1-30");
    if (partOn("durability")) s.push("ITEM|durability-|WEAR");
    if (partOn("vigor")) s.push("NAME|hunger|fed/hungry/starving, NAME|tired|rested/tired/exhausted");
    if (s.length) G.soul = "soul (You and named characters): " + s.join(", ");
  }
  if (engineOn("saga")) G.saga = "quests (tasks the player took on or was asked to do" + (engineOn("mind") ? ", or a character's goal they asked help with" : "") +
    "): QUEST NAME|quest|GOAL (from GIVER), QUEST NAME|progress|NEXT STEP, QUEST NAME|reward|REWARD, QUEST NAME|done|HOW, QUEST NAME|failed|WHY" +
    (activeQuests().length ? ". Active: " + activeQuests().slice(-4).map(c => c.title).join(", ") : "");
  if (chapterDue()) G.chronicle = "chronicle: Chronicle|chapter|WHAT HAPPENED SINCE THE LAST CHAPTER (two or three short sentences, one line)";
}
function alphaNeeds() {
  let task = "";
  const nv = needsVoice();
  if (partOn("voice") && nv.length) {
    task += "These characters still need a voice tag: " + nv.join(", ") + ".\n";
    const asked = (alphaS().voiceAsked = alphaS().voiceAsked || {});
    nv.forEach(n => { asked[lc(n)] = (asked[lc(n)] || 0) + 1; });
  }
  return task;
}
function alphaSoulNeeds() {
  const ns = needsSoul();
  if (!ns.length) return "";
  const asked = (alphaS().soulAsked = alphaS().soulAsked || {});
  ns.forEach(n => { asked[lc(n)] = (asked[lc(n)] || 0) + 1; });
  return "These characters' soul stats are not written down yet (give each attack, defence and mp numbers that fit who they are): " + ns.join(", ") + ".\n";
}
// points: a guide to how much each turn costs, never enforced
function pointsUsed(S) {
  let n = 0;
  for (const g of ENGINES) if (S[g.key]) n += POINTS[g.key] || 0;
  for (const p of ALPHA_PARTS) if (p.points && S[p.engine] && (T().alphaParts || {})[p.key] !== false) n += p.points;
  return n;
}
