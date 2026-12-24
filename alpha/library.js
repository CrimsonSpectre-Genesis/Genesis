/* =====================================================================
   GENESIS ALPHA 1.0  (Genesis Core + Character, World, Mind, Codex, Forge, Mastery, Valor,
   Soul, Chronicle, Chrono, Gold and Saga Engines; built from Genesis Beta 1.2.4)
   Alpha 1.0: six new engines on top of Genesis Beta. Soul (HP, attack, defence, MP and
   durability; Vigor: hunger, thirst and tiredness), Chronicle (a chapter summary every
   40 turns, so the AI remembers old events), Chrono (time of day, days, seasons, weather,
   aging), Gold (money and prices), Saga (quests) and Valor (named moves), plus Bond and
   Voice for the Character Engine. Each engine and extra switch shows its points on the
   "Genesis Engine" card: a guide to how much it adds to every turn, never enforced.
   Beta 1.2.4: a Guide never comes back blank. AI Dungeon's Guide looks like a Continue to
   scripts, so it could land on an update turn; if the AI writes story there, the story is shown
   and the update runs on a later Continue (and Retry of a hidden turn still gives a story).
   Beta 1.2.3: a stray quote mark the AI leaves at the start or end of a goal,
   thought or memory is removed (older cards are tidied too).
   Beta 1.2.2: tidier cards on long stories. A Location is only the place's name
   ("The Villa", never a paragraph about it) and matches the place's own card;
   a nickname card ('Nicoletta "Nico" Ferraro') joins the character's main card;
   a person is never filed as a faction, creature or lore entry; very long
   memories, thoughts and goals are shortened; and the scene follows you to a
   known place when you (or the story) say you go there, even between updates,
   with no hidden turn. A room of a place ("Morelli Villa Living Room") stays in the
   Location line without a card of its own, and a person is listed once in the party
   and in relationships under the name on their card ("Valentina", "Valentina
   Morelli"). Genesis Core also repairs these in older stories.
   Beta 1.2.1: no more blank replies. A turn the player typed always gets a story
   reply; automatic updates only run on Continue (an overdue one waits for the next
   Continue instead of taking a typed turn). /update still runs right away.
   Beta 1.2: fewer hidden turns. A hidden update never follows another hidden update
   (except /update), an update with at least one real change counts as done, and an
   empty one is tried again only once, two story turns later (if that fails too, the
   next update waits twice as long). With the Character Engine off, updates no longer
   run every 3 turns forever (the scene setup only applies to the Character Engine).
   Beta 1.1: Mastery Engine (off by default), fuller character cards (Location, Outfit,
   Equipment, Mood and ties to other characters are filled in; "none" only stays where
   a card set it on purpose), and a "Genesis Commands" card listing every command.
   1.1: no twin cards for one place/item/creature (old twins are merged), items
   never become places, gear keeps one entry per item, weapons move from outfit
   to gear, new characters get a full starting status, Retry never comes back blank.
   Keeps Story Cards updated with each character's:
     Location, Outfit, Equipment, Injuries, Mood, Relationships
   plus a "Current Scene" card: where the player is + who's with them.

   How it works:
   - About every 10 turns (change TRACK.every), on a turn where the player
     presses Continue, the AI spends that turn writing hidden tracker tags
     (that turn shows nothing in the story). The Output script reads the
     tags and updates/creates the Story Cards.
   - Every normal turn, a one-line "Current scene" note keeps the AI on track.
   - When the scene location changes, the player AND everyone in the
     party move there automatically.
   - Type /update to update the tracker right away (then press Continue).

   ZERO SETUP: players just write Plot Essentials and make Story Cards as
   normal (type "character" for people). On the first turns the script
   works out the player, location and party by itself, adds a [Status]
   block to every character card, and makes a "Current Scene" card.

   PLAYER CARD FROM PLOT ESSENTIALS: add a "PLAYER CHARACTER" block to Plot
   Essentials (Name: / Looks: / Outfit: ... with ${...} placeholders) and the
   player's card is made on the first turn. See readPlayerBlock below.

   PERSONALITY: every character gets a lasting "Personality:" line. It only
   changes after a major story event (at most once per 25 turns), and a
   "Shaped by:" line records what changed them.

   WORLD ENGINE: location cards get a [World] section (Condition, Control,
   Recent known events, Rumors). Facts only come from what happens there or news
   from someone who was there recently; anything else stays a rumor.

   MIND ENGINE: non-player characters get a [Mind] section (Goal, Thoughts,
   Memories) that the story AI reads, so NPCs act on their own goals.

   CODEX ENGINE: named factions, creatures and lore get their own cards,
   and new facts about them are added under [Codex] "Known:".

   FORGE ENGINE: special NAMED equipment, weapons, clothing, ships and vehicles
   (made by the player or the AI) get their own cards with Owner, Type,
   Condition, Where, Abilities and History. Ordinary gear is ignored.

   MASTERY ENGINE (off by default): a [Mastery] section on character cards tracks
   Skills, Magic, Powers and Abilities, learned, improved or lost as the story goes.
   Each of the four parts has its own switch on the "Genesis Engine" card.

   GENESIS ENGINE SWITCHES: a "Genesis Engine" story card lets players turn
   each engine on or off. A "Genesis Commands" card lists every command
   (it is for reference only and never affects the story).

   Plays nicely with other scripts: it only touches its own kinds of cards and
   never uses a turn another script is using for its own AI task.

   Paste each section into the matching tab in the Scenario > Scripts
   editor (Library, Input, Context, Output), replacing what's there.

   TAG / COMMAND CHEAT SHEET   (Name | field | value)
   Scene & party
     Scene | loc     | Old Mill          player + whole party move here
     Scene | join    | Kai, Mara         add to party (they move to scene)
     Scene | leave   | Kai               remove from party
     Scene | party   | Kai, Mara         replace whole party
     Scene | player  | Aria              set the player character's name
   Characters (use a comma list of names to update a group at once)
     Kai, Mara | loc | Forest            set location
     Mara | outfit   | green cloak       set outfit
     Mara | gear+    | rope, lantern     add equipment
     Mara | gear-    | torch             remove equipment
     Mara | gear     | sword, shield     replace all equipment
     Mara | injury+  | sprained ankle    add injury
     Mara | injury-  | sprained ankle    remove (healed) injury
     Mara | mood     | anxious, hopeful  set current mood
     Mara | rel      | Kai: trusts him   set relationship
     Mara | rel-     | Kai               remove relationship
     Mara | desc     | A tall ranger...  description for a new character
     Mara | personality | brave, blunt    set her personality
     Mara | grow     | colder, guarded because Kai betrayed her
                                       personality changed by a big event
   /untrack Mara   stop tracking someone (deleting a card the tracker made does the same)
   /retrack Mara   track them again
   Places
     Old Mill | place | A ruined mill.   create/describe a Location card
   World Engine
     Old Mill | condition | half burned  how the place is now
     Old Mill | control   | Iron Guild   who holds it
     Old Mill | event+    | raided at dawn
     Old Mill | rumor+    | the Guild left (from Kai)    hearsay
     Old Mill | confirm   | the Guild left               rumor becomes fact
   Mind Engine
     Kai | goal | pay off his debt       Kai | thought | she can't know
     Kai | memory+ | Mara saved him at the docks
   Codex Engine
     Iron Guild | faction | A ruthless merchant league.
     Iron Guild | fact+ | They control the north harbour.
   Mastery Engine   (a level in brackets is optional)
     Kai | skill+ | lockpicking (skilled)     Kai | skill- | lockpicking
     Mara | magic+ | fire magic (adept)       Mara | power+ | sees in the dark
     Mara | ability+ | perfect memory
   Use "none" when you type it yourself to set a field to none on purpose:
     /track Mara | gear | none
   Forge Engine
     Moonblade | item | A silver dagger forged in Blackreef.
     Moonblade | owner | Rhea         Moonblade | type | weapon
     Moonblade | condition | cracked  Moonblade | where | Saltmere
     Moonblade | ability+ | glows near the dead
     Moonblade | history+ | infused with a mana stone
   New characters and new places the player travels to get their own cards
   automatically; the AI fills in their description on the next update.
   ===================================================================== */


/* ============================ LIBRARY ============================ */

const TRACK = {
  every: 10,                      // run a tracker check every N turns
  noteWindow: 1500,               // the scene note goes before the last paragraph only if it is this close to the end
  showSceneEachTurn: true,        // add a 1-line "Current scene" note every turn
  retryGap: 2,                    // an empty update is tried once more, this many story turns later
  setupEvery: 3,                  // until player + location are known, check every N turns
  characterType: "character",     // type used for cards the script creates
  characterTypes: ["character", "npc", "companion"],  // card types that get a status block
  placeType: "location",
  sceneTitle: "Current Scene",
  sceneType: "scene",
  header: "[Status]",             // status block always sits at the BOTTOM of a card
  growthCooldown: 25,             // a character's personality can change at most once per N turns
  shapedByKeep: 3,                // how many past life-changing events to list on a card
  // World Engine
  keepEvents: 3,                  // recent known events kept per place
  keepRumors: 3,                  // rumors kept per place
  freshTurns: 30,                 // news from someone who was at a place within N turns counts as fact
  // Mind Engine
  keepMemories: 5,                // memories kept per NPC
  // Codex Engine
  codexTypes: ["faction", "creature", "lore"],
  codexPerUpdate: 3,              // at most N new codex cards per update
  keepFacts: 5,                   // known facts kept per codex card
  // Forge Engine
  forgeType: "equipment",         // card type for special named equipment
  forgeTypes: ["equipment", "item"],   // "item" = cards made by older versions
  forgePerUpdate: 3,              // at most N new equipment cards per update
  keepAbilities: 6,
  keepHistory: 5,
  // Mastery Engine
  keepMastery: 8,                 // entries kept per part (Skills, Magic, Powers, Abilities)
  // fuller cards: unknown status fields show this until the AI fills them in
  pending: "not yet known",
  fillAsks: 3,                    // updates that ask for a character's missing status
  // ordinary gear: a lone word like this is never a special named item
  plainGear: /^(the\s+)?(sword|dagger|knife|axe|spear|bow|crossbow|shield|helmet|armou?r|mail|cloak|coat|robe|boots?|gloves?|hat|ring|amulet|necklace|staff|wand|club|mace|hammer|rope|torch|lantern|pack|bag|ship|boat|cart|wagon|car|bike|gun|pistol|rifle|blade|bracers?|belt|tunic|dress|shirt|trousers|pants)s?$/i,
  // text that shows another script is running its own AI task this turn
  otherScriptTask: /parenthetical task followed by the story|ignore previous instructions|%@GEN@%|%@COM@%/i,
  fields: [
    { key: "loc",    label: "Location",      kind: "text" },
    { key: "outfit", label: "Outfit",        kind: "text" },
    { key: "gear",   label: "Equipment",     kind: "list" },
    { key: "injury", label: "Injuries",      kind: "list" },
    { key: "mood",   label: "Mood",          kind: "text" },
    { key: "rel",    label: "Relationships", kind: "map"  },
    { key: "bond",   label: "Bonds",         kind: "map"  },   // Alpha: Bond switch
    { key: "gold",   label: "Money",         kind: "text" },   // Alpha: Gold Engine
  ],
};

// the tracker keeps its own data in state.autoTracker (never clashes with other scripts)
const T = () => (state.autoTracker = state.autoTracker || {});

const ALIASES = { location: "loc", equipment: "gear", injuries: "injury", relationship: "rel",
  events: "event", rumors: "rumor", abilities: "ability", effect: "ability", effects: "ability", owners: "owner", rumour: "rumor", rumours: "rumor", thoughts: "thought",
  memories: "memory", facts: "fact", goals: "goal",
  skills: "skill", spell: "magic", spells: "magic", powers: "power", talent: "ability", talents: "ability",
  "tag-team": "tag", tagteam: "tag", sig: "signature", looks: "look",
  health: "hp", mana: "mp", money: "gold", coins: "gold", purse: "gold", tiredness: "tired", fatigue: "tired", quests: "quest",
  chronicle: "chapter", summary: "chapter", bonds: "bond" };
// which engine each tag field belongs to (anything else is the Character Engine)
const FIELD_ENGINE = { condition: "world", control: "world", event: "world", rumor: "world", confirm: "world",
  goal: "mind", thought: "mind", memory: "mind",
  faction: "codex", creature: "codex", lore: "codex", fact: "codex",
  item: "forge", equipment: "forge", owner: "forge", type: "forge", where: "forge", ability: "forge", history: "forge",
  skill: "mastery", magic: "mastery", power: "mastery",
  signature: "valor", combo: "valor", tag: "valor", look: "valor",
  chapter: "chronicle", time: "chrono", day: "chrono", season: "chrono", weather: "chrono",
  hp: "soul", mp: "soul", attack: "soul", defence: "soul", defense: "soul", durability: "soul", hunger: "soul", thirst: "soul", tired: "soul",
  gold: "gold", price: "gold", quest: "saga", objective: "saga", giver: "saga", progress: "saga", reward: "saga", done: "saga", failed: "saga",
  bond: "character", voice: "character" };
// fields the Forge Engine understands when the name is an equipment card
const FORGE_FIELDS = ["item", "equipment", "owner", "type", "where", "ability", "history", "condition", "fact", "desc", "description", "loc"];
const KNOWN_FIELDS = [...Object.keys(FIELD_ENGINE), "loc", "name", "rename", "outfit", "gear", "injury", "mood", "rel", "desc", "description",
  "personality", "grow", "growth", "place", "player", "join", "leave", "party"];
const SCENE_NAMES = ["scene", "current scene", "party", "group", "player", "you"];

// AI Dungeon strips [brackets] and <angle brackets> from AI replies, so the AI
// writes tags as @@Name|field|value@@  ([[...]] still works when typed by hand)
const TAG_RE = /(?:@@|\[\[)\s*([^|@\[\]\n]+?)\s*\|\s*([^|@\[\]\n]+?)\s*\|\s*([^@\[\]\n]+?)\s*(?:@@|\]\])/g;

