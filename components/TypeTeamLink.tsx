'use client';

import { ArrowRight } from 'lucide-react';
import { useDraftUsage } from '@/lib/useDraftUsage';

export default function TypeTeamLink({name}: {name: string}) {
  const usage = useDraftUsage<HTMLAnchorElement>('entry_visible');
  return <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blue-200 pt-4">
    <div>
      <strong>Who covers {name}’s weaknesses?</strong>
      <p className="text-sm text-gray-700">Get five teammates picked by defensive typing. Swap any of them.</p>
    </div>
    <a ref={usage.marker} href={'/team-builder#build=' + name.toLowerCase()} onClick={() => usage.action('start')}
       className="tm-sample text-center text-sm font-bold">
      Build around {name} <ArrowRight size={16} aria-hidden/>
    </a>
  </div>;
}
