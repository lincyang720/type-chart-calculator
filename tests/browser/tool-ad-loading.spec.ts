import { expect, test } from '@playwright/test';

// Exercise real production markup with synthetic scripts. Never contact ad networks.
for (const state of ['granted', 'late-granted', 'late-denied', 'unknown', 'denied', 'blocked'] as const) {
  test('tool navigation and script isolation with CMP ' + state, async ({ context, page }) => {
    const granted = state === 'granted' || state === 'late-granted';
    const scripts: string[] = [];
    await context.route('https://**/*', async route => {
      const { hostname } = new URL(route.request().url());
      scripts.push(hostname);
      if (hostname === 'pagead2.googlesyndication.com' && state !== 'blocked') {
        if (state.startsWith('late-')) await page.waitForFunction(() => {
          const cmp = (window as any).googlefc;
          return cmp?.callbackQueue?.length > 0;
        }, undefined, { timeout: 5000 });
        return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: 'application/javascript', body: `
          const pending = window.googlefc?.callbackQueue || [];
          window.googlefc = {
            callbackQueue: { push: c => c.CONSENT_MODE_DATA_READY?.() },
            getGoogleConsentModeValues: () => ({analyticsStoragePurposeConsentStatus: ${granted ? 1 : state === 'unknown' ? 0 : 2}})
          };
          for (const callback of pending) callback.CONSENT_MODE_DATA_READY?.();
        ` });
      }
      return route.abort();
    });
    await page.goto('/pokemon/team-calculator', { waitUntil: 'networkidle' });
    const count = (host: string) => scripts.filter(item => item === host).length;
    const loader = 'pagead2.googlesyndication.com';
    const analytics = 'www.googletagmanager.com';
    const pvuv = 'www.pvuv.ai';
    expect(count(loader)).toBe(1);
    expect(count(pvuv)).toBe(1);
    await expect.poll(() => count(analytics)).toBe(granted ? 1 : 0);
    await page.locator('main a[href="/type-coverage-calculator"]').first().click();
    await page.getByRole('checkbox', { name:'Ice', exact:true }).check();
    await expect(page.getByRole('region', {name:'Dual-type coverage'})).toBeVisible();
    await expect(page.locator('[data-tool-ad-preview], ins.adsbygoogle')).toHaveCount(0);
    expect(count(loader)).toBe(1);
    expect(count(pvuv)).toBe(1);
    await page.reload({ waitUntil: 'networkidle' });
    expect(count(loader)).toBe(2);
    expect(count(pvuv)).toBe(2);
    await expect.poll(() => count(analytics)).toBe(granted ? 2 : 0);
  });
}
