'use client';

import {useEffect, useRef, useState} from 'react';
import {Check, Copy, Plus, Share2} from 'lucide-react';
import {findPokemon,speciesNumber} from '@/lib/teamRoster';
import PartyIcon from '@/components/PartyIcon';
import {useToolUsage} from '@/lib/useToolUsage';

// These IDs are public and stable. Do not reuse an ID for a different pick.
const featured = ['pikachu','gengar','jigglypuff','eevee','lapras','arcanine'];
const collection = [...featured,'venusaur','glaceon','lucario','garchomp','corviknight','espeon',
  'volcarona','tyranitar','mimikyu','dragonite','umbreon','metagross','sylveon','charizard'];
const idsByNumber = new Map(collection.map(id=>[String(speciesNumber(id)),id]));
const name = (id:string) => findPokemon(id)!.name;

function readEntry(hash:string) {
  const pair = hash.slice(6);
  if (hash.startsWith('#pair=') && featured.slice(0,3).includes(pair))
    return {source:'pair' as const, picks:[pair], friend:[]};
  const ids = hash.slice(4).split('.').map(n=>idsByNumber.get(n)??'');
  if (hash.startsWith('#v1=') && ids.length===3 && new Set(ids).size===3 && ids.every(id=>collection.includes(id)))
    return {source:'friend' as const, picks:[], friend:ids};
  const source = hash==='#guide' ? 'guide' : hash && hash!=='#picks' ? 'invalid' : 'direct';
  return {source,picks:[],friend:[]} as const;
}

function Trio({ids}: {ids:readonly string[]}) {
  return <div className="picks-trio">{ids.map(id=><span key={id}><PartyIcon id={id}/>{name(id)}</span>)}</div>;
}

