# Changelog

## Guide fix: Genesis Beta 1.2.4, Dark Edition 1.2.4, Carnage 1.0.2, Nightmare 1.0.1, Ember 1.2.4, Alpha 1.0 (24 December 2026)

Reported by a player: Guide ("Guided Continue") came back blank on Dark Edition.
- **The cause** (checked live on the Workbench): AI Dungeon's Guide runs no Input hook, and scripts see it as a plain Continue (history type "continue", no guide text in the context; the guide is added after the scripts). So a Guide could land on a hidden update turn and show nothing.
- **The fix:** an update turn whose reply has no tags and reads as story (the AI followed the guide) now shows that story, and the update waits for a later Continue. A guided story is never stored as a tag, even when the update's primer opened one (Dark Edition and Alpha closed it and filed the story as a Location). Carnage, Nightmare and Ember do the same on their own hidden turns, and now also never take a hidden turn on a Retry. So a Guide is blank at most once (when the AI answers the update with tags, as it did in the live test), and the first Retry always gives the guided story.
- Tests: `beta/tests/test124.js` (run on Beta, Dark Edition and Alpha), `dark/tests/test-guide.js`. Standalones rebuilt from Beta 1.2.4.

## Genesis Alpha 1.0 (23 December 2026, built, not published)

**Genesis Beta 1.2.3 + Valor + six Alpha engines, with points.** Built by `tools/build_alpha.py` into `alpha/` (engine code in `engines/alpha/alpha.js`); tests in `alpha/tests/test.js`, timing in `alpha/tests/bench.js`.
- **Soul** (off by default): HP, Attack, Defence and MP in a [Soul] section, each with its own switch; durability for gear (with Forge on, a special item's Forge condition sets it, so there is one source). **Vigor** switch: hunger, thirst and tiredness for you and your party, rising with time; eating, drinking and sleeping in the story reset them. Rest and new days restore some HP.
- **Chronicle:** every 40 turns the next update also writes a chapter summary onto the "Chronicle" card (no extra hidden turn); the AI is reminded of the latest two chapters. /chronicle asks for one now.
- **Chrono:** time of day, days, seasons and weather on the "Chrono" card (editable). Signs of time passing in the story ("That evening", "The next morning", "Three days later") move the clock with no hidden turn; plans in dialogue don't. Weather is rolled each new day for the season. **Aging** switch: an Age line goes up each year.
- **Gold:** a Money line for you and your party; money changing hands in the story ("You pay 15 gold", "hands you 30 gold") is counted at once; known prices on a "Prices" card that the AI sees when an item comes up.
- **Saga:** quest cards (giver, goal, progress, reward, status); a money reward is paid when a quest is done (with Gold on).
- **Bond** and **Voice** switches for the Character Engine (Alpha only): a Bonds line with levels from sworn enemy to close ally (at most two steps per update), and a lasting Voice line.
- **Retry** undoes the retried reply's time, vigor and money changes.
- **Hard test fixes (50 turns, everything on, 23 December 2026):** a long update task made the AI write story instead of tags (2 of 6 updates), so Alpha's update groups are shorter and a second side engine waits its turn when the task would run long (about Beta's size, 3,000 characters). Side engines take fairer turns: a much-mentioned card no longer wins every update, and waiting counts for more. Money: a purse in Equipment becomes Money, money the AI puts in gear goes to Money, a name like "Aria has" reaches Aria, payments in your own action count once ("pay the barkeep 2 gold"), word numbers count ("three gold"), and "presses fifty gold into your hand" adds it. A sentence of story is never made a place. A companion travelling with you from the start is asked to join the party.
- **Check run fixes:** a quest offered when none is tracked gives Saga the next update; fights make Soul more likely; the bonus for new names is capped, so one engine can't win every update. With Soul on, a new injury from the Character Engine costs HP at once (a bruise 5, a cut 12, a deep wound 30), and the same injury written again costs nothing more.
- **Third run fix:** the AI wrote "a new day began" even when it was still dawn, so updates no longer ask for or take a day count; days pass when the time of day wraps round, from story cues ("The next morning"), and from /track Scene | day+ | 1.
- **Defaults (decided 23 December 2026):** Genesis Beta's six engines on (Character, World, Mind, Codex, Forge and Mastery, 13 points), every Alpha engine and switch off. A scenario sets its own mix with a "Genesis Engine" settings card; the card names Genesis Core as the base, always on. Listing draft with the tier list and instructions in `alpha/listing.txt`.
- **Points** on the "Genesis Engine" card: each engine and feature switch shows its points, with a running total against a recommended 20, a gentle note when over, and a long-story note past 1,500 cards. Never enforced. Measured against 1,000 cards: about 0.12 s per hook with everything on (Beta alone about 0.1 s), 0.5 s at 2,000 cards and 1.4 s at 3,000, on Claude's machine.

