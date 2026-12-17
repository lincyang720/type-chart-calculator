import { calculateMultiplier } from './typeCalculations';
import type { TypeId } from './types';

import { ABILITIES, type AbilityId } from './abilityRules';

// Only abilities with fixed factors keep the standard damage buckets meaningful.
const supported = new Set<AbilityId>(['levitate', 'flash-fire', 'heatproof', 'thick-fat']);
export const defenseAbilities = ABILITIES.filter(rule => supported.has(rule.id));
export type DefenseAbility = AbilityId | '';

export function parseAbility(value: string | null): DefenseAbility {
  return defenseAbilities.find(rule => rule.id === value)?.id ?? '';
}

export function defenseBreakdown(attacks: TypeId[], first: TypeId, second: TypeId | '', ability: DefenseAbility) {
  const rule = defenseAbilities.find(item => item.id === ability);
  return attacks.map(attackingType => {
    const firstFactor = calculateMultiplier(attackingType, [first]);
    const secondFactor = second ? calculateMultiplier(attackingType, [second]) : undefined;
    const abilityFactor = rule?.apply(attackingType, 1) ?? 1;
    const total = firstFactor * (secondFactor ?? 1) * abilityFactor;
    return { attackingType, firstFactor, secondFactor, abilityFactor, total };
  });
}
