import { expect, test } from '@playwright/test';
import typePageCopy from '../../lib/typePageCopy.json';
import attackChart from '../../data/typeChart.json';

const path = '/type-coverage-calculator';

// The production build contains advertising and analytics. Keep local checks local.
test.beforeEach(async ({ context }) => {
  await context.route('https://**/*', route => route.abort());
});

test('groups each defender once by the best of the selected moves', async ({ page }) => {
  await page.goto(path);
  await expect(page).toHaveTitle('Pokemon Type Coverage Calculator — Team Weakness Checker');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pokemon Type Coverage Calculator');
  await page.getByRole('radio', { name: 'Check my moves' }).check();

  const move = (name: string) => page.getByRole('checkbox', { name, exact: true });
  const group = (name: string) => page.getByRole('region', { name, exact: true });
  await expect(move('Normal')).not.toBeChecked();
  await expect(group('Neutral')).toHaveCount(0);
  await move('Normal').check();
  await expect(group('No effect').getByRole('listitem')).toHaveText(['Ghost']);
  await expect(group('Resisted').getByRole('listitem')).toHaveText(['Rock', 'Steel']);
  await move('Dark').check();
  await expect(group('Super effective').getByRole('listitem')).toHaveText(['Psychic', 'Ghost']);
  await expect(group('No effect').getByRole('listitem')).toHaveCount(0);
  await move('Fire').check();
  await move('Water').check();
  await expect(move('Grass')).toBeDisabled();
  // All four result lists together must partition the 18 single-type defenders.
  const names = await group('Super effective').or(group('Neutral')).or(group('Resisted')).or(group('No effect'))
    .getByRole('listitem').allTextContents();
  expect(names.map(name => name.toLowerCase()).sort()).toEqual(Object.keys(attackChart).sort());

  await move('Water').uncheck();
  await expect(move('Grass')).toBeEnabled();
  await move('Fire').uncheck();
  await move('Dark').uncheck();
  await move('Normal').uncheck();
  await expect(group('Super effective')).toHaveCount(0);
});

test('preserves both modes and round-trips an existing defensive team share link', async ({ page }) => {
  await page.goto(path + '?type1=water&type2=ground');
  const defense = page.getByRole('radio', { name: 'Check my team' });
  const offense = page.getByRole('radio', { name: 'Check my moves' });
  await expect(defense).toBeChecked();
  await expect(page.getByLabel('Member 1 primary type')).toHaveValue('water');
  await expect(page.getByLabel('Member 1 secondary type')).toHaveValue('ground');
  await expect(page.getByLabel('Member 2 primary type')).toHaveValue('');
  await expect(page.getByLabel('Member 3 primary type')).toHaveValue('');
  await page.getByLabel('Member 1 Pokémon name').fill('Charizard');
  await page.getByLabel('Member 2 Pokémon name').fill('Swampert');
  await page.getByLabel('Member 3 Pokémon name').fill('Klefki');
  await expect(page.getByLabel('Member 1 primary type')).toHaveValue('fire');
  await page.getByLabel('Member 4 Pokémon name').fill('Pikachu');
  await page.getByLabel('Member 5 Pokémon name').fill('Gengar');
  await page.getByLabel('Member 6 Pokémon name').fill('Dragonite');
  const baseline = await page.getByRole('table').innerText();

  await offense.check();
  await page.getByRole('checkbox', { name: 'Dark', exact: true }).check();
  await defense.check();
  await expect(page.getByRole('table')).toHaveText(baseline, { useInnerText: true });
  await expect(page.getByLabel('Member 1 Pokémon name')).toHaveValue('Charizard');
  await offense.check();
  await expect(page.getByRole('checkbox', { name: 'Dark', exact: true })).toBeChecked();
  await defense.check();

  await page.getByRole('button', { name: 'Copy team link' }).click();
  const shared = new URL(await page.getByRole('textbox', { name: 'Team share link' }).inputValue());
  expect(shared.pathname).toBe('/pokemon/team-calculator');
  expect(shared.hash).toContain('klefki');
  await page.goto(shared.href);
  await expect(page.getByLabel('Member 1 Pokémon name')).toHaveValue('Charizard');
  await expect(page.getByLabel('Member 3 Pokémon name')).toHaveValue('Klefki');
  await expect(page.getByLabel('Member 6 Pokémon name')).toHaveValue('Dragonite');
  await expect(page.getByRole('table')).toHaveText(baseline, { useInnerText: true });
});

