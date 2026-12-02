# Changelog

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
