# Builds addons/nightmare/library.js from its own parts plus Ember's age check and card helpers
# (copied, so Ember, Carnage and Nightmare judge "under 18" exactly the same way).
# Run from the repo root: python3 tools/build_nightmare.py
ember = open("addons/ember/library.js").read()
start = ember.index("  /* ---------------- safeguards: who counts as under 18")
end = ember.index("  function writeSwitch(card, S, status) {")
shared = ember[start:end]
out = open("addons/nightmare/src/head.js").read() + shared + open("addons/nightmare/src/tail.js").read()
open("addons/nightmare/library.js", "w").write(out)
for hook, fn in (("input", "Input"), ("context", "Context"), ("output", "Output")):
    open("addons/nightmare/%s.js" % hook, "w").write("const modifier = (text) => Nightmare.%s(text);\nmodifier(text);\n" % fn)
print("built nightmare", len(out))
