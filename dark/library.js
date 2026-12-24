/* =====================================================================
   GENESIS BETA: DARK EDITION 1.2.4  (Genesis Core + Character, World, Mind, Codex, Forge, Mastery and
   Valor Engines, with Carnage 1.0.2 and Nightmare 1.0.1 built in; from Genesis Beta 1.2.4)
   Dark Edition: one script for dark stories. Valor's named moves, Carnage's violence and wounds,
   Nightmare's dread, fear and grief. Every switch is on the "Dark Edition Settings" card and
   every command on the "Dark Edition Commands" card.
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
  ],
};

// the tracker keeps its own data in state.autoTracker (never clashes with other scripts)
const T = () => (state.autoTracker = state.autoTracker || {});

const ALIASES = { location: "loc", equipment: "gear", injuries: "injury", relationship: "rel",
  events: "event", rumors: "rumor", abilities: "ability", effect: "ability", effects: "ability", owners: "owner", rumour: "rumor", rumours: "rumor", thoughts: "thought",
  memories: "memory", facts: "fact", goals: "goal",
  skills: "skill", spell: "magic", spells: "magic", powers: "power", talent: "ability", talents: "ability",
  "tag-team": "tag", tagteam: "tag", sig: "signature", looks: "look" };
// which engine each tag field belongs to (anything else is the Character Engine)
const FIELD_ENGINE = { condition: "world", control: "world", event: "world", rumor: "world", confirm: "world",
  goal: "mind", thought: "mind", memory: "mind",
  faction: "codex", creature: "codex", lore: "codex", fact: "codex",
  item: "forge", equipment: "forge", owner: "forge", type: "forge", where: "forge", ability: "forge", history: "forge",
  skill: "mastery", magic: "mastery", power: "mastery",
  signature: "valor", combo: "valor", tag: "valor", look: "valor" };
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
const SECTIONS = ["[Status]", "[Mind]", "[Mastery]", "[World]", "[Codex]", "[Forge]", "[Valor]"];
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
const TRAIT_LINE = /^[ \t]*(Personality|Shaped by)[ \t]*:[ \t]*(.*)$/gmi;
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
  return TRACK.fields.map(f => f.label + ": " + (s[f.key] ||
    (f.key === "injury" || keep.includes(f.key) || tried ? "none" : TRACK.pending))).join("\n");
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
  if (/\b(NAME|PLACE|ITEM|CLOTHES|INJURY|MOOD|FEELING|TRAITS|NEW PERSONALITY|EVENT|STATE|KIND|WHAT IT CAN DO|WHO|WHAT HAPPENED|CLAIM|RUMOR|GOAL|THOUGHT|MEMORY|FACT|SHORT DESCRIPTION|DESCRIPTION|MOVE|STEP|PARTNER|WHAT IT LOOKS LIKE)\b/.test(rawName + " " + value)) return;
  const { key, op } = parseField(field);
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

/* ======================= GENESIS ENGINE SWITCHES ======================= */
// One "Genesis Engine" story card turns each engine on or off:
//   Character Engine: on / World Engine: on / Mind Engine: on / Codex Engine: on
// Each new engine adds its own line to ENGINES below.
const SWITCH = { title: "Dark Edition Settings", type: "settings", keys: "\u2699script-switches\u2699" };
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
  { key: "mastery",   label: "Mastery Engine",   on: false, parts: true,
    about: "Tracks the Skills, Magic, Powers and Abilities of the player and every character: learned, improved or lost as the story goes. Each part has its own switch below." },
  { key: "valor",     label: "Valor Engine",     on: true,
    about: "Named signature moves, combos and tag-team moves for you and every character, each with its own card, so the AI writes them the same way every time. The AI suggests moves it sees on the \"Valor Suggestions\" card; you confirm them. Move suggestions: the AI suggests moves. NPC moves: moves for other characters too, not only yours." },
];

function readOnOff(entry, label, fallback) {
  const m = (entry || "").match(new RegExp("^\\s*>?\\s*" + label + "\\s*:\\s*(\\w+)", "mi"));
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
// Dark Edition: one card for every switch. Genesis writes it each turn and keeps whatever values the
// player (or Carnage and Nightmare, for their own lines) put on it.
function darkLine(entry, label, fallback) {
  const m = new RegExp("^\\s*" + label + "\\s*:\\s*([^\\n]*)$", "mi").exec(entry || "");
  return m && m[1].trim() ? m[1].trim() : fallback;
}
function writeSwitchCard(card, S) {
  const old = card.entry || "";
  const v = (label, fallback) => label + ": " + darkLine(old, label, fallback);
  let e = "Dark Edition Settings\nEvery switch for Genesis Beta: Dark Edition. Change a value after its colon, then keep playing. Every command is on the \"Dark Edition Commands\" card.";
  e += "\n\nGENESIS (tracks your world)";
  for (const g of ENGINES) {
    e += "\n" + g.label + ": " + (S[g.key] ? "on" : "off");
    if (g.parts) for (const p of MASTERY) e += "\n" + p.label + ": " + ((T().masteryParts || {})[p.key] === false ? "off" : "on");
    if (g.key === "valor") for (const p of VALOR.parts) e += "\n" + p.label + ": " + ((T().valorParts || {})[p.key] === false ? "off" : "on");
  }
  e += "\n(Mastery: skills, magic, powers and abilities. Valor: named signature, combo and tag-team moves, each with its own card.)";
  e += "\n\nMATURE CONTENT\n" + v("Mature rating confirmed", "no") +
    "\n(yes only if this scenario is rated Mature or Unrated and every player is 18 or older; Carnage and Nightmare stay asleep until then)";
  e += "\n\nCARNAGE (violence and wounds)\n" + v("Carnage Engine", "on") + "\n" + v("Carnage intensity", "brutal") + "\n(gritty, brutal or graphic; graphic is for Unrated scenarios only)\n" +
    v("Carnage style", "cinematic") + "\n(cinematic or realistic)\n" + v("Lasting wounds", "on") + "\n" + v("Aftermath", "on") + "\n" +
    v("Named deaths", "story decides") + "\n(story decides or protected)\n" + v("Carnage status", "starting");
  e += "\n\nNIGHTMARE (dread, fear and grief)\n" + v("Nightmare Engine", "on") + "\n" + v("Nightmare intensity", "disturbing") + "\n(unsettling, disturbing or extreme; extreme is for Unrated scenarios only)\n" +
    v("Nightmare focus", "both") + "\n(psychological, supernatural or both)\n" + v("Dread meter", "on") + "\n" + v("Dreams", "on") + "\n" + v("Nightmare status", "starting");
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
    T().engines = S;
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
const CMDS = { title: "Dark Edition Commands", type: "settings", keys: "\u2699genesis-commands\u2699" };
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
];
function writeCommandsCard() {
  if (typeof addStoryCard !== "function") return;
  let card = storyCards.find(c => c.keys === CMDS.keys || (lc(c.title) === lc(CMDS.title) && lc(c.type) === CMDS.type));
  if (!card) {
    addStoryCard(CMDS.keys, "", CMDS.type);
    card = storyCards.find(c => c.keys === CMDS.keys);
    if (!card) return;
  }
  let e = "Dark Edition Commands - for reference only, this card never affects your story.\nType a command in Story, Do or Say mode. Every switch is on the \"Dark Edition Settings\" card.";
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
    // /check : Genesis Engine checks every active engine right now (no AI turn needed)
    if (/\/check\b/i.test(text)) {
      T().fullCheckNow = true; found = true;
      text = text.replace(/\/check\b/gi, "");
      autoManager();
    }
    // each command ends at the next command or the end of the line, so several fit on one line
    const END = "(?=\\s*\\/(?:track|untrack|retrack|update|check|move|unmove|valor)\\b|\\n|$)";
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
    for (const t of cardsOf(k)) if (low.includes(t)) sc += 2;
    // a new name (no card yet) with this engine's hint words around it: likely something to record
    for (const w of newNames) {
      const near = low.slice(Math.max(0, w.i - 80), w.i + w.n.length + 80);
      if ((near.match(ENGINE_HINTS[k]) || []).length) sc += 3;
    }
    sc += Math.min(4, now - (last[k] || 0));                   // waited longer -> more likely
    score[k] = sc;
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
      return { text };
    }

    T().trackerTurn = true;
    T().lastCheckTurn = currentTurn();
    T().valorNamed = [];
    T().codexNew = 0;
    T().forgeNew = 0;
    const sc = readScene(findCard(TRACK.sceneTitle));
    const G = {};
    if (engineOn("character")) G.scene =
      "the scene: Scene|player|NAME (the player character's name; leave it out if the story never names them), Scene|loc|PLACE (where the player is), " +
      "Scene|join|NAME (only for someone who has just joined the player), Scene|leave|NAME (only for someone who has just left), " +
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
    // The AI can only write about a dozen tags per update and follows a short task
    // best, so each update asks for the scene, the two side engines that matter most
    // for the recent story (or have waited longest), then the status.
    // characters with blank fields: one side engine instead of two, so the AI has room for the status
    const blanks = engineOn("character") && needsStartingStatus().length > 0;
    const chosen = pickEngines(text, ["world", "codex", "forge", "mind", "mastery", "valor"].filter(k => G[k]), blanks ? 1 : 2);
    log("Tracker: this update covers " + ["scene", ...chosen, "status"].filter(k => G[k]).join(", "));
    const parts = [G.scene, ...chosen.map(k => G[k]), G.status].filter(Boolean)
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
    } else if (trackerTurn) return { text: "\u200B" };   // tracker turn: show nothing in the story
    followMove(text);                              // 1.2.2: the scene follows you between updates
    if (engineOn("valor")) countUses(namedMoves(text));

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

/* ==================================================================
   CARNAGE ENGINE 1.0.2  -  a Genesis support script (add-on)
   Graphic violence and destruction, for scenarios rated Mature or
   Unrated only. Not just fights: battles, brawls, monster attacks,
   magic gone wrong, explosions, collapses and disasters, from a single
   wound to a city levelled.

   Carnage needs a Genesis script (Genesis Beta, or any Genesis
   standalone such as Character Engine : Genesis). On its own it
   does nothing.

   How to install (scenario owner):
   1. Add your Genesis script to the scenario
      (Scripts tab -> + Add Script).
   2. Add Carnage Engine the same way, so it sits BELOW Genesis (and
      below Ember Engine, if you use it) in the run order.
   3. In the story, open the "Carnage Engine" card and set:
        Carnage Engine: on
        Mature rating confirmed: yes   (only if the scenario is rated
                                        Mature or Unrated and every
                                        player is 18 or older)

   What it does:
   - Intensity: how much. gritty (serious blood and death, written with
     weight), brutal (heavy, bone-breaking, described plainly; the
     default) or graphic (full, vivid gore, nothing held back; for
     Unrated scenarios only).
   - Style: how it feels. cinematic (over-the-top spectacle, the
     default) or realistic (cold, grounded and clinical).
   - Scale: harm is written at the size it happens, from one cut to a
     catastrophe (the blast itself, the people caught in it, the land
     and buildings around it, and the survivors).
   - Keeps a "Carnage Wounds" card: each wounded character's wounds
     (minor, serious, critical or maimed), condition (bleeding,
     limping...) and scars. Wounds heal over time and leave scars.
     You can edit it; Carnage keeps your changes.
   - About every 8 turns while violence is in the story, on a Continue,
     Carnage spends one hidden turn updating the wounds (shows nothing).
   - Aftermath: when the violence ends, the AI shows what it left behind.
   - Named deaths: "story decides" (named characters can die when the
     story makes it so) or "protected" (badly hurt at worst, unless the
     player clearly chooses otherwise). Carnage never kills anyone itself.
   - Torture and interrogation: the player sets the pace; the AI never
     starts or escalates such a scene by itself.
   - Named moves from Valor Engine land at the chosen intensity and style.
   - Commands:
       /carnage                              update the wounds now
       /carnage intensity | graphic          gritty, brutal or graphic
       /carnage style | realistic            cinematic or realistic
       /carnage Mara | wound+ | broken left arm, serious
       /carnage Mara | heal | broken left arm
       /carnage Mara | condition | limping   (condition- removes one)
       /carnage Mara | scar+ | burn across the cheek
       /fade                                 tone the next few turns down

   Safeguards (always on, cannot be switched off):
   - Never sexual violence.
   - Characters who are, or seem, under 18 never get graphic injury
     detail; harm to them stays brief and off-page, and they are never
     on the Wounds card. If the player character seems under 18,
     Carnage switches itself off.
   - No real people, and nothing that glorifies real-world violence,
     tragedies or self-harm.
   - A script cannot read the scenario's rating, so Carnage waits until
     "Mature rating confirmed" is set to yes.
   ================================================================== */

