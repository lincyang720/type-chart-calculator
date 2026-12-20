// Source-level regression check; live Google CMP needs browser/geographic validation.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const consent = readFileSync('components/ConsentPreferences.tsx', 'utf8');
const footer = readFileSync('components/ConsentSettingsButton.tsx', 'utf8');
assert.match(consent, /ADSENSE_ACTIVE \? <CmpControlledAnalytics \/> : <StandaloneAnalyticsConsent \/>/);
assert.match(consent, /CONSENT_MODE_DATA_READY/);
const policy = readFileSync('lib/analyticsConsent.ts', 'utf8');
assert.match(policy, /analyticsStoragePurposeConsentStatus/);
assert.match(policy, /status === 1/);
assert.match(policy, /status === 3/);
assert.match(policy, /optionalAvailable\(status\) && preference\(\).choice === 'accepted'/);
assert.match(consent, /if \(!mayMeasure\(\)\) return/);
assert.match(consent, /if \(!enable\) disableAnalytics/);
assert.match(consent, /<GoogleAnalyticsLoader includeVercel=\{false\} \/>/);
assert.doesNotMatch(consent, /gtag\('consent', 'update', \{ analytics_storage: 'granted' \}\)/);
assert.match(footer, /showRevocationMessage/);
console.log('CMP consent integration source checks passed.');
