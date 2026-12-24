# Builds Genesis Alpha (alpha/): Genesis Beta (Character, World, Mind, Codex, Forge, Mastery)
# + Valor Engine + the Alpha engines in engines/alpha/alpha.js (Soul with Vigor, Chronicle,
# Chrono, Gold, Saga, and the Bond and Voice switches of the Character Engine), with points
# on the "Genesis Engine" card.
# Run from the repo root: python3 tools/build_alpha.py
import re, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from valor_patch import add_valor

ALPHA_VERSION = "1.0"
beta = open("beta/library.js").read()
valor = open("engines/valor/valor.js").read()
alpha = open("engines/alpha/alpha.js").read()
ver = re.search(r"GENESIS BETA (\d+(?:\.\d+)+)", beta).group(1)
box = {"s": beta}


def rep(old, new, name):
    s = box["s"]
    assert s.count(old) == 1, (name, "found %d times" % s.count(old), old[:100])
    box["s"] = s.replace(old, new)


rep(re.search(r"   GENESIS BETA [^\n]*\n", beta).group(0),
    "   GENESIS ALPHA %s  (Genesis Core + Character, World, Mind, Codex, Forge, Mastery, Valor,\n"
    "   Soul, Chronicle, Chrono, Gold and Saga Engines; built from Genesis Beta %s)\n"
    "   Alpha 1.0: six new engines on top of Genesis Beta. Soul (HP, attack, defence, MP and\n"
    "   durability; Vigor: hunger, thirst and tiredness), Chronicle (a chapter summary every\n"
    "   40 turns, so the AI remembers old events), Chrono (time of day, days, seasons, weather,\n"
    "   aging), Gold (money and prices), Saga (quests) and Valor (named moves), plus Bond and\n"
    "   Voice for the Character Engine. Each engine and extra switch shows its points on the\n"
    "   \"Genesis Engine\" card: a guide to how much it adds to every turn, never enforced.\n" % (ALPHA_VERSION, ver),
    "header")
box["s"] = add_valor(box["s"], valor)
rep('  { key: "valor",     label: "Valor Engine",     on: true,', '  { key: "valor",     label: "Valor Engine",     on: false,', "valor off")

# ---- the engines, after Valor and before the switches ----
rep("/* ======================= GENESIS ENGINE SWITCHES ======================= */",
    alpha.rstrip() + "\n\n/* ======================= GENESIS ENGINE SWITCHES ======================= */", "engines")
rep('const SECTIONS = ["[Status]", "[Mind]", "[Mastery]", "[World]", "[Codex]", "[Forge]", "[Valor]"];',
    'const SECTIONS = ["[Status]", "[Soul]", "[Mind]", "[Mastery]", "[World]", "[Codex]", "[Forge]", "[Valor]", "[Saga]"];', "sections")
# status fields: Bonds (Bond switch) and Money (Gold Engine)
rep('    { key: "rel",    label: "Relationships", kind: "map"  },\n',
    '    { key: "rel",    label: "Relationships", kind: "map"  },\n'
    '    { key: "bond",   label: "Bonds",         kind: "map"  },   // Alpha: Bond switch\n'
    '    { key: "gold",   label: "Money",         kind: "text" },   // Alpha: Gold Engine\n', "fields")
rep('  return TRACK.fields.map(f => f.label + ": " + (s[f.key] ||\n    (f.key === "injury" || keep.includes(f.key) || tried ? "none" : TRACK.pending))).join("\\n");',
    '  return TRACK.fields.filter(f => fieldShown(f, card, s)).map(f => f.label + ": " + (s[f.key] ||\n'
    '    (f.key === "injury" || f.key === "bond" || f.key === "gold" || keep.includes(f.key) || tried ? "none" : TRACK.pending))).join("\\n");', "statusText")
# tag fields
rep('  signature: "valor", combo: "valor", tag: "valor", look: "valor" };',
    '  signature: "valor", combo: "valor", tag: "valor", look: "valor",\n'
    '  chapter: "chronicle", time: "chrono", day: "chrono", season: "chrono", weather: "chrono",\n'
    '  hp: "soul", mp: "soul", attack: "soul", defence: "soul", defense: "soul", durability: "soul", hunger: "soul", thirst: "soul", tired: "soul",\n'
    '  gold: "gold", price: "gold", quest: "saga", objective: "saga", giver: "saga", progress: "saga", reward: "saga", done: "saga", failed: "saga",\n'
    '  bond: "character", voice: "character" };', "field engines")
