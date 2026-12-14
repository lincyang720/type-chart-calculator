import Link from 'next/link';
import { calculateMultiplier } from '@/lib/typeCalculations';
import { displayType, formatChartMultiplier, TYPE_ORDER } from '@/lib/typeLabels';
import type { TypeId } from '@/lib/types';

const pairs = TYPE_ORDER.flatMap((first, i) =>
  TYPE_ORDER.slice(i + 1).map(second => ({ first, second })),
);

// Count each distinct defending pair once, using only the best selected move.
export default function DualMoveCoverage({ moves }: { moves: TypeId[] }) {
  if (!moves.length) return null;
  const rows = pairs.map(({ first, second }) => ({
    first, second,
    best: Math.max(...moves.map(move => calculateMultiplier(move, [first, second]))),
  }));
  const groups = [
    { label: 'Immune or resistant to every move', rows: rows.filter(row => row.best < 1) },
    { label: 'Best hit is neutral', rows: rows.filter(row => row.best === 1) },
    { label: 'Super effective', rows: rows.filter(row => row.best > 1) },
  ];

  return (
    <section aria-label="Dual-type coverage" className="mt-5 rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-bold">What changes against dual types?</h3>
      <p className="my-1 font-semibold text-blue-700" role="status">
        Super effective against {groups[2].rows.length} of {pairs.length} dual types
      </p>
      <p className="mb-3 text-sm text-gray-600">
        Each pair counts once, including unused combinations. These are type matchups before abilities, not a count of Pokémon.
      </p>
      {groups.map(group => (
        <details key={group.label} className="border-t border-gray-200">
          <summary className="cursor-pointer py-3 font-semibold">{group.label} ({group.rows.length})</summary>
          {group.rows.length ? (
            <div className="grid max-h-72 gap-2 overflow-y-auto pb-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.rows.map(({ first, second, best }) => (
                <Link prefetch={false} key={first + second} href={`/types/${first}-${second}`}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-md bg-gray-50 px-3 text-sm text-blue-700 hover:underline">
                  {displayType(first)}/{displayType(second)} <strong>{formatChartMultiplier(best)}</strong>
                </Link>
              ))}
            </div>
          ) : <p className="pb-3 text-sm text-gray-600">No pairs in this group.</p>}
        </details>
      ))}
    </section>
  );
}
