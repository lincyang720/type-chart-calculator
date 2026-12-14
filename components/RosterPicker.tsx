'use client';

import { useEffect, useRef, useState } from 'react';
import PartyIcon from './PartyIcon';
import { X } from 'lucide-react';
import { browseRoster, chineseName, speciesNumber, type TeamPokemon } from '@/lib/teamRoster';
import { TYPE_ORDER, displayType } from '@/lib/typeLabels';
import type { TypeId } from '@/lib/types';
import { TypeSymbol } from './TypeSymbol';

type Props = {
  index: number;
  members: (TeamPokemon | null)[];
  pick: (index: number, id: string) => void;
  close: () => void;
};

export default function RosterPicker({index, members, pick, close}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [slot, setSlot] = useState(index);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<TypeId | ''>('');
  const [limit, setLimit] = useState(48);
  const matches = browseRoster(query, type);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  function select(id: string) {
    pick(slot, id);
    close();
  }
  return (
    <dialog ref={dialog} onCancel={close} aria-labelledby="picker-label" className="tm-picker">
      <div className="flex items-center justify-between">
        <h3 id="picker-label" className="text-lg font-bold">Choose a Pokémon</h3>
        <button aria-label="Close picker" className="grid h-11 w-11 place-items-center" type="button" onClick={close}><X size={20}/></button>
      </div>
      <div className="mb-2 flex gap-2">
        <select aria-label="Team slot" className="min-w-0 flex-1" value={slot} onChange={e => setSlot(Number(e.target.value))}>
          {members.map((p,i) => <option value={i} key={i}>Slot {i+1}{p ? ' · ' + p.name : ''}</option>)}
        </select>
        <select aria-label="Filter by type" value={type} onChange={e => { setType(e.target.value as TypeId | ''); setLimit(48); }}>
          <option value="">All types</option>
          {TYPE_ORDER.map(t => <option key={t} value={t}>{displayType(t)}</option>)}
        </select>
      </div>
      <input className="w-full" type="search" value={query} placeholder="Name or number · e.g. 25" autoComplete="off"
        aria-label={'Search Pokémon for slot ' + (slot + 1)}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing && matches.length) select(matches[0].id);
        }}
        onChange={e => { setQuery(e.target.value); setLimit(48); }} />
      <p className="my-2 text-sm" role="status">{matches.length ? members[slot] ? 'Pick a replacement for ' + members[slot]!.name + '.' : 'Tap a picture or name to add a teammate.' : 'No match. Try another name or type.'}</p>
      <div className="tm-picker-list" key={type + ':' + query}>
        {matches.slice(0,limit).map(p => <button type="button" key={p.id} onClick={() => select(p.id)}
          aria-label={p.name + ' · ' + p.types.map(displayType).join(' / ')}>
          <PartyIcon id={p.id}/>
          <span className="tm-pick-label">{p.name}
            <small>#{String(speciesNumber(p.id)).padStart(4,'0')} <span lang="zh-Hans">{chineseName(p.id)}</span></small>
          </span><span className="ml-auto flex gap-1">{p.types.map(t => <TypeSymbol key={t} id={t}/>)}</span>
        </button>)}
        {matches.length > limit && <button className="text-blue-700" type="button" onClick={() => setLimit(limit+48)}>Show more ↓</button>}
      </div>
    </dialog>
  );
}
