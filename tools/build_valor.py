# Builds Valor Engine : Genesis (Genesis Core + Valor Engine) from beta/library.js
# and engines/valor/valor.js. Genesis Beta itself does not include Valor (it is planned
# for Genesis Alpha), so the engine is added here, to a copy of the core only.
# Run from the repo root: python3 tools/build_valor.py
import re

src = open("beta/library.js").read()
valor = open("engines/valor/valor.js").read()
ver = re.search(r"GENESIS BETA (\d+(?:\.\d+)+)", src).group(1)
s = src


def rep(old, new):
    global s
    assert s.count(old) == 1, ("not found once", old[:80])
    s = s.replace(old, new)


# ---- the same standalone steps as tools/build_standalones.py ----
rep(re.search(r"   GENESIS BETA [^\n]*\n", s).group(0),
    "   VALOR ENGINE : GENESIS %s  (Genesis Core + Valor Engine; built from Genesis Beta %s)\n"
    "   Valor Engine: named signature moves, combos and tag-team moves for the player and\n"
    "   every character, each with its own story card. See the VALOR ENGINE section below.\n" % (ver, ver))
rep("const ENGINES = [", "const ENGINES_ALL = [")
old = "function readOnOff(entry, label, fallback) {"
rep(old, '// STANDALONE: this script is Genesis Core plus one engine only ("" = every engine)\n'
         'const STANDALONE = "valor";\n'
         'const ENGINES = ENGINES_ALL.filter(g => !STANDALONE || g.key === STANDALONE).map(g => STANDALONE ? Object.assign({}, g, { on: true }) : g);\n\n' + old)
rep('let e = "Genesis Engine\\nTurn each engine on or off below', 'let e = "Genesis Engine\\nTurn the engine on or off below')
rep("    const P = {};", "    for (const g of ENGINES_ALL) if (!(g.key in S)) S[g.key] = false;   // engines not in this script stay off\n    const P = {};")

# ---- Valor Engine ----
# the engine itself, before the switches
rep("/* ======================= GENESIS ENGINE SWITCHES ======================= */",
    valor.rstrip() + "\n\n/* ======================= GENESIS ENGINE SWITCHES ======================= */")
# a [Valor] section on character and move cards
rep('const SECTIONS = ["[Status]", "[Mind]", "[Mastery]", "[World]", "[Codex]", "[Forge]"];',
    'const SECTIONS = ["[Status]", "[Mind]", "[Mastery]", "[World]", "[Codex]", "[Forge]", "[Valor]"];')
# tag fields
rep('  skill: "mastery", magic: "mastery", power: "mastery" };',
    '  skill: "mastery", magic: "mastery", power: "mastery",\n'
    '  signature: "valor", combo: "valor", tag: "valor", look: "valor" };')
rep('talent: "ability", talents: "ability" };',
    'talent: "ability", talents: "ability",\n  "tag-team": "tag", tagteam: "tag", sig: "signature", looks: "look" };')
rep("mind|minds|mastery|status|character)$/i;", "mind|minds|mastery|valor|moves?|status|character)$/i;")
rep("|FACT|SHORT DESCRIPTION|DESCRIPTION)\\b/", "|FACT|SHORT DESCRIPTION|DESCRIPTION|MOVE|STEP|PARTNER|WHAT IT LOOKS LIKE)\\b/")
rep('  if (engine === "mastery") { for (const n of splitNames(rawName)) updateMastery(n, key, op, value); return; }',
    '  if (engine === "mastery") { for (const n of splitNames(rawName)) updateMastery(n, key, op, value); return; }\n'
    '  if (engine === "valor") { valorTag(rawName, key, value); return; }')
# switch card: the engine and its two sub-switches
rep('Each part has its own switch below." },\n];',
    'Each part has its own switch below." },\n'
    '  { key: "valor",     label: "Valor Engine",     on: true,\n'
    '    about: "Named signature moves, combos and tag-team moves for you and every character, each with its own card, so the AI writes them the same way every time. '
    'The AI suggests moves it sees on the \\"Valor Suggestions\\" card; you confirm them. Move suggestions: the AI suggests moves. NPC moves: moves for other characters too, not only yours." },\n];')
rep('    if (g.parts) for (const p of MASTERY) e += "\\n" + p.label + ": " + ((T().masteryParts || {})[p.key] === false ? "off" : "on");',
    '    if (g.parts) for (const p of MASTERY) e += "\\n" + p.label + ": " + ((T().masteryParts || {})[p.key] === false ? "off" : "on");\n'
    '    if (g.key === "valor") for (const p of VALOR.parts) e += "\\n" + p.label + ": " + ((T().valorParts || {})[p.key] === false ? "off" : "on");')
rep("    T().masteryParts = P;",
    "    T().masteryParts = P;\n"
    "    const V = {};\n"
    "    for (const p of VALOR.parts) V[p.key] = readOnOff(card.entry, p.label, true);\n"
    "    T().valorParts = V;")
