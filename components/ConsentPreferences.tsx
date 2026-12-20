'use client';

import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/next';
import {
  cmpActive as ADSENSE_ACTIVE, measurementId as GA4_MEASUREMENT_ID, standaloneKey as STORAGE_KEY,
  optionalKey, preference, lifetime, mayMeasure, consentStatus, optionalAvailable, disableAnalytics, type Choice,
} from '@/lib/analyticsConsent';

type Consent = Choice | null;
type GoogleFc = {callbackQueue?: { push: (callback: Record<string, () => void>) => unknown }};

function GoogleAnalyticsLoader({ includeVercel }: { includeVercel: boolean }) {
  useEffect(() => {
    if (!mayMeasure()) return;
    const analyticsWindow = window as typeof window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };

    // A previous local rejection may have set this flag before CMP was enabled.
    delete (window as unknown as Record<string, unknown>)[`ga-disable-${GA4_MEASUREMENT_ID}`];

    if (document.getElementById('google-analytics-script')) return;
    analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
    analyticsWindow.gtag = analyticsWindow.gtag || function gtag() {
      analyticsWindow.dataLayer?.push(arguments);
    };
    // Do not send consent updates here. Google CMP owns those signals.
    analyticsWindow.gtag('js', new Date());
    analyticsWindow.gtag('config', GA4_MEASUREMENT_ID);

    const script = document.createElement('script');
    script.id = 'google-analytics-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }, []);

  // Vercel Analytics has its own tracking mechanism, not covered by Google's
  // consent mode. Keep it off when relying on the Google CMP to prevent
  // inadvertent collection after a CMP rejection or revocation.
  return includeVercel ? (
    <Analytics
      beforeSend={(event) => (
        window.localStorage.getItem(STORAGE_KEY) === 'accepted' ? event : null
      )}
    />
  ) : null;
}

function CmpControlledAnalytics() {
  const [allowed, setAllowed] = useState(false);
  const [offer, setOffer] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let active = true;
    let ready = false;
    let timer: number | undefined;
    const sync = () => {
      if (!active || !ready) return;
      window.clearTimeout(timer);
      const status = consentStatus();
      const local = optionalAvailable(status);
      if (status === 2 || (status === 3 && !local)) {
        // A later denial or browser opt-out must not leave a dormant grant.
        try { localStorage.removeItem(optionalKey); } catch { /* storage blocked */ }
      }
      const saved = local ? preference() : null;
      setOffer(!!saved?.writable);
      setChoice(saved?.choice ?? null);
      const enable = mayMeasure();
      if (!enable) disableAnalytics();
      setAllowed(enable);
      if (saved?.expires) {
        timer = window.setTimeout(sync, Math.min(2_000_000_000, Math.max(1, saved.expires - Date.now())));
      }
    };
    const win = window as typeof window & {googlefc?: GoogleFc};
    try {
      const fc: GoogleFc = win.googlefc ??= {};
      const queue = fc.callbackQueue ??= [] as Record<string, () => void>[];
      queue.push({ CONSENT_MODE_DATA_READY: () => { ready = true; sync(); } });
    } catch { disableAnalytics(); }
    const onStorage = (e: StorageEvent) => {
      if (e.key === optionalKey || e.key === null) sync();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('tm-analytics-choice', sync);
    window.addEventListener('pageshow', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('tm-analytics-choice', sync);
      window.removeEventListener('pageshow', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  const choose = (next: Choice) => {
    if (!optionalAvailable()) {
      window.dispatchEvent(new Event('tm-analytics-choice'));
      return;
    }
    if (next === 'rejected') disableAnalytics();
    try {
      if (next === 'rejected') localStorage.removeItem(optionalKey);
      localStorage.setItem(optionalKey, JSON.stringify({choice: next, expires: Date.now() + lifetime}));
      setFailed(false);
      setEditing(false);
      window.dispatchEvent(new Event('tm-analytics-choice'));
    } catch {
      disableAnalytics();
      setAllowed(false);
      setFailed(true);
    }
  };

  return <>
    {allowed && <GoogleAnalyticsLoader includeVercel={false} />}
    {offer && (
      <section aria-label="Optional analytics" className="mx-auto mt-8 max-w-3xl px-4">
        {failed ? (
          <p role="alert">Google Analytics is off for this page. Your preference could not be saved. Check your browser storage settings.</p>
        ) : choice && !editing ? (
          <div className="flex flex-wrap items-center justify-center gap-x-3 text-sm">
            <span role="status">Google Analytics is {choice === 'accepted' ? 'on' : 'off'}.</span>
            <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => setEditing(true)}>Change analytics choice</button>
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 text-[var(--ink)]">
            <h2 className="text-lg font-semibold">Help improve the calculators?</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text)]">Google Analytics uses cookies to measure visits and tool use. All tools work either way. We remember your choice for 180 days. Change it here anytime. <a className="text-[var(--link)] underline underline-offset-2" href="/privacy">Privacy policy</a></p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {(['rejected', 'accepted'] as const).map(value => (
                <button key={value} type="button" onClick={() => choose(value)}
                  className="min-h-11 rounded-lg border border-[var(--muted)] px-3 py-2 text-sm font-semibold hover:bg-[var(--raised)]">
                  {value === 'accepted' ? 'Allow Google Analytics' : 'Decline Google Analytics'}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    )}
  </>;
}

function StandaloneAnalyticsConsent() {
  const [consent, setConsent] = useState<Consent>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    setConsent(saved === 'accepted' || saved === 'rejected' ? saved : null);
    setShowPrompt(saved !== 'accepted' && saved !== 'rejected');

    const open = () => setShowPrompt(true);
    window.addEventListener('open-consent-preferences', open);
    return () => window.removeEventListener('open-consent-preferences', open);
  }, []);

  useEffect(() => {
    if (consent === 'rejected') {
      (window as unknown as Record<string, unknown>)[`ga-disable-${GA4_MEASUREMENT_ID}`] = true;
      // When the standalone choice is rejected, disable GA4 collection.
      // Do not update Google Consent Mode; the independent CMP owns it.
    } else if (consent === 'accepted') {
      delete (window as unknown as Record<string, unknown>)[`ga-disable-${GA4_MEASUREMENT_ID}`];
    }
  }, [consent]);

  const choose = (value: Exclude<Consent, null>) => {
    window.localStorage.setItem(STORAGE_KEY, value);
    setConsent(value);
    setShowPrompt(false);
  };

  return (
    <>
      {consent === 'accepted' && <GoogleAnalyticsLoader includeVercel />}
      {showPrompt && (
        <section
          className="fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-3xl rounded-xl border border-gray-300 bg-white p-5 shadow-2xl"
          aria-label="Privacy choices"
          role="dialog"
          aria-live="polite"
        >
          <h2 className="text-lg font-bold text-gray-900">Your privacy choices</h2>
          <p className="mt-2 text-sm text-gray-700">
            We use optional analytics to understand which tools are useful. You can accept or reject
            analytics; the calculators work either way. Advertising is disabled on this deployment.
            See our <a href="/privacy" className="text-blue-700 underline">Privacy Policy</a>.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => choose('accepted')} className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800">Accept analytics</button>
            <button type="button" onClick={() => choose('rejected')} className="rounded-lg border border-gray-400 bg-white px-5 py-2 text-sm font-semibold text-gray-900 hover:bg-gray-100">Reject analytics</button>
          </div>
        </section>
      )}
    </>
  );
}

export default function ConsentPreferences() {
  return ADSENSE_ACTIVE ? <CmpControlledAnalytics /> : <StandaloneAnalyticsConsent />;
}
