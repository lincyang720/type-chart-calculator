export const measurementId = 'G-37RP6M77TC';
const disableKey = `ga-disable-${measurementId}` as const;
export const cmpActive = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_ADSENSE_CMP_READY === 'true';
export const standaloneKey = 'typematchup-analytics-consent';
// Separate, purpose-specific preference. Never reuse a standalone grant.
export const optionalKey = 'tm-ga4-optional-v1';
export type Choice = 'accepted' | 'rejected';
export const lifetime = 180 * 24 * 60 * 60 * 1000;

type AnalyticsWindow = Window & {
  googlefc?: {
    callbackQueue?: { push: (callback: Record<string, () => void>) => unknown };
    getGoogleConsentModeValues?: () => { analyticsStoragePurposeConsentStatus: number };
  };
  gtag?: (...args: unknown[]) => void;
  [disableKey]?: boolean;
};

export function consentStatus() {
  try {
    return (window as AnalyticsWindow).googlefc?.getGoogleConsentModeValues?.()?.analyticsStoragePurposeConsentStatus;
  } catch { return undefined; }
}

export function optionalAvailable(status = consentStatus()) {
  return status === 3 && !(navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl &&
    navigator.doNotTrack !== '1';
}

export function preference(): {choice: Choice | null; expires: number; writable: boolean} {
  const empty = {choice: null, expires: 0, writable: true};
  try {
    const raw = localStorage.getItem(optionalKey);
    if (!raw) return empty;
    const saved = JSON.parse(raw);
    if ((saved?.choice === 'accepted' || saved?.choice === 'rejected') &&
        Number.isSafeInteger(saved.expires) && saved.expires > Date.now() && saved.expires <= Date.now() + lifetime) {
      return {...empty, choice: saved.choice, expires: saved.expires};
    }
    return empty;
  } catch { return {...empty, writable: false}; }
}

export function mayMeasure() {
  try {
    if (!cmpActive) return localStorage.getItem(standaloneKey) === 'accepted';
    const status = consentStatus();
    return status === 1 || (optionalAvailable(status) && preference().choice === 'accepted');
  } catch { return false; }
}

// Check again at dispatch. A loaded script alone is never permission.
export function sender() {
  const win = window as AnalyticsWindow;
  if (!win[disableKey] && document.getElementById('google-analytics-script') &&
      typeof win.gtag === 'function' && mayMeasure()) return win.gtag;
}

export function disableAnalytics() {
  (window as AnalyticsWindow)[disableKey] = true;
}
