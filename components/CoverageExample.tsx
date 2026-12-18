'use client';

import Link from 'next/link';
import { useState } from 'react';
import { calculateMultiplier } from '@/lib/typeCalculations';
import { TYPE_ORDER, formatChartMultiplier } from '@/lib/typeLabels';
import type { TypeId } from '@/lib/types';

const choices = ['None', 'Ground', 'Grass'] as const;

function compare(extra: typeof choices[number]) {
  const moves: TypeId[] = ['ice', 'electric'];
  if (extra !== 'None') moves.push(extra === 'Ground' ? 'ground' : 'grass');
  const best = (a: TypeId, b: TypeId) =>
    Math.max(...moves.map(move => calculateMultiplier(move, [a, b])));
  const hits = TYPE_ORDER.flatMap((a, i) => TYPE_ORDER.slice(i + 1).map(b => best(a, b)));
  return {
    total: hits.length,
    strong: hits.filter(hit => hit > 1).length,
    resisted: hits.filter(hit => hit < 1).length,
    steel: formatChartMultiplier(best('electric', 'steel')),
    water: formatChartMultiplier(best('water', 'ground')),
  };
}

const examples = choices.map(compare);

export default function CoverageExample() {
  const [index, setIndex] = useState(0);
  const result = examples[index];
  return (
    <section aria-label="Ice and Electric example" className="not-prose my-5 rounded-xl border border-slate-300 bg-white p-4 text-slate-900 sm:p-6">
      <h3 className="text-lg font-bold">Pick one extra move type for Ice + Electric</h3>
      <div className="my-4 grid grid-cols-3 gap-2" role="group" aria-label="Third move type">
        {choices.map((name, i) => (
          <button key={name} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}
            className="min-h-11 rounded-lg border border-slate-300 text-sm font-semibold aria-pressed:border-blue-800 aria-pressed:bg-blue-800 aria-pressed:text-white">
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="rounded-lg bg-blue-50 p-3">
          <strong>{result.strong} of {result.total}</strong> dual types take super-effective damage.
          <div className="my-2 h-2 overflow-hidden rounded-full bg-blue-100" aria-hidden="true">
            <div className="h-full bg-blue-700" style={{ width: result.strong / result.total * 100 + '%' }} />
          </div>
          {result.resisted ? result.resisted + ' pairs resist or block every move.' : 'Every pair takes at least neutral damage.'}
        </div>
        <h4 className="mt-4 font-semibold">Best hit against each defender</h4>
        <div className="flex justify-between border-b py-3">
          <Link className="text-blue-700 underline" href="/types/electric-steel">Electric/Steel</Link><strong>{result.steel}</strong>
        </div>
        <div className="flex justify-between border-b py-3">
          <Link className="text-blue-700 underline" href="/types/water-ground">Water/Ground</Link><strong>{result.water}</strong>
        </div>
        <p className="my-3">{[
          'Water/Ground blocks Electric, but Ice hits for neutral damage. That keeps it off the list of three.',
          'Ground hits Electric/Steel and Fire/Electric for 4× and Electric/Ice for 2×. Water/Ground still takes 1× at best.',
          'Grass hits Water/Ground for 4×. Fire/Electric and Electric/Steel still resist all three moves.',
        ][index]}</p>
      </div>
      <p className="mb-4 text-sm text-slate-600">Each possible pair counts once, before abilities. This example leaves your calculator choices unchanged.</p>
      <a className="font-semibold text-blue-700 underline" href="#coverage-tool">Check your own move types →</a>
    </section>
  );
}
