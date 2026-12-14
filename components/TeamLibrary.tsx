'use client';

import { useEffect, useState } from 'react';
import { Bookmark, Link2 } from 'lucide-react';
import {packTeam,unpackTeam,type Snapshot} from '@/lib/teamSnapshot';
import {findPokemon} from '@/lib/teamRoster';

const key = 'tm.savedTeams.v1';
function readShelf():string[] {
  const shelf:unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (!Array.isArray(shelf)) throw Error();
  return shelf.filter((s):s is string=>!!unpackTeam(s));
}
type Props = {
  current:Snapshot;
  load:(s:Snapshot)=>void;
  action:(event:'save'|'share'|'restore')=>void;
};

export default function TeamLibrary({current,load,action}:Props){
  const [saved,setSaved] = useState<string[]>([]);
  const [status,setStatus] = useState('');
  const [link,setLink] = useState('');
  const [pending,setPending] = useState('');
  const code = packTeam(current);
  const active = current.team.some(Boolean);
  useEffect(()=>{
    function refresh(){try{setSaved(readShelf());}catch{setSaved([]);}}
    refresh();
    window.addEventListener('storage',refresh);
    return ()=>window.removeEventListener('storage',refresh);
  },[]);
  useEffect(()=>{setStatus('');setLink('');setPending('');},[code]);
  function store(remove?:string) {
    try {
      const shelf=readShelf();
      if (!remove && shelf.length>=10 && !shelf.includes(code)) {
        setStatus('Ten teams saved. Remove one to save another.');return;
      }
      const next=remove ? shelf.filter(s=>s!==remove) : [code,...shelf.filter(s=>s!==code)];
      localStorage.setItem(key,JSON.stringify(next));
      setSaved(next);setPending('');
      setStatus(remove?'Removed from this browser.':'Saved in this browser.');
      if(!remove)action('save');
    }catch{setStatus('Browser storage unavailable. Copy a team link instead.');}
  }
  async function share(){
    const url=location.origin+'/team-builder#squad='+encodeURIComponent(code);
    setLink(url);action('share');
    try{await navigator.clipboard.writeText(url);setStatus('Team link copied.');}
    catch{setStatus('Select the link below and copy it.');}
  }
  if (!active&&!saved.length) return null;
  return <div className="tm-library">
    {active && <>
      <div className="tm-tools">
        <button type="button" className="tm-try" disabled={saved.includes(code)} onClick={()=>store()}><Bookmark size={16}/>{saved.includes(code)?'Saved':'Save team'}</button>
        <button type="button" className="tm-try" onClick={share}><Link2 size={16}/>Copy team link</button>
      </div>
      <p>Save on this browser or share members and moves by link. Anyone with the link can open it.</p>
    </>}
    {status && <p role="status">{status}</p>}
    {link && <input type="text" aria-label="Team share link" readOnly value={link} onFocus={e=>e.currentTarget.select()}/>}
    {!!saved.length && <details>
      <summary>Saved teams ({saved.length})</summary>
      {saved.map(s=>{
        const item=unpackTeam(s)!;
        const names=item.team.flatMap(id=>id?[findPokemon(id)!.name]:[]).join(' · ');
        return <div key={s} className="tm-saved">
          <span>{names}<small>{item.sets.flat().filter(Boolean).length} moves</small></span>
          {pending==='remove'+s ? <>
            <button type="button" onClick={()=>store(s)}>Confirm removal</button>
            <button type="button" onClick={()=>setPending('')}>Cancel</button>
          </> : pending==='load'+s ? <>
            <button type="button" onClick={()=>{load(item);action('restore');}}>Replace current team</button>
            <button type="button" onClick={()=>setPending('')}>Cancel</button>
          </> : <>
            <button type="button" disabled={code===s} onClick={()=>{
              if(active&&!saved.includes(code)){setPending('load'+s);return;}
              load(item);action('restore');
            }}>{code===s?'Current':'Load'}</button>
            <button type="button" onClick={()=>setPending('remove'+s)}>Remove</button>
          </>}
        </div>;
      })}
    </details>}
  </div>;
}
