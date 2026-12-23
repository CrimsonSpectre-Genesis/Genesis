# Builds Genesis Beta: Dark Edition (dark/): Genesis Beta (all six engines) + Valor Engine +
# Carnage Engine + Nightmare Engine in one script, with one "Dark Edition Settings" card and one
# "Dark Edition Commands" card. No Ember.
# Run from the repo root: python3 tools/build_dark.py  (after build_carnage.py and build_nightmare.py)
import re, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from valor_patch import add_valor

beta = open("beta/library.js").read()
valor = open("engines/valor/valor.js").read()
carnage = open("addons/carnage/library.js").read()
nightmare = open("addons/nightmare/library.js").read()
ver = re.search(r"GENESIS BETA (\d+(?:\.\d+)+)", beta).group(1)
c_ver = re.search(r"CARNAGE ENGINE (\d+(?:\.\d+)+)", carnage).group(1)
n_ver = re.search(r"NIGHTMARE ENGINE (\d+(?:\.\d+)+)", nightmare).group(1)


def patch(s, old, new, name):
    assert s.count(old) == 1, (name, "not found once", old[:90])
    return s.replace(old, new)


# ---------------- Genesis Beta + Valor ----------------
g = beta
g = patch(g, re.search(r"   GENESIS BETA [^\n]*\n", g).group(0),
          "   GENESIS BETA: DARK EDITION %s  (Genesis Core + Character, World, Mind, Codex, Forge, Mastery and\n"
          "   Valor Engines, with Carnage %s and Nightmare %s built in; from Genesis Beta %s)\n"
          "   Dark Edition: one script for dark stories. Valor's named moves, Carnage's violence and wounds,\n"
          "   Nightmare's dread, fear and grief. Every switch is on the \"Dark Edition Settings\" card and\n"
          "   every command on the \"Dark Edition Commands\" card.\n" % (ver, c_ver, n_ver, ver), "genesis header")
g = add_valor(g, valor)
g = patch(g, 'const SWITCH = { title: "Genesis Engine", type: "settings", keys: "\\u2699script-switches\\u2699" };',
          'const SWITCH = { title: "Dark Edition Settings", type: "settings", keys: "\\u2699script-switches\\u2699" };', "switch title")
g = patch(g, 'const CMDS = { title: "Genesis Commands", type: "settings", keys: "\\u2699genesis-commands\\u2699" };',
          'const CMDS = { title: "Dark Edition Commands", type: "settings", keys: "\\u2699genesis-commands\\u2699" };', "commands title")
g = patch(g, 'let e = "Genesis Commands - for reference only, this card never affects your story.\\nType a command in Story, Do or Say mode.";',
          'let e = "Dark Edition Commands - for reference only, this card never affects your story.\\nType a command in Story, Do or Say mode. Every switch is on the \\"Dark Edition Settings\\" card.";', "commands header")

# the one settings card: Genesis writes it; Carnage and Nightmare keep their own lines on it up to date
old_writer = g[g.index("function writeSwitchCard(card, S) {"):g.index("function ScriptSwitches() {")]
new_writer = r'''// Dark Edition: one card for every switch. Genesis writes it each turn and keeps whatever values the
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

'''
g = g.replace(old_writer, new_writer)

# ---------------- Carnage ----------------
c = carnage
c = patch(c, 'const SWITCH = { title: "Carnage Engine", type: "settings", keys: GEAR + "carnage-switch" + GEAR };',
          'const SWITCH = { title: "Dark Edition Settings", type: "settings", keys: GEAR + "script-switches" + GEAR };   // Dark Edition: the shared card', "carnage switch")
c = patch(c, "  function writeSwitch(card, S, status) {\n",
          "  // Dark Edition: only Carnage's own lines on the shared card change\n"
          "  function setLine(entry, label, value) {\n"
          "    const re = new RegExp(\"^(\\\\s*\" + esc(label) + \"\\\\s*:)[^\\\\n]*$\", \"mi\");\n"
          "    return re.test(entry) ? entry.replace(re, \"$1 \" + value) : entry;\n"
          "  }\n"
          "  function writeSwitch(card, S, status) {\n"
          "    let d = card.entry || \"\";\n"
          "    d = setLine(d, \"Carnage intensity\", S.intensity);\n"
          "    d = setLine(d, \"Carnage style\", S.style);\n"
          "    d = setLine(d, \"Carnage status\", status);\n"
          "    if (card.entry !== d) card.entry = d;\n"
          "    return;\n", "carnage writeSwitch")
