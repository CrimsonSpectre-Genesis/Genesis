# The Omertà Academy (example scenario, 18+)

**Unrated · NSFW · 18+ only.** An explicit dark mafia romance built on **Genesis Beta + Ember Engine**. Every character is an adult (21+).

The player is an adult outsider, made the ward of the Morelli Heir for one Season at a secret academy where six crime families train their Heirs, on an island no map shows.

It comes in two versions with the same story, places, lore and secrets:

| Version | Heirs | Play on AI Dungeon |
|---|---|---|
| [The Heiresses](heiresses/) | Valentina Morelli, Nico (Nicoletta) Ferraro, Rei Kurosawa, Marisol Reyes, Chen Mei Lin, Nikita Volkova, Rory Keane | [Play](https://play.aidungeon.com/scenario/Qp_ttqN27MsS/the-omerta-academy-the-heiresses-unrated-nsfw) |
| [The Heirs](heirs/) | Dante Morelli, Nico Ferraro, Ren Kurosawa, Mateo Reyes, Chen Kai, Nikolai Volkov, Rory Keane | [Play](https://play.aidungeon.com/scenario/IKqhMC3gAUFo/the-omerta-academy-the-heirs-unrated-nsfw) |

Each folder has:
- `story-cards.json`: all 37 story cards (including the Ember Engine card, already switched on), ready for AI Dungeon's **Import Story Cards**. Every character has a [Status] and a [Mind], every place a [World], and the Ward's Ring a [Forge] section, so Genesis picks them up from the first turn. Every character card states an adult age, which Ember needs before it gives anyone a heart.
- `plot.md`: the opening, Plot Essentials (with the PLAYER CHARACTER questions) and Author's Note.

## Build your own from it
1. Create a scenario, paste in the plot from `plot.md`, and import `story-cards.json`.
2. Under **Scripts → + Add Script**, add **Genesis Beta**, then **Ember Engine : Genesis Add-on** below it.
3. Publish as **Unrated** with NSFW on.
4. Ember is already switched on: the cards include an **Ember Engine** card set to `Ember Engine: on`, `Mature rating confirmed: yes` and `Mishaps: on`. To turn it off, set `Ember Engine: off` on that card.
