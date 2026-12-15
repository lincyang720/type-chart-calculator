import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
});

test('find a pair from the chart, check a species, then carry exactly two partners into a team', async ({ page }) => {
  await page.goto('/dual-type-chart');
  await expect(page).toHaveTitle('Pokémon Dual Type Chart – 153 Combos & 4× Weaknesses');
  await expect(page.locator('h1')).toHaveText('Dual Type Chart');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.typematchup.org/dual-type-chart');
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', 'Dual Type Chart — All 153 Pokémon Combinations');
  }
  await page.getByLabel('Include type').selectOption('water');
  await expect(page.getByText(/Showing 17 of 153/)).toBeVisible();
  await page.getByLabel('Has a 4× weakness').check();
  await page.getByRole('button', { name: /Water\s*Ground/i }).click();
  const guide = page.getByRole('link', { name: 'Water/Ground weakness guide →' });
  await expect(guide).toHaveAttribute('href', '/types/water-ground');
  await guide.click();
  await expect(page).toHaveTitle(/Water Ground Weakness & All 9/);
  await expect(page.locator('main h1')).toHaveCount(1);
  await expect(page.locator('main button[aria-pressed]')).toHaveCount(10);
  await expect(page.getByRole('status')).toContainText('4×');
  const move = page.locator('#water-ground-attack');
  await move.selectOption('ice');
  await expect(page.getByRole('status')).toContainText('Base matchup · 1×');
  await move.selectOption('freeze-dry');
  await expect(page.getByRole('status')).toContainText('Base matchup · 4×');
  await move.selectOption('water');
  await page.getByRole('button', { name: 'Gastrodon', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Storm Drain');
  await page.getByRole('button', { name: 'Swampert', exact: true }).click();
  await expect(page.getByRole('status')).not.toContainText('Storm Drain');
  await page.getByRole('link', { name: /Try this pair/ }).click();
  await expect(page.getByLabel('Member 1 primary type')).toHaveValue('water');
  await expect(page.getByLabel('Member 2 primary type')).toHaveValue('flying');
  await expect(page.getByLabel('Member 2 secondary type')).toHaveValue('steel');
  await expect(page.getByLabel('Member 3 primary type')).toHaveValue('');
});

test('opening a calculator preset discards demo teammates', async ({ page }) => {
  await page.goto('/pokemon/team-calculator?type1=steel&type2=fairy');
  await expect(page.getByLabel('Member 1 primary type')).toHaveValue('steel');
  await expect(page.getByLabel('Member 1 secondary type')).toHaveValue('fairy');
  await expect(page.getByLabel('Member 2 primary type')).toHaveValue('');
  await expect(page.getByLabel('Member 3 primary type')).toHaveValue('');
});

test('each dual type occurs once and its strongest hit changes with the move set', async ({ page }) => {
  await page.goto('/type-coverage-calculator');
  await page.getByRole('radio', { name: 'Check my moves' }).check();
  const block = page.getByRole('region', { name: 'Dual-type coverage' });
  const move = (name: string) => page.getByRole('checkbox', { name, exact: true });
  await move('Electric').check();
  const pair = block.locator('a[href="/types/water-ground"]');
  await expect(pair).toHaveText(/0×/);
  await move('Ice').check();
  await expect(pair).toHaveText(/1×/);
  await move('Grass').check();
  await expect(pair).toHaveText(/4×/);
  const links = await block.locator('a').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
  expect(links).toHaveLength(153);
  expect(new Set(links).size).toBe(153);
  await block.locator('summary').filter({ hasText: 'Super effective' }).click();
  await expect(pair).toBeVisible();
  await move('Grass').uncheck();
  await move('Electric').uncheck();
  await move('Ice').uncheck();
  await expect(block).toHaveCount(0);
});
