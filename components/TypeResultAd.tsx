'use client';

import { useEffect, useRef } from 'react';

// The site-wide AdSense loader handles the CMP. Never reload the ad on a type edit.
export default function TypeResultAd() {
  const slot = useRef<HTMLModElement>(null);
  const requested = useRef(false);
  useEffect(() => {
    const node = slot.current;
    const container = node?.parentElement;
    if (!node || !container || requested.current) return;
    const loader = document.querySelector<HTMLScriptElement>('script[src^="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]');
    if (!loader || location.hostname !== 'www.typematchup.org' || !node.clientWidth) {
      container.hidden = true;
      return;
    }
    const onError = () => { container.hidden = true; };
    loader.addEventListener('error', onError);
    const win = window as Window & { adsbygoogle?: { push: (params: object) => unknown } };
    try {
      requested.current = true;
      (win.adsbygoogle ??= [] as object[]).push({});
    } catch {
      onError();
    }
    return () => loader.removeEventListener('error', onError);
  }, []);
  return (
    <aside aria-label="Advertisements"
      className="border-y border-gray-200 py-5 text-center text-xs text-gray-500 has-[ins[data-ad-status=unfilled]]:hidden">
      <span className="mb-2 block">Advertisements</span>
      <ins ref={slot} className="adsbygoogle" style={{ display: 'block', width: '100%', height: 90 }}
        data-ad-client="ca-pub-9200275562093244" data-ad-slot="1061728707" />
    </aside>
  );
}
