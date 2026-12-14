## Team search data

English species and form names, national numbers and defensive type facts from the [Pokémon Showdown Pokédex](https://play.pokemonshowdown.com/data/pokedex.json), retrieved 2026-12-14. See [upstream license](pokemon-showdown-LICENSE.txt). Input SHA-256 was `45272493ad0c1142e7da1386a3665e8d739274791e02c8ef17065521fab2b6f7`.

To review a later snapshot, download the JSON separately and run `node scripts/build-team-roster.mjs path/to/pokedex.json`. Review the diff and run browser tests before release. No runtime API calls. The initial list covers national numbers 1 through 1025 plus selected forms. It excludes custom and future entries and named Tera variants. This is a modern type reference across games, not a legal roster for a particular format. Legacy shared Fairy/Steel Zacian maps to Zacian-Crowned. The original published species guides are independent of this lookup.
