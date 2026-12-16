/* ============================ VALOR ENGINE ============================ */
// Named special moves for the player and every character. Each move has its own
// story card (type "move"), so the AI writes it the same way every time it is used.
//   signature: one character's own move   /move Kai | signature | Dragon's Wrath | a blazing uppercut
//   combo: a chain of moves                /move Kai | combo | Twin Fang | Dragon Fang > spin kick > Dragon's Wrath
//   tag-team: done with a partner          /move Kai | tag | Storm Pincer | Mara | they strike from both sides
// Character cards list move names only, in a [Valor] section ("Moves: ..."). Writing a
// new name there gives that character a new move (the AI describes it at the next update).
// The AI suggests moves it sees in the story on the "Valor Suggestions" card; nothing
// becomes a move until the player confirms it (/valor yes 1). The move cards are the
// record: change a move by editing its [Valor] lines, remove it with /unmove or by
// deleting its card.
const VALOR = {
  type: "move",                   // card type for move cards
  keepSuggestions: 8,             // suggestions kept on the card (the oldest go first)
  newPerUpdate: 3,                // at most N new suggestions per update
  lookAsks: 2,                    // updates that ask the AI to describe a move nobody described
  notDescribed: "not described yet",
  card: { title: "Valor Suggestions", type: "settings", keys: "⚙valor-suggestions⚙" },
  parts: [
    { key: "suggest", label: "Move suggestions" },   // the AI suggests moves it sees in the story
    { key: "npc",     label: "NPC moves" },          // moves for other characters, not only the player's
  ],
};
const VALOR_FIELDS = ["Owner", "Type", "With", "Steps", "Looks like", "Used"];
const VALOR_TYPES = { signature: "signature", sig: "signature", special: "signature", "signature move": "signature",
  combo: "combo", chain: "combo", combination: "combo",
  tag: "tag-team", "tag-team": "tag-team", tagteam: "tag-team", "tag team": "tag-team", team: "tag-team", duo: "tag-team" };
const VALOR_WORD = { signature: "signature", combo: "combo", "tag-team": "tag" };
const valorPartOn = k => engineOn("valor") && (T().valorParts || {})[k] !== false;
const isMoveCard = c => lc(c.type) === VALOR.type;
const valorGone = () => (T().valorGone = T().valorGone || []);
const valorMade = () => (T().valorMade = T().valorMade || []);

// the player's name, from the scene, the PLAYER CHARACTER block, or "" when unknown
function valorPlayer() {
  return readScene(findCard(TRACK.sceneTitle)).player || T().playerFromBlock || T().valorPlayer || "";
}
const valorIsPlayer = n => isYou(n) || SCENE_NAMES.includes(lc(n)) || (!!valorPlayer() && lc(n) === lc(valorPlayer()));
// "You" -> the player's name (or "You" while it is unknown); "Mei" -> "Chen Mei" (the name on the card)
function valorOwner(name) {
  name = (name || "").trim();
  if (valorIsPlayer(name)) return valorPlayer() || "You";
  const c = findCard(name, TRACK.characterType);
  return c && isCharCard(c) ? c.title : name;
}
function findMoveCard(move) {
  const k = normKey(move);
  if (!k) return null;
  return storyCards.find(c => isMoveCard(c) && normKey(c.title) === k)
    || storyCards.find(c => isMoveCard(c) && splitList(c.keys).some(x => normKey(x) === k)) || null;
}
function readMove(card) {
  const f = readFields(splitCard(card.entry).blocks["[Valor]"] || "", VALOR_FIELDS);
  return { move: card.title, owner: f.Owner || "", type: VALOR_TYPES[lc(f.Type)] || "signature",
    partner: f.With || "", steps: f.Steps || "", look: lc(f["Looks like"]) === VALOR.notDescribed ? "" : (f["Looks like"] || ""),
    used: parseInt(f.Used, 10) || 0 };
}
const noStop = s => (s || "").trim().replace(/[\s.!?,;]+$/, "");   // Do mode adds a full stop at the end
const stepList = s => (s || "").split(/\s*(?:>|->|→|,\s*then\b|\bthen\b|;)\s*/i).map(noStop).filter(Boolean);
// the sentence the AI reads at the top of a move card
function moveHeader(m) {
  const you = !m.owner || isYou(m.owner);
  const whose = you ? "your" : m.owner + "'s";
  const kind = m.type === "combo" ? whose + " combo" + (m.steps ? ": " + stepList(m.steps).join(", then ") : "")
    : m.type === "tag-team" ? "a tag-team move by " + (you ? "you" : m.owner) + " and " + (isYou(m.partner) ? "you" : m.partner || "a partner")
    : whose + " signature move";
  return m.move + ": " + kind + "." + (m.look ? " " + m.look.charAt(0).toUpperCase() + m.look.slice(1).replace(/[.\s]+$/, "") + "." : "");
}
const generatedBody = (card, body) => !body || body.startsWith(card.title + ":") || body === card.title + ".";
function writeMove(card, m) {
  const sp = splitCard(card.entry);
  if (generatedBody(card, sp.body)) sp.body = moveHeader(m);       // a description the player wrote is kept
  sp.blocks["[Valor]"] = writeFields(VALOR_FIELDS, { Owner: m.owner, Type: m.type, With: m.type === "tag-team" ? m.partner : "",
    Steps: m.type === "combo" ? stepList(m.steps).join(" > ") : "", "Looks like": noStop(m.look) || VALOR.notDescribed, Used: String(m.used || 0) });
  joinCard(card, sp.body, sp.blocks);
}

