import data from '@/data/teamMoves.json';
import { calculateMultiplier } from './typeCalculations';
import { displayType, TYPE_ORDER } from './typeLabels';
import type { TypeId } from './types';
import type { TeamPokemon } from './teamRoster';

type Classification = TypeId | 'unknown' | 'special' | 'status' | 'variable';
export type MovePick = { name: string; kind: Classification; override?: TypeId | 'skip' };
export type Moves = (MovePick | null)[][];
export const blankMoves = (): Moves => Array.from({ length: 6 }, () => [null, null, null, null]);

const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const moves = data.moves.map(([name, kind]) => ({name, kind: kind as Classification}));
const byName = new Map(moves.map(m => [key(m.name), m]));
const choices: Record<string, number[]> = data.options;

// Keep only dictionary names in the loaded set. An unrecognized line still occupies its slot.
export function lookupAttack(text: string): MovePick {
  return byName.get(key(text)) ?? { name: 'Unknown move', kind: 'unknown' };
}

export function attackType(pick: MovePick) {
  const type = pick.override ?? pick.kind;
  return TYPE_ORDER.find(t => t === type);
}

const targets = [
  ...TYPE_ORDER.map(type => [type]),
  ...TYPE_ORDER.flatMap((a, i) => TYPE_ORDER.slice(i + 1).map(b => [a, b])),
];

export function moveMultiplier(pick: MovePick, defense: TypeId[]) {
  const type = attackType(pick);
  if (!type) return null;
  const base = calculateMultiplier(type, defense);
  if (pick.override) return base;
  if (pick.name === 'Freeze-Dry' && defense.includes('water')) return base * 4;
  if (pick.name === 'Flying Press') return base * calculateMultiplier('flying', defense);
  return base;
}

const profiles = new Map<string, number[]>();
function profile(move: MovePick) {
  const id = !move.override && ['Freeze-Dry', 'Flying Press'].includes(move.name) ? move.name : attackType(move)!;
  if (!profiles.has(id)) profiles.set(id, targets.map(types => moveMultiplier(move, types)!));
  return profiles.get(id)!;
}

type Attack = { slot: number; pos: number; owner: TeamPokemon; move: MovePick; hits: number[] };
type Change = {
  slot: number; pos: number; owner: TeamPokemon; move: MovePick; replace: MovePick | null;
  singles: string[]; duals: string[]; unblocked: string[]; weaker: string[];
};

export function analyzeAttacks(members: (TeamPokemon | null)[], sets: Moves) {
  const attacks: Attack[] = [];
  const ignored: MovePick[] = [];
  members.forEach((owner, slot) => {
    if (!owner) return;
    sets[slot].forEach((move, pos) => {
      if (!move) return;
      if (!attackType(move)) ignored.push(move);
      else attacks.push({ slot, pos, owner, move, hits: profile(move) });
    });
  });

  const rows = targets.map((types, i) => {
    const best = Math.max(0, ...attacks.map(a => a.hits[i]));
    return {
      name: types.map(displayType).join('/'), best,
      leaders: attacks.filter(a => a.hits[i] === best),
    };
  });
  const repeated = attacks.filter((a, i) => attacks.some((b, j) => i < j && a.hits === b.hits)
    && attacks.find(b => a.hits === b.hits) === a)
    .map(a => attacks.filter(b => b.hits === a.hits));
  const swaps: Change[] = [];

  // Do not infer attacks from typing. Suggest a single change only when an attack is known.
  if (attacks.length) members.forEach((owner, slot) => {
    if (!owner) return;
    const set = sets[slot];
    const empty = set.indexOf(null);
    // Never sacrifice a status, unknown or unresolved move to increase a score.
    const positions = empty !== -1 ? [empty] : attacks.filter(a => a.slot === slot).map(a => a.pos);
    for (const pos of positions) {
      const other = attacks.filter(a => a.slot !== slot || a.pos !== pos);
      const retained = rows.map((row, i) => row.leaders.length === 1 && row.leaders[0].slot === slot && row.leaders[0].pos === pos
        ? Math.max(0, ...other.map(a => a.hits[i])) : row.best);
      for (const idx of choices[owner.id] ?? []) {
        const move = moves[idx];
        if (set.some(m => m?.name === move.name) || other.some(a => a.hits === profile(move))) continue;
        const hits = profile(move);
        const change: Change = { slot, pos, owner, move, replace: set[pos], singles: [], duals: [], unblocked: [], weaker: [] };
        let safe = true;
        for (let i = 0; i < rows.length; i++) {
          const {best, name} = rows[i];
          const next = Math.max(retained[i], hits[i]);
          if ((best > 1 && next <= 1) || (best >= 1 && next < 1) || (best > 0 && next === 0)) {
            safe = false;
            break;
          }
          if (best <= 1 && next > 1) (i < 18 ? change.singles : change.duals).push(name);
          if (best < 1 && next >= 1) change.unblocked.push(name);
          if (best > next) change.weaker.push(name);
        }
        if (safe && (change.singles.length || change.duals.length || change.unblocked.length)) swaps.push(change);
      }
    }
  });
  swaps.sort((a,b) => b.singles.length - a.singles.length || b.unblocked.length - a.unblocked.length ||
    b.duals.length - a.duals.length || a.weaker.length - b.weaker.length || Number(!!a.replace) - Number(!!b.replace));
  const suggestions = swaps.filter((change,i) =>
    swaps.findIndex(s => s.slot === change.slot && s.move.name === change.move.name) === i).slice(0,3);
  return { rows, attacks, ignored, repeated, suggestions };
}
