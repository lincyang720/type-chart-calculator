'use client';

import { useMemo, useState } from 'react';
import { analyzeAttacks, attackType, type MovePick, type Moves } from '@/lib/teamOffense';
import type { TeamPokemon } from '@/lib/teamRoster';
import { displayType, formatChartMultiplier, TYPE_ORDER } from '@/lib/typeLabels';
import type { TypeId } from '@/lib/types';

type Props = {
  members: (TeamPokemon | null)[];
  sets: Moves;
  change: (next: Moves, action: 'edit_move' | 'try_move' | 'undo_move') => void;
};
const reason = (move: MovePick) => {
  if (move.kind === 'status') return 'Status';
  if (move.kind === 'unknown') return 'Unknown';
  if (move.kind === 'variable') return 'Choose type';
  if (move.kind === 'special') return 'Special damage';
  return displayType(move.kind);
};

export default function TeamOffense({ members, sets, change }: Props) {
  const [previous, setPrevious] = useState<Moves | null>(null);
  const [pair, setPair] = useState(false);
  const [filter, setFilter] = useState('all');
  const { attacks, ignored, suggestions, repeated, rows } = useMemo(() => analyzeAttacks(members, sets), [members, sets]);
  const singles = rows.slice(0,18);
  const duals = rows.slice(18);
  const targets = pair ? duals : singles;
  const blocked = targets.filter(r => r.best < 1);
  const group = filter === 'blocked' ? blocked : filter === 'neutral' ? targets.filter(r => r.best === 1)
    : filter === 'strong' ? targets.filter(r => r.best > 1) : targets;
  const ordered = [...group].sort((a,b) => a.best - b.best);
  const overlap = repeated.map(group => group.map(a => a.owner.name + ' · ' + a.move.name).join(' and '));
  const unresolved = ignored.filter(m => m.kind !== 'status' && m.override !== 'skip');
  function update(slot: number, pos: number, move: MovePick | null, trial = false) {
    setPrevious(sets);
    if (trial) requestAnimationFrame(() => {
      const title = document.getElementById('offense-heading');
      title?.focus({preventScroll: true});
      title?.scrollIntoView({block:'start'});
    });
    change(sets.map((set, i) => i !== slot ? set : set.map((old,j) => j === pos ? move : old)), trial ? 'try_move' : 'edit_move');
  }
  function select(slot: number, pos: number, value: string) {
    const move = sets[slot][pos];
    if (!move || move.name === 'Manual attack') {
      update(slot, pos, value ? {name: 'Manual attack', kind: value as TypeId} : null);
    } else {
      update(slot, pos, { ...move, override: value ? value as MovePick['override'] : undefined });
    }
  }

  return (
    <section aria-labelledby="offense-heading" className="mt-4 space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="offense-heading" tabIndex={-1} className="scroll-mt-16 text-lg font-bold">Offensive move coverage</h3>
        {previous && <button type="button" className="min-h-11 text-sm font-semibold text-blue-700 underline" onClick={() => {
          change(previous, 'undo_move'); setPrevious(null);
        }}>Undo move change</button>}
      </div>
      {attacks.length > 0 ? <>
        <div className="grid grid-cols-2 gap-2">
          {[singles, duals].map((list,i) => (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-3">
              <div className="text-xs font-semibold text-gray-600">{i ? 'Dual types' : 'Single types'}</div>
              <p className="my-1 text-xl font-bold text-green-800">{list.filter(row => row.best > 1).length} / {list.length}</p>
              <p className="text-xs text-gray-600">Super effective</p>
            </div>
          ))}
        </div>
        <p className="text-gray-700">{attacks.length} damaging {attacks.length === 1 ? 'move' : 'moves'} counted · {ignored.length} excluded. Dual types include unused combinations.</p>
      </> : <p className="text-gray-700">No damaging moves counted yet. Import a Showdown set or enter attack types below.</p>}
      {unresolved.length > 0 && <p className="rounded-lg bg-red-50 p-2 text-red-800">Check before relying on this result. {unresolved.map(m => m.name).join(', ')} excluded. Set a known type manually or leave it out.</p>}
      <details className="rounded-lg border border-gray-200 bg-white px-3">
        <summary className="cursor-pointer py-3 font-semibold text-blue-700">Review moves &amp; edit types</summary>
        <p className="mb-2 text-xs text-gray-600">Manual types use the ordinary type chart. Status moves never count. No move or team text is uploaded by the calculator.</p>
        <div className="grid gap-3 pb-3 lg:grid-cols-2">
          {members.map((p,i) => p && <fieldset key={i} className="min-w-0 space-y-1">
            <legend className="font-semibold">{i+1}. {p.name}</legend>
            {sets[i].map((move,j) => {
              const manual = !move || move.name === 'Manual attack';
              return <label key={j} className="grid grid-cols-2 items-center gap-2 text-sm">
                <span>{move?.name ?? 'Empty ' + (j+1)}</span>
                <select className="min-h-11 w-full min-w-0 border px-1 text-sm"
                  aria-label={p.name + ' slot ' + (i+1) + ' move ' + (j+1)} disabled={move?.kind === 'status'}
                  value={manual ? move?.kind ?? '' : move.override ?? ''} onChange={e => select(i,j,e.target.value)}>
                  <option value="">{manual ? 'Empty' : reason(move)}</option>
                  {move?.kind !== 'status' && <>
                    {!manual && <option value="skip">Exclude</option>}
                    {TYPE_ORDER.map(t => <option key={t} value={t}>{displayType(t)}{!manual && t === move.kind ? ' (plain)' : ''}</option>)}
                  </>}
                </select>
              </label>;
            })}
          </fieldset>)}
        </div>
      </details>
      {attacks.length > 0 && <>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Defending types">
          {['Single types','Dual types'].map((label,i) => <button key={label} type="button" aria-pressed={pair === Boolean(i)}
            onClick={() => {setPair(Boolean(i)); setFilter('all');}}
            className="min-h-11 rounded-lg border border-gray-200 bg-white px-3 font-semibold aria-pressed:border-[var(--accent)] aria-pressed:text-[var(--accent)]">{label}</button>)}
        </div>
        {blocked.length > 0 ? <p className="text-gray-700"><strong className="text-red-800">Resist or block every attack ({blocked.length})</strong>{' '}
          {blocked.slice(0,6).map(row => row.name + ' ' + formatChartMultiplier(row.best)).join(', ') || 'None'}
          {blocked.length > 6 && ' and ' + (blocked.length-6) + ' more'}
        </p> : <p className="font-semibold text-green-800">At least neutral against all {targets.length} typings.</p>}
        <details className="rounded-lg border border-gray-200 bg-white px-3">
          <summary className="cursor-pointer py-3 font-semibold text-blue-700">See best moves against {targets.length} typings</summary>
          <select aria-label="Filter attack results" className="mb-2 min-h-11 w-full border px-2" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All · weakest hits first</option><option value="blocked">Resisted or immune</option>
            <option value="neutral">Neutral</option><option value="strong">Super effective</option>
          </select>
          <div className="mb-2 max-h-72 overflow-y-auto" tabIndex={0} role="region" aria-label="Best attacks">
            {ordered.map(row => <div key={row.name} className="border-t border-gray-200 py-2">
              <div className="flex justify-between gap-2 font-semibold"><span>{row.name}</span><span>{formatChartMultiplier(row.best)}</span></div>
              <p className="text-xs text-gray-600">{row.best === 0 ? 'Immune to all counted moves' :
                row.leaders.map(a => a.owner.name + ' · ' + a.move.name + (a.move.override || a.move.name === 'Manual attack' ? ' (' + displayType(attackType(a.move)!) + ')' : '')).join(', ')}</p>
            </div>)}
            {!ordered.length && <p>No matchups in this group.</p>}
          </div>
        </details>
        {overlap.length > 0 && <div>
          <h4 className="font-bold">Overlapping attacks</h4>
          {overlap.map((text,i) => <p key={i}>{text}</p>)}
          <p className="text-xs text-gray-600">Same type matchups, possibly different power or effects. Keep utility moves you need.</p>
        </div>}
        <h4 className="font-bold">What move could help?</h4>
        {suggestions.length ? <div className="grid gap-2 lg:grid-cols-3">
          {suggestions.map(s => <article key={s.slot+'-'+s.pos+'-'+s.move.name} className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3">
            <strong>Slot {s.slot+1} · {s.owner.name}</strong>
            <p>{s.replace ? 'Replace ' + s.replace.name + ' with ' : 'Add '}<strong>{s.move.name}</strong> ({displayType(s.move.kind)})</p>
            <p className="text-green-800">New super-effective hits · +{s.singles.length} single, +{s.duals.length} dual</p>
            <details>
              <summary className="cursor-pointer py-1 font-semibold text-blue-700">Check gains &amp; trade-offs</summary>
              <p>New strong hits · {[...s.singles, ...s.duals].join(', ') || 'None'}</p>
              <p>Now at least neutral · {s.unblocked.join(', ') || 'No new targets'}</p>
              <p>Lower multiplier · {s.weaker.join(', ') || 'None'}</p>
            </details>
            <button type="button" className="mt-auto min-h-11 rounded-lg bg-blue-700 px-3 font-semibold text-white"
              onClick={() => update(s.slot, s.pos, s.move, true)}>Try {s.move.name} on {s.owner.name}</button>
          </article>)}
        </div> : <p>No qualifying move found in the shortlist. Try editing the types above.</p>}
        <p className="text-xs text-gray-600">Suggestions use direct Gen 9 learnset entries for this form. They preserve super-effective targets and avoid new resistances or immunities. Check game availability and format rules before using a set.</p>
      </>}
    </section>
  );
}
