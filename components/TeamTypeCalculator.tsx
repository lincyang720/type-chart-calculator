'use client';

import { useToolUsage } from '@/lib/useToolUsage';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TypeSymbol } from './TypeSymbol';
import TypeBadge from '@/components/TypeBadge';
import { partnerTypes } from '@/lib/coverageSuggestions';
import { formatTypeList } from '@/lib/typeLabels';
import { calculateMultiplier } from '@/lib/typeCalculations';
import { TypeId } from '@/lib/types';
import typesData from '@/data/types.json';
import { findPokemon, restorePokemon, searchRoster } from '@/lib/teamRoster';

const ALL_TYPES: TypeId[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];

type TeamMember = {
  name: string;
  type1: TypeId | '';
  type2: TypeId | '';
};

const INITIAL_TEAM: TeamMember[] = [
  { name: 'Charizard', type1: 'fire', type2: 'flying' },
  { name: 'Swampert', type1: 'water', type2: 'ground' },
  { name: 'Klefki', type1: 'steel', type2: 'fairy' },
  { name: '', type1: '', type2: '' },
  { name: '', type1: '', type2: '' },
  { name: '', type1: '', type2: '' },
];

function getTypeName(typeId: TypeId) {
  return typesData.types.find(type => type.id === typeId)?.name ?? typeId;
}

const emptyTeam = (): TeamMember[] => INITIAL_TEAM.map(() => ({ name: '', type1: '', type2: '' }));

