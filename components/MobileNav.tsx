'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { siteNavItems } from '@/lib/siteNav';

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const location = usePathname();
  const bar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function outside(event: Event) {
      if (!bar.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
    }
    if (!open) return;
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function changeTheme() {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('tm-theme', html.dataset.theme); } catch { /* Preference is optional. */ }
  }
  const navLink = (item: typeof siteNavItems[number]) => {
    const active = location === item.href || (location === '/' && item.href === '/calculator');
    return <a key={item.href} href={item.href} onClick={() => setOpen(false)}
      aria-current={active ? 'page' : undefined}>{item.label}</a>;
  };
  return (
    <nav className="tm-nav" aria-label="Primary" ref={bar}>
      <a href="/" className="tm-brand"><img src="/favicon.svg" width={36} height={36} alt=""/>Type<span>Matchup</span></a>
      <div className="tm-links">{siteNavItems.filter(item => item.primary).map(navLink)}</div>
      <div className="tm-more">
        <button ref={toggle} type="button" aria-controls="tm-menu" aria-expanded={open} aria-label="More tools and navigation"
          onClick={() => setOpen(!open)}>
          <span>More <ChevronDown size={15}/></span>{open ? <X/> : <Menu/>}
        </button>
        <div id="tm-menu" hidden={!open}>
          <div className="tm-mobile-links">{siteNavItems.filter(item => item.primary).map(navLink)}</div>
          {siteNavItems.filter(item => !item.primary).map(navLink)}
        </div>
      </div>
      <button className="tm-theme" type="button" onClick={changeTheme} aria-label="Toggle light and dark theme">
        <Sun size={19}/><Moon size={19}/>
      </button>
    </nav>
  );
}
