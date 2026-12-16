'use client';

import { useToolUsage } from '@/lib/useToolUsage';

import { useCallback, useState } from 'react';
import { Swords, ShieldCheck } from 'lucide-react';
import DualMoveCoverage from './DualMoveCoverage';
import TeamTypeCalculator from './TeamTypeCalculator';
import TypeBadge from './TypeBadge';
import { TypeSymbol } from './TypeSymbol';
import { calculateMultiplier, formatMultiplier } from '@/lib/typeCalculations';
import { MAX_MOVE_TYPES, nextMoves } from '@/lib/coverageSuggestions';
import { displayType, formatTypeList, TYPE_ORDER } from '@/lib/typeLabels';
import type { TypeId } from '@/lib/types';

const outcomes = [
  { multiplier: 2, label: 'Super effective' },
  { multiplier: 1, label: 'Neutral' },
  { multiplier: 0.5, label: 'Resisted' },
  { multiplier: 0, label: 'No effect' },
];

function MoveCoverage() {
  const usage = useToolUsage('moves');
  const [moves, setMoves] = useState<TypeId[]>([]);

  function toggleMove(type: TypeId) {
    if (!moves.includes(type) && moves.length >= MAX_MOVE_TYPES) return;
    usage.edited(!moves.includes(type) || moves.length > 1);
    setMoves(current => {
      if (current.includes(type)) return current.filter(move => move !== type);
      if (current.length >= MAX_MOVE_TYPES) return current;
      return [...current, type];
    });
  }

  const matchups = moves.length ? TYPE_ORDER.map(defender => ({
    defender,
    best: Math.max(...moves.map(move => calculateMultiplier(move, [defender]))),
  })) : [];
  const suggestions = nextMoves(moves, matchups);

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-2xl font-bold">What can I hit?</h2>
      <p className="mt-1 text-gray-600">
        Test up to 4 moves against single and dual types.
      </p>
      <div className="tm-move-picker">
        <div className="tm-move-feedback">
          <div aria-live="polite">
            {matchups.length ? (
              <p ref={usage.target} className="font-semibold">
                Super effective against {matchups.filter(row => row.best > 1).length} of {TYPE_ORDER.length} single types
              </p>
            ) : <span>Select a type to start.</span>}
          </div>
          {moves.length > 0 ? (
            <button type="button" onClick={() => { usage.edited(false); setMoves([]); }}>Clear moves</button>
          ) : (
            <button type="button" onClick={() => { usage.action('sample'); setMoves(['ice', 'electric']); }}>Try Ice + Electric</button>
          )}
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold">Move types ({moves.length}/{MAX_MOVE_TYPES})</legend>
          <div className="tm-attack-grid">
            {TYPE_ORDER.map(type => (
              <label key={type} className="tm-attack-choice">
                <input
                  type="checkbox"
                  aria-label={displayType(type)}
                  checked={moves.includes(type)}
                  disabled={moves.length === MAX_MOVE_TYPES && !moves.includes(type)}
                  onChange={() => toggleMove(type)}
                  className="tm-coverage-input"
                />
                <TypeSymbol id={type}/>{displayType(type)}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div aria-live="polite" className="mt-4">
        {suggestions.length > 0 && (
          <section aria-label="Suggested moves" className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <h3 className="font-bold text-blue-950">Which move type should I add?</h3>
            <p className="mt-1 text-sm text-blue-900">Each suggestion adds super-effective hits against single types. Check dual types below.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {suggestions.map(({ type, gains }) => (
                <button key={type} type="button" onClick={() => { usage.action('add_suggestion'); toggleMove(type); }}
                  className="rounded-lg border border-blue-200 bg-white p-3 text-left hover:border-blue-600 focus-visible:outline-blue-700">
                  <span className="block font-bold text-blue-800">Add {displayType(type)} · +{gains.length}</span>
                  <span className="text-sm text-gray-700">{formatTypeList(gains.map(row => row.defender))}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {matchups.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {outcomes.map(({ multiplier, label }) => {
              const matches = matchups.filter(matchup => matchup.best === multiplier);
              return (
                <section key={multiplier} aria-label={label} className="rounded-lg border border-gray-200 p-4">
                  <h3 className="font-semibold">{formatMultiplier(multiplier)} {label} ({matches.length})</h3>
                  {matches.length ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {matches.map(({ defender }) => (
                        <li key={defender}><TypeBadge typeId={defender} size="sm" /></li>
                      ))}
                    </ul>
                  ) : <p className="mt-2 text-sm text-gray-600">None</p>}
                </section>
              );
            })}
          </div>
        )}
      </div>
      <DualMoveCoverage moves={moves} />
    </section>
  );
}

const modes = [
  { id: 'offense', label: 'Check my moves', icon: Swords },
  { id: 'defense', label: 'Check my team', icon: ShieldCheck },
] as const;

export default function TypeCoverageCalculator() {
  const [mode, setMode] = useState<typeof modes[number]['id']>('offense');
  // Stable so changing tabs cannot reapply a URL preset over manual edits.
  const showRestoredTeam = useCallback(() => setMode('defense'), []);

  return (
    <>
      <fieldset className="mb-4 tm-modes">
        <legend className="sr-only">Coverage mode</legend>
        <div className="grid grid-cols-2 gap-2">
          {modes.map(({ id, label, icon: Icon }) => (
            <label key={id} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 font-semibold">
              <input type="radio" name="coverage-mode" checked={mode === id} onChange={() => setMode(id)} className="tm-coverage-input" />
              <Icon aria-hidden="true" size={19} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div hidden={mode !== 'offense'}><MoveCoverage /></div>
      <div hidden={mode !== 'defense'}><TeamTypeCalculator onRestore={showRestoredTeam} /></div>
    </>
  );
}