rep('  "tag-team": "tag", tagteam: "tag", sig: "signature", looks: "look" };',
    '  "tag-team": "tag", tagteam: "tag", sig: "signature", looks: "look",\n'
    '  health: "hp", mana: "mp", money: "gold", coins: "gold", purse: "gold", tiredness: "tired", fatigue: "tired", quests: "quest",\n'
    '  chronicle: "chapter", summary: "chapter", bonds: "bond" };', "aliases")
rep("|MOVE|STEP|PARTNER|WHAT IT LOOKS LIKE)\\b/",
    "|MOVE|STEP|PARTNER|WHAT IT LOOKS LIKE|TIME OF DAY|WEATHER|SEASON|AMOUNT|OTHER NAME|LEVEL|HOW THEY SPEAK|DAMAGE|HEALING|MAGIC USED|NUMBER|WEAR|QUEST NAME|GIVER|REWARD|HOW|WHY|NOW\\/MAX|WHAT IS DONE)\\b/", "placeholders")
rep("  const { key, op } = parseField(field);\n  if (key === \"loc\")",
    "  const { key, op } = parseField(field);\n  if (alphaRoute(rawName, key, op, value)) return;   // Alpha engines\n  if (key === \"loc\")", "route")
# Voice: a lasting trait line like Personality
rep("const TRAIT_LINE = /^[ \\t]*(Personality|Shaped by)[ \\t]*:[ \\t]*(.*)$/gmi;",
    "const TRAIT_LINE = /^[ \\t]*(Personality|Voice|Shaped by)[ \\t]*:[ \\t]*(.*)$/gmi;", "trait line")
rep('  if (traits.personality) body += (body ? "\\n" : "") + "Personality: " + traits.personality;\n',
    '  if (traits.personality) body += (body ? "\\n" : "") + "Personality: " + traits.personality;\n'
    '  if (traits.voice) body += (body ? "\\n" : "") + "Voice: " + traits.voice;\n', "voice line")

# ---- defaults: Genesis Beta's six engines on, every Alpha engine and switch off (decided 23 Dec 2026) ----
rep('  { key: "mastery",   label: "Mastery Engine",   on: false, parts: true,', '  { key: "mastery",   label: "Mastery Engine",   on: true, parts: true,', "mastery on")
# ---- switches card: engines, extra switches and points ----
rep('  const m = (entry || "").match(new RegExp("^\\\\s*>?\\\\s*" + label + "\\\\s*:\\\\s*(\\\\w+)", "mi"));',
    '  const m = (entry || "").match(new RegExp("^\\\\s*>?\\\\s*" + label + "(?:\\\\s*\\\\([^)\\\\n]*\\\\))?\\\\s*:\\\\s*(\\\\w+)", "mi"));', "readOnOff points")
rep('NPC moves: moves for other characters too, not only yours." },\n];',
    'NPC moves: moves for other characters too, not only yours." },\n'
    '  { key: "soul",      label: "Soul Engine",      on: false,\n'
    '    about: "HP, attack, defence and MP for you and every character, and durability for equipment (with Forge on, a special item\'s condition sets it). Vigor adds hunger, thirst and tiredness for you and your party." },\n'
    '  { key: "chronicle", label: "Chronicle Engine", on: false,\n'
    '    about: "Sums up each chapter of the story on the \\"Chronicle\\" card, so the AI remembers what happened long ago." },\n'
    '  { key: "chrono",    label: "Chrono Engine",    on: false,\n'
    '    about: "Time of day, days passing, seasons and weather, on the \\"Chrono\\" card. Aging makes an Age line on a card go up each year." },\n'
    '  { key: "gold",      label: "Gold Engine",      on: false,\n'
    '    about: "Money on a Money line for you and your party, and known prices on a \\"Prices\\" card. Money changing hands in the story is counted at once." },\n'
    '  { key: "saga",      label: "Saga Engine",      on: false,\n'
    '    about: "Quests and goals: each gets a card with who gave it, the goal, progress, reward and whether it is done." },\n];', "engines list")
old_writer = box["s"][box["s"].index("function writeSwitchCard(card, S) {"):box["s"].index("function ScriptSwitches() {")]
rep(old_writer, r'''function writeSwitchCard(card, S) {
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

''', "switch writer")
rep("    T().valorParts = V;",
    "    T().valorParts = V;\n"
    "    const AP = {};\n"
    "    for (const p of ALPHA_PARTS) AP[p.key] = readOnOff(card.entry, p.label, p.on);\n"
    "    T().alphaParts = AP;", "alpha parts")
