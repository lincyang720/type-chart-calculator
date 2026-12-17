import { findPokemon, speciesNumber, type TeamPokemon } from './teamRoster';

// Limit the entry test to the three dual types with the most search clicks.
export const typeLeads: Record<string, string> = {
  'steel-fairy': 'Tinkaton',
  'water-electric': 'Lanturn',
  'bug-steel': 'Scizor',
};

export type DraftEntry = {
  kind: 'build' | 'swap' | 'reply';
  original: TeamPokemon[];
  members: TeamPokemon[];
};

export function uniqueTeam(team: TeamPokemon[]) {
  return team.length === 6 && new Set(team.map(p => speciesNumber(p.id))).size === 6;
}

// Only canonical roster IDs. No moves, names, free text, tracking IDs or nested replies.
export function readDraft(hash: string): DraftEntry | null {
  if (hash.length > 300) return null;
  if (hash.startsWith('#build=')) {
    const id = hash.slice(7);
    const lead = findPokemon(id);
    return lead?.id === id && Object.values(typeLeads).includes(lead.name)
      ? {kind: 'build', original: [lead], members: [lead]} : null;
  }
  const parts = /^#swap=([a-z0-9]+(?:,[a-z0-9]+){5})(?:&change=([1-6])\.([a-z0-9]+))?$/.exec(hash);
  if (!parts) return null;
  const original: TeamPokemon[] = [];
  for (const id of parts[1].split(',')) {
    const member = findPokemon(id);
    if (member?.id !== id) return null;
    original.push(member);
  }
  if (!uniqueTeam(original)) return null;
  if (!parts[2]) return {kind: 'swap', original, members: original};
  const slot = Number(parts[2]) - 1;
  const replacement = findPokemon(parts[3]);
  if (replacement?.id !== parts[3] || replacement.id === original[slot].id) return null;
  const members = original.slice();
  members[slot] = replacement;
  return uniqueTeam(members) ? {kind: 'reply', original, members} : null;
}
