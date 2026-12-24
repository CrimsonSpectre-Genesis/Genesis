
  /* ---------------- settings ---------------- */
  const LEVELS = ["gritty", "brutal", "graphic"];
  const normIntensity = v => { const s = lc(v); return /grit|mild|low|soft/.test(s) ? "gritty" : /graph|gore|full|max|extreme|unrated/.test(s) ? "graphic" : /brut|heavy|medium|hard/.test(s) ? "brutal" : ""; };
  const normStyle = v => { const s = lc(v); return /cine|mk|mortal|spect|over|epic|fantas/.test(s) ? "cinematic" : /real|clinic|ground|gritty/.test(s) ? "realistic" : ""; };
  const normDeaths = v => { const s = lc(v); return /protect|never|safe|off/.test(s) ? "protected" : /story|decide|on|allow|yes/.test(s) ? "story decides" : ""; };

  function writeSwitch(card, S, status) {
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
      on: readOnOff(entry, "Carnage Engine", false),
      mature: readOnOff(entry, "Mature rating confirmed", false),
      lasting: readOnOff(entry, "Lasting wounds", true),
      aftermath: readOnOff(entry, "Aftermath", true),
      intensity: pick("Intensity", normIntensity, CFG.intensity),
      style: pick("Style", normStyle, CFG.style),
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
      "Settings (on, Mature rating, Intensity, Style, Lasting wounds, Aftermath, Named deaths) are on the \"Carnage Engine\" card." ] };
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
        notes.push(DEATHS[S.deaths] + " " + SAFE);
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
