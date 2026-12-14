import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
});

test('type selection updates weaknesses and survives a shared URL', async ({ page }) => {
  await page.goto('/');
  const choice = page.getByRole('region', { name: 'Select defending types' });
  const select = (name: string) => choice.getByRole('button', { name, exact: true });
  const quad = page.locator('.tm-factor.danger');
  await expect(quad).toContainText('Rock');
  await select('Water').click();
  await expect(select('Water')).toBeDisabled();
  await select('Ground').click();
  await expect(quad).toContainText('Grass');
  await expect(page).toHaveURL(/type1=water&type2=ground/);
  await page.reload();
  await expect(quad).toContainText('Grass');
  await page.locator('.tm-neutral summary').click();
  await expect(page.locator('.tm-neutral div')).toBeVisible();
  await select('Water').click();
  await expect(select('Ground')).toBeDisabled();
  await select('Reset').click();
  await expect(quad).toContainText('Rock');
});

test('theme preference persists and navigation supports escape', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Toggle light and dark theme').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const more = page.getByLabel('More tools and navigation');
  await more.click();
  await expect(page.locator('#tm-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
  await expect(page.locator('#tm-menu')).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
