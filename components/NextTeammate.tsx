'use client';

import { useMemo, useState } from 'react';
import { compareTeammate, nextTeammates, teamDefenses } from '@/lib/nextTeammate';
import { findPokemon, searchRoster, type TeamPokemon } from '@/lib/teamRoster';
import { displayType, formatChartMultiplier } from '@/lib/typeLabels';
import TypeBadge from './TypeBadge';

type Props = {
  team: TeamPokemon[];
  pool: TeamPokemon[];
  slot: number;
  add: (id: string) => void;
  compare: () => void;
};

export default function NextTeammate({ team, pool, slot, add, compare }: Props) {
  const [name, setName] = useState('');
  const rows = useMemo(() => teamDefenses(team), [team]);
  const options = useMemo(() => nextTeammates(team, pool), [team, pool]);
  const gaps = rows.filter(row => row.exposed);
  const chosen = findPokemon(name);
  const duplicate = chosen && team.some(p => p.id === chosen.id);
  const results = chosen && !duplicate ? [compareTeammate(rows, chosen)] : options;

  return (
    <section aria-labelledby="partner-heading" className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
      <h3 id="partner-heading" tabIndex={-1} className="scroll-mt-24 text-lg font-bold">
        {team.length === 5 ? 'Who should fill the last slot?' : 'Who should I add next?'}
      </h3>
      <p className="mt-1 text-sm text-gray-700">
        {gaps.length ? 'Look for a teammate that resists or is immune to ' + gaps.map(row => displayType(row.attack)).join(', ') + '.'
          : 'Every current weakness has a switch-in by type. Try a candidate to check for new gaps.'}
      </p>
      <div className="my-3 flex items-end gap-2">
        <label className="min-w-0 flex-1 text-sm font-semibold">Compare a Pokémon
          <input type="search" list="partner-options" autoComplete="off" value={name}
            placeholder="Search 1,025 species and forms" onChange={e => {
              setName(e.target.value);
              const p = findPokemon(e.target.value);
              if (p && !team.some(t => t.id === p.id)) compare();
            }} className="mt-1 block min-h-11 w-full border px-3 text-base font-normal" />
        </label>
        <datalist id="partner-options">{searchRoster(name).map(p => <option key={p.id} value={p.name} />)}</datalist>
        {name && <button type="button" className="min-h-11 px-2 text-sm font-semibold text-blue-700" onClick={() => setName('')}>Reset</button>}
      </div>
      {name && (!chosen || duplicate) && <p role="status" className="mb-2 text-sm text-gray-600">
        {duplicate ? 'Already on this team. Try another Pokémon.' : 'Select an exact name or form to compare.'}
      </p>}
      {results.length > 0 ? (
        <div className={results.length > 1 ? 'grid gap-3 lg:grid-cols-3' : ''}>
          {results.map(({member, covers, risks, guardedFourfold, remaining}) => (
            <article key={member.id} className="flex min-w-0 flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 text-sm">
              <div className="flex flex-wrap items-center gap-1">
                <strong className="mr-1 text-base">{member.name}</strong>
                {member.types.map(type => <TypeBadge key={type} typeId={type} size="sm" />)}
              </div>
              <p className="font-semibold">Uncovered weaknesses · {gaps.length} → {remaining}</p>
              {covers.length > 0 && <p><strong className="text-green-800">Covers </strong>
                {covers.map(r => displayType(r.attack) + ' ' + formatChartMultiplier(r.damage)).join(', ')}
              </p>}
              {risks.length > 0 ? <p className="mb-1"><strong className="text-red-800">Watch for </strong>
                {risks.map(r => displayType(r.attack) + ' ' + formatChartMultiplier(r.damage) + (r.exposed ? ' (shared)' : ' (new)')).join(', ')}
              </p> : <p className="mb-1 text-gray-700">Your team covers this pick’s weaknesses.</p>}
              {guardedFourfold.length > 0 && <p className="mb-1 text-gray-700">
                <strong>4× weakness </strong>{guardedFourfold.map(row => displayType(row.attack)).join(', ')} (covered by a teammate)
              </p>}
              <button type="button" onClick={() => add(member.id)}
                className="mt-auto min-h-11 w-full rounded-lg bg-blue-700 px-3 py-2 font-semibold text-white">
                Add {member.name} to slot {slot}
              </button>
            </article>
          ))}
        </div>
      ) : gaps.length > 0 && <p className="text-sm">No shortlisted typing covers a gap without increasing the total. Try a name above.</p>}
      <p className="mt-3 text-xs text-gray-600">Suggestions use a curated shortlist. Compare any listed form. Only defensive typing counts, before abilities, items or format rules.</p>
    </section>
  );
}
