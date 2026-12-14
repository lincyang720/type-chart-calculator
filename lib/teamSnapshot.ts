import {findPokemon} from './teamRoster';
import {lookupAttack, type Moves, type MovePick} from './teamOffense';
import {TYPE_ORDER} from './typeLabels';
import type {TypeId} from './types';

export type Snapshot = {team:(string|null)[];sets:Moves};
const isType = (s:string): s is TypeId => TYPE_ORDER.includes(s as TypeId);

// Versioned text uses canonical identifiers, never the pasted Showdown block.
export function packTeam({team,sets}:Snapshot) {
  return '1/' + team.map((id,i) => !id ? '' : [id,...sets[i].map(move => {
    if (!move) return '';
    if (move.name === 'Manual attack') return '@' + move.kind;
    const code = move.kind === 'unknown' ? '?' : move.name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
    return code + (move.override ? '~' + move.override : '');
  })].join('.')).join('/');
}

function decodeMove(code:string):MovePick|null {
  if (!code) return null;
  const type = code.slice(1);
  if (code.startsWith('@') && isType(type)) return {name:'Manual attack',kind:type};
  const [id,override] = code.split('~');
  const move = lookupAttack(id);
  if (move.kind === 'unknown' && id !== '?') throw Error('Unknown attack');
  if (!override) return move;
  if ((!isType(override) && override !== 'skip') || move.kind === 'status') throw Error('Invalid type');
  return {...move,override};
}

export function unpackTeam(code:unknown):Snapshot|null {
  if (typeof code !== 'string' || code.length > 1600 || !code.startsWith('1/')) return null;
  const parts = code.slice(2).split('/');
  if (parts.length!==6 || !parts.some(Boolean)) return null;
  const snapshot:Snapshot={team:[],sets:[]};
  try {
    for (const part of parts) {
      if (!part) {snapshot.team.push(null);snapshot.sets.push([null,null,null,null]);continue;}
      const [id,...moves]=part.split('.');
      if (!id || findPokemon(id)?.id!==id || moves.length!==4) return null;
      snapshot.team.push(id);
      snapshot.sets.push(moves.map(decodeMove));
    }
    return packTeam(snapshot)===code ? snapshot : null;
  } catch {return null;}
}
