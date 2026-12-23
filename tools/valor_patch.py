# Adds the Valor Engine to a Genesis build (used by build_valor.py and build_dark.py).
import os
def add_valor(s, valor):
    box = {"s": s}
    def rep(old, new):
        assert box["s"].count(old) == 1, ("not found once", old[:80])
        box["s"] = box["s"].replace(old, new)
    body = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "valor_patch_body.py")).read()
    exec(body,  # the body changes the build only through rep()
          {"rep": rep, "valor": valor, "s": s, "__builtins__": __builtins__})
    return box["s"]
