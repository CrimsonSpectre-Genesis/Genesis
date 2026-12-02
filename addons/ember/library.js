/* ==================================================================
   EMBER ENGINE 1.0  -  a Genesis support script (add-on)
   Follows romance and chemistry between ADULT characters (18+).
   For scenarios rated Mature or Unrated only.

   Ember needs a Genesis script (Genesis Beta, or any Genesis
   standalone such as Character Engine : Genesis). On its own it
   does nothing.

   How to install (scenario owner):
   1. Add your Genesis script to the scenario
      (Scripts tab -> + Add Script).
   2. Add Ember Engine the same way, so it sits BELOW Genesis in
      the run order.
   3. In the story, open the "Ember Engine" card and set:
        Ember Engine: on
        Mature rating confirmed: yes   (only if the scenario is rated
                                        Mature or Unrated and every
                                        player is 18 or older)

   What it does:
   - Keeps an "Ember Hearts" card for adult characters in a romance:
     Nature, Romance, Spark, Curious about, Limits, Secrets.
     You can edit it; Ember keeps your changes.
   - Characters keep their own nature: shy ones take it slow, while
     free-spirited or scandalous ones may flirt openly, juggle several
     romances and keep secret affairs.
   - About every 8 turns while romance is in the story, on a Continue,
     Ember spends one hidden turn updating the hearts (shows nothing).
   - Type /ember to update the hearts now.
   - Mishaps (optional): at the most heated moments, something
     awkward and funny may get in the way.

   Safeguards (always on, cannot be switched off):
   - Characters who are, or seem, under 18 never get a heart, and the
     AI is told to keep them out of romance and intimacy.
   - If the player character seems under 18, Ember switches itself off.
   - Limits are firm. Things only move forward with clear agreement
     in the story.
   - A script cannot read the scenario's rating, so Ember waits until
     "Mature rating confirmed" is set to yes.
   ================================================================== */

