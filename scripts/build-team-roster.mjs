// Input snapshot: https://play.pokemonshowdown.com/data/pokedex.json
// Only names, numbers and modern defensive types, no game code or assets.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const types = JSON.parse(readFileSync('data/typeChart.json'));
const text = readFileSync(process.argv[2]);
const roster = [];
const names = new Set();
for (const p of Object.values(JSON.parse(text))) {
  if (!Number.isInteger(p.num) || p.num < 1 || p.num > 1025 || ['Future', 'Custom'].includes(p.isNonstandard) || p.name.endsWith('-Tera')) continue;
  const name = p.name.normalize('NFC');
  const key = name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
  assert.ok(key && !names.has(key));
  names.add(key);
  const typing = p.types.map(type => type.toLowerCase());
  assert.ok(typing.length >= 1 && typing.length <= 2 && typing.every(t => Object.hasOwn(types, t)));
  roster.push([p.num, name, ...typing]);
}
assert.equal(new Set(roster.map(row => row[0])).size, 1025);
writeFileSync('data/teamRoster.json', '[\n' + roster.map(row => JSON.stringify(row)).join(',\n') + '\n]\n');
console.log(roster.length, 'entries. Source SHA256', createHash('sha256').update(text).digest('hex'));
