'use client';

import { useToolUsage } from '@/lib/useToolUsage';

import Link from 'next/link';
import { useState } from 'react';
import { calculateMultiplier } from '@/lib/typeCalculations';
import { displayType, formatChartMultiplier, TYPE_ORDER } from '@/lib/typeLabels';
import type { TypeId } from '@/lib/types';

const roster = [
  { dex: 194, name: 'Wooper', fact: 'Original Wooper is Water/Ground. Paldean Wooper is Poison/Ground.', ability: 'Water Absorb' },
  { dex: 195, name: 'Quagsire', fact: 'Unaware ignores certain stat changes. It does not reduce the Grass weakness.', ability: 'Water Absorb' },
  { dex: 259, name: 'Marshtomp', fact: 'Mudkip gains Ground when it evolves into Marshtomp. Electric goes from 2× to 0×.' },
  { dex: 260, name: 'Swampert', fact: 'Both Swampert and Mega Swampert take 4× damage from Grass. Electric moves fail against both.' },
  { dex: 339, name: 'Barboach', fact: 'Barboach keeps its Electric immunity and its 4× Grass weakness when it evolves into Whiscash.' },
  { dex: 340, name: 'Whiscash', fact: 'Ice normally hits Whiscash for 1×. Freeze-Dry hits it for 4×.' },
  { dex: 423, name: 'Gastrodon', fact: 'Both sea forms share this typing. Storm Drain redirects single-target Water moves. Surf can still hit other targets.', ability: 'Storm Drain' },
  { dex: 536, name: 'Palpitoad', fact: 'Tympole gains Ground when it evolves into Palpitoad. Grass goes from 2× to 4×.', ability: 'Water Absorb' },
  { dex: 537, name: 'Seismitoad', fact: 'Seismitoad can switch into Electric attacks regardless of its ability.', ability: 'Water Absorb' },
  { dex: 260, name: 'Mega Swampert', fact: 'Swift Swim boosts Speed in rain. The Grass weakness stays at 4×.' },
];

export default function WaterGroundGuide() {
  const usage = useToolUsage('water_ground');
  const [member, setMember] = useState(roster[3]);
  const [move, setMove] = useState<TypeId | 'freeze-dry'>('grass');
  const freeze = move === 'freeze-dry';
  const water = freeze ? 2 : calculateMultiplier(move, ['water']);
  const ground = calculateMultiplier(freeze ? 'ice' : move, ['ground']);

  return (
    <div className="grid gap-4 mb-6 md:grid-cols-2">
      <section className="rounded-lg bg-white p-4 sm:p-6">
        <h2 className="text-xl font-bold">Which Pokémon are Water/Ground?</h2>
        <p className="mt-1 text-sm text-gray-600">9 species and one Mega form. Choose a Pokémon to check its matchups.</p>
        <div className="my-4 grid grid-cols-2 gap-2">
          {roster.map(entry => (
            <button key={entry.name} type="button" aria-pressed={entry === member}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-gray-200 px-2 text-left text-sm font-semibold hover:bg-gray-50 aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--soft)] aria-pressed:text-[var(--accent)]"
              onClick={() => { if (member !== entry) usage.edited(); setMember(entry); }}>
              <span aria-hidden="true" className="hidden text-xs text-gray-500 sm:inline">{entry.dex}</span>
              {entry.name}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-sm text-gray-700"><strong>{member.name}. </strong>{member.fact}</p>
        <p className="mt-3 text-sm text-gray-600">Only original Wooper qualifies. Both Gastrodon sea forms count as one species.</p>
        <Link className="mt-3 inline-block text-sm font-semibold text-blue-700 underline" href="/pokemon/swampert">Swampert weakness guide →</Link>
      </section>
      <div className="space-y-4">
        <section className="rounded-lg bg-white p-4 sm:p-6">
          <h2 className="text-xl font-bold">Will this move work?</h2>
          <label htmlFor="water-ground-attack" className="block mt-3 text-sm">Attack against {member.name}</label>
          <select id="water-ground-attack" className="mt-2 w-full min-h-11 border px-3"
            value={move} onChange={e => { usage.edited(); setMove(e.target.value as typeof move); }}>
            {TYPE_ORDER.map(id => <option key={id} value={id}>{displayType(id)}</option>)}
            <option value="freeze-dry">Freeze-Dry (Ice move)</option>
          </select>
          <div ref={usage.target} className="mt-3" role="status">
            <strong className="text-lg">Base matchup · {formatChartMultiplier(water * ground)}</strong>
            <p className="text-sm text-gray-700">{formatChartMultiplier(water)} against Water × {formatChartMultiplier(ground)} against Ground.
              {freeze && ' Freeze-Dry treats Water as weak to Ice.'}</p>
            {move === 'water' && member.ability && <p className="mt-2 text-sm font-semibold text-blue-700">With {member.ability}, {member.name} takes 0× from Water instead.</p>}
          </div>
          <p className="my-3 text-xs text-gray-600">Main series Gen VI–IX. Base typing before abilities, items or Tera.</p>
          <Link className="font-semibold text-blue-700 underline" href="/calculator?type1=water&type2=ground">Compare all 18 attacking types →</Link>
        </section>
        <section className="rounded-lg bg-white p-4 sm:p-6">
          <h2 className="text-xl font-bold">Who covers the Grass weakness?</h2>
          <p className="my-3 text-sm text-gray-700">Flying/Steel takes ¼× from Grass. Water/Ground covers both of its weaknesses by resisting Fire and blocking Electric.</p>
          <a onClick={() => usage.action('open_team')} className="block text-center rounded-lg bg-blue-700 hover:bg-blue-800 px-3 py-3 text-white font-semibold" href="/pokemon/team-calculator#team=water.ground.,flying.steel.,,,,">Try this pair in the team calculator →</a>
        </section>
      </div>
    </div>
  );
}