## Carnage Engine 1.0.1 (23 December 2026)

- Cards whose names start with "The" ("The Ember Twins", "The Pyre Knight") are matched by their real name, never by "The", so wounds land on the right character.
- A scenario's own script can ask Carnage to stand aside with an invisible marker in the text (`\u2063de:pause\u2063`): no hidden update turn, the text untouched. For endings and Retry of them (AI Dungeon gives every script its own state, so it can't be a `state` flag). Markers are always stripped.

## Genesis Beta: Dark Edition 1.2.3 (23 December 2026, built, not published)

**One script for dark stories:** Genesis Beta 1.2.3 (Character, World, Mind, Codex, Forge, Mastery) + Valor + Carnage 1.0 + Nightmare 1.0 under one Genesis Core. No Ember. Built by `tools/build_dark.py` into `dark/`; 42 tests in `dark/tests`.
- **One "Dark Edition Settings" card** for every switch (Genesis engines, Valor, the shared Mature confirmation, Carnage, Nightmare), and **one "Dark Edition Commands" card**.
- **Carnage and Nightmare share one hidden update turn**: the mind update rides along with the wound update. Nightmare takes a turn of its own only when Carnage is asleep or long overdue.
- **For a scenario's own script:** see the markers below (`state` is not shared between scripts). A hidden update turn's reply carries Genesis/Carnage/Nightmare tags (`@@`, `##`, `~~`), which is how a scenario script can recognise it.
- **Fix (playtest):** a death no longer makes villains or "The ..." cards grieve. Nightmare looked for mourners in the whole AI context (card text included) and matched "The" in titles like "The Ember Twins"; it now reads only the last story turns and uses the first real name ("Ember"). Carnage gets the same "The ..." fix for picking who a wound belongs to (repo only; the published Carnage 1.0 is unchanged).
- **A scenario talks to Dark Edition through invisible markers in the text, not through `state`.** The Ashen War playtest showed that AI Dungeon gives every script in the run order its own `state`, so `state.darkEdition.mayDie` and `pause` set by a scenario's script never arrived. Now a scenario's Context hook adds `\u2063de:pause\u2063` (no hidden update turn, text untouched; for endings and Retry of them) and `\u2063de:maydie=Name|Name\u2063` (named deaths allowed while Named deaths is "protected"); its Output hook can add the pause marker too. Dark Edition strips them before the AI or the player sees them.
- The Valor additions now live in `tools/valor_patch.py`, shared by `build_valor.py` and `build_dark.py` (the Valor build is unchanged).

## Nightmare Engine 1.0 (23 December 2026, built and live-tested, not published)

**A new 18+ horror add-on**, built like Carnage: it needs a Genesis script; Mature or Unrated scenarios only.
- **Intensity** unsettling, disturbing (default) or extreme (Unrated only); **Focus** psychological, supernatural or both.
- **Dread meter** that builds, peaks and gives a breather; **Nightmare Minds card** (state, fears, haunted by, copes by); **grief** when a named character dies; **dreams** at night or at rest; **threat cards** with rules, signs and spread (supernatural focus).
- Hidden mind updates with ~~Name|field|value~~ tags. Safeguards: never sexual threat; under-18 characters are never the subject of horror detail; self-harm and suicide are never shown or offered; `/fade`.

## Carnage Engine 1.0 (19 December 2026, published, rated Mature)

