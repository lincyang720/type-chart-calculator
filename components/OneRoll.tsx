'use client';

import {useEffect, useRef, useState} from 'react';
import {Check, Copy, Dices, Share2, Star} from 'lucide-react';
import {randomDraft, type TeamPokemon} from '@/lib/teamRoster';
import {blankMoves} from '@/lib/teamOffense';
import {packTeam} from '@/lib/teamSnapshot';
import {useToolUsage} from '@/lib/useToolUsage';
import PartyIcon from './PartyIcon';
import './one-roll.css';

type Props = {
  members: TeamPokemon[];
  received: boolean;
  friendPick: TeamPokemon | null;
};

export default function OneRoll({members, received, friendPick}: Props) {
  const usage = useToolUsage('roll');
  const panel = useRef<HTMLElement>(null);
  const [draw, setDraw] = useState<TeamPokemon[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');
  const [native, setNative] = useState(false);
  const chosen = selected === null ? null : draw[selected];

  useEffect(() => {
    setNative(typeof navigator.share === 'function');
    if (!received) return;
    function record() {
      if (!document.hidden) usage.action(friendPick ? 'friend_open' : 'squad_open');
    }
    record();
    const observer = new MutationObserver(record);
    observer.observe(document.head, {childList: true});
    document.addEventListener('visibilitychange', record);
    return () => {observer.disconnect(); document.removeEventListener('visibilitychange', record);};
  }, [received, friendPick]);

  useEffect(() => {
    if (!draw.length || !panel.current) return;
    const first = panel.current.querySelector<HTMLButtonElement>('.roll-grid button');
    if (selected === null) first?.focus({preventScroll:true});
    const controls = panel.current.querySelector('.roll-buttons') ?? panel.current.querySelector('.roll-grid');
    if (controls && controls.getBoundingClientRect().bottom > window.innerHeight - 12) {
      panel.current.scrollIntoView({block:'start',behavior:'instant'});
    }
  }, [draw, selected]);

  function start() {
    if (draw.length) return;
    // The recipient gets one independent draw. Never replace the shared editor or its moves.
    setDraw(received ? randomDraft(Array(6).fill(null), Array(6).fill(true)) : members);
    usage.action(received ? 'draw' : 'start');
  }
  function choose(index: number) {
    setSelected(index);
    setStatus('');
    const code = packTeam({team: draw.map(p => p.id), sets: blankMoves()});
    setLink(location.origin + '/team-builder#squad=' + encodeURIComponent(code) + '&keep=' + (index + 1));
    usage.action(received ? 'reply_pick' : 'pick');
  }
  const invitation = friendPick
    ? `You kept ${friendPick.name}. I kept ${chosen?.name}! Here's my six:`
    : `I kept ${chosen?.name}. Roll six, pick one and send me your pick!`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(invitation + ' ' + link);
      setStatus(received ? 'Copied. Paste your pick into the chat where you got this link.' : 'Copied. Paste the challenge into your chat with your battle partner.');
      usage.action(received ? 'reply_copied' : 'copied');
    } catch {
      setStatus('Select and copy the challenge link below.');
      usage.action('manual_copy');
    }
  }
  async function share() {
    try {
      await navigator.share({title:'One Roll Challenge', text:invitation, url:link});
      usage.action(received ? 'reply_share' : 'share');
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError')) setStatus('Use the copy button or select the link below.');
    }
  }
  return <section ref={panel} className="roll-panel" aria-label="One Roll Challenge">
    <div className="roll-heading">
      <div><strong><Dices size={16} aria-hidden/> One Roll Challenge</strong>
        {friendPick && <div className="roll-friend"><PartyIcon id={friendPick.id}/>Your friend kept {friendPick.name}.</div>}
        <p>{draw.length ? 'Pick one to keep. Your team stays unchanged.' :
          received ? 'Draw your own six without replacing this team.' : 'Keep one of these six. Challenge a friend.'}</p>
      </div>
      {!draw.length && <button type="button" className="tm-try" onClick={start}>{received ? 'Roll my six' : 'Choose one'}</button>}
    </div>
    {draw.length > 0 && <>
      <div className="roll-grid">
        {draw.map((p,i) => <button type="button" key={p.id} aria-pressed={selected===i} onClick={()=>choose(i)}>
          <PartyIcon id={p.id}/><span>{p.name}</span>{selected===i && <Check size={16} aria-hidden/>}
        </button>)}
      </div>
      {chosen && <div className="roll-result" key={link}>
        <strong aria-live="polite"><Star size={15} aria-hidden/>{friendPick?.id===chosen.id ? 'You both kept ' : 'You kept '}{chosen.name}!</strong>
        <p className="roll-next">{received
          ? 'Send your pick back to the friend who invited you.'
          : 'Challenge your usual battle partner to roll six and pick one.'}</p>
        <div className="roll-buttons">
          <button type="button" className="tm-sample" onClick={copy}><Copy size={15} aria-hidden/>{received?'Copy my reply':'Copy challenge'}</button>
          {native && <button type="button" className="tm-try" onClick={share}><Share2 size={16} aria-hidden/>{received ? 'Send back' : 'Share'}</button>}
        </div>
        <p role="status">{status || 'Anyone with this link can see your six and your pick. No moves are included.'}</p>
        <input aria-label="Challenge link" readOnly value={link} onFocus={e=>e.currentTarget.select()}/>
      </div>}
    </>}
  </section>;
}
