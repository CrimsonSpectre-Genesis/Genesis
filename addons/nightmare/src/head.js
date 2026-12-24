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