c = patch(c, 'on: readOnOff(entry, "Carnage Engine", false),', 'on: readOnOff(entry, "Carnage Engine", true),', "carnage default on")
c = patch(c, 'intensity: pick("Intensity", normIntensity, CFG.intensity),', 'intensity: pick("Carnage intensity", normIntensity, CFG.intensity),', "carnage intensity label")
c = patch(c, 'style: pick("Style", normStyle, CFG.style),', 'style: pick("Carnage style", normStyle, CFG.style),', "carnage style label")
c = patch(c, 'are on the \\"Carnage Engine\\" card." ] };', 'are on the \\"Dark Edition Settings\\" card." ] };', "carnage commands line")
# who may die now: a scenario's own script can name the characters allowed to die in this part of the story
c = patch(c, "        notes.push(DEATHS[S.deaths] + \" \" + SAFE);",
          "        const mayDie = ((state.darkEdition && state.darkEdition.mayDie) || []).filter(n => n && hasName(recent, n.split(/\\s+/)[0]));\n"
          "        notes.push((S.deaths === \"protected\" && mayDie.length ?\n"
          "          \"Named characters and the party can be badly hurt but are never killed, except \" + mayDie.join(\" and \") + \": \" +\n"
          "          (mayDie.length > 1 ? \"they\" : \"this one\") + \" may die here, when the moment comes.\" : DEATHS[S.deaths]) + \" \" + SAFE);", "carnage mayDie")

# ---------------- Nightmare ----------------
n = patch(nightmare, "  const DARK = false;", "  const DARK = true;", "nightmare dark flag")

lib = g.rstrip() + "\n\n" + c.rstrip() + "\n\n" + n.rstrip() + "\n"
os.makedirs("dark", exist_ok=True)
open("dark/library.js", "w").write(lib)

HOOKS = {
    "input": ("TrackerInput", "Carnage.Input", "Nightmare.Input"),
    "context": ("TrackerContext", "Carnage.Context", "Nightmare.Context"),
    # Nightmare reads its tags before Carnage hides a shared update turn
    "output": ("TrackerOutput", "Nightmare.Output", "Carnage.Output"),
}
for hook, fns in HOOKS.items():
    # a scenario's own script talks to Dark Edition through invisible markers in the text it hands on
    # (AI Dungeon gives every script its own state): \u2063de:pause\u2063 and \u2063de:maydie=Name|Name\u2063
    pre = ("  state.darkEdition = state.darkEdition || {};\n"
           "  const deFlags = [];\n"
           "  text = String(text == null ? \"\" : text).replace(/\\u2063de:([^\\u2063]*)\\u2063\\n?/g, (m, f) => { deFlags.push(f); return \"\"; });\n")
    if hook == "context":
        pre += ("  state.darkEdition.pause = deFlags.includes(\"pause\");\n"
                "  const deDie = deFlags.find(f => f.indexOf(\"maydie=\") === 0);\n"
                "  state.darkEdition.mayDie = deDie ? deDie.slice(7).split(\"|\").filter(Boolean) : [];\n")
    pause_test = "deFlags.includes(\"pause\") || state.darkEdition.pause" if hook != "input" else "deFlags.includes(\"pause\")"
    pre += ("  if (" + pause_test + ") {   // an ending (or anything the scenario wants left alone): no hidden turn, text untouched\n"
            "    if (state.autoTracker) state.autoTracker.trackerTurn = false;\n"
            "    if (state.carnage) state.carnage.carnageTurn = false;\n"
            "    if (state.nightmare) state.nightmare.nightmareTurn = false;\n"
            "    state.darkEdition.hiddenTurn = false;\n"
            "    return { text };\n"
            "  }\n")
    post = ""
    if hook == "context":
        post = ("  // one flag for a scenario's own script: is this a hidden update turn?\n"
                "  state.darkEdition = state.darkEdition || {};\n"
                "  state.darkEdition.hiddenTurn = !!((state.autoTracker && state.autoTracker.trackerTurn) ||\n"
                "    (state.carnage && state.carnage.carnageTurn) || (state.nightmare && state.nightmare.nightmareTurn));\n")
    if hook == "output":
        post = "  if (state.darkEdition) state.darkEdition.hiddenTurn = false;\n"
    js = ("// Genesis Beta: Dark Edition\n"
          "const modifier = (text) => {\n" + pre +
          "  for (const f of [" + ", ".join(fns) + "]) {\n"
          "    const r = f(text);\n"
          "    if (r && r.stop) return r;\n"
          "    if (r && typeof r.text === \"string\") text = r.text;\n"
          "  }\n" + post +
          "  return { text };\n"
          "};\n"
          "modifier(text);\n")
    open("dark/%s.js" % hook, "w").write(js)
print("built dark edition", ver, len(lib))