**A new 18+ add-on for graphic violence and destruction**, built like Ember: it needs a Genesis script and does nothing alone; Mature or Unrated scenarios only, and it waits for "Mature rating confirmed: yes".
- **Not just fights:** battles, monster attacks, magic gone wrong, explosions, collapses and disasters, from one wound to a city levelled (a catastrophe note shows the full scale).
- **Intensity** (how much): gritty, brutal (default) or graphic (full, vivid gore; Unrated only). **Style** (how it feels): cinematic (default, over-the-top spectacle) or realistic (clinical).
- **Carnage Wounds card:** wounds (minor, serious, critical, healing, maimed), condition and scars; wounds heal step by step and serious ones leave scars; maimed is permanent; edits are kept.
- **Hidden wound updates** about every 8 turns while violence is in the story, on a Continue, with ##Name|field|value## tags (so Genesis's @@ and Ember's %% tags never get mixed up). Never on the same turn as a Genesis or Ember update, never right after another hidden turn.
- **Aftermath** note once the violence stops; **named deaths** "story decides" (default) or "protected"; **torture and interrogation** follow the player's lead; **Valor** moves land at the chosen intensity.
- **Commands:** `/carnage`, `/carnage intensity | graphic`, `/carnage style | realistic`, `/carnage Mara | wound+ | broken arm, serious`, `heal`, `condition`, `condition-`, `scar+`, `/fade`.
- **Safeguards:** never sexual violence; under-18 characters get no graphic harm and stay off the Wounds card (Ember's age check, copied in by `tools/build_carnage.py`); a player under 18 switches it off.
- Live soft playtest (19 December 2026, private copy on the workbench): the AI answered the update's first tag and then wrote story without closing it; so the update now starts with one finished tag (the player's condition as it stands) and opens the next for the named character seen most recently (so even a one-line answer counts), tag lines written without the ## marks are still read, and the update shows an example. A setting command (`/carnage intensity | graphic`) keeps the rest of the action. In the Blood Accord playtest the AI copied the example's name onto the Wounds card, so a name with no story card must now appear in the recent story.
- Tests: `addons/carnage/tests/test.js` (53) and `test-together.js` (Genesis Beta + Ember + Carnage in run order, 8).

## Genesis Beta 1.2.3, standalones 1.2.3, Valor 1.2.3 (19 December 2026, not yet published)

- **Stray quote marks removed from Mind notes.** The AI sometimes leaves a quote mark at the start or end of a goal, thought or memory (`Thoughts: "If Aria's lying, I'll have both their hides`). Genesis now drops a lone quote mark at either end, and quotes wrapped around the whole note; quoted phrases inside a note are kept. Older cards are tidied at the next full check.
- Found in a short live check of Mind Engine : Genesis 1.2.2 (16 December 2026). Nothing else changed.
- Tests: `beta/tests/test123.js` (14). All earlier Beta, Valor, Ember and World Roulette tests still pass.
- First used in the private Genesis Beta - Project workbench (19 December 2026).

## Valor Engine : Genesis 1.2.2 (16 December 2026, published on AI Dungeon)

**Fix (16 December 2026, later the same day):** a move's name inside the title of a song or story ("the Ballad of Dusk and Dawn", "the tale of Dusk and Dawn") no longer counts as a use of the move, and doesn't remind the AI how the move goes. Found while building the Dusk and Dawn scenario.

