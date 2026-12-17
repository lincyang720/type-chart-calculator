'use client';

import { findPokemon, parseShowdown, randomDraft, drawPool } from '@/lib/teamRoster';
import { useToolUsage } from '@/lib/useToolUsage';

import { useEffect, useMemo, useState, type DragEvent } from 'react';
import Link from 'next/link';
import { blankMoves, attackType } from '@/lib/teamOffense';
import { draftTeam } from '@/lib/nextTeammate';
import TeamSwap from './TeamSwap';
import { readDraft, uniqueTeam, type DraftEntry } from '@/lib/typeDraft';
import OneRoll from './OneRoll';
import TeamLibrary from './TeamLibrary';
import {unpackTeam, type Snapshot} from '@/lib/teamSnapshot';
import PartyIcon from './PartyIcon';
import RosterPicker from './RosterPicker';
import TeamOffense from './TeamOffense';
import NextTeammate from './NextTeammate';
import { Upload, X, Search, Sparkles, Plus, Shuffle, Lock, LockOpen } from 'lucide-react';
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
const STARTERS = ['Gengar', 'Swampert', 'Charizard', 'Lucario', 'Pikachu', 'Dragonite'].map(name => findPokemon(name)!);
type DraftSlot = 'fixed' | 'keep' | 'shuffle';
const FIXED: DraftSlot[] = Array(6).fill('fixed');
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

