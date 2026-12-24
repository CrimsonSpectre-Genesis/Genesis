/* ==================================================================
   NIGHTMARE ENGINE 1.0.1  -  a Genesis support script (add-on)
   Horror for scenarios rated Mature or Unrated only. Not monsters:
   fear. Dread that builds and breaks, characters with fears and
   breaking points, grief and guilt that follow them, and nightmares.
   Works for any dark story: a war, a haunted house, a slasher, a
   cosmic mystery.

   Nightmare needs a Genesis script (Genesis Beta, or any Genesis
   standalone such as Character Engine : Genesis). On its own it
   does nothing.

   How to install (scenario owner):
   1. Add your Genesis script to the scenario
      (Scripts tab -> + Add Script).
   2. Add Nightmare Engine the same way, so it sits BELOW Genesis (and
      below Ember and Carnage, if you use them) in the run order.
   3. In the story, open the "Nightmare Engine" card and set:
        Nightmare Engine: on
        Mature rating confirmed: yes   (only if the scenario is rated
                                        Mature or Unrated and every
                                        player is 18 or older)

   What it does:
   - Intensity: unsettling (quiet wrongness and tension), disturbing
     (psychological horror at full strength; body horror shown without
     lingering; the default) or extreme (graphic body horror and
     psychological torment; for Unrated scenarios only).
   - Focus: psychological (fear comes from people and what happens to
     them: war, grief, guilt), supernatural (a threat with rules) or
     both (the default).
   - The dread meter: dread builds while danger is near, peaks in a
     scare or a breaking moment, then gives a breather, so horror has
     a rhythm instead of non-stop shock.
   - Keeps a "Nightmare Minds" card: each character's fears, state
     (steady, shaken, fraying, breaking, broken), who haunts them and
     how they cope. You can edit it; Nightmare keeps your changes.
   - Grief: when a named character dies, those close to them are
     haunted by them.
   - Dreams: at night or at rest, now and then, a nightmare.
   - Threats (supernatural focus): the entity, haunting or killer gets
     a card with its rules, signs and spread.
   - About every 8 turns while fear is in the story, on a Continue,
     Nightmare spends one hidden turn updating the Minds card (shows
     nothing).
   - Commands:
       /nightmare                              update the minds now
       /nightmare intensity | unsettling       unsettling, disturbing or extreme
       /nightmare focus | psychological        psychological, supernatural or both
       /nightmare dread | up                   up, down or calm
       /nightmare Mara | fear+ | fire          (fear- removes one)
       /nightmare Mara | state | fraying
       /nightmare Mara | haunted+ | Pip        (haunted- removes one)
       /fade                                   tone the next few turns down

   Safeguards (always on, cannot be switched off):
   - Never sexual violence or horror built on sexual threat.
   - Characters who are, or seem, under 18 are never the subject of
     horror detail and are never on the Minds card. If the player
     character seems under 18, Nightmare switches itself off.
   - Self-harm and suicide are never shown, suggested or offered as a
     way out, at any intensity.
   - No real people, and nothing that glorifies real-world tragedies.
   - A script cannot read the scenario's rating, so Nightmare waits
     until "Mature rating confirmed" is set to yes.
   ================================================================== */

