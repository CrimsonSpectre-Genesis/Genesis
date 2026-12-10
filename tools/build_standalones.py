# Builds each standalone (Genesis Core + one engine) from beta/library.js.
# Run from the repo root: python3 tools/build_standalones.py
import re
NAMES = {"character": "CHARACTER", "world": "WORLD", "mind": "MIND", "codex": "CODEX", "forge": "FORGE", "mastery": "MASTERY"}
src = open("beta/library.js").read()
ver = re.search(r"GENESIS BETA (\d+(?:\.\d+)+)", src).group(1)
for key, NAME in NAMES.items():
    s = src
    def rep(old, new):
        global s
        assert s.count(old) == 1, old[:60]; s = s.replace(old, new)
    rep(re.search(r"   GENESIS BETA [^\n]*\n", s).group(0),
        "   %s ENGINE : GENESIS %s  (Genesis Core + %s Engine; built from Genesis Beta %s)\n" % (NAME, ver, NAME.title(), ver))
    rep("const ENGINES = [", "const ENGINES_ALL = [")
    old = "function readOnOff(entry, label, fallback) {"
    rep(old, '// STANDALONE: this script is Genesis Core plus one engine only ("" = every engine)\n'
             'const STANDALONE = "%s";\n'
             'const ENGINES = ENGINES_ALL.filter(g => !STANDALONE || g.key === STANDALONE).map(g => STANDALONE ? Object.assign({}, g, { on: true }) : g);\n\n' % key + old)
    rep('let e = "Genesis Engine\\nTurn each engine on or off below', 'let e = "Genesis Engine\\nTurn the engine on or off below')
    rep("    const P = {};", "    for (const g of ENGINES_ALL) if (!(g.key in S)) S[g.key] = false;   // engines not in this script stay off\n    const P = {};")
    open("standalones/%s/library.js" % key, "w").write(s)
    print("built", key, ver, len(s))
