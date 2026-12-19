# Builds addons/carnage/library.js from its own parts plus Ember's age check and card helpers
# (copied, so the two add-ons judge "under 18" exactly the same way).
# Run from the repo root: python3 tools/build_carnage.py
import re
ember = open("addons/ember/library.js").read()
start = ember.index("  /* ---------------- safeguards: who counts as under 18")
end = ember.index("  function writeSwitch(card, S, status) {")
shared = ember[start:end]
out = open("addons/carnage/src/head.js").read() + shared + open("addons/carnage/src/tail.js").read()
open("addons/carnage/library.js", "w").write(out)
for hook, fn in (("input", "Input"), ("context", "Context"), ("output", "Output")):
    open("addons/carnage/%s.js" % hook, "w").write("const modifier = (text) => Carnage.%s(text);\nmodifier(text);\n" % fn)
print("built carnage", len(out))
