import { useEffect, useRef } from 'react';
import { useToolUsage } from './useToolUsage';

type Marker = 'entry_visible' | 'invite_visible' | 'swap_visible' | 'reply_visible' | 'reply_open';

// Measure the visible stage independently of intentional builder edits.
export function useDraftUsage<T extends HTMLElement>(mode: Marker) {
  const marker = useRef<T>(null);
  const usage = useToolUsage('draft');
  useEffect(() => {
    const node = marker.current;
    if (!node || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (!document.hidden && entries[entries.length - 1].intersectionRatio >= 0.5) {
        usage.action(mode);
        observer.disconnect();
      }
    }, {threshold: 0.5});
    const watch = () => {
      observer.disconnect();
      if (!document.hidden) observer.observe(node);
    };
    watch();
    document.addEventListener('visibilitychange', watch);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', watch); };
  }, [mode]);

  return {marker, action: usage.action};
}
