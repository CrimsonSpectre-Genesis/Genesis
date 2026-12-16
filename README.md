# Genesis

Genesis Engine scripts for AI Dungeon: a living world that tracks characters, places, minds, lore and gear for you.

Made by **CrimsonSpectre**. The scripts are also published on AI Dungeon. Search for "Genesis" under Scripts.

## What's here

| Folder | Script | What it does |
|---|---|---|
| `beta/` | **Genesis Beta 1.2.2** | Genesis Core + Character, World, Mind, Codex, Forge and Mastery engines, each with its own switch (Mastery starts off). |
| `standalones/character/` | **Character Engine : Genesis 1.2.2** (1.2.2 on AI Dungeon) | Genesis Core + Character Engine only. |
| `standalones/world/` | **World Engine : Genesis 1.2.2** (1.2.2 on AI Dungeon) | Genesis Core + World Engine only. |
| `standalones/mind/` | **Mind Engine : Genesis 1.2.2** (1.2.2 on AI Dungeon) | Genesis Core + Mind Engine only. |
| `standalones/codex/` | **Codex Engine : Genesis 1.2.2** (1.2.2 on AI Dungeon) | Genesis Core + Codex Engine only. |
| `standalones/forge/` | **Forge Engine : Genesis 1.2.2** (1.2.2 on AI Dungeon) | Genesis Core + Forge Engine only. |
| `standalones/mastery/` | **Mastery Engine : Genesis 1.2.2** (1.2.2 on AI Dungeon) | Genesis Core + Mastery Engine only. |
| `standalones/valor/` | **Valor Engine : Genesis 1.2.2** (on AI Dungeon) | Genesis Core + Valor Engine only. Valor is planned for Genesis Alpha, so Genesis Beta doesn't include it. [On AI Dungeon](https://play.aidungeon.com/script/wuFwTrYExAJx/valor-engine-genesis) |
| `addons/ember/` | **Ember Engine : Genesis Add-on 1.2.3** (18+) | Romance add-on. Needs a Genesis script, and only for Mature or Unrated scenarios. [On AI Dungeon](https://play.aidungeon.com/script/2W5pv2shc1HG/ember-engine-genesis-add-on) |
| `addons/world-roulette/` | **World Roulette 1.6** | Add-on for random-world stories (made for Between Worlds : The Emporium, #1 in the Between Worlds series): sales quotas (counting quantities and several items per sale) and Disruption raised by damaging sales, the Closing Bell, a jump to one of 50 random world ideas, a "Current World" card the AI fills in after each jump (one hidden turn per world), the bedroom rule (only characters in the player's bedroom travel), and scenario extras (a scenario's own built-in copy can add its own story events). Run it below Genesis (and below Ember, if used). |
| `examples/omerta-academy/` | **The Omertà Academy** (18+, Unrated) | Example scenario built on Genesis Beta + Ember, in two versions: The Heiresses and The Heirs. |

Each script folder holds the four AI Dungeon script files: `library.js`, `input.js`, `context.js` and `output.js`. The example folder holds story cards and plot text instead.

The standalones are built from `beta/library.js` with `python3 tools/build_standalones.py`. The Valor standalone is built with `python3 tools/build_valor.py`, which adds `engines/valor/valor.js` to a copy of the core (Genesis Beta itself is untouched). Tests: `node engines/valor/tests/test.js`, `node beta/tests/test11.js`, `node beta/tests/test12.js`, `node addons/ember/tests/<file>.js` and `node addons/world-roulette/tests/test.js`.

## The engines

- **Genesis Core** (always on): merges duplicate or misspelled cards, removes junk cards and repeated entries, keeps the party clean, retries an empty update, and writes what it fixed to the "Genesis Log" card. `/check` runs a full check now.
- **Character Engine:** every character card keeps an up-to-date status (Location, Outfit, Equipment, Injuries, Mood, Relationships), a lasting Personality, and a "Current Scene" card. Blanks show "not yet known" until the AI fills them in; "none" only stays where a card set it on purpose.
- **World Engine:** location cards keep Condition, Control, Recent known events and Rumors.
- **Mind Engine:** non-player characters keep a private Goal, Thoughts and Memories.
- **Codex Engine:** factions, creatures and lore get their own cards with known facts.
- **Forge Engine:** special named items get their own cards (Owner, Type, Condition, Where, Abilities, History).
- **Mastery Engine** (off by default in Genesis Beta): a [Mastery] section with Skills, Magic, Powers and Abilities, each with its own switch. Levels are optional and a new level replaces the old one.
- **Valor Engine** (standalone for now; planned for Genesis Alpha): named signature moves, combos and tag-team moves for the player and every character. Each move gets its own card (owner, type, partner, steps, what it looks like, times used), so the AI writes it the same way every time; character cards list move names only. Add moves with `/move`, remove them with `/unmove`, or edit the cards. The AI suggests moves it sees on a "Valor Suggestions" card, and nothing becomes a move until you confirm it (`/valor yes 1`). Switches: Move suggestions, NPC moves.
- **Ember Engine** (add-on, 18+): follows romance and chemistry between adult characters: Nature, Experience, Romance, Spark, Curious about, Limits and Secrets, plus a Heat setting (tease, steamy or graphic explicit). Its safeguards are always on: adults only, consent first, and limits are firm.

## How to install

**Easiest:** in your scenario's editor, open **Scripts → + Add Script** and pick the Genesis script from AI Dungeon.

**From this repo:** open your scenario's **Scripts → Edit scripts** and paste each file into the matching tab (Library, Input, Context, Output), then save.

**Ember:** add a Genesis script first, then add Ember below it in the run order. In the story, open the "Ember Engine" card and set `Ember Engine: on` and `Mature rating confirmed: yes`.

**Updating a scenario:** a scenario keeps the script version it was set up with. To move it to a newer Genesis version, remove the script from the scenario's run order, add it again, move it back to its place (Genesis above Ember), and republish.

## Commands

Type in any mode. Every command is also listed on the "Genesis Commands" story card in your adventure.

- `/update`: refresh the tracker now (that turn shows nothing, so press Continue after)
- `/check`: run a full check now
- `/track Name | field | value`: set something by hand (see each script's description for fields)
- `/ember`: update Ember's hearts now (Ember add-on)
- `/ember heat | explicit`, `/ember Name | experience | first time`: Ember settings (Ember add-on)

## Example scenario

**The Omertà Academy** (Unrated, NSFW, 18+) shows Genesis Beta and Ember working together: 36 story cards with Status, Mind, World and Forge sections already filled in. See [examples/omerta-academy](examples/omerta-academy/).

## Roadmap

- **Genesis Alpha:** Beta + Soul, Chronicle, Chrono (Weather, Seasons, Aging), Gold and Valor (signature, combo and tag-team moves).
- **Genesis Prime:** Alpha + Fate, Mischief, Saga, Karma and Aeon (time travel).

See [CHANGELOG.md](CHANGELOG.md) for version history.

## License

MIT. See [LICENSE](LICENSE).