**A new standalone: Genesis Core + Valor Engine.** Valor is planned for Genesis Alpha; this standalone comes first. Genesis Beta and the other standalones are unchanged.
- **Three kinds of named moves**, for the player and every character: signature moves (one character's own), combos (a chain of moves) and tag-team moves (done with a named partner).
- **A card for each move**, triggered by the move's name: whose it is, the type, the partner, the steps, what it looks like and how often it has been used. The AI reads it whenever the move comes up, so the move looks the same every time.
- **Character cards list move names only**, in a [Valor] section. Writing a new name there gives that character a new move, which the AI describes at the next update.
- **Commands:** `/move Kai | signature | Dragon's Wrath | a blazing uppercut`, `/move Kai | combo | Twin Fang | Dragon Fang > spin kick > Dragon's Wrath`, `/move Kai | tag | Storm Pincer | Mara | they strike from both sides`, `/move You | ...` for your own moves, `/unmove Kai | Twin Fang`.
- **When you name a move in your action**, the AI is reminded how it goes (a combo's steps in order). A tag-team move whose partner isn't in the scene is flagged as impossible right now (when the scene is known).
- **Suggestions, never automatic:** at an update, the AI can suggest named moves it saw in the story. They go on the "Valor Suggestions" card (never read by the AI). `/valor yes 1`, `/valor no 1`, `/valor yes all`; edit or delete a line before answering. Dropped moves are not suggested again.
- **Switches** on the Genesis Engine card: Valor Engine, Move suggestions, NPC moves.
- **Updates that work with Valor alone.** With no scene to start from, an update starts with one finished tag (a move's own look, which changes nothing) so the AI writes tags rather than story; a move nobody described gets its look tag started; the update shows an example and asks for short phrases. A tag the AI leaves open, or writes without @@, is still read. Story text is never taken as a move's look. An update that finds no new moves is not counted as a failure.
- Found in a soft playtest on AI Dungeon (16 December 2026, about 18 turns, deleted afterwards): Do mode's full stop at the end of a `/move` is dropped; "Mara and Kai|tag|Twin Gale" is read as Mara's move with Kai as partner; a bare `@@` update made the AI write story, fixed as above. Signature, combo (steps in order) and tag-team moves were all written as their cards describe.
- Built with `tools/build_valor.py` from `beta/library.js` and `engines/valor/valor.js`. Tests: `engines/valor/tests/test.js` (80).

## Genesis Beta 1.2.2, standalones 1.2.2 (14 December 2026)

**Tidier cards on long stories.** Found in a 268-turn playthrough where the player mostly typed.
- **A Location is only the place's name.** When the AI wrote a whole description as the location ("The Villa. A luxurious mansion on a private island…"), it was copied into every character's card and the scene, and a junk place card was made from it. Now only the name is kept ("The Villa"), matched to the place's own card. Older stories are repaired by Genesis Core.
- **Nickname cards join the main card.** A name like 'Nicoletta "Nico" Ferraro' now finds Nico's card (by the nickname, or the name without it) instead of making a second card. Older twins made by Genesis are merged, and the long name still triggers the card.
- **A person is never a faction, creature or lore entry.** A character's name, nickname or trigger word never gets a Codex card, and neither does a description with an age ("a 40-year-old smuggler"). A person is only ever looked up on a character card, so their goal or mood can't land on a faction card of the same name. Older mistakes made by Genesis join the character's card.
- **Shorter notes.** Very long memories, thoughts and goals are cut to their first sentence (about 220 characters), so a character card doesn't crowd the AI's memory. Older cards are shortened too, and the Genesis Log says so.
- **The scene follows you between updates, with no hidden turn.** When you type, or the story says, that you go to a place that already has a card ("You head to the Docks", "you follow her into the Archive"), the scene and your party move there right away. Only the place's name as written on its card counts ("the Table" with a capital T, so "you walk to the table" is ignored); plans, memories, refusals and other people going somewhere don't move you.
- **Rooms stay part of their place.** "Morelli Villa Living Room", "Villa Dining" and other rooms of a place that has a card no longer get cards of their own (more room words are known: living room, lounge, dining, bathroom, office, terrace, classroom and others). Older room cards made by Genesis are removed; the Location line still says which room. "The Library" or "The Den" on their own are still places.
- **One name per person.** The party list and Relationships use the name on the person's card, so "Valentina" and "Valentina Morelli" (or "Mei Lin" and "Chen Mei Lin") are listed once.
- Standalones rebuilt from Genesis Beta 1.2.2.
- Tests: `beta/tests/test122.js`.

## Ember Engine 1.2.3 (14 December 2026)

- **Exes only when the cards say so.** The AI could list someone as the player's ex (or anyone's) by mistake. "Exes" is now only kept when a story card says the two were lovers, or after Ember has seen them dating or as lovers.
- **No repeated secrets.** Secrets, curiosities and limits that say the same thing in other words ("desires the ward", "attracted to the ward", "desire for Izzy") are kept once. Older Hearts cards are tidied.
- **Never back to "strangers".** Once a romance has moved on, an AI tag can't set it back to strangers (a player's `/ember` command still can). The update asks the AI to use "strangers" only for people who have barely met.
- **Editing the Hearts card no longer breaks it.** In 1.2.2, editing the card by hand split each romance at its comma ("You (flirting, drawn)" became "You (flirting" and "drawn)"), leaving leftovers like "cooling) ()". Romances are now read whole, broken leftovers from older cards are cleaned up, and each person is listed once under the name on their card ("Nico" and "Nico Ferraro" are one). Stray bars ("lovers|drawn") are tidied.
- **An existing Hearts card is kept when Ember starts fresh** (a scenario that ships a Hearts card, or Ember removed and added again): Ember reads the card first instead of writing a new one over it.
- Tests: `addons/ember/tests/test123.js`, `test123b.js`.

## Genesis Beta 1.2.1, standalones 1.2.1 (10 December 2026)

**No more blank replies.** When an update was overdue, Genesis could take its hidden update on a turn the player typed, so their action got an empty reply until they pressed Continue.
- A turn the player typed always gets a story reply. Automatic updates only run on Continue; an overdue or pending update waits for the next Continue, and the Genesis Log says once that an update is due. `/update` still runs right away.
- Typed turns are also recognised from the story history (Do / Say / Story / See), in case another script handles the input.
- Players who never press Continue no longer get automatic updates; `/update` or a Continue catches the cards up.
- Standalones rebuilt from Genesis Beta 1.2.1 (`tools/build_standalones.py` now keeps three-part versions).
- Tests: `beta/tests/test121.js` (also runs against each standalone).

## Ember Engine 1.2.2 (10 December 2026)

After a player report (a 25-year-old character marked as under 18): fewer false blocks, with the safeguards unchanged.
- **More ways of writing an age are read:** in words ("twenty-five years old"), in brackets ("Aria (25)") and "25 years of age". Before, a card with an age written like this counted as having no age, so any "kids" or "children" in it blocked the character.
- **"minor" only counts when it means a person** ("she is a minor", "still a minor in her kingdom"), never "a minor noble" or "minor injuries".
- **A stated age wins over looks:** an AI tag like "25, looks young" now counts as adult. Any age under 18 (including "fifteen") still blocks.
- **The player's card wins:** if the player character's own card gives an adult age, an earlier misread from the AI no longer keeps Ember off for the rest of the adventure; adding `Age: 25` to the card clears it on the next turn. With no age on the card, the AI's tag still counts.
- Tests: `addons/ember/tests/test122.js`.

## World Roulette 1.6 (9 December 2026)

After a playtest: sales weren't being counted.
- **Quantities and several items:** a sale tag can say how many (`##sale|lamps|safe|3##`), and "3 lamps", "two rifles" or "a dozen eggs" in the item count too. Up to 10 tags per reply.
- **Forgiving tags:** `## sale: item | kind ##` and `{{sale|...}}` work, and the kind can be worded loosely (harmless, minor, dangerous...).
- **When the AI forgets the tags:** if the player typed a sale ("You sell three loaves of bread and a hunting rifle to the duke"), it's counted from what they typed, one entry per item, with weapons and the like counted as severe and useful machines as mild. A refusal or an offer ("you refuse to sell...", "you offer to sell...") doesn't count, and a reply that has tags isn't counted twice.
- When the player types a trade, a short reminder about the tags goes at the very end of the context.
- **Free mode** (switched on by a scenario extra): no quotas, no strikes, no Auditors, and Peak no longer rings the Bell. With free travel on, a "Destinations" card lists every world idea, and `/travel <world>` (or "travel to <world>") takes the shop there; `/travel random` picks one.
- The scenario it was made for is now called **Between Worlds : The Emporium**, #1 in the Between Worlds series; the card and notes say so.
- A typed turn never gets the hidden world-details turn, even if the input script didn't see it (the newest history entry is the player's own action).
- Scenario extras can hush the usual notes (`r.hush`) and replace a reply with their own text (`output` returns `{ replace }`), so a scripted ending shows word for word.
- A trip the player chose says so in the arrival note (no Bell, no third toll).
- Tests: 114 checks.