// "Kai | combo | Twin Fang | Dragon Fang > spin kick | looks" -> a move
function parseMoveArgs(str) {
  const p = (str || "").split("|").map(noStop);
  if (p.length < 3) return null;
  const type = VALOR_TYPES[lc(p[1])];
  if (!type || !p[0] || !p[2]) return null;
  const m = { owner: p[0], type, move: p[2].replace(/^["“']+|["”']+$/g, "").trim(), partner: "", steps: "", look: "" };
  if (type === "combo") { m.steps = p[3] || ""; m.look = p.slice(4).join(" | "); }
  else if (type === "tag-team") { m.partner = p[3] || ""; m.look = p.slice(4).join(" | "); }
  else m.look = p.slice(3).join(" | ");
  if (type === "tag-team" && !m.partner) return null;
  return m;
}
const suggestionLine = m => [m.owner, VALOR_WORD[m.type], m.move,
  ...(m.type === "tag-team" ? [m.partner] : m.type === "combo" ? [stepList(m.steps).join(" > ")] : []), m.look].filter(x => x !== undefined && x !== "").join(" | ");
const goodMoveName = n => !!n && n.length >= 3 && n.length <= 50 && n.split(/\s+/).length <= 6 && !/[.!?]$/.test(n) && !isYou(n);

// adds or changes a move (typed by the player, or a suggestion they confirmed)
function addMove(m) {
  if (!m || !goodMoveName(m.move)) return null;
  m.owner = valorOwner(m.owner);
  if (m.partner) m.partner = valorOwner(m.partner);
  let card = findMoveCard(m.move);
  if (card) {
    const old = readMove(card);
    m.used = old.used;
    if (!m.look) m.look = old.look;
    if (m.type === "combo" && !m.steps) m.steps = old.steps;
    if (m.type === "tag-team" && !m.partner) m.partner = old.partner;
  } else {
    const marker = "__valor_" + Date.now() + "_" + Math.floor(Math.random() * 1e6);
    addStoryCard(marker, "", VALOR.type);
    card = storyCards.find(c => c.keys === marker);
    if (!card) return null;
    card.title = m.move;
    card.keys = m.move;                 // the move's name triggers its card
    card.type = VALOR.type;
    card.entry = "";
  }
  T().valorGone = valorGone().filter(n => n !== lc(m.move));
  if (!valorMade().includes(lc(card.title))) valorMade().push(lc(card.title));
  writeMove(card, m);
  valorRefreshOwners();
  return card;
}
function removeMove(owner, move) {
  const card = findMoveCard(move);
  if (!card) return false;
  if (owner) {
    const m = readMove(card), o = lc(valorOwner(owner));
    if (lc(m.owner) !== o && lc(m.partner) !== o && !(isYou(owner) && isYou(m.owner))) return false;
  }
  const i = storyCards.indexOf(card);
  if (i >= 0) removeStoryCard(i);
  T().valorMade = valorMade().filter(n => n !== lc(card.title));
  if (!valorGone().includes(lc(card.title))) valorGone().push(lc(card.title));
  valorRefreshOwners();
  return true;
}

// ---- the Valor Suggestions card ----
function suggestionCard(create) {
  let card = storyCards.find(c => c.keys === VALOR.card.keys || (lc(c.title) === lc(VALOR.card.title) && lc(c.type) === VALOR.card.type));
  if (!card && create && typeof addStoryCard === "function") {
    addStoryCard(VALOR.card.keys, "", VALOR.card.type);
    card = storyCards.find(c => c.keys === VALOR.card.keys);
    if (card) { card.entry = ""; writeSuggestionCard(card, T().valorSugg || []); }
  }
  return card || null;
}
// the card is the list: a line the player edited or deleted counts as edited or deleted
function readSuggestions() {
  const card = suggestionCard(false);
  if (!card) return T().valorSugg || [];
  const list = [];
  for (const line of (card.entry || "").split("\n")) {
    const l = line.match(/^\s*\d+[.)]\s+(.+)$/);
    const m = l && parseMoveArgs(l[1]);
    if (m && !list.some(x => normKey(x.move) === normKey(m.move))) list.push(m);
  }
  T().valorSugg = list;
  return list;
}
function writeSuggestionCard(card, list) {
  const e = "Valor Suggestions - moves the AI spotted in your story. They are not moves yet, and the AI never reads this card.\n" +
    "Type /valor yes 1 to make suggestion 1 a move, /valor no 1 to drop it (also: /valor yes all, /valor no all). " +
    "You can change a line before saying yes, or delete it.\n\n" +
    (list.length ? list.map((m, i) => (i + 1) + ". " + suggestionLine(m)).join("\n") : "(no suggestions right now)");
  if (card.title !== VALOR.card.title) card.title = VALOR.card.title;
  if (card.type !== VALOR.card.type) card.type = VALOR.card.type;
  if (card.keys !== VALOR.card.keys) card.keys = VALOR.card.keys;    // never triggers in the story
  if (card.entry !== e) card.entry = e;
}
function saveSuggestions(list) {
  T().valorSugg = list.slice(-VALOR.keepSuggestions);
  const card = suggestionCard(true);
  if (card) writeSuggestionCard(card, T().valorSugg);
}
function suggestMove(m) {
  if (!m || !goodMoveName(m.move) || !properName(m.move) || findMoveCard(m.move)) return;
  if (!valorPartOn("suggest") || (T().valorNo || []).includes(normKey(m.move))) return;
  if (/\b(MOVE|STEP|PARTNER|WHAT IT LOOKS LIKE|NAME)\b/.test(m.move + " " + m.owner + " " + m.partner + " " + m.steps)) return;
  const player = valorIsPlayer(m.owner);
  if (!player && (!valorPartOn("npc") || !isRealName(m.owner) || isUntracked(m.owner))) return;
  m.owner = valorOwner(m.owner);
  if (m.partner) m.partner = valorOwner(m.partner);
  if (m.type === "tag-team" && (!m.partner || lc(m.partner) === lc(m.owner))) return;
  if (m.type === "combo" && stepList(m.steps).length < 2) return;
  const list = readSuggestions();
  if (list.some(x => normKey(x.move) === normKey(m.move))) return;
  if ((T().valorNewNow || 0) >= VALOR.newPerUpdate) return;
  T().valorNewNow = (T().valorNewNow || 0) + 1;
  list.push(m);
  saveSuggestions(list);
}

// what the AI writes as a move's look must be a short phrase, not story text that ran on
// ("The second arrow grazes your collarbone..." was once written as a look in a playtest)
function goodLook(v, owner) {
  v = noStop(v);
  if (!v || v.split(/\s+/).length > 25 || /["“”]/.test(v)) return false;
  if (/\b(you|your|yourself)\b/i.test(v) && !valorIsPlayer(owner || "")) return false;   // only the player's own move may say "you"
  return !/[.!?]\s+[A-Z]/.test(v);                                                        // one phrase, not several sentences
}

// ---- tags from the AI's update (and /track typed by the player) ----
//   Kai|signature|Dragon's Wrath: a blazing uppercut
//   Kai|combo|Twin Fang: Dragon Fang > spin kick > Dragon's Wrath
//   Kai|tag|Storm Pincer with Mara: they strike from both sides
//   Dragon's Wrath|look|a blazing uppercut      (describes a move that has no description yet)
function valorTag(rawName, key, value) {
  if (key === "look") {
    const card = findMoveCard(rawName);
    if (!card) return;
    const m = readMove(card);
    if (!T().typing && (m.look || !goodLook(value, m.owner))) return;   // the AI only fills in a missing description
    m.look = T().typing ? value : shortNote(value, 160);
    writeMove(card, m);
    return;
  }
  const type = VALOR_TYPES[key];
  if (!type) return;
  const c = value.match(/^([^:]{2,60}?)\s*:\s*(.*)$/);
  let move = (c ? c[1] : value).trim(), rest = c ? c[2].trim() : "";
  const m = { owner: rawName.trim(), type, move: "", partner: "", steps: "", look: "" };
  if (type === "tag-team") {
    const w = move.match(/^(.*?)\s+(?:with|alongside)\s+(.+)$/i);
    const two = splitNames(rawName);
    if (w) { move = w[1].trim(); m.partner = w[2].trim(); }
    else if (two.length === 2) { m.owner = two[0]; m.partner = two[1]; }   // "Mara and Kai|tag|Twin Gale: ..."
    else return;
    m.look = rest;
  } else if (type === "combo") m.steps = rest;
  else m.look = rest;
  m.move = move.replace(/^["“']+|["”']+$/g, "").trim();
  if (m.look) m.look = T().typing || goodLook(m.look, m.owner) ? shortNote(m.look, 160) : "";   // story text is not a look
  if (T().typing) addMove(m); else suggestMove(m);
}

// ---- typed commands ----
function valorCommand(cmd, args) {
  args = (args || "").trim();
  if (cmd === "move") {
    const m = parseMoveArgs(args);
    if (m) addMove(m);
    else genesisLog("Valor: couldn't read \"/move " + args + "\" (try /move Kai | signature | Dragon's Wrath | a blazing uppercut)");
    return;
  }
  if (cmd === "unmove") {
    const p = args.split("|").map(x => x.trim()).filter(Boolean);
    const ok = p.length >= 2 ? removeMove(p[0], p.slice(1).join(" | ")) : removeMove("", p[0] || "");
    if (!ok) genesisLog("Valor: no move called \"" + (p[p.length - 1] || args) + "\" to remove");
    return;
  }
  if (cmd === "valor") {
    const a = args.match(/^(yes|y|ok|accept|no|n|drop|reject)\b\s*(.*)$/i);
    if (!a) return;
    const yes = /^(yes|y|ok|accept)$/i.test(a[1]);
    const list = readSuggestions();
    const nums = /\ball\b/i.test(a[2]) ? list.map((_, i) => i + 1) : (a[2].match(/\d+/g) || []).map(Number);
    const picked = nums.filter(n => n >= 1 && n <= list.length).map(n => list[n - 1]);
    for (const m of picked) {
      if (yes) addMove(Object.assign({}, m));
      else { T().valorNo = T().valorNo || []; if (!T().valorNo.includes(normKey(m.move))) T().valorNo.push(normKey(m.move)); }
    }
    saveSuggestions(list.filter(m => !picked.includes(m)));
  }
}

// ---- moves named in the story ----
function moveNameRe(name) {
  const core = name.trim();
  // short one-word names must match their capital letter ("Riposte"), longer ones any case
  const flags = core.length >= 8 || /\s/.test(core) ? "i" : "";
  return new RegExp("(?:^|[^A-Za-z0-9'])" + escRe(core).replace(/'/g, "['’]") + "(?![A-Za-z0-9])", flags);
}
// a move's name inside the title of a song or story ("the Ballad of Dusk and Dawn") is not a use of it
const TITLE_OF = "(?:ballads?|songs?|tales?|legends?|sagas?|stor(?:y|ies)|lays?|hymns?|epics?|chronicles?|poems?|verses?)\\s+of\\s+(?:the\\s+)?";
function namedMoves(text) {
  if (!text) return [];
  const out = [];
  for (const c of storyCards) {
    if (!isMoveCard(c)) continue;
    if ([c.title, ...splitList(c.keys)].some(k => {
      if (k.trim().length < 3) return false;
      const t = text.replace(new RegExp(TITLE_OF + escRe(k.trim()).replace(/'/g, "['’]") + "(?![A-Za-z0-9])", "gi"), " ");
      return moveNameRe(k).test(t);
    })) out.push(c);
  }
  return out;
}
// each move used is counted once per turn
function countUses(cards) {
  const t = currentTurn(), seen = (T().valorSeen = T().valorSeen && T().valorSeen.t === t ? T().valorSeen : { t, n: [] });
  for (const c of cards) {
    if (seen.n.includes(lc(c.title))) continue;
    seen.n.push(lc(c.title));
    const m = readMove(c); m.used++; writeMove(c, m);
  }
}
// what the AI is told when the player's action names a move
function valorNote(cards) {
  const scene = findCard(TRACK.sceneTitle);
  const sc = readScene(scene);
  const here = scene && (sc.loc || sc.party.length) ? [sc.player, ...sc.party].filter(Boolean).map(lc) : null;
  const parts = cards.slice(0, 3).map(c => {
    const m = readMove(c);
    let s = moveHeader(m);
    if (m.type === "combo" && m.steps) s += " Write each step in order.";
    if (m.type === "tag-team" && here && m.partner && !valorIsPlayer(m.partner) && !here.includes(lc(m.partner)) && !here.includes(lc((findCard(m.partner, TRACK.characterType) || {}).title || "")))
      s += " " + m.partner + " is not here, so it can't be done together now.";
    return s;
  });
  return parts.length ? "[Valor: " + parts.join(" ") + "]" : "";
}

// ---- upkeep (Genesis Core runs this on every turn that is not an update) ----
// character cards list their moves in a [Valor] section; a name the player writes
// there becomes a new move; a move card the player deleted stays deleted
function valorRefreshOwners() {
  const pl = valorPlayer();
  const lists = new Map();                            // character card -> its move names
  const add = (who, move) => {
    if (!who) return;
    if (isYou(who)) { if (!pl) return; who = pl; }
    const card = trackedCharCard(who, true);
    if (!card || !isCharCard(card)) return;
    const l = lists.get(card) || [];
    if (!l.includes(move)) l.push(move);
    lists.set(card, l);
  };
  for (const c of storyCards.slice()) {
    if (!isMoveCard(c)) continue;
    const m = readMove(c);
    if (isYou(m.owner) && pl) { m.owner = pl; writeMove(c, m); }     // the player's name is known now
    if (isYou(m.partner) && pl) { m.partner = pl; writeMove(c, m); }
    add(m.owner, c.title);
    if (m.type === "tag-team") add(m.partner, c.title);
  }
  for (const c of storyCards) {
    if (!isCharCard(c) || isUntracked(c.title)) continue;
    const sp = splitCard(c.entry);
    const want = lists.get(c) || [];
    if (!want.length && sp.blocks["[Valor]"] === undefined) continue;
    const line = "Moves: " + (want.length ? want.join(", ") : "none");
    if (sp.blocks["[Valor]"] !== line) { sp.blocks["[Valor]"] = line; joinCard(c, sp.body, sp.blocks); }
  }
}
function valorUpkeep() {
  if (!engineOn("valor")) return;
  // move cards Valor made that the player deleted: gone for good (until /move brings them back)
  T().valorMade = valorMade().filter(n => {
    if (storyCards.some(c => isMoveCard(c) && lc(c.title) === n)) return true;
    if (!valorGone().includes(n)) valorGone().push(n);
    return false;
  });
  // a name the player wrote on a character's Moves line: a new signature move for them
  for (const c of storyCards.slice()) {
    if (!isCharCard(c) || isUntracked(c.title)) continue;
    const b = splitCard(c.entry).blocks["[Valor]"];
    if (!b) continue;
    const names = splitList(readFields(b, ["Moves"]).Moves);
    for (const n of names) {
      if (findMoveCard(n) || valorGone().includes(lc(n)) || !goodMoveName(n)) continue;
      addMove({ owner: c.title, type: "signature", move: n, partner: "", steps: "", look: "" });
      genesisLog("Valor: made a card for " + c.title + "'s new move, " + n);
    }
  }
  // tidy each move card (a hand-edited Type or Steps line is read and written back neatly)
  for (const c of storyCards) {
    if (!isMoveCard(c)) continue;
    const before = c.entry;
    writeMove(c, readMove(c));
    if (c.entry !== before) log("Valor: tidied " + c.title);
  }
  valorRefreshOwners();
  readSuggestions();
  suggestionCard(valorPartOn("suggest"));
}
// moves nobody has described yet: the AI is asked (at most twice each)
function movesToDescribe() {
  const asked = (T().valorAsked = T().valorAsked || {});
  return storyCards.filter(c => isMoveCard(c) && !readMove(c).look && (asked[lc(c.title)] || 0) < VALOR.lookAsks).slice(0, 4);
}
// the PLAYER CHARACTER block names the player even with the Character Engine off
function valorReadPlayer(text) {
  if (T().valorPlayer || engineOn("character")) return;
  const p = readPlayerBlock(text);
  if (p) T().valorPlayer = p.name;
}
