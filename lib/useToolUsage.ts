'use client';

import { useEffect, useRef, useState } from 'react';

type Tool = 'type_pair' | 'draft' | 'roll' | 'picks' | 'matchup' | 'team' | 'builder' | 'defense' | 'moves' | 'dual' | 'matrix' | 'water_ground';
type Action = 'open_single_team' | 'gear_visible' | 'gear_open' | 'entry_visible' | 'reply_open' | 'invite_visible' | 'reply_visible' | 'swap_visible' | 'squad_open' | 'draw' | 'pick' | 'reply_pick' | 'reply_copied' | 'reply_share' | 'invite_copied' | 'pair_open' | 'guide_open' | 'friend_open' | 'start' | 'card' | 'copied' | 'manual_copy' | 'save' | 'restore' | 'draw_filter' | 'random_team' | 'random_fill' | 'shuffle' | 'keep' | 'undo_random' | 'quick_pick' | 'browse_pick' | 'sample' | 'auto_fill' | 'undo_fill' | 'attack_import' | 'try_move' | 'edit_move' | 'undo_move' | 'compare' | 'add_partner' | 'import' | 'print' | 'open_team' | 'open_guide' | 'add_suggestion' | 'share' | 'swap' | 'filter';
type Stage = 'report_open' | 'table_visible' | 'summary_visible' | 'result' | 'visible' | 'refine' | Action;
const destination = 'G-37RP6M77TC';
const cmpActive = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_ADSENSE_CMP_READY === 'true';

// Use only the existing analytics loader. A tag left behind after revocation is insufficient.
function sender() {
  try {
    const win = window as Window & {
      gtag?: (...args: unknown[]) => void;
      googlefc?: { getGoogleConsentModeValues?: () => { analyticsStoragePurposeConsentStatus: number } };
      'ga-disable-G-37RP6M77TC'?: boolean;
    };
    if (!document.getElementById('google-analytics-script') || win['ga-disable-G-37RP6M77TC']) return;
    const allowed = cmpActive
      ? win.googlefc?.getGoogleConsentModeValues?.().analyticsStoragePurposeConsentStatus === 1
      : localStorage.getItem('typematchup-analytics-consent') === 'accepted';
    if (allowed && typeof win.gtag === 'function') return win.gtag;
  } catch {
    // Unavailable storage or CMP must not block the calculator.
  }
}

export function useToolUsage(tool: Tool) {
  const sent = useRef(new Set<Stage>());
  const [revision, setRevision] = useState(0);
  const report = useRef<HTMLElement | null>(null);
  const summaryTarget = useRef<HTMLElement | null>(null);
  const firstWeakCount = useRef<HTMLTableCellElement | null>(null);
  const processed = useRef(0);
  const target = (node: HTMLElement | null) => { report.current = node; };

  // Event names encode the tool so standard GA event reports need no custom dimensions.
  function once(stage: Stage) {
    if (sent.current.has(stage)) return;
    const track = sender();
    if (!track) return;
    try {
      track('event', tool + '_' + stage, {
        send_to: destination,
        page_location: location.origin + location.pathname,
        page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      });
      sent.current.add(stage);
    } catch {
      // Tracking is optional.
    }
  }

  // Call only from deliberate edits. Never backfill an edit made without consent.
  function edited(valid = true) {
    if (valid && sender()) setRevision(n => n + 1);
    else setRevision(0);
  }

  useEffect(() => {
    const node = report.current;
    if (processed.current !== revision) {
      processed.current = revision;
      if (revision && node) once(sent.current.has('result') ? 'refine' : 'result');
    }
    if (!revision || !node) return;
    if (!sent.current.has('result') || sent.current.has('visible') || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= 0.5)) {
        if (document.visibilityState === 'visible') once('visible');
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [revision, tool]);

  useEffect(() => {
    if (tool !== 'defense' && tool !== 'team') return;
    // A narrow phone can crop most of the table. Measure its first weak count, not the entire row.
    const node = tool === 'team' ? firstWeakCount.current : summaryTarget.current;
    const stage = tool === 'team' ? 'table_visible' : 'summary_visible';
    if (!node || !revision || !sent.current.has('result') ||
        sent.current.has(stage) || !window.IntersectionObserver) return;
    let timer: number | undefined;
    const cancel = () => window.clearTimeout(timer);
    const observer = new IntersectionObserver(entries => {
      cancel();
      if (entries[entries.length - 1].intersectionRatio < 0.5 || document.hidden) return;
      timer = window.setTimeout(() => {
        if (!document.hidden && node.isConnected && node.getClientRects().length) once(stage);
        observer.disconnect();
      }, 1000);
    }, { threshold: 0.5 });
    const restart = () => {
      cancel();
      observer.disconnect();
      if (!document.hidden) observer.observe(node);
    };
    restart();
    document.addEventListener('visibilitychange', restart);
    return () => {
      cancel();
      observer.disconnect();
      document.removeEventListener('visibilitychange', restart);
    };
  }, [revision, tool]);

  function reportOpened() {
    if (tool === 'team' && revision && sent.current.has('result')) once('report_open');
  }

  return { edited, target, summaryTarget, firstWeakCount, reportOpened, action: (action: Action) => once(action) };
}