rep("    T().engines = S;\n", "    T().engines = S;\n    alphaSync();\n", "alpha sync")

# ---- Genesis Commands card ----
rep('''Moves line to give them a new move." ] },''',
    '''Moves line to give them a new move." ] },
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
    "Edit or delete chapters on the \\"Chronicle\\" card." ] },
  { key: "chrono", title: "Chrono Engine", lines: [
    "/track Scene | time | evening   /track Scene | day+ | 1",
    "/track Scene | weather | heavy rain   /track Scene | season | winter",
    "Or change the values on the \\"Chrono\\" card." ] },
  { key: "gold", title: "Gold Engine", lines: [
    "/track You | gold+ | 20 gold   /track You | gold- | 5 silver   /track You | gold | 100 gold",
    "/track Room at the inn | price | 5 silver" ] },
  { key: "saga", title: "Saga Engine", lines: [
    "/track Find the Moonblade | quest | recover the stolen blade (from Elder Rhea)",
    "/track Find the Moonblade | progress | the thief fled to Saltmere",
    "/track Find the Moonblade | reward | 50 gold",
    "/track Find the Moonblade | done | returned it   ( | failed | the blade was destroyed)" ] },''', "commands")

# ---- Input: /chronicle ----
rep("    // /check : Genesis Engine checks every active engine right now (no AI turn needed)",
    "    // /chronicle : write a chapter at the next update\n"
    "    if (/\\/chronicle\\b/i.test(text) && engineOn(\"chronicle\")) {\n"
    "      alphaS().chronicleNow = true; T().forceCheck = true; found = true;\n"
    "      text = text.replace(/\\/chronicle\\b/gi, \"\");\n"
    "    }\n"
    "    // /check : Genesis Engine checks every active engine right now (no AI turn needed)", "chronicle command")
rep(r'const END = "(?=\\s*\\/(?:track|untrack|retrack|update|check|move|unmove|valor)\\b|\\n|$)";',
    r'const END = "(?=\\s*\\/(?:track|untrack|retrack|update|check|move|unmove|valor|chronicle)\\b|\\n|$)";', "END")

# ---- Context ----
rep('      log("Tracker: retry, story turn");',
    '      log("Tracker: retry, story turn");\n'
    '      if (alphaS().undo && alphaS().undo.turn === currentTurn()) alphaUndo();   // time, vigor and money from the retried reply', "retry undo")
rep("        text = body.slice(0, at) + \"\\n\" + vn + \"\\n\" + body.slice(at) + tail;\n      }\n      return { text };",
    "        text = body.slice(0, at) + \"\\n\" + vn + \"\\n\" + body.slice(at) + tail;\n      }\n"
    "      // Alpha: time, HP and MP, hunger, money, quests and the story so far, in one line\n"
    "      const an = alphaNote();\n"
    "      if (an) {\n"
    "        const body = text.replace(/\\s+$/, \"\"), tail = text.slice(body.length);\n"
    "        const i = body.lastIndexOf(\"\\n\");\n"
    "        const at = i > 0 && body.length - i <= TRACK.noteWindow ? i : body.length;\n"
    "        text = body.slice(0, at) + \"\\n\" + an + \"\\n\" + body.slice(at) + tail;\n"
    "      }\n"
    "      return { text };", "alpha note")
rep("    T().codexNew = 0;\n    T().forgeNew = 0;\n", "    T().codexNew = 0;\n    T().forgeNew = 0;\n    alphaS().questsNew = 0;\n", "quests per update")
rep("    // The AI can only write about a dozen tags per update",
    "    alphaGroups(G);\n    // The AI can only write about a dozen tags per update", "alpha groups")
rep('["world", "codex", "forge", "mind", "mastery", "valor"].filter(k => G[k])',
    '["world", "codex", "forge", "mind", "mastery", "valor", "soul", "saga"].filter(k => G[k])', "engine pool")
rep("    const chosen = pickEngines(", "    // Chronicle: a chapter is due, so this update writes it instead of the side engines\n    let chosen = G.chronicle ? [\"chronicle\"] : pickEngines(", "chronicle chosen")
# Alpha: a long update task makes the AI write story instead of tags (hard test, 23 Dec 2026): over budget,
# the second side engine waits (and goes first next time)
rep('    log("Tracker: this update covers " + ["scene", ...chosen, "status"]',
    '    const taskSize = c => [G.scene, G.chrono, ...c.map(k => G[k]), G.status].filter(Boolean).join(". ").length + 1000;\n'
    '    while (chosen.length > 1 && taskSize(chosen) > ALPHA.taskBudget) { const k = chosen.pop(); (T().engineLast = T().engineLast || {})[k] = 0; }\n'
    '    log("Tracker: this update covers " + ["scene", ...chosen, "status"]', "task budget")