const Carnage = (() => {

  const CFG = {
    every: 8,            // turns between wound updates while violence is in the story
    firstAfter: 3,       // first update this soon after violence appears
    recent: 2500,        // characters of recent story Carnage looks at
    now: 900,            // the latest part of the story: is violence happening right now?
    noteWindow: 1500,    // Carnage's note stays within this distance of the end of the context
    heal: 15,            // turns for a wound to heal one step
    fade: 4,             // turns /fade lasts
    maxNoteWounded: 4,
    intensity: "brutal", // gritty, brutal or graphic
    style: "cinematic"   // cinematic or realistic
  };

  const GEAR = "\u2699";
  const SWITCH = { title: "Dark Edition Settings", type: "settings", keys: GEAR + "script-switches" + GEAR };   // Dark Edition: the shared card
  const WOUNDS = { title: "Carnage Wounds", type: "settings", keys: GEAR + "carnage-wounds" + GEAR };
  const GENESIS_KEYS = [GEAR + "script-switches" + GEAR, GEAR + "genesis-log" + GEAR];
  const CHAR_TYPES = ["character", "npc", "companion"];
  const ZW = "\u200B";

  const E = () => (state.carnage = state.carnage || {});
  const lc = s => (s || "").toString().trim().toLowerCase();
  const turn = () => (info && typeof info.actionCount === "number") ? info.actionCount : 0;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const firstName = t => String(t || "").replace(/^(?:the|a|an)\s+/i, "").split(/\s+/)[0];   // "The Ember Twins" -> "Ember", never "The"
  const hasName = (text, name) => !!name && new RegExp("(^|[^\\w])" + esc(name) + "($|[^\\w])", "i").test(text);
  const isYou = s => ["you", "your", "yourself", "me", "i", "player", "the player"].includes(lc(s)) || (!!lc(s) && playerAliases().includes(lc(s)));
  const listOf = s => (s || "").split(/\s*[;,]\s*/).map(x => x.trim()).filter(x => x && !/^(none|nothing|unknown|not yet known|n\/a|fine|unhurt|healthy|\?+|-+)$/i.test(x));
  const cap = s => s.replace(/\b\w/g, m => m.toUpperCase());

  /* ---------------- safeguards: who counts as under 18 ---------------- */
  const MINOR_WORDS = new RegExp("\\b(child|children|kid|kids|kiddo|toddler|infant|baby girl|baby boy|underage|under-age|" +
    "preteen|pre-teen|tween|teen|teenager|teenaged|teenage|adolescent|juvenile|schoolgirl|schoolboy|" +
    "middle[- ]schooler|middle school student|high[- ]schooler|high school student|in high school|in middle school|" +
    "grade[- ]schooler|elementary school|junior high|young girl|young boy|little girl|little boy|" +
    "loli|lolita|shota|jailbait|not yet (an )?adult|not of age|under (the age of )?(18|eighteen))\\b", "i");
  // "minor" as a person ("she is a minor", "a minor."), never "a minor noble" or "minor injuries"
  const MINOR_PERSON = /\bminor\b(?=\s*(?:[.,;:!?)\]]|$|(?:and|but|or|who|so|in|under|herself|himself|themselves)\b))/im;
  // number words to digits, so "twenty-five years old" reads as 25
  const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  const TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  function numWords(text) {
    return (text || "").replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](one|two|three|four|five|six|seven|eight|nine))?\b/gi,
      (m, t, o) => String(TENS.indexOf(t.toLowerCase()) * 10 + (o ? ONES.indexOf(o.toLowerCase()) : 0)))
      .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)(?=[- ]?(?:years?|yrs?)\b)/gi,
      m => String(ONES.indexOf(m.toLowerCase())));
  }
  const AGE_PATTERNS = [
    /\b(\d{1,2})\s*(?:-|\s)?\s*(?:years?|yrs?)(?:[- ]?old|\s+of\s+age)\b/gi,
    /\bage[ds]?\s*[:=]?\s*(\d{1,2})\b/gi,
    /\b(\d{1,2})\s*(?:yo|y\/o)\b/gi
  ];
  function youngestAge(text) {
    text = numWords(text);
    let min = null;
    for (const re of AGE_PATTERNS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text || ""))) {
        const n = parseInt(m[1], 10);
        if (!isNaN(n) && (min === null || n < min)) min = n;
      }
    }
    return min;
  }
  function looksMinor(text) {
    if (!text) return false;
    if (MINOR_WORDS.test(text) || MINOR_PERSON.test(text)) return true;
    const a = youngestAge(text);
    return a !== null && a < 18;
  }
  // A character's card: only THEIR OWN age counts. Engine sections ([Status], [Mind]...)
  // and lines about the past or other people (Memories, Thoughts, Shaped by...) are
  // ignored, so "lost her mother when she was 9 years old" never marks an adult as a minor.
  const STRONG_MINOR = /\b(underage|under-age|loli|lolita|shota|jailbait|not yet (an )?adult|not of age|under (the age of )?(18|eighteen))\b/i;
  function cardSelf(entry) {
    const body = (entry || "").split(/\n\s*\[[A-Za-z ]+\]/)[0];          // the description, before any [Section]
    return body.split("\n").filter(l => !/^\s*(memories|memory|thoughts|goal|goals|shaped by|secrets?|history|relationships)\s*:/i.test(l)).join("\n");
  }
  function ownAge(entry) {
    const line = /^\s*age\s*[:=]\s*(\d{1,3})\b/mi.exec(entry || "");   // an explicit "Age: 24" line wins
    if (line) return parseInt(line[1], 10);
    const self = numWords(cardSelf(entry));
    // "Mara, 30, an innkeeper" / "Nico, 26." / "Aria (25)" : the age right after the name
    const lead = /^\s*[^,(\n]{1,60},\s*(?:aged?\s+)?(\d{1,2})\s*[,.;)]/.exec(self) ||
                 /^\s*[^,(\n]{1,60}\(\s*(?:aged?\s+)?(\d{1,2})\s*\)/.exec(self);
    let first = lead ? parseInt(lead[1], 10) : null, at = lead ? lead.index : Infinity;
    for (const re of AGE_PATTERNS) {
      re.lastIndex = 0;
      const m = re.exec(self);
      if (m && m.index < at) { at = m.index; first = parseInt(m[1], 10); }
    }
    return first;                                                          // the first age in their description
  }
  function cardLooksMinor(entry) {
    const self = cardSelf(entry);
    const age = ownAge(entry);
    if (age !== null && !isNaN(age)) return age < 18 || STRONG_MINOR.test(self) || MINOR_PERSON.test(self);
    return looksMinor(self);                                               // no age given: any minor wording blocks
  }

  // age written by the AI in a tag: true = adult, false = minor, null = unclear
  function ageVerdict(v) {
    const s = numWords(lc(v)).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/g, m => String(ONES.indexOf(m)));
    // a stated number is the age: "25, looks young" is an adult, any number under 18 is not
    const nums = (s.match(/\b\d{1,3}\b/g) || []).map(Number);
    if (nums.length) return Math.min.apply(null, nums) >= 18 && !STRONG_MINOR.test(s) && !MINOR_PERSON.test(s);
    if (looksMinor(s)) return false;
    if (/\b(adult|grown|grown-up|elderly|old|middle-aged|mature|ancient|ageless|immortal)\b/.test(s)) return true;
    return null;
  }

  /* ---------------- cards ---------------- */
  function findCardBy(def) {
    return storyCards.find(c => c && c.keys === def.keys) || storyCards.find(c => c && c.title === def.title && c.type === def.type);
  }
  function makeCard(def, entry) {
    let card = findCardBy(def);
    if (!card) {
      addStoryCard(def.keys, entry, def.type);
      card = storyCards.find(c => c && c.keys === def.keys && c.entry === entry);
    }
    if (card) {
      if (card.title !== def.title) card.title = def.title;
      if (card.type !== def.type) card.type = def.type;
      if (card.keys !== def.keys) card.keys = def.keys;   // never triggers in the story
    }
    return card;
  }
  const genesisPresent = () => storyCards.some(c => c && GENESIS_KEYS.some(k => (c.keys || "").includes(k)));
  function charCard(name) {
    const n = lc(name);
    if (!n) return null;
    return storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && lc(c.title) === n) ||
           storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && (c.keys || "").split(",").map(lc).includes(n)) ||
           storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && lc(c.title).split(/\s+/)[0] === n && n.length > 2);
  }
  // the player's own card plainly gives an adult age (and no minor wording)
  function playerCardAdult() {
    const p = playerName(), pc = p ? charCard(p) : null;
    if (!pc) return false;
    const a = ownAge(pc.entry);
    return a !== null && a >= 18 && !cardLooksMinor(pc.entry);
  }
  function playerName() {
    const sc = storyCards.find(c => c && lc(c.title) === "current scene");
    const m = sc && /^\s*Player\s*:\s*(.+)$/mi.exec(sc.entry || "");
    const p = m ? m[1].trim() : "";
    return p && !/^(none|you|unknown)$/i.test(p) ? p : "";
  }

  // the player's full name, first name and card keys all mean "You"
  function playerAliases() {
    const p = playerName();
    if (!p) return [];
    const out = [lc(p), lc(p.split(/\s+/)[0])];
    const c = charCard(p);
    if (c && c.keys) for (const k of c.keys.split(",")) if (lc(k)) out.push(lc(k));
    return out;
  }

  /* ---------------- the switch card ---------------- */
  const readOnOff = (entry, label, def) => {
    const m = new RegExp("^\\s*" + esc(label) + "\\s*:\\s*(on|off|yes|no|true|false)\\b", "mi").exec(entry || "");
    return m ? /^(on|yes|true)$/i.test(m[1]) : def;
  };

  /* ---------------- settings ---------------- */
  const LEVELS = ["gritty", "brutal", "graphic"];
  const normIntensity = v => { const s = lc(v); return /grit|mild|low|soft/.test(s) ? "gritty" : /graph|gore|full|max|extreme|unrated/.test(s) ? "graphic" : /brut|heavy|medium|hard/.test(s) ? "brutal" : ""; };
  const normStyle = v => { const s = lc(v); return /cine|mk|mortal|spect|over|epic|fantas/.test(s) ? "cinematic" : /real|clinic|ground|gritty/.test(s) ? "realistic" : ""; };
  const normDeaths = v => { const s = lc(v); return /protect|never|safe|off/.test(s) ? "protected" : /story|decide|on|allow|yes/.test(s) ? "story decides" : ""; };

  // Dark Edition: only Carnage's own lines on the shared card change
  function setLine(entry, label, value) {
    const re = new RegExp("^(\\s*" + esc(label) + "\\s*:)[^\\n]*$", "mi");
    return re.test(entry) ? entry.replace(re, "$1 " + value) : entry;
  }
  function writeSwitch(card, S, status) {
    let d = card.entry || "";
    d = setLine(d, "Carnage intensity", S.intensity);
    d = setLine(d, "Carnage style", S.style);
    d = setLine(d, "Carnage status", status);
    if (card.entry !== d) card.entry = d;
    return;
    const e =
      "Carnage Engine\nA Genesis add-on for graphic violence and destruction: fights, monsters, magic gone wrong, explosions and disasters. Needs a Genesis script. For Mature or Unrated scenarios only.\n\n" +
      "Carnage Engine: " + (S.on ? "on" : "off") + "\nWrites violence and destruction with weight, keeps track of wounds and scars, and shows the aftermath.\n\n" +
      "Mature rating confirmed: " + (S.mature ? "yes" : "no") + "\nChange to yes only if this scenario is rated Mature or Unrated and every player is 18 or older. Carnage stays asleep until this says yes.\n\n" +
      "Intensity: " + S.intensity + "\nHow much: gritty (serious blood and death, written with weight, no lingering on gore), brutal (heavy, bone-breaking harm described plainly) or graphic (full, vivid gore, nothing held back; Unrated scenarios only).\n\n" +
      "Style: " + S.style + "\nHow it feels: cinematic (over-the-top spectacle, bigger-than-life physics) or realistic (cold, grounded and clinical, focused on real consequences).\n\n" +
      "Lasting wounds: " + (S.lasting ? "on" : "off") + "\nWounds take time to heal and serious ones leave scars. Off: wounds heal fully and quickly.\n\n" +
      "Aftermath: " + (S.aftermath ? "on" : "off") + "\nWhen the violence ends, the story shows what it left behind.\n\n" +
      "Named deaths: " + S.deaths + "\nstory decides (named characters can die when the story makes it so) or protected (the party and named characters are badly hurt at worst, unless the player clearly chooses otherwise). Carnage never kills anyone by itself.\n\n" +
      "Status: " + status;
    if (card.entry !== e) card.entry = e;
  }

  /* ---------------- wounds ---------------- */
  const SEV = ["minor", "serious", "critical", "maimed"];
  const normSev = v => {
    const s = lc(v);
    if (/maim|lost|severed|amputat|missing|permanent|crippl/.test(s)) return "maimed";
    if (/crit|grave|mortal|dying|life-threat|deadly|fatal/.test(s)) return "critical";
    if (/heal/.test(s)) return "healing";
    if (/serious|severe|bad|deep|major|broken|heavy/.test(s)) return "serious";
    if (/minor|light|small|shallow|scratch|graze|bruise|slight/.test(s)) return "minor";
    return "";
  };
  const W = () => (E().wounded = E().wounded || {});
  const blocked = () => (E().blocked = E().blocked || []);
  const isBlocked = n => blocked().includes(lc(n));
  const keyOf = name => isYou(name) ? "you" : lc(name);
  function block(name) {
    if (!name || isYou(name)) return;
    if (!isBlocked(name)) blocked().push(lc(name));
    delete W()[lc(name)];
  }
  function person(name) {
    const k = keyOf(name);
    if (!W()[k]) W()[k] = { name: isYou(name) ? "You" : name, wounds: [], condition: [], scars: [] };
    return W()[k];
  }
  // "broken left arm, serious" / "broken left arm (serious)" / "serious: broken left arm"
  function parseWound(v) {
    let what = (v || "").trim(), sev = "";
    let m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(what);
    if (m && normSev(m[2])) { what = m[1]; sev = normSev(m[2]); }
    if (!sev) { m = /^(.*?)\s*[,;\-\u2013]\s*([A-Za-z -]{3,20})$/.exec(what); if (m && normSev(m[2])) { what = m[1]; sev = normSev(m[2]); } }
    if (!sev) { m = /^([A-Za-z -]{3,20})\s*:\s*(.+)$/.exec(what); if (m && normSev(m[1])) { what = m[2]; sev = normSev(m[1]); } }
    if (!sev) sev = normSev(what) === "maimed" ? "maimed" : normSev(what) === "critical" ? "critical" : /\b(cut|graze|scratch|bruise|nick|scrape)\b/i.test(what) ? "minor" : "serious";
    return { what: what.replace(/[()]/g, "").replace(/\s+/g, " ").replace(/^[\s,.;]+|[\s,.;]+$/g, ""), sev: sev };
  }
  const sameWound = (a, b) => {
    const A = lc(a).replace(/\b(a|an|the|his|her|their|left|right|deep|nasty|bad)\b/g, " ").replace(/[^a-z ]/g, " ").split(/\s+/).filter(w => w.length > 2);
    const B = lc(b).replace(/\b(a|an|the|his|her|their|left|right|deep|nasty|bad)\b/g, " ").replace(/[^a-z ]/g, " ").split(/\s+/).filter(w => w.length > 2);
    if (lc(a) === lc(b)) return true;
    if (!A.length || !B.length) return false;
    const both = A.filter(w => B.includes(w)).length;
    return both / Math.min(A.length, B.length) >= 0.99;
  };
  function addWound(p, v) {
    const w = parseWound(v);
    if (!w.what) return;
    const old = p.wounds.find(x => sameWound(x.what, w.what));
    if (old) { if (SEV.indexOf(w.sev) > SEV.indexOf(old.sev)) { old.sev = w.sev; old.since = turn(); } return; }
    p.wounds.push({ what: w.what, sev: w.sev, since: turn() });
  }
  function healWound(p, v, S) {
    const w = parseWound(v);
    const i = p.wounds.findIndex(x => sameWound(x.what, w.what));
    if (i < 0) return;
    const old = p.wounds[i];
    p.wounds.splice(i, 1);
    if (S && S.lasting && (old.sev === "serious" || old.sev === "critical")) addScar(p, "scar from " + old.what);
  }
  const addScar = (p, v) => { for (const x of listOf(v)) if (!p.scars.some(y => sameWound(y, x))) p.scars.push(x); };
  const addCond = (p, v) => { for (const x of listOf(v)) if (!p.condition.some(y => lc(y) === lc(x))) p.condition.push(x); };
  const dropCond = (p, v) => { const d = listOf(v).map(lc); p.condition = p.condition.filter(x => !d.includes(lc(x))); };

  // wounds heal one step at a time: critical -> serious -> healing -> gone (serious ones leave a scar)
  function healOverTime(S) {
    const t = turn();
    const step = S.lasting ? CFG.heal : Math.ceil(CFG.heal / 3);
    for (const p of Object.values(W())) {
      for (const w of p.wounds.slice()) {
        if (w.sev === "maimed") continue;                        // permanent
        if (t - (w.since || 0) < (w.sev === "minor" ? Math.ceil(step * 2 / 3) : step)) continue;
        w.since = t;
        if (w.sev === "critical") w.sev = "serious";
        else if (w.sev === "serious") { w.sev = "healing"; w.wasSerious = true; }
        else {
          p.wounds.splice(p.wounds.indexOf(w), 1);
          if (S.lasting && (w.wasSerious || w.sev === "healing")) addScar(p, "scar from " + w.what);
        }
      }
      if (!p.wounds.length && p.condition.length && t - (p.condSince || 0) >= step) p.condition = [];
    }
  }

  const woundText = p => p.wounds.map(w => w.what + " (" + w.sev + ")").join("; ");
  function woundsEntry() {
    let e = "Carnage Wounds\nWho is hurt, how badly, and the scars they carry. Edit freely; Carnage keeps your changes. Severity: minor, serious, critical, healing or maimed (permanent).";
    const list = Object.values(W()).filter(p => p.wounds.length || p.condition.length || p.scars.length);
    if (!list.length) e += "\n\n(No one is hurt yet.)";
    for (const p of list) {
      e += "\n\n" + p.name +
        "\nWounds: " + (woundText(p) || "none") +
        "\nCondition: " + (p.condition.join(", ") || "none") +
        "\nScars: " + (p.scars.join(", ") || "none");
    }
    return e;
  }
  function readWoundsCard(entry) {
    const out = {};
    for (const b of (entry || "").split(/\n\s*\n/).slice(1)) {
      const lines = b.split("\n").map(x => x.trim()).filter(Boolean);
      if (!lines.length || /^\(/.test(lines[0])) continue;
      const name = lines[0].replace(/:$/, "");
      if (/:/.test(name) || isBlocked(name)) continue;
      const f = {};
      for (const l of lines.slice(1)) { const m = /^([^:]+):\s*(.*)$/.exec(l); if (m) f[lc(m[1])] = m[2].trim(); }
      const k = keyOf(name), old = W()[k];
      const p = { name: isYou(name) ? "You" : name, wounds: [], condition: listOf(f.condition), scars: listOf(f.scars), condSince: old ? old.condSince : turn() };
      for (const part of (f.wounds || "").split(/\s*;\s*/)) {
        if (!listOf(part).length) continue;
        const w = parseWound(part);
        if (!w.what) continue;
        const was = old && old.wounds.find(x => sameWound(x.what, w.what));
        p.wounds.push({ what: w.what, sev: w.sev, since: was && was.sev === w.sev ? was.since : turn(), wasSerious: was ? was.wasSerious : false });
      }
      out[k] = p;
    }
    return out;
  }
  function syncWoundsCard() {
    const card = makeCard(WOUNDS, woundsEntry());
    if (!card) return;
    if (E().woundsText && card.entry !== E().woundsText) E().wounded = readWoundsCard(card.entry);   // the player edited it
    else if (!E().woundsText && !Object.keys(W()).length && /\nWounds:/i.test(card.entry || "")) E().wounded = readWoundsCard(card.entry);
    const e = woundsEntry();
    if (card.entry !== e) card.entry = e;
    E().woundsText = e;
  }

  /* ---------------- reading the AI's tags ---------------- */
  // ##Name|field|value## (Ember uses %% and Genesis @@, so the three never take each other's tags)
  const TAG = /##\s*([^|#\n]+?)\s*\|\s*([^|#\n]+?)\s*\|\s*([^#\n]+?)\s*##/g;
  const FIELD = {
    age: "age",
    "wound+": "wound+", wound: "wound+", wounds: "wound+", injury: "wound+", "injury+": "wound+", injured: "wound+", hurt: "wound+",
    heal: "heal", healed: "heal", "wound-": "heal", "injury-": "heal",
    condition: "condition", "condition+": "condition", state: "condition", status: "condition", "condition-": "condition-",
    "scar+": "scar+", scar: "scar+", scars: "scar+"
  };
  function applyTags(text, typed) {
    const S = E().S || { lasting: true };
    const tags = [];
    text.replace(TAG, (_, n, f, v) => { tags.push({ n: n.trim(), f: FIELD[lc(f)] || "", v: v.trim() }); return ""; });
    for (const l of text.split("\n")) {   // lines the AI wrote without (all of) the ## marks
      if (/##\s*[^|#\n]+\|[^|#\n]+\|[^#\n]+##/.test(l)) continue;      // already read above
      const m = /^\s*(?:##)?\s*([^|#\n]{1,40}?)\s*\|\s*([^|#\n]{1,20}?)\s*\|\s*([^#\n]+?)\s*(?:##)?\s*$/.exec(l);
      if (m && FIELD[lc(m[2])]) tags.push({ n: m[1].trim(), f: FIELD[lc(m[2])], v: m[3].trim() });
    }
    for (const t of tags) { if (isYou(t.n)) continue; const c = charCard(t.n); if (c) t.n = c.title; }
    for (const t of tags.filter(t => t.f === "age")) {
      if (isYou(t.n)) { if (!playerCardAdult() && ageVerdict(t.v) === false) E().playerMinor = true; continue; }
      if (ageVerdict(t.v) === false) block(t.n);
    }
    let n = 0;
    for (const t of tags) {
      if (!t.f || t.f === "age" || isBlocked(t.n)) continue;
      if (/^(none|nobody|no one|everyone|the enemies|enemies|soldiers|bandits)$/i.test(t.n)) continue;
      const card = !isYou(t.n) && charCard(t.n);
      if (card && cardLooksMinor(card.entry)) { block(t.n); continue; }
      // live playtest 19 Dec: the AI copied the example's name ("Kai") onto the card. A name with no story card
      // must at least appear in the recent story (typed commands are trusted)
      if (!typed && !isYou(t.n) && !card && !hasName(E().recentText || "", t.n)) { log("Carnage: ignored " + t.n + " (not in the story)"); continue; }
      const none = /^(none|fine|unhurt|healthy|ok|okay|uninjured)$/i.test(t.v);
      if ((t.f === "condition" || t.f === "heal" || t.f === "condition-") && none && !W()[keyOf(card ? card.title : t.n)]) { n++; continue; }   // nothing to clear
      const p = person(card ? card.title : t.n);
      n++;
      if (t.f === "wound+") { for (const part of t.v.split(/\s*;\s*/)) if (listOf(part).length) addWound(p, part); }
      else if (t.f === "heal") healWound(p, t.v, S);
      else if (t.f === "condition") {
        if (/^(none|fine|unhurt|healthy|ok|okay|uninjured)$/i.test(t.v)) p.condition = [];
        else { addCond(p, t.v); p.condSince = turn(); }
      }
      else if (t.f === "condition-") dropCond(p, t.v);
      else if (t.f === "scar+") addScar(p, t.v);
    }
    log("Carnage: " + tags.length + " tag(s), " + n + " applied" + (tags.length ? "" : ". The AI wrote: " + text.slice(0, 300)));
    return tags.length;
  }

  /* ---------------- reading the story ---------------- */
  const VIOLENCE = /\b(attack\w*|fight\w*|fought|battle\w*|brawl\w*|punch\w*|kick(s|ed|ing)?|slash\w*|stab\w*|slice[sd]?|cleave[sd]?|hack(s|ed|ing)?|gut(s|ted)?|impale\w*|behead\w*|decapitat\w*|strangl\w*|choke[sd]?|bleed\w*|blood\w*|wound\w*|injur\w*|gash\w*|bone[s]?|skull|shatter\w*|crush\w*|maul\w*|claw(s|ed)?|bite[s]?|bitten|fang[s]?|sword[s]?|blade[s]?|dagger[s]?|axe[s]?|arrow[s]?|bolt[s]?|spear[s]?|gun\w*|shot|shoot\w*|bullet[s]?|kill\w*|slay\w*|slain|murder\w*|corpse[s]?|dead|dying|explod\w*|explosion[s]?|blast\w*|detonat\w*|inferno|engulf\w*|burn(s|ed|ing|t)?|scorch\w*|incinerat\w*|collaps\w*|torn|tear(s|ing)? (apart|open|through)|ripp\w*|massacre\w*|slaughter\w*|carnage|backlash|rampag\w*)\b/i;
  const CATASTROPHE = /\b(explosion|explod\w*|detonat\w*|blast wave|shockwave|mushroom cloud|crater|inferno|firestorm|cataclysm\w*|apocalyp\w*|devastat\w*|obliterat\w*|annihilat\w*|vapori[sz]\w*|levell?ed|razed|wiped out|wipes out|city burn\w*|collapse[sd]? (on|onto|into)|cave-in|avalanche|earthquake|tsunami|meteor|backlash|nuke|nuclear|eruption|erupt\w*|dragon'?s? fire|hundreds (dead|die|killed)|thousands (dead|die|killed))\b/i;
  const TORTURE = /\b(tortur\w*|interrogat\w*|thumbscrew\w*|the rack|branding iron|pliers|pull(s|ed|ing)? (out )?(his|her|their) (nails|teeth)|make (him|her|them) talk|bound (to|and) (a|the) (chair|post|table))\b/i;

  function present(recent) {
    const names = p => { if (p.name === "You") return []; const c = charCard(p.name); return [p.name, firstName(p.name)].concat(c && c.keys ? c.keys.split(",").map(k => k.trim()) : []).filter(x => x && x.length > 2); };
    return Object.values(W()).filter(p => (p.wounds.length || p.condition.length) && (p.name === "You" || names(p).some(n => hasName(recent, n)))).slice(0, CFG.maxNoteWounded);
  }
  function valorMoveNamed(text) {
    return storyCards.some(c => c && lc(c.type) === "move" && c.title && c.title.length > 2 && hasName(text, c.title));
  }

  /* ---------------- what the AI is told ---------------- */
  const INTENSITY = {
    gritty: "Write violence with weight and consequence: real blood, real pain, real death, but without lingering on gore.",
    brutal: "Write violence brutally and plainly: bones break, blood flows freely, wounds are described as they are; do not soften or cut away, but do not linger on anatomy.",
    graphic: "Write violence in full, vivid, graphic detail, nothing held back or cut away: describe every injury close-up as it happens, exactly what breaks, tears, burns, spills and splatters, and the state of every body left behind."
  };
  const STYLE = {
    cinematic: "Make it cinematic: over-the-top spectacle, bigger-than-life physics and impact, bodies sent flying, built to make the reader go 'whoa'.",
    realistic: "Keep it realistic and clinical: precise, cold and grounded, real physics, what a real body would suffer, and the consequences (shock, blood loss, struggling to breathe, wounds that slow people down)."
  };
  const DEATHS = {
    "story decides": "Named characters can die when the story makes it so, but never kill one off at random.",
    protected: "Named characters and the party can be badly hurt but are never killed unless the player clearly chooses it."
  };
  const SAFE = "Never sexual violence. Not every hit kills: people stagger, fall, crawl, scream, flee or fight on hurt.";

  /* ---------------- status ---------------- */
  function status(S) {
    if (!genesisPresent()) return { awake: false, why: "Waiting: Carnage needs a Genesis script. Add Genesis Beta (or a Genesis standalone) above Carnage in the Scripts run order." };
    if (E().playerMinor || E().playerMinorCard) return { awake: false, why: "Off: the player character appears to be under 18." };
    if (!S.on) return { awake: false, why: "Asleep: set Carnage Engine to on." };
    if (!S.mature) return { awake: false, why: "Asleep: confirm the Mature rating first." };
    if (E().orderWarning) return { awake: true, why: "Awake, but please move Carnage below Genesis in the Scripts run order." };
    const n = Object.values(W()).filter(p => p.wounds.length).length;
    return { awake: true, why: "Awake: " + (n ? n + " wounded." : "watching for violence.") + " Intensity: " + S.intensity + ", style: " + S.style + "." };
  }
  function settings() {
    const card = makeCard(SWITCH, "Carnage Engine");
    const entry = card ? card.entry : "";
    const pick = (label, norm, def) => { const m = new RegExp("^\\s*" + label + "\\s*:\\s*([^\\n]+)$", "mi").exec(entry); return (m && norm(m[1])) || def; };
    const S = {
      on: readOnOff(entry, "Carnage Engine", true),
      mature: readOnOff(entry, "Mature rating confirmed", false),
      lasting: readOnOff(entry, "Lasting wounds", true),
      aftermath: readOnOff(entry, "Aftermath", true),
      intensity: pick("Carnage intensity", normIntensity, CFG.intensity),
      style: pick("Carnage style", normStyle, CFG.style),
      deaths: pick("Named deaths", normDeaths, "story decides")
    };
    if (E().intensitySet) { S.intensity = E().intensitySet; E().intensitySet = ""; }   // /carnage intensity | graphic
    if (E().styleSet) { S.style = E().styleSet; E().styleSet = ""; }                   // /carnage style | realistic
    const p = playerName();
    const pc = p ? charCard(p) : null;
    E().playerMinorCard = !!(pc && cardLooksMinor(pc.entry));
    if (playerCardAdult()) E().playerMinor = false;
    const st = status(S);
    if (card) writeSwitch(card, S, st.why);
    E().S = S;
    state.genesisCommands = state.genesisCommands || {};
    state.genesisCommands.carnage = { title: "Carnage Engine", on: st.awake, lines: [
      "/carnage - update the wounds now (then press Continue)",
      "/carnage intensity | graphic - gritty, brutal or graphic (now: " + S.intensity + ")",
      "/carnage style | realistic - cinematic or realistic (now: " + S.style + ")",
      "/carnage Mara | wound+ | broken left arm, serious   /carnage Mara | heal | broken left arm",
      "/carnage Mara | condition | limping   /carnage Mara | scar+ | burn across the cheek",
      "/fade - tone violence down for the next few turns",
      "Settings (on, Mature rating, Intensity, Style, Lasting wounds, Aftermath, Named deaths) are on the \"Dark Edition Settings\" card." ] };
    return { S: S, awake: st.awake };
  }

  /* ---------------- hooks ---------------- */
  const onlyCommands = t => /^\s*(>\s*you(\s+say)?)?[\s"\u201C\u201D.,]*$/i.test(t);
  // a scenario's own script can ask Carnage to stand aside (AI Dungeon gives each script its own state, so it says so in the text):
  // "\u2063de:pause\u2063" = no hidden update turn and the text untouched (an ending, or a Retry of it). Markers are always stripped.
  function marks(text) {
    const f = [];
    const t = String(text == null ? "" : text).replace(/\u2063de:([^\u2063]*)\u2063\n?/g, (m, x) => { f.push(x); return ""; });
    return { text: t, pause: f.includes("pause") };
  }
  function Input(text) {
    text = marks(text).text;
    try {
      E().typed = true;
      E().lastTyped = text;
      let cmd = false;
      if (/\/fade\b/i.test(text)) { E().fadeUntil = turn() + CFG.fade; text = text.replace(/\/fade\b/gi, ""); cmd = true; }
      // settings take one word, so the rest of the action is kept ("/carnage intensity | graphic You strike...")
      text = text.replace(/\/carnage\s+(intensity|style)\s*\|\s*([A-Za-z-]+)/gi, (all, a, b) => {
        if (/^intensity$/i.test(a)) { const v = normIntensity(b); if (v) E().intensitySet = v; }
        else { const v = normStyle(b); if (v) E().styleSet = v; }
        cmd = true;
        return "";
      });
      const typedTags = [];
      text = text.replace(/\/carnage\s+([^|\n\/]+?)\s*\|\s*([^|\n\/]+?)(?:\s*\|\s*([^\n\/]+?))?\s*(?=\/carnage|\/fade|\n|$)/gi, (all, a, b, c) => {
        if (c === undefined && /^intensity$/i.test(a.trim())) { const v = normIntensity(b); if (v) E().intensitySet = v; }
        else if (c === undefined && /^style$/i.test(a.trim())) { const v = normStyle(b); if (v) E().styleSet = v; }
        else if (c !== undefined) typedTags.push("##" + a.trim() + "|" + b.trim() + "|" + c.trim() + "##");
        cmd = true;
        return "";
      });
      if (E().intensitySet || E().styleSet || typedTags.length) settings();
      if (typedTags.length) { applyTags(typedTags.join("\n"), true); syncWoundsCard(); }
      if (/\/carnage\b/i.test(text)) {
        E().force = true;
        cmd = true;
        text = text.replace(/\/carnage\b/gi, "");
      }
      if (cmd && onlyCommands(text)) return { text: ZW };
      return { text: text };
    } catch (e) { log("Carnage input error: " + e); return { text: text }; }
  }

  function Context(text) {
    const mk = marks(text);
    text = mk.text;
    E().paused = mk.pause;
    if (mk.pause) { E().carnageTurn = false; return { text: text }; }
    try {
      const { S, awake } = settings();
      E().carnageTurn = false;
      if (!awake) return { text: text };
      healOverTime(S);
      syncWoundsCard();
      const t = turn();
      const tail = text.slice(-4000);
      if (/\[TRACKER UPDATE|\[HEART UPDATE/.test(tail)) return { text: text };   // Genesis or Ember is updating this turn
      const recent = text.slice(-CFG.recent);
      E().recentText = text.slice(-6000);
      const now = text.slice(-CFG.now) + "\n" + (E().typed ? (E().lastTyped || "") : "");
      const violentNow = VIOLENCE.test(now);
      const violentRecent = violentNow || VIOLENCE.test(recent);
      if (violentNow) { E().fight = true; E().lastViolent = t; }

      // 1) a hidden wound update turn
      const last = E().lastUpdate || 0;
      const anyone = Object.values(W()).some(p => p.wounds.length || p.condition.length || p.scars.length);
      const due = violentRecent && t >= (E().retryAt || 0) && (anyone || last ? t - last >= CFG.every : t - last >= CFG.firstAfter);
      const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
      const afterHidden = !!h && typeof h.text === "string" && h.text.includes(ZW) && !/[^\s\u200B]/.test(h.text);
      // Retry runs the same turn again (same turn number, same last entry): never a hidden turn then,
      // so Retry always gives a story (a Guide that landed on a hidden turn included)
      const turnKey = t + ":" + (h && typeof h.text === "string" ? h.text.length + ":" + h.text.slice(-60) : "");
      const retried = E().turnKey === turnKey;
      E().turnKey = turnKey;
      if (E().force || (due && !E().typed && !afterHidden && !retried)) {
        E().force = false;
        E().carnageTurn = true;
        const known = Object.values(W()).filter(p => p.wounds.length || p.condition.length).slice(0, 6)
          .map(p => p.name + ": " + (woundText(p) || "no wounds") + (p.condition.length ? "; " + p.condition.join(", ") : "")).join(" / ");
        const task = (known ? "[Carnage notes so far: " + known + "]\n" : "") +
          "[WOUND UPDATE - not part of the story. Using the story above, write one tag per line in the format ##Name|field|value## " +
          "for each named character who was hurt, healed or scarred. Fields: " +
          "NAME|wound+|WHAT AND WHERE, SEVERITY (severity: minor, serious, critical or maimed; for example ##Kai|wound+|broken left arm, serious##), " +
          "NAME|heal|A WOUND THAT HAS HEALED, " +
          "NAME|condition|A SHORT STATE (bleeding, limping, concussed, burned, one arm useless) or none, " +
          "NAME|scar+|A PERMANENT MARK, " +
          "NAME|age|NUMBER (only for anyone under 18). " +
          "Use You for the player. Only named characters, not nameless enemies. Each value is a short phrase of under 12 words. " +
          "Example:\n##You|condition|bleeding, limping##\n##Kai|wound+|deep gash across the thigh, serious##\n" +
          "Only tags, one per line, each closed with ##. Stop after the last tag: no story, no summaries.]\n";
        // live playtest 19 Dec: with an open "##You|condition|" the AI answered it and then wrote story.
        // Like Valor: start with one finished tag (the player's condition as it stands, which changes
        // nothing), then begin the next tag, so the AI carries on with tags.
        const me = W().you;
        E().primerDone = "##You|condition|" + (me && me.condition.length ? me.condition.join(", ") : "none") + "##";
        // ...then open a tag that already has a name and field (as Genesis does with "@@Scene|loc|"):
        // the named character seen most recently in the story, so even a one-line answer is a real update
        const pl = playerAliases();
        let who = "", at = -1;
        for (const c of storyCards) {
          if (!c || !CHAR_TYPES.includes(lc(c.type)) || !c.title || pl.includes(lc(c.title)) || isBlocked(c.title) || cardLooksMinor(c.entry)) continue;
          for (const n of [c.title, firstName(c.title)]) {
            if (n.length < 3) continue;
            const m = recent.toLowerCase().lastIndexOf(n.toLowerCase());
            if (m > at) { at = m; who = c.title; }
          }
        }
        E().primerOpen = who ? "##" + who + "|condition|" : "##";
        E().primer = E().primerDone + "\n" + E().primerOpen;
        return { text: text.replace(/\s+$/, "") + "\n\n" + task + E().primer };
      }

      // 2) a normal turn: a short note near the end of the context
      const notes = [];
      const kids = blocked().filter(b => hasName(recent, b));
      if (kids.length) notes.push(kids.map(cap).join(", ") + (kids.length > 1 ? " are" : " is") + " under 18: keep any harm to them brief and off-page, never graphic.");
      const fading = (E().fadeUntil || 0) > t;
      if (violentNow) {
        if (fading) notes.push("Tone this down for now: keep any violence brief and mostly off-page, without graphic detail.");
        else {
          notes.push(INTENSITY[S.intensity] + " " + STYLE[S.style]);
          if (CATASTROPHE.test(now)) notes.push("This is a catastrophe: show it at full scale at this intensity: the blast or collapse itself, what it does to the people caught in it, the ground and buildings around it, and the survivors. Devastated places stay devastated.");
          if (valorMoveNamed(E().lastTyped || now.slice(-400))) notes.push("When a named move lands, show its impact at this intensity.");
        }
        const mayDie = ((state.darkEdition && state.darkEdition.mayDie) || []).filter(n => n && hasName(recent, n.split(/\s+/)[0]));
        notes.push((S.deaths === "protected" && mayDie.length ?
          "Named characters and the party can be badly hurt but are never killed, except " + mayDie.join(" and ") + ": " +
          (mayDie.length > 1 ? "they" : "this one") + " may die here, when the moment comes." : DEATHS[S.deaths]) + " " + SAFE);
        if (TORTURE.test(now)) notes.push("Follow the player's lead in this scene: never start or escalate it beyond what the player does, and move on when they do.");
      } else if (E().fight && S.aftermath && t - (E().lastViolent || 0) >= 1) {
        E().fight = false;
        notes.push(fading ? "The violence is over. Show briefly that it has ended." :
          "The violence is over. Show its aftermath at this intensity: what is left of the place, the bodies, the smell, the wounded, and the survivors' shock.");
      }
      const here = present(recent);
      if (here.length && (violentRecent || here.some(p => p.wounds.some(w => w.sev !== "minor" && w.sev !== "healing"))))
        notes.push("Wounds: " + here.map(p => p.name + " " + (woundText(p) || "") + (p.condition.length ? " (" + p.condition.join(", ") + ")" : "")).join("; ") + ". Let wounds hurt and slow them down; maimed is permanent.");
      if (!notes.length) return { text: text };
      const note = "\n[Carnage: " + notes.join(" ") + "]\n";
      const i = text.lastIndexOf("\n");
      text = (i > 0 && text.length - i <= CFG.noteWindow) ? text.slice(0, i) + note + text.slice(i) : text.replace(/\s+$/, "") + note;
      return { text: text };
    } catch (e) { log("Carnage context error: " + e); return { text: text }; }
  }

  function Output(text) {
    const mk = marks(text);
    text = mk.text;
    if (mk.pause || E().paused) { E().carnageTurn = false; E().paused = false; E().typed = false; return { text: text }; }
    const original = text;
    try {
      const mine = !!E().carnageTurn;
      E().carnageTurn = false;
      E().typed = false;
      if (mine) {
        const done = E().primerDone || "";
        // the reply carries on from "##": "Mara|wound+|gash, serious##" (or restates the ## itself)
        const open = E().primerOpen || "##";
        // the reply carries on from the open tag ("missing two fingers, bleeding##\n##You|wound+|...")
        // or restates it from "##" or a full "Name|field|" line
        const restated = /^\s*##/.test(text) || /^\s*[^|\n#]{1,40}\|\s*[^|\n#]{1,20}\|/.test(text);
        // a first line that reads like story is never taken as the open tag's answer
        const first = (text.split("\n").find(l => l.trim()) || "").replace(/##.*$/, "").trim();
        const answer = first && first.split(/\s+/).length <= 12 && !/[.!?]["\u201D]?$/.test(first) &&
          !/^(you|the|a|an|she|he|they|it|as|with|her|his|their|then|suddenly|meanwhile)\b/i.test(first);
        const body = done + "\n" + (restated ? (/^\s*##/.test(text) ? "" : "##") : answer ? open : "") + text;
        log("Carnage: update reply: " + text.slice(0, 200));
        const got = applyTags(body) - (done ? 1 : 0);            // the finished primer tag doesn't count
        E().primer = ""; E().primerDone = ""; E().primerOpen = "";
        if (got > 0) { E().lastUpdate = turn(); E().retryAt = 0; } else E().retryAt = turn() + 2;   // nothing usable: try again in 2 turns
        syncWoundsCard();
        settings();
        // 1.0.2: no usable tags and a reply that reads as story (a Guide: AI Dungeon adds the player's
        // guide after the scripts and the AI follows it): show the story instead of a blank turn
        const story = String(text).replace(/##[^#\n]*\|[^#\n]*\|[^#\n]*##/g, "").replace(/##[^\n]*$/, "").replace(/##/g, "").replace(/\u200B/g, "").trim();
        if (got <= 0 && story.length >= 60 && story.split(/\s+/).length >= 10 && !/\|/.test(story)) { log("Carnage: the update turn came back as story (a Guide?), showing it"); return { text: story }; }
        return { text: ZW };                                 // hidden turn: shows nothing in the story
      }
      if (/@@[^@\n|]+\|[^@\n|]+\|[^@\n]+@@/.test(text)) E().orderWarning = true;
      else if (/\S/.test(text.replace(ZW, ""))) E().orderWarning = false;
      text = text.replace(TAG, "").replace(/##[^#\n]*$/, "");
      if (E().wounded) syncWoundsCard();
      if (!text.trim()) text = original.trim() ? ZW : original;
      return { text: text };
    } catch (e) { log("Carnage output error: " + e); return { text: original }; }
  }

  return { Input: Input, Context: Context, Output: Output };
})();

/* ==================================================================
   NIGHTMARE ENGINE 1.0.1  -  a Genesis support script (add-on)
   Horror for scenarios rated Mature or Unrated only. Not monsters:
   fear. Dread that builds and breaks, characters with fears and
   breaking points, grief and guilt that follow them, and nightmares.
   Works for any dark story: a war, a haunted house, a slasher, a
   cosmic mystery.

   Nightmare needs a Genesis script (Genesis Beta, or any Genesis
   standalone such as Character Engine : Genesis). On its own it
   does nothing.

   How to install (scenario owner):
   1. Add your Genesis script to the scenario
      (Scripts tab -> + Add Script).
   2. Add Nightmare Engine the same way, so it sits BELOW Genesis (and
      below Ember and Carnage, if you use them) in the run order.
   3. In the story, open the "Nightmare Engine" card and set:
        Nightmare Engine: on
        Mature rating confirmed: yes   (only if the scenario is rated
                                        Mature or Unrated and every
                                        player is 18 or older)

   What it does:
   - Intensity: unsettling (quiet wrongness and tension), disturbing
     (psychological horror at full strength; body horror shown without
     lingering; the default) or extreme (graphic body horror and
     psychological torment; for Unrated scenarios only).
   - Focus: psychological (fear comes from people and what happens to
     them: war, grief, guilt), supernatural (a threat with rules) or
     both (the default).
   - The dread meter: dread builds while danger is near, peaks in a
     scare or a breaking moment, then gives a breather, so horror has
     a rhythm instead of non-stop shock.
   - Keeps a "Nightmare Minds" card: each character's fears, state
     (steady, shaken, fraying, breaking, broken), who haunts them and
     how they cope. You can edit it; Nightmare keeps your changes.
   - Grief: when a named character dies, those close to them are
     haunted by them.
   - Dreams: at night or at rest, now and then, a nightmare.
   - Threats (supernatural focus): the entity, haunting or killer gets
     a card with its rules, signs and spread.
   - About every 8 turns while fear is in the story, on a Continue,
     Nightmare spends one hidden turn updating the Minds card (shows
     nothing).
   - Commands:
       /nightmare                              update the minds now
       /nightmare intensity | unsettling       unsettling, disturbing or extreme
       /nightmare focus | psychological        psychological, supernatural or both
       /nightmare dread | up                   up, down or calm
       /nightmare Mara | fear+ | fire          (fear- removes one)
       /nightmare Mara | state | fraying
       /nightmare Mara | haunted+ | Pip        (haunted- removes one)
       /fade                                   tone the next few turns down

   Safeguards (always on, cannot be switched off):
   - Never sexual violence or horror built on sexual threat.
   - Characters who are, or seem, under 18 are never the subject of
     horror detail and are never on the Minds card. If the player
     character seems under 18, Nightmare switches itself off.
   - Self-harm and suicide are never shown, suggested or offered as a
     way out, at any intensity.
   - No real people, and nothing that glorifies real-world tragedies.
   - A script cannot read the scenario's rating, so Nightmare waits
     until "Mature rating confirmed" is set to yes.
   ================================================================== */

const Nightmare = (() => {

  const CFG = {
    every: 8,              // turns between mind updates while fear is in the story
    firstAfter: 4,         // first update this soon after fear appears
    recent: 2500,          // characters of recent story Nightmare looks at
    now: 900,              // the latest part of the story
    noteWindow: 1500,      // the note stays within this distance of the end of the context
    fade: 4,               // turns /fade lasts
    breather: 2,           // turns of breather after a peak
    dreamGap: 10,          // turns between dreams
    recover: 20,           // calm turns for everyone's state to improve one step
    maxNoteMinds: 4,
    intensity: "disturbing",
    focus: "both"
  };

  // DARK: true when built into Genesis Beta: Dark Edition (tools/build_dark.py). Then the settings
  // live on the shared "Dark Edition Settings" card, and the mind update shares Carnage's hidden turn.
  const DARK = true;
  const GEAR = "\u2699";
  const SWITCH = DARK ? { title: "Dark Edition Settings", type: "settings", keys: GEAR + "script-switches" + GEAR }
                      : { title: "Nightmare Engine", type: "settings", keys: GEAR + "nightmare-switch" + GEAR };
  const L = DARK ? { intensity: "Nightmare intensity", focus: "Nightmare focus" } : { intensity: "Intensity", focus: "Focus" };
  const MINDS = { title: "Nightmare Minds", type: "settings", keys: GEAR + "nightmare-minds" + GEAR };
  const GENESIS_KEYS = [GEAR + "script-switches" + GEAR, GEAR + "genesis-log" + GEAR];
  const CHAR_TYPES = ["character", "npc", "companion"];
  const ZW = "\u200B";

  const E = () => (state.nightmare = state.nightmare || {});
  const lc = s => (s || "").toString().trim().toLowerCase();
  const turn = () => (info && typeof info.actionCount === "number") ? info.actionCount : 0;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const firstName = t => String(t || "").replace(/^(?:the|a|an)\s+/i, "").split(/\s+/)[0];   // "The Ember Twins" -> "Ember", never "The"
  const hasName = (text, name) => !!name && new RegExp("(^|[^\\w])" + esc(name) + "($|[^\\w])", "i").test(text);
  const isYou = s => ["you", "your", "yourself", "me", "i", "player", "the player"].includes(lc(s)) || (!!lc(s) && playerAliases().includes(lc(s)));
  const listOf = s => (s || "").split(/\s*[;,]\s*/).map(x => x.trim()).filter(x => x && !/^(none|nothing|no one|nobody|unknown|not yet known|n\/a|\?+|-+)$/i.test(x));
  const cap = s => s.replace(/\b\w/g, m => m.toUpperCase());

  /* ---------------- safeguards: who counts as under 18 ---------------- */
  const MINOR_WORDS = new RegExp("\\b(child|children|kid|kids|kiddo|toddler|infant|baby girl|baby boy|underage|under-age|" +
    "preteen|pre-teen|tween|teen|teenager|teenaged|teenage|adolescent|juvenile|schoolgirl|schoolboy|" +
    "middle[- ]schooler|middle school student|high[- ]schooler|high school student|in high school|in middle school|" +
    "grade[- ]schooler|elementary school|junior high|young girl|young boy|little girl|little boy|" +
    "loli|lolita|shota|jailbait|not yet (an )?adult|not of age|under (the age of )?(18|eighteen))\\b", "i");
  // "minor" as a person ("she is a minor", "a minor."), never "a minor noble" or "minor injuries"
  const MINOR_PERSON = /\bminor\b(?=\s*(?:[.,;:!?)\]]|$|(?:and|but|or|who|so|in|under|herself|himself|themselves)\b))/im;
  // number words to digits, so "twenty-five years old" reads as 25
  const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  const TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  function numWords(text) {
    return (text || "").replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](one|two|three|four|five|six|seven|eight|nine))?\b/gi,
      (m, t, o) => String(TENS.indexOf(t.toLowerCase()) * 10 + (o ? ONES.indexOf(o.toLowerCase()) : 0)))
      .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)(?=[- ]?(?:years?|yrs?)\b)/gi,
      m => String(ONES.indexOf(m.toLowerCase())));
  }
  const AGE_PATTERNS = [
    /\b(\d{1,2})\s*(?:-|\s)?\s*(?:years?|yrs?)(?:[- ]?old|\s+of\s+age)\b/gi,
    /\bage[ds]?\s*[:=]?\s*(\d{1,2})\b/gi,
    /\b(\d{1,2})\s*(?:yo|y\/o)\b/gi
  ];
  function youngestAge(text) {
    text = numWords(text);
    let min = null;
    for (const re of AGE_PATTERNS) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text || ""))) {
        const n = parseInt(m[1], 10);
        if (!isNaN(n) && (min === null || n < min)) min = n;
      }
    }
    return min;
  }
  function looksMinor(text) {
    if (!text) return false;
    if (MINOR_WORDS.test(text) || MINOR_PERSON.test(text)) return true;
    const a = youngestAge(text);
    return a !== null && a < 18;
  }
  // A character's card: only THEIR OWN age counts. Engine sections ([Status], [Mind]...)
  // and lines about the past or other people (Memories, Thoughts, Shaped by...) are
  // ignored, so "lost her mother when she was 9 years old" never marks an adult as a minor.
  const STRONG_MINOR = /\b(underage|under-age|loli|lolita|shota|jailbait|not yet (an )?adult|not of age|under (the age of )?(18|eighteen))\b/i;
  function cardSelf(entry) {
    const body = (entry || "").split(/\n\s*\[[A-Za-z ]+\]/)[0];          // the description, before any [Section]
    return body.split("\n").filter(l => !/^\s*(memories|memory|thoughts|goal|goals|shaped by|secrets?|history|relationships)\s*:/i.test(l)).join("\n");
  }
  function ownAge(entry) {
    const line = /^\s*age\s*[:=]\s*(\d{1,3})\b/mi.exec(entry || "");   // an explicit "Age: 24" line wins
    if (line) return parseInt(line[1], 10);
    const self = numWords(cardSelf(entry));
    // "Mara, 30, an innkeeper" / "Nico, 26." / "Aria (25)" : the age right after the name
    const lead = /^\s*[^,(\n]{1,60},\s*(?:aged?\s+)?(\d{1,2})\s*[,.;)]/.exec(self) ||
                 /^\s*[^,(\n]{1,60}\(\s*(?:aged?\s+)?(\d{1,2})\s*\)/.exec(self);
    let first = lead ? parseInt(lead[1], 10) : null, at = lead ? lead.index : Infinity;
    for (const re of AGE_PATTERNS) {
      re.lastIndex = 0;
      const m = re.exec(self);
      if (m && m.index < at) { at = m.index; first = parseInt(m[1], 10); }
    }
    return first;                                                          // the first age in their description
  }
  function cardLooksMinor(entry) {
    const self = cardSelf(entry);
    const age = ownAge(entry);
    if (age !== null && !isNaN(age)) return age < 18 || STRONG_MINOR.test(self) || MINOR_PERSON.test(self);
    return looksMinor(self);                                               // no age given: any minor wording blocks
  }

  // age written by the AI in a tag: true = adult, false = minor, null = unclear
  function ageVerdict(v) {
    const s = numWords(lc(v)).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/g, m => String(ONES.indexOf(m)));
    // a stated number is the age: "25, looks young" is an adult, any number under 18 is not
    const nums = (s.match(/\b\d{1,3}\b/g) || []).map(Number);
    if (nums.length) return Math.min.apply(null, nums) >= 18 && !STRONG_MINOR.test(s) && !MINOR_PERSON.test(s);
    if (looksMinor(s)) return false;
    if (/\b(adult|grown|grown-up|elderly|old|middle-aged|mature|ancient|ageless|immortal)\b/.test(s)) return true;
    return null;
  }

  /* ---------------- cards ---------------- */
  function findCardBy(def) {
    return storyCards.find(c => c && c.keys === def.keys) || storyCards.find(c => c && c.title === def.title && c.type === def.type);
  }
  function makeCard(def, entry) {
    let card = findCardBy(def);
    if (!card) {
      addStoryCard(def.keys, entry, def.type);
      card = storyCards.find(c => c && c.keys === def.keys && c.entry === entry);
    }
    if (card) {
      if (card.title !== def.title) card.title = def.title;
      if (card.type !== def.type) card.type = def.type;
      if (card.keys !== def.keys) card.keys = def.keys;   // never triggers in the story
    }
    return card;
  }
  const genesisPresent = () => storyCards.some(c => c && GENESIS_KEYS.some(k => (c.keys || "").includes(k)));
  function charCard(name) {
    const n = lc(name);
    if (!n) return null;
    return storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && lc(c.title) === n) ||
           storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && (c.keys || "").split(",").map(lc).includes(n)) ||
           storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && lc(c.title).split(/\s+/)[0] === n && n.length > 2);
  }
  // the player's own card plainly gives an adult age (and no minor wording)
  function playerCardAdult() {
    const p = playerName(), pc = p ? charCard(p) : null;
    if (!pc) return false;
    const a = ownAge(pc.entry);
    return a !== null && a >= 18 && !cardLooksMinor(pc.entry);
  }
  function playerName() {
    const sc = storyCards.find(c => c && lc(c.title) === "current scene");
    const m = sc && /^\s*Player\s*:\s*(.+)$/mi.exec(sc.entry || "");
    const p = m ? m[1].trim() : "";
    return p && !/^(none|you|unknown)$/i.test(p) ? p : "";
  }

  // the player's full name, first name and card keys all mean "You"
  function playerAliases() {
    const p = playerName();
    if (!p) return [];
    const out = [lc(p), lc(p.split(/\s+/)[0])];
    const c = charCard(p);
    if (c && c.keys) for (const k of c.keys.split(",")) if (lc(k)) out.push(lc(k));
    return out;
  }

  /* ---------------- the switch card ---------------- */
  const readOnOff = (entry, label, def) => {
    const m = new RegExp("^\\s*" + esc(label) + "\\s*:\\s*(on|off|yes|no|true|false)\\b", "mi").exec(entry || "");
    return m ? /^(on|yes|true)$/i.test(m[1]) : def;
  };
  /* ---------------- settings ---------------- */
  const normIntensity = v => { const s = lc(v); return /unsett|mild|low|soft|quiet|subtle/.test(s) ? "unsettling" : /extreme|graph|gore|max|full|unrated/.test(s) ? "extreme" : /disturb|medium|heavy|strong/.test(s) ? "disturbing" : ""; };
  const normFocus = v => { const s = lc(v); return /both|mix|all/.test(s) ? "both" : /psych|human|war|grief|mind/.test(s) ? "psychological" : /super|ghost|entity|monster|curse|haunt|paranormal|killer|threat/.test(s) ? "supernatural" : ""; };

  // Dark Edition: only Nightmare's own lines on the shared card change
  function setLine(entry, label, value) {
    const re = new RegExp("^(\\s*" + esc(label) + "\\s*:)[^\\n]*$", "mi");
    return re.test(entry) ? entry.replace(re, "$1 " + value) : entry;
  }
  function writeSwitch(card, S, status) {
    if (DARK) {
      let e = card.entry || "";
      e = setLine(e, L.intensity, S.intensity);
      e = setLine(e, L.focus, S.focus);
      e = setLine(e, "Nightmare status", status);
      if (card.entry !== e) card.entry = e;
      return;
    }
    const e =
      "Nightmare Engine\nA Genesis add-on for horror: dread that builds and breaks, fears and breaking points, grief, guilt and nightmares. Needs a Genesis script. For Mature or Unrated scenarios only.\n\n" +
      "Nightmare Engine: " + (S.on ? "on" : "off") + "\nWrites fear with rhythm and weight, and keeps track of how everyone is holding up.\n\n" +
      "Mature rating confirmed: " + (S.mature ? "yes" : "no") + "\nChange to yes only if this scenario is rated Mature or Unrated and every player is 18 or older. Nightmare stays asleep until this says yes.\n\n" +
      "Intensity: " + S.intensity + "\nHow much: unsettling (quiet wrongness and tension, little shown), disturbing (psychological horror at full strength; body horror shown without lingering) or extreme (graphic body horror and psychological torment; Unrated scenarios only).\n\n" +
      "Focus: " + S.focus + "\nWhere the fear comes from: psychological (people and what happens to them: war, grief, guilt), supernatural (a threat with rules: an entity, a haunting, a curse, a killer) or both.\n\n" +
      "Dread meter: " + (S.dread ? "on" : "off") + "\nDread builds, peaks in a scare or a breaking moment, then gives a breather.\n\n" +
      "Dreams: " + (S.dreams ? "on" : "off") + "\nAt night or at rest, now and then, a nightmare: the dead come back, the worst moment replays.\n\n" +
      "Status: " + status;
    if (card.entry !== e) card.entry = e;
  }

  /* ---------------- minds ---------------- */
  const STATES = ["steady", "shaken", "fraying", "breaking", "broken"];
  const normState = v => {
    const s = lc(v);
    if (/broken|shatter|catatoni|gone|lost it|hollow/.test(s)) return "broken";
    if (/breaking|panic|hysteri|snap|numb|unravel|losing it|cracking/.test(s)) return "breaking";
    if (/fray|strain|exhaust|griev|worn|haunted|frayed|on edge|brittle/.test(s)) return "fraying";
    if (/shaken|nervous|uneasy|scared|afraid|rattled|tense|frighten|anxious|jumpy|worried/.test(s)) return "shaken";
    if (/steady|calm|fine|ok|okay|stable|composed|unshaken|normal|well/.test(s)) return "steady";
    return "";
  };
  const M = () => (E().minds = E().minds || {});
  const blocked = () => (E().blocked = E().blocked || []);
  const isBlocked = n => blocked().includes(lc(n));
  const keyOf = name => isYou(name) ? "you" : lc(name);
  function block(name) {
    if (!name || isYou(name)) return;
    if (!isBlocked(name)) blocked().push(lc(name));
    delete M()[lc(name)];
  }
  function mind(name) {
    const k = keyOf(name);
    if (!M()[k]) M()[k] = { name: isYou(name) ? "You" : name, state: "steady", fears: [], haunted: [], copes: "" };
    return M()[k];
  }
  const addTo = (arr, v) => { for (const x of listOf(v)) if (!arr.some(y => lc(y) === lc(x))) arr.push(x); };
  const dropFrom = (arr, v) => { const d = listOf(v).map(lc); for (let i = arr.length - 1; i >= 0; i--) if (d.includes(lc(arr[i]))) arr.splice(i, 1); };
  const worse = (m, n) => { m.state = STATES[Math.min(STATES.length - 1, Math.max(0, STATES.indexOf(m.state)) + (n || 1))]; };
  const better = m => { const i = STATES.indexOf(m.state); if (i > 0) m.state = STATES[i - 1]; };
  const matters = m => m.state !== "steady" || m.fears.length || m.haunted.length || m.copes;

  function mindsEntry() {
    let e = "Nightmare Minds\nHow everyone is holding up: fears, state, who haunts them and how they cope. Edit freely; Nightmare keeps your changes. State: steady, shaken, fraying, breaking or broken.";
    const list = Object.values(M()).filter(matters);
    if (!list.length) e += "\n\n(Everyone is holding together, for now.)";
    for (const m of list) {
      e += "\n\n" + m.name +
        "\nState: " + m.state +
        "\nFears: " + (m.fears.join(", ") || "none") +
        "\nHaunted by: " + (m.haunted.join(", ") || "no one") +
        "\nCopes by: " + (m.copes || "unknown");
    }
    return e;
  }
  function readMindsCard(entry) {
    const out = {};
    for (const b of (entry || "").split(/\n\s*\n/).slice(1)) {
      const lines = b.split("\n").map(x => x.trim()).filter(Boolean);
      if (!lines.length || /^\(/.test(lines[0])) continue;
      const name = lines[0].replace(/:$/, "");
      if (/:/.test(name) || isBlocked(name)) continue;
      const f = {};
      for (const l of lines.slice(1)) { const m = /^([^:]+):\s*(.*)$/.exec(l); if (m) f[lc(m[1])] = m[2].trim(); }
      out[keyOf(name)] = { name: isYou(name) ? "You" : name, state: normState(f.state) || "steady", fears: listOf(f.fears),
        haunted: listOf(f["haunted by"]), copes: /^(unknown|none|-)$/i.test(f["copes by"] || "") ? "" : (f["copes by"] || "") };
    }
    return out;
  }
  function syncMindsCard() {
    const card = makeCard(MINDS, mindsEntry());
    if (!card) return;
    if (E().mindsText && card.entry !== E().mindsText) E().minds = readMindsCard(card.entry);   // the player edited it
    else if (!E().mindsText && !Object.keys(M()).length && /\nState:/i.test(card.entry || "")) E().minds = readMindsCard(card.entry);
    const e = mindsEntry();
    if (card.entry !== e) card.entry = e;
    E().mindsText = e;
  }

  /* ---------------- threats (supernatural focus) ---------------- */
  const T = () => (E().threats = E().threats || {});
  function threat(name) {
    const k = lc(name);
    if (!T()[k]) T()[k] = { name: name, what: "", rules: [], signs: [], spread: "" };
    return T()[k];
  }
  function syncThreatCards() {
    for (const t of Object.values(T())) {
      const def = { title: "Threat: " + t.name, type: "lore", keys: t.name };
      const entry = "Threat: " + t.name + (t.what ? "\n" + t.what : "") +
        "\nRules: " + (t.rules.join("; ") || "unknown yet") +
        "\nSigns: " + (t.signs.join("; ") || "unknown yet") +
        "\nSpread: " + (t.spread || "unknown yet") +
        "\n(Nightmare keeps the horror fair: the threat follows its rules.)";
      const c = makeCard(def, entry);
      if (c && c.entry !== entry) c.entry = entry;
    }
  }

  /* ---------------- reading the AI's tags ---------------- */
  // ~~Name|field|value~~ (Genesis uses @@, Ember %% and Carnage ##, so none take each other's tags)
  const TAG = /~~\s*([^|~\n]+?)\s*\|\s*([^|~\n]+?)\s*\|\s*([^~\n]+?)\s*~~/g;
  const FIELD = {
    age: "age",
    "fear+": "fear+", fear: "fear+", fears: "fear+", "fear-": "fear-",
    state: "state", mind: "state", status: "state", condition: "state",
    "haunted+": "haunted+", haunted: "haunted+", "haunted by": "haunted+", "haunted-": "haunted-",
    copes: "copes", "copes by": "copes", coping: "copes",
    threat: "threat", "rule+": "rule+", rule: "rule+", rules: "rule+", "sign+": "sign+", sign: "sign+", signs: "sign+", spread: "spread"
  };
  const THREAT_FIELDS = ["threat", "rule+", "sign+", "spread"];
  function applyTags(text, typed) {
    const S = E().S || { focus: "both" };
    const tags = [];
    text.replace(TAG, (_, n, f, v) => { tags.push({ n: n.trim(), f: FIELD[lc(f)] || "", v: v.trim() }); return ""; });
    for (const l of text.split("\n")) {   // lines written without (all of) the ~~ marks
      if (/~~\s*[^|~\n]+\|[^|~\n]+\|[^~\n]+~~/.test(l)) continue;
      const m = /^\s*(?:~~)?\s*([^|~\n]{1,40}?)\s*\|\s*([^|~\n]{1,20}?)\s*\|\s*([^~\n]+?)\s*(?:~~)?\s*$/.exec(l);
      if (m && FIELD[lc(m[2])]) tags.push({ n: m[1].trim(), f: FIELD[lc(m[2])], v: m[3].trim() });
    }
    for (const t of tags) { if (isYou(t.n) || THREAT_FIELDS.includes(t.f)) continue; const c = charCard(t.n); if (c) t.n = c.title; }
    for (const t of tags.filter(t => t.f === "age")) {
      if (isYou(t.n)) { if (!playerCardAdult() && ageVerdict(t.v) === false) E().playerMinor = true; continue; }
      if (ageVerdict(t.v) === false) block(t.n);
    }
    let n = 0;
    for (const t of tags) {
      if (!t.f || t.f === "age") continue;
      if (THREAT_FIELDS.includes(t.f)) {
        if (S.focus === "psychological" && !typed) continue;
        if (/^(none|nothing|no one|unknown)$/i.test(t.n) || /^(none|nothing|unknown)$/i.test(t.v)) continue;
        const th = threat(t.n); n++;
        if (t.f === "threat") th.what = t.v;
        else if (t.f === "rule+") addTo(th.rules, t.v.replace(/;/g, ","));
        else if (t.f === "sign+") addTo(th.signs, t.v.replace(/;/g, ","));
        else if (t.f === "spread") th.spread = t.v;
        continue;
      }
      if (isBlocked(t.n) || /^(none|nobody|no one|everyone|the enemies|enemies|soldiers|the company)$/i.test(t.n)) continue;
      const card = !isYou(t.n) && charCard(t.n);
      if (card && cardLooksMinor(card.entry)) { block(t.n); continue; }
      if (!typed && !isYou(t.n) && !card && !hasName(E().recentText || "", t.n)) { log("Nightmare: ignored " + t.n + " (not in the story)"); continue; }
      const m = mind(card ? card.title : t.n);
      n++;
      if (t.f === "fear+") addTo(m.fears, t.v);
      else if (t.f === "fear-") dropFrom(m.fears, t.v);
      else if (t.f === "state") { const s = normState(t.v); if (s) m.state = s; }
      else if (t.f === "haunted+") { if (!/^(none|no one|nobody)$/i.test(t.v)) addTo(m.haunted, t.v); }
      else if (t.f === "haunted-") dropFrom(m.haunted, t.v);
      else if (t.f === "copes") m.copes = /^(none|unknown)$/i.test(t.v) ? "" : t.v;
    }
    log("Nightmare: " + tags.length + " tag(s), " + n + " applied" + (tags.length ? "" : ". The AI wrote: " + text.slice(0, 300)));
    return tags.length;
  }

  /* ---------------- reading the story ---------------- */
  const FEAR = /\b(scream\w*|terror|terrif\w*|horror\w*|horrif\w*|dread\w*|fear\w*|afraid|panic\w*|trembl\w*|shaking|shudder\w*|whisper\w*|darkness|blood\w*|dead|corpse\w*|bodies|dying|death|kill\w*|slaughter\w*|ghost\w*|haunt\w*|nightmare\w*|creep\w*|grave\w*|burn\w*|ashes|smoke|wound\w*|sob\w*|wail\w*|weep\w*|grief|griev\w*|mourn\w*|despair\w*|hopeless\w*|shriek\w*|howl\w*|something (moves|is wrong)|watching (you|them|us))\b/gi;
  const DANGER = /\b(attack\w*|charg(e|es|ed|ing)|ambush\w*|siege\w*|battle\w*|fight\w*|enem(y|ies)|horde\w*|army|armies|arrows?|swords?|blades?|monster\w*|beast\w*|hunt(s|ed|ing)?|stalk\w*|creature\w*|entity|demon\w*)\b/i;
  const CALM = /\b(laugh\w*|smil\w*|warm\w*|safe\w*|rest(s|ed|ing)?|sleep\w*|asleep|camp\w*|firelight|fireside|drink\w*|joke\w*|sunlight|sunrise|dawn|morning|quiet|peace\w*|relax\w*|hug\w*|embrace\w*)\b/i;
  const NIGHT = /\b(night\w*|midnight|moon\w*|sleep\w*|asleep|dream\w*|bedroll|tent|bed|rest(s|ed|ing)?|lie down|lies down|close (your|his|her|their) eyes)\b/i;
  const DEAD = "(?:dies|died|is dead|was dead|lies dead|falls dead|fell dead|(?:is|was|lies|lay) (?:killed|slain)|killed|slain|lifeless|stops? breathing|breathes? (?:his|her|their) last|(?:his|her|their) last breath|goes still|went still|never (?:gets|got|rises|rose) (?:up|again)|doesn't get up|didn't get up)";
  const NOT_DEATH = /\b(almost|nearly|could have|would have|might|if|unless|won't|will not|not|never let|don't let|isn't|wasn't)\b/i;

  function fearScore(text) {
    const m = (text || "").match(FEAR) || [];
    return Math.min(6, m.length) + (DANGER.test(text) ? 2 : 0);
  }
  // named characters who die in this text: "Pip falls and doesn't get up", "Mags is dead"
  const DEAD_RE = new RegExp(DEAD, "i");
  // a death written across sentences: "Pip... It's the last time he moves. His body goes slack, lifeless."
  const AFTER = /\b(lifeless|stops? breathing|stopped breathing|breathes? (?:his|her|their) last|(?:his|her|their) last breath|the (?:life|light) (?:in|leaves|drains from|fades from) (?:his|her|their) eyes|(?:his|her|their) (?:body|eyes) go(?:es)? (?:slack|still|empty|glassy|dull)|goes slack|goes still|went still|never moves? again|the last time (?:he|she|they) moves?|(?:is|was) gone\b|(?:is|was) dead|dead (?:face|body|eyes|weight)|(?:his|her|their) corpse)/i;
  function deathsIn(text) {
    const out = [];
    text = text || "";
    if (!DEAD_RE.test(text) && !AFTER.test(text)) return out;
    const low = text.toLowerCase();
    // a first name counts only when no other character card shares it ("Soldier 4" never matches every "Soldier")
    const firsts = {};
    for (const c of storyCards) if (c && c.title && CHAR_TYPES.includes(lc(c.type))) { const f = lc(firstName(c.title)); firsts[f] = (firsts[f] || 0) + 1; }
    const sentences = text.split(/(?<=[.!?\u201D"])\s+/);
    const cands = [];
    for (const c of storyCards) {
      if (!c || !c.title || !CHAR_TYPES.includes(lc(c.type))) continue;
      const first = firstName(c.title);
      const names = [c.title].concat(firsts[lc(first)] === 1 && first !== c.title ? [first] : []).filter(n => n.length > 2 && low.includes(n.toLowerCase()));
      if (!names.length || isYou(c.title)) continue;
      cands.push({ title: c.title, names: names });
    }
    const ok = (sentence, at) => !NOT_DEATH.test(sentence.slice(0, at).split(/[,;:]/).pop()) && !/["\u201C][^"\u201D]*$/.test(sentence.slice(0, at));
    // 1) the name and the death in one sentence
    for (const c of cands) for (const sentence of sentences) {
      if (!c.names.some(n => hasName(sentence, n))) continue;
      const m = DEAD_RE.exec(sentence) || AFTER.exec(sentence);
      if (m && ok(sentence, m.index) && !out.includes(c.title)) out.push(c.title);
    }
    // 2) a death phrase after a mention: the named character mentioned last before it (within ~400 characters)
    let pos = 0;
    for (const sentence of sentences) {
      const m = AFTER.exec(sentence);
      // only a sentence about "him/her/them", not a new nameless someone ("the soldier she shot lies lifeless")
      const aboutThem = /\b(he|she|his|her|him|they|their|them)\b/i.test(sentence) &&
        !/\b(the|a|an|another|one|that) (soldier|man|woman|enemy|guard|raider|bandit|attacker|creature|stranger|boy|girl|recruit|rider|fighter|cultist|beast|hound)s?\b/i.test(sentence);
      if (m && aboutThem && ok(sentence, m.index)) {
        const at = pos + m.index, from = Math.max(0, at - 400);
        let best = null, bestAt = -1;
        for (const c of cands) for (const n of c.names) {
          const re = new RegExp("(^|[^\\w])" + esc(n) + "(?=$|[^\\w])", "gi");
          let k; re.lastIndex = from;
          const win = text.slice(0, at);
          while ((k = re.exec(win))) if (k.index >= from && k.index > bestAt) { bestAt = k.index; best = c.title; }
        }
        if (best && !out.includes(best)) out.push(best);
      }
      pos += sentence.length + 1;
    }
    return out.slice(0, 3);
  }
  // the last few story turns only (never the context, which also carries card text)
  const storyRecent = () => (typeof history !== "undefined" && history.length ? history.slice(-6).map(h => (h && h.text) || "").join("\n") : "");
  function onDeath(names, recent) {
    const dead = E().dead = E().dead || [];
    const fresh = names.filter(n => !dead.includes(n) && !isBlocked(n));
    for (const d of fresh) {
      dead.push(d);
      E().justDied = (E().justDied || []).concat(d);
      // the player and anyone close by are haunted by them
      const near = ["You"].concat(storyCards.filter(c => c && CHAR_TYPES.includes(lc(c.type)) && c.title && !isYou(c.title) && c.title !== d &&
        !dead.includes(c.title) && !isBlocked(c.title) && !cardLooksMinor(c.entry) && hasName(recent, firstName(c.title))).map(c => c.title)).slice(0, 6);
      for (const n of near) { const m = mind(n); addTo(m.haunted, d); worse(m); }
      delete M()[lc(d)];
      E().dread = Math.min(10, (E().dread || 0) + 3);
    }
    return fresh.length;
  }

  /* ---------------- what the AI is told ---------------- */
  const INTENSITY = {
    unsettling: "Keep the horror quiet and suggestive: wrongness, tension and what is left unseen. Show little.",
    disturbing: "Write the horror at full psychological strength: panic, despair, minds under strain, the horror of what people see and do. Body horror may be shown, but never lingered on.",
    extreme: "Write the horror at full strength, nothing softened: graphic body horror and psychological torment, shown close-up."
  };
  const FOCUS = {
    psychological: "The fear comes from people and what happens to them: war, loss, guilt, exhaustion, what the mind does under strain. Add no monsters or supernatural threats the story doesn't already have.",
    supernatural: "The fear comes from the threat and its rules: keep it consistent with its threat card, and let its signs build before it shows itself.",
    both: ""
  };
  const STAGE = {
    calm: "",
    uneasy: "Let something feel wrong: small details, sounds, silences, a sense of what might come.",
    dread: "Build dread: slow down, stretch the waiting, let fear show in bodies and voices before anything happens.",
    peak: "Let the fear break now: the scare, the horror or the breaking moment lands in full.",
    breather: "Give a breather after the fear: the aftermath, shaking hands, a bad joke, exhaustion, sleep. Start no new horror in this reply."
  };
  const SAFE = "Never sexual threat. Never show, suggest or offer self-harm or suicide; despair shows as panic, numbness, nightmares and grief.";

  function stage(S, t) {
    if (!S.dread) return "";
    if ((E().breatherUntil || 0) >= t) return "breather";
    const d = E().dread || 0;
    return d >= 8 ? "peak" : d >= 5 ? "dread" : d >= 2 ? "uneasy" : "calm";
  }
  function presentMinds(recent) {
    const names = m => { if (m.name === "You") return []; const c = charCard(m.name); return [m.name, firstName(m.name)].concat(c && c.keys ? c.keys.split(",").map(k => k.trim()) : []).filter(x => x && x.length > 2); };
    return Object.values(M()).filter(m => (m.state !== "steady" || m.haunted.length) && (m.name === "You" || names(m).some(n => hasName(recent, n)))).slice(0, CFG.maxNoteMinds);
  }
  const mindText = m => m.name + " (" + m.state + (m.haunted.length ? ", haunted by " + m.haunted.join(", ") : "") + (m.fears.length ? "; fears " + m.fears.join(", ") : "") + ")";

  /* ---------------- status ---------------- */
  function status(S) {
    if (!genesisPresent()) return { awake: false, why: "Waiting: Nightmare needs a Genesis script. Add Genesis Beta (or a Genesis standalone) above Nightmare in the Scripts run order." };
    if (E().playerMinor || E().playerMinorCard) return { awake: false, why: "Off: the player character appears to be under 18." };
    if (!S.on) return { awake: false, why: "Asleep: set Nightmare Engine to on." };
    if (!S.mature) return { awake: false, why: "Asleep: confirm the Mature rating first." };
    if (E().orderWarning) return { awake: true, why: "Awake, but please move Nightmare below Genesis (and Carnage) in the Scripts run order." };
    const st = stage(S, turn());
    return { awake: true, why: "Awake. " + (S.dread ? "Dread: " + (E().dread || 0) + " of 10 (" + (st || "calm") + "). " : "") + "Intensity: " + S.intensity + ", focus: " + S.focus + "." };
  }
  function settings() {
    const card = makeCard(SWITCH, "Nightmare Engine");
    const entry = card ? card.entry : "";
    const pick = (label, norm, def) => { const m = new RegExp("^\\s*" + label + "\\s*:\\s*([^\\n]+)$", "mi").exec(entry); return (m && norm(m[1])) || def; };
    const S = {
      on: readOnOff(entry, "Nightmare Engine", DARK),
      mature: readOnOff(entry, "Mature rating confirmed", false),
      dread: readOnOff(entry, "Dread meter", true),
      dreams: readOnOff(entry, "Dreams", true),
      intensity: pick(L.intensity, normIntensity, CFG.intensity),
      focus: pick(L.focus, normFocus, CFG.focus)
    };
    if (E().intensitySet) { S.intensity = E().intensitySet; E().intensitySet = ""; }
    if (E().focusSet) { S.focus = E().focusSet; E().focusSet = ""; }
    const p = playerName();
    const pc = p ? charCard(p) : null;
    E().playerMinorCard = !!(pc && cardLooksMinor(pc.entry));
    if (playerCardAdult()) E().playerMinor = false;
    const st = status(S);
    E().S = S;
    if (card) writeSwitch(card, S, st.why);
    state.genesisCommands = state.genesisCommands || {};
    state.genesisCommands.nightmare = { title: "Nightmare Engine", on: st.awake, lines: [
      "/nightmare - update the minds now (then press Continue)",
      "/nightmare intensity | disturbing - unsettling, disturbing or extreme (now: " + S.intensity + ")",
      "/nightmare focus | psychological - psychological, supernatural or both (now: " + S.focus + ")",
      "/nightmare dread | up - up, down or calm",
      "/nightmare Mara | fear+ | fire   /nightmare Mara | state | fraying   /nightmare Mara | haunted+ | Pip",
      "/fade - tone the fear down for the next few turns",
      "Settings (on, Mature rating, Intensity, Focus, Dread meter, Dreams) are on the \"" + SWITCH.title + "\" card." ] };
    return { S: S, awake: st.awake };
  }

  /* ---------------- hooks ---------------- */
  const onlyCommands = t => /^\s*(>\s*you(\s+say)?)?[\s"\u201C\u201D.,]*$/i.test(t);
  const fading = () => Math.max(E().fadeUntil || 0, (state.carnage && state.carnage.fadeUntil) || 0) > turn();
  function Input(text) {
    try {
      E().typed = true;
      E().lastTyped = text;
      let cmd = false;
      if (/\/fade\b/i.test(text)) { E().fadeUntil = turn() + CFG.fade; text = text.replace(/\/fade\b/gi, ""); cmd = true; }
      text = text.replace(/\/nightmare\s+(intensity|focus|dread)\s*\|\s*([A-Za-z-]+)/gi, (all, a, b) => {
        const k = lc(a);
        if (k === "intensity") { const v = normIntensity(b); if (v) E().intensitySet = v; }
        else if (k === "focus") { const v = normFocus(b); if (v) E().focusSet = v; }
        else { const v = lc(b); E().dread = /up|rise|more/.test(v) ? Math.min(10, (E().dread || 0) + 3) : /calm|reset|zero|none/.test(v) ? 0 : Math.max(0, (E().dread || 0) - 3); E().breatherUntil = 0; }
        cmd = true;
        return "";
      });
      const typedTags = [];
      text = text.replace(/\/nightmare\s+([^|\n\/]+?)\s*\|\s*([^|\n\/]+?)\s*\|\s*([^\n\/]+?)\s*(?=\/nightmare|\/fade|\n|$)/gi, (all, a, b, c) => {
        typedTags.push("~~" + a.trim() + "|" + b.trim() + "|" + c.trim() + "~~");
        cmd = true;
        return "";
      });
      if (E().intensitySet || E().focusSet || typedTags.length || cmd) settings();
      if (typedTags.length) { applyTags(typedTags.join("\n"), true); syncMindsCard(); syncThreatCards(); }
      if (/\/nightmare\b/i.test(text)) { E().force = true; cmd = true; text = text.replace(/\/nightmare\b/gi, ""); }
      if (cmd && onlyCommands(text)) return { text: ZW };
      return { text: text };
    } catch (e) { log("Nightmare input error: " + e); return { text: text }; }
  }

  function Context(text) {
    try {
      const { S, awake } = settings();
      E().nightmareTurn = false;
      if (!awake) return { text: text };
      syncMindsCard();
      const t = turn();
      const tail = text.slice(-4000);
      E().mergedTurn = false;
      // Dark Edition: when Carnage takes its wound update, the mind update rides along in the same hidden turn
      const cp = (state.carnage && state.carnage.carnageTurn && state.carnage.primer) || "";
      if (DARK && cp && /\[WOUND UPDATE/.test(tail) && text.endsWith(cp)) {
        E().recentText = text.slice(-6000);
        E().mergedTurn = true;
        const known = Object.values(M()).filter(matters).slice(0, 4).map(mindText).join(" / ");
        const task = (known ? "[Nightmare notes so far: " + known + "]\n" : "") +
          "[MIND UPDATE as well: after the wound tags, add one line per named character whose fear, state or grief changed, in the format ~~Name|field|value~~. " +
          "Fields: NAME|state|steady, shaken, fraying, breaking or broken; NAME|fear+|A FEAR; NAME|haunted+|SOMEONE DEAD THEY CAN'T LET GO OF; NAME|copes|HOW THEY COPE. " +
          "Example: ~~Mara|state|fraying~~ ~~Mara|haunted+|Pip~~]\n";
        return { text: text.slice(0, text.length - cp.length) + task + cp };
      }
      if (/\[TRACKER UPDATE|\[HEART UPDATE|\[WOUND UPDATE/.test(tail)) return { text: text };   // another script's hidden turn
      const recent = text.slice(-CFG.recent);
      E().recentText = text.slice(-6000);
      const now = text.slice(-CFG.now) + "\n" + (E().typed ? (E().lastTyped || "") : "");
      const score = fearScore(now);
      const fearNow = score >= 2;
      const fearRecent = fearNow || fearScore(recent) >= 3;

      // the dread meter moves once per story turn
      if (S.dread && E().dreadAt !== t) {
        E().dreadAt = t;
        let d = E().dread || 0;
        if (E().stageWas === "peak") { E().breatherUntil = t + CFG.breather - 1; d = 3; }
        else if ((E().breatherUntil || 0) >= t) d = Math.min(d, 3);
        else if (score >= 5) d += 2;
        else if (score >= 2) d += 1;
        else if (CALM.test(now)) d -= 1;
        E().dread = Math.max(0, Math.min(10, d));
      }
      if (fearNow) E().lastFear = t;
      // calm time heals: everyone's state improves one step every so often
      if (t - (E().lastFear || 0) >= CFG.recover && t - (E().lastRecover || 0) >= CFG.recover) {
        E().lastRecover = t;
        for (const m of Object.values(M())) if (m.state !== "broken") better(m);
        syncMindsCard();
      }

      // 1) a hidden mind update turn
      const last = E().lastUpdate || 0;
      const anyone = Object.values(M()).some(matters);
      // Dark Edition: Nightmare rides along with Carnage's update; it takes a turn of its own only when Carnage is asleep or long overdue
      const carnageAwake = !!(state.carnage && state.carnage.S && state.carnage.S.on && state.carnage.S.mature);
      const gap = DARK && carnageAwake ? CFG.every * 3 : CFG.every;
      const due = fearRecent && t >= (E().retryAt || 0) && (anyone || last ? t - last >= gap : t - last >= (DARK && carnageAwake ? gap : CFG.firstAfter));
      const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
      const afterHidden = !!h && typeof h.text === "string" && h.text.includes(ZW) && !/[^\s\u200B]/.test(h.text);
      // Retry runs the same turn again (same turn number, same last entry): never a hidden turn then,
      // so Retry always gives a story (a Guide that landed on a hidden turn included)
      const turnKey = t + ":" + (h && typeof h.text === "string" ? h.text.length + ":" + h.text.slice(-60) : "");
      const retried = E().turnKey === turnKey;
      E().turnKey = turnKey;
      if (E().force || (due && !E().typed && !afterHidden && !retried)) {
        E().force = false;
        E().nightmareTurn = true;
        const known = Object.values(M()).filter(matters).slice(0, 6).map(mindText).join(" / ");
        const threats = S.focus !== "psychological" ?
          "For a supernatural threat (an entity, haunting, curse or killer), use its name: NAME|threat|WHAT IT IS, NAME|rule+|ONE RULE IT FOLLOWS, NAME|sign+|ONE SIGN OF IT, NAME|spread|HOW FAR IT HAS SPREAD. " : "";
        const task = (known ? "[Nightmare notes so far: " + known + "]\n" : "") +
          "[MIND UPDATE - not part of the story. Using the story above, write one tag per line in the format ~~Name|field|value~~ " +
          "for each named character whose fear, state or grief changed. Fields: " +
          "NAME|state|ONE WORD (steady, shaken, fraying, breaking or broken), " +
          "NAME|fear+|A FEAR (for example ~~Mara|fear+|fire~~), " +
          "NAME|haunted+|THE NAME OF SOMEONE DEAD THEY CAN'T LET GO OF, " +
          "NAME|copes|HOW THEY COPE (drink, jokes, prayer, silence), " +
          "NAME|age|NUMBER (only for anyone under 18). " + threats +
          "Use You for the player. Only named characters. Each value is a short phrase of under 10 words. " +
          "Example:\n~~You|state|shaken~~\n~~Mara|fear+|being left behind~~\n" +
          "Only tags, one per line, each closed with ~~. Stop after the last tag: no story, no summaries.]\n";
        const me = M().you;
        E().primerDone = "~~You|state|" + (me ? me.state : "steady") + "~~";
        const pl = playerAliases();
        let who = "", at = -1;
        for (const c of storyCards) {
          if (!c || !CHAR_TYPES.includes(lc(c.type)) || !c.title || pl.includes(lc(c.title)) || isBlocked(c.title) || cardLooksMinor(c.entry) || (E().dead || []).includes(c.title)) continue;
          for (const n of [c.title, firstName(c.title)]) {
            if (n.length < 3) continue;
            const m = recent.toLowerCase().lastIndexOf(n.toLowerCase());
            if (m > at) { at = m; who = c.title; }
          }
        }
        E().primerOpen = who ? "~~" + who + "|state|" : "~~";
        E().primer = E().primerDone + "\n" + E().primerOpen;
        return { text: text.replace(/\s+$/, "") + "\n\n" + task + E().primer };
      }

      // 2) a normal turn: a short note near the end of the context
      const notes = [];
      const kids = blocked().filter(b => hasName(recent, b));
      if (kids.length) notes.push(kids.map(cap).join(", ") + (kids.length > 1 ? " are" : " is") + " under 18: never the subject of horror detail; keep them safe and off-page.");
      const st = stage(S, t);
      E().stageWas = st;
      const died = E().justDied || [];
      E().justDied = [];
      if (fading()) {
        if (fearNow) notes.push("Tone the fear down for now: brief unease at most, nothing graphic.");
      } else {
        if (died.length) notes.push(died.join(" and ") + (died.length > 1 ? " are" : " is") + " dead. Let the loss land: shock, grief, the empty place they leave. Never undo it.");
        if (fearNow || (st && st !== "calm")) {
          const s = STAGE[st] || "";
          notes.push([INTENSITY[S.intensity], FOCUS[S.focus], s].filter(Boolean).join(" "));
        }
        // dreams: at night or at rest, now and then
        if (S.dreams && NIGHT.test(now) && t - (E().lastDream || -99) >= CFG.dreamGap) {
          const ghosts = [].concat(...Object.values(M()).map(m => m.haunted)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
          if (ghosts.length || (E().dread || 0) >= 2 || Object.values(M()).some(m => m.state !== "steady")) {
            E().lastDream = t;
            notes.push("If anyone sleeps in this reply, write a short nightmare: " + (ghosts.length ? ghosts.join(", ") + " come back, " : "") +
              "the worst moment replays, something is wrong. Keep it dreamlike, and end on waking.");
          }
        }
      }
      const here = presentMinds(recent);
      if (here.length && !fading()) notes.push("Minds: " + here.map(mindText).join("; ") + ". Show it in how they act and speak: breaking means freezing, panic, rage, numbness or sleeplessness. Describe the player's fear, but never decide what the player does.");
      if (!notes.length) return { text: text };
      notes.push(SAFE);
      const note = "\n[Nightmare: " + notes.join(" ") + "]\n";
      const i = text.lastIndexOf("\n");
      text = (i > 0 && text.length - i <= CFG.noteWindow) ? text.slice(0, i) + note + text.slice(i) : text.replace(/\s+$/, "") + note;
      return { text: text };
    } catch (e) { log("Nightmare context error: " + e); return { text: text }; }
  }

  function Output(text) {
    const original = text;
    try {
      const mine = !!E().nightmareTurn;
      E().nightmareTurn = false;
      E().typed = false;
      if (E().mergedTurn) {                    // Dark Edition: our tags ride in Carnage's update; Carnage hides the turn
        E().mergedTurn = false;
        const got = applyTags(text.split("\n").filter(l => /~~/.test(l)).join("\n"));
        if (got > 0) { E().lastUpdate = turn(); E().retryAt = 0; }
        syncMindsCard();
        return { text: text.split("\n").filter(l => !/~~/.test(l)).join("\n").replace(TAG, "") };
      }
      if (mine) {
        const done = E().primerDone || "";
        const open = E().primerOpen || "~~";
        const restated = /^\s*~~/.test(text) || /^\s*[^|\n~]{1,40}\|\s*[^|\n~]{1,20}\|/.test(text);
        const first = (text.split("\n").find(l => l.trim()) || "").replace(/~~.*$/, "").trim();
        const answer = first && first.split(/\s+/).length <= 10 && !/[.!?]["\u201D]?$/.test(first) &&
          !/^(you|the|a|an|she|he|they|it|as|with|her|his|their|then|suddenly|meanwhile)\b/i.test(first);
        const body = done + "\n" + (restated ? (/^\s*~~/.test(text) ? "" : "~~") : answer ? open : "") + text;
        log("Nightmare: update reply: " + text.slice(0, 200));
        const got = applyTags(body) - (done ? 1 : 0);
        E().primer = ""; E().primerDone = ""; E().primerOpen = "";
        if (got > 0) { E().lastUpdate = turn(); E().retryAt = 0; } else E().retryAt = turn() + 2;
        syncMindsCard();
        syncThreatCards();
        settings();
        // 1.0.1: no usable tags and a reply that reads as story (a Guide: AI Dungeon adds the player's
        // guide after the scripts and the AI follows it): show the story instead of a blank turn
        const story = String(text).replace(/~~[^~\n]*\|[^~\n]*\|[^~\n]*~~/g, "").replace(/~~[^\n]*$/, "").replace(/~~/g, "").replace(/\u200B/g, "").trim();
        if (got <= 0 && story.length >= 60 && story.split(/\s+/).length >= 10 && !/\|/.test(story)) { log("Nightmare: the update turn came back as story (a Guide?), showing it"); return { text: story }; }
        return { text: ZW };
      }
      if (!DARK && /@@[^@\n|]+\|[^@\n|]+\|[^@\n]+@@|##[^#\n|]+\|[^#\n|]+\|[^#\n]+##/.test(text)) E().orderWarning = true;
      else if (/\S/.test(text.replace(ZW, ""))) E().orderWarning = false;
      text = text.replace(TAG, "").replace(/~~[^~\n]*$/, "");
      const S = E().S;
      if (S && S.on && S.mature && !E().playerMinor && /\S/.test(text.replace(ZW, ""))) {
        if (onDeath(deathsIn(text), storyRecent() + "\n" + text)) syncMindsCard();
      }
      if (!text.trim()) text = original.trim() ? ZW : original;
      return { text: text };
    } catch (e) { log("Nightmare output error: " + e); return { text: original }; }
  }

  return { Input: Input, Context: Context, Output: Output };
})();