# Genesis Commands card
rep('    "A new level replaces the old one: skill+ | lockpicking (master)" ] },',
    '    "A new level replaces the old one: skill+ | lockpicking (master)" ] },\n'
    '  { key: "valor", title: "Valor Engine", lines: [\n'
    '    "/move Kai | signature | Dragon\'s Wrath | a blazing uppercut",\n'
    '    "/move Kai | combo | Twin Fang | Dragon Fang > spin kick > Dragon\'s Wrath",\n'
    '    "/move Kai | tag | Storm Pincer | Mara | they strike from both sides",\n'
    '    "/move You | signature | Starfall | ... - a move of your own",\n'
    '    "/unmove Kai | Twin Fang - remove a move (or delete its card)",\n'
    '    "/valor yes 1   /valor no 1   /valor yes all - answer the Valor Suggestions card",\n'
    '    "Change a move by editing the [Valor] lines on its card. Add a name to a character\'s Moves line to give them a new move." ] },')
# typed commands
rep(r'const END = "(?=\\s*\\/(?:track|untrack|retrack|update|check)\\b|\\n|$)";',
    r'const END = "(?=\\s*\\/(?:track|untrack|retrack|update|check|move|unmove|valor)\\b|\\n|$)";')
rep("    T().joinedNow = [];\n    T().typing = true;",
    r'''    if (engineOn("valor")) {
      text = text.replace(new RegExp("\\/unmove\\s+([^\\n]+?)" + END, "gi"), (_, a) => { found = true; valorCommand("unmove", a); return ""; });
      text = text.replace(new RegExp("\\/move\\s+([^\\n]+?)" + END, "gi"), (_, a) => { found = true; valorCommand("move", a); return ""; });
      text = text.replace(new RegExp("\\/valor\\s+([^\\n]+?)" + END, "gi"), (_, a) => { found = true; valorCommand("valor", a); return ""; });
    }
    T().joinedNow = [];
    T().typing = true;''')
rep("    if (!found) { followMove(original); return { text: original }; }",
    "    if (engineOn(\"valor\")) {                       // a move named in the player's action: the AI is reminded how it goes\n"
    "      const named = namedMoves(text);\n"
    "      T().valorNamed = named.map(c => c.title);\n"
    "      countUses(named);\n"
    "    }\n"
    "    if (!found) { followMove(original); return { text: original }; }")
# which engine the update covers
rep("  mastery: /\\b(learn|",
    "  valor: /\\b(move|moves|technique|techniques|signature|combo|combination|strike|strikes|unleash|unleashes|unleashed|finisher|special attack|tag-team|in unison|together they|stance|kata)\\b/g,\n"
    "  mastery: /\\b(learn|")
rep('    : k === "mastery" ? isCharCard(c) && /\\[Mastery\\]/.test(c.entry || "")',
    '    : k === "valor" ? isMoveCard(c)\n'
    '    : k === "mastery" ? isCharCard(c) && /\\[Mastery\\]/.test(c.entry || "")')
# context: the player's name, the move note on story turns, and the update task
rep("    if (engineOn(\"character\")) setupPlayerFromPlotEssentials(text);",
    "    if (engineOn(\"character\")) setupPlayerFromPlotEssentials(text);\n"
    "    if (engineOn(\"valor\")) valorReadPlayer(text);")
rep("        text = body.slice(0, at) + note + body.slice(at) + tail;\n      }\n      return { text };",
    "        text = body.slice(0, at) + note + body.slice(at) + tail;\n      }\n"
    "      // Valor: a move named in the player's action -> how it goes, just before the latest paragraph\n"
    "      const vn = engineOn(\"valor\") ? valorNote((T().valorNamed || []).map(n => findMoveCard(n)).filter(Boolean)) : \"\";\n"
    "      T().valorNamed = [];\n"
    "      if (vn) {\n"
    "        const body = text.replace(/\\s+$/, \"\"), tail = text.slice(body.length);\n"
    "        const i = body.lastIndexOf(\"\\n\");\n"
    "        const at = i > 0 && body.length - i <= TRACK.noteWindow ? i : body.length;\n"
    "        text = body.slice(0, at) + \"\\n\" + vn + \"\\n\" + body.slice(at) + tail;\n"
    "      }\n"
    "      return { text };")
rep("    T().trackerTurn = true;\n    T().lastCheckTurn = currentTurn();",
    "    T().trackerTurn = true;\n    T().lastCheckTurn = currentTurn();\n    T().valorNamed = [];")
rep('      ", NAME|" + MASTERY.find(p => masteryPartOn(p.key)).key + "-|NAME OF IT (lost or forgotten). LEVEL is one word: novice, skilled, adept or master";',
    '      ", NAME|" + MASTERY.find(p => masteryPartOn(p.key)).key + "-|NAME OF IT (lost or forgotten). LEVEL is one word: novice, skilled, adept or master";\n'
    '    if (engineOn("valor")) {\n'
    '      const vs = [];\n'
    '      if (valorPartOn("suggest")) vs.push("moves (only NAMED special moves the story shows someone using or inventing, like Dragon\'s Wrath; never ordinary punches, kicks or sword swings" +\n'
    '        (valorPartOn("npc") ? "; the player too, as You" : "; only the player\'s own moves, as You") +\n'
    '        "): NAME|signature|MOVE: WHAT IT LOOKS LIKE, NAME|combo|MOVE: STEP > STEP > STEP (a named chain of moves), " +\n'
    '        "NAME|tag|MOVE with PARTNER: WHAT IT LOOKS LIKE (a named move two people do together)");\n'
    '      if (movesToDescribe().length) vs.push("MOVE|look|WHAT IT LOOKS LIKE (for each move listed below as not described yet)");\n'
    '      if (vs.length) G.valor = vs.join(", ") + ". Example: @@Kai|signature|Dragon\'s Wrath: a blazing uppercut wreathed in fire@@ " +\n'
    '        "Each value is a short phrase of under 15 words, never story text; if there is nothing new, write no tags";\n'
    '    }')
