import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
});

test('one tap changes the defense and transfers one member, with no sample slots', async ({ page }) => {
  await page.goto('/types/steel?ref=old#type-calculator', { waitUntil: 'networkidle' });
  const panel = page.locator('#type-calculator');
  const select = panel.getByLabel('Second type on the defender');
  const team = panel.getByRole('link', { name: 'Check team weaknesses' });
  await expect(team).toHaveAttribute('href', '/pokemon/team-calculator?type1=steel');
  await expect(select.locator('option')).toHaveCount(18);
  await panel.getByRole('button', { name: 'Fire', exact: true }).click();
  await expect(panel.locator('[data-hit="4"]').first()).toContainText('Ground');
  await expect(panel).toContainText('Fire drops from 2× to 1×');
  await expect(team).toBeInViewport();
  await team.click();
  await expect(page.getByLabel('Member 1 primary type')).toHaveValue('steel');
  await expect(page.getByLabel('Member 1 secondary type')).toHaveValue('fire');
  for (let n = 2; n <= 6; n++) await expect(page.getByLabel('Member ' + n + ' primary type')).toHaveValue('');
  await page.goBack();
  await expect(select).toHaveValue('fire');
  await page.reload();
  await expect(select).toHaveValue('fire');
  await panel.getByRole('button', { name: 'Reset' }).click();
  await expect(page).toHaveURL(/steel\?ref=old#type-calculator$/);
  await expect(panel).toContainText('No 4× weakness');
  await expect(team).toHaveAttribute('href', '/pokemon/team-calculator?type1=steel');
});

test('ignore duplicate and invalid types, preserve immunity and full chart', async ({ page }) => {
  for (const second of ['ghost', 'invalid']) {
    await page.goto('/types/ghost?second=' + second, { waitUntil: 'networkidle' });
    const panel = page.locator('#type-calculator');
    const select = panel.locator('select');
    await expect(select).toHaveValue('');
    await select.selectOption('normal');
    await expect(panel).toContainText('No 4× weakness');
    await expect(panel).toContainText('Ghost drops from 2× to 0×');
    await panel.locator('summary').click();
    await expect(panel.locator('li')).toHaveCount(18);
    await expect(panel.getByText(/Check abilities/)).toHaveAttribute('href', '/calculator?type1=ghost&type2=normal');
    await panel.getByRole('button', { name: 'Normal', exact: true }).click();
    await expect(select).toHaveValue('');
  }
});

test('prefills are silent and manual result, visibility and handoff are distinct', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('typematchup-analytics-consent', 'accepted');
    (window as any).googlefc = {
      callbackQueue: { push: (c: any) => c.CONSENT_MODE_DATA_READY?.() },
      getGoogleConsentModeValues: () => ({analyticsStoragePurposeConsentStatus: 1}),
    };
  });
  const events = () => page.evaluate(() => Array.from((window as any).dataLayer ?? [], (i: any) => i[1])
    .filter(name => String(name).startsWith('type_pair_')));
  await page.goto('/types/water?second=steel', { waitUntil: 'networkidle' });
  const panel = page.locator('#type-calculator');
  await expect(panel.locator('select')).toHaveValue('steel');
  expect(await events()).toEqual([]);
  await panel.locator('select').selectOption('ground');
  await expect.poll(events).toEqual(['type_pair_result', 'type_pair_visible']);
  await panel.getByRole('link', { name: 'Check team weaknesses' }).evaluate(a => {
    a.addEventListener('click', e => e.preventDefault(), {once: true});
  });
  await panel.getByRole('link', { name: 'Check team weaknesses' }).click();
  await expect.poll(events).toContain('type_pair_open_team');
  await page.evaluate(() => {
    localStorage.setItem('typematchup-analytics-consent', 'rejected');
    (window as any)['ga-disable-G-37RP6M77TC'] = true;
  });
  await panel.locator('select').selectOption('fire');
  await expect(panel.locator('h3')).toContainText('Water/Fire');
  expect(await events()).not.toContain('type_pair_refine');
});
