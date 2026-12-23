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
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from valor_patch import add_valor
s = add_valor(s, valor)

import os
os.makedirs("standalones/valor", exist_ok=True)
open("standalones/valor/library.js", "w").write(s)
for hook in ("input", "context", "output"):
    src_hook = open("standalones/mastery/%s.js" % hook).read()
    open("standalones/valor/%s.js" % hook, "w").write(src_hook)
print("built valor", ver, len(s))