export default function Picks() {
  const usage=useToolUsage('picks');
  const [entry,setEntry]=useState(()=>readEntry(''));
  const [mine,setMine]=useState<string[]>([]);
  const [done,setDone]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [link,setLink]=useState('');
  const [message,setMessage]=useState('');
  const [manualText,setManualText]=useState('');
  const [native,setNative]=useState(false);
  const gearLink=useRef<HTMLAnchorElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const friend: readonly string[]=entry.friend;
  const matches=mine.filter(id=>friend.includes(id));

  useEffect(()=>{
    function enter(){
      const data=readEntry(location.hash);
      setEntry(data);setMine([...data.picks]);setDone(false);setExpanded(false);
      setLink('');setMessage('');setManualText('');
    }
    enter();
    setNative(typeof navigator.share==='function');
    window.addEventListener('hashchange',enter);
    return ()=>window.removeEventListener('hashchange',enter);
  },[]);

  useEffect(()=>{
    const source=entry.source;
    if(source!=='friend' && source!=='pair' && source!=='guide') return;
    function record(){
      if(document.visibilityState==='visible') usage.action(source==='friend'?'friend_open':source==='pair'?'pair_open':'guide_open');
    }
    record();
    // The analytics loader may be inserted after hydration.
    const observer=new MutationObserver(record);
    observer.observe(document.head,{childList:true});
    document.addEventListener('visibilitychange',record);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',record);};
  },[entry]);

  // Keep the optional offer out of comparison replies and return trips from GO Gear.
  const offer = done && (entry.source==='guide' || entry.source==='direct') && mine.includes('pikachu')
    && Date.now() < Date.UTC(2028,0,1);
  useEffect(()=>{
    const link=gearLink.current;
    if(!offer || !link || !window.IntersectionObserver)return;
    const observer=new IntersectionObserver(entries=>{
      if(!document.hidden && entries[entries.length-1].intersectionRatio>=0.5){
        usage.action('gear_visible');
        observer.disconnect();
      }
    },{threshold:0.5});
    function watch(){
      observer.disconnect();
      if(!document.hidden)observer.observe(link!);
    }
    watch();
    document.addEventListener('visibilitychange',watch);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',watch);};
  },[offer]);

  function toggle(id:string) {
    usage.action('start');
    if(mine.includes(id))setMine(mine.filter(x=>x!==id));
    else if(mine.length<3)setMine([...mine,id]);
  }
  function show(result:boolean){
    if(result) {
      setLink(location.origin+'/picks#v1='+mine.map(speciesNumber).join('.'));
      usage.action(friend.length?'compare':'card');
    }
    setDone(result);setMessage('');setManualText('');
    requestAnimationFrame(()=>{heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:'start',behavior:'instant'});});
  }
  const prompt=friend.length
    ? `We matched ${matches.length} of 3! Here are my picks. Which one surprised you?`
    : 'Pick three Pokémon before you see mine. How many will we match? Send your card back!';
  async function invite(){
    const text=prompt+' '+link;
    try {
      await navigator.clipboard.writeText(text);
      setManualText('');
      setMessage(friend.length?'Reply copied. Paste it into your chat.':'Invitation copied. Paste it into your chat.');
      usage.action(friend.length?'reply_copied':'invite_copied');
    } catch {
      setManualText(text);
      setMessage('Select and copy the message below.');
      usage.action('manual_copy');
    }
  }
  async function copy(){
    setManualText('');
    try {await navigator.clipboard.writeText(link);setMessage('Card link copied. Send it to a friend.');usage.action('copied');}
    catch {setMessage('Select and copy your card link below.');usage.action('manual_copy');}
  }
  async function share(){
    try {await navigator.share({title:'TypeMatchup Picks',text:prompt,url:link});usage.action('share');if(friend.length)usage.action('reply_share');}
    catch(e){if(!(e instanceof Error && e.name==='AbortError'))setMessage('Use Copy card link instead.');}
  }
  return <section className="picks-panel" aria-label="Favorite Pokémon card">
    <div className="picks-head">
      <h2 tabIndex={-1} ref={heading}>{done ? (friend.length ? matches.length+' of 3 in common':'My three favorites') :
        (friend.length?'Pick before the reveal':'Pick your three')}</h2>
      {!done&&<strong role="status">{mine.length} / 3</strong>}
    </div>
    {!done ? <>
      {entry.source==='invalid' && <p role="alert">This card link is incomplete or invalid. You can still make a new card.</p>}
      <p>{friend.length?'Your friend’s picks stay hidden until you compare.':
        entry.source==='pair' && mine.length===1 && mine[0]===entry.picks[0] ? name(mine[0])+' is already selected. Pick two more.':
        mine.length===3?'Ready! Tap a selected favorite to change it.':'Tap a favorite to add it. Tap again to remove it.'}</p>
      <div className="picks-grid">
        {(expanded ? collection : [...featured,...collection.filter(id=>mine.includes(id)&&!featured.includes(id))]).map(id=>{
          const selected=mine.includes(id);
          return <button key={id} aria-pressed={selected} disabled={mine.length===3&&!selected} onClick={()=>toggle(id)}>
            <PartyIcon id={id}/><span>{name(id)}</span>
            {selected?<Check aria-hidden size={16}/>:<Plus aria-hidden size={16}/>}
          </button>;
        })}
      </div>
      <div className={expanded?'picks-actions picks-sticky':'picks-actions'}>
        <button className="tm-sample" disabled={mine.length!==3} onClick={()=>show(true)}>{friend.length?'Compare picks':'Make my card'}</button>
        {expanded ? <button className="tm-try" onClick={()=>{setExpanded(false);heading.current?.scrollIntoView({block:'start',behavior:'instant'});}}>Show fewer</button> :
          <button className="tm-try" onClick={()=>setExpanded(true)}>See all {collection.length}</button>}
      </div>
    </> : <>
      {friend.length>0&&<p>{matches.length?'Both picked '+matches.map(name).join(', ')+'.':'Six different favorites between you!'}</p>}
      <div className="picks-card">
        <div>TypeMatchup <b>Picks</b>　/　{friend.length?'YOU':'MY CARD'}</div>
        <Trio ids={mine}/>
        {friend.length>0&&<><div>YOUR FRIEND</div><Trio ids={friend}/></>}
      </div>
      <p>{friend.length?'Reply with your three picks and match count.':'Invite a friend to pick three before they see yours.'}</p>
      <div className="picks-actions">
        <button className="tm-sample" onClick={invite}><Copy aria-hidden size={16}/>{friend.length?'Copy reply':'Copy invite'}</button>
        <button className="tm-try" onClick={copy}><Copy aria-hidden size={16}/>Copy card link</button>
        {native&&<button className="tm-try" onClick={share}><Share2 aria-hidden size={16}/>Share</button>}
        <button className="tm-try" onClick={()=>show(false)}>Edit picks</button>
      </div>
      <p role="status">{message||'Anyone with this link can see your three picks.'}</p>
      {manualText&&<textarea aria-label="Message with card link" readOnly value={manualText} rows={4} onFocus={e=>e.currentTarget.select()}/>}
      <input aria-label="My card link" value={link} readOnly onFocus={e=>e.currentTarget.select()}/>
      {offer && <aside className="picks-gear" aria-label="TypeMatchup GO Gear">
        <small>TypeMatchup / GO Gear</small>
        <h3>Picked Pikachu? Match your GO avatar.</h3>
        <p>Find the official code for Pikachu Classic Clogs in Pokémon GO.</p>
        <a href="https://pokemongocrocs.com/?utm_source=typematchup&amp;utm_medium=referral&amp;utm_campaign=picks_gear#code-pikachu"
          target="_blank" rel="noopener" referrerPolicy="origin" ref={gearLink}
          onClick={()=>usage.action('gear_open')}>See the Pikachu code ↗</a>
        <p>Independent guide on pokemongocrocs.com. Your card stays open here.</p>
      </aside>}
    </>}
  </section>;
}
