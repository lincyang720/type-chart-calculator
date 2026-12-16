// Titles and descriptions for the 18 single-type pages, plus the internal links
// those pages need from the high-CTR tools. Chart facts locked here are the
// ones the on-page notes state in prose.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const types = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];
const names = Object.fromEntries(types.map(type => [type, type[0].toUpperCase() + type.slice(1)]));
const copy = JSON.parse(readFileSync('lib/typePageCopy.json', 'utf8'));
const defense = JSON.parse(readFileSync('data/defensiveTypeChart.json', 'utf8'));
const offense = JSON.parse(readFileSync('data/typeChart.json', 'utf8'));
const pokemon = JSON.parse(readFileSync('data/pokemon.json', 'utf8')).pokemon;
const moveSource = readFileSync('lib/moveTypes.ts', 'utf8');
const moves = Object.fromEntries([...moveSource.matchAll(/'([^']+)': '([a-z]+)'/g)].map(match => [match[1], match[2]]));
assert.ok(Object.keys(moves).length > 40, 'Move type map was not parsed');

const answerFirstTypes = ['ghost', 'dragon', 'poison', 'electric', 'dark', 'fairy', 'psychic', 'flying', 'ice', 'steel'];
const fluff = /beyond the overview|tools an overview|answers past the overview|only the start|past the overview|beyond resistances/i;

function formatTypeList(typeIds) {
  const labels = typeIds.map(typeId => names[typeId]);
  if (labels.length === 0) return 'none';
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(', ')}, and ${labels[labels.length - 1]}`;
}

function hasWord(text, word) {
  return new RegExp(`\\b${word}\\b`).test(text);
}

const seenTitles = new Set();
const seenDescriptions = new Set();
for (const type of types) {
  const row = copy[type];
  assert.ok(row, `Missing copy for ${type}`);
  assert.ok(row.title.length >= 50 && row.title.length <= 60, `${type} title is ${row.title.length} characters: ${row.title}`);
  assert.ok(row.description.length >= 140 && row.description.length <= 160, `${type} description is ${row.description.length} characters`);
  if (answerFirstTypes.includes(type)) {
    if (type === 'dark') {
      assert.equal(row.title, 'Fighting, Bug and Fairy: What Beats Dark Types (2×)');
    } else {
      assert.equal(row.metadataTitle, row.title, `${type} document title and on-page title differ`);
    }
    const head = [...row.title].slice(0, 40).join('');
    for (const weakness of defense[type].weakTo) {
      assert.ok(hasWord(head, names[weakness]), `${type} title misses ${names[weakness]} in the first 40 characters: ${head}`);
    }
    const firstSentence = row.description.match(/^[^.]*\./)?.[0] ?? '';
    assert.ok(firstSentence.length > 0, `${type} description has no first sentence`);
    assert.match(firstSentence, /weak/i, `${type} first sentence does not state the weakness`);
    for (const weakness of defense[type].weakTo) {
      assert.ok(hasWord(firstSentence, names[weakness]), `${type} first sentence misses weakness ${names[weakness]}`);
    }
    for (const immunity of defense[type].immuneTo) {
      assert.ok(hasWord(firstSentence, names[immunity]), `${type} first sentence misses immunity ${names[immunity]}`);
    }
    if (defense[type].immuneTo.length === 0) {
      assert.doesNotMatch(firstSentence, /immune to/i, `${type} first sentence invents an immunity`);
    }
    assert.doesNotMatch(row.title, fluff, `${type} title still has overview fluff`);
    assert.doesNotMatch(row.description, fluff, `${type} description still has overview fluff`);
    assert.doesNotMatch(row.description, /4×|4x/i, `${type} description gives a pure type a 4× weakness`);
    const quickAnswer = type === 'electric'
      ? 'Electric-type Pokémon are weak only to Ground moves, which deal 2× damage against a pure Electric defender.'
      : `${names[type]}-type Pokémon are weak to ${formatTypeList(defense[type].weakTo)} moves, each dealing 2× damage against a pure ${names[type]} defender.`;
    assert.equal(row.intro, quickAnswer, `${type} intro does not match the Quick answer`);
  } else {
    assert.ok(row.title.startsWith(`${names[type]} Type Weakness`), `${type} title must lead with the weakness keyword`);
    assert.doesNotMatch(row.description, /weak to/i, `${type} description gives the weakness list away`);
  }
  assert.ok(!seenTitles.has(row.title), `Duplicate title: ${row.title}`);
  assert.ok(!seenDescriptions.has(row.description), `Duplicate description for ${type}`);
  seenTitles.add(row.title);
  seenDescriptions.add(row.description);
  assert.ok(row.intro && row.intro.length > 40, `${type} intro missing`);

  const counters = pokemon.filter(entry =>
    entry.types.includes(type) === false && (
      entry.types.some(pokemonType => defense[type].weakTo.includes(pokemonType)) ||
      entry.recommendedMoves.some(move => defense[type].weakTo.includes(moves[move]))
    ),
  );
  assert.ok(counters.length > 0, `${type} has no dataset counter`);
}

const priorityMetadataTitles = {
  ghost: 'Ghost and Dark: What Beats Ghost Types (2× Damage)',
  dragon: 'Ice, Dragon and Fairy: What Beats Dragon Types (2×)',
  poison: 'Ground and Psychic: What Beats Poison Types (2× Each)',
  electric: "Only Ground Is Electric's Weakness (Pure Type, 2×)",
  dark: 'Dark Type Weakness in Pokémon: Fighting, Bug & Fairy',
  fairy: 'Poison and Steel: What Beats Fairy Types (2× Each)',
  psychic: 'Bug, Ghost and Dark: What Beats Psychic Types (2×)',
  bug: 'Bug Type Weakness in Pokémon: Fire, Flying & Rock Counters',
  fighting: 'Fighting Type Weakness in Pokémon: Fairy, Flying & Psychic',
  flying: 'Electric, Ice and Rock: What Beats Flying Types (2×)',
  ice: 'Fire, Fighting, Rock and Steel: What Beats Ice Types (2×)',
  steel: 'Fire, Fighting and Ground: What Beats Steel Types (2×)',
};
for (const [type, expectedTitle] of Object.entries(priorityMetadataTitles)) {
  const metadataTitle = copy[type].metadataTitle;
  assert.equal(metadataTitle, expectedTitle, `${type} metadata title differs from the approved copy`);
  assert.ok(
    metadataTitle.length >= 40 && metadataTitle.length <= 60,
    `${type} metadata title is ${metadataTitle.length} characters: ${metadataTitle}`,
  );
}

assert.deepEqual(defense.electric.weakTo, ['ground']);
assert.ok(defense.normal.immuneTo.includes('ghost'));
assert.ok(offense.fighting.noEffect.includes('ghost'));
assert.ok(offense.poison.noEffect.includes('steel'));
assert.ok(defense.flying.immuneTo.includes('ground'));
assert.ok(offense.ground.noEffect.includes('flying'));
assert.ok(offense.psychic.noEffect.includes('dark'));
assert.ok(defense.dark.immuneTo.includes('psychic'));
assert.ok(defense.steel.resistsTo.includes('fairy'));
assert.ok(!defense.steel.resistsTo.includes('electric'));
assert.ok(!offense.electric.notVeryEffective.includes('steel'));
assert.equal(defense.steel.resistsTo.length, 10);
assert.deepEqual(offense.electric.notVeryEffective, ['electric', 'grass', 'dragon']);
assert.ok(defense.fairy.immuneTo.includes('dragon'));
assert.ok(offense.dragon.noEffect.includes('fairy'));
assert.ok(offense.ghost.notVeryEffective.includes('dark'));
assert.ok(defense.ghost.weakTo.includes('dark'));
assert.equal(offense.grass.notVeryEffective.length, 7);
assert.equal(offense.bug.notVeryEffective.length, 7);
assert.deepEqual(offense.rock.superEffective, ['fire', 'ice', 'flying', 'bug']);

const mult = (attack, defend) => {
  const row = defense[defend];
  if (row.immuneTo.includes(attack)) return 0;
  if (row.weakTo.includes(attack)) return 2;
  if (row.resistsTo.includes(attack)) return 0.5;
  return 1;
};
const dual = (attack, first, second) => mult(attack, first) * mult(attack, second);
assert.equal(dual('rock', 'fire', 'flying'), 4);
assert.equal(dual('ground', 'electric', 'steel'), 4);
assert.equal(mult('electric', 'steel'), 1);
assert.equal(mult('steel', 'electric'), 0.5);
assert.equal(dual('electric', 'water', 'steel'), 2);
assert.equal(dual('electric', 'flying', 'steel'), 2);
assert.equal(dual('electric', 'steel', 'fairy'), 1);
assert.equal(dual('electric', 'electric', 'steel'), 0.5);
assert.equal(dual('electric', 'grass', 'steel'), 0.5);
assert.equal(dual('electric', 'dragon', 'steel'), 0.5);
assert.equal(dual('fighting', 'ghost', 'normal'), 0);
assert.equal(dual('dark', 'ghost', 'fairy'), 1);

const route = readFileSync('app/types/[type]/page.tsx', 'utf8');
assert.match(route, /canonical: `\/types\/\$\{typeId\}`/);
assert.match(route, /title: metadataTitle/);
assert.match(route, /title: socialTitle/);
assert.match(route, /<SingleTypeGuide/);
assert.match(route, /buildTypeFaqs\(guideModel\)/);
assert.doesNotMatch(route, /Pokemon Fairy Weakness: What Beats Fairy Types/);
assert.doesNotMatch(route, /Pokemon Poison Weakness: What Beats Poison Types/);
assert.doesNotMatch(route, /What Is Ghost Weak To/);
assert.match(readFileSync('lib/singleTypeGuide.ts', 'utf8'), /Electric-type Pokémon are weak only to Ground moves, which deal 2× damage against a pure Electric defender/);
assert.equal(defense.electric.weakTo.length, 1);
assert.ok(!defense.electric.weakTo.includes('steel'));
assert.match(copy.electric.description, /not weak to Steel/);
assert.match(copy.electric.title, /^Only Ground Is Electric's Weakness/);
assert.match(copy.steel.description, /Electric moves into Steel are 1×/);
assert.match(copy.steel.description, new RegExp(`resist ${defense.steel.resistsTo.length} types`));
assert.ok(defense.steel.resistsTo.includes('fairy'));

const priorityTypes = ['ghost', 'dragon', 'poison', 'electric', 'dark', 'fairy', 'psychic', 'flying', 'ice', 'steel'];
for (const file of ['app/page.tsx', 'app/dual-type-chart/page.tsx', 'app/type-coverage-calculator/page.tsx']) {
  const source = readFileSync(file, 'utf8');
  for (const type of priorityTypes) {
    assert.ok(source.includes(`href="/types/${type}"`), `${file} does not link /types/${type}`);
  }
}

console.log('Type page SEO copy, counters, and internal links verified for 18 types.');
