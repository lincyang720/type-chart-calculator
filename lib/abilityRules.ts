import type { TypeId } from './types';

export type AbilityId =
  | 'none'
  | 'levitate'
  | 'flash-fire'
  | 'water-absorb'
  | 'storm-drain'
  | 'dry-skin'
  | 'volt-absorb'
  | 'lightning-rod'
  | 'motor-drive'
  | 'sap-sipper'
  | 'earth-eater'
  | 'well-baked-body'
  | 'thick-fat'
  | 'heatproof'
  | 'purifying-salt'
  | 'filter'
  | 'solid-rock'
  | 'prism-armor'
  | 'wonder-guard';

interface AbilityRule {
  id: AbilityId;
  name: string;
  description: string;
  apply: (attackingType: TypeId, baseMultiplier: number) => number;
}

const immuneTo = (immuneType: TypeId) => (attackingType: TypeId, baseMultiplier: number) =>
  attackingType === immuneType ? 0 : baseMultiplier;

export const ABILITIES: AbilityRule[] = [
  { id: 'none', name: 'No ability', description: 'Standard type effectiveness only.', apply: (_type, base) => base },
  { id: 'levitate', name: 'Levitate', description: 'Grants immunity to Ground-type moves.', apply: immuneTo('ground') },
  { id: 'flash-fire', name: 'Flash Fire', description: 'Grants immunity to Fire-type moves.', apply: immuneTo('fire') },
  { id: 'water-absorb', name: 'Water Absorb', description: 'Grants immunity to Water-type moves.', apply: immuneTo('water') },
  { id: 'storm-drain', name: 'Storm Drain', description: 'Grants immunity to Water-type moves.', apply: immuneTo('water') },
  {
    id: 'dry-skin',
    name: 'Dry Skin',
    description: 'Grants Water immunity but increases Fire damage by 25%.',
    apply: (type, base) => type === 'water' ? 0 : type === 'fire' ? base * 1.25 : base,
  },
  { id: 'volt-absorb', name: 'Volt Absorb', description: 'Grants immunity to Electric-type moves.', apply: immuneTo('electric') },
  { id: 'lightning-rod', name: 'Lightning Rod', description: 'Grants immunity to Electric-type moves.', apply: immuneTo('electric') },
  { id: 'motor-drive', name: 'Motor Drive', description: 'Grants immunity to Electric-type moves.', apply: immuneTo('electric') },
  { id: 'sap-sipper', name: 'Sap Sipper', description: 'Grants immunity to Grass-type moves.', apply: immuneTo('grass') },
  { id: 'earth-eater', name: 'Earth Eater', description: 'Grants immunity to Ground-type moves.', apply: immuneTo('ground') },
  { id: 'well-baked-body', name: 'Well-Baked Body', description: 'Grants immunity to Fire-type moves.', apply: immuneTo('fire') },
  {
    id: 'thick-fat',
    name: 'Thick Fat',
    description: 'Halves damage from Fire- and Ice-type moves.',
    apply: (type, base) => type === 'fire' || type === 'ice' ? base * 0.5 : base,
  },
  { id: 'heatproof', name: 'Heatproof', description: 'Halves damage from Fire-type moves.', apply: (type, base) => type === 'fire' ? base * 0.5 : base },
  { id: 'purifying-salt', name: 'Purifying Salt', description: 'Halves damage from Ghost-type moves.', apply: (type, base) => type === 'ghost' ? base * 0.5 : base },
  { id: 'filter', name: 'Filter', description: 'Reduces super-effective damage by 25%.', apply: (_type, base) => base > 1 ? base * 0.75 : base },
  { id: 'solid-rock', name: 'Solid Rock', description: 'Reduces super-effective damage by 25%.', apply: (_type, base) => base > 1 ? base * 0.75 : base },
  { id: 'prism-armor', name: 'Prism Armor', description: 'Reduces super-effective damage by 25%.', apply: (_type, base) => base > 1 ? base * 0.75 : base },
  { id: 'wonder-guard', name: 'Wonder Guard', description: 'Blocks damaging moves that are not super effective.', apply: (_type, base) => base > 1 ? base : 0 },
];
