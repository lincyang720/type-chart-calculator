'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, UsersRound } from 'lucide-react';
import type { TypeId } from '@/lib/types';
import { calculateMultiplier } from '@/lib/typeCalculations';
import { TYPE_ORDER, displayType, formatChartMultiplier } from '@/lib/typeLabels';
import { useToolUsage } from '@/lib/useToolUsage';
import { TypeSymbol } from './TypeSymbol';
import styles from './TypeMiniCalculator.module.css';

// Examples for one-tap exploration. The select always offers all 17 alternatives.
const examples: Record<TypeId, TypeId[]> = {
  normal: ['ghost', 'flying', 'psychic'], fire: ['flying', 'steel', 'ghost'],
  water: ['ground', 'flying', 'steel'], electric: ['flying', 'steel', 'water'],
  grass: ['ice', 'poison', 'steel'], ice: ['rock', 'water', 'ground'],
  fighting: ['dark', 'steel', 'ghost'], poison: ['rock', 'dark', 'ground'],
  ground: ['water', 'dragon', 'flying'], flying: ['fire', 'water', 'steel'],
  psychic: ['dark', 'fairy', 'steel'], bug: ['steel', 'flying', 'rock'],
  rock: ['ground', 'steel', 'dark'], ghost: ['dark', 'normal', 'fire'],
  dragon: ['ground', 'flying', 'steel'], dark: ['fighting', 'ghost', 'steel'],
  steel: ['fire', 'fairy', 'flying'], fairy: ['steel', 'water', 'psychic'],
};

export default function TypeMiniCalculator({ typeId, typeName }: { typeId: TypeId; typeName: string }) {
  const [second, setSecond] = useState<TypeId | ''>('');
  const usage = useToolUsage('type_pair');
  useEffect(() => {
    const read = () => {
      const value = new URLSearchParams(location.search).get('second');
      setSecond(TYPE_ORDER.find(id => id === value && id !== typeId) ?? '');
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [typeId]);

  function choose(value: TypeId | '') {
    if (value === second) return;
    setSecond(value);
    usage.edited(Boolean(value));
    const url = new URL(location.href);
    if (value) url.searchParams.set('second', value);
    else url.searchParams.delete('second');
    window.history.replaceState(window.history.state, '', url);
  }

  const types = second ? [typeId, second] : [typeId];
  const label = types.map(displayType).join('/');
  const query = 'type1=' + typeId + (second ? '&type2=' + second : '');
  const rows = TYPE_ORDER.map(id => ({ id, hit: calculateMultiplier(id, types) }));
  const changed = second && rows.find(({ id, hit }) => hit <= 1 && calculateMultiplier(id, [typeId]) === 2);
  return (
    <section id="type-calculator" className={styles.panel} aria-label={typeName + ' weakness calculator'}>
      <div className={styles.controls}>
        <h2>Check a second type</h2>
        <div className={styles.picker}>
          <strong><TypeSymbol id={typeId} />{typeName}</strong>
          <span aria-hidden="true">+</span>
          <select id={typeId + '-second-type'} aria-label="Second type on the defender"
            value={second} onChange={event => choose(event.target.value as TypeId | '')}>
            <option value="">No second type</option>
            {TYPE_ORDER.filter(id => id !== typeId).map(id =>
              <option key={id} value={id}>{displayType(id)}</option>)}
          </select>
        </div>
        <div className={styles.examples}>
          {examples[typeId].map(id =>
            <button key={id} type="button" aria-pressed={second === id}
              onClick={() => choose(second === id ? '' : id)}>
              <TypeSymbol id={id} />{displayType(id)}
            </button>)}
        </div>
        <p>Gen 6–9 · No abilities, items or Tera.</p>
      </div>

      <div className={styles.output}>
        <div className={styles.top}>
          <h3>{label} defense</h3>
          {second && <button type="button" onClick={() => choose('')}>Reset</button>}
        </div>
        <div aria-live="polite" aria-atomic="true" ref={usage.target}>
          <span className="sr-only">{label} damage taken</span>
          {[4, 2, 0].map(n => {
            const matches = rows.filter(row => row.hit === n);
            if (!matches.length && n === 0) return null;
            return <div className={styles.row} key={n} data-hit={n}>
              <b>{n}×</b>
              <div>{matches.length ? matches.map(({ id }) =>
                <span key={id}><TypeSymbol id={id} />{displayType(id)}</span>)
                : <em>{n === 4 ? 'No 4× weakness' : 'No 2× weakness'}</em>}</div>
            </div>;
          })}
          {changed && <p>{displayType(changed.id)} drops from 2× to {formatChartMultiplier(changed.hit)}.</p>}
        </div>
        <a className={styles.team} href={'/pokemon/team-calculator?' + query}
          onClick={() => usage.action(second ? 'open_team' : 'open_single_team')}>
          <UsersRound size={18} aria-hidden />Check team weaknesses<ArrowRight size={17} aria-hidden />
        </a>
        <p>Starts with {label} in slot 1. Add up to five teammates.</p>
      </div>

      <details className={styles.chart}>
        <summary>All 18 attack types <ChevronDown size={16} aria-hidden /></summary>
        <ul aria-label={'Damage taken by ' + label}>
          {rows.map(({ id, hit }) => <li key={id} data-hit={hit}>
            {displayType(id)} <b>{formatChartMultiplier(hit)}</b>
          </li>)}
        </ul>
        <a href={'/calculator?' + query}>Check abilities and Tera for {label} →</a>
      </details>
    </section>
  );
}
