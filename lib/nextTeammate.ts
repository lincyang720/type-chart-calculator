import { calculateMultiplier } from './typeCalculations';
import { TYPE_ORDER } from './typeLabels';
import type { TeamPokemon } from './teamRoster';

export function teamDefenses(team: TeamPokemon[]) {
  return TYPE_ORDER.map(attack => {
    const hits = team.map(member => calculateMultiplier(attack, member.types));
    const weak = hits.filter(n => n > 1).length;
    const guarded = hits.some(n => n < 1);
    return { attack, weak, guarded, exposed: weak > 0 && !guarded };
  });
}

export function compareTeammate(rows: ReturnType<typeof teamDefenses>, member: TeamPokemon) {
  const matchups = rows.map(row => ({ ...row, damage: calculateMultiplier(row.attack, member.types) }));
  const covers = matchups.filter(row => row.exposed && row.damage < 1);
  const risks = matchups.filter(row => !row.guarded && row.damage > 1);
  const guardedFourfold = matchups.filter(row => row.guarded && row.damage === 4);
  const newGaps = risks.filter(row => !row.exposed);
  const remaining = rows.filter(row => row.exposed).length - covers.length + newGaps.length;
  return { member, covers, risks, guardedFourfold, remaining, protectedSlots: covers.reduce((n, row) => n + row.weak, 0) };
}

export function nextTeammates(team: TeamPokemon[], candidates: TeamPokemon[]) {
  if (!team.length || team.length >= 6) return [];
  const defenses = teamDefenses(team);
  const current = defenses.filter(row => row.exposed).length;
  const used = new Set(team.map(p => p.id));
  const typings = new Set<string>();
  return candidates
    .filter(p => !used.has(p.id))
    .map(p => compareTeammate(defenses, p))
    .filter(p => p.covers.length && p.remaining <= current)
    .sort((a, b) => a.remaining - b.remaining || b.protectedSlots - a.protectedSlots ||
      a.risks.length - b.risks.length || a.guardedFourfold.length - b.guardedFourfold.length || a.member.id.localeCompare(b.member.id))
    .filter(({member}) => {
      const pair = [...member.types].sort().join('-');
      if (typings.has(pair)) return false;
      typings.add(pair);
      return true;
    }).slice(0, 3);
}