# fair turns for many side engines: cards named in the story count, but only up to a point; waiting counts for more
rep("    for (const t of cardsOf(k)) if (low.includes(t)) sc += 2;",
    "    let named = 0;\n    for (const t of cardsOf(k)) if (low.includes(t)) named++;\n    sc += Math.min(4, named * 2);              // Alpha: one much-mentioned card no longer wins every update", "card bonus cap")
rep("    sc += Math.min(4, now - (last[k] || 0));                   // waited longer -> more likely",
    "    sc += Math.min(8, 2 * (now - (last[k] || 0)));             // waited longer -> more likely (Alpha: up to 8, with more side engines)", "wait bonus")
rep("      if ((near.match(ENGINE_HINTS[k]) || []).length) sc += 3;",
    "      if ((near.match(ENGINE_HINTS[k]) || []).length && newBonus < 6) { sc += 3; newBonus += 3; }   // Alpha: at most 6 from new names", "new names cap")
rep("    let named = 0;", "    let named = 0, newBonus = 0;", "new names var")
rep("    score[k] = sc;", "    score[k] = sc + alphaBoost(k, low);   // Alpha: a quest offered, a fight", "alpha boost")
# a companion who was there from the start joins the party too
rep('"Scene|join|NAME (only for someone who has just joined the player)',
    '"Scene|join|NAME (someone travelling with the player who is not in the party yet)', "join wording")
rep("    const parts = [G.scene, ...chosen.map(k => G[k]), G.status]", "    const parts = [G.scene, G.chrono, ...chosen.map(k => G[k]), G.status]", "parts")
rep("    // prime the reply so the AI starts writing tags straight away",
    "    task += alphaNeeds();\n    if (chosen.includes(\"soul\")) task += alphaSoulNeeds();\n"
    "    // prime the reply so the AI starts writing tags straight away", "alpha needs")
rep("  mastery: /\\b(learn|",
    "  soul: /\\b(wound|wounded|hurt|bleed|bleeding|heal|healed|healing|potion|mana|exhausted|hit|hits|struck|damage|damaged|armou?r|shield|parry|block)\\b/g,\n"
    "  saga: /\\b(quest|task|job|mission|contract|bounty|errand|reward|promise|promised|deal|asks? you|asked you|help me|find|retrieve|deliver|rescue)\\b/g,\n"
    "  mastery: /\\b(learn|", "hints")
rep('    : k === "valor" ? isMoveCard(c)\n',
    '    : k === "valor" ? isMoveCard(c)\n'
    '    : k === "saga" ? isQuestCard(c)\n'
    '    : k === "soul" ? isCharCard(c) && /\\[Soul\\]/.test(c.entry || "")\n', "cards of")

# ---- Output ----
rep('    } else if (trackerTurn) return { text: "\\u200B" };   // tracker turn: show nothing in the story',
    '    } else if (trackerTurn) { alphaS().undo = null; alphaUpkeep(); return { text: "\\u200B" }; }   // tracker turn: show nothing in the story', "output tracker")
rep('      T().pendingCheck = true;\n    } else if',
    '      T().pendingCheck = true;\n      alphaS().undo = null;                         // Alpha: a Guide turn is not undone by Retry\n    } else if', "output guide")
rep("    if (engineOn(\"valor\")) countUses(namedMoves(text));",
    "    if (engineOn(\"valor\")) countUses(namedMoves(text));\n"
    "    alphaCues(text);                               // Alpha: time passing, meals and sleep, money changing hands\n"
    "    if (alphaS().undo) alphaS().undo.turn = currentTurn();\n"
    "    alphaUpkeep();", "output cues")

lib = box["s"]
os.makedirs("alpha/tests", exist_ok=True)
open("alpha/library.js", "w").write(lib)
for hook, fn in (("input", "TrackerInput"), ("context", "TrackerContext"), ("output", "TrackerOutput")):
    open("alpha/%s.js" % hook, "w").write("// Genesis Alpha\nconst modifier = (text) => %s(text);\nmodifier(text);\n" % fn)
print("built alpha", ALPHA_VERSION, "from beta", ver, len(lib))
