'use client';

import { findPokemon, parseShowdown, searchRoster } from '@/lib/teamRoster';
import { useToolUsage } from '@/lib/useToolUsage';

import { useMemo, useState, type DragEvent } from 'react';
import Link from 'next/link';
import { blankMoves, attackType } from '@/lib/teamOffense';
import TeamOffense from './TeamOffense';
import NextTeammate from './NextTeammate';
import { Upload, X, Search, Sparkles } from 'lucide-react';
import { TypeSymbol } from './TypeSymbol';
import TypeBadge from '@/components/TypeBadge';
import { calculateMultiplier } from '@/lib/typeCalculations';
import type { TypeId } from '@/lib/types';

export type TeamBuilderPokemon = { id: string; name: string; types: TypeId[] };

const TYPES: TypeId[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison',
  'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];
const EXAMPLE = 'Pikachu @ Light Ball\n- Thunderbolt\n- Volt Switch\n- Quick Attack\n- Protect\n\nGengar\n- Shadow Ball\n- Sludge Bomb\n- Will-O-Wisp\n- Protect';
const EMPTY_TEAM: (string | null)[] = [null, null, null, null, null, null];

type WeaknessTotals = { weak2: number; weak4: number };
type AttackExposure = { attack: TypeId; weak2: number; weak4: number };
type SwapSuggestion = {
  attack: TypeId;
  attackBefore2: number;
  attackAfter2: number;
  attackBefore4: number;
  attackAfter4: number;
  pokemon: TeamBuilderPokemon | null;
  replaceIndex: number | null;
  replacedName: string | null;
  before: WeaknessTotals;
  after: WeaknessTotals | null;
  gain: number;
};

function weaknessTotals(team: TeamBuilderPokemon[]): WeaknessTotals {
  let weak2 = 0;
  let weak4 = 0;
  for (const member of team) {
    for (const attack of TYPES) {
      const damage = calculateMultiplier(attack, member.types);
      if (damage === 2) weak2 += 1;
      if (damage === 4) weak4 += 1;
    }
  }
  return { weak2, weak4 };
}

// Prioritize severity for each attacking type, never global Pokemon bulk.
function attackExposures(team: TeamBuilderPokemon[]): AttackExposure[] {
  return TYPES.map(attack => ({
    attack,
    weak2: team.filter(member => calculateMultiplier(attack, member.types) === 2).length,
    weak4: team.filter(member => calculateMultiplier(attack, member.types) === 4).length,
  })).filter(row => row.weak2 + row.weak4 > 0)
    .sort((a, b) => b.weak4 - a.weak4 || b.weak2 - a.weak2 || TYPES.indexOf(a.attack) - TYPES.indexOf(b.attack));
}

/**
 * For each of the three biggest distinct type threats, choose a real
 * off-team Pokemon that resists or is immune (exact 0.5x or 0x).
 * The outgoing slot must reduce that threat's exposed members, reduce
 * the overall 2x+4x count, and never increase overall 4x hits.
 * Never repeat a candidate in the same three suggestions.
 */
function suggestReplacements(team: TeamBuilderPokemon[], roster: TeamBuilderPokemon[]): SwapSuggestion[] {
  if (team.length !== 6) return [];
  const before = weaknessTotals(team);
  const selected = new Set(team.map(member => member.id));
  const alreadySuggested = new Set<string>();
  return attackExposures(team).slice(0, 3).map(exposure => {
    const options: (SwapSuggestion & { targetedReduction: number; immunity: number })[] = [];
    for (const candidate of roster) {
      if (selected.has(candidate.id) || alreadySuggested.has(candidate.id)) continue;
      const resistance = calculateMultiplier(exposure.attack, candidate.types);
      if (resistance !== 0.5 && resistance !== 0) continue;
      for (let index = 0; index < 6; index += 1) {
        const replaced = team[index];
        const previousDamage = calculateMultiplier(exposure.attack, replaced.types);
        if (previousDamage !== 2 && previousDamage !== 4) continue;
        const nextTeam = team.map((member, slot) => slot === index ? candidate : member);
        const after = weaknessTotals(nextTeam);
        if (after.weak4 > before.weak4) continue;
        const gain = before.weak2 + before.weak4 - after.weak2 - after.weak4;
        if (gain <= 0) continue;
        const attackAfter2 = exposure.weak2 - Number(previousDamage === 2);
        const attackAfter4 = exposure.weak4 - Number(previousDamage === 4);
        const targetedReduction =
          (exposure.weak4 * 2 + exposure.weak2) - (attackAfter4 * 2 + attackAfter2);
        if (targetedReduction <= 0) continue;
        options.push({
          pokemon: candidate,
          attack: exposure.attack,
          replaceIndex: index,
          replacedName: replaced.name,
          before, after, gain,
          attackBefore2: exposure.weak2, attackAfter2,
          attackBefore4: exposure.weak4, attackAfter4,
          targetedReduction,
          immunity: Number(resistance === 0),
        });
      }
    }
    options.sort((a, b) =>
      b.targetedReduction - a.targetedReduction ||
      b.gain - a.gain ||
      b.immunity - a.immunity ||
      (a.after!.weak4 - b.after!.weak4) ||
      a.pokemon!.name.localeCompare(b.pokemon!.name) ||
      a.replaceIndex! - b.replaceIndex!
    );
    const best = options[0];
    if (best) {
      alreadySuggested.add(best.pokemon!.id);
      return best;
    }
    return {
      pokemon: null, attack: exposure.attack, replaceIndex: null, replacedName: null,
      before, after: null, gain: 0,
      attackBefore2: exposure.weak2, attackAfter2: exposure.weak2,
      attackBefore4: exposure.weak4, attackAfter4: exposure.weak4,
    };
  });
}

function titleCase(type: TypeId) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export default function PokemonTeamBuilder({ pokemon }: { pokemon: TeamBuilderPokemon[] }) {
  const usage = useToolUsage('builder');
  const [team, setTeam] = useState<(string | null)[]>(EMPTY_TEAM);
  const [search, setSearch] = useState<string[]>(['', '', '', '', '', '']);
  const [focusedSlot, setFocusedSlot] = useState<number | null>(null);
  const [dropSlot, setDropSlot] = useState<number | null>(null);
  const [sets, setSets] = useState(blankMoves);
  const [importNumber, setImportNumber] = useState(0);
  const [paste, setPaste] = useState('');
  const parsed = useMemo(() => parseShowdown(paste), [paste]);
  const [importOpen, setImportOpen] = useState(false);
  // Keep the original curated replacement pool. Search and imports use the wider roster.
  const candidates = useMemo(() => pokemon.map(p => findPokemon(p.id === 'zacian' ? 'zacian-crowned' : p.id)!).filter(Boolean), [pokemon]);
  const members = useMemo(() => team.map(id => id ? findPokemon(id) ?? null : null), [team]);
  const filled = useMemo(() => members.filter((member): member is TeamBuilderPokemon => Boolean(member)), [members]);
  const replacementSuggestions = useMemo(
    () => filled.length === 6 ? suggestReplacements(filled, candidates) : [],
    [filled, candidates],
  );


  function resetMoves(index: number) {
    setSets(current => current.map((set, i) => i === index ? [null, null, null, null] : set));
  }

  function assign(index: number, id: string) {
    const selected = findPokemon(id);
    if (!selected) return;
    if (team[index] !== selected.id) {
      usage.edited();
      resetMoves(index);
    }
    setTeam(current => current.map((oldId, i) => i === index ? selected.id : oldId));
    setSearch(current => current.map((value, i) => i === index ? '' : value));
    setFocusedSlot(null);
  }

  function clear(index: number) {
    usage.edited(filled.length > 1);
    resetMoves(index);
    setTeam(current => current.map((id, i) => i === index ? null : id));
    setSearch(current => current.map((value, i) => i === index ? '' : value));
  }

  function showReport() {
    requestAnimationFrame(() => {
      const heading = document.getElementById('coverage-heading');
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start' });
    });
  }

  function importTeam() {
    if (!parsed.team.length) return;
    setSets(parsed.sets);
    setImportNumber(n => n + 1);
    if (paste !== EXAMPLE && parsed.sets.some(set => set.some(m => m && attackType(m)))) usage.action('attack_import');
    setTeam(EMPTY_TEAM.map((_, i) => parsed.team[i]?.id ?? null));
    setSearch(EMPTY_TEAM.map(() => ''));
    setFocusedSlot(null);
    setPaste('');
    setImportOpen(false);
    showReport();
    if (paste !== EXAMPLE) {
      usage.action('import');
      usage.edited();
    } else {
      usage.edited(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>, index: number) {
    event.preventDefault();
    setDropSlot(null);
    const id = event.dataTransfer.getData('text/plain');
    if (findPokemon(id)) assign(index, id);
  }

  const suggestions = focusedSlot === null ? [] : searchRoster(search[focusedSlot]);
  const matrix = TYPES.map(attack => {
    const multipliers = members.map(member => member ? calculateMultiplier(attack, member.types) : null);
    const weak2 = multipliers.filter(x => x === 2).length;
    const weak4 = multipliers.filter(x => x === 4).length;
    const resist = multipliers.filter(x => x !== null && x > 0 && x < 1).length;
    const immune = multipliers.filter(x => x === 0).length;
    return { attack, multipliers, weak2, weak4, resist, immune, weak: weak2 + weak4, answers: resist + immune };
  });
  const threats = matrix.filter(row => row.weak > 0)
    .sort((a, b) => (b.weak - a.weak) || (b.weak4 - a.weak4) || (a.answers - b.answers));
  const topThree = threats.slice(0, 3);
  const gaps = matrix.filter(row => row.answers === 0);
  const exposed = gaps.filter(row => row.weak > 0);
  const formatMultiplier = (value: number | null) => {
    if (value === null) return '—';
    if (value === 0) return '0×';
    if (value === 0.25) return '¼×';
    if (value === 0.5) return '½×';
    return String(value) + '×';
  };

  return (
    <div className="space-y-5">
      <section aria-labelledby="roster-heading" className="tm-roster rounded-xl border border-blue-200 bg-white p-3 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="tm-roster-title">
            <h2 id="roster-heading" className="scroll-mt-24 text-xl font-bold text-gray-900">Your team · {filled.length}/6</h2>
            <div className="tm-party" aria-hidden="true">{members.map((p,i) => <span key={i}>{p && <TypeSymbol id={p.types[0]}/>}</span>)}</div>
            <p className="text-sm text-gray-600">Search a slot or import your team to see matchups.</p>
          </div>
          {filled.length > 0 && <button type="button" onClick={showReport} className="min-h-11 rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white">
            {filled.length < 6 ? 'Find my next teammate ↓' : 'Check my team ↓'}
          </button>}
          {!filled.length && !importOpen && !paste && <button type="button" className="tm-sample" onClick={() => {
            setPaste(EXAMPLE); setImportOpen(true);
          }}><Sparkles size={16} aria-hidden="true" />Try example</button>}
          {filled.length > 0 && <button type="button" onClick={() => { usage.edited(false); setSets(blankMoves()); setTeam([...EMPTY_TEAM]); setSearch(['', '', '', '', '', '']); setFocusedSlot(null); }}
            className="min-h-11 rounded-lg border border-gray-300 px-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">Clear team</button>}
        </div>
        <details className="tm-import mb-4 rounded-lg border border-gray-200 bg-gray-50 px-3" open={importOpen}
          onToggle={event => setImportOpen(event.currentTarget.open)}>
          <summary className="cursor-pointer py-3 font-semibold text-blue-700"><Upload aria-hidden="true" size={16}/>Import a Pokémon Showdown team</summary>
          <p id="paste-help" className="mb-2 text-sm text-gray-600">Paste one team export with a blank line between sets. Include up to four moves per member. Attacks determine offensive coverage. Species and form determine defense.</p>
          <textarea aria-label="Showdown team export" aria-describedby="paste-help" autoComplete="off" spellCheck={false}
            rows={5} className="w-full border px-3 py-2 font-mono text-sm" placeholder={'Pikachu @ Light Ball\nAbility: Static\n- Thunderbolt\n\nRotom-Wash'}
            value={paste} onChange={e => setPaste(e.target.value)} />
          <div role="status" className="my-2 text-sm font-semibold">
            {parsed.error || parsed.team.map(p => p.name).join(' · ')}
          </div>
          {parsed.team.length > 0 && <p className="mb-3 text-sm text-gray-600">
            {parsed.sets.flat().filter(m => m && attackType(m)).length} damaging moves recognized. Review excluded moves in the report.
          </p>}
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <button type="button" disabled={!parsed.team.length} onClick={importTeam}
              className="min-h-11 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
              {filled.length ? 'Replace team' : 'Load team'}{parsed.team.length ? ' (' + parsed.team.length + ')' : ''}
            </button>
            <button type="button" className="min-h-11 underline" onClick={() => setPaste('')}>Clear text</button>
            {importOpen && !paste && <button type="button" className="min-h-11 font-semibold text-blue-700 underline"
              onClick={() => setPaste(EXAMPLE)}>Try example</button>}
            <span className="text-xs text-gray-600">Parsed in your browser. No upload needed.</span>
          </div>
        </details>
        <div className="tm-slot-grid">
          {members.map((member, index) => (
            <div key={index} onDragOver={event => { event.preventDefault(); setDropSlot(index); }}
              onDragLeave={() => setDropSlot(null)} onDrop={event => handleDrop(event, index)}
              data-filled={Boolean(member)} data-drag={dropSlot === index}
              onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusedSlot(null); }}
              className={'tm-slot relative min-w-0 rounded-lg border p-3 ' +
                (dropSlot === index ? 'border-blue-600 bg-blue-50 ' : 'border-gray-200 bg-gray-50 ')}>
              <label aria-hidden="true" className="tm-slot-scene" htmlFor={`team-builder-search-${index}`}>
                <span>Slot {index + 1}</span>
                {member && <span className="tm-slot-name">{member.name}</span>}
              </label>
              {member && <>
                <button type="button" aria-label={'Remove ' + member.name + ' from slot ' + (index + 1)}
                  onClick={() => clear(index)} className="tm-slot-remove"><X size={16}/></button>
                <div className="tm-slot-types">
                  {member.types.map(type => <TypeBadge key={type} typeId={type} size="sm" />)}
                </div>
              </>}
              <Search className="tm-slot-search" aria-hidden="true" size={16} />
              <label htmlFor={'team-builder-search-' + index} className="sr-only">Search Pokémon for slot {index + 1}</label>
              <input id={'team-builder-search-' + index} type="search" autoComplete="off"
                placeholder={member ? 'Replace Pokémon…' : 'Search Pokémon…'}
                value={search[index]}
                onFocus={() => setFocusedSlot(index)}
                onKeyDown={event => {
                  if (event.key === 'Escape') setFocusedSlot(null);
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing && focusedSlot === index && suggestions[0]) {
                    event.preventDefault();
                    assign(index, suggestions[0].id);
                  }
                }}
                onChange={event => {
                  const value = event.target.value;
                  setSearch(current => current.map((old, i) => i === index ? value : old));
                  setFocusedSlot(index);
                }}
                className="min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-base text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200" />
              {focusedSlot === index && search[index].trim() !== '' && (
                <div className="tm-options absolute left-3 right-3 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-lg border border-gray-300 bg-white shadow-lg"
                  role="listbox" aria-label={'Pokémon choices for slot ' + (index + 1)}>
                  {suggestions.length ? suggestions.map(choice => (
                    <button key={choice.id} type="button" role="option" aria-selected="false" draggable
                      onMouseDown={event => event.currentTarget.focus({preventScroll:true})}
                      onDragStart={event => event.dataTransfer.setData('text/plain', choice.id)}
                      onClick={() => assign(index, choice.id)}
                      className="flex min-h-11 w-full items-center justify-between gap-2 border-b border-gray-100 px-3 py-2 text-left text-sm text-gray-900 hover:bg-blue-50 focus:bg-blue-50">
                      <span>{choice.name}</span><span className="text-xs text-gray-500">{choice.types.map(titleCase).join(' / ')}</span>
                    </button>
                  )) : <p className="p-3 text-sm text-gray-600">No match in this site's Pokémon data.</p>}
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-gray-600">Search 1,025 species plus alternate forms. Choose the exact form for its typing. Duplicate selections are allowed.</p>
      </section>

      <section aria-live="polite" aria-labelledby="coverage-heading" className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="coverage-heading" tabIndex={-1} className="scroll-mt-24 text-xl font-bold text-gray-900">Team weakness and resistance coverage</h2>
          {filled.length > 0 && <a className="text-sm font-semibold text-blue-700 underline" href="#roster-heading">Edit team ↑</a>}
        </div>
        {filled.length === 0 ? (
          <p className="mt-3 rounded-lg bg-blue-50 p-4 text-sm text-gray-800">Choose your first Pokémon above to see the 18-type matrix and coverage gaps.</p>
        ) : (
          <>
            <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-gray-900">
              <p ref={usage.target} className="font-semibold">Team snapshot ({filled.length}/6)</p>
              <p className="mt-1">
                {topThree.length ? 'Most threatening attack types: ' + topThree.map(row => titleCase(row.attack)).join(', ') + '.' : 'No super-effective attack types in the current team.'}
                {' '}{exposed.length ? 'No resistant or immune switch for: ' + exposed.map(row => titleCase(row.attack)).join(', ') + '.' : 'Each current weakness has at least one resistant or immune teammate.'}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-blue-700">
              {filled.length < 6 && <a href="#partner-heading">Next teammate ↓</a>}
              <a href="#defense-grid">Defense matrix ↓</a>
            </div>
            <TeamOffense key={importNumber + ':' + team.join(',')} members={members} sets={sets}
              change={(next, action) => { setSets(next); usage.action(action); }} />
            {filled.length < 6 && <NextTeammate key={team.join(',')} team={filled} pool={candidates} slot={team.indexOf(null) + 1}
              compare={() => usage.action('compare')} add={id => {
                const index = team.indexOf(null);
                if (index === -1) return;
                assign(index, id);
                usage.action('add_partner');
                showReport();
              }} />}
            <div id="defense-grid" className="mt-4 scroll-mt-4 overflow-x-auto rounded-lg border border-gray-200" tabIndex={0} aria-label="Scroll the team coverage matrix horizontally">
              <table className="w-full min-w-[650px] border-collapse text-center text-xs sm:text-sm">
                <thead className="bg-gray-100 text-gray-800">
                  <tr>
                    <th scope="col" className="sticky left-0 z-10 min-w-28 border-b border-r bg-gray-100 px-2 py-3 text-left">Attack</th>
                    {members.map((member, i) => <th key={i} scope="col" className="min-w-14 whitespace-nowrap border-b px-2 py-3" title={member?.name ?? 'Empty slot'}>{member ? member.name : '—'}</th>)}
                    <th scope="col" className="border-b px-2">2×</th>
                    <th scope="col" className="border-b px-2">4×</th>
                    <th scope="col" className="border-b px-2">Resist</th>
                    <th scope="col" className="border-b px-2">Immune</th>
                  </tr>
                </thead>
                <tbody>
                  {matrix.map(row => (
                    <tr key={row.attack} className="border-b border-gray-100">
                      <th scope="row" className="sticky left-0 z-10 border-r bg-white px-2 py-2 text-left">
                        <TypeBadge typeId={row.attack} size="sm" />
                      </th>
                      {row.multipliers.map((value, i) => (
                        <td key={i} className={'px-1 py-2 font-semibold ' +
                          (value !== null && value > 1 ? 'bg-red-50 text-red-800' :
                            value !== null && value < 1 ? 'bg-green-50 text-green-800' : 'text-gray-600')}>
                          {formatMultiplier(value)}
                        </td>
                      ))}
                      <td className="px-2 py-2 font-bold text-red-800">{row.weak2}</td>
                      <td className="px-2 py-2 font-bold text-red-800">{row.weak4}</td>
                      <td className="px-2 py-2 font-bold text-green-800">{row.resist}</td>
                      <td className="px-2 py-2 font-bold text-blue-800">{row.immune}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-gray-600">Swipe sideways on mobile to see all six slots. 2× and 4× count affected members; Resist includes ½× and ¼×; Immune counts 0×.</p>
            <div className="mt-4 rounded-lg border border-gray-200 p-3">
              <h3 className="font-bold text-gray-900">Coverage gaps</h3>
              <p className="mt-1 text-sm text-gray-700">
                {exposed.length ? 'Attack types with a team weakness and no resisting or immune Pokémon: ' + exposed.map(row => titleCase(row.attack)).join(', ') + '.' :
                  'No unguarded weaknesses in the currently selected team.'}
              </p>
              <p className="mt-2 text-xs text-gray-600">No resistance or immunity from any selected Pokémon: {gaps.length ? gaps.map(row => titleCase(row.attack)).join(', ') : 'none'}.</p>
            </div>
          </>
        )}
      </section>
      <section aria-labelledby="suggestions-heading" aria-live="polite" className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-5">
        <h2 id="suggestions-heading" className="text-xl font-bold text-gray-900">Suggested team replacements</h2>
        {filled.length < 6 ? (
          <p className="mt-2 text-sm text-gray-700">Choose {6 - filled.length} more Pokémon to see three data-based replacement suggestions.</p>
        ) : replacementSuggestions.length === 0 ? (
          <p className="mt-2 text-sm text-gray-700">There are no exposed attacking types to prioritize in this team's type matrix.</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-gray-600">Replacement candidates come from a curated shortlist. Threats are ranked by the team's 4× hits first and 2× hits second. Every proposed Pokémon resists or is immune to its listed attack type and improves the full team's defensive weakness total without adding 4× hits.</p>
            <ol className="mt-3 space-y-3">
              {replacementSuggestions.map((suggestion, index) => (
                <li key={suggestion.attack} className="flex min-w-0 flex-col gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900">{index + 1}. Cover {titleCase(suggestion.attack)}</p>
                    <p className="mt-1 text-sm text-gray-800">
                      {titleCase(suggestion.attack)} exposure: 2× hits {suggestion.attackBefore2} → {suggestion.attackAfter2}; 4× hits {suggestion.attackBefore4} → {suggestion.attackAfter4}.
                    </p>
                    {suggestion.pokemon && suggestion.after && suggestion.replacedName ? (
                      <>
                        <p className="mt-1 text-sm text-gray-800">
                          Replace {suggestion.replacedName} (slot {suggestion.replaceIndex! + 1}) with <strong>{suggestion.pokemon.name}</strong>. It resists or is immune to {titleCase(suggestion.attack)} attacks, removing a vulnerable teammate from that matchup.
                        </p>
                        <p className="mt-1 text-sm text-gray-700">
                          Whole team: 2× hits {suggestion.before.weak2} → {suggestion.after.weak2}; 4× hits {suggestion.before.weak4} → {suggestion.after.weak4}; {suggestion.gain} fewer total weaknesses.
                        </p>
                      </>
                    ) : (
                      <p className="mt-1 text-sm text-gray-700">No suitable Pokémon in the curated replacement list can improve this threat while keeping overall 4× weaknesses from rising and reducing total weaknesses.</p>
                    )}
                  </div>
                  {suggestion.pokemon && suggestion.replaceIndex !== null && suggestion.replacedName && (
                    <button type="button"
                      onClick={() => assign(suggestion.replaceIndex!, suggestion.pokemon!.id)}
                      aria-label={'Replace ' + suggestion.replacedName + ' with ' + suggestion.pokemon.name}
                      className="w-full shrink-0 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 sm:w-auto">
                      Make this swap
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
      <p className="text-xs leading-relaxed text-gray-600">Defensive results use species typing. Offensive results use the selected attacks. Abilities, items, Terastallization, stats and format rules are not applied. Use the <Link href="/pokemon/team-calculator" className="text-blue-700 underline">type-based team calculator</Link> for manual combinations.</p>
    </div>
  );
}