rep('["world", "codex", "forge", "mind", "mastery"].filter(k => G[k])',
    '["world", "codex", "forge", "mind", "mastery", "valor"].filter(k => G[k])')
rep("        needM.forEach(n => { asked[lc(n)] = (asked[lc(n)] || 0) + 1; });\n      }\n    }",
    "        needM.forEach(n => { asked[lc(n)] = (asked[lc(n)] || 0) + 1; });\n      }\n    }\n"
    "    if (chosen.includes(\"valor\")) {\n"
    "      T().valorNewNow = 0;\n"
    "      const needV = movesToDescribe();\n"
    "      if (needV.length) {\n"
    "        task += \"These moves are not described yet (write a look tag for each, from the story or what fits who uses it): \" +\n"
    "          needV.map(c => c.title + \" (\" + moveHeader(readMove(c)).replace(/^[^:]*:\\s*/, \"\").replace(/\\.$/, \"\") + \")\").join(\"; \") + \".\\n\";\n"
    "        const va = (T().valorAsked = T().valorAsked || {});\n"
    "        needV.forEach(c => { va[lc(c.title)] = (va[lc(c.title)] || 0) + 1; });\n"
    "      }\n"
    "    }")
# output: moves the AI wrote are counted; Genesis Core keeps the Valor cards tidy
rep("    followMove(text);                              // 1.2.2: the scene follows you between updates",
    "    followMove(text);                              // 1.2.2: the scene follows you between updates\n"
    "    if (engineOn(\"valor\")) countUses(namedMoves(text));")
rep('    if (asked && !T().glogDirty) genesisLog("full check done, nothing needed fixing");\n  }\n  writeLogCard();',
    '    if (asked && !T().glogDirty) genesisLog("full check done, nothing needed fixing");\n  }\n  if (engineOn("valor")) valorUpkeep();\n  writeLogCard();')

# update replies: a tag the AI left open at the end of a line still counts, the reply is
# logged for checking, and an update that only looked for new moves may find none (not a failure)
rep('    if (trackerTurn) text = (T().trackerPrimer || "@@") + text;   // re-attach the primer',
    r'''    if (trackerTurn) text = (T().trackerPrimer || "@@") + text;   // re-attach the primer
    if (trackerTurn) {
      log("Tracker: update reply: " + text.slice(0, 300).replace(/\n/g, " / "));
      text = text.replace(/(^|\n)@@([^|@\n]+)\|([^|@\n]+)\|\s*@{0,2}\s*\2\s*\|\s*\3\s*\|/, "$1@@$2|$3|");     // the AI repeated the primer
      text = text.split("\n").map(l => {
        const opens = (l.match(/@@/g) || []).length;
        if (opens % 2 === 1 && /@@[^@]*\|[^@]*\|[^@]+$/.test(l)) return l.replace(/\s*$/, "@@");                 // "@@Kai|signature|Wrath: ..." left open
        if (!opens && /^\s*[A-Z][^|@\n]{0,60}\|\s*[a-z+-]{2,15}\s*\|[^@\n]+$/.test(l)) return "@@" + l.trim() + "@@";  // "Kai|signature|..." with no @@ at all
        return l;
      }).join("\n");
    }''')
rep("      if (real >= 1) { T().retryCheck = false;",
    "      if (real >= 1 || T().valorOnlyUpdate) { T().retryCheck = false;")
# the update primer: a move that needs describing gets its tag started
rep("    T().trackerPrimer = primer;",
    r'''    T().valorOnlyUpdate = chosen.length === 1 && chosen[0] === "valor" && !G.scene && !G.status && !T().valorLookAsked;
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
    T().trackerPrimer = primer;''')
rep('    const primer = engineOn("character")', '    let primer = engineOn("character")')
rep("        needV.forEach(c => { va[lc(c.title)] = (va[lc(c.title)] || 0) + 1; });\n",
    "        needV.forEach(c => { va[lc(c.title)] = (va[lc(c.title)] || 0) + 1; });\n"
    "        T().valorLookAsked = true;\n"
    "        T().valorLookFirst = needV[0].title;\n")

import os
os.makedirs("standalones/valor", exist_ok=True)
open("standalones/valor/library.js", "w").write(s)
for hook in ("input", "context", "output"):
    src_hook = open("standalones/mastery/%s.js" % hook).read()
    open("standalones/valor/%s.js" % hook, "w").write(src_hook)
print("built valor", ver, len(s))