export default function TeamTypeCalculator({ onRestore }: { onRestore?: () => void }) {
  const usage = useToolUsage(onRestore ? 'defense' : 'team');
  const [team, setTeam] = useState<TeamMember[]>(() => onRestore ? emptyTeam() : INITIAL_TEAM);
  const [sample, setSample] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const activeTeam = team.filter(member => member.type1);

  useEffect(() => {
    const shared = new URLSearchParams(window.location.hash.slice(1)).get('team');
    if (shared) {
      const slots = shared.split(',');
      if (slots.length === INITIAL_TEAM.length) {
        const restored = slots.map<TeamMember>(slot => {
          const [primary, secondary, id] = slot.split('.');
          const type1 = ALL_TYPES.find(type => type === primary) ?? '';
          const type2 = type1 && secondary !== type1 ? ALL_TYPES.find(type => type === secondary) ?? '' : '';
          const name = restorePokemon(id ?? '', type1, type2)?.name ?? '';
          return { name, type1, type2 };
        });
        if (restored.some(member => member.type1)) {
          setTeam(restored);
          onRestore?.();
          return;
        }
      }
    }

    const params = new URLSearchParams(window.location.search);
    const requestedType1 = params.get('type1') as TypeId | null;
    const requestedType2 = params.get('type2') as TypeId | null;
    if (!requestedType1 || !ALL_TYPES.includes(requestedType1)) return;
    setTeam(emptyTeam().map((member, index) => index === 0 ? {
      name: '',
      type1: requestedType1,
      type2: requestedType2 && ALL_TYPES.includes(requestedType2) && requestedType2 !== requestedType1 ? requestedType2 : '',
    } : member));
    onRestore?.();
  }, [onRestore]);

  const replaceMember = (index: number, member: TeamMember) => {
    setSample(false);
    usage.edited(Boolean(member.type1));
    setShareUrl('');
    setShareStatus('');
    setTeam(current => current.map((old, i) => i === index ? member : old));
  };

  function updateMember(index: number, field: 'type1' | 'type2', value: TypeId | '') {
    const member = team[index];
    const primary = field === 'type1' ? value : member.type1;
    const secondary = field === 'type2' ? value : member.type2;
    replaceMember(index, {
      name: '', type1: primary, type2: !primary || secondary === primary ? '' : secondary,
    });
  }

  function updatePokemonName(index: number, name: string) {
    const pokemon = findPokemon(name);
    // Never silently analyze the previous occupant while the new name is incomplete.
    replaceMember(index, {
      name: pokemon?.name ?? name,
      type1: (pokemon?.types[0] as TypeId | undefined) ?? '',
      type2: (pokemon?.types[1] as TypeId | undefined) ?? '',
    });
  }

  const shareTeam = async () => {
    const slots = team.map(({ name, type1, type2 }) => {
      if (!type1) return '';
      const pokemon = findPokemon(name);
      const id = pokemon?.types[0] === type1 && (pokemon.types[1] ?? '') === type2 ? pokemon.id : '';
      return [type1, type2, id].join('.');
    });
    const url = new URL('/pokemon/team-calculator', window.location.origin);
    url.hash = new URLSearchParams({ team: slots.join(',') }).toString();
    usage.action('share');
    setShareUrl(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setShareStatus('Team link copied.');
    } catch {
      setShareStatus('Copy the team link below.');
    }
  };

  const analysis = ALL_TYPES.map(attackingType => {
    let weak = 0;
    let resistant = 0;
    let immune = 0;

    activeTeam.forEach(member => {
      const defendingTypes = [member.type1, member.type2].filter(Boolean) as TypeId[];
      const multiplier = calculateMultiplier(attackingType, defendingTypes);

      if (multiplier > 1) weak += 1;
      if (multiplier > 0 && multiplier < 1) resistant += 1;
      if (multiplier === 0) immune += 1;
    });

    return { attackingType, weak, resistant, immune };
  });

  const threats = analysis
    .filter(result => result.weak > 0)
    .sort((a, b) => b.weak - a.weak || (b.resistant + b.immune) - (a.resistant + a.immune));
  const unguardedThreats = threats.filter(result => result.resistant + result.immune === 0);

  const [leadingGap, ...otherGaps] = unguardedThreats;

  // Keep the edited field accessible when the first result appears or wraps.
  useEffect(() => {
    if (!onRestore) return;
    const field = document.activeElement;
    if (!(field instanceof HTMLElement) || !field.closest('.tm-defense-editor .tm-member')) return;
    const summary = document.querySelector('.tm-defense-summary');
    if (!summary || getComputedStyle(summary).position !== 'sticky') return;
    const { top, bottom } = field.getBoundingClientRect();
    const edge = summary.getBoundingClientRect().bottom + 8;
    if (top < edge || bottom > window.innerHeight) {
      field.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }, [team, onRestore]);

  const partners = activeTeam.length < team.length && unguardedThreats.length ? partnerTypes(analysis) : [];

  return (
    <div className={onRestore ? 'space-y-8 tm-team tm-defense-editor' : 'space-y-8 tm-team'}>
      <section className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-2xl font-bold">{onRestore ? 'What hits my team?' : 'Build Your Team'}</h2>
            <p className="text-gray-600 mt-1">{onRestore ? 'Start with one Pokémon or pick its types. See which attacks your team can’t resist.' : 'Choose a Pokémon and its form, or set types manually. Check 1,025 species and regional forms.'}</p>
          </div>
          {onRestore && team.every(member => !member.type1 && !member.name) ? (
            <button type="button" className="tm-coverage-example" onClick={() => {
              setTeam(INITIAL_TEAM);
              setSample(true);
              usage.action('sample');
            }}>Try an example team</button>
          ) : <>
            {sample && <span className="font-semibold text-blue-700">Example team</span>}
            <button
              type="button"
              disabled={activeTeam.length === 0}
              onClick={shareTeam}
              className="min-h-11 rounded-md border border-blue-700 px-3 font-semibold text-blue-700 disabled:border-gray-300 disabled:text-gray-500"
            >
              Copy team link
            </button>
            <button
              type="button"
              onClick={() => {
                usage.edited(false);
                setShareUrl('');
                setShareStatus('');
                setSample(false);
                setTeam(emptyTeam());
              }}
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              Clear team
            </button>
          </>}
        </div>

        {activeTeam.length > 0 && (
          <button type="button" onClick={() => {
            const report = document.getElementById('team-report');
            if (report && !onRestore) usage.reportOpened();
            report?.focus({ preventScroll: true });
            report?.scrollIntoView({ block: 'start' });
          }} className={onRestore ? 'tm-defense-summary' : 'mb-3 flex w-full text-left min-h-11 flex-wrap items-center justify-between gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700'}>
            {onRestore ? <>
              <span aria-live="polite" aria-atomic="true">
                <strong ref={usage.summaryTarget}>{leadingGap
                  ? `${leadingGap.weak} of ${activeTeam.length} weak to ${getTypeName(leadingGap.attackingType)}`
                  : 'All weaknesses covered'}</strong>
                {leadingGap && <span>No one resists or blocks {getTypeName(leadingGap.attackingType)}.</span>}
                {otherGaps.length > 0 && <span>Other gaps: {otherGaps.map(row => getTypeName(row.attackingType)).join(', ')}</span>}
              </span>
              <span className="underline"><span className="sr-only">View full </span>Report ↓</span>
            </> : <>
              <span>{activeTeam.length}/6 · {unguardedThreats.length ? 'No resistance to ' + unguardedThreats.map(row => getTypeName(row.attackingType)).join(', ') : 'All weaknesses covered'}</span>
              <span className="underline">View full report ↓</span>
            </>}
          </button>
        )}
        <p className="mb-3 text-sm"><Link href="/team-builder" className="font-semibold text-blue-700 underline">Import a Pokémon Showdown team →</Link></p>
        <p role="status" className="text-sm text-gray-700">{shareStatus}</p>
        {shareUrl && (
          <input
            aria-label="Team share link"
            readOnly
            value={shareUrl}
            onFocus={event => event.currentTarget.select()}
            className="mb-4 mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        )}

        <div className="space-y-3">
          {team.map((member, index) => (
            <div key={index} className="tm-member grid gap-3 bg-gray-50 p-3 rounded-lg sm:grid-cols-[7rem_1fr_1fr_1fr] sm:items-center">
              <span className="flex items-center gap-2 font-semibold text-gray-800">
                {member.type1 ? <TypeSymbol id={member.type1}/> : <span className="tm-index" aria-hidden="true">+</span>}
                Member {index + 1}
              </span>
              <label className="sr-only" htmlFor={`team-pokemon-${index}`}>Member {index + 1} Pokémon name</label>
              <input
                id={`team-pokemon-${index}`}
                list={`team-pokemon-names-${index}`} autoComplete="off"
                value={member.name}
                onChange={event => updatePokemonName(index, event.target.value)}
                aria-describedby={member.name.trim() && !member.type1 ? 'unknown-slot-' + index : undefined}
                placeholder="Pokémon"
                className="w-full min-h-11 px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500"
              />
              <datalist id={`team-pokemon-names-${index}`}>
                {searchRoster(member.name).map(p => <option key={p.id} value={p.name} />)}
              </datalist>
              <label className="sr-only" htmlFor={`team-primary-${index}`}>Member {index + 1} primary type</label>
              <select
                id={`team-primary-${index}`}
                value={member.type1}
                onChange={event => updateMember(index, 'type1', event.target.value as TypeId | '')}
                className="w-full min-h-11 px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Empty slot</option>
                {ALL_TYPES.map(type => <option key={type} value={type}>{getTypeName(type)}</option>)}
              </select>
              <label className="sr-only" htmlFor={`team-secondary-${index}`}>Member {index + 1} secondary type</label>
              <select
                id={`team-secondary-${index}`}
                value={member.type2}
                disabled={!member.type1}
                onChange={event => updateMember(index, 'type2', event.target.value as TypeId | '')}
                className="w-full min-h-11 px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 disabled:bg-gray-100 disabled:text-gray-500 focus:ring-2 focus:ring-blue-500"
              >
                <option value="">No secondary type</option>
                {ALL_TYPES.map(type => (
                  <option key={type} value={type} disabled={type === member.type1}>{getTypeName(type)}</option>
                ))}
              </select>
              {member.name.trim() && !member.type1 && (
                <p id={'unknown-slot-' + index} className="col-span-full text-sm text-gray-600">
                  No exact match yet. Choose a listed Pokémon or set its types manually. This slot is excluded until then.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="team-report" tabIndex={-1} aria-live="polite" className="scroll-mt-24 bg-white border border-gray-200 rounded-lg p-4 sm:p-6 shadow-sm">
        <h2 className="text-2xl font-bold mb-2">Team Weakness Analysis</h2>
        <p ref={usage.target} className="text-gray-600 mb-6">
          Analyzing {activeTeam.length} of 6 team slots. A weakness means that member takes 2x or 4x damage.
        </p>

        {activeTeam.length === 0 ? (
          <p className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-gray-700">
            Select at least one primary type to generate a team report.
          </p>
        ) : (
          <>
            {unguardedThreats.length > 0 ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <h3 className="font-bold text-red-800 mb-2">Coverage gaps</h3>
                <p className="text-red-900 mb-3">
                  Your team has weaknesses to these attack types without any listed resistance or immunity.
                </p>
                <div className="flex flex-wrap gap-2">
                  {unguardedThreats.map(result => (
                    <TypeBadge key={result.attackingType} typeId={result.attackingType} size="sm" />
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-green-900">
                Every shared weakness has at least one resistance or immunity elsewhere on the team.
              </div>
            )}

            {partners.length > 0 && (
              <section aria-label="Partner suggestions" className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <h3 className="font-bold text-blue-950">Which type could fill the next slot?</h3>
                <p className="mt-1 text-sm text-blue-900">
                  These single types resist or ignore attacks in your gaps. Shared threats count more.
                  Watch for weaknesses your current team can’t resist.
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                  {partners.map(({ type, covers, risks }) => (
                    <li key={type} className="rounded-lg border border-blue-100 bg-white p-3 text-sm">
                      <TypeBadge typeId={type} size="sm" />
                      <p className="mt-2 text-green-800"><strong>Covers</strong> {formatTypeList(covers)}</p>
                      <p className="mt-1 text-gray-700"><strong>Watch for</strong> {formatTypeList(risks)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="overflow-x-auto mb-6">
              <table className="w-full min-w-[36rem] text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="sticky left-0 bg-white py-3 pr-3">Attack type</th>
                    <th className="py-3 px-3">Weak members</th>
                    <th className="py-3 px-3">Resistant members</th>
                    <th className="py-3 pl-3">Immune members</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.map((result, index) => (
                    <tr key={result.attackingType} className="border-b border-gray-100">
                      <td className="py-3 pr-3"><TypeBadge typeId={result.attackingType} size="sm" /></td>
                      <td ref={!onRestore && index === 0 ? usage.firstWeakCount : undefined} className={`py-3 px-3 font-semibold ${result.weak > 1 ? 'text-red-700' : 'text-gray-800'}`}>{result.weak}</td>
                      <td className="py-3 px-3 text-green-700 font-semibold">{result.resistant}</td>
                      <td className="py-3 pl-3 text-blue-700 font-semibold">{result.immune}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-bold mb-2">How to improve this team</h3>
              <p className="text-gray-700">
                Prioritize attack types that threaten multiple members, especially when the team has no resistance or
                immunity to create a safe switch. Base stats, abilities, moves, items, and battle format still affect the
                final matchup, so use this report as a defensive type check rather than a complete battle prediction.
              </p>
            </div>
          </>
        )}
      </section>

      <div className="flex flex-wrap gap-x-6 gap-y-3 font-semibold">
        <Link href="/type-effectiveness-calculator" className="text-blue-700 hover:underline">
          Check exact type multipliers →
        </Link>
        <Link href="/dual-type-chart" className="text-blue-700 hover:underline">
          Explore all dual-type combinations →
        </Link>
        <Link href="/pokemon/best-type-combinations" className="text-blue-700 hover:underline">
          Compare strong dual-type combinations →
        </Link>
        <Link href="/pokemon/type-chart-with-abilities" className="text-blue-700 hover:underline">
          Check ability-adjusted matchups →
        </Link>
      </div>
    </div>
  );
}
