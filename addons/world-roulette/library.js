/* ==================================================================
   WORLD ROULETTE 1.6  -  a Genesis support script (add-on)
   1.6: sales count quantities and several items, forgiving sale tags, and a
   sale the AI forgets to tag is counted from what the player typed. Free
   mode for scenario extras: no quotas, no Auditors, travel by choice.
   1.5: sales and quotas. Disruption no longer rises with turns: it rises
   with damaging goods sold (the AI tags each sale: safe, mild +1 stage,
   severe +2; a buy-back lowers it by one). Every sale counts toward the
   world's sales quota. The Closing Bell rings when the quota is met or
   Disruption reaches Peak. A missed quota is a strike: the Auditors arrive
   a stage earlier next time; three in a row and they come to repossess.
   1.4: the shop jumps on the third toll itself. Anyone outside the shop
   (the Auditors too) stays behind and sees it vanish; inside, it feels
   like a vortex. The player always goes with the shop, even from outside.
   The bedroom has an attached bathroom (it counts as the bedroom).
   1.3: scenario extras. A scenario's own built-in copy of World Roulette
   can add its own story events by defining WorldRouletteExtra (see
   "scenario extras" below). Without it, nothing changes.
   1.2: the bedroom rule. At the final toll, only characters inside the
   player's bedroom (behind the counter) travel with the player, Tilly,
   Mortise and the shop; everyone else is left behind in the old world.
   Travellers arrive dizzy, and sometimes (about 1 jump in 3) someone is sick.
   1.1: a "Current World" lore card (name, idea, technology and magic,
   money, who's in charge, Disruption, Familiar Names spotted). On the
   first Continue after a jump, World Roulette uses one hidden turn to
   have the AI fill it in (never right after another hidden turn).
   Made for "Between Worlds : The Emporium" (the Between Worlds series).

   Tracks how much the player's shop has disrupted the current world,
   and when the Closing Bell rings, sends the player and the shop to a
   truly random new world, so every playthrough is different.

   How to install (scenario owner):
   1. Add your Genesis script to the scenario (Scripts -> + Add Script).
   2. Add World Roulette the same way, below Genesis in the run order.
      If the scenario also uses Ember, put World Roulette below Ember too
      (Genesis, Ember, World Roulette), so it can see Ember's hidden turns.
   3. Optional: add a story card titled "World Roulette" (type: settings)
      to set the starting world and Disruption, for example:
        Current world: The Kingdom of Ever-After
        Disruption: Peak
      The script reads it on the first turn and keeps it up to date.

   Disruption stages (raised by damaging sales, lowered by buy-backs):
     Calm -> Noticed -> Stirring -> Unstable -> Critical -> Peak
   - Unstable: the Auditors arrive (Stirring, if the last quota was missed).
   - Critical: the Auditors and their proxies close in.
   - The Closing Bell rings when the sales quota is met or at Peak. It tolls
     3 times; on the third toll the shop jumps to a random new world and
     Disruption starts again at Calm with a new, bigger quota.

   Commands (type in any mode):
     /disruption up      raise Disruption one stage
     /disruption down    lower it one stage (after a buy-back)
     /disruption Stirring   set a stage by name
     /bell               the Closing Bell's last toll: the shop jumps on this turn
     /sale safe, /sale mild, /sale severe, /buyback
                         count a sale the story missed (or a buy-back) by hand

   Uses no AI turns of its own: it only adds a short note near the end of
   what the AI reads, and skips Genesis's and Ember's hidden update turns.
   The note repeats the world's idea every turn (so the story doesn't drift
   away from it). When Disruption reaches Unstable or Critical, a line at
   the very end asks the AI to show the Auditors arriving / closing in,
   until the story does (at most 3 turns).
   ================================================================== */

