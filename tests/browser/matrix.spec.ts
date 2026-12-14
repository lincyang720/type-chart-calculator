import { expect, test } from '@playwright/test';
import attacks from '../../data/typeChart.json';

test('the full chart matches all 324 directional attack entries, reverses correctly, and fits print', async ({page}) => {
  await page.route('https://**/*', route => route.abort());
  await page.goto('/pokemon/type-chart');
  const chart = page.getByRole('table', { name: /Defenders in rows/ });
  const columns = (await chart.locator('thead th').allTextContents()).slice(1);
  const rows = await chart.locator('tbody tr').evaluateAll(trs => trs.map(tr => [...tr.children].map(cell => cell.textContent!)));
  expect(new Set(columns).size).toBe(18);
  expect(new Set(rows.map(row => row[0])).size).toBe(18);
  for (const [defender, ...cells] of rows) {
    expect(cells).toEqual(columns.map(name => {
      const chartRow = attacks[name.toLowerCase() as keyof typeof attacks];
      const type = defender.toLowerCase();
      return (chartRow.noEffect as string[]).includes(type) ? '0×'
        : (chartRow.notVeryEffective as string[]).includes(type) ? '½×'
        : (chartRow.superEffective as string[]).includes(type) ? '2×' : '1×';
    }));
  }
  await expect(page.locator('output')).toContainText('2×');
  await page.getByLabel('Swap attack and defense').click();
  await expect(page.locator('output')).toContainText('Water → Electric 1×');
  await page.getByRole('combobox', {name:'Attacking move'}).selectOption('dragon');
  await page.getByRole('combobox', {name:'Defending type'}).selectOption('fairy');
  await expect(page.locator('output')).toContainText('0×');
  await expect(chart.locator('td[data-selected=true]')).toBeInViewport();
  // Landscape Letter at 96 CSS px/in, allowing for the print margins.
  await page.setViewportSize({ width: 1008, height: 768 });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('output')).toBeHidden();
  expect(await chart.evaluate(t => t.scrollWidth <= t.parentElement!.clientWidth + 1)).toBeTruthy();
});
