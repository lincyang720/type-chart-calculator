// Generate from local copies of Pokémon Showdown's public moves.json and learnsets.json.
// No runtime requests and no upstream battle code.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
function load(path) {
  const bytes = readFileSync(path);
  console.log(path, createHash('sha256').update(bytes).digest('hex'));
  return JSON.parse(bytes);
}
const moves = load(process.argv[2]);
const learns = load(process.argv[3]);
const chart = JSON.parse(readFileSync('data/typeChart.json'));
const roster = JSON.parse(readFileSync('data/teamRoster.json'));
const key = name => name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
const variable = new Set(('aurawheel hiddenpower ivycudgel judgment multiattack naturalgift revelationdance technoblast terrainpulse terablast terastarstorm weatherball ragingbull struggle').split(' '));
const other = new Set(('bide comeuppance counter dragonrage endeavor finalgambit fissure guardianofalola guillotine horndrill metalburst mirrorcoat naturesmadness nightshade psywave ruination seismictoss sheercold sonicboom superfang thousandarrows').split(' '));
const entries = [], index = new Map();
for (const [id, m] of Object.entries(moves)) {
  if (m.num <= 0 || ['Custom','Future'].includes(m.isNonstandard)) continue;
  assert.equal(key(m.name), id);
  assert(Object.hasOwn(chart,m.type.toLowerCase()));
  const kind = m.category === 'Status' ? 'status' : variable.has(id) ? 'variable' : other.has(id) ? 'special' : m.type.toLowerCase();
  index.set(id, entries.length);
  entries.push([m.name,kind]);
}
// One representative per attack profile. Direct sources only, no form or pre-evolution guesses.
const choices = {};
const avoid = new Set('explosion selfdestruct mistyexplosion steelbeam mindblown belch dreameater focuspunch burnup doubleshock lastresort snore upperhand'.split(' '));
for (const [, name] of roster) {
  const id = key(name);
  const best = new Map();
  for (const [move, sources] of Object.entries(learns[id]?.learnset ?? {})) {
    if (!sources.some(s => /^9[LMER]/.test(s)) || !index.has(move) || avoid.has(move)) continue;
    const m = moves[move];
    const type = entries[index.get(move)][1];
    if (!Object.hasOwn(chart,type) || m.basePower < 55 || m.flags.charge || m.flags.recharge || m.isNonstandard) continue;
    const profile = ['freezedry','flyingpress'].includes(move) ? move : type;
    const score = Math.min(90,m.basePower) * (m.accuracy === true ? 100 : m.accuracy);
    if (score > (best.get(profile)?.score ?? 0)) best.set(profile, {score, move});
  }
  if (best.size) choices[id] = [...best.values()].map(row => index.get(row.move));
}
assert(entries.length > 800 && Object.keys(choices).length > 500);
console.log(entries.length, Object.keys(choices).length);
writeFileSync('data/teamMoves.json', '{"moves":[\n' + entries.map(row => JSON.stringify(row)).join(',\n') +
  '\n],"options":{\n' + Object.entries(choices).map(([id, ids]) => JSON.stringify(id) + ':' + JSON.stringify(ids)).join(',\n') + '\n}}\n');
