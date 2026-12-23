/* ==================================================================
   CARNAGE ENGINE 1.0.1  -  a Genesis support script (add-on)
   Graphic violence and destruction, for scenarios rated Mature or
   Unrated only. Not just fights: battles, brawls, monster attacks,
   magic gone wrong, explosions, collapses and disasters, from a single
   wound to a city levelled.

   Carnage needs a Genesis script (Genesis Beta, or any Genesis
   standalone such as Character Engine : Genesis). On its own it
   does nothing.

   How to install (scenario owner):
   1. Add your Genesis script to the scenario
      (Scripts tab -> + Add Script).
   2. Add Carnage Engine the same way, so it sits BELOW Genesis (and
      below Ember Engine, if you use it) in the run order.
   3. In the story, open the "Carnage Engine" card and set:
        Carnage Engine: on
        Mature rating confirmed: yes   (only if the scenario is rated
                                        Mature or Unrated and every
                                        player is 18 or older)

   What it does:
   - Intensity: how much. gritty (serious blood and death, written with
     weight), brutal (heavy, bone-breaking, described plainly; the
     default) or graphic (full, vivid gore, nothing held back; for
     Unrated scenarios only).
   - Style: how it feels. cinematic (over-the-top spectacle, the
     default) or realistic (cold, grounded and clinical).
   - Scale: harm is written at the size it happens, from one cut to a
     catastrophe (the blast itself, the people caught in it, the land
     and buildings around it, and the survivors).
   - Keeps a "Carnage Wounds" card: each wounded character's wounds
     (minor, serious, critical or maimed), condition (bleeding,
     limping...) and scars. Wounds heal over time and leave scars.
     You can edit it; Carnage keeps your changes.
   - About every 8 turns while violence is in the story, on a Continue,
     Carnage spends one hidden turn updating the wounds (shows nothing).
   - Aftermath: when the violence ends, the AI shows what it left behind.
   - Named deaths: "story decides" (named characters can die when the
     story makes it so) or "protected" (badly hurt at worst, unless the
     player clearly chooses otherwise). Carnage never kills anyone itself.
   - Torture and interrogation: the player sets the pace; the AI never
     starts or escalates such a scene by itself.
   - Named moves from Valor Engine land at the chosen intensity and style.
   - Commands:
       /carnage                              update the wounds now
       /carnage intensity | graphic          gritty, brutal or graphic
       /carnage style | realistic            cinematic or realistic
       /carnage Mara | wound+ | broken left arm, serious
       /carnage Mara | heal | broken left arm
       /carnage Mara | condition | limping   (condition- removes one)
       /carnage Mara | scar+ | burn across the cheek
       /fade                                 tone the next few turns down

   Safeguards (always on, cannot be switched off):
   - Never sexual violence.
   - Characters who are, or seem, under 18 never get graphic injury
     detail; harm to them stays brief and off-page, and they are never
     on the Wounds card. If the player character seems under 18,
     Carnage switches itself off.
   - No real people, and nothing that glorifies real-world violence,
     tragedies or self-harm.
   - A script cannot read the scenario's rating, so Carnage waits until
     "Mature rating confirmed" is set to yes.
   ================================================================== */

const Carnage = (() => {

  const CFG = {
    every: 8,            // turns between wound updates while violence is in the story
    firstAfter: 3,       // first update this soon after violence appears
    recent: 2500,        // characters of recent story Carnage looks at
    now: 900,            // the latest part of the story: is violence happening right now?
    noteWindow: 1500,    // Carnage's note stays within this distance of the end of the context
    heal: 15,            // turns for a wound to heal one step
    fade: 4,             // turns /fade lasts
    maxNoteWounded: 4,
    intensity: "brutal", // gritty, brutal or graphic
    style: "cinematic"   // cinematic or realistic
  };

  const GEAR = "\u2699";
  const SWITCH = { title: "Carnage Engine", type: "settings", keys: GEAR + "carnage-switch" + GEAR };
  const WOUNDS = { title: "Carnage Wounds", type: "settings", keys: GEAR + "carnage-wounds" + GEAR };
  const GENESIS_KEYS = [GEAR + "script-switches" + GEAR, GEAR + "genesis-log" + GEAR];
  const CHAR_TYPES = ["character", "npc", "companion"];
  const ZW = "\u200B";

  const E = () => (state.carnage = state.carnage || {});
  const lc = s => (s || "").toString().trim().toLowerCase();
  const turn = () => (info && typeof info.actionCount === "number") ? info.actionCount : 0;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const firstName = t => String(t || "").replace(/^(?:the|a|an)\s+/i, "").split(/\s+/)[0];   // "The Ember Twins" -> "Ember", never "The"
  const hasName = (text, name) => !!name && new RegExp("(^|[^\\w])" + esc(name) + "($|[^\\w])", "i").test(text);
  const isYou = s => ["you", "your", "yourself", "me", "i", "player", "the player"].includes(lc(s)) || (!!lc(s) && playerAliases().includes(lc(s)));
  const listOf = s => (s || "").split(/\s*[;,]\s*/).map(x => x.trim()).filter(x => x && !/^(none|nothing|unknown|not yet known|n\/a|fine|unhurt|healthy|\?+|-+)$/i.test(x));
  const cap = s => s.replace(/\b\w/g, m => m.toUpperCase());

