'use client';

import { useToolUsage } from '@/lib/useToolUsage';

import Link from 'next/link';
import { ArrowLeftRight } from 'lucide-react';
import { useRef, useState } from 'react';
import type { TypeId } from '@/lib/types';
import { displayType, formatChartMultiplier, TYPE_ORDER } from '@/lib/typeLabels';
import { calculateMultiplier } from '@/lib/typeCalculations';
import PrintChartButton from './PrintChartButton';
import styles from './matrix.module.css';

const matrix = TYPE_ORDER.map(defender => TYPE_ORDER.map(attack => calculateMultiplier(attack, [defender])));
const labels: Record<number, string> = { 0: 'Immune', 0.5: 'Resisted', 1: 'Neutral', 2: 'Super effective' };

export default function MatchupMatrix() {
  const usage = useToolUsage('matrix');
  const [attack, setAttack] = useState<TypeId>('electric');
  const [defender, setDefender] = useState<TypeId>('water');
  const frame = useRef<HTMLDivElement>(null);
  const amount = calculateMultiplier(attack, [defender]);

  function choose(nextAttack: TypeId, nextDefender: TypeId) {
    if (attack !== nextAttack || defender !== nextDefender) usage.edited();
    setAttack(nextAttack);
    setDefender(nextDefender);
    const box = frame.current;
    const target = box?.querySelector('table')?.rows[TYPE_ORDER.indexOf(nextDefender) + 1]?.cells[TYPE_ORDER.indexOf(nextAttack) + 1];
    if (box && target) {
      // Keep the form and the main document still as the grid moves.
      box.scrollLeft = target.offsetLeft - box.clientWidth / 2;
      box.scrollTop = target.offsetTop - box.clientHeight / 2;
    }
  }
  const options = TYPE_ORDER.map(type => <option key={type} value={type}>{displayType(type)}</option>);
  return (
    <div className={styles.matrix}>
      <div className={styles.controls}>
        <label>Attacking move
          <select value={attack} onChange={event => choose(event.target.value as TypeId, defender)}>{options}</select>
        </label>
        <button type="button" aria-label="Swap attack and defense" onClick={() => { usage.action('swap'); choose(defender, attack); }}><ArrowLeftRight size={18}/></button>
        <label>Defending type
          <select value={defender} onChange={event => choose(attack, event.target.value as TypeId)}>{options}</select>
        </label>
        <PrintChartButton onPrint={() => usage.action('print')} />
      </div>
      <div className={styles.answer}>
        <output ref={usage.target} aria-live="polite">
          {displayType(attack)} → {displayType(defender)} <strong data-factor={amount}>{formatChartMultiplier(amount)} · {labels[amount]}</strong>
        </output>
        <Link href={`/types/${defender}`}>All {displayType(defender)} weaknesses →</Link>
      </div>
      <div className={styles.legend}>
        {[2, 1, 0.5, 0].map(value => <span key={value} data-factor={value}>{formatChartMultiplier(value)} {labels[value]}</span>)}
      </div>
      <div className={styles.frame} tabIndex={0} ref={frame} role="region" aria-label="Scrollable type chart">
        <table aria-label="Defenders in rows, attacking moves in columns">
          <thead><tr>
            <th scope="col">Move →<br/>Defender ↓</th>
            {TYPE_ORDER.map(type => <th key={type} scope="col" data-active={type === attack}><span>{displayType(type)}</span></th>)}
          </tr></thead>
          <tbody>
            {TYPE_ORDER.map((type, row) => (
              <tr key={type}>
                <th scope="row" data-active={type === defender}>{displayType(type)}</th>
                {matrix[row].map((factor, col) => (
                  <td key={col} data-factor={factor} data-selected={type === defender && TYPE_ORDER[col] === attack}>
                    {formatChartMultiplier(factor)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