export default function PokemonTeamBuilder({ pokemon, importFirst = false }: { pokemon: TeamBuilderPokemon[]; importFirst?: boolean }) {
  const usage = useToolUsage('builder');
  const [team, setTeam] = useState<(string | null)[]>(EMPTY_TEAM);
  const [draft, setDraft] = useState<DraftEntry | null>(null);
  const [incoming, setIncoming] = useState<{team: Snapshot['team']; pick: number | null} | null>(null);
  const received = incoming?.team === team;
  const [generation, setGeneration] = useState(0);
  const [drawType, setDrawType] = useState<TypeId|''>('');
  const [linkError, setLinkError] = useState(false);
  const [picker, setPicker] = useState<number | null>(null);
  const [beforeDraft, setBeforeDraft] = useState<(string | null)[] | null>(null);
  const [slots, setSlots] = useState<DraftSlot[]>(FIXED);
  const [previousRandom, setPreviousRandom] = useState<{team: typeof team; slots: DraftSlot[]} | null>(null);
  const [dropSlot, setDropSlot] = useState<number | null>(null);
  const [sets, setSets] = useState(blankMoves);
  const [importedMoves, setImportedMoves] = useState(false);
  const [importNumber, setImportNumber] = useState(0);
  const [paste, setPaste] = useState('');
  const parsed = useMemo(() => parseShowdown(paste), [paste]);
  const [importOpen, setImportOpen] = useState(false);
  // Keep the original curated replacement pool. Search and imports use the wider roster.
  const candidates = useMemo(() => pokemon.map(p => findPokemon(p.id === 'zacian' ? 'zacian-crowned' : p.id)!).filter(Boolean), [pokemon]);
  const members = useMemo(() => team.map(id => id ? findPokemon(id) ?? null : null), [team]);
  const filled = useMemo(() => members.filter((member): member is TeamBuilderPokemon => Boolean(member)), [members]);
  // Keep a customized challenge shareable, but never describe a multi-edit as a single swap.
  const showDraft = draft && uniqueTeam(filled) && (
    draft.kind === 'build' ||
    (draft.kind === 'swap' && draft.original.filter((p,i) => p.id !== team[i]).length <= 1) ||
    (draft.kind === 'reply' && draft.members.every((p,i) => p.id === team[i]))
  );
  const replacementSuggestions = useMemo(
    () => filled.length === 6 ? suggestReplacements(filled, candidates) : [],
    [filled, candidates],
  );


  const rolling = slots.filter(s => s === 'shuffle').length;
  const randomCount = slots.filter(s => s !== 'fixed').length;

  const needed = filled.length===6 ? rolling : 6-filled.length;
  const eligible = useMemo(()=>drawPool(members,generation,drawType),[members,generation,drawType]);
  const tooFew = eligible.length < needed;
  function restoreTeam(snapshot:Snapshot,shared=false) {
    setDraft(null);
    setTeam(snapshot.team);setSets(snapshot.sets);
    setBeforeDraft(null);setPreviousRandom(null);setSlots(FIXED);
    setImportedMoves(snapshot.sets.some(set=>set.some(Boolean)));
    setImportNumber(n=>n+1);setLinkError(false);
    setPicker(null);setImportOpen(false);
    if(!shared) {usage.edited();returnToTeam();}
  }

  function openSharedTeam(onEntry: boolean) {
    // Report anchors must not discard a friend's roll or a pending reply.
    if (location.hash.startsWith('#build=') || location.hash.startsWith('#swap=')) {
      const entry = readDraft(location.hash);
      if (!entry) { setLinkError(true); return; }
      if (!onEntry && (filled.length || paste.trim()) && !window.confirm('Replace your current team with this lineup?')) {
        history.replaceState(history.state, '', location.pathname + location.search);
        return;
      }
      const seed = EMPTY_TEAM.map((_,i) => entry.members[i] ?? null);
      const lineup = entry.kind === 'build' ? draftTeam(seed, candidates) : seed;
      const ids = lineup.map(p => p?.id ?? null);
      restoreTeam({team: ids, sets: blankMoves()}, true);
      if (entry.kind === 'build') setBeforeDraft(seed.map(p=>p?.id ?? null));
      setDraft(entry);
      return;
    }
    if (!location.hash.startsWith('#squad=')) return;
    const params = new URLSearchParams(location.hash.slice(1));
    const snapshot = unpackTeam(params.get('squad'));
    const keep = params.get('keep');
    if (!snapshot || (keep !== null && (!/^[1-6]$/.test(keep) || params.getAll('keep').length !== 1 ||
        snapshot.team.some(id => !id) || new Set(snapshot.team).size !== 6))) {
      setLinkError(true);
      return;
    }
    if (!onEntry && (filled.length || paste.trim()) &&
        !window.confirm('Replace your current team with the shared team?')) {
      history.replaceState(history.state, '', location.pathname + location.search);
      return;
    }
    setIncoming({team:snapshot.team, pick:keep === null ? null : Number(keep)-1});
    restoreTeam(snapshot, true);
    if (!onEntry) returnToTeam();
  }

  useEffect(() => {
    openSharedTeam(true);
  }, []);

  useEffect(() => {
    const onHashChange = () => openSharedTeam(false);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [filled.length, paste]);

  useEffect(() => {
    if (filled.length) setLinkError(false);
  }, [team]);

  function randomize() {
    if(tooFew) return;
    const reroll = filled.length === 6;
    const change = members.map((p,i) => !p || (reroll && slots[i] === 'shuffle'));
    if (!change.some(Boolean)) return;
    const next = randomDraft(members, change, Math.random, eligible);
    if (!next.length) return;
    setDraft(null);
    setPreviousRandom({team,slots});
    setSlots(slots.map((slot,i) => change[i] ? 'shuffle' : slot));
    setTeam(next.map(p => p.id));
    setBeforeDraft(null);
    usage.action(reroll ? 'shuffle' : filled.length ? 'random_fill' : 'random_team');
    usage.edited();
    returnToTeam();
  }

  function undoRandom() {
    if (!previousRandom) return;
    setTeam(previousRandom.team);
    setSlots(previousRandom.slots);
    setPreviousRandom(null);
    usage.action('undo_random');
    usage.edited(previousRandom.team.some(Boolean));
    returnToTeam();
  }

  function resetMoves(index: number) {
    setSlots(current => current.map((s,i) => i === index ? 'fixed' : s));
    setPreviousRandom(null);
    setBeforeDraft(null);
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
  }

  function returnToTeam() {
    requestAnimationFrame(() => {
      const heading = document.getElementById('roster-heading');
      heading?.focus({preventScroll:true});
      heading?.scrollIntoView({block:'start'});
    });
  }

  function fillTeam() {
    const draft = draftTeam(members, candidates);
    setBeforeDraft(team);
    setPreviousRandom(null);
    setTeam(draft.map(p => p?.id ?? null));
    usage.action('auto_fill');
    usage.edited();
    returnToTeam();
  }

  function undoDraft() {
    if (!beforeDraft) return;
    setTeam(beforeDraft);
    setPreviousRandom(null);
    setSets(current => current.map((set,i) => beforeDraft[i] ? set : [null,null,null,null]));
    setBeforeDraft(null);
    usage.action('undo_fill');
    usage.edited();
    returnToTeam();
  }

  function clear(index: number) {
    usage.edited(filled.length > 1);
    if (filled.length === 1) { setImportedMoves(false); setDraft(null); }
    resetMoves(index);
    setTeam(current => current.map((id, i) => i === index ? null : id));
  }

  function showReport() {
    requestAnimationFrame(() => {
      const heading = document.getElementById('coverage-heading');
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start' });
    });
  }

  useEffect(() => {
    if (draft) showReport();
  }, [draft]);

  function loadTeam(sample = false) {
    const data = sample ? parseShowdown(EXAMPLE) : parsed;
    if (!data.team.length) return;
    setDraft(null);
    setBeforeDraft(null);
    setSlots(FIXED);
    setPreviousRandom(null);
    setSets(data.sets);
    setImportedMoves(data.sets.some(set => set.some(Boolean)));
    setImportNumber(n => n + 1);
    setTeam(EMPTY_TEAM.map((_, i) => data.team[i]?.id ?? null));
    setPaste('');
    setImportOpen(false);
    showReport();
    if (sample || paste === EXAMPLE) {
      usage.action('sample');
      usage.edited(false);
    } else {
      if (data.sets.some(set => set.some(m => m && attackType(m)))) usage.action('attack_import');
      usage.action('import');
      usage.edited();
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>, index: number) {
    event.preventDefault();
    setDropSlot(null);
    const id = event.dataTransfer.getData('text/plain');
    if (findPokemon(id)) assign(index, id);
  }

  const hasMoves = importedMoves && sets.some(set => set.some(Boolean));
  const offense = <TeamOffense key={importNumber + ':' + team.join(',')} members={members} sets={sets}
              change={(next, action) => {
                // A move edited by hand belongs to that slot and must survive a shuffle.
                setPreviousRandom(null);
                setSlots(current => current.map((s,i) => next[i].some(Boolean) ? 'fixed' : s));
                setSets(next);
                usage.action(action);
              }} />;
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
  const switches = members.flatMap((member, i) => {
    if (!member) return [];
    const protects = threats.find(row => (row.multipliers[i] ?? 1) < 1);
    if (!protects) return [];
    const other = members.find((_,j) => (protects.multipliers[j] ?? 1) > 1);
    return [{member,other,attack:protects.attack,value:protects.multipliers[i]}];
  });
  const formatMultiplier = (value: number | null) => {
    if (value === null) return '—';
    if (value === 0) return '0×';
    if (value === 0.25) return '¼×';
    if (value === 0.5) return '½×';
    return String(value) + '×';
  };

  const importer = (
    <details className="tm-import mt-3 rounded-lg border border-gray-200 bg-gray-50 px-3" open={importOpen}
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
        <button type="button" disabled={!parsed.team.length} onClick={() => loadTeam()}
          className="min-h-11 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {filled.length ? 'Replace team' : 'Load team'}{parsed.team.length ? ' (' + parsed.team.length + ')' : ''}
        </button>
        <button type="button" className="min-h-11 underline" onClick={() => setPaste('')}>Clear text</button>
        <span className="text-xs text-gray-600">Parsed in your browser. No upload needed.</span>
      </div>
    </details>
  );

  return (
    <div className="space-y-5">
      <section aria-labelledby="roster-heading" className="tm-roster rounded-xl border border-blue-200 bg-white p-3 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="tm-roster-title">
            <h2 id="roster-heading" tabIndex={-1} className="scroll-mt-24 text-xl font-bold text-gray-900">
              {filled.length ? 'Your team · ' + filled.length + '/6' : 'Pick your first Pokémon'}
            </h2>
            {!!filled.length && <div className="tm-party" aria-hidden="true">{members.map((p,i) => <span key={i}>{p && <TypeSymbol id={p.types[0]}/>}</span>)}</div>}
          </div>
          {!filled.length && <div className="tm-random-actions">
            <button type="button" className="tm-sample" disabled={tooFew} onClick={randomize}>
              <Shuffle size={16} aria-hidden="true"/>Random team</button>
            {!paste && <button type="button" className="tm-try" onClick={() => loadTeam(true)}>Try example</button>}
          </div>}
        </div>
        {filled.length ? <div className="tm-team-start" aria-live="polite">
          <p>{filled.length === 1 ? <><strong>{filled[0].name}</strong> takes extra damage from {threats.map(row => titleCase(row.attack) + ' (' + (row.weak4 ? '4×' : '2×') + ')').join(', ')}.</> :
            exposed.length ? <>No teammate resists or blocks <strong>{exposed.map(row => titleCase(row.attack)).join(', ')}</strong>.</> :
            <>For every weakness, at least one teammate resists or blocks that attack.</>}</p>
          {beforeDraft && <p className="text-xs text-gray-600">Added {beforeDraft.filter(x => !x).length} by defensive type. Your original picks are unchanged.</p>}
          {filled.length < 6 && <button type="button" className="tm-sample" onClick={fillTeam}>
            <Sparkles aria-hidden="true" size={16}/>Fill {6-filled.length} open {filled.length === 5 ? 'slot' : 'slots'}</button>}
          {filled.length < 6 && <button type="button" className="tm-try" disabled={tooFew} onClick={randomize}>
            <Shuffle size={15} aria-hidden="true"/>Random fill</button>}
          <button type="button" onClick={showReport} className={filled.length === 6 ? 'tm-sample' : 'min-h-11 text-sm font-semibold text-blue-700'}>
            {filled.length < 6 && !hasMoves ? 'Find my next teammate ↓' : 'Check my team ↓'}
          </button>
          {filled.length === 6 && randomCount > 0 && <div className="tm-random-actions">
            <button type="button" className="tm-try" disabled={!rolling || tooFew} onClick={randomize}>
              <Shuffle size={15} aria-hidden="true"/>{rolling ? 'Shuffle ' + rolling : 'All kept'}</button>
            {previousRandom && <button type="button" className="tm-try" onClick={undoRandom}>Undo random</button>}
          </div>}
          {randomCount > 0 && <p className="text-xs text-gray-600">Tap the lock to keep a random pick. Your own picks always stay.</p>}
          {beforeDraft && <button type="button" className="min-h-11 text-sm font-semibold text-blue-700" onClick={undoDraft}>Undo auto-fill</button>}
          {(received || randomCount === 6) && <OneRoll
            key={JSON.stringify([received, team, received ? incoming.pick : null])}
            members={filled} received={received}
            friendPick={received && incoming.pick !== null ? members[incoming.pick] : null}
          />}
        </div> : <p className="mb-4 text-sm text-gray-700">Tap a card to see its weaknesses. We can fill the other five spots.</p>}
        {linkError && <p role="alert" className="mb-3 text-sm">This team link is invalid or incomplete. Your team has not changed.</p>}
        <TeamLibrary current={{team,sets}} load={snapshot=>restoreTeam(snapshot)} action={usage.action}/>
        {importFirst && <div className="mb-4">{importer}</div>}
        {needed>0 && <details className="tm-draw-filter">
          <summary>Random filters <span>{generation ? 'Gen '+generation : 'All gens'} · {drawType ? titleCase(drawType) : 'All types'}</span></summary>
          <div className="tm-tools">
            <select aria-label="Random generation" value={generation} onChange={e=>{setGeneration(Number(e.target.value));usage.action('draw_filter');}}>
              <option value="0">All generations</option>
              {Array.from({length:9},(_,i)=><option key={i} value={i+1}>Gen {i+1}</option>)}
            </select>
            <select aria-label="Random type" value={drawType} onChange={e=>{setDrawType(e.target.value as TypeId|'');usage.action('draw_filter');}}>
              <option value="">All types</option>
              {TYPES.map(t=><option key={t} value={t}>{titleCase(t)}</option>)}
            </select>
          </div>
          <p>{eligible.length} available · Random picks only. Uses the species’ debut generation and current types.</p>
        </details>}
        {tooFew && <p role="status" className="tm-pool-error">Only {eligible.length} available for {needed} slots. <button type="button" onClick={()=>{setGeneration(0);setDrawType('');}}>Reset filters</button></p>}
        <div className="tm-slot-grid">
          {members.map((member, index) => {
            const starter = !filled.length ? STARTERS[index] : null;
            const shown = member ?? starter;
            return <div key={index} onDragOver={event => { event.preventDefault(); setDropSlot(index); }}
              onDragLeave={() => setDropSlot(null)} onDrop={event => handleDrop(event, index)}
              data-filled={Boolean(member)} data-drag={dropSlot === index} className="tm-slot relative min-w-0">
              <button type="button" className="tm-card-pick"
                aria-label={starter ? 'Start with ' + starter.name : member ? 'Change ' + member.name + ' in slot ' + (index+1) : 'Choose Pokémon for slot ' + (index+1)}
                onClick={() => {
                  if (!starter) { setPicker(index); return; }
                  assign(0,starter.id); usage.action('quick_pick'); returnToTeam();
                }}>
                <span className="tm-slot-scene">
                  {shown && <PartyIcon id={shown.id}/>}
                  <span className="tm-scene-label">{starter ? starter.types.map(titleCase).join(' / ') : 'Slot ' + (index+1)}</span>
                </span>
                <span className="tm-card-name">
                  {shown && <TypeSymbol id={shown.types[0]}/>}
                  {shown?.name ?? 'Choose'}
                  {!member && <Plus aria-hidden="true" size={16}/>}
                </span>
                {member && <span className="tm-slot-types">{member.types.map(t => <TypeBadge key={t} typeId={t} size="sm"/>)}</span>}
              </button>
              {member && slots[index] !== 'fixed' && <button type="button" className="tm-keep"
                aria-label={'Keep ' + member.name + ' in slot ' + (index+1)} aria-pressed={slots[index] === 'keep'}
                onClick={() => {
                  setSlots(current => current.map((s,i) => i === index ? (s === 'keep' ? 'shuffle' : 'keep') : s));
                  if (slots[index] !== 'keep') usage.action('keep');
                }}>{slots[index] === 'keep' ? <Lock size={15}/> : <LockOpen size={15}/>}</button>}
              {member && <button type="button" aria-label={'Remove ' + member.name + ' from slot ' + (index + 1)}
                onClick={() => { clear(index); returnToTeam(); }} className="tm-slot-remove"><X size={16}/></button>}
            </div>;
          })}
        </div>
        {picker !== null && <RosterPicker index={picker} members={members} close={() => setPicker(null)}
          pick={(index,id) => { assign(index,id); usage.action('browse_pick'); returnToTeam(); }} />}
        {filled.length < 6 && <button type="button" className="tm-browse" onClick={() => setPicker(team.indexOf(null))}>
          <Search aria-hidden="true" size={16}/>Browse all Pokémon</button>}
        {filled.length === 6 && <p className="mt-4 text-sm text-gray-700">Tap a card to change a teammate.</p>}
          {!!filled.length && <button type="button" onClick={() => {
            usage.edited(false); setDraft(null); setSlots(FIXED); setPreviousRandom(null); setImportedMoves(false); setBeforeDraft(null); setSets(blankMoves()); setTeam([...EMPTY_TEAM]); returnToTeam();
          }} className="mt-2 block min-h-11 w-full text-sm font-semibold text-gray-700 underline">Clear team</button>}
        {!importFirst && importer}
      </section>

      {filled.length > 0 && <section aria-live="polite" aria-labelledby="coverage-heading" className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="coverage-heading" tabIndex={-1} className="scroll-mt-24 text-xl font-bold text-gray-900">Team weaknesses</h2>
          {filled.length > 0 && <a className="text-sm font-semibold text-blue-700 underline" href="#roster-heading">Edit team ↑</a>}
        </div>
            <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-gray-900">
              <p ref={usage.target} className="font-semibold">Team snapshot ({filled.length}/6)</p>
              <p className="mt-1 text-sm">{filled.map(p => p.name).join(' · ')}</p>
              <p className="mt-1">
                {topThree.length ? 'Watch out for ' + topThree.map(row => titleCase(row.attack)).join(', ') + '.' : 'No super-effective attack types in the current team.'}
                {' '}{exposed.length ? 'No teammate resists or blocks ' + exposed.map(row => titleCase(row.attack)).join(', ') + '.' : 'Each current weakness has at least one resistant or immune teammate.'}
              </p>
            </div>
            {showDraft && (
              <TeamSwap key={team.join(',') + draft.kind} entry={draft} members={filled}
                swap={(index, id) => {
                  const ids = draft.original.map((p,i) => i === index ? id : p.id);
                  setSets(current => current.map((set,i) => team[i] === ids[i] ? set : [null,null,null,null]));
                  setTeam(ids);
                  showReport();
                  usage.edited();
                }} />
            )}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-blue-700">
              {filled.length < 6 && <a href="#partner-heading">Next teammate ↓</a>}
              <a href="#offense-heading">Move coverage ↓</a>
              <a href="#defense-grid">Defense matrix ↓</a>
            </div>
            {switches.length > 0 && <details className="tm-team-tips">
              <summary>How can these teammates help?</summary>
              {switches.map(({member,other,attack,value},i) => <p key={i}>
                <PartyIcon id={member.id}/><span><strong>{member.name}</strong> takes {formatMultiplier(value)} from {titleCase(attack)} attacks that hit {other?.name} super effectively.</span>
              </p>)}
              <small>Based on types alone, before abilities and items.</small>
            </details>}
            {hasMoves && offense}
            {filled.length < 6 && <NextTeammate key={team.join(',')} team={filled} pool={candidates} slot={team.indexOf(null) + 1}
              compare={() => usage.action('compare')} add={id => {
                const index = team.indexOf(null);
                if (index === -1) return;
                assign(index, id);
                usage.action('add_partner');
                showReport();
              }} />}
            {!hasMoves && offense}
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
      </section>}
      {filled.length === 6 && <section aria-labelledby="suggestions-heading" aria-live="polite" className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-5">
        <h2 id="suggestions-heading" className="text-xl font-bold text-gray-900">Suggested team replacements</h2>
        {replacementSuggestions.length === 0 ? (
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
      </section>}
      <p className="text-xs leading-relaxed text-gray-600">Defensive results use species typing. Offensive results use the selected attacks. Abilities, items, Terastallization, stats and format rules are not applied. Use the <Link href="/pokemon/team-calculator" className="text-blue-700 underline">type-based team calculator</Link> for manual combinations.</p>
    </div>
  );
}