const lc = s => (s || "").trim().toLowerCase();
const EMPTY_WORDS = /^(none|nothing|empty|n\/a|na|-|no items?|no equipment|unknown)$/i;
const splitList = s => (s || "").split(/\s*,\s*/).map(x => x.trim()).filter(x => x && !EMPTY_WORDS.test(x));
// one key for names that differ only in "the", case, hyphens or punctuation
//   "The Rusty Blade" = "Rusty Blade",  "Purple-Scaled Creature" = "Purple Scaled Creature"
// 1.2.2: a Location is a place's name, not a paragraph about it:
// "The Villa. A luxurious mansion on a private island..." -> "The Villa"
const ABBREV_END = /\b(st|mt|ft|dr|mr|mrs|ms|no|jr|sr)$/i;
function placeName(v) {
  let p = (v || "").trim().replace(/^["\u201C']+|["\u201D']+$/g, "").trim();
  const re = /(\.\s+(?=[A-Z])|\s+[\u2013\u2014-]\s+|:\s+|;\s+)/g;
  let m;
  while ((m = re.exec(p))) {
    const head = p.slice(0, m.index).trim();
    if (m[1].startsWith(".") && (ABBREV_END.test(head) || head.length < 3)) continue;
    if (head.length >= 3) { p = head; break; }
  }
  // "The Villa Living Room is dimly lit with candlelight" -> "The Villa Living Room"
  const verb = p.match(/^(.{3,60}?)\s+(?:is|are|was|were|has|have|lies|lie|stands|stand|sits|sit|looks|seems|feels|smells|glows|hums)\s+\S/);
  if (verb && /^(the\s+)?[A-Z0-9]/.test(verb[1])) p = verb[1];
  p = p.replace(/[.!?]+$/, "").trim();
  if (p.length > 60 && p.includes(",")) p = p.split(",").slice(0, 2).join(",").trim();
  if (p.length > 80) p = p.slice(0, 80).replace(/\s+\S*$/, "").trim();
  return p;
}
// 1.2.3: a note loses a stray quote mark the AI left at its start or end
// ('"If Aria's lying, I'll have both their hides' -> 'If Aria's lying, I'll have both their hides');
// quotes around a phrase inside the note are kept
function tidyQuotes(v) {
  let t = (v || "").trim();
  const Q = /["\u201C\u201D]/;
  const count = s => (s.match(/["\u201C\u201D]/g) || []).length;
  for (let i = 0; i < 2; i++) {
    if (t.length > 1 && Q.test(t[0]) && Q.test(t[t.length - 1]) && count(t) === 2) t = t.slice(1, -1).trim();   // "the whole note"
    if (count(t) % 2 === 1) {
      if (Q.test(t[0])) t = t.slice(1).trim();
      else if (Q.test(t[t.length - 1])) t = t.slice(0, -1).trim();
    }
  }
  return t;
}
// a long memory, thought or goal is cut to its first sentence (or about 220 characters)
function shortNote(v, max) {
  max = max || 220;
  let t = tidyQuotes(v);
  if (t.length <= max) return t;
  const first = t.match(/^.{20,}?[.!?](?=\s|$)/);
  if (first && first[0].length <= max) return first[0].replace(/[.!?]+$/, "").trim();
  return t.slice(0, max).replace(/\s+\S*$/, "").replace(/[,;:]$/, "").trim() + "...";
}
// 'Nicoletta "Nico" Ferraro' is also "Nico" and "Nicoletta Ferraro"
function nameVariants(name) {
  const n = (name || "").trim();
  const out = [];
  const q = n.match(/["\u201C\u201D]([^"\u201C\u201D]{2,30})["\u201C\u201D]/);
  if (q) {
    out.push(q[1].trim());
    out.push(n.replace(q[0], " ").replace(/\s+/g, " ").trim());
  }
  return out.filter(x => x && lc(x) !== lc(n));
}
const normKey = s => lc(s).replace(/[\u2019`]/g, "'").replace(/^(the|a|an)\s+/, "").replace(/[^a-z0-9']+/g, " ").trim();
// an item without its condition words: "Worn Dagger" = "chipped dagger" = "dagger"
const CONDITION_WORDS = /^(worn|chipped|cracked|broken|rusty|rusted|old|new|sharp|dull|battered|damaged|repaired|polished|dented|bloodied|bloody|stained|torn|tattered|scratched|nicked|bent|well maintained|well-maintained|trusty|shiny|small|simple|plain|spare|his|her|their|its|my|your|a|an|the|some)\s+/i;
function baseItem(s) {
  let x = normKey(s), prev;
  do { prev = x; x = x.replace(CONDITION_WORDS, ""); } while (x !== prev);
  return x.replace(/(es|s)$/, "");
}
// weapons/shields the AI sometimes lists as clothing
const WEAPON_WORD = /\b(sword|longsword|shortsword|greatsword|broadsword|dagger|daggers|knife|knives|axe|spear|bow|crossbow|shield|staff|wand|club|mace|hammer|warhammer|gun|pistol|rifle|blade|rapier|sabre|saber|cutlass|katana|halberd|lance|whip|sling|quiver|arrows)$/i;
// things people carry (never places): "Dagger", "Adventurer's License", "pouch of coins"
const ITEM_WORD = /\b(sword|longsword|shortsword|greatsword|dagger|daggers|knife|axe|spear|bow|crossbow|shield|helmet|helm|armou?r|breastplate|cloak|boots?|gloves?|ring|amulet|necklace|staff|wand|club|mace|rope|torch|lantern|backpack|satchel|pouch|purse|coins?|license|licence|permit|badge|letter|map|key|scroll|potion|vial|flask|gun|pistol|rifle|bracers?|belt|phone|ticket|compass|lockpicks?|whip|rapier|sabre|saber|cutlass|katana|quiver|arrows?)$/i;
const splitNames = s => (s || "").split(/\s*(?:,|&|\band\b)\s*/i).map(x => x.trim()).filter(Boolean);

// "You" and "the stranger" are not names: the tracker never makes cards for them.
const YOU_WORDS = ["you", "your", "yours", "yourself", "me", "i", "myself", "player", "the player", "mc", "main character", "protagonist"];
const isYou = s => YOU_WORDS.includes(lc(s));
const NOT_NAME_START = /^(the|a|an|some|that|this|another|unknown|unnamed|nameless|mysterious|hooded)\s/i;
const ROLE_WORDS = ["stranger", "man", "woman", "guard", "guards", "sailor", "soldier", "figure", "person",
  "people", "merchant", "boy", "girl", "child", "kid", "someone", "everyone", "nobody", "crowd", "he", "she",
  "they", "him", "her", "them", "villager", "traveler", "traveller", "bandit", "thug", "innkeeper", "barkeep",
  "bartender", "shopkeeper", "priest", "knight", "captain", "officer", "voice", "creature", "beast",
  "keeper", "innkeep", "owner", "clerk", "vendor", "waiter", "waitress", "maid", "servant", "farmer", "hunter",
  "healer", "elder", "chief", "leader", "boss", "lad", "lass", "patron", "patrons", "customer", "drunk", "beggar"];
// engine section words are never a character's name ("Mind", "Status", ...)
const SECTION_WORD = /^(mind|minds|status|world|codex|forge|mastery|scene|lore|character|characters|equipment|special equipment|places?)$/i;
function isRealName(n) {
  const x = lc(n);
  if (!x || isYou(x) || NOT_NAME_START.test(x) || SECTION_WORD.test(x)) return false;
  // "No new joiners", "nobody", "none": the AI saying there is no one, never a name
  if (/^(no|none|nobody|noone|no-one|nothing|n\/a|-+)$/.test(x) || /^(no|not|nobody|none)\s/.test(x)) return false;
  const words = x.split(/\s+/);
  return !ROLE_WORDS.includes(words[words.length - 1]);
}

// Untracked names: set with /untrack, or automatically when a player deletes a card
// the tracker made. The tracker never updates or re-creates them (/retrack undoes it).
const untrackedList = () => (T().untracked = T().untracked || []);
const isUntracked = n => untrackedList().some(u => u === lc(n) || u === firstWord(n) || firstWord(u) === lc(n));

function currentTurn() {
  return (typeof info !== "undefined" && info && info.actionCount) || history.length || 0;
}
function sceneIncomplete() {
  if (!engineOn("character")) return false;      // only the Character Engine sets up the scene
  const sc = readScene(findCard(TRACK.sceneTitle));
  return !sc.loc;
}
// A tracker update uses one AI turn (it shows nothing in the story), so automatic
// updates only ever run on a turn where the player pressed Continue. A turn the
// player typed always gets a story reply (1.2.1: an overdue update used to take
// a typed turn and leave its reply blank); an overdue update waits for the next
// Continue, and the Genesis log says so.
// the newest history entry is the player's own action (Do / Say / Story / See)
function lastTurnTyped() {
  const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
  return !!h && /^(do|say|story|see)$/i.test(h.type || "");
}
// the previous turn was a hidden update (Genesis or an add-on such as Ember): its text is only a zero-width space
function lastTurnHidden() {
  const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
  return !!h && typeof h.text === "string" && h.text.includes("\u200B") && !/[^\s\u200B]/.test(h.text);
}
// a reply that reads as story: a few sentences of prose, no tag pieces
function looksLikeStory(s) {
  const t = String(s || "").replace(/\u200B/g, "").trim();
  return t.length >= 60 && t.split(/\s+/).length >= 10 && !/\|/.test(t) && /[a-z]{3}/i.test(t);
}
// the reply without any tags or tag pieces (what a Guide turn wrote as story)
function storyPart(s) {
  return String(s || "").replace(TAG_RE, "").replace(/(@@|\[\[)[^@\]\n]*$/, "").replace(/^[^\n]*\|[^\n]*\n/, "")
    .replace(/@@|\[\[|\]\]/g, "").replace(/\u200B/g, "").trim();
}
function isCheckTurn() {
  const t = currentTurn();
  const typed = !!T().typedThisTurn || lastTurnTyped();
  T().typedThisTurn = false;
  if (T().forceCheck) return true;                // /update: right away
  const last = T().lastCheckTurn || 0;
  if (t - last <= 1 || lastTurnHidden()) return false;   // never two hidden turns in a row (ours or an add-on's)
  if (typed) {                                    // a typed turn always gets a story reply
    if ((T().pendingCheck || t - last >= TRACK.every * 2) && T().dueNoted !== last) {
      T().dueNoted = last;
      genesisLog("cards are due an update; it runs on your next Continue (or type /update)");
    }
    return false;
  }
  if (T().pendingCheck) return true;
  if (T().retryCheck) return t >= (T().retryAt || 0);   // empty update: one retry, a little later
  // still setting up: check often; characters with blank fields: check at half the interval
  const base = sceneIncomplete() ? TRACK.setupEvery
    : engineOn("character") && needsStartingStatus().length ? Math.max(TRACK.setupEvery, Math.ceil(TRACK.every / 2)) : TRACK.every;
  const every = T().failStreak ? base * 2 : base;   // after an update failed twice: wait twice as long
  const since = t - last;
  return since >= every;
}

// ---- cards ----

const isCharCard = c => TRACK.characterTypes.includes(lc(c.type));
const firstWord = s => lc(s).split(/\s+/)[0];

// The tracker only reads/writes its own kinds of cards. Cards made by other scripts
// (e.g. "Brain" or "class" cards, config cards) are left alone.
const isCodexCard = c => TRACK.codexTypes.includes(lc(c.type));
const isForgeCard = c => TRACK.forgeTypes.includes(lc(c.type));
const isTrackerCard = c => isCharCard(c) || isCodexCard(c) || isForgeCard(c) || [lc(TRACK.placeType), lc(TRACK.sceneType)].includes(lc(c.type));

function findCard(name, type) {
  const n = lc(name);
  if (!n) return null;
  const wantChar = TRACK.characterTypes.includes(lc(type));
  // a person is only ever found on a character card (1.2.2: never on a faction or lore card of the same name)
  const exact = storyCards.find(c => isTrackerCard(c) && lc(c.title) === n && (!wantChar || isCharCard(c)));
  if (exact) return exact;
  // same name written a little differently ("The Rusty Blade" / "Rusty Blade"): same card
  const k = normKey(name);
  const sameType = c => !type || lc(c.type) === lc(type) || (TRACK.characterTypes.includes(lc(type)) && isCharCard(c));
  const near = storyCards.find(c => isTrackerCard(c) && sameType(c) && normKey(c.title) === k);
  if (near) return near;
  // places: a place card also answers to its other names (trigger keys)
  if (lc(type) === lc(TRACK.placeType))
    return storyCards.find(c => lc(c.type) === lc(TRACK.placeType) && splitList(c.keys).some(x => normKey(x) === k)) || null;
  if (!TRACK.characterTypes.includes(lc(type))) return null;
  // Character lookups are forgiving, so player-made cards are matched even if
  // the AI uses a nickname/first name: trigger keys, then first name.
  const byName = x => storyCards.find(c => isCharCard(c) && lc(c.title) === lc(x))
      || storyCards.find(c => isCharCard(c) && splitList(c.keys).some(k => lc(k) === lc(x)))
      || storyCards.find(c => isCharCard(c) && firstWord(c.title) === firstWord(x));
  const hit = storyCards.find(c => isCharCard(c) && splitList(c.keys).some(k => lc(k) === n))
      || storyCards.find(c => isCharCard(c) && firstWord(c.title) === firstWord(n));
  if (hit) return hit;
  // 'Nicoletta "Nico" Ferraro': try "Nico" and "Nicoletta Ferraro"
  for (const v of nameVariants(name)) { const c = byName(v); if (c) return c; }
  return null;
}

function getOrCreateCard(name, type, entry) {
  let card = findCard(name, type);
  if (card) return card;
  const marker = "__tracker_" + Date.now() + "_" + Math.floor(Math.random() * 1e6);
  addStoryCard(marker, "", type);
  card = storyCards.find(c => c.keys === marker);
  if (!card) return null;
  card.title = name;
  card.keys = name;          // trigger = the name; add nicknames yourself later
  card.type = type;
  card.entry = entry || name + ".";
  if (TRACK.characterTypes.includes(lc(type)) || lc(type) === lc(TRACK.placeType) || TRACK.codexTypes.includes(lc(type)) || TRACK.forgeTypes.includes(lc(type))) {
    const made = (T().made = T().made || []);
    if (!made.some(m => m.n === lc(name))) made.push({ n: lc(name), t: type });
  }
  return card;
}

// two descriptions of the same place ("Dense, mossy woodland..." twice under two names)
function similarText(a, b) {
  const words = t => new Set(lc(t).replace(/[^a-z ]+/g, " ").split(/\s+/).filter(w => w.length > 3));
  const A = words(a), B = words(b);
  const small = Math.min(A.size, B.size);
  if (small < 4) return false;
  let both = 0; A.forEach(w => { if (B.has(w)) both++; });
  return both / small >= 0.8;
}
// a place card for this name, or an existing place with the same description
// (the AI sometimes renames a place: "Western Woods", then "Low Level Forest")
function placeCardFor(name, desc) {
  const card = findCard(name, TRACK.placeType);
  if (card || !desc) return card;
  const twin = storyCards.find(c => lc(c.type) === lc(TRACK.placeType) && !hasPlaceholderBody(c) && similarText(cardBody(c), desc));
  if (twin) addKey(twin, name);
  return twin || null;
}
function addKey(card, name) {
  const keys = splitList(card.keys);
  if (!keys.some(k => normKey(k) === normKey(name))) { keys.push(name.trim()); card.keys = keys.join(", "); }
}
// is this a name for a place (not a thing someone carries)?
function carriedBySomeone(name) {
  const k = baseItem(name);
  return !!k && storyCards.some(c => isCharCard(c) && splitList(readStatus(c.entry).gear).some(g => baseItem(g) === k));
}
function looksLikeItem(name) {
  const n = (name || "").trim();
  return TRACK.plainGear.test(n) || ITEM_WORD.test(n) || /['\u2019]s\s/i.test(n) || carriedBySomeone(n);
}
const properName = n => /^(the\s+)?[A-Z0-9]/.test((n || "").trim());

// character card for a name: real names get a card made for them, while "You",
// "the stranger" etc. only match a card a player made with exactly that title
function trackedCharCard(name, create) {
  if (!name || isYou(name) || isUntracked(name)) return null;
  if (!isRealName(name)) return storyCards.find(c => isCharCard(c) && lc(c.title) === lc(name)) || null;
  return create ? getOrCreateCard(name, TRACK.characterType) : findCard(name, TRACK.characterType);
}

// ---- card sections ----
// A card is: the description (body), then engine sections in this order:
//   [Status] (Character Engine)  [Mind] (Mind Engine)  [World] (World Engine)  [Codex] (Codex Engine)  [Forge] (Forge Engine)
const SECTIONS = ["[Status]", "[Soul]", "[Mind]", "[Mastery]", "[World]", "[Codex]", "[Forge]", "[Valor]", "[Saga]"];
function splitCard(entry) {
  entry = entry || "";
  const pos = SECTIONS.map(h => [h, entry.indexOf(h)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]);
  const body = (pos.length ? entry.slice(0, pos[0][1]) : entry).trim();
  const blocks = {};
  pos.forEach(([h, i], k) => { blocks[h] = entry.slice(i + h.length, k + 1 < pos.length ? pos[k + 1][1] : entry.length).trim(); });
  return { body, blocks };
}
function joinCard(card, body, blocks) {
  let e = (body || "").trim();
  for (const h of SECTIONS) if (blocks[h] !== undefined) e += (e ? "\n\n" : "") + h + (blocks[h] ? "\n" + blocks[h] : "");
  card.entry = e;
}
function readFields(text, labels) {
  const o = {};
  for (const l of labels) {
    const m = (text || "").match(new RegExp("^" + l + ":[ \\t]*(.*)$", "mi"));
    const v = m ? m[1].trim() : "";
    o[l] = lc(v) === "none" || lc(v) === TRACK.pending ? "" : v;
  }
  return o;
}
const writeFields = (labels, o) => labels.map(l => l + ": " + (o[l] || "none")).join("\n");
// add an item to a "; "-separated list (no near-duplicates), keeping the last N
function pushItem(list, item, keep, compare) {
  const items = (list || "").split(/\s*;\s*/).filter(Boolean);
  const key = lc(compare || item).slice(0, 25);
  if (!items.some(x => lc(x).startsWith(key))) items.push(item);
  return items.slice(-keep).join("; ");
}
function dropItem(list, item) {
  const key = lc(item).replace(/\s*\(.*\)\s*$/, "").slice(0, 25);
  return (list || "").split(/\s*;\s*/).filter(x => x && !lc(x).includes(key) && !key.includes(lc(x).replace(/\s*\(.*\)\s*$/, "").slice(0, 25))).join("; ");
}

// A card made by the tracker starts with just "Name." as its description.
function cardBody(card) {
  return splitCard(card.entry).body;
}
// A character's body is: description text, then "Personality:" and "Shaped by:"
// lines, then the [Status] block. These helpers keep the three parts apart.
const TRAIT_LINE = /^[ \t]*(Personality|Voice|Shaped by)[ \t]*:[ \t]*(.*)$/gmi;
function bodyParts(card) {
  const body = cardBody(card);
  const traits = {};
  body.replace(TRAIT_LINE, (_, k, v) => { traits[lc(k)] = v.trim(); return ""; });
  return { text: body.replace(TRAIT_LINE, "").replace(/\n{3,}/g, "\n\n").trim(), traits };
}
function writeBody(card, text, traits) {
  const sp = splitCard(card.entry);
  let body = (text || "").trim();
  if (traits.personality) body += (body ? "\n" : "") + "Personality: " + traits.personality;
  if (traits.voice) body += (body ? "\n" : "") + "Voice: " + traits.voice;
  if (traits["shaped by"]) body += "\nShaped by: " + traits["shaped by"];
  joinCard(card, body, sp.blocks);
}
function hasPlaceholderBody(card) {
  const b = bodyParts(card).text.replace(/\.$/, "");
  return !b || lc(b) === lc(card.title);
}
function setBody(card, text) {
  text = text.trim(); if (!/[.!?]$/.test(text)) text += ".";
  writeBody(card, text, bodyParts(card).traits);
}
// does the card already say what this person is like? (a Personality line, or
// "personality:" written anywhere in a description the player wrote themselves)
function hasPersonality(card) {
  return !!bodyParts(card).traits.personality || /\bpersonality\s*:/i.test(bodyParts(card).text);
}
function setPersonality(card, value) {
  const p = bodyParts(card);
  p.traits.personality = value.replace(/\.$/, "");
  writeBody(card, p.text, p.traits);
  (T().grown = T().grown || {})[lc(card.title)] = currentTurn();   // a new personality settles first
}
// rare growth: a major event changed who they are (with a cooldown per character)
function growPersonality(card, value) {
  const m = value.match(/^(.*?)\s+(?:because|after|since)\s+(.+)$/i);
  if (!m && !T().typing) return false;   // the AI must say what changed them
  const now = currentTurn();
  const grown = (T().grown = T().grown || {});
  const last = grown[lc(card.title)];
  if (last !== undefined && now - last < TRACK.growthCooldown) return false;
  const p = bodyParts(card);
  p.traits.personality = (m ? m[1] : value).replace(/\.$/, "");
  if (m) {
    const events = (p.traits["shaped by"] || "").split(/\s*;\s*/).filter(Boolean);
    events.push(m[2].replace(/\.$/, "") + " (turn " + now + ")");
    p.traits["shaped by"] = events.slice(-TRACK.shapedByKeep).join("; ");
  }
  writeBody(card, p.text, p.traits);
  grown[lc(card.title)] = now;
  return true;
}
// names of tracked characters/places that still need a description
// (skips names another script has already written a card for)
const cleanTitle = t => lc((t || "").replace(/^[^\u200B]*\u200B\s*/, ""));
function describedElsewhere(card) {
  return storyCards.some(o => o !== card && !isTrackerCard(o) && lc(o.type) !== "brain" && cleanTitle(o.title) === lc(card.title));
}
function needsPersonality() {
  return storyCards
    .filter(c => isCharCard(c) && lc(c.title) && !isYou(c.title) && !isUntracked(c.title) && !hasPersonality(c))
    .map(c => c.title).slice(0, 8);
}
function needsDescription() {
  return storyCards
    .filter(c => (isCharCard(c) || lc(c.type) === lc(TRACK.placeType)) && lc(c.title) && !isYou(c.title) && !isUntracked(c.title) && hasPlaceholderBody(c) && !describedElsewhere(c))
    .map(c => c.title).slice(0, 8);
}

// FULLER CARDS: every character's Location, Outfit, Equipment, Mood and ties to
// other characters get filled in with something believable. A field stays "none"
// only where a card set it on purpose (or the AI was asked TRACK.fillAsks times).
const keepNoneOf = card => ((T().keepNone || {})[lc(card.title)] || []);
const FILL_FIELDS = ["loc", "outfit", "gear", "mood", "rel"];
function missingStatus(c) {
  const st = readStatus(c.entry), keep = keepNoneOf(c);
  const pl = lc(readScene(findCard(TRACK.sceneTitle)).player || "");
  // ties to other characters: only once there is someone else (not the player) to know
  const others = storyCards.some(o => o !== c && isCharCard(o) && lc(o.title) && lc(o.title) !== pl && !isYou(o.title) && !isUntracked(o.title));
  return FILL_FIELDS.filter(k => !st[k] && !keep.includes(k) && (k !== "rel" || others));
}
// characters that still have blanks, asked for at most TRACK.fillAsks updates each
function needsStartingStatus() {
  const asked = (T().statusAsked = T().statusAsked || {});
  return storyCards
    .filter(c => isCharCard(c) && lc(c.title) && !isYou(c.title) && !isUntracked(c.title) && (asked[lc(c.title)] || 0) < TRACK.fillAsks)
    .filter(c => missingStatus(c).length)
    .map(c => c.title).slice(0, 5);
}
// a creator's own card that says "Equipment: none" (etc.) means none on purpose:
// remember it the first time the card is seen, before the engines touch it
function noticeCreatorCards() {
  const seen = (T().seen = T().seen || {});
  if (!T().v11) {
    T().v11 = true;
    // an adventure started on an older version: its "none"s were written by the engine
    if (T().lastTurnKey || (T().made || []).length) storyCards.forEach(c => { if (isCharCard(c)) seen[lc(c.title)] = 1; });
  }
  for (const c of storyCards) {
    if (!isCharCard(c) || !lc(c.title) || seen[lc(c.title)]) continue;
    seen[lc(c.title)] = 1;
    if ((T().made || []).some(m => m.n === lc(c.title))) continue;
    const b = splitCard(c.entry).blocks["[Status]"];
    if (b === undefined) continue;
    const keep = TRACK.fields.filter(f => {
      const m = b.match(new RegExp("^" + f.label + ":[ \\t]*(.*)$", "mi"));
      return m && /^none\.?$/i.test(m[1].trim());
    }).map(f => f.key);
    if (keep.length) (T().keepNone = T().keepNone || {})[lc(c.title)] = keep;
  }
}

// ---- character status block ----

function readStatus(entry) {
  const f = readFields(splitCard(entry).blocks["[Status]"] || "", TRACK.fields.map(x => x.label));
  const s = {};
  for (const x of TRACK.fields) s[x.key] = f[x.label];
  return s;
}

function statusText(card, s) {
  const keep = keepNoneOf(card);
  const tried = ((T().statusAsked || {})[lc(card.title)] || 0) >= TRACK.fillAsks;
  return TRACK.fields.filter(f => fieldShown(f, card, s)).map(f => f.label + ": " + (s[f.key] ||
    (f.key === "injury" || f.key === "bond" || f.key === "gold" || keep.includes(f.key) || tried ? "none" : TRACK.pending))).join("\n");
}
function writeStatus(card, s) {
  const sp = splitCard(card.entry);
  sp.blocks["[Status]"] = statusText(card, s);
  joinCard(card, sp.body, sp.blocks);
}

// "Worn Dagger" replaces "chipped dagger" (same item, new condition) instead of
// being listed twice; "nothing" / "none" never stay in a list
function updateList(current, op, value) {
  let items = splitList(current);
  const list = splitList(value);
  const same = (a, b) => lc(a) === lc(b) || (!!baseItem(a) && baseItem(a) === baseItem(b)) || sameItemInside(a, b);
  if (op === "")       items = list;
  else if (op === "-") items = items.filter(i => !list.some(v => same(v, i)));
  else list.forEach(v => {
    const i = items.findIndex(x => same(x, v));
    if (i >= 0) items[i] = v; else items.push(v);
  });
  const out = [];
  items.forEach(v => { if (!out.some(x => same(x, v))) out.push(v); });
  return out.join(", ");
}
// "Shield and longsword. A polished breastplate, greaves" -> outfit without the
// weapons, which go to Equipment instead
function splitOutfit(value) {
  const keep = [], gear = [];
  for (const seg of (value || "").split(/\s*[.;,]\s*/).map(x => x.trim()).filter(Boolean)) {
    const parts = seg.replace(/^(and|with)\s+/i, "").split(/\s+(?:and|&)\s+/i).map(x => x.trim()).filter(Boolean);
    if (parts.length && parts.every(x => WEAPON_WORD.test(x) && x.split(/\s+/).length <= 4))
      parts.forEach(x => gear.push(x.replace(/^(a|an|the|his|her|their)\s+/i, "")));
    else keep.push(seg);
  }
  return { outfit: keep.join(", "), gear };
}

// stored as:  Kai (wary friend), Jon (hostile)
function updateMap(current, op, value, player) {
  // "You" -> the player's name; "Valentina" -> "Valentina Morelli" (the name on their card), so one person is listed once
  const who2 = w => { const x = player && isYou(w) ? player : w.trim(); const c = x && findCard(x, TRACK.characterType); return c ? c.title : x; };
  const map = [];
  splitList(current).forEach(p => {
    const m = p.match(/^(.*?)\s*\((.*)\)$/);
    if (!m) return;
    const w = who2(m[1]), i = map.findIndex(e => lc(e[0]) === lc(w));
    if (i >= 0) map[i][1] = m[2].trim(); else map.push([w, m[2].trim()]);
  });
  const idx = who => map.findIndex(e => lc(e[0]) === lc(who));
  if (!value) return map.map(e => e[0] + " (" + e[1] + ")").join(", ");   // tidy only
  if (op === "-") {
    splitList(value).forEach(w => { const i = idx(who2(w)); if (i >= 0) map.splice(i, 1); });
  } else {
    const m = value.match(/^([^:]+):\s*(.+)$/);
    if (!m) return current;
    const who = who2(m[1]), how = m[2].replace(/[(),]/g, " ").replace(/\s+/g, " ").trim();
    const i = idx(who);
    if (i >= 0) map[i][1] = how; else map.push([who, how]);
  }
  return map.map(e => e[0] + " (" + e[1] + ")").join(", ");
}

// where each character has been, and when (the World Engine trusts news only from
// people who were at a place recently)
function noteVisit(name, place) {
  if (!name || !place) return;
  const v = (T().visits = T().visits || {});
  (v[lc(name)] = v[lc(name)] || {})[lc(place)] = currentTurn();
}
function wasThereRecently(name, place) {
  const t = ((T().visits || {})[lc(name)] || {})[lc(place)];
  return t !== undefined && currentTurn() - t <= TRACK.freshTurns;
}

// ---- names, memories, items, sub-places ----
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// "Towering spirit of silver beauty, the Moon Spirit" -> the Moon Spirit card
function formerCardIn(desc, newName) {
  const pl = lc(readScene(findCard(TRACK.sceneTitle)).player || "");
  return storyCards.find(c => {
    if (!isCharCard(c) || lc(c.title) === lc(newName) || lc(c.title) === pl) return false;
    const t = (c.title || "").replace(/^the\s+/i, "").trim();
    if (t.length < 4) return false;
    const re = new RegExp("(?:,|;|\u2014|\u2013|\\bknown as|\\bcalled|\\bformerly|\\baka|\\balso|\\bonce)\\s*(?:the\\s+)?" + escRe(t) + "\\b(?!['\u2019]s)", "i");
    return re.test(desc || "");
  }) || null;
}
// one character card takes over another's details, then the other card is removed
function mergeCharCards(keep, drop) {
  const a = splitCard(keep.entry), b = splitCard(drop.entry);
  const body = hasPlaceholderBody(keep) && !hasPlaceholderBody(drop) ? b.body : a.body;
  const blocks = Object.assign({}, b.blocks, a.blocks);
  if (a.blocks["[Mind]"] !== undefined && b.blocks["[Mind]"] !== undefined) {
    const m1 = readFields(a.blocks["[Mind]"], MIND), m2 = readFields(b.blocks["[Mind]"], MIND);
    if (m2.Goal) m1.Goal = m2.Goal;
    if (m2.Thoughts) m1.Thoughts = m2.Thoughts;
    (m2.Memories || "").split(/\s*;\s*/).filter(Boolean).forEach(x => {
      const mem = (m1.Memories || "").split(/\s*;\s*/).filter(Boolean);
      if (!mem.some(y => sameMemory(y, x))) m1.Memories = pushItem(m1.Memories, x, TRACK.keepMemories);
    });
    blocks["[Mind]"] = writeFields(MIND, m1);
  }
  joinCard(keep, body, blocks);
  const s1 = readStatus(keep.entry), s2 = readStatus(drop.entry);
  for (const f of TRACK.fields) {
    if (!s2[f.key]) continue;
    if (!s1[f.key] || f.kind === "text") s1[f.key] = s2[f.key];      // the newer card's news wins
    else if (f.kind === "list") s1[f.key] = updateList(s1[f.key], "+", s2[f.key]);
    else if (f.kind !== "text" && !lc(s1[f.key]).includes(lc(s2[f.key]))) s1[f.key] = s1[f.key] + ", " + s2[f.key];
  }
  writeStatus(keep, s1);
  splitList(drop.keys).forEach(k => addKey(keep, k));
  T().made = (T().made || []).filter(m => m.n !== lc(drop.title));
  const i = storyCards.indexOf(drop);
  if (i >= 0) removeStoryCard(i);
}
// a character gets a new name: rename the card (never make a second one)
function renameCharacter(oldName, newName) {
  newName = (newName || "").trim().replace(/["\u201d.]+$/, "").trim();
  if (!oldName || !newName || !isRealName(newName) || lc(oldName) === lc(newName) || isUntracked(newName)) return;
  const old = findCard(oldName, TRACK.characterType);
  if (!old || !isCharCard(old) || lc(old.title) === lc(newName)) return;
  const scene = findCard(TRACK.sceneTitle);
  const sc = readScene(scene);
  if (sc.player && lc(old.title) === lc(sc.player)) return;          // the player's own card is never renamed
  const twin = storyCards.find(c => c !== old && isCharCard(c) && lc(c.title) === lc(newName));
  if (twin) mergeCharCards(old, twin);
  const oldTitle = old.title;
  old.entry = old.entry.replace(new RegExp("^" + escRe(oldTitle) + "\\."), newName + ".");
  old.title = newName;
  addKey(old, newName); addKey(old, oldTitle);              // the old name still triggers the card
  (T().made || []).forEach(m => { if (m.n === lc(oldTitle)) m.n = lc(newName); });
  if (scene && sc.party.some(p => lc(p) === lc(oldTitle))) {
    sc.party = sc.party.map(p => lc(p) === lc(oldTitle) ? newName : p);
    writeScene(scene, sc);
  }
  storyCards.forEach(c => {
    if (c === old || !isCharCard(c)) return;
    const s = readStatus(c.entry);
    if (s.rel && s.rel.includes(oldTitle)) { s.rel = s.rel.split(oldTitle).join(newName); writeStatus(c, s); }
  });
}
// two memories of the same moment, worded differently
function sameMemory(a, b) {
  const words = t => new Set(lc(t).replace(/[^a-z ]+/g, " ").split(/\s+/).filter(w => w.length > 3));
  const A = words(a), B = words(b);
  const small = Math.min(A.size, B.size);
  if (!small) return lc(a).trim() === lc(b).trim();
  let both = 0; A.forEach(w => { if (B.has(w)) both++; });
  return small >= 2 && both / small >= 0.6;
}
// "Moonblade Daggers" inside "Twin mythril moonblade daggers": the same item
function sameItemInside(a, b) {
  const x = baseItem(a), y = baseItem(b);
  if (!x || !y || x === y) return false;
  const [s, l] = x.length < y.length ? [x, y] : [y, x];
  return s.split(/\s+/).length >= 2 && (" " + l + " ").includes(" " + s + " ");
}
// "The Sunspire courtyard" is part of The Sunspire: no card of its own
const SUBPLACE = /\s+(courtyard|courtyards|hall|great hall|gate|gates|gatehouse|throne room|tower|towers|garden|gardens|kitchen|kitchens|cellar|cellars|dungeon|dungeons|chapel|library|stables?|yard|square|entrance|balcony|bedroom|chamber|chambers|corridor|hallway|roof|rooftop|walls|ramparts|crypt|vault|parlou?r|dining room|study|attic|basement|grounds|steps|lobby|foyer|wing|living room|sitting room|drawing room|lounge|dining|dining hall|bathroom|bath|washroom|den|bedchamber|bedrooms|guest room|office|terrace|patio|pool|poolside|veranda|porch|hall|wine cellar|kitchens?|classroom|classrooms|training room|gym)$/i;
// "Thornwick Castle courtyard" -> "Thornwick Castle" ("" when it is not part of a bigger place)
function subPlaceBase(place) {
  const p = (place || "").trim();
  const base = p.includes(",") ? p.split(",")[0].trim() : p.replace(SUBPLACE, "").trim();
  if (/^(the|a|an|old|new|great|grand|main|east|west|north|south|upper|lower)$/i.test(base)) return "";   // "The Library", "The Den" are places of their own
  return base && lc(base) !== lc(p) ? base : "";
}
function parentPlaceCard(place) {
  const base = subPlaceBase(place);
  return base ? findCard(base, TRACK.placeType) : null;
}
// a part of a place gets no card of its own: the bigger place gets one (made if needed)
function placeCardForPart(place) {
  const base = subPlaceBase(place);
  if (!base || isUntracked(base)) return null;
  const pc = findCard(base, TRACK.placeType);
  if (pc) return pc;
  if (!T().typing && (!properName(base) || looksLikeItem(base))) return null;
  return getOrCreateCard(base, TRACK.placeType, base + ".");
}
// "Thadus" for "Thaddeus": the AI misspelled a name
function typoTwin(a, b) {
  const x = lc(a).replace(/[^a-z]/g, ""), y = lc(b).replace(/[^a-z]/g, "");
  if (!x || !y || x === y || x[0] !== y[0] || Math.min(x.length, y.length) < 5) return false;
  const allow = Math.max(x.length, y.length) >= 7 ? 2 : 1;
  if (Math.abs(x.length - y.length) > allow) return false;
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length] <= allow;
}

function setCharField(name, key, op, value) {
  const f = TRACK.fields.find(x => x.key === key);
  if (!f || !name) return;
  // a name that is only mentioned somewhere gets no card; one that joins, is described,
  // or has outfit/gear/mood/injury/relationship news does
  const pl = lc(readScene(findCard(TRACK.sceneTitle)).player || "");
  const make = key !== "loc" || T().typing || lc(name) === pl || (T().joinedNow || []).includes(lc(name));
  const card = trackedCharCard(name, make);
  if (!card) return;
  // typed by the player: "none" on purpose (/track Mara | gear | none)
  if (value === "none") {
    const s0 = readStatus(card.entry);
    s0[key] = "";
    const keep = (T().keepNone = T().keepNone || {});
    keep[lc(card.title)] = [...new Set([...(keep[lc(card.title)] || []), key])];
    writeStatus(card, s0);
    return;
  }
  if (key === "loc") {
    const here = readScene(findCard(TRACK.sceneTitle)).loc;
    if (here && samePlace(value, here)) value = here;
    noteVisit(card.title, value);
  }
  const s = readStatus(card.entry);
  if (key === "outfit") {
    const so = splitOutfit(value);
    if (so.gear.length) {
      s.gear = updateList(s.gear, "+", so.gear.join(", "));
      if (so.outfit) value = so.outfit; else { writeStatus(card, s); return; }
    }
  }
  if (key === "loc") {
    const pc = findCard(value, TRACK.placeType);       // use the place card's own name
    if (pc) value = pc.title;
  }
  if (f.kind === "text")      s[key] = value;
  else if (f.kind === "list") {
    s[key] = updateList(s[key], op, value);
    if (key === "gear" && op !== "-") gearOwner(card.title, value);
  }
  else if (f.kind === "map")  s[key] = updateMap(s[key], op, value, readScene(findCard(TRACK.sceneTitle)).player);
  writeStatus(card, s);
}

// ---- scene card ----

function sceneCard() {
  const card = getOrCreateCard(TRACK.sceneTitle, TRACK.sceneType, "");
  if (card && !/^\[Scene\]/.test(card.entry || "")) writeScene(card, readScene(card));
  return card;
}

function readScene(card) {
  const e = (card && card.entry) || "";
  const get = label => {
    const m = e.match(new RegExp("^" + label + ":[ \\t]*(.*)$", "mi"));
    const v = m ? m[1].trim() : "";
    return lc(v) === "none" ? "" : v;
  };
  let player = get("Player");
  if (isYou(player)) player = "";
  return { player, loc: get("Location"), party: splitList(get("Party")).filter(n => !isYou(n)) };
}

function writeScene(card, sc) {
  card.keys = TRACK.sceneTitle;
  card.entry = "[Scene]\n" +
    "Player: " + (sc.player || "none") + "\n" +
    "Location: " + (sc.loc || "none") + "\n" +
    "Party: " + (sc.party.length ? sc.party.join(", ") : "none");
}

// "Gilded Anchor" and "Gilded Anchor, Saltmere" are the same place: keep the known name
function samePlace(place, known) {
  const a = lc(place).replace(/^the\s+/, ""), b = lc(known).replace(/^the\s+/, "");
  if (!!a && !!b && (a === b || b.startsWith(a + ",") || a.startsWith(b + ","))) return true;
  // the courtyard of a castle counts as being at the castle
  const pa = lc(subPlaceBase(place)).replace(/^the\s+/, ""), pb = lc(subPlaceBase(known)).replace(/^the\s+/, "");
  return !!a && !!b && ((!!pa && pa === b) || (!!pb && pb === a));
}
function moveScene(card, sc, place) {
  if (sc.loc && samePlace(place, sc.loc)) place = sc.loc;
  const known = findCard(place, TRACK.placeType);
  if (known) place = known.title;
  sc.loc = place;
  // new place -> Location card (only for a real place name: "forest" or "Dagger" get none)
  if (!known && !isUntracked(place) && (T().typing || (properName(place) && !looksLikeItem(place)))) {
    if (subPlaceBase(place)) placeCardForPart(place);      // the courtyard stays in Location; the castle gets the card
    else getOrCreateCard(place, TRACK.placeType, place + ".");
  }
  [sc.player, ...sc.party].filter(Boolean).forEach(n => setCharField(n, "loc", "", place));
  writeScene(card, sc);
}

// 1.2.2: between updates, the scene follows you to a place that already has a card
// when you (or the story) clearly say you go there: "You head to the Docks",
// "you follow her into the Archive". No hidden turn is used. Only names written as on
// the card count ("the Table" with a capital T), so "you walk to the table" is ignored.
const MOVE_VERB = "(?:go|goes|going|went|head|heads|headed|heading|walk|walks|walked|walking|run|runs|ran|running|return|returns|returned|returning|enter|enters|entered|entering|arrive|arrives|arrived|arriving|step|steps|stepped|stepping|make your way|made your way|make my way|made my way|drive|drives|drove|ride|rides|rode|sail|sails|sailed|fly|flies|flew|hurry|hurries|hurried|rush|rushes|rushed|climb|climbs|climbed|descend|descends|descended|follow|follows|followed|following|reach|reaches|reached|slip|slips|slipped|stride|strides|strode)";
const MOVE_NOT = /\b(not|never|don't|doesn't|didn't|won't|can't|cannot|couldn't|refuse|refuses|instead of|remember|remembers|recall|recalls|used to|once|earlier|yesterday|last night|that night|imagine|imagines|dream|dreams|planning|plan to|plans to|will|would|could|should|might|want to|wants to)\b/i;
function followMove(text) {
  if (!engineOn("character") || !text) return false;
  const scene = findCard(TRACK.sceneTitle);
  if (!scene) return false;
  const sc = readScene(scene);
  const names = [];
  for (const c of storyCards) {
    if (lc(c.type) !== lc(TRACK.placeType) || isUntracked(c.title)) continue;
    for (const k of [c.title, ...splitList(c.keys)]) {
      const core = k.trim().replace(/^the\s+/i, "");
      if (core.length >= 4 && /[A-Z]/.test(core[0])) names.push({ re: new RegExp("(?:^|[^A-Za-z])(?:[Tt]he\\s+)?" + escRe(core) + "(?![A-Za-z])"), len: core.length, card: c });
    }
  }
  if (!names.length) return false;
  names.sort((a, b) => b.len - a.len);
  const verb = new RegExp("\\byou\\b[^.!?\\n]{0,30}?\\b" + MOVE_VERB + "\\b", "i");
  const sentences = text.replace(/^\s*>\s*/, "").split(/(?<=[.!?])\s+|\n+/);
  let target = null;
  for (const s0 of sentences) {
    const m = s0.match(verb);
    if (!m || MOVE_NOT.test(s0)) continue;
    const after = s0.slice(m.index + m[0].length, m.index + m[0].length + 80);
    if (!/^\s*(?:\S+\s+){0,4}?(?:to|into|toward|towards|inside|onto|through|back to|at|in)\b/i.test(after) && !/(enter|arriv|reach|return)/i.test(m[0])) continue;
    const hit = names.find(n => n.re.test(after));
    if (hit) target = hit.card;
  }
  if (!target) return false;
  if (sc.loc && (samePlace(target.title, sc.loc) || normKey(subPlaceBase(sc.loc)) === normKey(target.title) || normKey(sc.loc) === normKey(target.title))) return false;
  if (sc.loc && findCard(sc.loc, TRACK.placeType) === target) return false;
  moveScene(scene, sc, target.title);
  log("Genesis Engine: the scene moved to " + target.title);
  return true;
}

function sceneSummary() {
  const sc = readScene(findCard(TRACK.sceneTitle));     // reading the scene never creates its card
  return "Current scene: " + (sc.loc || "unknown") +
    (sc.player ? ". Player: " + sc.player : "") +
    (sc.party.length ? ". With: " + sc.party.join(", ") : "") + ".";
}

// ---- player card from Plot Essentials ----
// Add this block to Plot Essentials (the ${...} placeholders ask each player
// when they start). Any "Label: value" lines work; these labels fill the status:
//   PLAYER CHARACTER
//   Name: ${Your character's name}
//   Age: ${Your character's age}
//   Looks: ${What does your character look like?}
//   Personality: ${Your character's personality}
//   Outfit: ${What is your character wearing?}
//   Equipment: ${What is your character carrying?}
const PLAYER_STATUS = { outfit: "outfit", clothes: "outfit", clothing: "outfit", wearing: "outfit",
  equipment: "gear", gear: "gear", items: "gear", inventory: "gear", weapons: "gear", carrying: "gear",
  mood: "mood", injuries: "injury" };
const PLAYER_NAME = /^(name|first name|character name|player name)$/;
const PLAYER_TRAITS = /^(personality|traits|temperament|nature)$/;

function readPlayerBlock(text) {
  // the block is "Label: value" lines right under PLAYER CHARACTER; it ends at the
  // first other line (e.g. the [Author's note] AI Dungeon puts after Plot Essentials)
  const m = (text || "").match(/(?:^|\n)[ \t]*player character[ \t]*:?[ \t]*\n((?:[ \t]*[A-Za-z][A-Za-z '\u2019\-]{0,30}:[^\n]*(?:\n|$))+)/i);
  if (!m) return null;
  const p = { name: "", desc: [], status: {}, personality: "" };
  for (const line of m[1].split("\n")) {
    const l = line.match(/^[ \t]*([A-Za-z][A-Za-z '\u2019\-]{0,30}):[ \t]*(.*)$/);
    if (!l) continue;
    const label = l[1].trim(), key = lc(label), value = l[2].trim().replace(/\.$/, "");
    if (!value || /\$\{/.test(value) || lc(value) === "none") continue;   // empty or not filled in
    if (PLAYER_NAME.test(key)) p.name = value;
    else if (PLAYER_TRAITS.test(key)) p.personality = value;
    else if (PLAYER_STATUS[key]) p.status[PLAYER_STATUS[key]] = value;
    else p.desc.push(label + ": " + value);
  }
  return p.name && isRealName(p.name) ? p : null;
}

// runs on the first turns: makes (or fills in) the player's card from the block
function setupPlayerFromPlotEssentials(text) {
  if (T().playerFromBlock) return;
  const p = readPlayerBlock(text);
  if (!p) return;
  T().playerFromBlock = p.name;
  const card = getOrCreateCard(p.name, TRACK.characterType);
  if (!card) return;
  if (hasPlaceholderBody(card) && p.desc.length) setBody(card, p.name + ". " + p.desc.join(". "));
  if (p.personality && !hasPersonality(card)) setPersonality(card, p.personality);
  const s = readStatus(card.entry);
  for (const k in p.status) {
    const f = TRACK.fields.find(x => x.key === k);
    s[k] = f && f.kind === "list" ? updateList("", "", p.status[k]) : p.status[k];
  }
  writeStatus(card, s);
  const scene = sceneCard();
  if (scene) {
    const sc = readScene(scene);
    sc.player = p.name;
    writeScene(scene, sc);
    if (sc.loc) setCharField(p.name, "loc", "", sc.loc);
  }
  log("Character Engine: player card made for " + p.name);
}

/* ============================ WORLD ENGINE ============================ */
// Location cards get a [World] section:
//   Condition / Control / Recent known events / Rumors
// Facts only come from what happens at the place, or news from someone who was
// there recently. Anything else is kept as a rumor until someone who was there confirms it.
const WORLD = ["Condition", "Control", "Recent known events", "Rumors"];
function worldCard(place) {
  if (!place || isUntracked(place) || isYou(place)) return null;
  // never turn a person, faction or piece of equipment into a place
  const n = lc(place).replace(/^the\s+/, "");
  if (storyCards.some(c => (isCharCard(c) || isCodexCard(c) || isForgeCard(c)) && normKey(c.title) === normKey(place))) return null;
  const known = findCard(place, TRACK.placeType);
  if (known) return known;
  if (subPlaceBase(place)) return placeCardForPart(place);      // news about the courtyard is news about the castle
  // only a real place name gets a new card: "Dagger|condition|chipped" is about an item, not a place
  if (!T().typing && (!properName(place) || looksLikeItem(place))) return null;
  return getOrCreateCard(place.trim(), TRACK.placeType, place.trim() + ".");
}
// "(reported by Kai)" / "(seen by Kai)" / "(from Kai)" at the end of a value
function splitSource(value) {
  const m = value.match(/^(.*?)\s*\((reported by|seen by|witnessed by|told by|according to|from)\s+([^)]+)\)\s*$/i);
  if (!m) return { text: value.trim(), source: "" };
  // "seen by" = an eyewitness who was there just now; the others are second-hand
  return { text: m[1].trim(), source: m[3].trim(), seen: /^(seen|witnessed)/i.test(m[2]) };
}
// is this news about the place first-hand and fresh?
function trustedNews(place, source) {
  const sc = readScene(findCard(TRACK.sceneTitle));
  if (T().typing) return true;
  if (!engineOn("character") && !source) return true;   // World Engine alone: no player location to check against                                 // typed by a player: always true
  if (sc.loc && samePlace(sc.loc, place)) return true;          // it happened where the player is (or a part of it)
  if (!source) return false;
  const who = isYou(source) && sc.player ? sc.player : source;
  if (sc.player && lc(who) === lc(sc.player) && wasThereRecently(who, place)) return true;
  return wasThereRecently(who, place);
}
function updateWorld(place, key, op, value) {
  const card = worldCard(place);
  if (!card) return;
  const sp = splitCard(card.entry);
  const w = readFields(sp.blocks["[World]"], WORLD);
  const { text, source, seen } = splitSource(value);
  const now = currentTurn();
  // an eyewitness named by the story was there recently (unless untracked / unnamed)
  if (seen && source && isRealName(source) && !isUntracked(source)) noteVisit(source, card.title);
  const by = source ? ", " + source : "";
  if (key === "rumor") {
    if (op === "-") w.Rumors = dropItem(w.Rumors, text);
    else w.Rumors = pushItem(w.Rumors, text + (source ? " (from " + source + ")" : ""), TRACK.keepRumors, text);
  } else if ((key === "condition" && lc(w.Condition) === lc(text)) || (key === "control" && lc(w.Control) === lc(text)) ||
             ((key === "event" || key === "confirm") && lc(w["Recent known events"]).includes(lc(text).slice(0, 25)))) {
    // already known: nothing new
  } else if (!trustedNews(card.title, source)) {
    // second-hand or old news about a place: only a rumor
    const claim = key === "control" ? "held by " + text : key === "condition" ? "now " + text : text;
    w.Rumors = pushItem(w.Rumors, claim + (source ? " (from " + source + ")" : "") + " - unconfirmed", TRACK.keepRumors, claim);
  } else if (key === "condition") { w.Condition = text; w.Rumors = dropItem(w.Rumors, "now " + text); }
  else if (key === "control") { w.Control = text; w.Rumors = dropItem(w.Rumors, "held by " + text); }
  else if (key === "event") {
    w["Recent known events"] = pushItem(w["Recent known events"], text + " (turn " + now + by + ")", TRACK.keepEvents, text);
    w.Rumors = dropItem(w.Rumors, text);
  }
  else if (key === "confirm") {
    w.Rumors = dropItem(w.Rumors, text);
    w["Recent known events"] = pushItem(w["Recent known events"], text + " (confirmed, turn " + now + by + ")", TRACK.keepEvents, text);
  }
  sp.blocks["[World]"] = writeFields(WORLD, w);
  joinCard(card, sp.body, sp.blocks);
}
function worldSummary(place) {
  const c = place && findCard(place, TRACK.placeType);
  if (!c) return "";
  const w = readFields(splitCard(c.entry).blocks["[World]"], WORLD);
  return [w.Condition, w.Control && "held by " + w.Control].filter(Boolean).join(", ");
}

/* ============================ MIND ENGINE ============================ */
// Non-player characters get a [Mind] section:
//   Goal (what they want now) / Thoughts (private, right now) / Memories (important moments)
// The story AI reads it, so NPCs act on their own goals and remember what happened.
const MIND = ["Goal", "Thoughts", "Memories"];
function updateMind(name, key, value) {
  const sc = readScene(findCard(TRACK.sceneTitle));
  if (isYou(name) || (sc.player && lc(name) === lc(sc.player))) return;   // the player has no [Mind]
  const card = trackedCharCard(name, true);
  if (!card || (sc.player && lc(card.title) === lc(sc.player))) return;
  const sp = splitCard(card.entry);
  const m = readFields(sp.blocks["[Mind]"], MIND);
  value = shortNote(value);
  if (key === "goal") m.Goal = value;
  else if (key === "thought") m.Thoughts = value;
  else if (key === "memory") {
    const mem = (m.Memories || "").split(/\s*;\s*/).filter(Boolean);
    if (!mem.some(x => sameMemory(x, value))) m.Memories = pushItem(m.Memories, value, TRACK.keepMemories);
  }
  sp.blocks["[Mind]"] = writeFields(MIND, m);
  if (sp.blocks["[Status]"] === undefined && engineOn("character")) sp.blocks["[Status]"] = statusText(card, {});
  joinCard(card, sp.body, sp.blocks);
}

/* ============================ CODEX ENGINE ============================ */
// Named, important things get their own cards: factions, items, creatures, lore.
// New facts learned about them are added to a [Codex] section ("Known:").
const CODEX = ["Known"];
const codexName = n => (n || "").trim().replace(/^the\s+/i, m => m.charAt(0).toUpperCase() + m.slice(1).toLowerCase());
function findCodexCard(name) {
  return storyCards.find(c => isCodexCard(c) && lc(c.title) === lc(name)) ||
         storyCards.find(c => isCodexCard(c) && normKey(c.title) === normKey(name)) ||
         storyCards.find(c => isCodexCard(c) && splitList(c.keys).some(k => normKey(k) === normKey(name))) ||
         loreTwin(name);
}
// a lore card under a slightly different name, of any type the creator used ("custom", "race"...):
// "Automaton" = "Automatons", "Hulk" = "Automaton Hulk"
function loreTwin(name) {
  const one = s => normKey(s).replace(/(ies)$/, "y").replace(/(es|s)$/, "");
  const n = one(name);
  if (n.length < 3) return null;
  const skip = c => isCharCard(c) || lc(c.type) === lc(TRACK.placeType) || lc(c.type) === lc(TRACK.sceneType) ||
                    lc(c.title) === lc(TRACK.sceneTitle) || /settings/i.test(c.type || "");
  const names = c => [c.title, ...splitList(c.keys)].filter(Boolean).map(one);
  return storyCards.find(c => !skip(c) && names(c).some(t => t === n)) ||
         (n.length >= 4 ? storyCards.find(c => !skip(c) && names(c).some(t => t.endsWith(" " + n))) : null) || null;
}
function updateCodex(rawName, key, value) {
  const name = codexName(rawName);
  if (!name || isUntracked(name) || isYou(name)) return;
  if (!/^(the\s+)?[A-Z0-9]/.test(name)) return;              // only named things ("the Iron Guild", "Moonblade")
  let card = findCodexCard(name);
  if (key === "fact") {
    if (!card) return;
    const sp = splitCard(card.entry);
    const k = readFields(sp.blocks["[Codex]"], CODEX);
    k.Known = pushItem(k.Known, value, TRACK.keepFacts);
    sp.blocks["[Codex]"] = writeFields(CODEX, k);
    joinCard(card, sp.body, sp.blocks);
    return;
  }
  if (!card) {
    // never duplicate a person or place, and only a few new entries per update
    if (storyCards.some(c => (isCharCard(c) || isForgeCard(c) || lc(c.type) === lc(TRACK.placeType)) && lc(c.title) === lc(name))) return;
    // 1.2.2: a person (a character's name, nickname or trigger word) is never a faction, creature or lore entry
    if (findCard(name, TRACK.characterType) || /\b\d{1,3}[- ]year[- ]old\b/i.test(value)) return;
    if (!T().typing && (T().codexNew || 0) >= TRACK.codexPerUpdate) return;
    T().codexNew = (T().codexNew || 0) + 1;
    card = getOrCreateCard(name, key, value);
    if (card) setBody(card, value);
  } else if (hasPlaceholderBody(card)) setBody(card, value);
}

/* ============================ FORGE ENGINE ============================ */
// Special NAMED equipment (weapons, armour, clothing, tools, relics, ships, vehicles)
// made by the player or the AI gets its own card with a [Forge] section:
//   Owner / Type / Condition / Where / Abilities / History
// Ordinary gear ("a sword", "the guard's spear") is ignored. Living things are never equipment.
const FORGE = ["Owner", "Type", "Condition", "Where", "Abilities", "History"];
function findForgeCard(name) {
  const n = normKey(name);
  return storyCards.find(c => isForgeCard(c) && normKey(c.title) === n) ||
         storyCards.find(c => isForgeCard(c) && splitList(c.keys).some(k => normKey(k) === n));
}
function isSpecialName(name) {
  if (!/^(the\s+)?[A-Z0-9]/.test(name) || TRACK.plainGear.test(name.trim())) return false;
  if (TRACK.plainGear.test(baseItem(name))) return false;   // "Worn Dagger" is just a dagger
  return !/'s\s/i.test(name);                                // "Kai's sword" is just a sword
}
function forgeLog(f, text) {
  f.History = pushItem(f.History, text + " (turn " + currentTurn() + ")", TRACK.keepHistory, text);
}
// keep the owners' Equipment lists in step (only when the Character Engine is on)
function moveGear(item, from, to) {
  if (!engineOn("character")) return;
  for (const [who, op] of [[from, "-"], [to, "+"]]) {
    const c = who && trackedCharCard(who, false);
    if (!c) continue;
    const st = readStatus(c.entry);
    st.gear = updateList(st.gear, op, item);
    writeStatus(c, st);
  }
}
// a character picked up a special item: it now belongs to them
function gearOwner(who, items) {
  if (!engineOn("forge")) return;
  for (const it of splitList(items)) {
    const card = findForgeCard(codexName(it));
    if (!card) continue;
    const sp = splitCard(card.entry);
    const f = readFields(sp.blocks["[Forge]"], FORGE);
    if (lc(f.Owner) === lc(who)) continue;
    if (f.Owner) {
      forgeLog(f, "passed from " + f.Owner + " to " + who);
      const old = trackedCharCard(f.Owner, false);
      if (old && engineOn("character")) { const st = readStatus(old.entry); st.gear = updateList(st.gear, "-", card.title); writeStatus(old, st); }
    }
    f.Owner = who;
    sp.blocks["[Forge]"] = writeFields(FORGE, f);
    joinCard(card, sp.body, sp.blocks);
  }
}
function updateForge(rawName, key, op, value) {
  const name = codexName(rawName);
  if (!name || isUntracked(name) || isYou(name)) return;
  let card = findForgeCard(name);
  if (!card) {
    if (key !== "item" && key !== "equipment") return;       // a card is only made by an item tag
    if (!T().typing && !isSpecialName(name)) return;          // only special, named equipment
    if (storyCards.some(c => (isCharCard(c) || isCodexCard(c) || lc(c.type) === lc(TRACK.placeType)) && lc(c.title) === lc(name))) return;
    if (!T().typing && (T().forgeNew || 0) >= TRACK.forgePerUpdate) return;
    T().forgeNew = (T().forgeNew || 0) + 1;
    card = getOrCreateCard(name, TRACK.forgeType, value);
    if (!card) return;
    setBody(card, value);
  }
  const sp = splitCard(card.entry);
  const f = readFields(sp.blocks["[Forge]"], FORGE);
  const pl = readScene(findCard(TRACK.sceneTitle)).player;
  if (key === "item" || key === "equipment" || key === "desc" || key === "description") {
    if (hasPlaceholderBody(card)) setBody(card, value);
    sp.body = splitCard(card.entry).body;
  } else if (key === "owner") {
    const who = isYou(value) && pl ? pl : value;
    if (isYou(who)) { /* player not named yet: wait */ }
    else if (lc(who) !== lc(f.Owner)) {
      if (/^(none|nobody|no one|lost|destroyed)$/i.test(who)) { moveGear(card.title, f.Owner, ""); f.Owner = ""; }
      else {
        moveGear(card.title, f.Owner, who);
        if (f.Owner) forgeLog(f, "passed from " + f.Owner + " to " + who);
        f.Owner = who;
      }
    }
  } else if (key === "type") f.Type = value;
  else if (key === "condition") {
    if (lc(value) !== lc(f.Condition)) { if (f.Condition) forgeLog(f, "became " + value); f.Condition = value; }
  } else if (key === "where" || key === "loc") f.Where = value;
  else if (key === "ability") f.Abilities = op === "-" ? dropItem(f.Abilities, value) : pushItem(f.Abilities, value, TRACK.keepAbilities);
  else if (key === "history" || key === "fact") forgeLog(f, value);
  sp.blocks["[Forge]"] = writeFields(FORGE, f);
  joinCard(card, sp.body, sp.blocks);
}
// does this name belong to an equipment card? (then condition, desc etc. go to the Forge Engine)
const forgeTarget = name => engineOn("forge") && !!findForgeCard(codexName(name));

/* =========================== MASTERY ENGINE =========================== */
// A [Mastery] section on character cards: Skills, Magic, Powers and Abilities,
// learned, improved or lost as the story goes. Off by default. Each part has its
// own switch on the "Genesis Engine" card. An entry may carry a level in brackets:
//   Kai | skill+ | lockpicking (skilled)    Mara | magic+ | fire magic (adept)
//   Kai | skill- | lockpicking              Mara | power+ | sees in the dark
const MASTERY = [
  { key: "skill",   label: "Skills",    tag: "SKILL",   hint: "learned skills and trades (swordplay, lockpicking, medicine)" },
  { key: "magic",   label: "Magic",     tag: "MAGIC",   hint: "spells or kinds of magic, only in a world that has magic" },
  { key: "power",   label: "Powers",    tag: "POWER",   hint: "supernatural or superhuman powers, only in a world that has them" },
  { key: "ability", label: "Abilities", tag: "ABILITY", hint: "natural gifts and special abilities (perfect memory, keen nose)" },
];
const masteryPartOn = k => engineOn("mastery") && (T().masteryParts || {})[k] !== false;
const masteryBase = s => normKey((s || "").replace(/\s*\([^)]*\)\s*$/, ""));
// a person the Mastery Engine can follow (never a special item: "Moonblade|ability+|..." is Forge)
function masteryPerson(name) {
  if (forgeTarget(name)) return false;
  if (isYou(name) || SCENE_NAMES.includes(lc(name))) return true;
  const c = findCard(name.trim(), TRACK.characterType);
  if (c && isCharCard(c)) return true;
  return !engineOn("forge") && isRealName(name) && !looksLikeItem(name);
}
function readMastery(card) {
  return readFields(splitCard(card.entry).blocks["[Mastery]"] || "", MASTERY.map(m => m.label));
}
function writeMastery(card, m) {
  const sp = splitCard(card.entry);
  // parts that are on, plus any part that already has entries
  sp.blocks["[Mastery]"] = MASTERY.filter(p => masteryPartOn(p.key) || m[p.label])
    .map(p => p.label + ": " + (m[p.label] || "none")).join("\n");
  if (sp.blocks["[Status]"] === undefined && engineOn("character")) sp.blocks["[Status]"] = statusText(card, {});
  joinCard(card, sp.body, sp.blocks);
}
function updateMastery(name, key, op, value) {
  const part = MASTERY.find(p => p.key === key);
  if (!part || !masteryPartOn(key)) return;
  const pl = readScene(findCard(TRACK.sceneTitle)).player;
  if (isYou(name) || SCENE_NAMES.includes(lc(name))) { if (!pl) return; name = pl; }
  const card = trackedCharCard(name, true);
  if (!card || !isCharCard(card)) return;
  const m = readMastery(card);
  let list = (m[part.label] || "").split(/\s*;\s*/).filter(x => x && !EMPTY_WORDS.test(x));
  const items = value.split(/\s*;\s*/).filter(Boolean);
  if (op === "-") list = list.filter(x => !items.some(v => masteryBase(v) === masteryBase(x)));
  else {
    if (!op) list = [];                                      // "skill | a; b" replaces the whole list
    for (const v of items) {
      const i = list.findIndex(x => masteryBase(x) === masteryBase(v));
      if (i >= 0) list[i] = v; else list.push(v);            // a new level replaces the old one
    }
    while (list.length > TRACK.keepMastery) list.shift();
  }
  m[part.label] = list.join("; ");
  writeMastery(card, m);
}
// characters with no [Mastery] section yet: asked for at most 2 updates each
function needsMastery() {
  if (!engineOn("mastery")) return [];
  const asked = (T().masteryAsked = T().masteryAsked || {});
  return storyCards
    .filter(c => isCharCard(c) && lc(c.title) && !isYou(c.title) && !isUntracked(c.title) && (asked[lc(c.title)] || 0) < 2)
    .filter(c => splitCard(c.entry).blocks["[Mastery]"] === undefined)
    .map(c => c.title).slice(0, 4);
}

const engineOn = k => !T().engines || T().engines[k] !== false;

// ---- main update ----

function parseField(field) {
  const m = lc(field).match(/^(.*?)\s*([+-]?)$/);
  let key = m[1].trim();
  return { key: ALIASES[key] || key, op: m[2] };
}

function applyUpdate(rawName, field, value) {
  // the AI sometimes adds a group word in front: FORGE|Moonblade|type|weapon,
  // Scene|place|Saltmere|A harbour city, FORGE|Moonblade|Twin silver daggers
  const grp = /^(scene|world|places?|codex|lore|forge|special equipment|equipment|mind|minds|mastery|valor|moves?|status|character)$/i;
  if (rawName && grp.test(rawName.trim())) {
    const vp = (value || "").split(/\s*\|\s*/);
    const known = k => KNOWN_FIELDS.includes(parseField(k).key);
    if (vp.length >= 2 && known(field) && !known(vp[0])) { rawName = vp[0]; value = vp.slice(1).join(" | "); }
    else if (vp.length >= 2 && known(vp[0])) { rawName = field; field = vp[0]; value = vp.slice(1).join(" | "); }
    else if (vp.length === 1 && !known(field) && /^(forge|special equipment|equipment|codex|lore)$/i.test(rawName.trim())) {
      const kind = /codex|lore/i.test(rawName) ? "lore" : "item";
      rawName = field; field = kind;
    }
  }
  // still only a section word and no name ("MIND|goal|..."): skip it, never guess who was meant
  if (rawName && grp.test(rawName.trim()) && !/^character$/i.test(rawName.trim()) && !SCENE_NAMES.includes(lc(rawName.trim()))) return;
  value = (value || "").trim().replace(/["”.]+$/, "").trim();
  if (!rawName || !value) return;
  // "none" / "unknown" carry no news (except an owner of none: the item was lost)
  if (/^(none|unknown|n\/a|nothing|-)$/i.test(value) && !/^owners?$/i.test((field || "").trim())) {
    // ...unless the player typed it: a status field set to none on purpose
    const pf = parseField(field);
    if (!T().typing || pf.op || !TRACK.fields.some(f => f.key === pf.key) || !engineOn("character")) return;
    const pl = readScene(findCard(TRACK.sceneTitle)).player;
    for (const n of splitNames(rawName)) {
      const who = isYou(n) || SCENE_NAMES.includes(lc(n)) ? pl : n;
      if (who) setCharField(who, pf.key, "", "none");
    }
    return;
  }
  // The AI sometimes copies the placeholder (PLACE, ITEM, NAME) instead of the name:
  //   PLACE|place|Saltmere: A harbour city   -> Saltmere|place|A harbour city
  //   ITEM|item|Moonblade Daggers            -> Moonblade Daggers|item|Moonblade Daggers
  //   ITEM|type|weapon                       -> the last item named in this update
  const ph = rawName.trim().match(/^(name|place|item|location|character)$/i);
  if (ph) {
    const kind = /^(place|location)$/i.test(ph[1]) ? "place" : /^item$/i.test(ph[1]) ? "item" : "name";
    const f0 = parseField(field).key;
    const pm = value.match(/^([^:]{1,50}):\s*(.+)$/);
    const nameLike = v => v.length <= 50 && /^(the\s+)?[A-Z0-9]/.test(v) && v.split(/\s+/).length <= 5 && !/[.!?]$/.test(v);
    if (pm) { rawName = pm[1].trim(); value = pm[2].trim(); }
    else if (["item", "equipment", "place", "faction", "creature", "lore"].includes(f0) && nameLike(value)) rawName = value;
    else rawName = (T().lastRef || {})[kind] || "";
    if (!rawName) return;
  }
  if (/\b(NAME|PLACE|ITEM|CLOTHES|INJURY|MOOD|FEELING|TRAITS|NEW PERSONALITY|EVENT|STATE|KIND|WHAT IT CAN DO|WHO|WHAT HAPPENED|CLAIM|RUMOR|GOAL|THOUGHT|MEMORY|FACT|SHORT DESCRIPTION|DESCRIPTION|MOVE|STEP|PARTNER|WHAT IT LOOKS LIKE|TIME OF DAY|WEATHER|SEASON|AMOUNT|OTHER NAME|LEVEL|HOW THEY SPEAK|DAMAGE|HEALING|MAGIC USED|NUMBER|WEAR|QUEST NAME|GIVER|REWARD|HOW|WHY|NOW\/MAX|WHAT IS DONE)\b/.test(rawName + " " + value)) return;
  const { key, op } = parseField(field);
  if (alphaRoute(rawName, key, op, value)) return;   // Alpha engines
  if (key === "loc") { value = placeName(value); if (!value) return; }
  if (key === "place") { rawName = placeName(rawName); if (!rawName) return; }
  let engine = FIELD_ENGINE[key] || "character";
  if (FORGE_FIELDS.includes(key) && forgeTarget(rawName)) engine = "forge";   // e.g. Moonblade|condition|cracked
  else if (key === "ability" && engineOn("mastery") && masteryPerson(rawName)) engine = "mastery";   // Mara|ability+|perfect memory
  if (!SCENE_NAMES.includes(lc(rawName))) {
    const ref = (T().lastRef = T().lastRef || {});
    if (engine === "forge") ref.item = rawName.trim();
    else if (engine === "world" || key === "place") ref.place = rawName.trim();
    else if (engine === "mind" || engine === "character" || engine === "mastery") ref.name = rawName.trim();
  }
  // with the Character Engine off, the Mind Engine still gives the people it tracks a description
  const mindDesc = engine === "character" && !engineOn("character") && (engineOn("mind") || engineOn("mastery")) && ["desc", "description", "personality"].includes(key);
  if (key === "place" ? !(engineOn("character") || engineOn("world")) : !(engineOn(engine) || mindDesc)) return;
  if (engine === "world") { for (const n of splitNames(rawName)) updateWorld(n, key, op, value); return; }
  if (engine === "mind")  { for (const n of splitNames(rawName)) updateMind(n, key, value); return; }
  if (engine === "codex") { updateCodex(rawName, key, value); return; }
  if (engine === "forge") { updateForge(rawName, key, op, value); return; }
  if (engine === "mastery") { for (const n of splitNames(rawName)) updateMastery(n, key, op, value); return; }
  if (engine === "valor") { valorTag(rawName, key, value); return; }

  // PLACE|place|DESCRIPTION : create a Location card, or fill in a blank one
  if (key === "place") {
    if (isUntracked(rawName)) return;
    // same place under another name, or the same description: update that card, never a twin
    if (!findCard(rawName.trim(), TRACK.placeType) && subPlaceBase(rawName.trim())) { placeCardForPart(rawName.trim()); return; }
    let card = placeCardFor(rawName.trim(), value);
    if (!card) {
      if (!T().typing && (!properName(rawName) || looksLikeItem(rawName))) return;
      card = getOrCreateCard(rawName.trim(), TRACK.placeType, value);
    }
    if (card && (hasPlaceholderBody(card) || cardBody(card) === value)) setBody(card, value);
    return;
  }
  // OLD NAME|name|NEW NAME : a character on a card is given a real name (Moon Spirit|name|Eithne)
  if (key === "name" || key === "rename") { renameCharacter(rawName.trim(), value); return; }
  // NAME|desc|DESCRIPTION : describe a new character (never overwrites a written description)
  if (key === "desc" || key === "description") {
    const was = findCard(rawName.trim(), TRACK.characterType);
    if (isRealName(rawName) && (!was || hasPlaceholderBody(was))) {
      const old = formerCardIn(value, rawName.trim());      // "..., the Moon Spirit" -> that card is this character
      if (old) renameCharacter(old.title, rawName.trim());
    }
    const card = trackedCharCard(rawName.trim(), true);
    if (card && hasPlaceholderBody(card)) { setBody(card, value); if (isCharCard(card) && engineOn("character")) writeStatus(card, readStatus(card.entry)); }
    return;
  }
  // NAME|personality|TRAITS : fill in a missing personality (typed by a player: always set)
  // NAME|grow|NEW PERSONALITY because EVENT : a major event changed who they are (rare)
  if (key === "personality" || key === "grow" || key === "growth") {
    for (const name of splitNames(rawName)) {
      const pl = readScene(findCard(TRACK.sceneTitle)).player;
      const card = trackedCharCard(isYou(name) && pl ? pl : name, true);
      if (!card) continue;
      if (key === "personality") { if (T().typing || !hasPersonality(card)) setPersonality(card, value); }
      else if (!hasPersonality(card)) setPersonality(card, value.replace(/\s+(?:because|after|since)\s+.*$/i, ""));
      else if (T().typing) { T().grown = T().grown || {}; delete T().grown[lc(card.title)]; growPersonality(card, value); }
      else growPersonality(card, value);
      if (isCharCard(card) && engineOn("character")) writeStatus(card, readStatus(card.entry));
    }
    return;
  }

  for (const name of splitNames(rawName)) {
    const scene = sceneCard();
    if (!scene) { setCharField(name, key, op, value); continue; }
    const sc = readScene(scene);
    const isScene = SCENE_NAMES.includes(lc(name));
    if (isScene && !engineOn("character")) continue;     // the scene and party belong to the Character Engine
    const isPlayer = sc.player && lc(sc.player) === lc(name);

    // Player / scene moving -> whole party moves
    if ((isScene || isPlayer) && key === "loc") { moveScene(scene, sc, value); continue; }

    if (isScene) {
      if (key === "player") {
        if (!isRealName(value)) continue;          // "You" is not a name
        sc.player = value; writeScene(scene, sc);
        if (sc.loc) setCharField(value, "loc", "", sc.loc);
      } else if (key === "join" || (key === "party" && op === "+")) {
        splitNames(value).filter(n => trackedCharCard(n, false) || (isRealName(n) && !isUntracked(n))).forEach(n => {
          if (sc.player && lc(n) === lc(sc.player)) return;
          if (!sc.party.some(p => lc(p) === lc(n))) sc.party.push(n);
          (T().joinedNow = T().joinedNow || []).push(lc(n));
          if (sc.loc) setCharField(n, "loc", "", sc.loc);
        });
        writeScene(scene, sc);
      } else if (key === "leave" || (key === "party" && op === "-")) {
        // joined and left in the same update? the AI is just listing fields: ignore the leave
        const out = splitNames(value).map(lc).filter(n => !(T().joinedNow || []).includes(n));
        sc.party = sc.party.filter(p => !out.includes(lc(p)));
        writeScene(scene, sc);
      } else if (key === "party") {
        sc.party = splitNames(value).filter(n => trackedCharCard(n, false) || (isRealName(n) && !isUntracked(n)));
        if (sc.loc) sc.party.forEach(n => setCharField(n, "loc", "", sc.loc));
        writeScene(scene, sc);
      } else if (sc.player) {
        setCharField(sc.player, key, op, value);   // e.g. [[You|outfit|...]]
      }
      continue;
    }

    setCharField(name, key, op, value);
  }
}

// Adds a blank [Status] block to any character card that lacks one,
// e.g. cards you create yourself. Also makes sure the scene card exists.
// a card the tracker made was deleted by the player: stop tracking that name
function noticeDeletedCards() {
  T().made = (T().made || []).filter(m => {
    if (findCard(m.n, m.t)) return true;
    if (!untrackedList().includes(m.n)) untrackedList().push(m.n);
    return false;
  });
}

// Merges twin cards the tracker made for one thing under two spellings
// ("Rusty Blade" / "The Rusty Blade", "Worn Dagger" / "Chipped Dagger" for one owner,
// two places with the same description), and removes place cards it wrongly made
// for items ("Dagger", "Adventurer's License"). Only touches cards the tracker made.
function tidyCards() {
  if (typeof removeStoryCard !== "function") return;
  const made = (T().made = T().made || []);
  const mine = c => made.some(m => m.n === lc(c.title));
  const forget = c => { T().made = (T().made || []).filter(m => m.n !== lc(c.title)); };
  const remove = c => { const i = storyCards.indexOf(c); if (i >= 0) { forget(c); removeStoryCard(i); } };
  const place = c => lc(c.type) === lc(TRACK.placeType);
  // 1) place cards made for items
  for (const c of storyCards.slice()) {
    if (!place(c) || !mine(c) || !hasPlaceholderBody(c)) continue;
    if (!properName(c.title) || TRACK.plainGear.test(c.title.trim()) || /['\u2019]s\s/i.test(c.title) || carriedBySomeone(c.title)) remove(c);
  }
  // equipment cards for ordinary gear ("Worn Dagger" is just a dagger)
  for (const c of storyCards.slice()) if (isForgeCard(c) && mine(c) && !isSpecialName(c.title)) remove(c);
  // 1.2.2: a place card named with a whole description ("The Villa. A luxurious mansion...")
  // joins the place's real card, or is renamed to just the place's name
  for (const c of storyCards.slice()) {
    if (!place(c) || !mine(c) || !storyCards.includes(c)) continue;
    const nm = placeName(c.title);
    if (!nm || nm === c.title.trim()) continue;
    const real = storyCards.find(o => o !== c && place(o) && (normKey(o.title) === normKey(nm) || splitList(o.keys).some(k => normKey(k) === normKey(nm))));
    const sc0 = findCard(TRACK.sceneTitle);
    const fixScene = to => { if (sc0) { const s0 = readScene(sc0); if (normKey(s0.loc) === normKey(c.title)) { s0.loc = to; writeScene(sc0, s0); } } };
    if (real) { fixScene(real.title); remove(c); log("Genesis Engine: merged \"" + c.title + "\" into \"" + real.title + "\""); }
    else { forget(c); const old = c.title; c.title = nm; c.keys = nm; if (hasPlaceholderBody(c)) c.entry = nm + "."; made.push({ n: lc(nm), t: c.type }); fixScene(nm); log("Genesis Engine: renamed \"" + old + "\" to \"" + nm + "\""); }
  }
  // 1.2.2: a room of a place that has its own card ("Morelli Villa Living Room") needs no card of its own
  for (const c of storyCards.slice()) {
    if (!place(c) || !mine(c) || !storyCards.includes(c)) continue;
    const base = subPlaceBase(c.title);
    const parent = base && findCard(base, TRACK.placeType);
    if (parent && parent !== c) { remove(c); log("Genesis Engine: \"" + c.title + "\" is part of " + parent.title + "; no card of its own"); }
  }
  // 1.2.2: a person filed as a faction, creature or lore entry joins their character card
  for (const c of storyCards.slice()) {
    if (!isCodexCard(c) || !mine(c) || !storyCards.includes(c)) continue;
    const who = findCard(c.title, TRACK.characterType);
    if (who && who !== c) { const t = c.title; mergeCharCards(who, c); forget(c); log("Genesis Engine: \"" + t + "\" is " + who.title + ", not a " + lc(c.type)); }
  }
  // 1.2.2: a nickname card ('Nicoletta "Nico" Ferraro') joins the character's main card
  for (const c of storyCards.slice()) {
    if (!isCharCard(c) || !mine(c) || !storyCards.includes(c)) continue;
    const pl0 = lc(readScene(findCard(TRACK.sceneTitle)).player || "");
    if (lc(c.title) === pl0) continue;
    for (const v of nameVariants(c.title)) {
      const main = storyCards.find(o => o !== c && isCharCard(o) && (lc(o.title) === lc(v) || splitList(o.keys).some(k => lc(k) === lc(v)) || firstWord(o.title) === firstWord(v)));
      if (main) { const t = c.title; mergeCharCards(main, c); addKey(main, t); log("Genesis Engine: merged \"" + t + "\" into \"" + main.title + "\""); break; }
    }
  }
  // 2) twins
  const twin = (a, b) => {
    if (lc(a.type) !== lc(b.type) && !(isCharCard(a) && isCharCard(b))) return false;
    if (normKey(a.title) === normKey(b.title)) return true;
    if (place(a) && !hasPlaceholderBody(a) && !hasPlaceholderBody(b) && similarText(cardBody(a), cardBody(b))) return true;
    if (isForgeCard(a) && baseItem(a.title) === baseItem(b.title)) {
      const own = c => lc(readFields(splitCard(c.entry).blocks["[Forge]"], FORGE).Owner);
      return own(a) === own(b);
    }
    return false;
  };
  const list = storyCards.filter(c => isTrackerCard(c) && !isCharCard(c));
  for (let i = 0; i < list.length; i++) {
    const keep = list[i];
    if (!storyCards.includes(keep)) continue;
    for (let j = i + 1; j < list.length; j++) {
      const dup = list[j];
      if (!storyCards.includes(dup) || !mine(dup) || !twin(keep, dup)) continue;
      addKey(keep, dup.title);
      splitList(dup.keys).forEach(k => addKey(keep, k));
      if (hasPlaceholderBody(keep) && !hasPlaceholderBody(dup)) setBody(keep, cardBody(dup));
      const sc = findCard(TRACK.sceneTitle);
      if (sc) { const s2 = readScene(sc); if (normKey(s2.loc) === normKey(dup.title)) { s2.loc = keep.title; writeScene(sc, s2); } }
      remove(dup);
      log("Genesis Engine: merged \"" + dup.title + "\" into \"" + keep.title + "\"");
    }
  }
}

function ensureStatusBlocks() {
  sceneCard();
  noticeDeletedCards();
  for (const card of storyCards) {
    if (!isCharCard(card)) continue;
    if ((card.entry || "").includes(TRACK.header)) continue;
    if (!lc(card.title) || isYou(card.title) || isUntracked(card.title)) continue;
    writeStatus(card, readStatus(""));
  }
}

// /untrack Name : stop tracking someone (their [Status] block is removed)
function untrack(name) {
  if (!name) return;
  if (!untrackedList().includes(lc(name))) untrackedList().push(lc(name));
  const card = findCard(name, TRACK.characterType) || findCard(name, TRACK.placeType) || findCodexCard(name) || findForgeCard(name);
  if (card) card.entry = splitCard(card.entry).body;   // remove its engine sections, keep the description
  const scene = findCard(TRACK.sceneTitle);
  if (scene) {
    const sc = readScene(scene);
    sc.party = sc.party.filter(p => !isUntracked(p));
    writeScene(scene, sc);
  }
}
// /retrack Name : track them again
function retrack(name) {
  T().untracked = untrackedList().filter(u => !(u === lc(name) || u === firstWord(name) || firstWord(u) === lc(name)));
}

/* ============================ VALOR ENGINE ============================ */
// Named special moves for the player and every character. Each move has its own
// story card (type "move"), so the AI writes it the same way every time it is used.
//   signature: one character's own move   /move Kai | signature | Dragon's Wrath | a blazing uppercut
//   combo: a chain of moves                /move Kai | combo | Twin Fang | Dragon Fang > spin kick > Dragon's Wrath
//   tag-team: done with a partner          /move Kai | tag | Storm Pincer | Mara | they strike from both sides
// Character cards list move names only, in a [Valor] section ("Moves: ..."). Writing a
// new name there gives that character a new move (the AI describes it at the next update).
// The AI suggests moves it sees in the story on the "Valor Suggestions" card; nothing
// becomes a move until the player confirms it (/valor yes 1). The move cards are the
// record: change a move by editing its [Valor] lines, remove it with /unmove or by
// deleting its card.
const VALOR = {
  type: "move",                   // card type for move cards
  keepSuggestions: 8,             // suggestions kept on the card (the oldest go first)
  newPerUpdate: 3,                // at most N new suggestions per update
  lookAsks: 2,                    // updates that ask the AI to describe a move nobody described
  notDescribed: "not described yet",
  card: { title: "Valor Suggestions", type: "settings", keys: "⚙valor-suggestions⚙" },
  parts: [
    { key: "suggest", label: "Move suggestions" },   // the AI suggests moves it sees in the story
    { key: "npc",     label: "NPC moves" },          // moves for other characters, not only the player's
  ],
};
const VALOR_FIELDS = ["Owner", "Type", "With", "Steps", "Looks like", "Used"];
const VALOR_TYPES = { signature: "signature", sig: "signature", special: "signature", "signature move": "signature",
  combo: "combo", chain: "combo", combination: "combo",
  tag: "tag-team", "tag-team": "tag-team", tagteam: "tag-team", "tag team": "tag-team", team: "tag-team", duo: "tag-team" };
const VALOR_WORD = { signature: "signature", combo: "combo", "tag-team": "tag" };
const valorPartOn = k => engineOn("valor") && (T().valorParts || {})[k] !== false;
const isMoveCard = c => lc(c.type) === VALOR.type;
const valorGone = () => (T().valorGone = T().valorGone || []);
const valorMade = () => (T().valorMade = T().valorMade || []);

// the player's name, from the scene, the PLAYER CHARACTER block, or "" when unknown
function valorPlayer() {
  return readScene(findCard(TRACK.sceneTitle)).player || T().playerFromBlock || T().valorPlayer || "";
}
const valorIsPlayer = n => isYou(n) || SCENE_NAMES.includes(lc(n)) || (!!valorPlayer() && lc(n) === lc(valorPlayer()));
// "You" -> the player's name (or "You" while it is unknown); "Mei" -> "Chen Mei" (the name on the card)
function valorOwner(name) {
  name = (name || "").trim();
  if (valorIsPlayer(name)) return valorPlayer() || "You";
  const c = findCard(name, TRACK.characterType);
  return c && isCharCard(c) ? c.title : name;
}
function findMoveCard(move) {
  const k = normKey(move);
  if (!k) return null;
  return storyCards.find(c => isMoveCard(c) && normKey(c.title) === k)
    || storyCards.find(c => isMoveCard(c) && splitList(c.keys).some(x => normKey(x) === k)) || null;
}
function readMove(card) {
  const f = readFields(splitCard(card.entry).blocks["[Valor]"] || "", VALOR_FIELDS);
  return { move: card.title, owner: f.Owner || "", type: VALOR_TYPES[lc(f.Type)] || "signature",
    partner: f.With || "", steps: f.Steps || "", look: lc(f["Looks like"]) === VALOR.notDescribed ? "" : (f["Looks like"] || ""),
    used: parseInt(f.Used, 10) || 0 };
}
const noStop = s => (s || "").trim().replace(/[\s.!?,;]+$/, "");   // Do mode adds a full stop at the end
const stepList = s => (s || "").split(/\s*(?:>|->|→|,\s*then\b|\bthen\b|;)\s*/i).map(noStop).filter(Boolean);
// the sentence the AI reads at the top of a move card
function moveHeader(m) {
  const you = !m.owner || isYou(m.owner);
  const whose = you ? "your" : m.owner + "'s";
  const kind = m.type === "combo" ? whose + " combo" + (m.steps ? ": " + stepList(m.steps).join(", then ") : "")
    : m.type === "tag-team" ? "a tag-team move by " + (you ? "you" : m.owner) + " and " + (isYou(m.partner) ? "you" : m.partner || "a partner")
    : whose + " signature move";
  return m.move + ": " + kind + "." + (m.look ? " " + m.look.charAt(0).toUpperCase() + m.look.slice(1).replace(/[.\s]+$/, "") + "." : "");
}
const generatedBody = (card, body) => !body || body.startsWith(card.title + ":") || body === card.title + ".";
function writeMove(card, m) {
  const sp = splitCard(card.entry);
  if (generatedBody(card, sp.body)) sp.body = moveHeader(m);       // a description the player wrote is kept
  sp.blocks["[Valor]"] = writeFields(VALOR_FIELDS, { Owner: m.owner, Type: m.type, With: m.type === "tag-team" ? m.partner : "",
    Steps: m.type === "combo" ? stepList(m.steps).join(" > ") : "", "Looks like": noStop(m.look) || VALOR.notDescribed, Used: String(m.used || 0) });
  joinCard(card, sp.body, sp.blocks);
}

// "Kai | combo | Twin Fang | Dragon Fang > spin kick | looks" -> a move
function parseMoveArgs(str) {
  const p = (str || "").split("|").map(noStop);
  if (p.length < 3) return null;
  const type = VALOR_TYPES[lc(p[1])];
  if (!type || !p[0] || !p[2]) return null;
  const m = { owner: p[0], type, move: p[2].replace(/^["“']+|["”']+$/g, "").trim(), partner: "", steps: "", look: "" };
  if (type === "combo") { m.steps = p[3] || ""; m.look = p.slice(4).join(" | "); }
  else if (type === "tag-team") { m.partner = p[3] || ""; m.look = p.slice(4).join(" | "); }
  else m.look = p.slice(3).join(" | ");
  if (type === "tag-team" && !m.partner) return null;
  return m;
}
const suggestionLine = m => [m.owner, VALOR_WORD[m.type], m.move,
  ...(m.type === "tag-team" ? [m.partner] : m.type === "combo" ? [stepList(m.steps).join(" > ")] : []), m.look].filter(x => x !== undefined && x !== "").join(" | ");
const goodMoveName = n => !!n && n.length >= 3 && n.length <= 50 && n.split(/\s+/).length <= 6 && !/[.!?]$/.test(n) && !isYou(n);

// adds or changes a move (typed by the player, or a suggestion they confirmed)
function addMove(m) {
  if (!m || !goodMoveName(m.move)) return null;
  m.owner = valorOwner(m.owner);
  if (m.partner) m.partner = valorOwner(m.partner);
  let card = findMoveCard(m.move);
  if (card) {
    const old = readMove(card);
    m.used = old.used;
    if (!m.look) m.look = old.look;
    if (m.type === "combo" && !m.steps) m.steps = old.steps;
    if (m.type === "tag-team" && !m.partner) m.partner = old.partner;
  } else {
    const marker = "__valor_" + Date.now() + "_" + Math.floor(Math.random() * 1e6);
    addStoryCard(marker, "", VALOR.type);
    card = storyCards.find(c => c.keys === marker);
    if (!card) return null;
    card.title = m.move;
    card.keys = m.move;                 // the move's name triggers its card
    card.type = VALOR.type;
    card.entry = "";
  }
  T().valorGone = valorGone().filter(n => n !== lc(m.move));
  if (!valorMade().includes(lc(card.title))) valorMade().push(lc(card.title));
  writeMove(card, m);
  valorRefreshOwners();
  return card;
}
function removeMove(owner, move) {
  const card = findMoveCard(move);
  if (!card) return false;
  if (owner) {
    const m = readMove(card), o = lc(valorOwner(owner));
    if (lc(m.owner) !== o && lc(m.partner) !== o && !(isYou(owner) && isYou(m.owner))) return false;
  }
  const i = storyCards.indexOf(card);
  if (i >= 0) removeStoryCard(i);
  T().valorMade = valorMade().filter(n => n !== lc(card.title));
  if (!valorGone().includes(lc(card.title))) valorGone().push(lc(card.title));
  valorRefreshOwners();
  return true;
}

// ---- the Valor Suggestions card ----
function suggestionCard(create) {
  let card = storyCards.find(c => c.keys === VALOR.card.keys || (lc(c.title) === lc(VALOR.card.title) && lc(c.type) === VALOR.card.type));
  if (!card && create && typeof addStoryCard === "function") {
    addStoryCard(VALOR.card.keys, "", VALOR.card.type);
    card = storyCards.find(c => c.keys === VALOR.card.keys);
    if (card) { card.entry = ""; writeSuggestionCard(card, T().valorSugg || []); }
  }
  return card || null;
}
// the card is the list: a line the player edited or deleted counts as edited or deleted
function readSuggestions() {
  const card = suggestionCard(false);
  if (!card) return T().valorSugg || [];
  const list = [];
  for (const line of (card.entry || "").split("\n")) {
    const l = line.match(/^\s*\d+[.)]\s+(.+)$/);
    const m = l && parseMoveArgs(l[1]);
    if (m && !list.some(x => normKey(x.move) === normKey(m.move))) list.push(m);
  }
  T().valorSugg = list;
  return list;
}
function writeSuggestionCard(card, list) {
  const e = "Valor Suggestions - moves the AI spotted in your story. They are not moves yet, and the AI never reads this card.\n" +
    "Type /valor yes 1 to make suggestion 1 a move, /valor no 1 to drop it (also: /valor yes all, /valor no all). " +
    "You can change a line before saying yes, or delete it.\n\n" +
    (list.length ? list.map((m, i) => (i + 1) + ". " + suggestionLine(m)).join("\n") : "(no suggestions right now)");
  if (card.title !== VALOR.card.title) card.title = VALOR.card.title;
  if (card.type !== VALOR.card.type) card.type = VALOR.card.type;
  if (card.keys !== VALOR.card.keys) card.keys = VALOR.card.keys;    // never triggers in the story
  if (card.entry !== e) card.entry = e;
}
function saveSuggestions(list) {
  T().valorSugg = list.slice(-VALOR.keepSuggestions);
  const card = suggestionCard(true);
  if (card) writeSuggestionCard(card, T().valorSugg);
}
function suggestMove(m) {
  if (!m || !goodMoveName(m.move) || !properName(m.move) || findMoveCard(m.move)) return;
  if (!valorPartOn("suggest") || (T().valorNo || []).includes(normKey(m.move))) return;
  if (/\b(MOVE|STEP|PARTNER|WHAT IT LOOKS LIKE|NAME)\b/.test(m.move + " " + m.owner + " " + m.partner + " " + m.steps)) return;
  const player = valorIsPlayer(m.owner);
  if (!player && (!valorPartOn("npc") || !isRealName(m.owner) || isUntracked(m.owner))) return;
  m.owner = valorOwner(m.owner);
  if (m.partner) m.partner = valorOwner(m.partner);
  if (m.type === "tag-team" && (!m.partner || lc(m.partner) === lc(m.owner))) return;
  if (m.type === "combo" && stepList(m.steps).length < 2) return;
  const list = readSuggestions();
  if (list.some(x => normKey(x.move) === normKey(m.move))) return;
  if ((T().valorNewNow || 0) >= VALOR.newPerUpdate) return;
  T().valorNewNow = (T().valorNewNow || 0) + 1;
  list.push(m);
  saveSuggestions(list);
}

// what the AI writes as a move's look must be a short phrase, not story text that ran on
// ("The second arrow grazes your collarbone..." was once written as a look in a playtest)
function goodLook(v, owner) {
  v = noStop(v);
  if (!v || v.split(/\s+/).length > 25 || /["“”]/.test(v)) return false;
  if (/\b(you|your|yourself)\b/i.test(v) && !valorIsPlayer(owner || "")) return false;   // only the player's own move may say "you"
  return !/[.!?]\s+[A-Z]/.test(v);                                                        // one phrase, not several sentences
}

// ---- tags from the AI's update (and /track typed by the player) ----
//   Kai|signature|Dragon's Wrath: a blazing uppercut
//   Kai|combo|Twin Fang: Dragon Fang > spin kick > Dragon's Wrath
//   Kai|tag|Storm Pincer with Mara: they strike from both sides
//   Dragon's Wrath|look|a blazing uppercut      (describes a move that has no description yet)
function valorTag(rawName, key, value) {
  if (key === "look") {
    const card = findMoveCard(rawName);
    if (!card) return;
    const m = readMove(card);
    if (!T().typing && (m.look || !goodLook(value, m.owner))) return;   // the AI only fills in a missing description
    m.look = T().typing ? value : shortNote(value, 160);
    writeMove(card, m);
    return;
  }
  const type = VALOR_TYPES[key];
  if (!type) return;
  const c = value.match(/^([^:]{2,60}?)\s*:\s*(.*)$/);
  let move = (c ? c[1] : value).trim(), rest = c ? c[2].trim() : "";
  const m = { owner: rawName.trim(), type, move: "", partner: "", steps: "", look: "" };
  if (type === "tag-team") {
    const w = move.match(/^(.*?)\s+(?:with|alongside)\s+(.+)$/i);
    const two = splitNames(rawName);
    if (w) { move = w[1].trim(); m.partner = w[2].trim(); }
    else if (two.length === 2) { m.owner = two[0]; m.partner = two[1]; }   // "Mara and Kai|tag|Twin Gale: ..."
    else return;
    m.look = rest;
  } else if (type === "combo") m.steps = rest;
  else m.look = rest;
  m.move = move.replace(/^["“']+|["”']+$/g, "").trim();
  if (m.look) m.look = T().typing || goodLook(m.look, m.owner) ? shortNote(m.look, 160) : "";   // story text is not a look
  if (T().typing) addMove(m); else suggestMove(m);
}

// ---- typed commands ----
function valorCommand(cmd, args) {
  args = (args || "").trim();
  if (cmd === "move") {
    const m = parseMoveArgs(args);
    if (m) addMove(m);
    else genesisLog("Valor: couldn't read \"/move " + args + "\" (try /move Kai | signature | Dragon's Wrath | a blazing uppercut)");
    return;
  }
  if (cmd === "unmove") {
    const p = args.split("|").map(x => x.trim()).filter(Boolean);
    const ok = p.length >= 2 ? removeMove(p[0], p.slice(1).join(" | ")) : removeMove("", p[0] || "");
    if (!ok) genesisLog("Valor: no move called \"" + (p[p.length - 1] || args) + "\" to remove");
    return;
  }
  if (cmd === "valor") {
    const a = args.match(/^(yes|y|ok|accept|no|n|drop|reject)\b\s*(.*)$/i);
    if (!a) return;
    const yes = /^(yes|y|ok|accept)$/i.test(a[1]);
    const list = readSuggestions();
    const nums = /\ball\b/i.test(a[2]) ? list.map((_, i) => i + 1) : (a[2].match(/\d+/g) || []).map(Number);
    const picked = nums.filter(n => n >= 1 && n <= list.length).map(n => list[n - 1]);
    for (const m of picked) {
      if (yes) addMove(Object.assign({}, m));
      else { T().valorNo = T().valorNo || []; if (!T().valorNo.includes(normKey(m.move))) T().valorNo.push(normKey(m.move)); }
    }
    saveSuggestions(list.filter(m => !picked.includes(m)));
  }
}

// ---- moves named in the story ----
function moveNameRe(name) {
  const core = name.trim();
  // short one-word names must match their capital letter ("Riposte"), longer ones any case
  const flags = core.length >= 8 || /\s/.test(core) ? "i" : "";
  return new RegExp("(?:^|[^A-Za-z0-9'])" + escRe(core).replace(/'/g, "['’]") + "(?![A-Za-z0-9])", flags);
}
// a move's name inside the title of a song or story ("the Ballad of Dusk and Dawn") is not a use of it
const TITLE_OF = "(?:ballads?|songs?|tales?|legends?|sagas?|stor(?:y|ies)|lays?|hymns?|epics?|chronicles?|poems?|verses?)\\s+of\\s+(?:the\\s+)?";
function namedMoves(text) {
  if (!text) return [];
  const out = [];
  for (const c of storyCards) {
    if (!isMoveCard(c)) continue;
    if ([c.title, ...splitList(c.keys)].some(k => {
      if (k.trim().length < 3) return false;
      const t = text.replace(new RegExp(TITLE_OF + escRe(k.trim()).replace(/'/g, "['’]") + "(?![A-Za-z0-9])", "gi"), " ");
      return moveNameRe(k).test(t);
    })) out.push(c);
  }
  return out;
}
// each move used is counted once per turn
function countUses(cards) {
  const t = currentTurn(), seen = (T().valorSeen = T().valorSeen && T().valorSeen.t === t ? T().valorSeen : { t, n: [] });
  for (const c of cards) {
    if (seen.n.includes(lc(c.title))) continue;
    seen.n.push(lc(c.title));
    const m = readMove(c); m.used++; writeMove(c, m);
  }
}
// what the AI is told when the player's action names a move
function valorNote(cards) {
  const scene = findCard(TRACK.sceneTitle);
  const sc = readScene(scene);
  const here = scene && (sc.loc || sc.party.length) ? [sc.player, ...sc.party].filter(Boolean).map(lc) : null;
  const parts = cards.slice(0, 3).map(c => {
    const m = readMove(c);
    let s = moveHeader(m);
    if (m.type === "combo" && m.steps) s += " Write each step in order.";
    if (m.type === "tag-team" && here && m.partner && !valorIsPlayer(m.partner) && !here.includes(lc(m.partner)) && !here.includes(lc((findCard(m.partner, TRACK.characterType) || {}).title || "")))
      s += " " + m.partner + " is not here, so it can't be done together now.";
    return s;
  });
  return parts.length ? "[Valor: " + parts.join(" ") + "]" : "";
}

// ---- upkeep (Genesis Core runs this on every turn that is not an update) ----
// character cards list their moves in a [Valor] section; a name the player writes
// there becomes a new move; a move card the player deleted stays deleted
function valorRefreshOwners() {
  const pl = valorPlayer();
  const lists = new Map();                            // character card -> its move names
  const add = (who, move) => {
    if (!who) return;
    if (isYou(who)) { if (!pl) return; who = pl; }
    const card = trackedCharCard(who, true);
    if (!card || !isCharCard(card)) return;
    const l = lists.get(card) || [];
    if (!l.includes(move)) l.push(move);
    lists.set(card, l);
  };
  for (const c of storyCards.slice()) {
    if (!isMoveCard(c)) continue;
    const m = readMove(c);
    if (isYou(m.owner) && pl) { m.owner = pl; writeMove(c, m); }     // the player's name is known now
    if (isYou(m.partner) && pl) { m.partner = pl; writeMove(c, m); }
    add(m.owner, c.title);
    if (m.type === "tag-team") add(m.partner, c.title);
  }
  for (const c of storyCards) {
    if (!isCharCard(c) || isUntracked(c.title)) continue;
    const sp = splitCard(c.entry);
    const want = lists.get(c) || [];
    if (!want.length && sp.blocks["[Valor]"] === undefined) continue;
    const line = "Moves: " + (want.length ? want.join(", ") : "none");
    if (sp.blocks["[Valor]"] !== line) { sp.blocks["[Valor]"] = line; joinCard(c, sp.body, sp.blocks); }
  }
}
function valorUpkeep() {
  if (!engineOn("valor")) return;
  // move cards Valor made that the player deleted: gone for good (until /move brings them back)
  T().valorMade = valorMade().filter(n => {
    if (storyCards.some(c => isMoveCard(c) && lc(c.title) === n)) return true;
    if (!valorGone().includes(n)) valorGone().push(n);
    return false;
  });
  // a name the player wrote on a character's Moves line: a new signature move for them
  for (const c of storyCards.slice()) {
    if (!isCharCard(c) || isUntracked(c.title)) continue;
    const b = splitCard(c.entry).blocks["[Valor]"];
    if (!b) continue;
    const names = splitList(readFields(b, ["Moves"]).Moves);
    for (const n of names) {
      if (findMoveCard(n) || valorGone().includes(lc(n)) || !goodMoveName(n)) continue;
      addMove({ owner: c.title, type: "signature", move: n, partner: "", steps: "", look: "" });
      genesisLog("Valor: made a card for " + c.title + "'s new move, " + n);
    }
  }
  // tidy each move card (a hand-edited Type or Steps line is read and written back neatly)
  for (const c of storyCards) {
    if (!isMoveCard(c)) continue;
    const before = c.entry;
    writeMove(c, readMove(c));
    if (c.entry !== before) log("Valor: tidied " + c.title);
  }
  valorRefreshOwners();
  readSuggestions();
  suggestionCard(valorPartOn("suggest"));
}
// moves nobody has described yet: the AI is asked (at most twice each)
function movesToDescribe() {
  const asked = (T().valorAsked = T().valorAsked || {});
  return storyCards.filter(c => isMoveCard(c) && !readMove(c).look && (asked[lc(c.title)] || 0) < VALOR.lookAsks).slice(0, 4);
}
// the PLAYER CHARACTER block names the player even with the Character Engine off
function valorReadPlayer(text) {
  if (T().valorPlayer || engineOn("character")) return;
  const p = readPlayerBlock(text);
  if (p) T().valorPlayer = p.name;
}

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

/* ======================= GENESIS ENGINE SWITCHES ======================= */
// One "Genesis Engine" story card turns each engine on or off:
//   Character Engine: on / World Engine: on / Mind Engine: on / Codex Engine: on
// Each new engine adds its own line to ENGINES below.
const SWITCH = { title: "Genesis Engine", type: "settings", keys: "\u2699script-switches\u2699" };
const ENGINES = [
  { key: "character", label: "Character Engine", oldLabel: "Auto Tracker", on: true,
    about: "Keeps each character's location, outfit, equipment, injuries, mood, relationships and personality up to date, and tracks where you are and who's with you." },
  { key: "world",     label: "World Engine",     on: true,
    about: "Tracks each place's condition, who controls it, recent events and rumors. Only first-hand or fresh news changes the facts." },
  { key: "mind",      label: "Mind Engine",      on: true,
    about: "Gives other characters their own goals, private thoughts and memories, so they act for themselves." },
  { key: "codex",     label: "Codex Engine",     on: true,
    about: "Makes story cards for named factions, creatures and lore, and records new facts about them." },
  { key: "forge",     label: "Forge Engine",     on: true,
    about: "Gives special named equipment, weapons, clothing, ships and vehicles their own cards with owner, condition, abilities and history." },
  { key: "mastery",   label: "Mastery Engine",   on: true, parts: true,
    about: "Tracks the Skills, Magic, Powers and Abilities of the player and every character: learned, improved or lost as the story goes. Each part has its own switch below." },
  { key: "valor",     label: "Valor Engine",     on: false,
    about: "Named signature moves, combos and tag-team moves for you and every character, each with its own card, so the AI writes them the same way every time. The AI suggests moves it sees on the \"Valor Suggestions\" card; you confirm them. Move suggestions: the AI suggests moves. NPC moves: moves for other characters too, not only yours." },
  { key: "soul",      label: "Soul Engine",      on: false,
    about: "HP, attack, defence and MP for you and every character, and durability for equipment (with Forge on, a special item's condition sets it). Vigor adds hunger, thirst and tiredness for you and your party." },
  { key: "chronicle", label: "Chronicle Engine", on: false,
    about: "Sums up each chapter of the story on the \"Chronicle\" card, so the AI remembers what happened long ago." },
  { key: "chrono",    label: "Chrono Engine",    on: false,
    about: "Time of day, days passing, seasons and weather, on the \"Chrono\" card. Aging makes an Age line on a card go up each year." },
  { key: "gold",      label: "Gold Engine",      on: false,
    about: "Money on a Money line for you and your party, and known prices on a \"Prices\" card. Money changing hands in the story is counted at once." },
  { key: "saga",      label: "Saga Engine",      on: false,
    about: "Quests and goals: each gets a card with who gave it, the goal, progress, reward and whether it is done." },
];

function readOnOff(entry, label, fallback) {
  const m = (entry || "").match(new RegExp("^\\s*>?\\s*" + label + "(?:\\s*\\([^)\\n]*\\))?\\s*:\\s*(\\w+)", "mi"));
  if (!m) return fallback;
  return /^(on|true|yes|1|enabled?)$/i.test(m[1]);
}
function switchCard() {
  const isMine = c => c.keys === SWITCH.keys ||
    (lc(c.title) === lc(SWITCH.title) && lc(c.type) === SWITCH.type);
  let card = storyCards.find(isMine);
  // tidy up: keep only one switch card
  if (card && typeof removeStoryCard === "function") {
    for (let i = storyCards.length - 1; i >= 0; i--) {
      if (storyCards[i] !== card && isMine(storyCards[i])) removeStoryCard(i);
    }
  }
  if (!card) {
    addStoryCard(SWITCH.keys, "", SWITCH.type);
    card = storyCards.find(c => c.keys === SWITCH.keys);
    if (!card) return null;
    card.entry = "";
  }
  if (card.title !== SWITCH.title) card.title = SWITCH.title;
  if (card.type !== SWITCH.type) card.type = SWITCH.type;
  return card;
}
function writeSwitchCard(card, S) {
  const used = pointsUsed(S);
  const AP = T().alphaParts || {};
  let e = "Genesis Alpha\nTurn each engine or switch on or off below, then keep playing. Every command is on the \"Genesis Commands\" card.\nGenesis Core (the base) is always on: it keeps every engine's cards in order.";
  e += "\n\nPoints: " + used + " of " + ALPHA.pointsTotal + " recommended\n(Points show how much each engine adds to every turn. They are only a guide: any mix works.)";
  if (used > ALPHA.pointsTotal) e += "\nOver the recommended total: long stories may slow down.";
  if (storyCards.length > ALPHA.longStory) e += "\nThis story has over " + ALPHA.longStory + " cards. If turns slow down, switch off a few engines.";
  for (const g of ENGINES) {
    e += "\n\n" + g.label + " (" + pointWord(POINTS[g.key] || 0) + "): " + (S[g.key] ? "on" : "off") + "\n" + g.about;
    if (g.parts) for (const p of MASTERY) e += "\n" + p.label + ": " + ((T().masteryParts || {})[p.key] === false ? "off" : "on");
    if (g.key === "valor") for (const p of VALOR.parts) e += "\n" + p.label + ": " + ((T().valorParts || {})[p.key] === false ? "off" : "on");
    for (const p of ALPHA_PARTS.filter(x => x.engine === g.key))
      e += "\n" + p.label + (p.points ? " (" + pointWord(p.points) + ")" : "") + ": " + (AP[p.key] === false ? "off" : "on") + (p.about ? " - " + p.about : "");
  }
  if (card.entry !== e) card.entry = e;
  card.keys = SWITCH.keys;   // never triggers in the story
}

function ScriptSwitches() {
  try {
    const card = switchCard();
    if (!card) return;
    const S = {};
    for (const g of ENGINES) {
      const old = g.oldLabel ? readOnOff(card.entry, g.oldLabel, g.on) : g.on;   // older cards
      S[g.key] = readOnOff(card.entry, g.label, old);
    }
    const P = {};
    for (const p of MASTERY) P[p.key] = readOnOff(card.entry, p.label, true);
    T().masteryParts = P;
    const V = {};
    for (const p of VALOR.parts) V[p.key] = readOnOff(card.entry, p.label, true);
    T().valorParts = V;
    const AP = {};
    for (const p of ALPHA_PARTS) AP[p.key] = readOnOff(card.entry, p.label, p.on);
    T().alphaParts = AP;
    T().engines = S;
    alphaSync();
    T().trackerOn = ENGINES.some(g => S[g.key]);   // updates run while any engine is on
    writeSwitchCard(card, S);
    noticeCreatorCards();
    writeCommandsCard();
  } catch (e) {
    log("Genesis Engine switches error: " + e);
  }
}

/* ========================= GENESIS COMMANDS CARD ========================= */
// One "Genesis Commands" card lists every command, grouped by engine; switched-off
// engines are marked (off). Its keys never match the story, so the AI never reads it.
// It is made again if deleted. Add-on scripts (like Ember) can add their own section:
//   state.genesisCommands = { ember: { title: "Ember Engine", on: true, lines: [...] } }
const CMDS = { title: "Genesis Commands", type: "settings", keys: "\u2699genesis-commands\u2699" };
const COMMANDS = [
  { key: "", title: "Genesis Core (always on)", lines: [
    "/update - update the cards now (then press Continue)",
    "/check - check every card right now and fix what's wrong",
    "/untrack Mara - stop tracking someone   /retrack Mara - track them again",
    "Type several commands on one line, or add them before your action." ] },
  { key: "character", title: "Character Engine", lines: [
    "/track Scene | loc | Old Mill - you and your party move there",
    "/track Scene | join | Kai, Mara   /track Scene | leave | Kai",
    "/track Scene | player | Aria - set your character's name",
    "/track Mara | outfit | green cloak   /track Mara | mood | hopeful",
    "/track Mara | gear+ | rope   /track Mara | gear- | torch",
    "/track Mara | injury+ | sprained ankle   /track Mara | injury- | sprained ankle",
    "/track Mara | rel | Kai: trusts him   /track Mara | rel- | Kai",
    "/track Mara | personality | brave, blunt",
    "/track Mara | gear | none - set a field to none on purpose",
    "/track Old Mill | place | A ruined mill." ] },
  { key: "world", title: "World Engine", lines: [
    "/track Old Mill | condition | half burned   /track Old Mill | control | Iron Guild",
    "/track Old Mill | event+ | raided at dawn",
    "/track Old Mill | rumor+ | the Guild left   /track Old Mill | confirm | the Guild left" ] },
  { key: "mind", title: "Mind Engine", lines: [
    "/track Kai | goal | pay off his debt   /track Kai | thought | she can't know",
    "/track Kai | memory+ | Mara saved him at the docks" ] },
  { key: "codex", title: "Codex Engine", lines: [
    "/track Iron Guild | faction | A ruthless merchant league.",
    "/track Iron Guild | fact+ | They control the north harbour.",
    "(also: creature, lore)" ] },
  { key: "forge", title: "Forge Engine", lines: [
    "/track Moonblade | item | A silver dagger.   /track Moonblade | owner | Rhea",
    "/track Moonblade | condition | cracked   /track Moonblade | where | Saltmere",
    "/track Moonblade | ability+ | glows near the dead   /track Moonblade | history+ | reforged" ] },
  { key: "mastery", title: "Mastery Engine", lines: [
    "/track Kai | skill+ | lockpicking (skilled)   /track Kai | skill- | lockpicking",
    "/track Mara | magic+ | fire magic (adept)   /track Mara | power+ | sees in the dark",
    "/track Mara | ability+ | perfect memory",
    "A new level replaces the old one: skill+ | lockpicking (master)" ] },
  { key: "valor", title: "Valor Engine", lines: [
    "/move Kai | signature | Dragon's Wrath | a blazing uppercut",
    "/move Kai | combo | Twin Fang | Dragon Fang > spin kick > Dragon's Wrath",
    "/move Kai | tag | Storm Pincer | Mara | they strike from both sides",
    "/move You | signature | Starfall | ... - a move of your own",
    "/unmove Kai | Twin Fang - remove a move (or delete its card)",
    "/valor yes 1   /valor no 1   /valor yes all - answer the Valor Suggestions card",
    "Change a move by editing the [Valor] lines on its card. Add a name to a character's Moves line to give them a new move." ] },
  { key: "character", title: "Bond and Voice (Character Engine)", lines: [
    "/track Mara | bond | Kai: friend   (sworn enemy, enemy, rival, wary, stranger, acquaintance, friend, ally, close ally)",
    "/track Mara | voice | clipped and formal, never swears" ] },
  { key: "soul", title: "Soul Engine", lines: [
    "/track Kai | hp- | 15   /track Kai | hp+ | 10   /track Kai | hp | 80/120",
    "/track Kai | mp- | 10   /track Kai | attack | 14   /track Kai | defence | 9",
    "/track Moonblade | durability- | 20",
    "Vigor: /track You | hunger | fed   /track You | thirst | quenched   /track You | tired | rested" ] },
  { key: "chronicle", title: "Chronicle Engine", lines: [
    "/chronicle - write a chapter at the next update (then press Continue)",
    "Edit or delete chapters on the \"Chronicle\" card." ] },
  { key: "chrono", title: "Chrono Engine", lines: [
    "/track Scene | time | evening   /track Scene | day+ | 1",
    "/track Scene | weather | heavy rain   /track Scene | season | winter",
    "Or change the values on the \"Chrono\" card." ] },
  { key: "gold", title: "Gold Engine", lines: [
    "/track You | gold+ | 20 gold   /track You | gold- | 5 silver   /track You | gold | 100 gold",
    "/track Room at the inn | price | 5 silver" ] },
  { key: "saga", title: "Saga Engine", lines: [
    "/track Find the Moonblade | quest | recover the stolen blade (from Elder Rhea)",
    "/track Find the Moonblade | progress | the thief fled to Saltmere",
    "/track Find the Moonblade | reward | 50 gold",
    "/track Find the Moonblade | done | returned it   ( | failed | the blade was destroyed)" ] },
];
function writeCommandsCard() {
  if (typeof addStoryCard !== "function") return;
  let card = storyCards.find(c => c.keys === CMDS.keys || (lc(c.title) === lc(CMDS.title) && lc(c.type) === CMDS.type));
  if (!card) {
    addStoryCard(CMDS.keys, "", CMDS.type);
    card = storyCards.find(c => c.keys === CMDS.keys);
    if (!card) return;
  }
  let e = "Genesis Commands - for reference only, this card never affects your story.\nType a command in Story, Do or Say mode.";
  for (const g of COMMANDS) {
    if (g.key && !ENGINES.some(x => x.key === g.key)) continue;     // engines not in this script
    e += "\n\n" + g.title + (g.key && !engineOn(g.key) ? " (off)" : "") + "\n" + g.lines.join("\n");
  }
  const extra = (typeof state !== "undefined" && state.genesisCommands) || {};
  for (const k of Object.keys(extra)) {
    const x = extra[k];
    if (!x || !x.title || !Array.isArray(x.lines)) continue;
    e += "\n\n" + x.title + (x.on === false ? " (off)" : "") + "\n" + x.lines.join("\n");
  }
  if (card.title !== CMDS.title) card.title = CMDS.title;
  if (card.type !== CMDS.type) card.type = CMDS.type;
  if (card.keys !== CMDS.keys) card.keys = CMDS.keys;               // never triggers in the story
  if (card.entry !== e) card.entry = e;
}
const trackerOff = () => T().trackerOn === false;


/* ===================== GENESIS CORE: AUTO MANAGER ===================== */
// Part of Genesis Engine itself: always on, no switch. It looks after whichever engines
// are on. It runs on every turn that is NOT an engine update (plain code, it never uses
// an AI turn), so it never clashes with the engines:
//   quick check, every turn: junk cards, duplicate list entries, the party list
//   full check, halfway between updates (or /check): also retries a failed update,
//   adds missing sections for engines switched on mid-story, flags oversized cards,
//   and writes what it fixed to the "Genesis Log" card.
const GLOG = { title: "Genesis Log", type: "settings", keys: "\u2699genesis-log\u2699", lines: 10, bigCard: 1600 };
function genesisLog(line) {
  const L = (T().glog = T().glog || []);
  L.push("Turn " + currentTurn() + ": " + line);
  while (L.length > GLOG.lines) L.shift();
  T().glogDirty = true;
}
function writeLogCard() {
  if (!T().glogDirty) return;
  let card = storyCards.find(c => c.keys === GLOG.keys);
  if (!card) {
    addStoryCard(GLOG.keys, "", GLOG.type);
    card = storyCards.find(c => c.keys === GLOG.keys);
    if (!card) return;
  }
  card.title = GLOG.title; card.type = GLOG.type; card.keys = GLOG.keys;   // never triggers in the story
  card.entry = "Genesis Engine keeps the engines in check. Latest fixes:\n" + (T().glog || []).join("\n");
  T().glogDirty = false;
}
const madeByEngine = c => (T().made || []).some(m => m.n === lc(c.title));
function dropCard(c, why) {
  T().made = (T().made || []).filter(m => m.n !== lc(c.title));
  const i = storyCards.indexOf(c);
  if (i >= 0) { removeStoryCard(i); genesisLog("removed \"" + c.title + "\" (" + why + ")"); }
}
function isFullCheckTurn() {
  if (T().fullCheckNow) return true;
  const last = T().lastCheckTurn || 0;
  if (!last) return false;
  const half = Math.max(1, Math.floor(TRACK.every / 2));
  return currentTurn() - last >= half && (T().lastFullCheck || 0) <= last;
}
function autoManager() {
  if (typeof removeStoryCard !== "function") return;
  const full = isFullCheckTurn();
  const asked = !!T().fullCheckNow;
  T().fullCheckNow = false;
  const scene = findCard(TRACK.sceneTitle);
  const sc = readScene(scene);
  const pl = lc(sc.player || "");

  // 1) junk character cards the engines made: "Mind", "No new joiners", "Nobody"...
  for (const c of storyCards.slice()) {
    if (!isCharCard(c) || !madeByEngine(c) || lc(c.title) === pl) continue;
    if (!isRealName(c.title)) dropCard(c, "not a character");
  }
  // 2) twins and misplaced cards (same rules as after an update)
  const before = storyCards.length;
  tidyCards();
  if (storyCards.length < before) genesisLog("merged or removed " + (before - storyCards.length) + " duplicate card(s)");

  // 2b) a misspelled twin ("Thadus" for "Thaddeus"): an empty card the engines made joins the real one
  const chars = storyCards.filter(c => isCharCard(c) && !isUntracked(c.title));
  for (const c of chars) {
    if (!storyCards.includes(c) || !madeByEngine(c) || lc(c.title) === pl) continue;
    const s = readStatus(c.entry);
    if (TRACK.fields.some(f => s[f.key])) continue;                 // has news of its own: a real person
    const twin = chars.find(o => o !== c && storyCards.includes(o) && typoTwin(o.title, c.title));
    if (twin) { const t = c.title; mergeCharCards(twin, c); genesisLog("merged \"" + t + "\" into \"" + twin.title + "\" (misspelled name)"); }
  }
  // 3) repeated entries inside character cards
  for (const c of storyCards) {
    if (!isCharCard(c) || isUntracked(c.title)) continue;
    // blanks show "not yet known" until filled, and "none" only on purpose (or once the AI was asked enough)
    if (engineOn("character")) {
      const b = splitCard(c.entry).blocks["[Status]"];
      if (b !== undefined && /:[ \t]*(none|not yet known)\.?[ \t]*$/mi.test(b)) {
        const want = statusText(c, readStatus(c.entry));
        const blank = t => (t.match(/^[^:\n]+:[ \t]*(?:none|not yet known)\.?[ \t]*$/gmi) || []).join("|");
        if (blank(want) !== blank(b)) writeStatus(c, readStatus(c.entry));
      }
    }
    if (engineOn("character") && splitCard(c.entry).blocks["[Status]"] !== undefined) {
      const s = readStatus(c.entry);
      let changed = false;
      for (const f of TRACK.fields) {
        if (f.kind !== "list" || !s[f.key]) continue;
        const tidy = updateList(s[f.key], "", s[f.key]);
        if (tidy !== s[f.key]) { s[f.key] = tidy; changed = true; }
      }
      if (s.rel) {                                   // 1.2.2: "Valentina (..)" and "Valentina Morelli (..)" are one person
        const r2 = updateMap(s.rel, "", "", sc.player);
        if (r2 && r2 !== s.rel && r2.split(",").length < s.rel.split(",").length) { s.rel = r2; changed = true; }
      }
      if (changed) { writeStatus(c, s); genesisLog("removed repeated items on " + c.title); }
    }
    if (engineOn("mind")) {
      const sp = splitCard(c.entry);
      if (sp.blocks["[Mind]"] !== undefined) {
        const m = readFields(sp.blocks["[Mind]"], MIND);
        const mem = (m.Memories || "").split(/\s*;\s*/).filter(Boolean);
        const keep = [];
        mem.forEach(x => { if (!keep.some(y => sameMemory(y, x))) keep.push(x); });
        if (keep.length < mem.length) {
          m.Memories = keep.join("; ");
          sp.blocks["[Mind]"] = writeFields(MIND, m);
          joinCard(c, sp.body, sp.blocks);
          genesisLog("removed repeated memories on " + c.title);
        }
      }
    }
  }
  // 4) party list: only real, tracked people, once each, never the player
  if (engineOn("character") && scene && sc.party.length) {
    const party = [];
    sc.party.forEach(p0 => {
      const pc = findCard(p0, TRACK.characterType);
      const p = pc ? pc.title : p0;                    // 1.2.2: "Mei Lin" -> "Chen Mei Lin"
      if (!isRealName(p) || isUntracked(p) || lc(p) === pl || party.some(q => lc(q) === lc(p))) return;
      party.push(p);
    });
    if (party.join("|") !== sc.party.join("|")) {
      genesisLog("cleaned the party list");
      sc.party = party; writeScene(scene, sc);
    }
  }

  // 4b) 1.2.2: a Location is only the place's name; long memories, thoughts and goals are shortened (1.2.3: and lose stray quote marks)
  if (engineOn("character")) {
    for (const c of storyCards) {
      if (!isCharCard(c) || splitCard(c.entry).blocks["[Status]"] === undefined) continue;
      const s = readStatus(c.entry);
      if (s.loc && placeName(s.loc) !== s.loc) {
        const nm = placeName(s.loc), pc = findCard(nm, TRACK.placeType);
        s.loc = pc ? pc.title : nm;
        writeStatus(c, s); genesisLog("shortened " + c.title + "'s Location to the place's name");
      }
    }
    if (scene && sc.loc && placeName(sc.loc) !== sc.loc) { sc.loc = placeName(sc.loc); writeScene(scene, sc); genesisLog("shortened the scene's Location to the place's name"); }
  }
  if (engineOn("mind")) {
    for (const c of storyCards) {
      if (!isCharCard(c)) continue;
      const sp = splitCard(c.entry);
      if (sp.blocks["[Mind]"] === undefined) continue;
      const m = readFields(sp.blocks["[Mind]"], MIND);
      const mem = (m.Memories || "").split(/\s*;\s*/).filter(Boolean);
      const short = mem.map(x => shortNote(x));
      const g = m.Goal ? shortNote(m.Goal) : m.Goal, th = m.Thoughts ? shortNote(m.Thoughts) : m.Thoughts;
      if (short.join("; ") !== mem.join("; ") || g !== m.Goal || th !== m.Thoughts) {
        m.Memories = short.join("; "); m.Goal = g; m.Thoughts = th;
        sp.blocks["[Mind]"] = writeFields(MIND, m);
        joinCard(c, sp.body, sp.blocks);
        genesisLog("tidied notes on " + c.title);
      }
    }
  }

  if (full) {
    T().lastFullCheck = currentTurn();
    // 5) a failed update is retried once by the output script; after that it waits
    //    for the next scheduled update (no extra hidden turns)
    // 6) Mind Engine switched on mid-story: party members get their [Mind] section
    if (engineOn("mind")) {
      for (const n of sc.party) {
        const c = findCard(n, TRACK.characterType);
        if (!c || lc(c.title) === pl) continue;
        const sp = splitCard(c.entry);
        if (sp.blocks["[Mind]"] === undefined) {
          sp.blocks["[Mind]"] = writeFields(MIND, {});
          joinCard(c, sp.body, sp.blocks);
          genesisLog("added a [Mind] section to " + c.title);
        }
      }
    }
    // 7) oversized cards crowd the AI's memory: flag each one once
    const flagged = (T().bigFlagged = T().bigFlagged || []);
    for (const c of storyCards) {
      if (c.keys === GLOG.keys || /settings/i.test(c.type || "") || !(madeByEngine(c) || isCharCard(c))) continue;
      if ((c.entry || "").length > GLOG.bigCard && !flagged.includes(lc(c.title))) {
        flagged.push(lc(c.title));
        genesisLog(c.title + "'s card is very long (" + c.entry.length + " characters); consider trimming it");
      }
    }
    if (asked && !T().glogDirty) genesisLog("full check done, nothing needed fixing");
  }
  if (engineOn("valor")) valorUpkeep();
  writeLogCard();
}

/* ===================== TRACKER HOOK FUNCTIONS ===================== */

// Type in STORY mode:
//   /update                              update the tracker now (uses one turn, shows nothing)
//   /track Scene | loc | Riverside Inn
//   /track Scene | join | Kai, Mara
//   /track Mara | gear+ | rope
//   /untrack Mara   stop tracking someone   /retrack Mara   track them again
function TrackerInput(text) {
  try {
    ScriptSwitches();
    T().typedThisTurn = true;
    if (trackerOff()) return { text };
    noticeDeletedCards();
    const original = text;
    let found = false;
    if (/\/update\b/i.test(text)) {
      T().forceCheck = true; found = true;
      text = text.replace(/\/update\b/gi, "");
    }
    // /chronicle : write a chapter at the next update
    if (/\/chronicle\b/i.test(text) && engineOn("chronicle")) {
      alphaS().chronicleNow = true; T().forceCheck = true; found = true;
      text = text.replace(/\/chronicle\b/gi, "");
    }
    // /check : Genesis Engine checks every active engine right now (no AI turn needed)
    if (/\/check\b/i.test(text)) {
      T().fullCheckNow = true; found = true;
      text = text.replace(/\/check\b/gi, "");
      autoManager();
    }
    // each command ends at the next command or the end of the line, so several fit on one line
    const END = "(?=\\s*\\/(?:track|untrack|retrack|update|check|move|unmove|valor|chronicle)\\b|\\n|$)";
    text = text.replace(new RegExp("\\/untrack\\s+([^\\n]+?)" + END, "gi"), (_, n) => { found = true; untrack(n.trim()); return ""; });
    text = text.replace(new RegExp("\\/retrack\\s+([^\\n]+?)" + END, "gi"), (_, n) => { found = true; retrack(n.trim()); return ""; });
    if (engineOn("valor")) {
      text = text.replace(new RegExp("\\/unmove\\s+([^\\n]+?)" + END, "gi"), (_, a) => { found = true; valorCommand("unmove", a); return ""; });
      text = text.replace(new RegExp("\\/move\\s+([^\\n]+?)" + END, "gi"), (_, a) => { found = true; valorCommand("move", a); return ""; });
      text = text.replace(new RegExp("\\/valor\\s+([^\\n]+?)" + END, "gi"), (_, a) => { found = true; valorCommand("valor", a); return ""; });
    }
    T().joinedNow = [];
    T().typing = true;
    text = text.replace(new RegExp("\\/track\\s+([^|\\n]+)\\|([^|\\n]+)\\|([^\\n]+?)" + END, "gi"),
      (_, n, f, v) => { found = true; applyUpdate(n, f, v); return ""; });
    T().typing = false;
    if (engineOn("valor")) {                       // a move named in the player's action: the AI is reminded how it goes
      const named = namedMoves(text);
      T().valorNamed = named.map(c => c.title);
      countUses(named);
    }
    if (!found) { followMove(original); return { text: original }; }   // normal input: never touch it (the scene may follow you)
    // Only commands were typed (Do / Say / Story mode). AI Dungeon rejects empty
    // input and "stop", so send an invisible character instead: the AI simply
    // continues the story, and a forced /update check happens on this same turn.
    if (/^\s*(>\s*you(\s+say)?)?[\s"“”.,]*$/i.test(text)) return { text: "\u200B" };
    return { text };
  } catch (e) {
    log("Tracker input error: " + e);
    return { text };
  }
}


// which side engines matter most for the recent story? Named cards mentioned score
// high, hint words score a little, and every update an engine waits adds to its score.
const ENGINE_HINTS = {
  world: /\b(raid|raided|burn|burned|burnt|siege|attack|attacked|captured|destroyed|rebuilt|rebuilding|ruins?|rumou?rs?|news|heard|plague|flood|war)\b/g,
  codex: /\b(guild|order|clan|syndicate|empire|kingdom|legend|prophecy|cult|tribe|faction|dragon|beast|creature|ancient|god|goddess)\b/g,
  forge: /\b(blade|sword|cutlass|rapier|sabre|saber|katana|dagger|daggers|axe|spear|bow|staff|wand|ring|amulet|crown|gauntlets?|armou?r|shield|cloak|relic|artifact|artefact|pistol|rifle|gun|ship|vessel|airship|mech|forge|forged|smith|infused|enchanted|repaired|broke|broken|cracked)\b/g,
  mind: /\b(thinks?|thought|wants?|plans?|remembers?|secret|fears?|hopes?|wonders?|decides?)\b/g,
  valor: /\b(move|moves|technique|techniques|signature|combo|combination|strike|strikes|unleash|unleashes|unleashed|finisher|special attack|tag-team|in unison|together they|stance|kata)\b/g,
  soul: /\b(wound|wounded|hurt|bleed|bleeding|heal|healed|healing|potion|mana|exhausted|hit|hits|struck|damage|damaged|armou?r|shield|parry|block)\b/g,
  saga: /\b(quest|task|job|mission|contract|bounty|errand|reward|promise|promised|deal|asks? you|asked you|help me|find|retrieve|deliver|rescue)\b/g,
  mastery: /\b(learn|learns|learned|learnt|train|trains|trained|training|practi[cs]e|master|mastered|skill|skilled|spell|spells|cast|casts|magic|power|powers|gift|gifted|talent|lesson|taught|teach|teaches)\b/g,
};
function pickEngines(text, keys, n) {
  const recent = (text || "").slice(-3000);
  const low = recent.toLowerCase();
  const last = (T().engineLast = T().engineLast || {});
  const now = T().updateNo = (T().updateNo || 0) + 1;
  const cardsOf = k => storyCards.filter(c => k === "world" ? lc(c.type) === lc(TRACK.placeType)
    : k === "codex" ? isCodexCard(c) : k === "forge" ? isForgeCard(c)
    : k === "valor" ? isMoveCard(c)
    : k === "saga" ? isQuestCard(c)
    : k === "soul" ? isCharCard(c) && /\[Soul\]/.test(c.entry || "")
    : k === "mastery" ? isCharCard(c) && /\[Mastery\]/.test(c.entry || "")
    : isCharCard(c) && !isYou(c.title)).map(c => lc(c.title)).filter(t => t.length > 2);
  const known = storyCards.map(c => lc(c.title));
  const newNames = [];
  // capitalised names in mid-sentence ("She calls it Tidebreaker") that have no card yet
  recent.replace(/([a-z,;:'"\u201d])(\s+)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g, (all, p, sp, n, i) => {
    if (!known.some(t => t.includes(lc(n))) && newNames.length < 12) newNames.push({ n, i: i + p.length + sp.length });
    return all;
  });
  const score = {};
  for (const k of keys) {
    let sc = Math.min(3, (low.match(ENGINE_HINTS[k]) || []).length);
    let named = 0, newBonus = 0;
    for (const t of cardsOf(k)) if (low.includes(t)) named++;
    sc += Math.min(4, named * 2);              // Alpha: one much-mentioned card no longer wins every update
    // a new name (no card yet) with this engine's hint words around it: likely something to record
    for (const w of newNames) {
      const near = low.slice(Math.max(0, w.i - 80), w.i + w.n.length + 80);
      if ((near.match(ENGINE_HINTS[k]) || []).length && newBonus < 6) { sc += 3; newBonus += 3; }   // Alpha: at most 6 from new names
    }
    sc += Math.min(8, 2 * (now - (last[k] || 0)));             // waited longer -> more likely (Alpha: up to 8, with more side engines)
    score[k] = sc + alphaBoost(k, low);   // Alpha: a quest offered, a fight
  }
  const pick = keys.slice().sort((a, b) => score[b] - score[a]).slice(0, n);
  pick.forEach(k => { last[k] = now; });
  return pick;
}

// On a check turn the AI writes ONLY tracker tags (that turn shows nothing in
// the story). Story models follow this far better than a side-instruction.
function TrackerContext(text) {
  try {
    ScriptSwitches();
    if (trackerOff()) { T().trackerTurn = false; return { text }; }
    if (engineOn("character")) setupPlayerFromPlotEssentials(text);
    if (engineOn("valor")) valorReadPlayer(text);
    // Retry: AI Dungeon runs the same turn again (same action count, same last action).
    // A retried turn is always a normal story turn; an update it would have done waits
    // for the next Continue. This stops Retry from coming back blank.
    const last = (typeof history !== "undefined" && history.length) ? (history[history.length - 1].text || "") : "";
    const turnKey = currentTurn() + ":" + last.length + ":" + last.slice(-60);
    const retry = T().lastTurnKey === turnKey;
    T().lastTurnKey = turnKey;
    let check;
    if (retry) {
      check = false;
      if (T().lastWasCheck) T().pendingCheck = true;
      T().typedThisTurn = false;
      log("Tracker: retry, story turn");
      if (alphaS().undo && alphaS().undo.turn === currentTurn()) alphaUndo();   // time, vigor and money from the retried reply
    } else check = isCheckTurn();
    // Other scripts may use some turns for their own AI tasks. Never share
    // a turn with them: wait for the next free Continue instead (a /update stays queued).
    if (check && TRACK.otherScriptTask.test(text)) {
      check = false;
      T().pendingCheck = true;
      log("Tracker: another script is using this turn, update postponed");
    }
    T().lastWasCheck = check;
    log("Tracker: turn " + currentTurn() + ", check " + check + ", " + sceneSummary());

    if (!check) {
      // normal turn: one-line scene reminder just before the latest paragraph
      if (TRACK.showSceneEachTurn && engineOn("character")) {
        const ws = engineOn("world") ? worldSummary(readScene(findCard(TRACK.sceneTitle)).loc) : "";
        const note = "\n[" + sceneSummary() + (ws ? " The place: " + ws + "." : "") + "]\n";
        // Only ever add at the very end, next to the latest action: Optimized Context
        // (and caching) keep everything earlier untouched, so the note must never go further back
        const body = text.replace(/\s+$/, ""), tail = text.slice(body.length);
        const i = body.lastIndexOf("\n");
        const at = i > 0 && body.length - i <= TRACK.noteWindow ? i : body.length;
        text = body.slice(0, at) + note + body.slice(at) + tail;
      }
      // Valor: a move named in the player's action -> how it goes, just before the latest paragraph
      const vn = engineOn("valor") ? valorNote((T().valorNamed || []).map(n => findMoveCard(n)).filter(Boolean)) : "";
      T().valorNamed = [];
      if (vn) {
        const body = text.replace(/\s+$/, ""), tail = text.slice(body.length);
        const i = body.lastIndexOf("\n");
        const at = i > 0 && body.length - i <= TRACK.noteWindow ? i : body.length;
        text = body.slice(0, at) + "\n" + vn + "\n" + body.slice(at) + tail;
      }
      // Alpha: time, HP and MP, hunger, money, quests and the story so far, in one line
      const an = alphaNote();
      if (an) {
        const body = text.replace(/\s+$/, ""), tail = text.slice(body.length);
        const i = body.lastIndexOf("\n");
        const at = i > 0 && body.length - i <= TRACK.noteWindow ? i : body.length;
        text = body.slice(0, at) + "\n" + an + "\n" + body.slice(at) + tail;
      }
      return { text };
    }

    T().trackerTurn = true;
    T().lastCheckTurn = currentTurn();
    T().valorNamed = [];
    T().codexNew = 0;
    T().forgeNew = 0;
    alphaS().questsNew = 0;
    const sc = readScene(findCard(TRACK.sceneTitle));
    const G = {};
    if (engineOn("character")) G.scene =
      "the scene: Scene|player|NAME (the player character's name; leave it out if the story never names them), Scene|loc|PLACE (where the player is), " +
      "Scene|join|NAME (someone travelling with the player who is not in the party yet), Scene|leave|NAME (only for someone who has just left), " +
      "PLACE|place|SHORT DESCRIPTION (for a named place visited or mentioned for the first time)";
    if (engineOn("world")) G.world =
      "places (for every named place the story gives news about, including places the player is not at): " +
      "PLACE|condition|STATE (damage, repairs, how the place is now), PLACE|control|WHO (who rules or holds it), " +
      "PLACE|event+|WHAT HAPPENED (something important that happened there), " +
      "PLACE|rumor+|CLAIM (from NAME) (news from someone who was not there or whose news may be old), " +
      "PLACE|confirm|RUMOR (when someone who was there confirms a rumor). " +
      "For a place the player is NOT at, end the value with (seen by NAME) if that person saw it there themselves recently, or (reported by NAME) if they only heard it";
    if (engineOn("codex")) G.codex =
      "lore: NAME|faction|SHORT DESCRIPTION, NAME|creature|SHORT DESCRIPTION, NAME|lore|SHORT DESCRIPTION " +
      "(for NAMED groups, creature kinds, legends or history that matter to the story; at most 3 new ones), " +
      "NAME|fact+|NEW FACT (something new learned about an existing faction, creature or lore entry)";
    if (engineOn("forge")) G.forge =
      "special equipment (only special NAMED equipment, weapons, armour, clothing, relics, ships or vehicles, like the Moonblade Daggers; " +
      "never ordinary gear such as a guard's sword, and never living things like mounts, pets or crew): " +
      "ITEM|item|SHORT DESCRIPTION (first time it appears), ITEM|type|KIND (weapon, armour, clothing, tool, relic, ship, vehicle), " +
      "ITEM|owner|NAME, ITEM|condition|STATE (e.g. cracked, destroyed, repaired), ITEM|where|PLACE (where it is, for ships, vehicles or items left somewhere), " +
      "ITEM|ability+|WHAT IT CAN DO, ITEM|history+|WHAT HAPPENED TO IT (forged, broken, repaired, infused, stolen)";
    if (engineOn("mastery") && MASTERY.some(p => masteryPartOn(p.key))) G.mastery =
      "mastery (skills and gifts the story shows a character has, learns, improves or loses; the player too, as You): " +
      MASTERY.filter(p => masteryPartOn(p.key)).map(p => "NAME|" + p.key + "+|" + p.tag + " (LEVEL) for " + p.hint).join(", ") +
      ", NAME|" + MASTERY.find(p => masteryPartOn(p.key)).key + "-|NAME OF IT (lost or forgotten). LEVEL is one word: novice, skilled, adept or master";
    if (engineOn("valor")) {
      const vs = [];
      if (valorPartOn("suggest")) vs.push("moves (only NAMED special moves the story shows someone using or inventing, like Dragon's Wrath; never ordinary punches, kicks or sword swings" +
        (valorPartOn("npc") ? "; the player too, as You" : "; only the player's own moves, as You") +
        "): NAME|signature|MOVE: WHAT IT LOOKS LIKE, NAME|combo|MOVE: STEP > STEP > STEP (a named chain of moves), " +
        "NAME|tag|MOVE with PARTNER: WHAT IT LOOKS LIKE (a named move two people do together)");
      if (movesToDescribe().length) vs.push("MOVE|look|WHAT IT LOOKS LIKE (for each move listed below as not described yet)");
      if (vs.length) G.valor = vs.join(", ") + ". Example: @@Kai|signature|Dragon's Wrath: a blazing uppercut wreathed in fire@@ " +
        "Each value is a short phrase of under 15 words, never story text; if there is nothing new, write no tags";
    }
    if (engineOn("mind")) G.mind =
      "minds (named characters other than the player): NAME|goal|WHAT THEY WANT NOW, NAME|thought|A PRIVATE THOUGHT RIGHT NOW, " +
      "NAME|memory+|AN IMPORTANT MOMENT THEY WILL REMEMBER (significant moments only)" +
      (engineOn("character") ? "" : ", NAME|desc|SHORT DESCRIPTION (looks and role, for a named character met for the first time)");
    if (engineOn("character")) G.status =
      "status (only what is new or changed): NAME|loc|PLACE, NAME|outfit|CLOTHES, NAME|gear+|ITEM, NAME|gear-|ITEM, " +
      "NAME|injury+|INJURY, NAME|injury-|INJURY, NAME|mood|MOOD (a few words), " +
      "NAME|rel|OTHER NAME: FEELING, " +
      "never put weapons or shields in outfit (they are gear), " +
      "OLD NAME|name|NEW NAME (a character who already has a card learns or reveals a real or new name, e.g. Moon Spirit|name|Eithne; never introduce them as someone new), " +
      "NAME|desc|SHORT DESCRIPTION (for a named character met for the first time: looks and role; give them their full " +
      "starting status at once: NAME|outfit, NAME|gear+ (what they carry), NAME|mood (how they felt BEFORE meeting the player) and NAME|injury+ if hurt), " +
      "NAME|rel|OTHER NAME: FEELING for each character they know (ties between characters count; " +
      "only include the player once they have actually met or spoken with the player), " +
      "NAME|personality|TRAITS (only for those listed below as needing one: a few lasting traits), " +
      "NAME|grow|NEW PERSONALITY because EVENT (RARE: only when a major event has clearly and lastingly changed who someone is)";
    alphaGroups(G);
    // The AI can only write about a dozen tags per update and follows a short task
    // best, so each update asks for the scene, the two side engines that matter most
    // for the recent story (or have waited longest), then the status.
    // characters with blank fields: one side engine instead of two, so the AI has room for the status
    const blanks = engineOn("character") && needsStartingStatus().length > 0;
    // Chronicle: a chapter is due, so this update writes it instead of the side engines
    let chosen = G.chronicle ? ["chronicle"] : pickEngines(text, ["world", "codex", "forge", "mind", "mastery", "valor", "soul", "saga"].filter(k => G[k]), blanks ? 1 : 2);
    const taskSize = c => [G.scene, G.chrono, ...c.map(k => G[k]), G.status].filter(Boolean).join(". ").length + 1000;
    while (chosen.length > 1 && taskSize(chosen) > ALPHA.taskBudget) { const k = chosen.pop(); (T().engineLast = T().engineLast || {})[k] = 0; }
    log("Tracker: this update covers " + ["scene", ...chosen, "status"].filter(k => G[k]).join(", "));
    const parts = [G.scene, G.chrono, ...chosen.map(k => G[k]), G.status].filter(Boolean)
      .map((x, i) => (i + 1) + ") " + x);
    let task = "[TRACKER UPDATE - not part of the story. Using the story above, write one tag per line " +
      "for the current state of things, in the format @@Name|field|value@@ . Write the groups in this order and keep tags short: " + parts.join(". ") + ". " +
      "Only write tags for things the story shows or that changed; skip anything unknown or unchanged and never write none. " +
      "Use real names from the story, in full; for the player character you may write You. " +
      "Skip unnamed people (a guard, the stranger). Only tags, no story.]\n";
    task += "Last known: " + sceneSummary() + " Write tags for what is true NOW, including anything that " +
      "changed in the recent story.\n";
    if (engineOn("character")) {
      const need = needsDescription();
      if (need.length) task += "These still need a description tag (desc for people, place for places): " + need.join(", ") + ".\n";
      const needP = needsPersonality();
      if (needP.length) task += "These still need a personality tag: " + needP.join(", ") + ".\n";
      const needS = needsStartingStatus();
      if (needS.length) {
        const lbl = { loc: "loc", outfit: "outfit", gear: "gear+", mood: "mood", rel: "rel to the other characters they know" };
        task += "These cards still have blanks. Fill them in now; if the story has not shown it yet, choose something believable " +
          "for who they are and where they would be (mood as it was before they met the player): " +
          needS.map(n => n + " (" + missingStatus(findCard(n, TRACK.characterType) || { entry: "", title: n }).map(k => lbl[k]).join(", ") + ")").join("; ") + ".\n";
        const asked = (T().statusAsked = T().statusAsked || {});
        needS.forEach(n => { asked[lc(n)] = (asked[lc(n)] || 0) + 1; });
      }
    }
    if (chosen.includes("mastery")) {
      const needM = needsMastery();
      if (needM.length) {
        task += "These characters' mastery is not written down yet (give each what fits who they are; skip what they do not have): " + needM.join(", ") + ".\n";
        const asked = (T().masteryAsked = T().masteryAsked || {});
        needM.forEach(n => { asked[lc(n)] = (asked[lc(n)] || 0) + 1; });
      }
    }
    if (chosen.includes("valor")) {
      T().valorNewNow = 0;
      const needV = movesToDescribe();
      if (needV.length) {
        task += "These moves are not described yet (write a look tag for each, from the story or what fits who uses it): " +
          needV.map(c => c.title + " (" + moveHeader(readMove(c)).replace(/^[^:]*:\s*/, "").replace(/\.$/, "") + ")").join("; ") + ".\n";
        const va = (T().valorAsked = T().valorAsked || {});
        needV.forEach(c => { va[lc(c.title)] = (va[lc(c.title)] || 0) + 1; });
        T().valorLookAsked = true;
        T().valorLookFirst = needV[0].title;
      }
    }
    task += alphaNeeds();
    if (chosen.includes("soul")) task += alphaSoulNeeds();
    // prime the reply so the AI starts writing tags straight away
    // (it always ends inside a tag, so the AI has to start writing)
    let primer = engineOn("character")
      ? (sc.player ? "@@Scene|player|" + sc.player + "@@\n" : "") + "@@Scene|loc|"
      : "@@" + (engineOn("world") && sc.loc ? sc.loc + "|condition|" : "");
    T().valorOnlyUpdate = chosen.length === 1 && chosen[0] === "valor" && !G.scene && !G.status && !T().valorLookAsked;
    T().valorLookAsked = false;
    // with no scene to start from, the reply starts with one finished tag (a move's own look, which
    // changes nothing) so the AI sees the pattern and writes tags, not story; then the next tag
    // is started: the look of a move nobody described yet, if there is one
    if (chosen.includes("valor") && !engineOn("character")) {
      const known = storyCards.find(c => isMoveCard(c) && readMove(c).look);
      primer = (known ? "@@" + known.title + "|look|" + noStop(readMove(known).look) + "@@\n" : "@@You|moves|listed@@\n") +
        "@@" + (T().valorLookFirst ? T().valorLookFirst + "|look|" : "");
    }
    T().valorLookFirst = "";
    T().trackerPrimer = primer;
    text = text.replace(/\s+$/, "") + "\n\n" + task + primer;
    return { text };
  } catch (e) {
    log("Tracker context error: " + e);
    return { text };
  }
}

function TrackerOutput(text) {
  const original = text;
  try {
    ScriptSwitches();
    if (trackerOff()) { T().trackerTurn = false; return { text }; }
    if (engineOn("character")) ensureStatusBlocks(); else noticeDeletedCards();
    const trackerTurn = !!T().trackerTurn;
    if (trackerTurn) text = (T().trackerPrimer || "@@") + text;   // re-attach the primer
    if (trackerTurn) {
      log("Tracker: update reply: " + text.slice(0, 300).replace(/\n/g, " / "));
      text = text.replace(/(^|\n)@@([^|@\n]+)\|([^|@\n]+)\|\s*@{0,2}\s*\2\s*\|\s*\3\s*\|/, "$1@@$2|$3|");     // the AI repeated the primer
      text = text.split("\n").map(l => {
        const opens = (l.match(/@@/g) || []).length;
        if (opens % 2 === 1 && /@@[^@]*\|[^@]*\|[^@]+$/.test(l)) return l.replace(/\s*$/, "@@");                 // "@@Kai|signature|Wrath: ..." left open
        if (!opens && /^\s*[A-Z][^|@\n]{0,60}\|\s*[a-z+-]{2,15}\s*\|[^@\n]+$/.test(l)) return "@@" + l.trim() + "@@";  // "Kai|signature|..." with no @@ at all
        return l;
      }).join("\n");
    }
    T().trackerTurn = false;
    T().trackerPrimer = "";
    if (trackerTurn) { T().forceCheck = false; T().pendingCheck = false; }

    const tags = text.match(TAG_RE) || [];
    let real = 0, storyBack = false;
    if (trackerTurn || tags.length) log("Tracker: " + tags.length + " tag(s) " + tags.join(" "));
    if (trackerTurn) {
      // a tag with a real value counts; an empty update ("Scene|loc|") is tried once more,
      // a couple of story turns later, then waits for the next scheduled update
      real = tags.filter(t => !/\|\s*(?:@@|\]\])$/.test(t) && !/^@@Scene\|player\|/i.test(t)).length;
      // a reply with no tag marks at all that reads as story (a Guide) is never taken as tags,
      // even though the primer in front of it opens one
      storyBack = (!/@@|\[\[|\]\]|\|/.test(original) || !real) && looksLikeStory(storyPart(original));
      if (storyBack) text = storyPart(original);   // shown as story below; the update runs on a later Continue
      else if (real >= 1 || T().valorOnlyUpdate) { T().retryCheck = false; T().retries = 0; T().failStreak = 0; T().lastGoodUpdate = currentTurn(); }
      else if ((T().retries || 0) < 1) {
        T().retryCheck = true; T().retries = 1; T().retryAt = (T().lastCheckTurn || 0) + 1 + TRACK.retryGap;
        log("Tracker: update came back empty, one retry in " + TRACK.retryGap + " turns");
      } else {
        T().retryCheck = false; T().retries = 0; T().failStreak = (T().failStreak || 0) + 1;
        genesisLog("an update came back empty twice; waiting for the next scheduled update");
      }
    }
    T().joinedNow = []; T().lastRef = {};
    text = text.replace(TAG_RE, (_, n, f, v) => { applyUpdate(n, f, v); return ""; });
    T().joinedNow = [];
    if (tags.length || !T().tidied) { tidyCards(); T().tidied = true; }
    if (!trackerTurn) autoManager();          // Genesis core: never on an engine update turn

    // 1.2.4: an update turn that came back as story and no tags (a Guide: AI Dungeon adds the
    // player's guide after the scripts, and the AI follows it) shows that story instead of a blank.
    if (trackerTurn && storyBack) {
      log("Tracker: the update turn came back as story (a Guide?), showing it; the update waits");
      T().pendingCheck = true;
      alphaS().undo = null;                         // Alpha: a Guide turn is not undone by Retry
    } else if (trackerTurn) { alphaS().undo = null; alphaUpkeep(); return { text: "\u200B" }; }   // tracker turn: show nothing in the story
    followMove(text);                              // 1.2.2: the scene follows you between updates
    if (engineOn("valor")) countUses(namedMoves(text));
    alphaCues(text);                               // Alpha: time passing, meals and sleep, money changing hands
    if (alphaS().undo) alphaS().undo.turn = currentTurn();
    alphaUpkeep();

    text = text.replace(/(@@|\[\[)[^@\]\n]*$/, "");        // remove a half-written tag at the end
    text = text.replace(/\[\s*\]/g, "");                    // leftovers of tags AI Dungeon emptied
    if (tags.length) text = text.replace(/^\s*\n/, "");
    text = text.replace(/[ \t]+\n/g, "\n").replace(/[ \t]+$/, "");
    if (!text.trim()) text = "\u200B";
    return { text };
  } catch (e) {
    log("Tracker output error: " + e);
    return { text: original };
  }
}