const WorldRoulette = (() => {

  const CFG = {
    tolls: 3,          // tolls at Peak; the shop jumps on the last one
    quotaStart: 3,     // sales quota in the first new world; it grows by quotaStep each world, up to quotaMax
    quotaStep: 1,
    quotaMax: 8,
    strikesForRepo: 3, // missed quotas in a row before the Auditors come to repossess
    noteWindow: 1500   // the note stays within this distance of the end of the context
  };

  const GEAR = "⚙";
  const CARD = { title: "World Roulette", type: "settings", keys: GEAR + "world-roulette" + GEAR };
  const WCARD = { title: "Current World", type: "lore", head: "[Current World]" };
  const FAMILIAR = ["Elara", "Aldric", "Lyra", "Kael", "Seraphina", "Auremere", "Whispering Woods", "Rusty Tankard"];
  const INFO = [["name", "Name"], ["tech", "Technology and magic"], ["money", "Money"], ["rulers", "Who's in charge"], ["catalogue", "The Catalogue here"], ["shop", "The shop here"]];
  const ONLY_HERE = "Nothing in this world comes from other worlds except what the shop sells and anyone who travelled with the player.";
  // the bedroom rule (1.2)
  const BEDROOM = /\b(bed ?room|back ?room|private room|player's room|bath ?room|en-?suite)\b/i;   // the bedroom has an attached bathroom
  const SKIP_WORDS = /^(the|a|an|mr|mrs|ms|miss|sir|lady|lord|dame|old|little|big|young|great|king|queen|prince|princess|captain|doctor|dr)$/i;
  const ALWAYS_TRAVEL = ["tilly", "mortise"];          // part of the shop: they always come along
  const NOT_IN = /\b(refus\w*|won't|will not|wouldn't|stays? (behind|out)|stayed (behind|out)|outside|left behind|instead of|not in|isn't in|wasn't in)\b/i;
  const STAGES = ["Calm", "Noticed", "Stirring", "Unstable", "Critical", "Peak"];
  const ZW = "​";

  // Each seed: a short label (shown on the card) and the idea the AI builds the world from.
  const SEEDS = [
    ["A neon cyberpunk megacity", "a rain-soaked neon megacity ruled by corporations, where magic is outlawed and hackers are folk heroes"],
    ["A 1920s gangster city", "a jazz-age city of speakeasies, rival gangs, crooked cops and tommy guns"],
    ["A dinosaur jungle", "a steaming prehistoric jungle where tribes ride dinosaurs and fear the volcano gods"],
    ["A candy kingdom at war", "a kingdom made of sweets, where the Gumdrop Duchy and the Licorice Empire are at war"],
    ["A haunted Victorian seaside town", "a fog-bound Victorian seaside town where every family has a ghost and seances are a social event"],
    ["A space colony run by cats", "a space colony where intelligent cats rule and humans are the staff"],
    ["A zombie-apocalypse shopping mall", "a fortified shopping mall full of survivors, surrounded by slow, endless zombies"],
    ["A floating sky-island archipelago", "islands floating above the clouds, linked by airships, sky pirates and wind spirits"],
    ["An underwater kingdom", "a domed city on the sea floor ruled by merfolk nobility, threatened by a kraken cult"],
    ["A Wild West frontier town", "a dusty frontier town of outlaws, sheriffs, a gold rush and a railway baron"],
    ["A steampunk London", "a smog-choked steampunk London of airships, clockwork servants and Scotland Yard detectives"],
    ["A samurai-era island", "a feudal island of samurai clans, ninja spies and a shogun who fears change"],
    ["A wizard academy town", "a town that exists only to serve a grand academy of magic, full of students, scholars and spell-smugglers"],
    ["A pirate archipelago", "a tropical archipelago of rival pirate crews, a navy blockade and buried treasure"],
    ["A post-apocalyptic desert", "a scorching desert wasteland of road warriors, water barons and rusted war-rigs"],
    ["A superhero metropolis", "a gleaming city where superheroes and supervillains clash daily and insurance is very expensive"],
    ["A toy world", "a world where toys are alive, ruled by tin soldiers, plush rebels and a jealous jack-in-the-box"],
    ["A giant's kingdom", "a kingdom where everyone is a giant and the player and the shop are the size of a teacup"],
    ["A tiny insect world", "a kingdom of tiny people living among insects in a vast back garden"],
    ["A frozen viking north", "an icy northern land of longships, jarls, frost giants and endless feasting"],
    ["An ancient Egyptian-style empire", "a desert empire of pharaohs, pyramids, sun gods and tomb robbers"],
    ["A Roman-style gladiator city", "an empire's capital where gladiator games decide politics"],
    ["A mecha war", "a world where giant piloted robots fight over the last free cities"],
    ["A galactic empire's border world", "a dusty frontier planet on the edge of a galactic empire, full of smugglers, rebels and bounty hunters"],
    ["A fairy court", "an enchanted forest ruled by capricious fae who trade in names, promises and secrets"],
    ["A vampire-ruled city", "a gothic city where vampire nobles rule the night and humans keep to the daylight"],
    ["A werewolf mountain village", "a mountain village where half the townsfolk turn into wolves at the full moon"],
    ["A kaiju-plagued coastal city", "a coastal city that is attacked by giant monsters every week and has become very good at rebuilding"],
    ["A 1980s small town", "a 1980s small town of arcades, bike gangs, mall rats and a secret government lab"],
    ["A Cold War spy city", "a divided Cold War city of spies, double agents and dead drops"],
    ["A clockwork kingdom", "a kingdom where everything, including the people, runs on clockwork and must be wound daily"],
    ["A cloud-city of angels", "a city in the clouds run by stern, bureaucratic winged beings"],
    ["A cozy farming valley", "a peaceful farming valley of harvest festivals, friendly neighbours and one very greedy mega-store"],
    ["A desert sultanate of genies", "a desert sultanate of bazaars, flying carpets and genies bound by contracts"],
    ["A swamp of witches", "a misty swamp of rival witch covens, talking frogs and cursed bargains"],
    ["A dragon-ruled empire", "an empire where dragons are the nobility and humans are their loyal subjects"],
    ["A goblin trade city", "a crowded city of goblin merchants where everything is for sale, including the laws"],
    ["A sentient-robot future", "a future where robots run society and the last humans are a curiosity"],
    ["A time-frozen city", "a city stuck in one endless day, where only a few people remember it repeating"],
    ["A circus world", "a travelling circus-world where the ringmaster rules and every act has a secret"],
    ["A cursed fairy-tale forest", "a dark fairy-tale forest of wolves, witches' cottages and lost royal heirs"],
    ["A Greek-myth island", "a sunny island where petty, meddling gods walk among mortals"],
    ["A detective noir city", "a rain-soaked noir city of private eyes, femmes fatales and crooked mayors"],
    ["An alien first-contact Earth", "present-day Earth on the day the aliens land and nobody knows what they want"],
    ["A school for monsters", "a town built around a boarding academy for young monsters, run by adult monster teachers"],
    ["A ghost-ship sea", "a sea where ghost ships sail at night and the living trade with the dead"],
    ["A volcanic forge-realm", "an underground realm of dwarven forges, lava rivers and guild wars over rare ore"],
    ["A lost-world plateau", "an explorers' camp on a hidden plateau full of living fossils and rival expeditions"],
    ["A royal court intrigue", "a glittering royal court of plots, poison, arranged marriages and masked balls"],
    ["A video-game world", "a world that runs like a video game, where townsfolk repeat their lines and heroes respawn"]
  ];

  const R = () => (state.roulette = state.roulette || {});
  const lc = s => (s || "").toString().trim().toLowerCase();
  const turn = () => (typeof info !== "undefined" && info && typeof info.actionCount === "number") ? info.actionCount : 0;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  /* ---------------- the card ---------------- */
  function findCard() {
    return storyCards.find(c => c && c.keys === CARD.keys) ||
           storyCards.find(c => c && lc(c.title) === lc(CARD.title));
  }
  function getCard() {
    let c = findCard();
    if (!c) { addStoryCard(CARD.keys, "World Roulette", CARD.type); c = findCard(); }
    if (c) {
      if (c.title !== CARD.title) c.title = CARD.title;
      if (c.type !== CARD.type) c.type = CARD.type;
      if (c.keys !== CARD.keys) c.keys = CARD.keys;   // never triggers in the story
    }
    return c;
  }
  const field = (entry, label) => {
    const m = new RegExp("^\\s*" + esc(label) + "\\s*:\\s*(.+)$", "mi").exec(entry || "");
    return m ? m[1].trim() : null;
  };
  const onOff = (v, def) => v === null ? def : /^(on|yes|true)\b/i.test(v);
  const stageOf = v => {
    const s = lc(v);
    for (let i = 0; i < STAGES.length; i++) if (s.startsWith(lc(STAGES[i]))) return i;
    return -1;
  };

  function readCard(c) {
    const r = R();
    const e = c ? c.entry : "";
    r.on = onOff(field(e, "World Roulette"), r.on === undefined ? true : r.on);
    const w = field(e, "Current world");
    if (w && !/^unknown$/i.test(w)) r.world = w;
    const st = stageOf(field(e, "Disruption"));
    if (st >= 0 && st !== r.stage) setStage(st);
  }
  function writeCard(c, status) {
    const r = R();
    const e =
      "World Roulette\nA Genesis add-on for Between Worlds : The Emporium. Tracks Disruption, and when the Closing Bell rings, sends the shop to a random new world.\n\n" +
      "World Roulette: " + (r.on ? "on" : "off") + "\n\n" +
      "Current world: " + (r.world || "unknown") + "\n\n" +
      "Disruption: " + STAGES[r.stage] + "\nCalm, Noticed, Stirring, Unstable (the Auditors arrive), Critical (the Auditors close in), Peak (the Closing Bell rings). Edit it, or type /disruption up, /disruption down or /disruption <stage>.\n\n" +
      "Sales quota: " + (r.quota ? (r.sales || 0) + " of " + r.quota + " sales in this world" : "none in this world") +
      "\nQuotas met: " + (r.met || 0) + " · Missed in a row: " + (r.strikes || 0) + " of " + CFG.strikesForRepo +
      "\nEvery sale counts toward the quota. Damaging goods raise Disruption (mild +1, severe +2); a buy-back lowers it by one. The Closing Bell rings when the quota is met or Disruption reaches Peak.\n\n" +
      "Worlds visited: " + ((r.visited || []).join("; ") || "none yet") + "\n\n" +
      (r.travel ? "Free travel: type /travel <world> (any world on the \"Destinations\" card, or one you've visited), or /travel random.\n\n" : "") +
      "The shop jumps on the Closing Bell's third toll. You always go with it; of everyone else, only characters in the Bedroom (or its bathroom) at that moment come along.\n\n" +
      "Status: " + status;
    if (c && c.entry !== e) c.entry = e;
    r.written = e;
  }

  /* ---------------- stages and jumps ---------------- */
  function setStage(i) {
    const r = R();
    r.stage = Math.max(0, Math.min(STAGES.length - 1, i));
    r.stageTurn = turn();
    // lowering Disruption below Peak stops a Bell that only Peak started
    if (r.stage < 5 && r.ringing && r.bellWhy === "peak" && !quotaMet()) { r.ringing = false; r.tolls = null; }
  }
  const quotaMet = () => { const r = R(); return !!r.quota && (r.sales || 0) >= r.quota; };
  // a sale from the story (or a command): every sale counts toward the quota; damaging ones raise Disruption
  // how many: "3", "three", "a dozen", "x3", "a pair of"
  const NUMS = { a: 1, an: 1, one: 1, single: 1, two: 2, pair: 2, couple: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12, twenty: 20, fifty: 50, hundred: 100 };
  function qtyOf(q, item) {
    const n = v => { v = lc(v); if (/^\d+$/.test(v)) return parseInt(v, 10); return NUMS[v] || 0; };
    let k = n(q || "");
    if (!k) { const m = /(?:^|\s)x\s*(\d+)\b|\b(\d+)\s*x\b/i.exec(item || ""); if (m) k = parseInt(m[1] || m[2], 10); }
    if (!k) { const m = /^\s*(?:(\d+)|(a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|fifty|hundred|a dozen|a pair of|a couple of|dozens? of)\b)/i.exec(item || ""); if (m) k = m[1] ? parseInt(m[1], 10) : n(m[2].replace(/^a\s+|\s+of$/gi, "").replace(/s$/, "")); }
    return Math.max(1, Math.min(k || 1, 99));
  }
  function kindOf(k) {
    k = lc(k).replace(/[^a-z]/g, "");
    if (/^(safe|harmless|ordinary|normal|none|low)$/.test(k)) return "safe";
    if (/^(mild|minor|moderate|medium|some)$/.test(k)) return "mild";
    if (/^(severe|dangerous|major|high|extreme|damaging)$/.test(k)) return "severe";
    if (/^(buyback|boughtback|refund|returned)$/.test(k)) return "buyback";
    return "";
  }
  // when the AI forgets its tags: what the player typed ("You sell three lamps and a rifle to the duke")
  const SEVERE_GOODS = /\b(guns?|rifles?|pistols?|shotguns?|revolvers?|machine ?guns?|rockets?|launchers?|missiles?|bombs?|grenades?|explosives?|dynamite|tnt|mines?|weapons?|swords?|blades?|plasma|lasers?|flamethrowers?|poisons?|plagues?|viruses?|nukes?|nuclear|tanks?|cannons?|artillery|ammo|ammunition|bullets?|factory|factories|printing press|assembly line|mass[- ]production)\b/i;
  const MILD_GOODS = /\b(cars?|trucks?|vans?|bikes?|bicycles?|motorbikes?|motorcycles?|tractors?|engines?|generators?|solar|phones?|smartphones?|radios?|walkie[- ]talkies?|computers?|laptops?|tablets?|drones?|cameras?|printers?|typewriters?|machines?|robots?|batteries|batter(y)|torches|flashlights?|lamps?|medicines?|antibiotics?|vaccines?|fertili[sz]ers?|seeds?|telescopes?|microscopes?|maps?|magic)\b/i;
  function salesFromInput(text) {
    const t = (text || "").replace(/^\s*>\s*/, "");
    const m = /\b(sell|sells|sold|selling)\b\s+(?:them\s+|him\s+|her\s+)?(.+?)(?:\s+\b(?:to|for|at)\b\s|[.!?]|$)/i.exec(t);
    if (!m) return [];
    const before = t.slice(0, m.index);
    if (/\b(refuse|refuses|won't|will not|don't|do not|not|never|try|tries|trying|offer|offers|want|wants|could|would|might|ask|asks)\b[^.!?]*$/i.test(before)) return [];
    return m[2].split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).map(x => x.trim()).filter(x => x && !/^(it|them|this|that|these|those)$/i.test(x)).slice(0, 8)
      .map(x => [SEVERE_GOODS.test(x) ? "severe" : MILD_GOODS.test(x) ? "mild" : "safe", x, ""]);
  }
  function sale(kind, item, qty) {
    const r = R(), k = kindOf(kind) || "safe";
    if (k === "buyback") { setStage((r.stage || 0) - 1); r.lastSale = "bought back: " + (item || "something"); return; }
    const n = qtyOf(qty, item);
    r.sales = (r.sales || 0) + n;
    r.lastSale = (item || "something") + (n > 1 ? " (x" + n + ", " : " (") + k + ")";
    if (k !== "mild" && (k === "severe" || r.reactTurn !== turn())) { r.react = k; r.reactTurn = turn(); }
    catalogueQuota();
    if (k === "mild") setStage((r.stage || 0) + 1);
    else if (k === "severe") setStage((r.stage || 0) + 2);
  }
  // ##sale|item|kind## or ##sale|item|kind|how many##; forgiving about the brackets and the kind's wording
  const SALE_TAG = /(?:##|\[\[?|\{\{?)\s*sale\s*[|:]\s*([^#\]\}\n|]*?)\s*\|\s*([a-z][a-z -]*?)\s*(?:\|\s*([a-z0-9 ]*?)\s*)?(?:##|\]\]?|\}\}?)/gi;
  const SALE_STRIP = /(?:##|\[\[?|\{\{?)\s*sale\s*[|:][^#\]\}\n]*(?:##|\]\]?|\}\}?)/gi;
  // a destination by name: one of the world ideas, or a world already visited
  function destination(want) {
    const r = R(), words = want.split(/\s+/).filter(w => w.length > 2);
    const all = SEEDS.concat((r.visited || []).filter(v => !SEEDS.some(s => s[0] === v)).map(v => [v, v]));
    let best = null, score = 0;
    for (const s of all) {
      const name = lc(s[0]);
      if (name === want || name.replace(/^(a|an|the)\s+/, "") === want) return s;
      const sc = words.filter(w => name.includes(w)).length;
      if (sc > score) { score = sc; best = s; }
    }
    return score ? best : null;
  }
  function pickSeed() {
    const r = R();
    if (r.dest) { const d = r.dest; r.dest = null; return d; }
    r.used = r.used || [];
    if (r.used.length >= SEEDS.length) r.used = [];
    const free = SEEDS.map((_, i) => i).filter(i => !r.used.includes(i));
    const i = free[Math.floor(Math.random() * free.length)];
    r.used.push(i);
    return SEEDS[i];
  }
  // who is in the player's bedroom right now: Genesis's [Status] Location, or a recent line of story that puts them there
  function bedroomGuests() {
    const scene = storyCards.find(c => c && lc(c.title) === "current scene");
    const player = lc(field(scene ? scene.entry : "", "Player") || "");
    const bedCard = storyCards.find(c => c && lc(c.title) === "the bedroom");
    const bedKeys = bedCard ? (bedCard.keys || "").split(",").map(k => lc(k)).filter(k => k.length > 3) : [];
    const inBed = v => BEDROOM.test(v || "") || bedKeys.some(k => lc(v).includes(k));
    // the last few real story entries (hidden update turns are skipped), split into paragraphs
    const recent = (typeof history !== "undefined" ? history : []).map(h => (h && h.text) || "").filter(t => /[^\s\u200B]/.test(t)).slice(-6);
    if (R().pendingInput) recent.push(R().pendingInput);   // what the player typed on this turn (the jump can happen on it)
    const paras = recent.join("\n").split(/\n+/).filter(p => inBed(p));
    // a paragraph that mentions the bedroom and the character, unless the sentence naming them says they didn't go in
    const saidIn = names => paras.some(p => {
      const hit = p.split(/(?<=[.!?])\s+/).filter(sn => names.some(n => new RegExp("\\b" + esc(n) + "\\b", "i").test(sn)));
      return hit.length && !hit.every(sn => NOT_IN.test(sn));
    });
    const out = [];
    for (const c of storyCards) {
      if (!c || !/^(character|characters|npc|person)$/i.test(c.type || "")) continue;
      const name = (c.title || "").trim(), ln = lc(name);
      if (!name || ln === player || ALWAYS_TRAVEL.includes(ln) || /^the /.test(ln) && ALWAYS_TRAVEL.includes(ln.slice(4))) continue;
      const loc = field(c.entry || "", "Location") || "";
      if (/^left behind/i.test(loc)) continue;
      // full name, the name without "The", its first word and its keys; never a bare article or title ("The", "Mr", "Lady")
      const bare = name.replace(/^the\s+/i, "");
      const names = [name, bare, bare.split(/\s+/)[0]].concat((c.keys || "").split(",").map(k => k.trim()))
        .filter(k => k.length > 2 && !SKIP_WORDS.test(k));
      const said = saidIn(names);
      if (inBed(loc) || said) out.push(name);
    }
    return out;
  }
  // card entries changed during this turn's jump: the AI already has the old text in its context, so swap it there too
  let swaps = [];
  // after the jump: travellers are in the shop (the Bedroom if they came through it) and in the party; everyone else stays in the old world
  function moveCharacters(travellers, oldWorld, inRoom) {
    const scene = storyCards.find(c => c && lc(c.title) === "current scene");
    const player = lc(field(scene ? scene.entry : "", "Player") || "");
    for (const c of storyCards) {
      if (!c || !/^(character|characters|npc|person)$/i.test(c.type || "")) continue;
      const name = (c.title || "").trim(), ln = lc(name);
      if (!name || ln === player || ALWAYS_TRAVEL.includes(ln)) continue;
      if (!/Location:/i.test(c.entry || "")) continue;
      const loc = field(c.entry, "Location") || "";
      const before = c.entry;
      if (travellers.includes(name)) c.entry = c.entry.replace(/(Location:)[^\n]*/i, "$1 " + (inRoom.includes(name) ? "the Bedroom" : "the Emporium"));
      else if (!/^left behind/i.test(loc)) { c.entry = c.entry.replace(/(Location:)[^\n]*/i, "$1 left behind in " + oldWorld); R().leftBehind.push(name); }
      if (c.entry !== before) swaps.push([before, c.entry]);
    }
  }

  function jump() {
    const r = R();
    const inRoom = bedroomGuests();
    let travellers = inRoom.slice();
    const t2 = X("travellers", travellers.slice(), r);
    if (Array.isArray(t2)) travellers = t2;
    const special = X("nextWorld", r);
    const seed = special && special.world ? [special.world, special.idea || special.world] : pickSeed();
    r.prevWorld = r.world || "the last world";
    r.visited = r.visited || [];
    if (r.world && !r.visited.includes(r.world)) r.visited.push(r.world);
    r.world = seed[0];
    r.arrivalIdea = seed[1];
    r.ideaWorld = seed[0];
    r.arrivalTurn = turn();
    r.force = false;
    r.info = { idea: seed[1] };
    if (special && special.info) Object.assign(r.info, special.info);
    if (special && special.skipFamiliar) r.info.skipFamiliar = special.skipFamiliar;
    catalogueForm(r.info.catalogue || "changing its form to suit the new world");
    // a world chosen by a scenario extra comes with its details: no hidden world-details turn
    r.needInfo = !(special && special.info && special.info.name); r.infoTries = 0;
    // the quota: met or missed (a world with no quota, like a starting world already at Peak, doesn't count)
    r.quotaResult = "";
    if (r.quota) {
      if (quotaMet()) { r.met = (r.met || 0) + 1; r.strikes = 0; r.quotaResult = "met"; X("quotaMet", r.met, r); }
      else { r.strikes = (r.strikes || 0) + 1; r.quotaResult = "missed"; X("quotaMissed", r.strikes, r); }
    }
    if (r.free) { r.quotaResult = ""; r.strikes = 0; }
    r.repo = r.quotaResult === "missed" && r.strikes >= CFG.strikesForRepo;
    if (r.repo) r.strikes = 0;
    r.early = r.quotaResult === "missed";            // the Auditors arrive a stage early in the next world
    r.worldsDone = (r.worldsDone || 0) + 1;
    r.quota = r.free ? 0 : Math.min(CFG.quotaMax, CFG.quotaStart + (r.worldsDone - 1) * CFG.quotaStep);
    r.sales = 0; r.lastSale = ""; r.react = ""; catalogueQuota();
    r.ringing = false; r.tolls = null; r.bellWhy = "";
    setStage(0);
    // the bedroom rule: who came along, who stayed, and whether someone is sick (about 1 jump in 3)
    r.travellers = travellers;
    r.inRoom = travellers.filter(n => inRoom.includes(n));
    r.withShop = travellers.filter(n => !inRoom.includes(n));   // added by a scenario extra: they travel wherever they are
    r.leftBehind = [];
    moveCharacters(travellers, r.prevWorld, inRoom);
    const dizzy = ["the player"].concat(travellers);
    r.sick = Math.random() < 1 / 3 ? dizzy[Math.floor(Math.random() * dizzy.length)] : "";
    // Genesis's "Current Scene": the player is in the shop (the Bedroom if anyone came through it), the travellers are the party
    const scene = storyCards.find(c => c && lc(c.title) === "current scene");
    // the player always goes with the shop: even from outside, they arrive inside it
    const pname = lc(field(scene ? scene.entry : "", "Player") || "");
    const pcard = pname && storyCards.find(c => c && lc(c.title) === pname && /Location:/i.test(c.entry || ""));
    if (pcard && !BEDROOM.test(field(pcard.entry, "Location") || "")) pcard.entry = pcard.entry.replace(/(Location:)[^\n]*/i, "$1 the Emporium");
    if (scene && /Party:/i.test(scene.entry || "")) {
      scene.entry = scene.entry.replace(/(Location:)[^\n]*/i, "$1 " + (r.inRoom.length ? "the Bedroom" : "the Emporium"))
        .replace(/(Party:)[^\n]*/i, "$1 " + (travellers.length ? travellers.join(", ") : "none"));
    }
    X("afterJump", r);
    log("World Roulette: jump from " + r.prevWorld + " to " + r.world);
  }

  /* ---------------- the "Current World" card ---------------- */
  const W = () => { const r = R(); return (r.info = r.info || {}); };
  function findWorldCard() { return storyCards.find(c => c && lc(c.title) === lc(WCARD.title)); }
  function readWorldCard() {             // an author-made card (the scenario ships one for Ever-After), or the player's edits
    const c = findWorldCard();
    if (!c) return;
    const w = W(), e = c.entry || "";
    for (const [k, label] of INFO) { const v = field(e, label); if (v && !/^(unknown|not yet known)/i.test(v)) w[k] = v; }
    const idea = field(e, "Idea"); if (idea && !/^unknown/i.test(idea)) w.idea = idea;
    const fam = field(e, "Familiar Names spotted");
    if (fam && !/^none/i.test(fam)) w.familiar = fam.split(/\s*,\s*/).filter(Boolean);
  }
  function worldText() {
    const r = R(), w = W();
    return WCARD.head +
      "\nName: " + (w.name || "unknown (not named yet)") +
      "\nIdea: " + (w.idea || r.arrivalIdea || r.world || "unknown") +
      "\nTechnology and magic: " + (w.tech || "not yet known") +
      "\nMoney: " + (w.money || "not yet known") +
      "\nWho's in charge: " + (w.rulers || "not yet known") +
      "\nThe Catalogue here: " + (w.catalogue || "not yet known") +
      "\nThe shop here: " + (w.shop || "not yet known (it has reshaped itself to fit this world)") +
      "\nDisruption: " + STAGES[r.stage] +
      "\nFamiliar Names spotted: " + ((w.familiar || []).join(", ") || "none yet") +
      "\n" + ONLY_HERE;
  }
  function writeWorldCard() {
    const r = R(), w = W();
    let c = findWorldCard();
    if (!c) { addStoryCard("this world, here", "", WCARD.type); c = storyCards.find(x => x && x.keys === "this world, here" && !x.entry); if (!c) return; }
    c.title = WCARD.title; c.type = WCARD.type;
    const names = [w.name, "this world", "here"].filter(Boolean).map(s => s.replace(/,/g, " "));
    c.keys = names.join(", ");
    // keep anything Genesis or the player added below our block
    const e = c.entry || "", j = e.indexOf(ONLY_HERE);
    const rest = e.includes(WCARD.head) && j >= 0 ? e.slice(j + ONLY_HERE.length) : "";
    const text = worldText() + (rest ? "\n\n" + rest.trim() : "");
    if (c.entry !== text) c.entry = text;
    r.worldWritten = c.entry;
  }
  // the player's Catalogue card (if the scenario has one) says what it looks like in this world, and the quota
  function catalogueForm(form) { catalogueLine("Current form", form); }
  function catalogueQuota() {
    const r = R();
    catalogueLine("Sales quota", r.quota ? (r.sales || 0) + " of " + r.quota + " sales in this world" : "none in this world");
  }
  function catalogueLine(label, value) {
    const c = storyCards.find(x => x && /^(the )?catalogue$/i.test((x.title || "").trim()));
    if (!c) return;
    const line = label + ": " + value + ".", re = new RegExp("^" + label + ":.*$", "m");
    const e = c.entry || "";
    if (re.test(e)) c.entry = e.replace(re, line);
    else { const k = e.indexOf("\n["); c.entry = k >= 0 ? e.slice(0, k).replace(/\s+$/, "") + "\n" + line + "\n" + e.slice(k) : e.replace(/\s+$/, "") + "\n" + line; }
  }
  function spotFamiliar(text) {
    const w = W(); w.familiar = w.familiar || [];
    for (const n of FAMILIAR) if (!(w.skipFamiliar || []).includes(n) && new RegExp("\\b" + esc(n) + "\\b", "i").test(text) && !w.familiar.includes(n)) w.familiar.push(n);
  }
  // the hidden "world details" turn
  const TAG = /##\s*(name|tech|money|rulers|catalogue|shop)\s*\|\s*([^#\n|]+?)\s*##/gi;
  function worldTask() {
    const r = R();
    return "\n[WORLD UPDATE - not part of the story. Using the story above, describe the world the shop has just arrived in (its idea: " + (r.arrivalIdea || r.world) + "). " +
      "Write exactly six lines, each like ##field|value## : ##name|the world's or realm's name as the story gave it (invent one that fits if it hasn't)## " +
      "##tech|what technology and magic exist here, a few words## ##money|the local currency## ##rulers|who's in charge, rulers or factions## ##catalogue|what the player's Catalogue (their ordering tablet, which changes form to suit each world) looks like here, a few words## ##shop|what the shop (the Emporium, which reshapes itself to fit each world) looks like here, inside and out, a few words in this world's own style## . Only the six tags, no story.]\n";
  }

  /* ---------------- notes for the AI ---------------- */
  function quotaNews() {
    const r = R();
    const extra = X("quotaNote", r);
    return (r.quotaResult === "met" ? "Tilly is delighted: the shop met its sales quota in " + r.prevWorld + " (quotas met so far: " + r.met + "). " :
      r.quotaResult === "missed" ? (r.repo ? "The shop missed its sales quota in " + r.prevWorld + " for the third time in a row. Tilly is terrified: the Auditors are coming to repossess the shop. " :
        "The shop missed its sales quota in " + r.prevWorld + " (" + r.strikes + " in a row). Tilly is panicking: the Auditors will turn up sooner here. ") : "") +
      (r.quota ? "The sales quota for this world is " + r.quota + " sales. " : "") + (typeof extra === "string" && extra ? extra + " " : "");
  }
  // asks the AI to tag each sale, so the script can count it (the tags are removed from the story)
  const SALE_ASK = "Customers want dangerous goods most and pay best for them; Tilly loves the money, Mortise disapproves loudly, and the choice is always the player's. If anyone buys something from the shop in your reply, end the reply with one tag for each different item sold, with how many: ##sale|what was sold|safe|1## for everyday comforts and harmless things (food, clothes, books, toys, ordinary tools, simple medicine, harmless gadgets), ##sale|what was sold|mild|1## for useful goods that shake up local life (tech that undercuts local trades, vehicles, communication devices, minor magic), ##sale|what was sold|severe|1## for weapons, explosives, plagues, mass-production machines and anything that shifts power between factions or rewrites this world's rules; or ##sale|what was bought back|buyback## when the player buys something back. No tag if nothing was sold.";
  function stageNote() {
    const r = R();
    if (r.arrivalTurn === turn() && r.arrivalIdea) {
      const own = X("arrivalNote", r);
      if (typeof own === "string" && own) return own;
      const inR = r.inRoom || r.travellers || [], ws = r.withShop || [];
      return (r.travel ? "The player chose a new world in the Catalogue, and the shop has gone there; no Bell rang. To anyone outside, it simply vanished; inside, it felt like being sucked through a vortex. " : "The third toll of the Closing Bell has struck, and the shop has gone. To anyone outside, it simply vanished; inside, it felt like being sucked through a vortex. ") +
        "Anyone who was outside the shop at that moment" + (r.free ? "" : ", the Auditors included,") + " stayed behind in " + r.prevWorld + ". The player always goes with the shop: wherever they were, they arrive inside it. " +
        "The shop now arrives in a brand-new world: " + r.arrivalIdea + ". Invent this world's name, people, places, money and rules from that idea, and make it vivid and surprising. " +
        "The shop has reshaped itself completely to fit this world's own look and style, inside and out (it looks nothing like it did in " + r.prevWorld + "); Tilly the talking register has already converted the money to the local currency and has opinions about it. The Catalogue, the player's ordering tablet, has changed its form to suit this world. " +
        (inR.length ? "Inside the player's bedroom when the shop left, " + inR.join(" and ") + " came along through it. " : "") +
        (ws.length ? ws.join(" and ") + " came along too, as they always travel with the shop, and arrive inside it. " : "") +
        (inR.length || ws.length ? "Nobody and nothing else from the old world came along. " : "Nobody from the old world came along: no one was in the player's bedroom when the shop left. ") +
        "The jump leaves the player" + (r.travellers && r.travellers.length ? " and " + r.travellers.join(" and ") : "") + " dizzy and disoriented" +
        (r.sick ? "; " + r.sick + " is sick" : "") + ". Tilly and Mortise, being a register and a workbench, are unaffected and make unhelpful remarks. " +
        ONLY_HERE + " Disruption here starts at Calm: no one knows the shop exists yet, and the Auditors are nowhere to be seen. " + quotaNews() + "Write the arrival now.";
    }
    // the world's idea every turn, so the AI doesn't drift away from it
    const w = W();
    const here = "This world: " + (w.name ? w.name + ", " : "") + (r.arrivalIdea && r.ideaWorld === r.world ? r.arrivalIdea : (w.idea || r.world || "unknown")) + ". " +
      (w.tech ? "Technology and magic: " + w.tech + ". " : "") + (w.money ? "Money: " + w.money + ". " : "") +
      "The shop looks like it belongs in this world" + (w.shop ? ": " + w.shop : "") + ". " + ONLY_HERE + " " +
      (r.quota ? "Sales this world: " + (r.sales || 0) + " of a " + r.quota + "-sale quota. " : "") + auditorReaction(r) +
      // for a few turns after a jump, name who stayed behind so they don't wander back into the story
      ((r.leftBehind || []).length && r.arrivalTurn && turn() - r.arrivalTurn <= 6 ? "Left behind in " + r.prevWorld + " and not in this world: " + r.leftBehind.slice(0, 12).join(", ") + ". " : "");
    if (r.ringing) {
      const n = CFG.tolls - (r.tolls === null ? CFG.tolls : r.tolls) + 1;
      if (r.bellWhy === "quota") return here + "The shop has met its sales quota for this world, and the Closing Bell is ringing (toll " + Math.min(n, CFG.tolls) + " of " + CFG.tolls + "). " +
        "At the third toll the shop vanishes from this world. Only those inside the player's bedroom (through the door behind the counter, with its attached bathroom) at that moment will come along; everyone else, the Auditors included, stays behind. The player always goes with the shop, even from outside it. " +
        stageLine(r) + " " + SALE_ASK;
    }
    switch (r.stage) {
      case 5: {
        if (r.free) return here + stageLine(r) + " " + SALE_ASK;
        const n = CFG.tolls - (r.tolls === null ? CFG.tolls : r.tolls) + 1;
        return here + "Disruption is at Peak. The Closing Bell is ringing (toll " + Math.min(n, CFG.tolls) + " of " + CFG.tolls + "). When it falls silent, the player and the shop will vanish to another world. " +
          "At the third toll the shop vanishes from this world. Only those inside the player's bedroom (through the door behind the counter, with its attached bathroom) at that moment will come along; everyone else, the Auditors included, stays behind. The player always goes with the shop, even from outside it. " +
          "The goods the player sold are causing chaos everywhere. The Auditors and their proxies make a last, desperate attempt to lure the player outside the shop. " + SALE_ASK;
      }
      default: return here + stageLine(r) + " " + SALE_ASK;
    }
  }

  // a quiet reaction from the Auditors to the last sale, only while they are in this world
  function auditorReaction(r) {
    if (r.free || !r.react || turn() - (r.reactTurn || 0) > 1) return "";
    if (!(r.stage >= 3 || (r.early && r.stage >= 2))) return "";
    return r.react === "severe" ? "Outside, one of the Auditors slowly turns a page in their ledger (show it briefly; never explain it). " :
      r.react === "safe" ? "Outside, one of the Auditors makes a small tick in their ledger (show it briefly; never explain it). " : "";
  }
  function stageLine(r) {
    if (r.free) return ["Disruption is Calm: hardly anyone knows the shop exists.", "Disruption is Noticed: word about the strange new shop is spreading.", "Disruption is Stirring: the shop's goods are starting to change this world.",
      "Disruption is Unstable: factions fight over the shop's goods.", "Disruption is Critical: the shop's goods push this world toward chaos.", "Disruption is at Peak: the goods the player sold are causing chaos everywhere."][r.stage || 0] +
      " The shop belongs to the player now: there are no quotas, and the Auditors no longer come." + (r.travel ? " The shop travels only when the player chooses, to any world they name." : "");
    const aud = r.early ? 2 : 3;                    // after a missed quota, the Auditors turn up a stage early
    const repo = r.repo ? " This time they have come to repossess the shop: for once, they will try to get inside it." : "";
    switch (r.stage) {
      case 5: return "Disruption is at Peak: the goods the player sold are causing chaos everywhere." + repo;
      case 4: return "Disruption is Critical. The Auditors are closing in: they and their proxies try harder and bolder ways to lure the player outside the shop, while the shop's goods push this world toward chaos." + repo;
      case 3: return "Disruption is Unstable: factions fight over the shop's goods, and the Auditors have arrived in this world. Nobody knows who they are or where they came from. They cannot enter the shop, so they watch, recruit proxies and set lures to get the player outside." + repo;
      case 2: return "Disruption is Stirring: the shop's goods are starting to change this world, through rivalries, copies and new power." + (aud <= 2 ? " The Auditors are already here, watching the shop: it is behind on its quotas." + repo : "");
      case 1: return "Disruption is Noticed: word about the strange new shop is spreading.";
      default: return "Disruption is Calm: hardly anyone knows the shop exists.";
    }
  }

  /* ---------------- scenario extras ----------------
     A scenario can define, anywhere in its Library, an object
       const WorldRouletteExtra = { ... };
     with any of these optional functions (r = World Roulette's state):
       input(text, r)            a typed turn (read only)
       nextWorld(r)              return { world, idea, info: { name, tech, money, rulers, catalogue, shop }, skipFamiliar: [...] }
                                 to choose the next world yourself, or nothing for a random one
       travellers(list, r)       return the list of characters who travel at this jump
       afterJump(r)              after the jump (cards, party and notes are already updated)
       output(text, r)           a reply (read only); return { replace: "..." } to show that text instead
       (r.hush = true            hides the usual World Roulette notes while an extra plays out an ending)
       arrivalNote(r)            text that replaces the usual arrival note
       arrivalLine(r)            one more line at the very end of the arrival turn's context,
                                 or { replace: "..." } to use instead of the usual "who came along" line
       endLine(r, turn)          a line at the very end of the context on any story turn
       output(text, r)           the AI's story text (read only)
       start(r)                  once, on the first story turn (for example to set how many tolls have already rung)
       quotaMet(count, r)        at a jump, when the world's sales quota was met (count = quotas met so far)
       quotaMissed(inARow, r)    at a jump, when it was missed
       quotaNote(r)              text added to the arrival note after the quota news
     Errors in an extra are logged and ignored. */
  function X(name) {
    try {
      const ex = typeof WorldRouletteExtra !== "undefined" ? WorldRouletteExtra : null;
      if (!ex || typeof ex[name] !== "function") return undefined;
      return ex[name].apply(null, Array.prototype.slice.call(arguments, 1));
    } catch (e) { log("World Roulette extra (" + name + ") error: " + e); return undefined; }
  }

  /* ---------------- hooks ---------------- */
  function Input(text) {
    try {
      const r = R();
      r.typed = true;                        // the player typed something (Continue never runs the input script)
      r.pendingInput = text;
      r.saleInput = /^\s*\//.test(text) ? "" : text;
      X("input", text, r);
      // free travel (a scenario extra turns it on): "/travel <world>", "/travel random", or "travel to <world>"
      if (r.travel) {
        const tm = /\/travel\b\s*([^\n]*)/i.exec(text) || /\b(?:travel|take the shop|jump)\s+(?:the shop\s+)?to\s+(?:the\s+)?([^.!?\n]+)/i.exec(text);
        if (tm) {
          const want = lc(tm[1]).replace(/^(a|an|the)\s+/, "");
          const dest = !want || want === "random" ? null : destination(want);
          if (dest || !want || want === "random") { r.dest = dest; r.force = true; r.dirty = true; }
          if (/\/travel/i.test(tm[0])) { text = text.replace(/\/travel\b[^\n]*/i, ""); if (/^\s*(>\s*you(\s+say)?)?[\s"“”.,]*$/i.test(text)) return { text: ZW }; }
        }
      }
      let used = false;
      if (/\/bell\b/i.test(text)) { r.force = true; used = true; text = text.replace(/\/bell\b/gi, ""); }
      const sm = /\/(sale)(?:\s+(safe|mild|severe))?|\/(buy-?back)\b/i.exec(text);
      if (sm) { sale(sm[3] ? "buyback" : (sm[2] || "safe"), "by hand"); used = true; r.dirty = true; text = text.replace(/\/sale(\s+(safe|mild|severe))?|\/buy-?back\b/gi, ""); }
      const m = /\/disruption\s+([a-z]+)/i.exec(text);
      if (m) {
        const v = lc(m[1]);
        const cur = typeof r.stage === "number" ? r.stage : 0;
        if (v === "up") setStage(cur + 1);
        else if (v === "down") setStage(cur - 1);
        else if (stageOf(v) >= 0) setStage(stageOf(v));
        used = true;
        text = text.replace(/\/disruption\s+[a-z]+/gi, "");
        r.dirty = true;
      }
      if (used && /^\s*(>\s*you(\s+say)?)?[\s"“”.,]*$/i.test(text)) return { text: ZW };
      return { text: text };
    } catch (e) { log("World Roulette input error: " + e); return { text: text }; }
  }

  function Context(text) {
    try {
      const r = R();
      if (typeof r.stage !== "number") setStage(0);
      if (r.quota === undefined) r.quota = 0;     // the starting world: set below, once the card has been read
      const card = getCard();
      if (card && card.entry !== r.written && !r.dirty) readCard(card);   // first run, or the player edited the card
      r.dirty = false;
      const wc = findWorldCard();
      if (!r.worldInit || (wc && wc.entry !== r.worldWritten)) { readWorldCard(); r.worldInit = true; }
      if (!W().idea && r.world) W().idea = r.world;
      // World Roulette's own section on Genesis's "Genesis Commands" card (Genesis Beta 1.1 or later)
      state.genesisCommands = state.genesisCommands || {};
      state.genesisCommands.worldRoulette = { title: "World Roulette", on: !!r.on, lines: [
        "/disruption up - raise Disruption one stage   /disruption down - lower it (after a buy-back)",
        "/disruption stirring - set a stage: calm, noticed, stirring, unstable, critical, peak",
        "/bell - the Closing Bell's last toll: the shop jumps to a new world on this turn",
        "/sale safe, /sale mild, /sale severe, /buyback - count a sale (or buy-back) the story missed",
        "Settings (on/off, Current world, Disruption) and the sales quota are on the \"World Roulette\" card." ] };
      if (!r.on) { writeCard(card, "Off."); return { text: text }; }

      const tail = text.slice(-4000);
      if (/\[(TRACKER|HEART) UPDATE/.test(tail)) return { text: text };   // another script's hidden turn

      const t = turn();
      const newTurn = t !== r.lastTurn;
      // the first Continue after a jump: one hidden turn to fill in the "Current World" card
      // (never on a typed turn, never right after another hidden turn, at most twice per world)
      const h = typeof history !== "undefined" && history.length ? history[history.length - 1] : null;
      // a typed turn: the input script saw it, or the newest history entry is the player's own action
      const typed = !!r.typed || (!!h && /^(do|say|story|see)$/i.test(h.type || "")); r.typed = false;
      const afterHidden = !!h && typeof h.text === "string" && h.text.includes(ZW) && !/[^\s\u200B]/.test(h.text);
      if ((r.needInfo && newTurn && !typed && !afterHidden && !r.force && r.arrivalTurn !== t && (r.infoTries || 0) < 2) || (r.infoTurn === t && !newTurn)) {
        r.lastTurn = t; r.infoTurn = t; r.infoNow = true; r.infoTries = (r.infoTries || 0) + (newTurn ? 1 : 0);
        writeWorldCard();
        return { text: text.replace(/\s+$/, "") + worldTask() + "##name|" };
      }
      r.lastTurn = t;
      swaps = [];
      if (!r.started) {
        r.started = true;
        // the starting world has a quota unless it opens with the Bell already ringing (at Peak)
        if (!r.quota && r.stage < 5) r.quota = CFG.quotaStart;
        catalogueQuota();
        X("start", r);
      }
      if (r.force) jump();
      else if (newTurn && r.arrivalTurn !== t) {
        // the Closing Bell rings when the quota is met or Disruption reaches Peak, and tolls once per turn
        if (!r.ringing && !r.free && (r.stage === 5 || quotaMet())) { r.ringing = true; r.bellWhy = quotaMet() ? "quota" : "peak"; if (typeof r.tolls !== "number") r.tolls = null; }
        if (r.ringing) {
          r.tolls = r.tolls === null ? CFG.tolls : r.tolls - 1;
          if (r.tolls <= 1) jump();                // the shop goes on the third (last) toll itself
        }
      }
      // reaching Unstable or Critical in this world: ask the AI to show the Auditors, until the story does (at most 3 turns)
      if (!r.free && (r.stage === 3 || r.stage === 4 || (r.stage === 2 && r.early)) && r.announced !== r.stage + ":" + (r.world || "")) { r.announced = r.stage + ":" + (r.world || ""); r.showStage = r.stage; r.showUntil = t + 3; }
      if (r.showStage !== undefined && (r.showStage !== r.stage || t > r.showUntil)) r.showStage = undefined;
      r.pendingInput = "";
      // free travel: a card listing every world the shop can go to
      if (r.travel && !storyCards.some(c => c && c.title === "Destinations")) {
        addStoryCard("destinations, where to travel", "", "lore");
        const dc = storyCards.find(c => c && c.keys === "destinations, where to travel");
        if (dc) { dc.title = "Destinations"; dc.entry = "Every world the shop can travel to now (type /travel <world>):\n" + SEEDS.map(x => "- " + x[0]).join("\n"); }
      }
      writeCard(card, r.ringing ? "The Closing Bell is ringing." : r.travel ? "Free travel: the shop goes where you choose." : "Watching. Next world: unknown.");
      writeWorldCard();
      // the story cards in this turn's context still say who was where before the jump: update them there too
      for (const [a, b] of swaps) if (a && text.includes(a)) text = text.split(a).join(b);

      // a scenario extra can hush the usual notes (an ending is playing out)
      if (!r.hush) {
        const note = "\n[World Roulette: " + stageNote() + "]\n";
        const i = text.lastIndexOf("\n");
        text = (i > 0 && text.length - i <= CFG.noteWindow) ? text.slice(0, i) + note + text.slice(i) : text.replace(/\s+$/, "") + note;
      }
      // the "show it now" line goes at the very end, where the AI follows it best
      // the arrival goes at the very end as well, with who stayed behind by name, so nobody from the old world turns up
      if (r.arrivalTurn === t && r.arrivalIdea) {
        const extra = X("arrivalLine", r);
        const gone = (r.leftBehind || []).slice(0, 12);
        const line = extra && typeof extra === "object" && extra.replace ? extra.replace :
          "[In this reply: the jump. The only ones present in the new world are the player" + (r.travellers && r.travellers.length ? ", " + r.travellers.join(", ") : "") +
          ", Tilly and Mortise. " + (gone.length ? "Everyone else stayed behind in " + r.prevWorld + " and is gone from the story: " + gone.join(", ") + " are NOT here, so do not write them in the new world. " : "") +
          "The travellers are dizzy and disoriented" + (r.sick ? "; " + r.sick + " is sick" : "") + ".]";
        text = text.replace(/\s+$/, "") + "\n" + line + "\n";
        if (typeof extra === "string" && extra) text = text.replace(/\s+$/, "") + "\n" + extra + "\n";
      }
      if (newTurn && typed && !r.free && !r.hush && /\b(sell|sells|sold|selling|buy|buys|bought|purchas\w*|trade|trades|deal|pays?|paid|haggle\w*)\b/i.test(r.saleInput || ""))
        text = text.replace(/\s+$/, "") + "\n[If anything is sold in this reply, end it with one ##sale|item|safe, mild or severe|how many## tag for each different item.]\n";
      const endLine = X("endLine", r, t);
      if (typeof endLine === "string" && endLine) text = text.replace(/\s+$/, "") + "\n" + endLine + "\n";
      if (r.hush) r.showStage = undefined;
      if (r.showStage === 2) text = text.replace(/\s+$/, "") + "\n[In this reply: the Auditors arrive in this world, sooner than usual because the shop is behind on its quotas. Tall grey-coated figures with ledgers, whose faces nobody can remember, appear outside and silently watch the shop.]\n";
      if (r.showStage === 3) text = text.replace(/\s+$/, "") + "\n[In this reply: the Auditors arrive in this world for the first time. Tall grey-coated figures with ledgers, whose faces nobody can remember, appear outside and silently watch the shop.]\n";
      if (r.showStage === 4) text = text.replace(/\s+$/, "") + "\n[In this reply: the Auditors close in. The grey-coated figures are nearer than before, and one of their proxies tries a new lure to get the player outside the shop.]\n";
      return { text: text };
    } catch (e) { log("World Roulette context error: " + e); return { text: text }; }
  }

  function Output(text) {
    try {
      const r = R();
      // the hidden "world details" turn: read the tags, fill the card, show nothing
      if (r.infoNow) {
        r.infoNow = false;
        const full = "##name|" + (text || "");
        const w = W(); let got = 0, m;
        TAG.lastIndex = 0;
        while ((m = TAG.exec(full))) { const v = m[2].trim(); if (v && !/^(unknown|none|n\/a)$/i.test(v)) { w[lc(m[1])] = v; got++; } }
        // done once the name and at least two of the other three are known (a second try fills the gaps)
        if (w.name && ["tech", "money", "rulers"].filter(k => w[k]).length >= 2) r.needInfo = false;
        if (w.catalogue) catalogueForm(w.catalogue);
        log("World Roulette: world details " + got + " field(s)" + (w.name ? ", " + w.name : ""));
        writeWorldCard();
        return { text: ZW };
      }
      text = (text || "").replace(/##\s*(name|tech|money|rulers|catalogue|shop)\s*\|[^#\n]*##/gi, "");   // stray tags in the story
      if (r.on && text) { const n = (W().familiar || []).length; spotFamiliar(text); if (W().familiar.length > n) writeWorldCard(); }
      // once the story shows the Auditors, stop asking
      // (Unstable: the Auditors appear; Critical: they come closer or try a lure)
      const shown = r.showStage === 4 ? /\b(lure|lures|lured|prox(y|ies)|closer|closing in|approach|step(s|ped)? (forward|closer))/i : /auditor|gr[ae]y[- ]coat|ledger/i;
      if (r.showStage !== undefined && shown.test(text || "")) r.showStage = undefined;
      // a scenario extra can replace the reply with its own scripted text (an ending, written exactly)
      const ox = X("output", text, r);
      if (ox && typeof ox === "object" && typeof ox.replace === "string" && /[^\s\u200B]/.test(text || "")) text = ox.replace;
      // the sale tags the AI added: count them (at most 3 per reply) and take them out of the story
      if (!r.infoNow) {
        let m, n = 0; SALE_TAG.lastIndex = 0;
        while ((m = SALE_TAG.exec(text || "")) && n < 10) { if (kindOf(m[2])) { sale(m[2], m[1], m[3]); n++; } }
        // no tags, but the player typed a sale: count it from what they typed
        if (!n && r.saleInput) for (const [k, item, q] of salesFromInput(r.saleInput)) { sale(k, item, q); n++; }
        if (n) r.dirty = true;
        r.saleInput = "";
      }
      text = (text || "").replace(SALE_STRIP, "").replace(/[ \t]+\n/g, "\n").replace(/\s+$/, "");
    } catch (e) { log("World Roulette output error: " + e); }
    return { text: text };
  }

  return { Input: Input, Context: Context, Output: Output, SEEDS: SEEDS, field: field, writeWorldCard: writeWorldCard, catalogueForm: catalogueForm, quotaNews: quotaNews };
})();
