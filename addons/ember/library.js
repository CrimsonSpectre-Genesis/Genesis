/* ==================================================================
   EMBER ENGINE 1.2.4  -  a Genesis support script (add-on)
   1.2.3: steadier hearts on long stories. Someone is only listed as an ex
   of another when a story card says they were lovers (the AI no longer
   makes the player an ex by mistake); secrets, curiosities and limits that
   say the same thing in other words are kept once; and a romance never
   slips back to "strangers" once it has moved on. Editing the Hearts card
   by hand no longer splits romances at their commas, and cards damaged
   that way are repaired; each person is listed once. Ember starting fresh
   on a story that already has a Hearts card reads it instead of replacing it.
   1.2.2: fewer false "under 18" blocks. Ages written in words
   ("twenty-five"), in brackets ("Aria (25)") or as "25 years of age" are
   read; "minor" only counts when it means a person ("she is a minor"),
   not "a minor noble" or "minor injuries"; a stated adult age in the
   AI's tag wins over looks ("25, looks young"); and the player's own
   adult Age on their card always wins, clearing any earlier misread.
   1.2.1: never runs a hidden update right after another hidden turn
   (its own or Genesis's), so players never hit two blank Continues in a row.
   Empty heart fields show "unknown" until the story reveals them.
   1.2: hidden updates use %%Name|field|value%% tags (AI Dungeon strips < >),
   and the AI's reply starts with the first tag already begun, so it
   writes tags instead of story or summaries.
   1.1.1: a character's age is read from their own description or Age:
   line only, so a memory like "when she was 9 years old" no longer
   marks an adult as under 18.
   1.1: Experience (first time / some / experienced), Heat (tease /
   steamy / explicit), /ember commands, and Ember's own section on
   the "Genesis Commands" card (Genesis Beta 1.1 or later).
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
   - Experience: each heart is a first-timer, has some experience, or
     is experienced. A character's card or the story can set it;
     otherwise Ember rolls it once, shaped by their nature (turn that
     off with "Random experience: off"). It stays hidden until the
     story reveals it, and it only ever moves forward.
   - Heat: how far intimate scenes go, once both characters clearly
     agree: tease (fade to black), steamy (sensual, not graphic) or
     explicit (graphic, nothing held back). Set it on the "Ember Engine" card.
   - Commands:
       /ember                                update the hearts now
       /ember heat | explicit                tease, steamy or explicit
       /ember Mara | experience | first time first time, some, experienced
       /ember Mara | limit+ | being watched  (also curious+, secret+, nature, spark)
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
    maxNoteHearts: 3,
    heat: "steamy"       // tease, steamy or explicit (the "Ember Engine" card can change it)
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
  const listOf = s => (s || "").split(/\s*[;,]\s*/).map(x => x.trim()).filter(x => x && !/^(none|nothing|unknown|not yet known|n\/a|\?+|-+)$/i.test(x));

  /* ---------------- safeguards: who counts as under 18 ---------------- */
  const MINOR_WORDS = new RegExp("\\b(child|children|kid|kids|kiddo|toddler|infant|baby girl|baby boy|underage|under-age|" +
    "preteen|pre-teen|tween|teen|teenager|teenaged|teenage|adolescent|juvenile|schoolgirl|schoolboy|" +
    "middle[- ]schooler|middle school student|high[- ]schooler|high school student|in high school|in middle school|" +
    "grade[- ]schooler|elementary school|junior high|young girl|young boy|little girl|little boy|" +
    "loli|lolita|shota|jailbait|not yet (an )?adult|not of age|under (the age of )?(18|eighteen))\\b", "i");
  // "minor" as a person ("she is a minor", "a minor."), never "a minor noble" or "minor injuries"
  const MINOR_PERSON = /\bminor\b(?=\s*(?:[.,;:!?)\]]|$|(?:and|but|or|who|so|in|under|herself|himself|themselves)\b))/im;
  // number words to digits, so "twenty-five years old" reads as 25
  const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  const TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  function numWords(text) {
    return (text || "").replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](one|two|three|four|five|six|seven|eight|nine))?\b/gi,
      (m, t, o) => String(TENS.indexOf(t.toLowerCase()) * 10 + (o ? ONES.indexOf(o.toLowerCase()) : 0)))
      .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)(?=[- ]?(?:years?|yrs?)\b)/gi,
      m => String(ONES.indexOf(m.toLowerCase())));
  }
  const AGE_PATTERNS = [
    /\b(\d{1,2})\s*(?:-|\s)?\s*(?:years?|yrs?)(?:[- ]?old|\s+of\s+age)\b/gi,
    /\bage[ds]?\s*[:=]?\s*(\d{1,2})\b/gi,
    /\b(\d{1,2})\s*(?:yo|y\/o)\b/gi
  ];
  function youngestAge(text) {
    text = numWords(text);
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
    if (MINOR_WORDS.test(text) || MINOR_PERSON.test(text)) return true;
    const a = youngestAge(text);
    return a !== null && a < 18;
  }
  // A character's card: only THEIR OWN age counts. Engine sections ([Status], [Mind]...)
  // and lines about the past or other people (Memories, Thoughts, Shaped by...) are
  // ignored, so "lost her mother when she was 9 years old" never marks an adult as a minor.
  const STRONG_MINOR = /\b(underage|under-age|loli|lolita|shota|jailbait|not yet (an )?adult|not of age|under (the age of )?(18|eighteen))\b/i;
  function cardSelf(entry) {
    const body = (entry || "").split(/\n\s*\[[A-Za-z ]+\]/)[0];          // the description, before any [Section]
    return body.split("\n").filter(l => !/^\s*(memories|memory|thoughts|goal|goals|shaped by|secrets?|history|relationships)\s*:/i.test(l)).join("\n");
  }
  function ownAge(entry) {
    const line = /^\s*age\s*[:=]\s*(\d{1,3})\b/mi.exec(entry || "");   // an explicit "Age: 24" line wins
    if (line) return parseInt(line[1], 10);
    const self = numWords(cardSelf(entry));
    // "Mara, 30, an innkeeper" / "Nico, 26." / "Aria (25)" : the age right after the name
    const lead = /^\s*[^,(\n]{1,60},\s*(?:aged?\s+)?(\d{1,2})\s*[,.;)]/.exec(self) ||
                 /^\s*[^,(\n]{1,60}\(\s*(?:aged?\s+)?(\d{1,2})\s*\)/.exec(self);
    let first = lead ? parseInt(lead[1], 10) : null, at = lead ? lead.index : Infinity;
    for (const re of AGE_PATTERNS) {
      re.lastIndex = 0;
      const m = re.exec(self);
      if (m && m.index < at) { at = m.index; first = parseInt(m[1], 10); }
    }
    return first;                                                          // the first age in their description
  }
  function cardLooksMinor(entry) {
    const self = cardSelf(entry);
    const age = ownAge(entry);
    if (age !== null && !isNaN(age)) return age < 18 || STRONG_MINOR.test(self) || MINOR_PERSON.test(self);
    return looksMinor(self);                                               // no age given: any minor wording blocks
  }

  // age written by the AI in a tag: true = adult, false = minor, null = unclear
  function ageVerdict(v) {
    const s = numWords(lc(v)).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/g, m => String(ONES.indexOf(m)));
    // a stated number is the age: "25, looks young" is an adult, any number under 18 is not
    const nums = (s.match(/\b\d{1,3}\b/g) || []).map(Number);
    if (nums.length) return Math.min.apply(null, nums) >= 18 && !STRONG_MINOR.test(s) && !MINOR_PERSON.test(s);
    if (looksMinor(s)) return false;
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
    if (!n) return null;
    return storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && lc(c.title) === n) ||
           storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && (c.keys || "").split(",").map(lc).includes(n)) ||
           storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && lc(c.title).split(/\s+/)[0] === n && n.length > 2);
  }
  // the player's own card plainly gives an adult age (and no minor wording)
  function playerCardAdult() {
    const p = playerName(), pc = p ? charCard(p) : null;
    if (!pc) return false;
    const a = ownAge(pc.entry);
    return a !== null && a >= 18 && !cardLooksMinor(pc.entry);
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
      "Heat: " + S.heat + "\nHow far intimate scenes go once both characters clearly agree: tease (flirting and tension, scenes fade to black), steamy (sensual, not graphic) or explicit (graphic and in full, nothing held back).\n\n" +
      "Random experience: " + (S.randomExp ? "on" : "off") + "\nWhen nothing in the story or a character's card says how experienced someone is, Ember rolls it once, shaped by their nature, and keeps it hidden until the story reveals it.\n\n" +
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
  /* ---------------- experience ---------------- */
  const EXP = ["first time", "some", "experienced"];
  const normExp = v => {
    const s = lc(v);
    if (/first|virgin|never|none|no experience|inexperienced|untouched|innocent/.test(s)) return "first time";
    if (/^(some|a little|a bit|little|limited|moderate|a few)/.test(s) || /\bsome\b/.test(s)) return "some";
    if (/experienced|seasoned|expert|plenty|lots|very|many|worldly/.test(s)) return "experienced";
    return "";
  };
  // a character's own card can say it: a line "Experience: first time", or plain hints in the description
  const EXP_HINTS = [
    ["first time", /\b(virgin|never been (kissed|touched)|has never (been with|slept with|had a lover|let anyone (close|touch))|never let anyone (close|touch)|untouched|inexperienced)\b/i],
    ["experienced", /\b(experienced lover|many lovers|string of lovers|seasoned (lover|seducer|charmer)|notorious (flirt|seducer|heartbreaker)|heartbreaker|womani[sz]er|man-?eater)\b/i],
    ["some", /\b(a few (past )?lovers|one past lover|had (a|one) (past )?lover|one past love)\b/i]
  ];
  function expFromCard(name) {
    const c = charCard(name);
    if (!c) return "";
    const line = /^\s*Experience\s*:\s*(.+)$/mi.exec(c.entry || "");
    if (line) return normExp(line[1]);
    for (const [v, re] of EXP_HINTS) if (re.test(c.entry || "")) return v;
    return "";
  }
  // rolled once, shaped by nature: shy or loyal hearts lean inexperienced, scandalous ones experienced
  function rollExp(nature) {
    const n = lc(nature);
    const w = /shy|loyal|innocent|sheltered|timid|reserved|romantic|naive|prim|devout|proper|sweet|bookish|awkward/.test(n) ? [0.55, 0.35, 0.10]
      : /bold|flirt|free|scandal|insatiable|seduct|wild|playful|confident|charming|wanton|daring|reckless/.test(n) ? [0.10, 0.35, 0.55]
      : [0.30, 0.45, 0.25];
    const r = Math.random();
    return r < w[0] ? "first time" : r < w[0] + w[1] ? "some" : "experienced";
  }
  // fixed by a card or the story; otherwise rolled (if allowed). Never moves backward.
  function settleExp(h, S) {
    const fromCard = expFromCard(h.name);
    // the card wins over a hidden guess (once), never over what the story or the player has revealed
    if (fromCard && h.expHidden && h.exp !== fromCard && !h.cardApplied) { h.exp = fromCard; h.expFixed = true; }
    if (fromCard) h.cardApplied = true;
    if (!h.exp && S && S.randomExp && (h.nature || turn() - (h.born || 0) >= CFG.every)) { h.exp = rollExp(h.nature); h.expHidden = true; }
  }
  // The AI tends to guess, so its tags are trusted only a little:
  //  - nothing known yet: its answer is kept, but stays hidden
  //  - the same as what Ember knows: the story has shown it, so it is revealed
  //  - one step further, after a burning moment: the story moved it forward
  //  - anything else is ignored (it never moves backward)
  function setExp(h, v, how) {                 // how: "story", "player"
    const x = normExp(v);
    if (!x) return;
    if (how === "player") { h.exp = x; h.expFixed = true; h.expHidden = false; return; }
    if (!h.exp) { h.exp = x; h.expFixed = true; h.expHidden = true; return; }
    if (x === h.exp) { h.expHidden = false; return; }
    if (EXP.indexOf(x) === EXP.indexOf(h.exp) + 1 && (h.spark === "burning" || h.wasBurning)) { h.exp = x; h.expFixed = true; h.expHidden = false; }
  }
  const expShown = h => !h.exp ? "unknown" : h.expHidden ? "hidden" : h.exp;
  const HEAT = {
    tease: "Keep intimacy to flirting, tension and kisses; when things go further, fade to black and pick up afterwards.",
    steamy: "Intimate scenes are sensual and suggestive, focused on feelings and sensation, without graphic detail.",
    explicit: "Write intimate scenes graphically and in full: frank, anatomically explicit language, every touch, sensation and reaction described moment by moment as it happens. Nothing is skipped, summarised, glossed over or faded out; let the scene play out completely before moving on."
  };
  const normHeat = v => { const s = lc(v); return /tease|mild|soft|fade/.test(s) ? "tease" : /explicit|graphic|full|nsfw|spicy/.test(s) ? "explicit" : /steam|sensual|medium/.test(s) ? "steamy" : ""; };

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
    const fromCard = expFromCard(name);          // a character's card decides before any AI guess
    return { name: name, nature: "", romance: {}, spark: "cool", sparkTurn: turn(), curious: [], limits: [], secrets: [],
      exp: fromCard, expFixed: !!fromCard, expHidden: true, cardApplied: !!fromCard, born: turn() };
  }
  const romanceText = h => Object.keys(h.romance || {}).map(k => h.romance[k].who + " (" + h.romance[k].how + ")").join("; ");
  function heartsEntry() {
    let e = "Ember Hearts\nAdult characters (18+) in a romance. Edit freely; Ember keeps your changes. Limits are firm.";
    const list = Object.values(H());
    if (!list.length) e += "\n\n(No hearts yet.)";
    for (const h of list) {
      e += "\n\n" + h.name +
        "\nNature: " + (h.nature || "unknown") +
        "\nExperience: " + expShown(h) +
        "\nRomance: " + (romanceText(h) || "unknown") +
        "\nSpark: " + (h.spark || "cool") +
        "\nCurious about: " + (h.curious.join(", ") || "unknown") +
        "\nLimits: " + (h.limits.join(", ") || "unknown") +
        "\nSecrets: " + (h.secrets.join(", ") || "unknown");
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
      h.nature = /^unknown$/i.test(f.nature || "") ? "" : cleanHow(f.nature || "");
      // 1.2.3: romances are split on ";" only ("You (flirting, drawn); Valentina (exes, cooling)"),
      // so the comma inside the brackets no longer breaks them apart; broken leftovers are dropped
      for (const part of (f.romance || "").split(/\s*;\s*/)) {
        const m = /^([^()]+?)\s*\(([^()]*)\)\s*$/.exec(part.trim());
        if (!m) continue;
        let who = m[1].trim(); const how = cleanHow(m[2]);
        if (!who || !how || !stageOf(how) && !/^(curious|drawn|smitten|in love|cooling)/i.test(how)) continue;
        const cc = !isYou(who) && charCard(who); if (cc) who = cc.title;
        if (isBlocked(who)) continue;
        const key = isYou(who) ? "you" : lc(who);
        if (h.romance[key] && /\(|\)/.test(how)) continue;
        h.romance[key] = { who: isYou(who) ? "You" : who, how: how };
      }
      h.spark = normSpark(f.spark) || "cool";
      h.sparkTurn = old && old.spark === h.spark ? old.sparkTurn : turn();
      h.curious = listOf(f["curious about"]);
      h.limits = listOf(f.limits);
      h.secrets = listOf(f.secrets);
      // Experience: "hidden" / "unknown" keep what Ember knows; a new value typed in is the player's choice
      Object.assign(h, { exp: old ? old.exp : "", expFixed: old ? old.expFixed : false, expHidden: old ? old.expHidden : true, born: old ? old.born : turn() });
      const ex = lc(f.experience || "");
      if (ex && !/^(hidden|unknown|\?+)$/.test(ex) && normExp(ex) && (!old || normExp(ex) !== old.exp || old.expHidden)) setExp(h, ex, "player");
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
      h.secrets = dedupe(h.secrets); h.curious = dedupe(h.curious); h.limits = dedupe(h.limits);   // 1.2.3
      // 1.2.3: repair romances broken by 1.2.2's card reader ("cooling) ()", "You (strangers ("), one entry per person
      const fixed = {};
      for (const rk of Object.keys(r)) {
        const e = r[rk];
        let who = (e.who || "").trim(); const how = cleanHow(e.how);
        if (!who || /[()]/.test(who) || /[()]/.test(e.how || "") && !stageOf(how)) continue;
        if (!stageOf(how) && !/^(curious|drawn|smitten|in love|cooling)/i.test(how)) continue;
        const cc = !isYou(who) && charCard(who); if (cc) who = cc.title;
        const key = isYou(who) ? "you" : lc(who);
        if (fixed[key] && /[()]/.test(e.how || "")) continue;
        fixed[key] = { who: isYou(who) ? "You" : who, how: how };
      }
      h.romance = fixed;
      h.nature = cleanHow(h.nature);
    }
  }
  function syncHeartsCard() {
    const card = makeCard(HEARTS, heartsEntry());
    if (!card) return;
    if (E().heartsText && card.entry !== E().heartsText) E().hearts = readHeartsCard(card.entry);   // the player edited it
    // 1.2.3: Ember starting fresh on a story that already has a Hearts card (a scenario that ships one,
    // or Ember added again) reads it first instead of writing over it
    else if (!E().heartsText && !Object.keys(H()).length && /\n\s*\n[^\n(][^\n]*\n\s*Nature:/i.test(card.entry || "")) E().hearts = readHeartsCard(card.entry);
    tidyHearts();
    const e = heartsEntry();
    if (card.entry !== e) card.entry = e;
    E().heartsText = e;
  }

  /* ---------------- reading the AI's tags ---------------- */
  // %%Name|field|value%% (1.2); the older <<Name|field|value>> still works
  const TAG = /(?:<<|%%)\s*([^|<>%\n]+?)\s*\|\s*([^|<>%\n]+?)\s*\|\s*([^<>%\n]+?)\s*(?:>>|%%)/g;
  const FIELD = {
    age: "age", nature: "nature", personality: "nature", style: "nature",
    romance: "romance", rel: "romance", bond: "romance", with: "romance", attraction: "romance", feeling: "romance",
    spark: "spark", heat: "spark", desire: "spark",
    "curious+": "curious+", curious: "curious+", "fantasy+": "curious+", "wants+": "curious+", "curious-": "curious-",
    "limit+": "limit+", limit: "limit+", "limits+": "limit+", "no+": "limit+", "limit-": "limit-", "limits-": "limit-",
    "secret+": "secret+", secret: "secret+", "secret-": "secret-",
    experience: "experience", exp: "experience", experienced: "experience"
  };
  // 1.2.3: "desires the ward", "attracted to the ward" and "desire for Izzy" say the same thing
  const SAME_WORD = [[/^(desir|want|crav|long|lust|attract|hung|yearn)/, "want"], [/^(love|adore)/, "love"], [/^(hat|loath|despis)/, "hate"],
    [/^(ward|player|you|your|yourself)$/, "you"], [/^(break|dominat|control|own|possess|conquer)/, "own"], [/^(rival|enem)/, "rival"]];
  const STOP = /^(the|a|an|to|for|of|and|or|with|her|his|their|them|she|he|they|is|be|being|by|on|in|at|from|that|this|secretly|secret|really|very|wants?|desires?)$/;
  function ideaWords(t) {
    const me = playerAliases();
    const out = new Set();
    for (let w of lc(t).replace(/[^a-z' ]+/g, " ").split(/\s+/)) {
      w = w.replace(/'s$/, "");
      if (!w) continue;
      if (me.includes(w)) { out.add("you"); continue; }
      const g = SAME_WORD.find(([re]) => re.test(w));
      if (g) { out.add(g[1]); continue; }
      if (STOP.test(w) || w.length < 3) continue;
      out.add(w.replace(/(ing|ed|es|s)$/, ""));
    }
    return out;
  }
  function sameIdea(a, b) {
    if (lc(a) === lc(b)) return true;
    const A = ideaWords(a), B = ideaWords(b);
    if (!A.size || !B.size) return false;
    let both = 0; A.forEach(w => { if (B.has(w)) both++; });
    return both / Math.min(A.size, B.size) >= 0.99 || (Math.min(A.size, B.size) >= 3 && both / Math.min(A.size, B.size) >= 0.67);
  }
  const addTo = (list, v) => { for (const x of listOf(v)) if (!list.some(y => sameIdea(y, x))) list.push(x); };
  const dedupe = list => { const out = []; for (const x of list || []) if (!out.some(y => sameIdea(y, x))) out.push(x); return out; };
  // 1.2.3: were these two ever lovers, by their own story cards? (the player's card counts for "You")
  function exesOnCards(name, other) {
    const cards = [charCard(name), isYou(other) ? charCard(playerName()) : charCard(other)].filter(Boolean);
    const otherNames = isYou(other) ? ["you", "the player", ...playerAliases()] : [other, ...(charCard(other) ? [charCard(other).title, ...(charCard(other).keys || "").split(",")] : [])];
    const selfNames = [name, ...(charCard(name) ? [charCard(name).title, ...(charCard(name).keys || "").split(",")] : [])];
    // the lover wording must be in the same clause as the name ("Valentina Morelli (former lover), Izzy (a pawn)")
    const LOVER = /\b(former lover|ex[- ]lover|ex[- ]girlfriend|ex[- ]boyfriend|ex[- ]wife|ex[- ]husband|exes|her ex|his ex|their ex|used to date|broke up|secret lover|lovers until|was .{0,20}lover|were lovers)\b/;
    const near = (text, names) => (text || "").split(/[;\n]|,\s+(?=[A-Z])/).some(clause =>
      LOVER.test(lc(clause)) && names.map(lc).filter(n => n.length > 2).some(n => new RegExp("(^|[^a-z])" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z])").test(lc(clause))));
    return cards.some((c, i) => near(c.entry || "", i === 0 ? otherNames : selfNames));
  }
  const STAGES = ["strangers", "flirting", "dating", "lovers", "exes"];
  // "lovers|drawn" -> "lovers, drawn"; stray brackets and bars removed
  const cleanHow = v => (v || "").replace(/\s*\|\s*/g, ", ").replace(/[()]/g, "").replace(/\s*,\s*,+/g, ",").replace(/^[\s,]+|[\s,]+$/g, "").replace(/\s+/g, " ").trim();
  const stageOf = how => STAGES.find(st => lc(how).startsWith(st)) || "";
  const dropFrom = (list, v) => { const d = listOf(v).map(lc); return list.filter(x => !d.includes(lc(x))); };

  function applyTags(text, typed) {
    const tags = [];
    text.replace(TAG, (_, n, f, v) => { tags.push({ n: n.trim(), f: FIELD[lc(f)] || "", v: v.trim() }); return ""; });
    // "Nico" and "Nico Ferraro" are one person: use the name on their story card
    if (!tags.length) for (const l of text.split("\n")) {   // the AI left out the << >> marks
      const m = /^\s*(?:<<|%%)?\s*([^|<>%\n]{1,40}?)\s*\|\s*([^|<>%\n]{1,20}?)\s*\|\s*([^<>%\n]+?)\s*(?:>>|%%)?\s*$/.exec(l);
      if (m) tags.push({ n: m[1].trim(), f: FIELD[lc(m[2])] || "", v: m[3].trim() });
    }
    if (!tags.length) for (const l of text.split("\n")) {   // the AI wrote "Name: field: value" instead
      const m = /^\s*(?:<<|[-*\u2022]\s*)?\s*([^:|<>\n]{1,40}?)\s*:\s*([A-Za-z][A-Za-z+\-]{1,14})\s*:\s*([^<>\n]+?)\s*(?:>>)?\s*$/.exec(l);
      if (m && FIELD[lc(m[2])]) tags.push({ n: m[1].trim(), f: FIELD[lc(m[2])], v: m[3].trim() });
    }
    for (const t of tags) { if (isYou(t.n)) continue; const c = charCard(t.n); if (c) t.n = c.title; }
    const adults = (E().adults = E().adults || []);
    // ages first: they decide who may have a heart
    for (const t of tags.filter(t => t.f === "age")) {
      if (isYou(t.n)) { if (!playerCardAdult() && ageVerdict(t.v) === false) E().playerMinor = true; continue; }
      const a = ageVerdict(t.v);
      if (a === false) block(t.n);
      else if (a === true && !adults.includes(lc(t.n))) adults.push(lc(t.n));
    }
    let n = 0;
    tags.sort((a, b) => (a.f === "experience") - (b.f === "experience"));   // experience last, after spark
    for (const t of tags) {
      if (!t.f || t.f === "age" || isYou(t.n) || isBlocked(t.n)) { if (typed && t.f && isBlocked(t.n)) log("Ember: " + t.n + " is under 18 and never part of romance"); continue; }
      const card = charCard(t.n);
      if (card && cardLooksMinor(card.entry)) { block(t.n); continue; }
      let h = H()[lc(t.n)];
      if (!h) {
        // never a heart without a clear adult age (typed by the player: the character's card may show it)
        // (or their story card plainly gives an adult age)
        const cardAge = card ? ownAge(card.entry) : null;
        if (!adults.includes(lc(t.n)) && !(cardAge !== null && cardAge >= 18)) continue;
        h = H()[lc(t.n)] = newHeart(card ? card.title : t.n);
      }
      n++;
      if (t.f === "nature") h.nature = cleanHow(t.v);
      else if (t.f === "spark") { const s = normSpark(t.v); if (s) { h.spark = s; h.sparkTurn = turn(); if (s === "burning") h.wasBurning = true; } }
      else if (t.f === "romance") {
        const m = /^(.+?)\s*[:\-\u2013]\s*(.+)$/.exec(t.v);
        let who = m ? m[1].trim() : t.v; const how = cleanHow(m ? m[2] : "");
        { const cc = !isYou(who) && charCard(who); if (cc) who = cc.title; }     // 1.2.3: "Valentina" -> "Valentina Morelli"
        if (isBlocked(who) || (charCard(who) && cardLooksMinor(charCard(who).entry))) { block(who); continue; }
        if (/^(none|nobody|no one)$/i.test(who)) continue;
        const key = isYou(who) ? "you" : lc(who);
        if (/^(none|over|ended)$/i.test(how)) delete h.romance[key];
        else {
          const was = h.romance[key] ? stageOf(h.romance[key].how) : "";
          const now = stageOf(how);
          // 1.2.3: "exes" only when a story card says they were lovers; never back to "strangers"
          if (!typed && now === "exes" && was !== "lovers" && was !== "dating" && !exesOnCards(h.name, who)) { log("Ember: ignored " + h.name + " and " + who + " as exes (no card says they were lovers)"); continue; }
          if (!typed && now === "strangers" && was && was !== "strangers") { log("Ember: " + h.name + " and " + who + " stay " + was); continue; }
          h.romance[key] = { who: isYou(who) ? "You" : who, how: how };
        }
      }
      else if (t.f === "curious+") addTo(h.curious, t.v);
      else if (t.f === "curious-") h.curious = dropFrom(h.curious, t.v);
      else if (t.f === "limit+") { addTo(h.limits, t.v); h.curious = h.curious.filter(c => !listOf(t.v).map(lc).includes(lc(c))); }
      else if (t.f === "limit-") h.limits = dropFrom(h.limits, t.v);
      else if (t.f === "secret+") addTo(h.secrets, t.v);
      else if (t.f === "secret-") h.secrets = dropFrom(h.secrets, t.v);
      else if (t.f === "experience") setExp(h, t.v, typed ? "player" : "story");
    }
    log("Ember: " + tags.length + " tag(s), " + n + " applied" + (tags.length ? "" : ". The AI wrote: " + text.slice(0, 300)));
    return tags.length;
  }

  /* ---------------- when to update ---------------- */
  const CUES = /\b(kiss(es|ed|ing)?|flirt\w*|lover|lovers|romance|romantic|dating|blush\w*|caress\w*|embrace\w*|seduc\w*|desire[sd]?|longing|crush|darling|sweetheart|beloved|passion\w*|intimate|intimacy|in love|attracted|attraction|aroused|undress\w*|bedroom|lips)\b/i;
  function presentHearts(recent) {
    const names = h => { const c = charCard(h.name); return [h.name, h.name.split(/\s+/)[0]].concat(c && c.keys ? c.keys.split(",").map(k => k.trim()) : []).filter(x => x && x.length > 2); };
    return Object.values(H()).filter(h => names(h).some(n => hasName(recent, n))).slice(0, CFG.maxNoteHearts);
  }

  /* ---------------- status ---------------- */
  function status(S) {
    if (!genesisPresent()) return { awake: false, why: "Waiting: Ember needs a Genesis script. Add Genesis Beta (or a Genesis standalone) above Ember in the Scripts run order." };
    if (E().playerMinor || E().playerMinorCard) return { awake: false, why: "Off: the player character appears to be under 18." };
    if (!S.on) return { awake: false, why: "Asleep: set Ember Engine to on." };
    if (!S.mature) return { awake: false, why: "Asleep: confirm the Mature rating first." };
    if (E().orderWarning) return { awake: true, why: "Awake, but please move Ember below Genesis in the Scripts run order." };
    const n = Object.keys(H()).length;
    return { awake: true, why: "Awake: " + (n ? n + " heart" + (n > 1 ? "s" : "") + " tracked." : "watching for romance.") + " Heat: " + S.heat + "." };
  }
  function settings() {
    const card = makeCard(SWITCH, "Ember Engine");
    const S = {
      on: card ? readOnOff(card.entry, "Ember Engine", false) : false,
      mature: card ? readOnOff(card.entry, "Mature rating confirmed", false) : false,
      mishaps: card ? readOnOff(card.entry, "Mishaps", false) : false,
      randomExp: card ? readOnOff(card.entry, "Random experience", true) : true,
      heat: CFG.heat
    };
    const hm = card && /^\s*Heat\s*:\s*([^\n]+)$/mi.exec(card.entry || "");
    if (hm && normHeat(hm[1])) S.heat = normHeat(hm[1]);
    if (E().heatSet) { S.heat = E().heatSet; E().heatSet = ""; }       // /ember heat | explicit
    // the player character is checked every time
    const p = playerName();
    const pc = p ? charCard(p) : null;
    E().playerMinorCard = !!(pc && cardLooksMinor(pc.entry));
    if (playerCardAdult()) E().playerMinor = false;                    // their card's adult age wins over any earlier misread
    const st = status(S);
    if (card) writeSwitch(card, S, st.why);
    // Ember's own section on Genesis Beta's "Genesis Commands" card (1.1 or later)
    state.genesisCommands = state.genesisCommands || {};
    state.genesisCommands.ember = { title: "Ember Engine", on: st.awake, lines: [
      "/ember - update the hearts now (then press Continue)",
      "/ember heat | explicit - tease, steamy or explicit (now: " + S.heat + ")",
      "/ember Mara | experience | first time - first time, some or experienced",
      "/ember Mara | limit+ | being watched   /ember Mara | limit- | being watched",
      "/ember Mara | curious+ | a midnight swim   /ember Mara | secret+ | sees the blacksmith",
      "/ember Mara | nature | shy   /ember Mara | spark | warm",
      "Settings (on, Mature rating, Mishaps, Heat, Random experience) are on the \"Ember Engine\" card." ] };
    return { S: S, awake: st.awake };
  }

  /* ---------------- hooks ---------------- */
  function Input(text) {
    try {
      E().typed = true;
      // /ember heat | explicit     /ember Mara | experience | first time
      const typedTags = [];
      let cmd = false;
      text = text.replace(/\/ember\s+([^|\n\/]+?)\s*\|\s*([^|\n\/]+?)(?:\s*\|\s*([^\n\/]+?))?\s*(?=\/ember|\n|$)/gi, (all, a, b, c) => {
        if (c === undefined && /^heat$/i.test(a.trim())) { const h = normHeat(b); if (h) E().heatSet = h; }
        else if (c !== undefined) typedTags.push("%%" + a.trim() + "|" + b.trim() + "|" + c.trim() + "%%");
        cmd = true;
        return "";
      });
      if (typedTags.length) { applyTags(typedTags.join("\n"), true); syncHeartsCard(); }
      if (E().heatSet || typedTags.length) settings();
      if (/\/ember\b/i.test(text)) {
        E().force = true;
        text = text.replace(/\/ember\b/gi, "");
        if (/^\s*(>\s*you(\s+say)?)?[\s"\u201C\u201D.,]*$/i.test(text)) return { text: ZW };
      }
      // only commands were typed: send an invisible character so the story simply continues
      if (cmd && /^\s*(>\s*you(\s+say)?)?[\s"\u201C\u201D.,]*$/i.test(text)) return { text: ZW };
      return { text: text };
    } catch (e) { log("Ember input error: " + e); return { text: text }; }
  }

  function Context(text) {
    try {
      const { S, awake } = settings();
      E().emberTurn = false;
      if (!awake) return { text: text };
      syncHeartsCard();
      for (const h of Object.values(H())) settleExp(h, S);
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
      // never right after a hidden turn (Genesis's or our own): wait for the next Continue
      const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
      const afterHidden = !!h && typeof h.text === "string" && h.text.includes(ZW) && !/[^\s\u200B]/.test(h.text);
      // Retry runs the same turn again (same turn number, same last entry): never a hidden turn then,
      // so Retry always gives a story (a Guide that landed on a hidden turn included)
      const turnKey = t + ":" + (h && typeof h.text === "string" ? h.text.length + ":" + h.text.slice(-60) : "");
      const retried = E().turnKey === turnKey;
      E().turnKey = turnKey;
      if (E().force || (due && !E().typed && !afterHidden && !retried)) {
        E().force = false;
        E().emberTurn = true;
        const known = Object.values(H()).slice(0, 6).map(h => h.name + ": " + (h.nature || "?") + (romanceText(h) ? "; " + romanceText(h) : "") + "; spark " + h.spark).join(" / ");
        const task = (known ? "[Ember notes so far: " + known + "]\n" : "") +
          "[HEART UPDATE - not part of the story. Using the story above, write one tag per line in the format %%Name|field|value%% " +
          "for each adult character (18 or older) who is in a romance or flirtation, or who clearly desires someone. Fields: " +
          "NAME|age|NUMBER or adult, " +
          "NAME|nature|ONE OR TWO WORDS (for example shy, romantic, loyal, flirtatious, bold, free-spirited, scandalous, insatiable), " +
          "NAME|romance|OTHER NAME: STAGE, FEELING (stage: strangers, flirting, dating, lovers, exes; feeling: curious, drawn, smitten, in love, cooling; strangers only if they have barely met; exes only for two people who really were lovers before), " +
          "NAME|spark|cool, warm, heated or burning (how heated things are right now), " +
          "NAME|curious+|SOMETHING THEY SAID THEY WANT TO TRY, NAME|limit+|SOMETHING THEY REFUSED, NAME|secret+|A HIDDEN AFFAIR, RIVAL LOVER OR DESIRE, " +
          "NAME|experience|first time, some or experienced (ONLY if the story itself has plainly said or shown how experienced they are; never guess). " +
          "Use You for the player. A character may have several romances. For anyone under 18 write only NAME|age|NUMBER. " +
          "Only tags, one per line, each exactly like %%Nico|spark|warm%% . No story, no summaries.]\n";
        // start the reply with the first tag already begun (like Genesis does), using a real name
        // from the story, so the AI writes tags instead of story or a summary
        const lead = here[0] || Object.values(H()).find(h => hasName(recent, h.name));
        let who = lead ? lead.name : "";
        if (!who) {
          const pl = playerAliases();
          const c = storyCards.find(c => c && CHAR_TYPES.includes(lc(c.type)) && c.title && !pl.includes(lc(c.title)) &&
            !isBlocked(c.title) && !cardLooksMinor(c.entry) && hasName(recent, c.title.split(/\s+/)[0]));
          if (c) who = c.title;
        }
        E().primer = who ? "%%" + who + "|" + (H()[lc(who)] ? "spark" : "age") + "|" : "%%";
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
          if (h.exp) s += "; " + (h.exp === "first time" ? "has never been intimate with anyone: nervous, takes it at their own pace and needs reassurance; their first time is a big moment"
            : h.exp === "some" ? "has some experience" : "is very experienced and confident") +
            (h.expHidden ? " (keep this hidden: let it show only through how they act, never state it outright unless they choose to tell)" : "");
          notes.push(s + ".");
        }
        notes.push("Romance is between adults only. Each character acts on their nature: a shy or loyal one hesitates; a free-spirited or scandalous one flirts openly, may juggle several lovers, keeps affairs secret and causes jealousy or gossip. Things go further only with clear agreement in the story, never past a limit.");
        // Heat: how far intimate scenes go, once things are heated and both have clearly agreed
        if (here.some(h => h.spark === "heated" || h.spark === "burning") || /\b(undress\w*|bedroom|intimate|intimacy|aroused)\b/i.test(recent))
          notes.push("Heat " + S.heat + ": when both characters have clearly agreed to be intimate, " + HEAT[S.heat].charAt(0).toLowerCase() + HEAT[S.heat].slice(1));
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
        // the reply may restate the tag the primer began ("Mara|age|30%%"): then only add "%%"
        const pr = E().primer || "";
        const restated = /^\s*(?:%%|<<)/.test(text) || /^\s*[^|\n%<>]{1,40}\|\s*[^|\n%<>]{1,20}\|/.test(text);
        // the primer only belongs if the reply carries on a tag (it has %% or >> in it)
        const carries = /%%|>>/.test(text);
        const got = applyTags((restated ? (/^\s*(?:%%|<<)/.test(text) ? "" : "%%") : carries ? pr : "") + text);
        E().primer = "";
        E().lastUpdate = got ? turn() : turn() - CFG.every + 2;   // nothing usable: try again in 2 turns
        syncHeartsCard();
        settings();
        // 1.2.4: no usable tags and a reply that reads as story (a Guide: AI Dungeon adds the player's
        // guide after the scripts and the AI follows it): show the story instead of a blank turn
        const story = String(text).replace(/%%[^%\n]*\|[^%\n]*\|[^%\n]*%%/g, "").replace(/%%[^\n]*$/, "").replace(/%%/g, "").replace(/\u200B/g, "").trim();
        if (got <= 0 && story.length >= 60 && story.split(/\s+/).length >= 10 && !/\|/.test(story)) { log("Ember: the update turn came back as story (a Guide?), showing it"); return { text: story }; }
        return { text: ZW };                                 // hidden turn: shows nothing in the story
      }
      // Genesis tags still in the text means Ember runs above Genesis
      if (/@@[^@\n|]+\|[^@\n|]+\|[^@\n]+@@/.test(text)) E().orderWarning = true;
      else if (/\S/.test(text.replace(ZW, ""))) E().orderWarning = false;
      text = text.replace(TAG, "").replace(/(?:<<|%%)[^<>%\n]*$/, "");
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
