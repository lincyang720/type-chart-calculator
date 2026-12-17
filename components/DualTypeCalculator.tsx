'use client';

import { useToolUsage } from '@/lib/useToolUsage';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { TypeId } from '@/lib/types';
import { formatMultiplier } from '@/lib/typeCalculations';
import { defenseAbilities, defenseBreakdown, parseAbility, type DefenseAbility } from '@/lib/defenseOptions';
import TypeBadge from './TypeBadge';
import { ArrowUpRight, Check, ChevronDown, Copy, Layers3, RotateCcw, Shield } from 'lucide-react';
import { TypeSymbol, typeStyle } from './TypeSymbol';
import { displayType, formatTypeList } from '@/lib/typeLabels';
import typesData from '@/data/types.json';
import pokemonData from '@/data/pokemon.json';

const ALL_TYPES: TypeId[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
];

function getCombinationSlug(type1: TypeId, type2: TypeId) {
  return ALL_TYPES.indexOf(type1) < ALL_TYPES.indexOf(type2)
    ? `${type1}-${type2}`
    : `${type2}-${type1}`;
}

export default function DualTypeCalculator({ advanced = false }: { advanced?: boolean }) {
  const [ability, setAbility] = useState<DefenseAbility>('');
  const [tera, setTera] = useState<TypeId | ''>('');
  const usage = useToolUsage('matchup');
  // Default to Fire/Flying (like Charizard) as an example
  const [type1, setType1] = useState<TypeId>('fire');
  const [type2, setType2] = useState<TypeId | ''>('flying');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const requestedType1 = searchParams.get('type1');
    const requestedType2 = searchParams.get('type2');

    if (advanced) {
      setAbility(parseAbility(searchParams.get('ability')));
      setTera(ALL_TYPES.find(id => id === searchParams.get('tera')) ?? '');
    }
    if (requestedType1 && ALL_TYPES.includes(requestedType1 as TypeId)) {
      setType1(requestedType1 as TypeId);
      setType2(
        requestedType2 && requestedType2 !== requestedType1 && ALL_TYPES.includes(requestedType2 as TypeId)
          ? requestedType2 as TypeId
          : ''
      );
    }
  }, [advanced]);

  const selectTypes = (
    nextType1: TypeId, nextType2: TypeId | '', reset = false,
    nextAbility: DefenseAbility = reset ? '' : ability, nextTera: TypeId | '' = reset ? '' : tera
  ) => {
    if (reset) usage.edited(false);
    else if (nextType1 !== type1 || nextType2 !== type2 || nextAbility !== ability || nextTera !== tera) usage.edited();
    setAbility(nextAbility);
    setTera(nextTera);
    setCopyState('idle');
    setType1(nextType1);
    setType2(nextType2);
    const url = new URL(window.location.href);
    url.searchParams.set('type1', nextType1);
    if (nextType2) url.searchParams.set('type2', nextType2);
    else url.searchParams.delete('type2');
    if (advanced) {
      if (nextAbility) url.searchParams.set('ability', nextAbility);
      else url.searchParams.delete('ability');
      if (nextTera) url.searchParams.set('tera', nextTera);
      else url.searchParams.delete('tera');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const selectedTypes = type2 ? [type1, type2] : [type1];
  const activeRule = defenseAbilities.find(rule => rule.id === ability);
  const first = tera || type1;
  const second = tera ? '' : type2;
  const matchupBreakdown = useMemo(() => defenseBreakdown(ALL_TYPES, first, second, ability), [first, second, ability]);
  const hits = (factor: number) => matchupBreakdown.filter(row => row.total === factor).map(row => row.attackingType);
  const weaknesses = {
    quadrupleWeak: hits(4), doubleWeak: hits(2), normal: hits(1),
    doubleResist: hits(0.5), quadrupleResist: hits(0.25), eighthResist: hits(0.125), immune: hits(0),
  };
  const matchingPokemon = pokemonData.pokemon
    .filter(pokemon => (
      pokemon.types.length === selectedTypes.length &&
      selectedTypes.every(type => pokemon.types.includes(type))
    ))
    .slice(0, 6);
  const relatedMatchups = (() => {
    const anchors = type2 ? [type1, type2 as TypeId] : [type1];
    const relevantTypes = [
      ...weaknesses.quadrupleWeak,
      ...weaknesses.doubleWeak,
      ...weaknesses.immune,
      ...weaknesses.doubleResist,
    ];
    const candidates = new Map<string, { slug: string; first: TypeId; second: TypeId; score: number }>();

    anchors.forEach((anchor, anchorIndex) => {
      ALL_TYPES.forEach(other => {
        if (other === anchor) return;
        const slug = getCombinationSlug(anchor, other);
        if (type2 && slug === getCombinationSlug(type1, type2 as TypeId)) return;
        const [first, second] = slug.split('-') as [TypeId, TypeId];
        const score = (anchors.length - anchorIndex) * 10 + (relevantTypes.includes(other) ? 3 : 0) - ALL_TYPES.indexOf(other) / 100;
        const existing = candidates.get(slug);
        if (!existing || score > existing.score) candidates.set(slug, { slug, first, second, score });
      });
    });

    return Array.from(candidates.values())
      .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
      .slice(0, 9);
  })();

  const quickExamples = [
    { name: 'Fire/Flying', type1: 'fire' as TypeId, type2: 'flying' as TypeId },
    { name: 'Water/Ground', type1: 'water' as TypeId, type2: 'ground' as TypeId },
    { name: 'Steel/Fairy', type1: 'steel' as TypeId, type2: 'fairy' as TypeId },
    { name: 'Dragon/Ground', type1: 'dragon' as TypeId, type2: 'ground' as TypeId },
  ];

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
    window.setTimeout(() => setCopyState('idle'), 2000);
  };

  const toggle = (id: TypeId) => {
    if (id === type1) {
      if (type2) selectTypes(type2, '');
    } else if (id === type2) selectTypes(type1, '');
    else if (type2) selectTypes(id, '');
    else selectTypes(type1, id);
  };
  const rows = [
    { factor: '4×', title: 'Very weak', types: weaknesses.quadrupleWeak, tone: 'danger' },
    { factor: '2×', title: 'Weak', types: weaknesses.doubleWeak, tone: 'warn' },
    { factor: '½×', title: 'Resistant', types: weaknesses.doubleResist, tone: 'good' },
    { factor: '¼×', title: 'Very resistant', types: weaknesses.quadrupleResist, tone: 'best' },
    ...(weaknesses.eighthResist.length ? [{ factor: '⅛×', title: 'Reduced', types: weaknesses.eighthResist, tone: 'best' }] : []),
    { factor: '0×', title: 'Immune', types: weaknesses.immune, tone: 'immune' },
  ];
  const target = selectedTypes.map(displayType).join(' / ');
  const biggest = rows.find(row => row.types.length && ['danger','warn'].includes(row.tone));

  return (
    <div className="tm-calc">
      <div className="tm-workspace">
        <section className="tm-panel tm-choose" aria-label="Select defending types">
          <div className="tm-panel-head">
            <h2><Layers3/>Defending types</h2>
            <button className="tm-action" onClick={() => selectTypes('fire','flying', true)}><RotateCcw/>Reset</button>
          </div>
          <p className="tm-help">Select up to two types. Pick a third to start a new pair.</p>
          {advanced && (
            <div className="tm-defense-options">
              <label>Ability
                <select value={ability} onChange={e => selectTypes(type1, type2, false, parseAbility(e.target.value))}>
                  <option value="">None</option>
                  {defenseAbilities.map(rule => <option key={rule.id} value={rule.id}>{rule.name}</option>)}
                </select>
              </label>
              <label>Tera type
                <select value={tera} onChange={e => selectTypes(type1, type2, false, ability, e.target.value as TypeId | '')}>
                  <option value="">No Tera</option>
                  {ALL_TYPES.map(id => <option key={id} value={id}>{displayType(id)}</option>)}
                </select>
              </label>
              {(ability || tera) && <p role="status">
                {tera && <>Tera {displayType(tera)} replaces {target} for defense. </>}
                {activeRule && <>{activeRule.name} · {activeRule.description}</>}
              </p>}
            </div>
          )}
          <p className="tm-immediate" aria-hidden="true">
            <span className="tm-pair-name">{tera ? displayType(tera) : target}</span> {biggest ? <><strong>{biggest.factor} weakness</strong> {biggest.types.map(displayType).join(', ')}</> : 'No weaknesses'}
          </p>
          {advanced && (
            <div className="tm-phone-options">
              <select aria-label="Popular pairs" value="" onChange={e => {
                const pair = quickExamples.find(example => example.name === e.target.value);
                if (pair) selectTypes(pair.type1, pair.type2);
              }}>
                <option value="" disabled>Popular pairs</option>
                {quickExamples.map(pair => <option key={pair.name}>{pair.name}</option>)}
              </select>
              <a href="#damage-taken">Full chart <ChevronDown size={16}/></a>
            </div>
          )}
          <div className="tm-type-grid">
            {ALL_TYPES.map(id => (
              <button key={id} type="button" style={typeStyle(id)} aria-pressed={selectedTypes.includes(id)}
                disabled={!type2 && id === type1} onClick={() => toggle(id)}>
                <TypeSymbol id={id}/>{displayType(id)}{selectedTypes.includes(id) && <Check size={16}/>}
              </button>
            ))}
          </div>
          <div className="tm-presets">
            <span>Popular pairs</span>
            <div>{quickExamples.map(example =>
              <button key={example.name} type="button" onClick={() => selectTypes(example.type1,example.type2)}>
                {example.name}
              </button>)}</div>
          </div>
        </section>
        <section id={advanced ? "damage-taken" : undefined} className="tm-panel tm-results" aria-label="Defensive matchups">
          <div className="tm-panel-head">
            <h2><Shield/>Damage taken</h2>
            <button className="tm-action" type="button" onClick={copyShareLink} aria-live="polite">
              {copyState === 'copied' ? <Check/> : <Copy/>}
              {copyState === 'copied' ? 'Copied' : copyState === 'error' ? 'Copy failed' : 'Copy link'}
            </button>
          </div>
          <div className="tm-versus" aria-live="polite">
            {tera && <span>Tera</span>}<TypeBadge typeId={first} size="lg"/>
            {second && <><span>+</span><TypeBadge typeId={second} size="lg"/></>}
            {ability && <span>{activeRule?.name}</span>}
            <span className="sr-only">{biggest ? formatTypeList(biggest.types) + ' deal ' + biggest.factor + ' damage.' : 'No weaknesses'}</span>
          </div>
          <div ref={usage.target} className="tm-rowset">
            {rows.map(({factor, title, types, tone}) => (
              <div className={'tm-factor ' + tone} key={factor}>
                <h3><strong>{factor}</strong>{title}</h3>
                <div>{types.length ? types.map(id => <TypeBadge key={id} typeId={id} size="sm"/>) : <span className="tm-none">None</span>}</div>
              </div>
            ))}
          </div>
          <details className="tm-neutral">
            <summary><span>1×</span>Neutral ({weaknesses.normal.length})<ChevronDown size={17}/></summary>
            <div>{weaknesses.normal.map(id => <TypeBadge key={id} typeId={id} size="sm"/>)}</div>
          </details>
        </section>
      </div>
      <div className="tm-detail">
        {(tera || ability) && <p className="tm-help">Team tools and guides below use the original {target} typing without modifiers.</p>}
        <div className="tm-extra">
          <p>Modern main-series chart. Pokémon GO and older generations may differ.</p>
          <Link href={'/assistant?question=' + encodeURIComponent('What beats ' + target + '?')}>Ask assistant <ArrowUpRight size={15}/></Link>
          <Link href={'/pokemon/type-chart-with-abilities?type1=' + type1 + (type2 ? '&type2=' + type2 : '')}>{advanced ? "More abilities" : "Check abilities"} <ArrowUpRight size={15}/></Link>
        </div>
        <details className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <summary className="cursor-pointer font-semibold text-gray-800">
            Show multiplier calculations
          </summary>
          <p className="mt-2 text-sm text-gray-600">
            Each factor is the attacking type&apos;s effectiveness against one selected defending type.
            Multiply the factors for the final result.
            {advanced && ' Tera replaces both defensive types. This models ordinary attacks with active abilities. Special moves, ability bypass, field effects and Stellar Tera are excluded.'}
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-300 text-gray-700">
                    <th scope="col" className="sticky left-0 bg-gray-50 py-2 pr-3">Attacking type</th>
                  <th scope="col" className="py-2 pr-3">{typesData.types.find(type => type.id === first)?.name}</th>
                  {second && <th scope="col" className="py-2 pr-3">{typesData.types.find(type => type.id === second)?.name}</th>}
                  {ability && <th scope="col" className="py-2 pr-3">{activeRule?.name}</th>}
                  <th scope="col" className="py-2">Final multiplier</th>
                </tr>
              </thead>
              <tbody>
                {matchupBreakdown.map(row => (
                  <tr key={row.attackingType} className="border-b border-gray-200 last:border-0">
                    <th scope="row" className="sticky left-0 bg-gray-50 py-2 pr-3 font-medium text-gray-900">
                      {typesData.types.find(type => type.id === row.attackingType)?.name}
                    </th>
                    <td className="py-2 pr-3">{formatMultiplier(row.firstFactor)}</td>
                    {second && <td className="py-2 pr-3">{formatMultiplier(row.secondFactor ?? 1)}</td>}
                    {ability && <td className="py-2 pr-3">{formatMultiplier(row.abilityFactor)}</td>}
                    <td className="py-2 font-semibold">{formatMultiplier(row.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <div className="mt-6 border-t border-gray-200 pt-6">
          <h3 className="text-xl font-bold mb-3">What This Matchup Means</h3>
          <div className="space-y-3 text-gray-700">
            <p>
              This selection has {weaknesses.quadrupleWeak.length + weaknesses.doubleWeak.length} damaging type
              {weaknesses.quadrupleWeak.length + weaknesses.doubleWeak.length === 1 ? ' weakness' : ' weaknesses'} and{' '}
              {weaknesses.doubleResist.length + weaknesses.quadrupleResist.length + weaknesses.eighthResist.length + weaknesses.immune.length} defensive
              resistances or immunities. Prioritize any 4x weakness first because both defending types amplify that attack.
            </p>
            <p>
              Type effectiveness is the foundation of the matchup, but abilities, stats, moves, items, and battle format
              can change the best decision. Check whether the rest of your team can safely switch into the attack types
              listed as weaknesses above.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 mt-4 font-semibold">
            {type2 && (
              <Link href={`/types/${getCombinationSlug(type1, type2 as TypeId)}`} className="text-blue-700 hover:underline">
                Open the complete combination guide →
              </Link>
            )}
            <Link onClick={() => usage.action('open_team')} href={`/pokemon/team-calculator?type1=${type1}${type2 ? `&type2=${type2}` : ''}`} className="text-blue-700 hover:underline">
              Check this type in a full team →
            </Link>
          </div>
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-5">
          <h3 className="text-xl font-bold mb-2">Related Type Matchups</h3>
          <p className="text-gray-700 mb-4">
            Continue from this result with combinations that share one of your selected types or help explore its main
            weaknesses, resistances, and immunities.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
            {relatedMatchups.map(matchup => (
              <Link key={matchup.slug} href={`/?type1=${matchup.first}&type2=${matchup.second}#calculator`} className="bg-white border border-blue-200 rounded-lg p-3 hover:border-blue-500 hover:shadow-sm transition">
                <span className="flex flex-wrap gap-2 mb-2">
                  <TypeBadge typeId={matchup.first} size="sm" />
                  <TypeBadge typeId={matchup.second} size="sm" />
                </span>
                <span className="block font-bold text-gray-900">
                  {typesData.types.find(type => type.id === matchup.first)?.name}/{typesData.types.find(type => type.id === matchup.second)?.name}
                </span>
                <span className="mt-3 block rounded-md bg-blue-700 px-3 py-2 text-center text-sm font-semibold text-white">
                  Check {typesData.types.find(type => type.id === matchup.first)?.name}/{typesData.types.find(type => type.id === matchup.second)?.name} weaknesses →
                </span>
              </Link>
            ))}
          </div>

          {matchingPokemon.length > 0 && (
            <div className="mb-5">
              <h4 className="font-semibold text-gray-800 mb-2">Pokemon with this typing</h4>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {matchingPokemon.map(pokemon => (
                  <Link
                    key={pokemon.id}
                    href={`/pokemon/${pokemon.id}`}
                    className="bg-white border border-blue-200 rounded-lg p-3 hover:border-blue-400 hover:shadow-sm transition"
                  >
                    <span className="block font-bold text-gray-900">{pokemon.name}</span>
                    <span className="block text-sm text-blue-700 mt-1">View complete weaknesses →</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            <Link href="/pokemon/team-calculator" className="rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 no-underline">
              Check your full team coverage →
            </Link>
            <Link href="/pokemon/type-chart" className="text-blue-700 hover:underline">
              Full type effectiveness chart →
            </Link>
            <Link href="/dual-type-chart" className="text-blue-700 hover:underline">
              Explore all 153 dual-type combinations →
            </Link>
            <Link href="/type-effectiveness-calculator" className="text-blue-700 hover:underline">
              See exact multiplier calculations →
            </Link>
            <Link href="/pokemon/type-chart-with-abilities" className="text-blue-700 hover:underline">
              Matchups with abilities →
            </Link>
            <Link href="/pokemon/type-quiz" className="text-blue-700 hover:underline">
              Practice with the type quiz →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