const Ember = (() => {

  const CFG = {
    every: 8,            // turns between heart updates while romance is in the story
    firstAfter: 3,       // first update this soon after romance appears
    recent: 2500,        // characters of recent story Ember looks at
    noteWindow: 1500,    // Ember's note stays within this distance of the end of the context
    sparkFade: 10,       // spark cools one step after this many turns without news
    mishapEvery: 4,      // Mishaps: roll every 4 turns...
    mishapChance: 0.20,  // ...with a 20% chance...
    mishapCooldown: 15,  // ...and at most once every 15 turns
    maxNoteHearts: 3
  };

  const GEAR = "\u2699";
  const SWITCH = { title: "Ember Engine", type: "settings", keys: GEAR + "ember-switch" + GEAR };
  const HEARTS = { title: "Ember Hearts", type: "settings", keys: GEAR + "ember-hearts" + GEAR };
  const GENESIS_KEYS = [GEAR + "script-switches" + GEAR, GEAR + "genesis-log" + GEAR];
  const CHAR_TYPES = ["character", "npc", "companion"];
  const ZW = "\u200B";

  const E = () => (state.ember = state.ember || {});
  const lc = s => (s || "").toString().trim().toLowerCase();
  const turn = () => (info && typeof info.actionCount === "number") ? info.actionCount : 0;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hasName = (text, name) => !!name && new RegExp("(^|[^\\w])" + esc(name) + "($|[^\\w])", "i").test(text);
  const isYou = s => ["you", "your", "yourself", "me", "i", "player", "the player"].includes(lc(s)) || (!!lc(s) && playerAliases().includes(lc(s)));
  const listOf = s => (s || "").split(/\s*[;,]\s*/).map(x => x.trim()).filter(x => x && !/^(none|nothing|n\/a|-+)$/i.test(x));

  /* ---------------- safeguards: who counts as under 18 ---------------- */
  const MINOR_WORDS = new RegExp("\\b(child|children|kid|kids|kiddo|toddler|infant|baby girl|baby boy|minor|underage|under-age|" +
    "preteen|pre-teen|tween|teen|teenager|teenaged|teenage|adolescent|juvenile|schoolgirl|schoolboy|" +
    "middle[- ]schooler|middle school student|high[- ]schooler|high school student|in high school|in middle school|" +
    "grade[- ]schooler|elementary school|junior high|young girl|young boy|little girl|little boy|" +
    "loli|lolita|shota|jailbait|not yet (an )?adult|not of age|under (the age of )?(18|eighteen))\\b", "i");
  const AGE_PATTERNS = [
    /\b(\d{1,2})\s*(?:-|\s)?\s*(?:years?|yrs?)[- ]?old\b/gi,
    /\bage[ds]?\s*[:=]?\s*(\d{1,2})\b/gi,
    /\b(\d{1,2})\s*(?:yo|y\/o)\b/gi
  ];
  function youngestAge(text) {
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
    if (MINOR_WORDS.test(text)) return true;
    const a = youngestAge(text);
    return a !== null && a < 18;
  }
  // age written by the AI in a tag: true = adult, false = minor, null = unclear
  function ageVerdict(v) {
    const s = lc(v);
    if (looksMinor(s)) return false;
    const n = parseInt(s, 10);
    if (!isNaN(n)) return n >= 18;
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
    return storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && lc(c.title) === n) ||
           storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && (c.keys || "").split(",").map(lc).includes(n));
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
  function writeSwitch(card, S, status) {
    const e =
      "Ember Engine\nA Genesis add-on that follows romance and chemistry between adult characters. Needs a Genesis script. For Mature or Unrated scenarios only.\n\n" +
      "Ember Engine: " + (S.on ? "on" : "off") + "\nTracks attraction, closeness, spark, curiosities and limits for adult characters in a romance.\n\n" +
      "Mature rating confirmed: " + (S.mature ? "yes" : "no") + "\nChange to yes only if this scenario is rated Mature or Unrated and every player is 18 or older. Ember stays asleep until this says yes.\n\n" +
      "Mishaps: " + (S.mishaps ? "on" : "off") + "\nNow and then, at the most heated moment, something awkward and funny gets in the way.\n\n" +
      "Status: " + status;
    if (card.entry !== e) card.entry = e;
  }

  /* ---------------- hearts ---------------- */
  const SPARK = ["cool", "warm", "heated", "burning"];
  const normSpark = v => {
    const s = lc(v);
    if (/burn|peak|intense|passion|fever|wild/.test(s)) return "burning";
    if (/heat|hot|high|rising|aroused|excited/.test(s)) return "heated";
    if (/warm|mild|some|flirt/.test(s)) return "warm";
    if (/cool|cold|none|low|calm|faded/.test(s)) return "cool";
    return SPARK.includes(s) ? s : "";
  };
  const H = () => (E().hearts = E().hearts || {});
  const blocked = () => (E().blocked = E().blocked || []);
  const isBlocked = n => blocked().includes(lc(n));
  function block(name) {
    if (!name || isYou(name)) return;
    if (!isBlocked(name)) blocked().push(lc(name));
    delete H()[lc(name)];
    for (const h of Object.values(H())) if (h.romance) delete h.romance[lc(name)];
  }
  function newHeart(name) {
    return { name: name, nature: "", romance: {}, spark: "cool", sparkTurn: turn(), curious: [], limits: [], secrets: [] };
  }
  const romanceText = h => Object.keys(h.romance || {}).map(k => h.romance[k].who + " (" + h.romance[k].how + ")").join("; ");
  function heartsEntry() {
    let e = "Ember Hearts\nAdult characters (18+) in a romance. Edit freely; Ember keeps your changes. Limits are firm.";
    const list = Object.values(H());
    if (!list.length) e += "\n\n(No hearts yet.)";
    for (const h of list) {
      e += "\n\n" + h.name +
        "\nNature: " + (h.nature || "unknown") +
        "\nRomance: " + (romanceText(h) || "none") +
        "\nSpark: " + (h.spark || "cool") +
        "\nCurious about: " + (h.curious.join(", ") || "none") +
        "\nLimits: " + (h.limits.join(", ") || "none") +
        "\nSecrets: " + (h.secrets.join(", ") || "none");
    }
    if (blocked().length) e += "\n\nNever part of romance (under 18): " + blocked().map(cap).join(", ");
    return e;
  }
  const cap = s => s.replace(/\b\w/g, m => m.toUpperCase());
  function readHeartsCard(entry) {
    const out = {};
    const blocks = (entry || "").split(/\n\s*\n/).slice(1);
    for (const b of blocks) {
      const lines = b.split("\n").map(x => x.trim()).filter(Boolean);
      if (!lines.length || /^(\(|never part of romance)/i.test(lines[0])) continue;
      const name = lines[0].replace(/:$/, "");
      if (/:/.test(name) || isBlocked(name) || isYou(name)) continue;
      const f = {};
      for (const l of lines.slice(1)) { const m = /^([^:]+):\s*(.*)$/.exec(l); if (m) f[lc(m[1])] = m[2].trim(); }
      const h = newHeart(name);
      const old = H()[lc(name)];
      h.nature = /^unknown$/i.test(f.nature || "") ? "" : (f.nature || "");
      for (const part of listOf(f.romance)) {
        const m = /^(.+?)\s*\((.*)\)\s*$/.exec(part);
        const who = m ? m[1].trim() : part, how = m ? m[2].trim() : "";
        if (!isBlocked(who)) h.romance[isYou(who) ? "you" : lc(who)] = { who: isYou(who) ? "You" : who, how: how };
      }
      h.spark = normSpark(f.spark) || "cool";
      h.sparkTurn = old && old.spark === h.spark ? old.sparkTurn : turn();
      h.curious = listOf(f["curious about"]);
      h.limits = listOf(f.limits);
      h.secrets = listOf(f.secrets);
      out[lc(name)] = h;
    }
    return out;
  }
  function tidyHearts() {            // the player is always "You", never a heart of their own
    for (const k of Object.keys(H())) {
      const h = H()[k];
      if (isYou(h.name)) { delete H()[k]; continue; }
      const r = h.romance || {};
      for (const rk of Object.keys(r)) if (rk !== "you" && isYou(r[rk].who)) { r.you = { who: "You", how: r[rk].how }; delete r[rk]; }
    }
  }
  function syncHeartsCard() {
    const card = makeCard(HEARTS, heartsEntry());
    if (!card) return;
    if (E().heartsText && card.entry !== E().heartsText) E().hearts = readHeartsCard(card.entry);   // the player edited it
    tidyHearts();
    const e = heartsEntry();
    if (card.entry !== e) card.entry = e;
    E().heartsText = e;
  }

  /* ---------------- reading the AI's tags ---------------- */
  const TAG = /<<\s*([^|<>\n]+?)\s*\|\s*([^|<>\n]+?)\s*\|\s*([^<>\n]+?)\s*>>/g;
  const FIELD = {
    age: "age", nature: "nature", personality: "nature", style: "nature",
    romance: "romance", rel: "romance", bond: "romance", with: "romance", attraction: "romance", feeling: "romance",
    spark: "spark", heat: "spark", desire: "spark",
    "curious+": "curious+", curious: "curious+", "fantasy+": "curious+", "wants+": "curious+", "curious-": "curious-",
    "limit+": "limit+", limit: "limit+", "limits+": "limit+", "no+": "limit+", "limit-": "limit-", "limits-": "limit-",
    "secret+": "secret+", secret: "secret+", "secret-": "secret-"
  };
  const addTo = (list, v) => { for (const x of listOf(v)) if (!list.some(y => lc(y) === lc(x))) list.push(x); };
  const dropFrom = (list, v) => { const d = listOf(v).map(lc); return list.filter(x => !d.includes(lc(x))); };

  function applyTags(text) {
    const tags = [];
    text.replace(TAG, (_, n, f, v) => { tags.push({ n: n.trim(), f: FIELD[lc(f)] || "", v: v.trim() }); return ""; });
    if (!tags.length) for (const l of text.split("\n")) {   // the AI left out the << >> marks
      const m = /^\s*(?:<<)?\s*([^|<>\n]{1,40}?)\s*\|\s*([^|<>\n]{1,20}?)\s*\|\s*([^<>\n]+?)\s*(?:>>)?\s*$/.exec(l);
      if (m) tags.push({ n: m[1].trim(), f: FIELD[lc(m[2])] || "", v: m[3].trim() });
    }
    const adults = (E().adults = E().adults || []);
    // ages first: they decide who may have a heart
    for (const t of tags.filter(t => t.f === "age")) {
      if (isYou(t.n)) { if (ageVerdict(t.v) === false) E().playerMinor = true; continue; }
      const a = ageVerdict(t.v);
      if (a === false) block(t.n);
      else if (a === true && !adults.includes(lc(t.n))) adults.push(lc(t.n));
    }
    let n = 0;
    for (const t of tags) {
      if (!t.f || t.f === "age" || isYou(t.n) || isBlocked(t.n)) continue;
      const card = charCard(t.n);
      if (card && looksMinor(card.entry)) { block(t.n); continue; }
      let h = H()[lc(t.n)];
      if (!h) {
        if (!adults.includes(lc(t.n))) continue;            // never a heart without a clear adult age
        h = H()[lc(t.n)] = newHeart(card ? card.title : t.n);
      }
      n++;
      if (t.f === "nature") h.nature = t.v;
      else if (t.f === "spark") { const s = normSpark(t.v); if (s) { h.spark = s; h.sparkTurn = turn(); } }
      else if (t.f === "romance") {
        const m = /^(.+?)\s*[:\-\u2013]\s*(.+)$/.exec(t.v);
        const who = m ? m[1].trim() : t.v, how = m ? m[2].trim() : "";
        if (isBlocked(who) || (charCard(who) && looksMinor(charCard(who).entry))) { block(who); continue; }
        if (/^(none|nobody|no one)$/i.test(who)) continue;
        const key = isYou(who) ? "you" : lc(who);
        if (/^(none|over|ended)$/i.test(how)) delete h.romance[key];
        else h.romance[key] = { who: isYou(who) ? "You" : who, how: how };
      }
      else if (t.f === "curious+") addTo(h.curious, t.v);
      else if (t.f === "curious-") h.curious = dropFrom(h.curious, t.v);
      else if (t.f === "limit+") { addTo(h.limits, t.v); h.curious = h.curious.filter(c => !listOf(t.v).map(lc).includes(lc(c))); }
      else if (t.f === "limit-") h.limits = dropFrom(h.limits, t.v);
      else if (t.f === "secret+") addTo(h.secrets, t.v);
      else if (t.f === "secret-") h.secrets = dropFrom(h.secrets, t.v);
    }
    log("Ember: " + tags.length + " tag(s), " + n + " applied" + (tags.length ? "" : ". The AI wrote: " + text.slice(0, 300)));
    return tags.length;
  }

  /* ---------------- when to update ---------------- */
  const CUES = /\b(kiss(es|ed|ing)?|flirt\w*|lover|lovers|romance|romantic|dating|blush\w*|caress\w*|embrace\w*|seduc\w*|desire[sd]?|longing|crush|darling|sweetheart|beloved|passion\w*|intimate|intimacy|in love|attracted|attraction|aroused|undress\w*|bedroom|lips)\b/i;
  function presentHearts(recent) {
    return Object.values(H()).filter(h => hasName(recent, h.name)).slice(0, CFG.maxNoteHearts);
  }

  /* ---------------- status ---------------- */
  function status(S) {
    if (!genesisPresent()) return { awake: false, why: "Waiting: Ember needs a Genesis script. Add Genesis Beta (or a Genesis standalone) above Ember in the Scripts run order." };
    if (E().playerMinor || E().playerMinorCard) return { awake: false, why: "Off: the player character appears to be under 18." };
    if (!S.on) return { awake: false, why: "Asleep: set Ember Engine to on." };
    if (!S.mature) return { awake: false, why: "Asleep: confirm the Mature rating first." };
    if (E().orderWarning) return { awake: true, why: "Awake, but please move Ember below Genesis in the Scripts run order." };
    const n = Object.keys(H()).length;
    return { awake: true, why: "Awake: " + (n ? n + " heart" + (n > 1 ? "s" : "") + " tracked." : "watching for romance.") };
  }
  function settings() {
    const card = makeCard(SWITCH, "Ember Engine");
    const S = {
      on: card ? readOnOff(card.entry, "Ember Engine", false) : false,
      mature: card ? readOnOff(card.entry, "Mature rating confirmed", false) : false,
      mishaps: card ? readOnOff(card.entry, "Mishaps", false) : false
    };
    // the player character is checked every time
    const p = playerName();
    const pc = p ? charCard(p) : null;
    E().playerMinorCard = !!(pc && looksMinor(pc.entry));
    const st = status(S);
    if (card) writeSwitch(card, S, st.why);
    return { S: S, awake: st.awake };
  }

  /* ---------------- hooks ---------------- */
  function Input(text) {
    try {
      E().typed = true;
      if (/\/ember\b/i.test(text)) {
        E().force = true;
        text = text.replace(/\/ember\b/gi, "");
        if (/^\s*(>\s*you(\s+say)?)?[\s"\u201C\u201D.,]*$/i.test(text)) return { text: ZW };
      }
      return { text: text };
    } catch (e) { log("Ember input error: " + e); return { text: text }; }
  }

  function Context(text) {
    try {
      const { S, awake } = settings();
      E().emberTurn = false;
      if (!awake) return { text: text };
      syncHeartsCard();
      const t = turn();
      const tail = text.slice(-4000);
      const genesisTurn = /\[TRACKER UPDATE/.test(tail);
      if (genesisTurn) return { text: text };                 // Genesis is updating this turn: stay out of its way
      const recent = text.slice(-CFG.recent);
      const here = presentHearts(recent);
      const romance = here.length > 0 || CUES.test(recent);

      // 1) a hidden heart update turn
      const last = E().lastUpdate || 0;
      const due = romance && (Object.keys(H()).length ? t - last >= CFG.every : t - last >= CFG.firstAfter);
      if (E().force || (due && !E().typed)) {
        E().force = false;
        E().emberTurn = true;
        const known = Object.values(H()).slice(0, 6).map(h => h.name + ": " + (h.nature || "?") + (romanceText(h) ? "; " + romanceText(h) : "") + "; spark " + h.spark).join(" / ");
        const task = "[HEART UPDATE - not part of the story. Using the story above, write one tag per line in the format <<Name|field|value>> " +
          "for each adult character (18 or older) who is in a romance or flirtation, or who clearly desires someone. Fields: " +
          "NAME|age|NUMBER or adult, " +
          "NAME|nature|ONE OR TWO WORDS (for example shy, romantic, loyal, flirtatious, bold, free-spirited, scandalous, insatiable), " +
          "NAME|romance|OTHER NAME: STAGE, FEELING (stage: strangers, flirting, dating, lovers, exes; feeling: curious, drawn, smitten, in love, cooling), " +
          "NAME|spark|cool, warm, heated or burning (how heated things are right now), " +
          "NAME|curious+|SOMETHING THEY SAID THEY WANT TO TRY, NAME|limit+|SOMETHING THEY REFUSED, NAME|secret+|A HIDDEN AFFAIR, RIVAL LOVER OR DESIRE. " +
          "Use You for the player. A character may have several romances. For anyone under 18 write only NAME|age|NUMBER. Only tags, no story.]\n" +
          (known ? "Known: " + known + "\n" : "");
        E().primer = "<<";
        return { text: text.replace(/\s+$/, "") + "\n\n" + task + E().primer };
      }

      // 2) a normal turn: a short note near the end of the context
      const notes = [];
      const kids = blocked().filter(b => hasName(recent, b));
      if (kids.length) notes.push(kids.map(cap).join(", ") + (kids.length > 1 ? " are" : " is") + " under 18 and never part of romance or intimacy.");
      if (here.length || romance) {
        for (const h of here) {
          let s = h.name + (h.nature ? " (" + h.nature + ")" : "");
          if (romanceText(h)) s += ", " + romanceText(h);
          s += "; spark " + h.spark;
          if (h.curious.length) s += "; open to: " + h.curious.join(", ");
          if (h.limits.length) s += "; firm limits: " + h.limits.join(", ");
          if (h.secrets.length) s += "; secret: " + h.secrets.join(", ");
          notes.push(s + ".");
        }
        notes.push("Romance is between adults only. Each character acts on their nature: a shy or loyal one hesitates; a free-spirited or scandalous one flirts openly, may juggle several lovers, keeps affairs secret and causes jealousy or gossip. Things go further only with clear agreement in the story, never past a limit.");
      }
      // Mishaps: an awkward, funny interruption at the peak of a heated moment
      if (S.mishaps && here.some(h => h.spark === "burning") && t - (E().lastRoll || 0) >= CFG.mishapEvery &&
          t - (E().lastMishap || -999) >= CFG.mishapCooldown) {
        E().lastRoll = t;
        if (Math.random() < CFG.mishapChance) {
          E().lastMishap = t;
          notes.push("Mishap: in the next part of the story, " + pickMishap() + " and interrupts the moment. Give it a believable cause, keep it light and harmless, and let everyone react in character.");
        }
      }
      if (!notes.length) return { text: text };
      const note = "\n[Ember: " + notes.join(" ") + "]\n";
      const i = text.lastIndexOf("\n");
      text = (i > 0 && text.length - i <= CFG.noteWindow) ? text.slice(0, i) + note + text.slice(i) : text.replace(/\s+$/, "") + note;
      return { text: text };
    } catch (e) { log("Ember context error: " + e); return { text: text }; }
  }

  const MISHAPS = [
    "the bed frame gives way with a loud crack",
    "someone knocks at the door at the worst possible moment",
    "a pet or a stray animal wanders in and demands attention",
    "a sudden leg cramp strikes one of them",
    "an unstoppable fit of hiccups or sneezing starts",
    "an embarrassing moment of performance trouble happens",
    "a piece of clothing gets hopelessly stuck or tangled",
    "a loud shout, bell or neighbour outside breaks the mood",
    "the chair, table or hammock they are on wobbles and collapses",
    "someone they know calls their name from right outside",
    "a candle tips over and something starts to smoulder harmlessly"
  ];
  function pickMishap() {
    let i = Math.floor(Math.random() * MISHAPS.length);
    if (i === E().lastMishapIdx) i = (i + 1) % MISHAPS.length;
    E().lastMishapIdx = i;
    return MISHAPS[i];
  }

  function Output(text) {
    const original = text;
    try {
      const mine = !!E().emberTurn;
      E().emberTurn = false;
      E().typed = false;
      if (mine) {
        const got = applyTags((E().primer || "") + text);
        E().primer = "";
        E().lastUpdate = got ? turn() : turn() - CFG.every + 2;   // nothing usable: try again in 2 turns
        syncHeartsCard();
        settings();
        return { text: ZW };                                 // hidden turn: shows nothing in the story
      }
      // Genesis tags still in the text means Ember runs above Genesis
      if (/@@[^@\n|]+\|[^@\n|]+\|[^@\n]+@@/.test(text)) E().orderWarning = true;
      else if (/\S/.test(text.replace(ZW, ""))) E().orderWarning = false;
      text = text.replace(TAG, "").replace(/<<[^<>\n]*$/, "");
      // spark slowly cools when nothing new happens
      const t = turn();
      for (const h of Object.values(H())) {
        const i = SPARK.indexOf(h.spark);
        if (i > 0 && t - (h.sparkTurn || 0) >= CFG.sparkFade) { h.spark = SPARK[i - 1]; h.sparkTurn = t; }
      }
      if (E().hearts) syncHeartsCard();
      if (!text.trim()) text = original.trim() ? ZW : original;
      return { text: text };
    } catch (e) { log("Ember output error: " + e); return { text: original }; }
  }

  return { Input: Input, Context: Context, Output: Output };
})();
