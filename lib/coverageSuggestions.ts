import { calculateMultiplier } from './typeCalculations';
import { TYPE_ORDER } from './typeLabels';
import type { TypeId } from './types';

export const MAX_MOVE_TYPES = 4;

// A fourth move fills the last slot. Never recommend a fifth or silently replace a move.
export function nextMoves(moves: TypeId[], matchups: { defender: TypeId; best: number }[]) {
  if (!moves.length || moves.length >= MAX_MOVE_TYPES) return [];
  return TYPE_ORDER.filter(type => !moves.includes(type))
    .map(type => {
      const gains = matchups.filter(({ defender, best }) =>
        best <= 1 && calculateMultiplier(type, [defender]) > 1);
      return { type, gains, blocked: gains.filter(({ best }) => best < 1).length };
    })
    .filter(row => row.gains.length > 0)
    .sort((a, b) => b.gains.length - a.gains.length || b.blocked - a.blocked)
    .slice(0, 3);
}

// Score a hypothetical single-type partner against the team's unanswered attacks.
// A new gap must be new to the current team and have no existing switch-in.
export function partnerTypes(analysis: { attackingType: TypeId; weak: number; resistant: number; immune: number }[]) {
  const unanswered = analysis.filter(row => !row.resistant && !row.immune);
  return TYPE_ORDER.map(type => {
    const covers = unanswered.filter(row => row.weak && calculateMultiplier(row.attackingType, [type]) < 1);
    const adds = unanswered.filter(row => !row.weak && calculateMultiplier(row.attackingType, [type]) > 1);
    const doubles = unanswered.filter(row => row.weak && calculateMultiplier(row.attackingType, [type]) > 1);
    return {
      type,
      covers: covers.map(row => row.attackingType),
      risks: [...doubles, ...adds].map(row => row.attackingType),
      score: covers.reduce((sum, row) => sum + row.weak, 0),
    };
  }).filter(row => row.covers.length)
    .sort((a, b) => b.score - a.score || a.risks.length - b.risks.length)
    .slice(0, 3);
}