test('suggested moves add only new super-effective hits and stop at four', async ({ page }) => {
  await page.goto(path);
  await page.getByRole('radio', { name: 'Check my moves' }).check();
  const options = page.getByRole('region', { name: 'Suggested moves' });
  await expect(options).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Normal', exact: true }).check();
  await expect(page.getByText('Super effective against 0 of 18 single types')).toBeVisible();
  await options.getByRole('button', { name: /Add Fighting · \+5/ }).click();
  await expect(page.getByText('Super effective against 5 of 18 single types')).toBeVisible();
  await expect(options.getByRole('button', { name: /Add Fighting/ })).toHaveCount(0);
  await expect(options.getByRole('button', { name: /Add Ground · \+5/ })).toHaveCount(0);
  await options.getByRole('button').first().click();
  await options.getByRole('button').first().click();
  await expect(options).toHaveCount(0);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('partners explain uncovered threats and disappear when all slots are used', async ({ page }) => {
  await page.goto('/pokemon/team-calculator');
  const suggestions = page.getByRole('region', { name: 'Partner suggestions' });
  await page.getByRole('button', { name: 'Clear team' }).click();
  await expect(suggestions).toHaveCount(0);
  await page.getByLabel('Member 1 primary type').selectOption('normal');
  await expect(suggestions.getByRole('listitem')).toHaveCount(3);
  await expect(suggestions.getByRole('listitem').first()).toContainText('Covers Fighting');
  await expect(suggestions.getByRole('listitem').first()).toContainText('Watch for');
  await page.getByLabel('Member 2 primary type').selectOption('ghost');
  await expect(suggestions.getByRole('listitem')).not.toContainText(['Covers Fighting']);
  for (let i = 2; i <= 6; i++) {
    await page.getByLabel('Member ' + i + ' primary type').selectOption('normal');
  }
  await expect(suggestions).toHaveCount(0);
});

for (const type of ['dark', 'bug', 'fighting'] as const) {
  test(`${type} uses its search copy without changing the social card`, async ({ page }) => {
    const copy = typePageCopy[type];
    await page.goto(`/types/${type}`);
    await expect(page).toHaveTitle(copy.metadataTitle);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', copy.metadataDescription);
    await expect(page.locator('h1')).toHaveText(copy.heading);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', copy.title);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', copy.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.typematchup.org/types/${type}`);
  });
}

test('the default is a blank move picker and examples are opt-in', async ({ page }) => {
  await page.goto(path);
  await expect(page.getByRole('radio', { name: 'Check my moves' })).toBeChecked();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Try Ice + Electric' }).click();
  await expect(page.getByRole('region', { name: 'Dual-type coverage' })).toContainText('62 of 153');
  await page.getByRole('radio', { name: 'Check my team' }).check();
  await expect(page.getByLabel('Member 1 Pokémon name')).toHaveValue('');
  await page.getByRole('button', { name: 'Try an example team' }).click();
  await expect(page.getByLabel('Member 1 Pokémon name')).toHaveValue('Charizard');
  await page.getByRole('button', { name: 'Clear team' }).click();
  await page.getByLabel('Member 1 Pokémon name').fill('Pikachu');
  await expect(page.getByText(/1 of 1 weak to Ground/)).toBeVisible();
  await page.getByRole('radio', { name: 'Check my moves' }).check();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear moves' }).click();
  await expect(page.getByRole('region', { name: 'Dual-type coverage' })).toHaveCount(0);
});

test('a valid shared team beats a query preset and malformed links leave the picker open', async ({ page }) => {
  await page.goto(path + '?type1=fire#team=water.ground.,,,,,');
  await expect(page.getByRole('radio', { name: 'Check my team' })).toBeChecked();
  await expect(page.getByLabel('Member 1 primary type')).toHaveValue('water');
  await expect(page.getByLabel('Member 2 primary type')).toHaveValue('');
  await page.goto(path + '?type1=bad#team=bad');
  await expect(page.getByRole('radio', { name: 'Check my moves' })).toBeChecked();
});

test('the Ice and Electric example compares a third type without editing player choices', async ({ page }) => {
  await page.goto(path);
  const example = page.getByRole('region', { name: 'Ice and Electric example' });
  const fire = page.getByRole('checkbox', { name: 'Fire', exact: true });
  await fire.check();
  for (const [choice, count, steel, water] of [
    ['Ground', '112', '4×', '1×'], ['Grass', '73', '½×', '4×'], ['None', '62', '½×', '1×'],
  ]) {
    const button = example.getByRole('button', { name: choice, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(example).toContainText(count + ' of 153');
    await expect(example).toContainText('Electric/Steel' + steel);
    await expect(example).toContainText('Water/Ground' + water);
    await expect(fire).toBeChecked();
    await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(1);
  }
  await example.getByRole('link', { name: /Check your own/ }).click();
  await expect(page.locator('#coverage-tool')).toBeInViewport();
});

test('the comparison uses the theme foreground for inactive options and results', async ({ page }) => {
  await page.goto(path);
  const example = page.getByRole('region', { name: 'Ice and Electric example' });
  for (const theme of ['light', 'dark']) {
    await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
    const ink = await page.locator('body').evaluate(el => getComputedStyle(el).color);
    await expect(example.getByRole('button', { name: 'Grass' })).toHaveCSS('color', ink);
    await expect(example.getByText('62 of 153')).toHaveCSS('color', ink);
    await expect(example.getByText('½×', { exact: true })).toHaveCSS('color', ink);
  }
});
