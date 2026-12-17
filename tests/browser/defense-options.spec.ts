import { test, expect } from '@playwright/test';
import { defenseBreakdown } from '../../lib/defenseOptions';
import { calculateMultiplier } from '../../lib/typeCalculations';
import type { TypeId } from '../../lib/types';
import chart from '../../data/defensiveTypeChart.json';

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
});

test('the original 18 singles and 153 pairs retain all 18 unmodified attack values', () => {
  const ids = Object.keys(chart) as TypeId[];
  for (const [i, first] of ids.entries()) {
    for (const second of ['', ...ids.slice(i+1)] as const) {
      const rows = defenseBreakdown(ids, first, second, '');
      expect(rows.map(r => r.total)).toEqual(ids.map(id => calculateMultiplier(id, second ? [first, second] : [first])));
    }
  }
});

for (const path of ['/', '/calculator']) {
  test(path + ' uses the same defensive factors in results, details and shared links', async ({ page }) => {
    await page.goto(path + '?type1=steel&type2=fairy');
    const ability = page.locator('.tm-defense-options select').first();
    const tera = page.locator('.tm-defense-options select').last();
    const row = (tone: string) => page.locator('.tm-factor.' + tone);
    await expect(row('warn')).toContainText('Ground');
    await ability.selectOption('levitate');
    await expect(row('immune')).toContainText('Ground');
    await expect(row('warn')).not.toContainText('Ground');
    await tera.selectOption('electric');
    await expect(row('warn')).toContainText('None');
    await expect(page.locator('.tm-versus')).toContainText('No weaknesses');
    await expect(page.locator('.tm-versus')).not.toContainText('Steel');
    await expect(page).toHaveURL(/ability=levitate&tera=electric/);
    await page.reload();
    await expect(tera).toHaveValue('electric');
    await expect(ability).toHaveValue('levitate');
    await page.getByText('Show multiplier calculations').click();
    const table = page.locator('.tm-detail table');
    await expect(table.locator('tbody tr')).toHaveCount(18);
    await expect(table.locator('tbody tr').filter({hasText:'Ground'}).locator('td')).toHaveText(['2×','0×','0×']);
    await page.getByRole('button', {name:'Reset', exact:true}).first().click();
    await expect(tera).toHaveValue('');
    await expect(ability).toHaveValue('');
    await expect(page).not.toHaveURL(/ability=|tera=/);
    await expect(row('danger')).toContainText('Rock');
    await tera.selectOption('water');
    await expect(row('danger')).not.toContainText('Rock');
    await expect(page.locator('.tm-neutral')).toContainText('Rock');
    await ability.selectOption('flash-fire');
    await expect(row('immune')).toContainText('Fire');
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('rare eighth damage, invalid input, and Heatproof canceling a Fire weakness', async ({page}) => {
  await page.goto('/calculator?type1=water&type2=dragon&ability=constructor&tera=stellar');
  await expect(page.locator('.tm-factor.best')).toContainText('Fire');
  await expect(page.locator('.tm-defense-options select').first()).toHaveValue('');
  await page.locator('.tm-defense-options select').first().selectOption('thick-fat');
  await expect(page.locator('.tm-factor').filter({hasText:'⅛×'})).toContainText('Fire');
  await page.locator('.tm-defense-options select').last().selectOption('steel');
  await page.locator('.tm-defense-options select').first().selectOption('heatproof');
  await expect(page.locator('.tm-neutral')).toContainText('Fire');
  await expect(page.locator('.tm-factor.warn')).not.toContainText('Fire');
  await expect(page).toHaveTitle('Pokémon Dual Type Calculator – Gen 9 Abilities & Tera');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.typematchup.org/calculator');
});

test('on phones a popular pair leads straight to the full chart', async ({page}) => {
  await page.setViewportSize({width: 360, height: 740});
  await page.goto('/calculator?type1=steel');
  await expect(page.locator('.tm-immediate')).toContainText('Steel');
  await page.getByLabel('Popular pairs').selectOption({label:'Water/Ground'});
  await expect(page.locator('.tm-immediate')).toContainText('Grass');
  await page.getByRole('link',{name:'Full chart',exact:true}).click();
  await expect(page.locator('#damage-taken .tm-factor.danger')).toBeInViewport();
  await expect(page.locator('#damage-taken .tm-factor.danger')).toContainText('Grass');
});
