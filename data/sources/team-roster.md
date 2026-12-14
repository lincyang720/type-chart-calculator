## Team search data

English species and form names, national numbers and defensive type facts from the [Pokémon Showdown Pokédex](https://play.pokemonshowdown.com/data/pokedex.json), retrieved 2026-12-14. See [upstream license](pokemon-showdown-LICENSE.txt). Input SHA-256 was `45272493ad0c1142e7da1386a3665e8d739274791e02c8ef17065521fab2b6f7`.

To review a later snapshot, download the JSON separately and run `node scripts/build-team-roster.mjs path/to/pokedex.json`. Review the diff and run browser tests before release. No runtime API calls. The initial list covers national numbers 1 through 1025 plus selected forms. It excludes custom and future entries and named Tera variants. This is a modern type reference across games, not a legal roster for a particular format. Legacy shared Fairy/Steel Zacian maps to Zacian-Crowned. The original published species guides are independent of this lookup.

## Move coverage snapshot

Retrieved 2026-12-14 from Pokémon Showdown. See [upstream license](pokemon-showdown-LICENSE.txt).

- [moves.json](https://play.pokemonshowdown.com/data/moves.json) SHA-256 `26909a321a7e4528d14a7dffd24173aa03a6845776cf41c39cc3d76f8e14616b`
- [learnsets.json](https://play.pokemonshowdown.com/data/learnsets.json) SHA-256 `0452bccb5beaaa6e6485dc13541c7ebfc1fb1d05cccb12c2f5205705d5aa8a92`

Run `node scripts/build-team-moves.mjs path/to/moves.json path/to/learnsets.json` after building the roster. Check the hashes, regenerated diff and team-offense tests. The browser uses a compact lookup with 950 move records. The suggestion shortlist uses one representative per attack profile with a direct Gen 9 M/L/E/R source, for 817 species or forms. It omits inferred inheritance and many conditional attacks. Check format restrictions separately.

## Field guide icons and names

Run `node scripts/build-party-icons.mjs path/to/csv-directory` with the two PokéAPI tables below. The December 14, 2026 snapshot uses the national number, color and shape categories and Simplified Chinese name (language 12). See [copyright notice and license](../../public/pokeapi-LICENSE.txt).

- [pokemon_species.csv](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species.csv) SHA-256 e66e2eeb25fd3836b0ebab6bf87bbf01960aa3c0555e2bac495fa8393c5e0c45
- [pokemon_species_names.csv](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv) SHA-256 dccdc3dfaae50ab69802b97eeeb7418d5aadf00664366d0c91f73c02345850ce

The independent symbolic icon sheet is drawn by the build script, with no sprite inputs. It uses 33 columns and 32 rows of 32-pixel icons. Forms share their species icon and localized base name. Always show the specific English form and use its typing. No offsite requests are needed for the picker.