## World Roulette 1.5 (6 December 2026)

- **Sales and quotas.** Disruption no longer rises with turns (Auto rise is gone). The AI tags each sale in its reply (`##sale|item|safe##`, `mild`, `severe`, or `buyback`); the script counts them and removes the tags. Safe goods leave Disruption alone; mild +1 stage, severe +2; a buy-back lowers it by one.
- Every sale counts toward the world's **sales quota**: 3 in the first new world, one more each world, up to 8. The World Roulette card shows it.
- The **Closing Bell** rings when the quota is met or Disruption reaches Peak, then tolls 3 turns; the shop jumps on the third. Dropping below Peak stops a Bell that only Peak started.
- A **missed quota** is a strike: in the next world the Auditors arrive a stage early (at Stirring). Three in a row and they come to repossess the shop.
- New commands: `/sale safe`, `/sale mild`, `/sale severe`, `/buyback` to count a sale the story missed.
- Scenario extras: `quotaMet`, `quotaMissed` and `quotaNote` hooks.
- (7 December) The AI's sale guide lists what counts as safe, mild and severe, and customers want dangerous goods most, so the choice stays the player's. A "The Catalogue" card (if the scenario has one) gets a "Sales quota" line. While the Auditors are in the world, a safe sale gets a small tick in a ledger and a severe one a slow page turn, never explained.

## World Roulette 1.4 (6 December 2026)