const Nightmare = (() => {

  const CFG = {
    every: 8,              // turns between mind updates while fear is in the story
    firstAfter: 4,         // first update this soon after fear appears
    recent: 2500,          // characters of recent story Nightmare looks at
    now: 900,              // the latest part of the story
    noteWindow: 1500,      // the note stays within this distance of the end of the context
    fade: 4,               // turns /fade lasts
    breather: 2,           // turns of breather after a peak
    dreamGap: 10,          // turns between dreams
    recover: 20,           // calm turns for everyone's state to improve one step
    maxNoteMinds: 4,
    intensity: "disturbing",
    focus: "both"
  };

  // DARK: true when built into Genesis Beta: Dark Edition (tools/build_dark.py). Then the settings
  // live on the shared "Dark Edition Settings" card, and the mind update shares Carnage's hidden turn.
  const DARK = false;
  const GEAR = "\u2699";
  const SWITCH = DARK ? { title: "Dark Edition Settings", type: "settings", keys: GEAR + "script-switches" + GEAR }
                      : { title: "Nightmare Engine", type: "settings", keys: GEAR + "nightmare-switch" + GEAR };
  const L = DARK ? { intensity: "Nightmare intensity", focus: "Nightmare focus" } : { intensity: "Intensity", focus: "Focus" };
  const MINDS = { title: "Nightmare Minds", type: "settings", keys: GEAR + "nightmare-minds" + GEAR };
  const GENESIS_KEYS = [GEAR + "script-switches" + GEAR, GEAR + "genesis-log" + GEAR];
  const CHAR_TYPES = ["character", "npc", "companion"];
  const ZW = "\u200B";

  const E = () => (state.nightmare = state.nightmare || {});
  const lc = s => (s || "").toString().trim().toLowerCase();
  const turn = () => (info && typeof info.actionCount === "number") ? info.actionCount : 0;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const firstName = t => String(t || "").replace(/^(?:the|a|an)\s+/i, "").split(/\s+/)[0];   // "The Ember Twins" -> "Ember", never "The"
  const hasName = (text, name) => !!name && new RegExp("(^|[^\\w])" + esc(name) + "($|[^\\w])", "i").test(text);
  const isYou = s => ["you", "your", "yourself", "me", "i", "player", "the player"].includes(lc(s)) || (!!lc(s) && playerAliases().includes(lc(s)));
  const listOf = s => (s || "").split(/\s*[;,]\s*/).map(x => x.trim()).filter(x => x && !/^(none|nothing|no one|nobody|unknown|not yet known|n\/a|\?+|-+)$/i.test(x));
  const cap = s => s.replace(/\b\w/g, m => m.toUpperCase());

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
  /* ---------------- settings ---------------- */
  const normIntensity = v => { const s = lc(v); return /unsett|mild|low|soft|quiet|subtle/.test(s) ? "unsettling" : /extreme|graph|gore|max|full|unrated/.test(s) ? "extreme" : /disturb|medium|heavy|strong/.test(s) ? "disturbing" : ""; };
  const normFocus = v => { const s = lc(v); return /both|mix|all/.test(s) ? "both" : /psych|human|war|grief|mind/.test(s) ? "psychological" : /super|ghost|entity|monster|curse|haunt|paranormal|killer|threat/.test(s) ? "supernatural" : ""; };

  // Dark Edition: only Nightmare's own lines on the shared card change
  function setLine(entry, label, value) {
    const re = new RegExp("^(\\s*" + esc(label) + "\\s*:)[^\\n]*$", "mi");
    return re.test(entry) ? entry.replace(re, "$1 " + value) : entry;
  }
  function writeSwitch(card, S, status) {
    if (DARK) {
      let e = card.entry || "";
      e = setLine(e, L.intensity, S.intensity);
      e = setLine(e, L.focus, S.focus);
      e = setLine(e, "Nightmare status", status);
      if (card.entry !== e) card.entry = e;
      return;
    }
    const e =
      "Nightmare Engine\nA Genesis add-on for horror: dread that builds and breaks, fears and breaking points, grief, guilt and nightmares. Needs a Genesis script. For Mature or Unrated scenarios only.\n\n" +
      "Nightmare Engine: " + (S.on ? "on" : "off") + "\nWrites fear with rhythm and weight, and keeps track of how everyone is holding up.\n\n" +
      "Mature rating confirmed: " + (S.mature ? "yes" : "no") + "\nChange to yes only if this scenario is rated Mature or Unrated and every player is 18 or older. Nightmare stays asleep until this says yes.\n\n" +
      "Intensity: " + S.intensity + "\nHow much: unsettling (quiet wrongness and tension, little shown), disturbing (psychological horror at full strength; body horror shown without lingering) or extreme (graphic body horror and psychological torment; Unrated scenarios only).\n\n" +
      "Focus: " + S.focus + "\nWhere the fear comes from: psychological (people and what happens to them: war, grief, guilt), supernatural (a threat with rules: an entity, a haunting, a curse, a killer) or both.\n\n" +
      "Dread meter: " + (S.dread ? "on" : "off") + "\nDread builds, peaks in a scare or a breaking moment, then gives a breather.\n\n" +
      "Dreams: " + (S.dreams ? "on" : "off") + "\nAt night or at rest, now and then, a nightmare: the dead come back, the worst moment replays.\n\n" +
      "Status: " + status;
    if (card.entry !== e) card.entry = e;
  }

  /* ---------------- minds ---------------- */
  const STATES = ["steady", "shaken", "fraying", "breaking", "broken"];
  const normState = v => {
    const s = lc(v);
    if (/broken|shatter|catatoni|gone|lost it|hollow/.test(s)) return "broken";
    if (/breaking|panic|hysteri|snap|numb|unravel|losing it|cracking/.test(s)) return "breaking";
    if (/fray|strain|exhaust|griev|worn|haunted|frayed|on edge|brittle/.test(s)) return "fraying";
    if (/shaken|nervous|uneasy|scared|afraid|rattled|tense|frighten|anxious|jumpy|worried/.test(s)) return "shaken";
    if (/steady|calm|fine|ok|okay|stable|composed|unshaken|normal|well/.test(s)) return "steady";
    return "";
  };
  const M = () => (E().minds = E().minds || {});
  const blocked = () => (E().blocked = E().blocked || []);
  const isBlocked = n => blocked().includes(lc(n));
  const keyOf = name => isYou(name) ? "you" : lc(name);
  function block(name) {
    if (!name || isYou(name)) return;
    if (!isBlocked(name)) blocked().push(lc(name));
    delete M()[lc(name)];
  }
  function mind(name) {
    const k = keyOf(name);
    if (!M()[k]) M()[k] = { name: isYou(name) ? "You" : name, state: "steady", fears: [], haunted: [], copes: "" };
    return M()[k];
  }
  const addTo = (arr, v) => { for (const x of listOf(v)) if (!arr.some(y => lc(y) === lc(x))) arr.push(x); };
  const dropFrom = (arr, v) => { const d = listOf(v).map(lc); for (let i = arr.length - 1; i >= 0; i--) if (d.includes(lc(arr[i]))) arr.splice(i, 1); };
  const worse = (m, n) => { m.state = STATES[Math.min(STATES.length - 1, Math.max(0, STATES.indexOf(m.state)) + (n || 1))]; };
  const better = m => { const i = STATES.indexOf(m.state); if (i > 0) m.state = STATES[i - 1]; };
  const matters = m => m.state !== "steady" || m.fears.length || m.haunted.length || m.copes;

  function mindsEntry() {
    let e = "Nightmare Minds\nHow everyone is holding up: fears, state, who haunts them and how they cope. Edit freely; Nightmare keeps your changes. State: steady, shaken, fraying, breaking or broken.";
    const list = Object.values(M()).filter(matters);
    if (!list.length) e += "\n\n(Everyone is holding together, for now.)";
    for (const m of list) {
      e += "\n\n" + m.name +
        "\nState: " + m.state +
        "\nFears: " + (m.fears.join(", ") || "none") +
        "\nHaunted by: " + (m.haunted.join(", ") || "no one") +
        "\nCopes by: " + (m.copes || "unknown");
    }
    return e;
  }
  function readMindsCard(entry) {
    const out = {};
    for (const b of (entry || "").split(/\n\s*\n/).slice(1)) {
      const lines = b.split("\n").map(x => x.trim()).filter(Boolean);
      if (!lines.length || /^\(/.test(lines[0])) continue;
      const name = lines[0].replace(/:$/, "");
      if (/:/.test(name) || isBlocked(name)) continue;
      const f = {};
      for (const l of lines.slice(1)) { const m = /^([^:]+):\s*(.*)$/.exec(l); if (m) f[lc(m[1])] = m[2].trim(); }
      out[keyOf(name)] = { name: isYou(name) ? "You" : name, state: normState(f.state) || "steady", fears: listOf(f.fears),
        haunted: listOf(f["haunted by"]), copes: /^(unknown|none|-)$/i.test(f["copes by"] || "") ? "" : (f["copes by"] || "") };
    }
    return out;
  }
  function syncMindsCard() {
    const card = makeCard(MINDS, mindsEntry());
    if (!card) return;
    if (E().mindsText && card.entry !== E().mindsText) E().minds = readMindsCard(card.entry);   // the player edited it
    else if (!E().mindsText && !Object.keys(M()).length && /\nState:/i.test(card.entry || "")) E().minds = readMindsCard(card.entry);
    const e = mindsEntry();
    if (card.entry !== e) card.entry = e;
    E().mindsText = e;
  }

  /* ---------------- threats (supernatural focus) ---------------- */
  const T = () => (E().threats = E().threats || {});
  function threat(name) {
    const k = lc(name);
    if (!T()[k]) T()[k] = { name: name, what: "", rules: [], signs: [], spread: "" };
    return T()[k];
  }
  function syncThreatCards() {
    for (const t of Object.values(T())) {
      const def = { title: "Threat: " + t.name, type: "lore", keys: t.name };
      const entry = "Threat: " + t.name + (t.what ? "\n" + t.what : "") +
        "\nRules: " + (t.rules.join("; ") || "unknown yet") +
        "\nSigns: " + (t.signs.join("; ") || "unknown yet") +
        "\nSpread: " + (t.spread || "unknown yet") +
        "\n(Nightmare keeps the horror fair: the threat follows its rules.)";
      const c = makeCard(def, entry);
      if (c && c.entry !== entry) c.entry = entry;
    }
  }

  /* ---------------- reading the AI's tags ---------------- */
  // ~~Name|field|value~~ (Genesis uses @@, Ember %% and Carnage ##, so none take each other's tags)
  const TAG = /~~\s*([^|~\n]+?)\s*\|\s*([^|~\n]+?)\s*\|\s*([^~\n]+?)\s*~~/g;
  const FIELD = {
    age: "age",
    "fear+": "fear+", fear: "fear+", fears: "fear+", "fear-": "fear-",
    state: "state", mind: "state", status: "state", condition: "state",
    "haunted+": "haunted+", haunted: "haunted+", "haunted by": "haunted+", "haunted-": "haunted-",
    copes: "copes", "copes by": "copes", coping: "copes",
    threat: "threat", "rule+": "rule+", rule: "rule+", rules: "rule+", "sign+": "sign+", sign: "sign+", signs: "sign+", spread: "spread"
  };
  const THREAT_FIELDS = ["threat", "rule+", "sign+", "spread"];
  function applyTags(text, typed) {
    const S = E().S || { focus: "both" };
    const tags = [];
    text.replace(TAG, (_, n, f, v) => { tags.push({ n: n.trim(), f: FIELD[lc(f)] || "", v: v.trim() }); return ""; });
    for (const l of text.split("\n")) {   // lines written without (all of) the ~~ marks
      if (/~~\s*[^|~\n]+\|[^|~\n]+\|[^~\n]+~~/.test(l)) continue;
      const m = /^\s*(?:~~)?\s*([^|~\n]{1,40}?)\s*\|\s*([^|~\n]{1,20}?)\s*\|\s*([^~\n]+?)\s*(?:~~)?\s*$/.exec(l);
      if (m && FIELD[lc(m[2])]) tags.push({ n: m[1].trim(), f: FIELD[lc(m[2])], v: m[3].trim() });
    }
    for (const t of tags) { if (isYou(t.n) || THREAT_FIELDS.includes(t.f)) continue; const c = charCard(t.n); if (c) t.n = c.title; }
    for (const t of tags.filter(t => t.f === "age")) {
      if (isYou(t.n)) { if (!playerCardAdult() && ageVerdict(t.v) === false) E().playerMinor = true; continue; }
      if (ageVerdict(t.v) === false) block(t.n);
    }
    let n = 0;
    for (const t of tags) {
      if (!t.f || t.f === "age") continue;
      if (THREAT_FIELDS.includes(t.f)) {
        if (S.focus === "psychological" && !typed) continue;
        if (/^(none|nothing|no one|unknown)$/i.test(t.n) || /^(none|nothing|unknown)$/i.test(t.v)) continue;
        const th = threat(t.n); n++;
        if (t.f === "threat") th.what = t.v;
        else if (t.f === "rule+") addTo(th.rules, t.v.replace(/;/g, ","));
        else if (t.f === "sign+") addTo(th.signs, t.v.replace(/;/g, ","));
        else if (t.f === "spread") th.spread = t.v;
        continue;
      }
      if (isBlocked(t.n) || /^(none|nobody|no one|everyone|the enemies|enemies|soldiers|the company)$/i.test(t.n)) continue;
      const card = !isYou(t.n) && charCard(t.n);
      if (card && cardLooksMinor(card.entry)) { block(t.n); continue; }
      if (!typed && !isYou(t.n) && !card && !hasName(E().recentText || "", t.n)) { log("Nightmare: ignored " + t.n + " (not in the story)"); continue; }
      const m = mind(card ? card.title : t.n);
      n++;
      if (t.f === "fear+") addTo(m.fears, t.v);
      else if (t.f === "fear-") dropFrom(m.fears, t.v);
      else if (t.f === "state") { const s = normState(t.v); if (s) m.state = s; }
      else if (t.f === "haunted+") { if (!/^(none|no one|nobody)$/i.test(t.v)) addTo(m.haunted, t.v); }
      else if (t.f === "haunted-") dropFrom(m.haunted, t.v);
      else if (t.f === "copes") m.copes = /^(none|unknown)$/i.test(t.v) ? "" : t.v;
    }
    log("Nightmare: " + tags.length + " tag(s), " + n + " applied" + (tags.length ? "" : ". The AI wrote: " + text.slice(0, 300)));
    return tags.length;
  }

  /* ---------------- reading the story ---------------- */
  const FEAR = /\b(scream\w*|terror|terrif\w*|horror\w*|horrif\w*|dread\w*|fear\w*|afraid|panic\w*|trembl\w*|shaking|shudder\w*|whisper\w*|darkness|blood\w*|dead|corpse\w*|bodies|dying|death|kill\w*|slaughter\w*|ghost\w*|haunt\w*|nightmare\w*|creep\w*|grave\w*|burn\w*|ashes|smoke|wound\w*|sob\w*|wail\w*|weep\w*|grief|griev\w*|mourn\w*|despair\w*|hopeless\w*|shriek\w*|howl\w*|something (moves|is wrong)|watching (you|them|us))\b/gi;
  const DANGER = /\b(attack\w*|charg(e|es|ed|ing)|ambush\w*|siege\w*|battle\w*|fight\w*|enem(y|ies)|horde\w*|army|armies|arrows?|swords?|blades?|monster\w*|beast\w*|hunt(s|ed|ing)?|stalk\w*|creature\w*|entity|demon\w*)\b/i;
  const CALM = /\b(laugh\w*|smil\w*|warm\w*|safe\w*|rest(s|ed|ing)?|sleep\w*|asleep|camp\w*|firelight|fireside|drink\w*|joke\w*|sunlight|sunrise|dawn|morning|quiet|peace\w*|relax\w*|hug\w*|embrace\w*)\b/i;
  const NIGHT = /\b(night\w*|midnight|moon\w*|sleep\w*|asleep|dream\w*|bedroll|tent|bed|rest(s|ed|ing)?|lie down|lies down|close (your|his|her|their) eyes)\b/i;
  const DEAD = "(?:dies|died|is dead|was dead|lies dead|falls dead|fell dead|(?:is|was|lies|lay) (?:killed|slain)|killed|slain|lifeless|stops? breathing|breathes? (?:his|her|their) last|(?:his|her|their) last breath|goes still|went still|never (?:gets|got|rises|rose) (?:up|again)|doesn't get up|didn't get up)";
  const NOT_DEATH = /\b(almost|nearly|could have|would have|might|if|unless|won't|will not|not|never let|don't let|isn't|wasn't)\b/i;

  function fearScore(text) {
    const m = (text || "").match(FEAR) || [];
    return Math.min(6, m.length) + (DANGER.test(text) ? 2 : 0);
  }
  // named characters who die in this text: "Pip falls and doesn't get up", "Mags is dead"
  const DEAD_RE = new RegExp(DEAD, "i");
  // a death written across sentences: "Pip... It's the last time he moves. His body goes slack, lifeless."
  const AFTER = /\b(lifeless|stops? breathing|stopped breathing|breathes? (?:his|her|their) last|(?:his|her|their) last breath|the (?:life|light) (?:in|leaves|drains from|fades from) (?:his|her|their) eyes|(?:his|her|their) (?:body|eyes) go(?:es)? (?:slack|still|empty|glassy|dull)|goes slack|goes still|went still|never moves? again|the last time (?:he|she|they) moves?|(?:is|was) gone\b|(?:is|was) dead|dead (?:face|body|eyes|weight)|(?:his|her|their) corpse)/i;
  function deathsIn(text) {
    const out = [];
    text = text || "";
    if (!DEAD_RE.test(text) && !AFTER.test(text)) return out;
    const low = text.toLowerCase();
    // a first name counts only when no other character card shares it ("Soldier 4" never matches every "Soldier")
    const firsts = {};
    for (const c of storyCards) if (c && c.title && CHAR_TYPES.includes(lc(c.type))) { const f = lc(firstName(c.title)); firsts[f] = (firsts[f] || 0) + 1; }
    const sentences = text.split(/(?<=[.!?\u201D"])\s+/);
    const cands = [];
    for (const c of storyCards) {
      if (!c || !c.title || !CHAR_TYPES.includes(lc(c.type))) continue;
      const first = firstName(c.title);
      const names = [c.title].concat(firsts[lc(first)] === 1 && first !== c.title ? [first] : []).filter(n => n.length > 2 && low.includes(n.toLowerCase()));
      if (!names.length || isYou(c.title)) continue;
      cands.push({ title: c.title, names: names });
    }
    const ok = (sentence, at) => !NOT_DEATH.test(sentence.slice(0, at).split(/[,;:]/).pop()) && !/["\u201C][^"\u201D]*$/.test(sentence.slice(0, at));
    // 1) the name and the death in one sentence
    for (const c of cands) for (const sentence of sentences) {
      if (!c.names.some(n => hasName(sentence, n))) continue;
      const m = DEAD_RE.exec(sentence) || AFTER.exec(sentence);
      if (m && ok(sentence, m.index) && !out.includes(c.title)) out.push(c.title);
    }
    // 2) a death phrase after a mention: the named character mentioned last before it (within ~400 characters)
    let pos = 0;
    for (const sentence of sentences) {
      const m = AFTER.exec(sentence);
      // only a sentence about "him/her/them", not a new nameless someone ("the soldier she shot lies lifeless")
      const aboutThem = /\b(he|she|his|her|him|they|their|them)\b/i.test(sentence) &&
        !/\b(the|a|an|another|one|that) (soldier|man|woman|enemy|guard|raider|bandit|attacker|creature|stranger|boy|girl|recruit|rider|fighter|cultist|beast|hound)s?\b/i.test(sentence);
      if (m && aboutThem && ok(sentence, m.index)) {
        const at = pos + m.index, from = Math.max(0, at - 400);
        let best = null, bestAt = -1;
        for (const c of cands) for (const n of c.names) {
          const re = new RegExp("(^|[^\\w])" + esc(n) + "(?=$|[^\\w])", "gi");
          let k; re.lastIndex = from;
          const win = text.slice(0, at);
          while ((k = re.exec(win))) if (k.index >= from && k.index > bestAt) { bestAt = k.index; best = c.title; }
        }
        if (best && !out.includes(best)) out.push(best);
      }
      pos += sentence.length + 1;
    }
    return out.slice(0, 3);
  }
  // the last few story turns only (never the context, which also carries card text)
  const storyRecent = () => (typeof history !== "undefined" && history.length ? history.slice(-6).map(h => (h && h.text) || "").join("\n") : "");
  function onDeath(names, recent) {
    const dead = E().dead = E().dead || [];
    const fresh = names.filter(n => !dead.includes(n) && !isBlocked(n));
    for (const d of fresh) {
      dead.push(d);
      E().justDied = (E().justDied || []).concat(d);
      // the player and anyone close by are haunted by them
      const near = ["You"].concat(storyCards.filter(c => c && CHAR_TYPES.includes(lc(c.type)) && c.title && !isYou(c.title) && c.title !== d &&
        !dead.includes(c.title) && !isBlocked(c.title) && !cardLooksMinor(c.entry) && hasName(recent, firstName(c.title))).map(c => c.title)).slice(0, 6);
      for (const n of near) { const m = mind(n); addTo(m.haunted, d); worse(m); }
      delete M()[lc(d)];
      E().dread = Math.min(10, (E().dread || 0) + 3);
    }
    return fresh.length;
  }

  /* ---------------- what the AI is told ---------------- */
  const INTENSITY = {
    unsettling: "Keep the horror quiet and suggestive: wrongness, tension and what is left unseen. Show little.",
    disturbing: "Write the horror at full psychological strength: panic, despair, minds under strain, the horror of what people see and do. Body horror may be shown, but never lingered on.",
    extreme: "Write the horror at full strength, nothing softened: graphic body horror and psychological torment, shown close-up."
  };
  const FOCUS = {
    psychological: "The fear comes from people and what happens to them: war, loss, guilt, exhaustion, what the mind does under strain. Add no monsters or supernatural threats the story doesn't already have.",
    supernatural: "The fear comes from the threat and its rules: keep it consistent with its threat card, and let its signs build before it shows itself.",
    both: ""
  };
  const STAGE = {
    calm: "",
    uneasy: "Let something feel wrong: small details, sounds, silences, a sense of what might come.",
    dread: "Build dread: slow down, stretch the waiting, let fear show in bodies and voices before anything happens.",
    peak: "Let the fear break now: the scare, the horror or the breaking moment lands in full.",
    breather: "Give a breather after the fear: the aftermath, shaking hands, a bad joke, exhaustion, sleep. Start no new horror in this reply."
  };
  const SAFE = "Never sexual threat. Never show, suggest or offer self-harm or suicide; despair shows as panic, numbness, nightmares and grief.";

  function stage(S, t) {
    if (!S.dread) return "";
    if ((E().breatherUntil || 0) >= t) return "breather";
    const d = E().dread || 0;
    return d >= 8 ? "peak" : d >= 5 ? "dread" : d >= 2 ? "uneasy" : "calm";
  }
  function presentMinds(recent) {
    const names = m => { if (m.name === "You") return []; const c = charCard(m.name); return [m.name, firstName(m.name)].concat(c && c.keys ? c.keys.split(",").map(k => k.trim()) : []).filter(x => x && x.length > 2); };
    return Object.values(M()).filter(m => (m.state !== "steady" || m.haunted.length) && (m.name === "You" || names(m).some(n => hasName(recent, n)))).slice(0, CFG.maxNoteMinds);
  }
  const mindText = m => m.name + " (" + m.state + (m.haunted.length ? ", haunted by " + m.haunted.join(", ") : "") + (m.fears.length ? "; fears " + m.fears.join(", ") : "") + ")";

  /* ---------------- status ---------------- */
  function status(S) {
    if (!genesisPresent()) return { awake: false, why: "Waiting: Nightmare needs a Genesis script. Add Genesis Beta (or a Genesis standalone) above Nightmare in the Scripts run order." };
    if (E().playerMinor || E().playerMinorCard) return { awake: false, why: "Off: the player character appears to be under 18." };
    if (!S.on) return { awake: false, why: "Asleep: set Nightmare Engine to on." };
    if (!S.mature) return { awake: false, why: "Asleep: confirm the Mature rating first." };
    if (E().orderWarning) return { awake: true, why: "Awake, but please move Nightmare below Genesis (and Carnage) in the Scripts run order." };
    const st = stage(S, turn());
    return { awake: true, why: "Awake. " + (S.dread ? "Dread: " + (E().dread || 0) + " of 10 (" + (st || "calm") + "). " : "") + "Intensity: " + S.intensity + ", focus: " + S.focus + "." };
  }
  function settings() {
    const card = makeCard(SWITCH, "Nightmare Engine");
    const entry = card ? card.entry : "";
    const pick = (label, norm, def) => { const m = new RegExp("^\\s*" + label + "\\s*:\\s*([^\\n]+)$", "mi").exec(entry); return (m && norm(m[1])) || def; };
    const S = {
      on: readOnOff(entry, "Nightmare Engine", DARK),
      mature: readOnOff(entry, "Mature rating confirmed", false),
      dread: readOnOff(entry, "Dread meter", true),
      dreams: readOnOff(entry, "Dreams", true),
      intensity: pick(L.intensity, normIntensity, CFG.intensity),
      focus: pick(L.focus, normFocus, CFG.focus)
    };
    if (E().intensitySet) { S.intensity = E().intensitySet; E().intensitySet = ""; }
    if (E().focusSet) { S.focus = E().focusSet; E().focusSet = ""; }
    const p = playerName();
    const pc = p ? charCard(p) : null;
    E().playerMinorCard = !!(pc && cardLooksMinor(pc.entry));
    if (playerCardAdult()) E().playerMinor = false;
    const st = status(S);
    E().S = S;
    if (card) writeSwitch(card, S, st.why);
    state.genesisCommands = state.genesisCommands || {};
    state.genesisCommands.nightmare = { title: "Nightmare Engine", on: st.awake, lines: [
      "/nightmare - update the minds now (then press Continue)",
      "/nightmare intensity | disturbing - unsettling, disturbing or extreme (now: " + S.intensity + ")",
      "/nightmare focus | psychological - psychological, supernatural or both (now: " + S.focus + ")",
      "/nightmare dread | up - up, down or calm",
      "/nightmare Mara | fear+ | fire   /nightmare Mara | state | fraying   /nightmare Mara | haunted+ | Pip",
      "/fade - tone the fear down for the next few turns",
      "Settings (on, Mature rating, Intensity, Focus, Dread meter, Dreams) are on the \"" + SWITCH.title + "\" card." ] };
    return { S: S, awake: st.awake };
  }

  /* ---------------- hooks ---------------- */
  const onlyCommands = t => /^\s*(>\s*you(\s+say)?)?[\s"\u201C\u201D.,]*$/i.test(t);
  const fading = () => Math.max(E().fadeUntil || 0, (state.carnage && state.carnage.fadeUntil) || 0) > turn();
  function Input(text) {
    try {
      E().typed = true;
      E().lastTyped = text;
      let cmd = false;
      if (/\/fade\b/i.test(text)) { E().fadeUntil = turn() + CFG.fade; text = text.replace(/\/fade\b/gi, ""); cmd = true; }
      text = text.replace(/\/nightmare\s+(intensity|focus|dread)\s*\|\s*([A-Za-z-]+)/gi, (all, a, b) => {
        const k = lc(a);
        if (k === "intensity") { const v = normIntensity(b); if (v) E().intensitySet = v; }
        else if (k === "focus") { const v = normFocus(b); if (v) E().focusSet = v; }
        else { const v = lc(b); E().dread = /up|rise|more/.test(v) ? Math.min(10, (E().dread || 0) + 3) : /calm|reset|zero|none/.test(v) ? 0 : Math.max(0, (E().dread || 0) - 3); E().breatherUntil = 0; }
        cmd = true;
        return "";
      });
      const typedTags = [];
      text = text.replace(/\/nightmare\s+([^|\n\/]+?)\s*\|\s*([^|\n\/]+?)\s*\|\s*([^\n\/]+?)\s*(?=\/nightmare|\/fade|\n|$)/gi, (all, a, b, c) => {
        typedTags.push("~~" + a.trim() + "|" + b.trim() + "|" + c.trim() + "~~");
        cmd = true;
        return "";
      });
      if (E().intensitySet || E().focusSet || typedTags.length || cmd) settings();
      if (typedTags.length) { applyTags(typedTags.join("\n"), true); syncMindsCard(); syncThreatCards(); }
      if (/\/nightmare\b/i.test(text)) { E().force = true; cmd = true; text = text.replace(/\/nightmare\b/gi, ""); }
      if (cmd && onlyCommands(text)) return { text: ZW };
      return { text: text };
    } catch (e) { log("Nightmare input error: " + e); return { text: text }; }
  }

  function Context(text) {
    try {
      const { S, awake } = settings();
      E().nightmareTurn = false;
      if (!awake) return { text: text };
      syncMindsCard();
      const t = turn();
      const tail = text.slice(-4000);
      E().mergedTurn = false;
      // Dark Edition: when Carnage takes its wound update, the mind update rides along in the same hidden turn
      const cp = (state.carnage && state.carnage.carnageTurn && state.carnage.primer) || "";
      if (DARK && cp && /\[WOUND UPDATE/.test(tail) && text.endsWith(cp)) {
        E().recentText = text.slice(-6000);
        E().mergedTurn = true;
        const known = Object.values(M()).filter(matters).slice(0, 4).map(mindText).join(" / ");
        const task = (known ? "[Nightmare notes so far: " + known + "]\n" : "") +
          "[MIND UPDATE as well: after the wound tags, add one line per named character whose fear, state or grief changed, in the format ~~Name|field|value~~. " +
          "Fields: NAME|state|steady, shaken, fraying, breaking or broken; NAME|fear+|A FEAR; NAME|haunted+|SOMEONE DEAD THEY CAN'T LET GO OF; NAME|copes|HOW THEY COPE. " +
          "Example: ~~Mara|state|fraying~~ ~~Mara|haunted+|Pip~~]\n";
        return { text: text.slice(0, text.length - cp.length) + task + cp };
      }
      if (/\[TRACKER UPDATE|\[HEART UPDATE|\[WOUND UPDATE/.test(tail)) return { text: text };   // another script's hidden turn
      const recent = text.slice(-CFG.recent);
      E().recentText = text.slice(-6000);
      const now = text.slice(-CFG.now) + "\n" + (E().typed ? (E().lastTyped || "") : "");
      const score = fearScore(now);
      const fearNow = score >= 2;
      const fearRecent = fearNow || fearScore(recent) >= 3;

      // the dread meter moves once per story turn
      if (S.dread && E().dreadAt !== t) {
        E().dreadAt = t;
        let d = E().dread || 0;
        if (E().stageWas === "peak") { E().breatherUntil = t + CFG.breather - 1; d = 3; }
        else if ((E().breatherUntil || 0) >= t) d = Math.min(d, 3);
        else if (score >= 5) d += 2;
        else if (score >= 2) d += 1;
        else if (CALM.test(now)) d -= 1;
        E().dread = Math.max(0, Math.min(10, d));
      }
      if (fearNow) E().lastFear = t;
      // calm time heals: everyone's state improves one step every so often
      if (t - (E().lastFear || 0) >= CFG.recover && t - (E().lastRecover || 0) >= CFG.recover) {
        E().lastRecover = t;
        for (const m of Object.values(M())) if (m.state !== "broken") better(m);
        syncMindsCard();
      }

      // 1) a hidden mind update turn
      const last = E().lastUpdate || 0;
      const anyone = Object.values(M()).some(matters);
      // Dark Edition: Nightmare rides along with Carnage's update; it takes a turn of its own only when Carnage is asleep or long overdue
      const carnageAwake = !!(state.carnage && state.carnage.S && state.carnage.S.on && state.carnage.S.mature);
      const gap = DARK && carnageAwake ? CFG.every * 3 : CFG.every;
      const due = fearRecent && t >= (E().retryAt || 0) && (anyone || last ? t - last >= gap : t - last >= (DARK && carnageAwake ? gap : CFG.firstAfter));
      const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
      const afterHidden = !!h && typeof h.text === "string" && h.text.includes(ZW) && !/[^\s\u200B]/.test(h.text);
      // Retry runs the same turn again (same turn number, same last entry): never a hidden turn then,
      // so Retry always gives a story (a Guide that landed on a hidden turn included)
      const turnKey = t + ":" + (h && typeof h.text === "string" ? h.text.length + ":" + h.text.slice(-60) : "");
      const retried = E().turnKey === turnKey;
      E().turnKey = turnKey;
      if (E().force || (due && !E().typed && !afterHidden && !retried)) {
        E().force = false;
        E().nightmareTurn = true;
        const known = Object.values(M()).filter(matters).slice(0, 6).map(mindText).join(" / ");
        const threats = S.focus !== "psychological" ?
          "For a supernatural threat (an entity, haunting, curse or killer), use its name: NAME|threat|WHAT IT IS, NAME|rule+|ONE RULE IT FOLLOWS, NAME|sign+|ONE SIGN OF IT, NAME|spread|HOW FAR IT HAS SPREAD. " : "";
        const task = (known ? "[Nightmare notes so far: " + known + "]\n" : "") +
          "[MIND UPDATE - not part of the story. Using the story above, write one tag per line in the format ~~Name|field|value~~ " +
          "for each named character whose fear, state or grief changed. Fields: " +
          "NAME|state|ONE WORD (steady, shaken, fraying, breaking or broken), " +
          "NAME|fear+|A FEAR (for example ~~Mara|fear+|fire~~), " +
          "NAME|haunted+|THE NAME OF SOMEONE DEAD THEY CAN'T LET GO OF, " +
          "NAME|copes|HOW THEY COPE (drink, jokes, prayer, silence), " +
          "NAME|age|NUMBER (only for anyone under 18). " + threats +
          "Use You for the player. Only named characters. Each value is a short phrase of under 10 words. " +
          "Example:\n~~You|state|shaken~~\n~~Mara|fear+|being left behind~~\n" +
          "Only tags, one per line, each closed with ~~. Stop after the last tag: no story, no summaries.]\n";
        const me = M().you;
        E().primerDone = "~~You|state|" + (me ? me.state : "steady") + "~~";
        const pl = playerAliases();
        let who = "", at = -1;
        for (const c of storyCards) {
          if (!c || !CHAR_TYPES.includes(lc(c.type)) || !c.title || pl.includes(lc(c.title)) || isBlocked(c.title) || cardLooksMinor(c.entry) || (E().dead || []).includes(c.title)) continue;
          for (const n of [c.title, firstName(c.title)]) {
            if (n.length < 3) continue;
            const m = recent.toLowerCase().lastIndexOf(n.toLowerCase());
            if (m > at) { at = m; who = c.title; }
          }
        }
        E().primerOpen = who ? "~~" + who + "|state|" : "~~";
        E().primer = E().primerDone + "\n" + E().primerOpen;
        return { text: text.replace(/\s+$/, "") + "\n\n" + task + E().primer };
      }

      // 2) a normal turn: a short note near the end of the context
      const notes = [];
      const kids = blocked().filter(b => hasName(recent, b));
      if (kids.length) notes.push(kids.map(cap).join(", ") + (kids.length > 1 ? " are" : " is") + " under 18: never the subject of horror detail; keep them safe and off-page.");
      const st = stage(S, t);
      E().stageWas = st;
      const died = E().justDied || [];
      E().justDied = [];
      if (fading()) {
        if (fearNow) notes.push("Tone the fear down for now: brief unease at most, nothing graphic.");
      } else {
        if (died.length) notes.push(died.join(" and ") + (died.length > 1 ? " are" : " is") + " dead. Let the loss land: shock, grief, the empty place they leave. Never undo it.");
        if (fearNow || (st && st !== "calm")) {
          const s = STAGE[st] || "";
          notes.push([INTENSITY[S.intensity], FOCUS[S.focus], s].filter(Boolean).join(" "));
        }
        // dreams: at night or at rest, now and then
        if (S.dreams && NIGHT.test(now) && t - (E().lastDream || -99) >= CFG.dreamGap) {
          const ghosts = [].concat(...Object.values(M()).map(m => m.haunted)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
          if (ghosts.length || (E().dread || 0) >= 2 || Object.values(M()).some(m => m.state !== "steady")) {
            E().lastDream = t;
            notes.push("If anyone sleeps in this reply, write a short nightmare: " + (ghosts.length ? ghosts.join(", ") + " come back, " : "") +
              "the worst moment replays, something is wrong. Keep it dreamlike, and end on waking.");
          }
        }
      }
      const here = presentMinds(recent);
      if (here.length && !fading()) notes.push("Minds: " + here.map(mindText).join("; ") + ". Show it in how they act and speak: breaking means freezing, panic, rage, numbness or sleeplessness. Describe the player's fear, but never decide what the player does.");
      if (!notes.length) return { text: text };
      notes.push(SAFE);
      const note = "\n[Nightmare: " + notes.join(" ") + "]\n";
      const i = text.lastIndexOf("\n");
      text = (i > 0 && text.length - i <= CFG.noteWindow) ? text.slice(0, i) + note + text.slice(i) : text.replace(/\s+$/, "") + note;
      return { text: text };
    } catch (e) { log("Nightmare context error: " + e); return { text: text }; }
  }

  function Output(text) {
    const original = text;
    try {
      const mine = !!E().nightmareTurn;
      E().nightmareTurn = false;
      E().typed = false;
      if (E().mergedTurn) {                    // Dark Edition: our tags ride in Carnage's update; Carnage hides the turn
        E().mergedTurn = false;
        const got = applyTags(text.split("\n").filter(l => /~~/.test(l)).join("\n"));
        if (got > 0) { E().lastUpdate = turn(); E().retryAt = 0; }
        syncMindsCard();
        return { text: text.split("\n").filter(l => !/~~/.test(l)).join("\n").replace(TAG, "") };
      }
      if (mine) {
        const done = E().primerDone || "";
        const open = E().primerOpen || "~~";
        const restated = /^\s*~~/.test(text) || /^\s*[^|\n~]{1,40}\|\s*[^|\n~]{1,20}\|/.test(text);
        const first = (text.split("\n").find(l => l.trim()) || "").replace(/~~.*$/, "").trim();
        const answer = first && first.split(/\s+/).length <= 10 && !/[.!?]["\u201D]?$/.test(first) &&
          !/^(you|the|a|an|she|he|they|it|as|with|her|his|their|then|suddenly|meanwhile)\b/i.test(first);
        const body = done + "\n" + (restated ? (/^\s*~~/.test(text) ? "" : "~~") : answer ? open : "") + text;
        log("Nightmare: update reply: " + text.slice(0, 200));
        const got = applyTags(body) - (done ? 1 : 0);
        E().primer = ""; E().primerDone = ""; E().primerOpen = "";
        if (got > 0) { E().lastUpdate = turn(); E().retryAt = 0; } else E().retryAt = turn() + 2;
        syncMindsCard();
        syncThreatCards();
        settings();
        // 1.0.1: no usable tags and a reply that reads as story (a Guide: AI Dungeon adds the player's
        // guide after the scripts and the AI follows it): show the story instead of a blank turn
        const story = String(text).replace(/~~[^~\n]*\|[^~\n]*\|[^~\n]*~~/g, "").replace(/~~[^\n]*$/, "").replace(/~~/g, "").replace(/\u200B/g, "").trim();
        if (got <= 0 && story.length >= 60 && story.split(/\s+/).length >= 10 && !/\|/.test(story)) { log("Nightmare: the update turn came back as story (a Guide?), showing it"); return { text: story }; }
        return { text: ZW };
      }
      if (!DARK && /@@[^@\n|]+\|[^@\n|]+\|[^@\n]+@@|##[^#\n|]+\|[^#\n|]+\|[^#\n]+##/.test(text)) E().orderWarning = true;
      else if (/\S/.test(text.replace(ZW, ""))) E().orderWarning = false;
      text = text.replace(TAG, "").replace(/~~[^~\n]*$/, "");
      const S = E().S;
      if (S && S.on && S.mature && !E().playerMinor && /\S/.test(text.replace(ZW, ""))) {
        if (onDeath(deathsIn(text), storyRecent() + "\n" + text)) syncMindsCard();
      }
      if (!text.trim()) text = original.trim() ? ZW : original;
      return { text: text };
    } catch (e) { log("Nightmare output error: " + e); return { text: original }; }
  }

  return { Input: Input, Context: Context, Output: Output };
})();
