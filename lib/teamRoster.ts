import { blankMoves, lookupAttack, type Moves } from './teamOffense';
import names from '@/data/speciesZh.json';
import entries from '@/data/teamRoster.json';
import type { TypeId } from './types';

export type TeamPokemon = { id: string; name: string; types: TypeId[] };

function key(name: string) {
  return name.normalize('NFD').toLowerCase().replace(/♀/g, 'f').replace(/♂/g, 'm').replace(/[^a-z0-9]/g, '');
}

const roster: TeamPokemon[] = entries.map(([, name, ...types]) => ({
  id: key(String(name)), name: String(name), types: types as TypeId[],
}));
const numbers = new Map(roster.map((p,i) => [p.id, entries[i][0]]));
export const speciesNumber = (id: string) => numbers.get(id);

export const chineseName = (id: string) => names[Number(speciesNumber(id))-1];

// Each species gets a single entry in the random pool, regardless of its form count.
const baseRoster = roster.filter((p,i) => i === 0 || speciesNumber(p.id) !== speciesNumber(roster[i-1].id));

const generationEnds = [0,151,251,386,493,649,721,809,905,1025];

export function drawPool(slots:(TeamPokemon|null)[],generation=0,type:TypeId|''='') {
  const excluded = new Set(slots.flatMap(p => p ? [speciesNumber(p.id)] : []));
  return baseRoster.filter(p=>{
    const n=Number(speciesNumber(p.id));
    return !excluded.has(n) && (!type || p.types.includes(type)) &&
      (!generation || (n>generationEnds[generation-1] && n<=generationEnds[generation]));
  });
}

export function randomDraft(slots: (TeamPokemon | null)[], shuffle: boolean[], random = Math.random, candidates = drawPool(slots)) {
  const pool = candidates.slice();
  if(pool.length<slots.filter((p,i)=>!p||shuffle[i]).length) return [];
  return slots.map((p,i) => {
    if (p && !shuffle[i]) return p;
    const choice = Math.floor(random()*pool.length);
    return pool.splice(choice,1)[0];
  });
}

const byId = new Map(roster.map(p => [p.id, p]));
const aliases = new Map<string, TeamPokemon>();
for (const p of roster) {
  for (const [suffix, prefix] of Object.entries({ Alola: 'Alolan', Galar: 'Galarian', Hisui: 'Hisuian', Paldea: 'Paldean', Mega: 'Mega' })) {
    if (p.name.endsWith('-' + suffix)) aliases.set(key(prefix + p.name.split('-' + suffix)[0]), p);
  }
}
export function findPokemon(name: string) {
  const id = key(name);
  return byId.get(id) ?? aliases.get(id);
}

// Before forms were separated, "zacian" in a Fairy/Steel share meant Crowned.
export function restorePokemon(id: string, primary: string, secondary: string) {
  const p = findPokemon(id === 'zacian' && primary === 'fairy' && secondary === 'steel' ? 'Zacian-Crowned' : id);
  return p && p.types[0] === primary && (p.types[1] ?? '') === secondary ? p : undefined;
}

export function browseRoster(name: string, type: TypeId | '') {
  const text = name.trim();
  if (/^#?\d+$/.test(text) || /[一-鿿]/.test(text)) {
    const number = Number(text.replace('#',''));
    return roster.filter(p => (!type || p.types.includes(type)) &&
      (number ? speciesNumber(p.id) === number : chineseName(p.id).includes(text)));
  }
  const term = key(name);
  const direct = findPokemon(name);
  const matches = new Set<TeamPokemon>(direct ? [direct] : []);
  for (const p of roster) if (p.id.startsWith(term)) matches.add(p);
  if (term) {
    for (const [alias, p] of aliases) if (alias.startsWith(term)) matches.add(p);
    for (const p of roster) if (p.id.includes(term)) matches.add(p);
  }
  return [...matches].filter(p => !type || p.types.includes(type));
}

export function searchRoster(name: string) {
  const term = key(name);
  if (!term) return [];
  const exact = findPokemon(name);
  const matches = new Set<TeamPokemon>(exact ? [exact] : []);
  for (const p of roster) if (p.id.startsWith(term)) matches.add(p);
  for (const [alias, p] of aliases) if (alias.startsWith(term)) matches.add(p);
  if (matches.size < 12) for (const p of roster) if (p.id.includes(term)) matches.add(p);
  return [...matches].slice(0, 12);
}

export function parseShowdown(text: string): { team: TeamPokemon[]; sets: Moves; error: string } {
  const fail = (error: string) => ({ team: [], sets: blankMoves(), error });
  if (!text.trim()) return fail('');
  if (text.length > 16000) return fail('Paste a single team of up to six Pokémon.');
  const blocks = text.trim().replace(/\r\n?/g, '\n').replace(/^=== [^\n]* ===\s*/, '').split(/\n[ \t]*\n+/);
  if (blocks.length > 6) return fail('A team can contain up to six Pokémon.');
  const team: TeamPokemon[] = [];
  const sets = blankMoves();
  for (const block of blocks) {
    const [header, ...lines] = block.trim().split('\n');
    if (lines.some(line => !/^(- |Ability:|Level:|EVs:|IVs:|Happiness:|Shiny:|Gender:|Tera Type:|Dynamax Level:|Gigantamax:|Pokeball:|Hidden Power:|[a-z]+ Nature\b|$)/i.test(line.trim()))) {
      return fail('Check the set format. Separate consecutive Pokémon with a blank line.');
    }
    const name = header.split(/\s+@\s+/)[0].trim().replace(/\s+\([MF]\)$/i, '');
    const species = name.match(/\(([^()]+)\)$/)?.[1] ?? name;
    const p = findPokemon(species);
    if (!p) return fail('Unknown Pokémon or form in slot ' + (team.length + 1) + '. Check the name above the moves.');
    const moves = lines.map(line => line.trim()).filter(line => line.startsWith('- '));
    if (moves.length > 4) return fail('Slot ' + (team.length + 1) + ' has more than four moves. Check for a missing blank line.');
    moves.forEach((line, index) => { sets[team.length][index] = lookupAttack(line.slice(2)); });
    team.push(p);
  }
  return { team, sets, error: '' };
}