- The shop now jumps on the Closing Bell's third toll itself (before, it jumped one turn later).
- Anyone outside the shop at that moment, the Auditors included, stays behind: to them the shop simply vanishes, while those inside feel sucked through a vortex. The Auditors still find the player again in each new world at Unstable.
- The player always goes with the shop, even from outside it, and arrives inside it.
- The bedroom has an attached bathroom; anyone in it counts as being in the bedroom.
- What the player types on the jump turn counts for bedroom detection.
- The shop's look: the arrival note says the shop has reshaped itself to fit the new world's own style (nothing like the old world's); the hidden world-details turn asks for a sixth tag, ##shop|…##, written to the Current World card ("The shop here") and repeated in the "This world" line every turn.
- Scenario extras: a new `start` hook, and travellers added by an extra arrive inside the shop (not the Bedroom) if they weren't in it.

## World Roulette 1.3 (5 December 2026)

Scenario extras: a scenario's own built-in copy of World Roulette can define `WorldRouletteExtra` with optional hooks (input, nextWorld, travellers, afterJump, arrivalNote, arrivalLine) to add its own story events. Without it, World Roulette works exactly as 1.2. A world chosen by an extra can come with its details, so it needs no hidden world-details turn. Errors in an extra are logged and ignored.

## World Roulette 1.2 (5 December 2026)

The bedroom rule (storyboard board messages 3–5).
- At the jump, characters inside the player's bedroom travel; everyone else stays in the old world. "In the bedroom" = Genesis's [Status] Location mentions a bedroom / back room / private room / the Bedroom card's keys, or a paragraph in the last 6 real story entries mentions the bedroom and the character (unless the sentences naming them say they refused or stayed out). Tilly, Mortise and the player always travel.
- Travellers get Location: the Bedroom and become Current Scene's party (Location: the Bedroom); everyone else gets Location: left behind in <old world>, and is never moved again.
- The arrival note names the travellers, makes everyone who travelled dizzy and disoriented, and about 1 jump in 3 someone (random) is sick; Tilly and Mortise are unaffected and unhelpful.
- On the arrival turn, a line at the very end of the context names who arrived and who was left behind ("NOT here … do not show or mention them"); in the first live test the AI otherwise brought old-world customers along.
- At Peak, the Bell note reminds the AI that only the bedroom travels.
- On the jump turn, the AI's copy of each moved character's card is updated in the context too; for 6 turns after a jump the "This world" line names who stayed behind.
- Bedroom detection ignores articles and titles in names ("The", "Lady", "King"...), so "The Little Mermaid" no longer matches every sentence starting with "The".
- The Catalogue (board message 7): the arrival note says the player's Catalogue has changed form; the hidden world-details turn asks for a fifth tag, ##catalogue|…##, written to the Current World card ("The Catalogue here") and as a "Current form:" line on a card titled "The Catalogue" (if the scenario has one). No extra hidden turn.
- "Nothing in this world comes from other worlds except what the shop sells and anyone who travelled with the player." The World Roulette card states the rule too.
- Tests: 61 checks.

## World Roulette 1.1 (5 December 2026)

Asked for by the storyboard chat (board message 1).
- New "Current World" lore card (keys: the world's name, this world, here): Name, Idea, Technology and magic, Money, Who's in charge, Disruption, Familiar Names spotted. Overwritten on each jump; anything added below its block is kept. A scenario can ship one pre-filled for its starting world.
- On the first Continue after a jump, World Roulette uses one hidden turn to have the AI fill in the name, technology and magic, money and rulers (`##field|value##` tags, primed reply). Never on a typed turn, never right after another hidden turn (Genesis's, Ember's or its own), at most two tries per world (a second try comes only if fewer than three of technology, money and rulers came back).
- Familiar Names (Elara, Aldric, Lyra, Kael, Seraphina, Auremere, Whispering Woods, Rusty Tankard) are spotted in the story and listed on the card.
- The "This world" line now includes the world's name, technology and magic and money, plus "Nothing in this world comes from other worlds except what the shop sells." (also in the arrival note).
- Tests: 46 checks, including Genesis + Ember + World Roulette never taking hidden turns back to back.

## World Roulette 1.0 (5 December 2026)

New add-on in `addons/world-roulette/`, written in the storyboard chat for The Emporium Between Worlds and reviewed against Genesis Beta 1.2.
- Disruption: Calm, Noticed, Stirring, Unstable (the Auditors arrive), Critical (the Auditors close in), Peak, with a short note to the AI each turn. At Peak the Closing Bell tolls on 3 story turns, then the shop jumps to one of 50 random world ideas (no repeats until all are used) and the AI invents the new world. Auto rise: one stage after 30 turns without a change.
- "World Roulette" settings card: on/off, Current world, Disruption, Auto rise, Worlds visited. Commands: `/disruption up|down|<stage>`, `/bell`.
- Uses no AI turns; skips Genesis's ("[TRACKER UPDATE") and Ember's ("[HEART UPDATE") hidden turns; a Retry doesn't toll again.
- Review changes: on a jump, Genesis's Current Scene goes back to the Emporium with no party (customers from the old world no longer follow); its own section on the Genesis Commands card; `/bell` described as jumping on that turn (as the code does); run order with Ember documented (Genesis, Ember, World Roulette).
- After the playtests: the note now repeats the world's idea every turn (worlds drifted, e.g. a Cold War city turning cyberpunk), and when Disruption reaches Unstable or Critical a line at the very end of the context asks the AI to show the Auditors arriving / closing in, until the story mentions them (at most 3 turns); they used to stay off-screen.
- Tests: `addons/world-roulette/tests/test.js` (with Genesis Beta 1.2 and Ember 1.2.1).

## Genesis Beta 1.2, standalones 1.2, Ember 1.2.1 (5 December 2026)

**Genesis Beta 1.2:** fewer blank Continues.
- A hidden update turn never follows another hidden turn, whether it was Genesis's or an add-on's (Ember). `/update` still runs right away.
- An update with at least one real change counts as done. An empty one is retried once, two story turns later (it used to retry on the next Continue, up to three times in a row). If the retry fails too, the next update waits twice as long.
- With the Character Engine off, updates no longer run every 3 turns forever (the scene setup only applies to the Character Engine).

**Standalones 1.2** (Character, World, Mind, Codex, Forge, Mastery): rebuilt from Genesis Beta 1.2 with `tools/build_standalones.py`. The five 1.0 standalones also gain everything from 1.1 (fuller character cards, the Genesis Commands card). World, Mind, Codex, Forge and Mastery now update about every 10 turns instead of every few turns.

**Ember 1.2.1**
- Never runs its hidden heart update right after another hidden turn (its own or Genesis's).
- Empty heart fields (Romance, Curious about, Limits, Secrets) show "unknown" until the story reveals them. "unknown" or "none" typed on the card still means empty.

**Tests:** `beta/tests/test12.js` (hidden-turn spacing and retries; also runs against each standalone) and `addons/ember/tests/test13.js` (Genesis + Ember never take two hidden turns in a row).

**The Omertà Academy:** both versions moved to Genesis Beta 1.2; the listing now says explicit Heat is graphic.

## Ember Engine 1.2 (4 December 2026)

- **More reliable updates:** hidden heart updates now use `%%Name|field|value%%` tags, and the reply is primed so the AI carries on a tag instead of writing story. Older `<<...>>` tags and plain `Name : field : value` lines still work.
- **Smarter age check:** a character's age comes from their own description (an `Age:` line, "Name, 30," or the first age in the description). Memories, thoughts and other sections are ignored, so an adult who remembers their childhood is no longer mistaken for a minor. Clear minor words still block a heart.
- **Graphic explicit Heat:** `explicit` now asks for intimate scenes written frankly and in full, moment by moment, with nothing skipped or faded out. How far it goes still depends on the player's AI model and settings.
- Tests added in `addons/ember/tests/` (`node addons/ember/tests/test.js` etc.).
- Published on AI Dungeon as v4 (Unrated). Both Omertà Academy versions picked it up automatically.

## Genesis Beta 1.1, Mastery Engine : Genesis 1.0, Ember 1.1 (4 December 2026)

**Genesis Beta 1.1**
- New **Mastery Engine** (off by default): a [Mastery] section on character cards with Skills, Magic, Powers and Abilities, each with its own switch on the "Genesis Engine" card. `/track Name | skill+ | lockpicking (skilled)`, `magic+`, `power+`, `ability+`, and `-` to remove. A new level replaces the old one. `ability` goes to the Forge Engine when the name is a special item.
- **Fuller character cards:** blank Location, Outfit, Equipment, Mood and Relationships show "not yet known" until the AI fills them in with something believable. Relationships start with ties between characters; the player is added once they have met. Injuries show "none" when nobody is hurt. A creator's own "none" is kept on purpose, and `/track Name | gear | none` sets one by hand. After 3 tries a blank shows "none".
- While characters still have blanks, updates come at half the usual interval and cover one side engine instead of two, so the AI has room for the status.
- New **"Genesis Commands"** card: every command grouped by engine, switched-off engines marked "(off)". Its keys never match the story. It is remade if deleted. Add-ons can add their own section (`state.genesisCommands`).

**Mastery Engine : Genesis 1.0** (new standalone): Genesis Core + the Mastery Engine, switched on by default.

**Ember Engine 1.1**
- **Experience** (first time, some, experienced) on every heart. A character's card sets it (an `Experience:` line or plain hints such as "has never let anyone close"); otherwise it is rolled once, shaped by nature (`Random experience: on`). It stays hidden until the story reveals it. The AI's tags can confirm it, or move it one step forward after a burning moment, but never overrule a hidden value or move it back. First-timers get a pacing note.
- **Heat:** tease, steamy (default) or explicit, set on the "Ember Engine" card or with `/ember heat | explicit`. Applies once both characters have clearly agreed. The status line confirms it.
- New commands: `/ember Name | field | value` (experience, limit+, curious+, secret+, nature, spark).
- Ember's section on the Genesis Commands card.
- Fixes: a short and a full name ("Nico" / "Nico Ferraro") are one heart; a character whose card gives an adult age can get a heart; the heart summary now comes before the update task so the AI no longer copies it.
- Rated Unrated on AI Dungeon (because of the explicit Heat setting).

**The Omertà Academy:** both versions now run Genesis Beta 1.1 and Ember 1.1 with Heat set to explicit. Nico's card fixes him/her as a first-timer; everyone else is rolled.

## Example: The Omertà Academy (December 2026)

- Added `examples/omerta-academy/`: an Unrated (18+) mafia romance built on Genesis Beta + Ember Engine, in two versions (The Heiresses and The Heirs). Each has 36 importable story cards and its plot text.
- Ember Engine : Genesis Add-on 1.0 is now published on AI Dungeon.
- Both Omertà versions now start with Ember switched on (Mishaps on), using a ready-made Ember Engine card.

## Ember Engine : Genesis Add-on 1.0 (December 2026)

First release.

- Romance add-on that runs below any Genesis script in the scenario's run order. It stays asleep without Genesis.
- An "Ember Hearts" card for adult characters in a romance: Nature, Romance, Spark, Curious about, Limits, Secrets. Player edits are kept.
- Hidden heart updates about every 8 turns on a Continue, or right away with `/ember`. It never takes a turn Genesis is using.
- Characters act on their nature. Free-spirited or scandalous characters may juggle several romances and keep secret affairs.
- Optional Mishaps: an awkward, funny interruption at the most heated moments (rolls every 4 turns, 20% chance, at most once every 15 turns).
- Safeguards that can't be switched off:
  - characters under 18 are never included
  - Ember turns itself off if the player character seems under 18
  - limits are firm
  - Ember waits for "Mature rating confirmed: yes"
- Accepts tags even when the AI leaves out the `<< >>` marks, and retries 2 turns later if an update comes back empty.
- The player's full name, first name and card keys all count as "You".

## Genesis Beta 1.0 and the 5 standalones (November 2026)

- **Genesis Beta 1.0:** Genesis Core + Character, World, Mind, Codex and Forge engines, each with its own on/off switch. Genesis itself has no master switch.
- **Standalones:** Character, World, Mind, Codex and Forge Engine : Genesis. Each is Genesis Core plus one engine, and none of them needs the Character Engine.
- **Genesis Core (Auto Manager):**
  - merges duplicate or misspelled character cards and typo twins
  - removes junk cards and repeated list and memory entries
  - keeps the party clean
  - retries a failed update
  - adds a [Mind] to party members
  - flags oversized cards
  - writes everything it does to the "Genesis Log" card
  - `/check` runs it on demand
- Renames (`/track Old | name | New`) rename the card instead of making a twin.
- No twin cards for one place, item or creature; items never become places; one entry per item in gear; weapons move from outfit to gear; new characters get a full starting status; Retry never comes back blank.
- Works with AI Dungeon's Optimized Context: Genesis only adds to the end of what the AI reads.

## Genesis Engine (earlier)

The original single-script Genesis Engine. It's still published on AI Dungeon for players already using it, and Genesis Beta replaces it.
