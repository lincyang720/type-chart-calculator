'use client';

import { useState } from 'react';
import { ArrowLeftRight, Copy } from 'lucide-react';
import { teamDefenses } from '@/lib/nextTeammate';
import { displayType } from '@/lib/typeLabels';
import { calculateMultiplier } from '@/lib/typeCalculations';
import { findPokemon, type TeamPokemon } from '@/lib/teamRoster';
import { type DraftEntry, uniqueTeam } from '@/lib/typeDraft';
import { useDraftUsage } from '@/lib/useDraftUsage';
import RosterPicker from './RosterPicker';

function defense(team: TeamPokemon[]) {
  const rows = teamDefenses(team);
  return {
    gaps: rows.filter(row => row.exposed).map(row => displayType(row.attack)),
    shared: rows.filter(row => row.weak > 1).length,
  };
}

export default function TeamSwap({entry, members, swap}: {
  entry: DraftEntry;
  members: TeamPokemon[];
  swap: (index: number, id: string) => void;
}) {
  const [selecting, setSelecting] = useState(false);
  const [status, setStatus] = useState('');
  const [link, setLink] = useState('');
  const { original, kind } = entry;
  const index = original.findIndex((p,i) => p.id !== members[i].id);
  const changed = kind !== 'build' && index !== -1;
  const mode = kind === 'build' ? 'invite_visible' : kind === 'reply' ? 'reply_open' :
    changed ? 'reply_visible' : 'swap_visible';

  const { marker, action } = useDraftUsage<HTMLParagraphElement>(mode);
  const before = defense(original);
  const after = defense(members);
  const newGaps = after.gaps.filter(type => !before.gaps.includes(type));
  const covered = before.gaps.filter(type => !after.gaps.includes(type));
  const lead = members[0];
  const help = teamDefenses([lead]).filter(row => row.weak).map(row => {
    const cover = members.slice(1).find(p => calculateMultiplier(row.attack, p.types) < 1);
    return cover ? displayType(row.attack) + ' → ' + cover.name : null;
  }).filter(Boolean);

  async function copy() {
    const team = changed ? original : members;
    const fragment = team.map(p => p.id).join(',') +
      (changed ? '&change=' + (index+1) + '.' + members[index].id : '');
    const url = location.origin + '/team-builder#swap=' + fragment;
    const message = changed
      ? 'I swapped ' + original[index].name + ' for ' + members[index].name + '. Compare our teams!'
      : 'Which one teammate would you change on my ' + lead.name + ' team? Send me your swap!';
    try {
      await navigator.clipboard.writeText(message + ' ' + url);
      action(changed ? 'reply_copied' : 'invite_copied');
      setStatus(changed ? 'Copied. Paste your swap back into the same chat.' :
        'Copied. Paste the challenge into your chat with a battle partner.');
      setLink('');
    } catch {
      action('manual_copy');
      setStatus('Copy the link below to share it yourself.');
      setLink(url);
    }
  }

  return <section className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-gray-900"
    aria-label="One swap challenge">
    <h3 className="flex items-center gap-2 font-bold"><ArrowLeftRight size={17} aria-hidden/>
      {kind === 'build' ? 'Cover for ' + lead.name : kind === 'reply' ? 'Your friend’s swap' : 'One swap challenge'}
    </h3>
    <p ref={marker} className="mt-1">
      {kind === 'build' ? (help.length ? 'Switch-ins by type only · ' + help.join(' · ') : 'Check the defense matrix for switch-ins.') :
        changed ? <><strong>{original[index].name} → {members[index].name}</strong><br/>
          Types hitting multiple teammates · {before.shared} → {after.shared}<br/>
          Uncovered types · {before.gaps.length} → {after.gaps.length}
          {!!newGaps.length && <><br/>Now exposed to {newGaps.join(', ')}.</>}
          {!!covered.length && <><br/>Now covered against {covered.join(', ')}.</>}</> :
          'Your friend sent these six. Which one would you replace? See what changes before replying.'}
    </p>
    {kind !== 'reply' && <>
      {kind === 'build' && <p className="mt-2">Ask a battle partner to change one teammate and send it back.</p>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {(kind === 'build' || changed) && <button type="button" className="tm-sample" onClick={copy}>
          <Copy size={15} aria-hidden/>{changed ? 'Copy my reply' : 'Copy challenge for a friend'}
        </button>}
        {kind === 'swap' && <button type="button" className={changed ? 'tm-try' : 'tm-sample'}
          onClick={() => {setSelecting(true); setStatus(''); action('pick');}}>
          {changed ? 'Try a different swap' : 'Swap one teammate'}
        </button>}
      </div>
      <p className="mt-3 text-xs">Anyone with the link can see the lineup{changed && ' and swap'}. Moves stay private.</p>
      <span role="status" className="block font-semibold">{status}</span>
      {link && <input className="mt-2 w-full rounded border p-2" aria-label="Swap link" readOnly value={link} onFocus={e=>e.target.select()}/>}
    </>}
    {selecting && <RosterPicker index={changed ? index : 1} members={original} close={()=>setSelecting(false)}
      pick={(slot,id) => {
        const next = findPokemon(id);
        if (!next || original[slot].id === id || !uniqueTeam(original.map((p,i)=>i===slot ? next : p))) {
          setStatus('Pick a different Pokémon that is not already on this team.');
          return;
        }
        action('swap');
        swap(slot,id);
      }}/>}
  </section>;
}
