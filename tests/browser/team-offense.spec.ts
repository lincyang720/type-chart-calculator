import { expect, test } from '@playwright/test';
import { analyzeAttacks, attackType, lookupAttack, moveMultiplier } from '../../lib/teamOffense';
import { parseShowdown, findPokemon } from '../../lib/teamRoster';
import attackData from '../../data/teamMoves.json';
import chart from '../../data/typeChart.json';

const sample = 'Pikachu @ Light Ball\n- Thunderbolt\n- Volt Switch\n- Quick Attack\n- Protect\n\nGengar\n- Shadow Ball\n- Sludge Bomb\n- Will-O-Wisp\n- Protect';
const parsed = parseShowdown(sample);

test('move imports distinguish status, variable, fixed and exceptional attacks', () => {
  const input = parseShowdown('Glaceon\r\n- Freeze-Dry\r\n- Hidden Power [Fire]\r\n- Protect\r\n- Tera Blast\r\n\r\nGengar\r\n- Night Shade\r\n- Custom private text');
  const report = analyzeAttacks(input.team, input.sets);
  expect(report.attacks.map(a => attackType(a.move))).toEqual(['ice', 'fire']);
  expect(report.ignored.map(m => m.kind)).toEqual(['status','variable','special','unknown']);
  expect(JSON.stringify(input)).not.toContain('private');
  expect(moveMultiplier(lookupAttack('Freeze-Dry'),['water','ground'])).toBe(4);
  expect(moveMultiplier(lookupAttack('Ice Beam'),['water','ground'])).toBe(1);
  expect(moveMultiplier(lookupAttack('Flying Press'),['bug','steel'])).toBe(1);
  expect(moveMultiplier(lookupAttack('Flying Press'),['grass'])).toBe(2);
  expect(moveMultiplier(lookupAttack('Thousand Arrows'),['flying'])).toBeNull();
  expect(parseShowdown('Pikachu\n- Protect\n- Surf\n- Charm\n- Thunder\n- Encore').team).toHaveLength(0);
  expect(analyzeAttacks([findPokemon('Pikachu')!],parseShowdown('Pikachu').sets).attacks).toHaveLength(0);
});

test('compare all 171 defensive typings independently and replay every proposed attack', () => {
  const result = analyzeAttacks(parsed.team, parsed.sets);
  expect(result.rows).toHaveLength(171);
  expect(result.repeated.map(group => group.map(a => a.move.name))).toEqual([['Thunderbolt','Volt Switch']]);
  for (const row of result.rows) {
    const values = (['electric','normal','ghost','poison'] as const).map(type =>
      row.name.toLowerCase().split('/').reduce((n,d) => {
        const c: { noEffect: string[]; superEffective: string[]; notVeryEffective: string[] } = chart[type];
        return n * (c.noEffect.includes(d) ? 0 : c.superEffective.includes(d) ? 2 : c.notVeryEffective.includes(d) ? .5 : 1);
      }, 1));
    expect(row.best).toBe(Math.max(...values));
  }
  expect(result.suggestions.length).toBeGreaterThan(0);
  for (const s of result.suggestions) {
    expect(s.replace?.kind).not.toEqual('status');
    const sets = structuredClone(parsed.sets);
    sets[s.slot][s.pos] = s.move;
    const next = analyzeAttacks(parsed.team, sets);
    const gains = next.rows.filter((r,i) => r.best > 1 && result.rows[i].best <= 1).map(r => r.name);
    expect(gains).toEqual([...s.singles,...s.duals]);
    expect(next.rows.every((r,i) => result.rows[i].best <= 1 || r.best > 1)).toBe(true);
    expect(next.rows.every((r,i) => result.rows[i].best < 1 || r.best >= 1)).toBe(true);
  }
  expect(analyzeAttacks(parsed.team,parseShowdown('Pikachu\n- Protect\n- Charm\n- Encore\n- Thunder Wave').sets).suggestions).toHaveLength(0);
  for (const [id, options] of Object.entries(attackData.options)) {
    if (!findPokemon(id) || options.some(index => !attackType(lookupAttack(attackData.moves[index][0])))) throw Error(id);
  }
});

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', r => r.abort());
  await page.goto('/team-builder');
});

test('import, inspect single and dual matchups, try and undo a move, then replace a member', async ({ page }) => {
  await page.locator('summary').filter({hasText:'Showdown'}).click();
  await page.getByLabel('Showdown team export').fill(sample);
  await page.getByRole('button',{name:'Load team (2)'}).click();
  const box = page.getByRole('region',{name:'Offensive move coverage'});
  await expect(box).toContainText('5 damaging moves counted · 3 excluded');
  await expect(box).toContainText('6 / 18');
  await expect(box).toContainText('69 / 153');
  await box.getByRole('button',{name:'Dual types'}).click();
  await box.getByText('See best moves against 153 typings').click();
  const best = box.getByRole('region',{name:'Best attacks'});
  await expect(best.locator(':scope > div')).toHaveCount(153);
  await expect(best.locator(':scope > div').filter({hasText:'Water/Ground'})).toContainText('1×');
  await box.getByLabel('Filter attack results').selectOption('blocked');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await box.getByRole('button',{name:'Try Brick Break on Pikachu'}).click();
  await expect(box).toContainText('11 / 18');
  await expect(box).toContainText('106 / 153');
  await box.getByRole('button',{name:'Undo move change'}).click();
  await expect(box).toContainText('69 / 153');
  await page.getByRole('button',{name:'Change Pikachu in slot 1'}).click();
  await page.getByLabel('Search Pokémon for slot 1').fill('Gastrodon');
  await page.getByRole('dialog').getByRole('button',{name:/^Gastrodon /}).first().click();
  await expect(box).toContainText('2 damaging moves counted');
  await expect(box).not.toContainText('Thunderbolt');
  await page.getByRole('button',{name:'Clear team'}).click();
  await expect(box).toHaveCount(0);
});

test('manual type correction, special cases and same-team re-import keep the report honest', async ({page}) => {
  await page.locator('summary').filter({hasText:'Showdown'}).click();
  const paste = page.getByLabel('Showdown team export');
  await paste.fill('Pikachu\n- Tera Blast\n- Protect\n- Not in list');
  await page.getByRole('button',{name:'Load team (1)'}).click();
  const box = page.getByRole('region',{name:'Offensive move coverage'});
  await expect(box).toContainText('No damaging moves counted');
  await expect(box).toContainText('Unknown move');
  await box.getByText(/Review moves/).click();
  await expect(box.getByLabel('Pikachu slot 1 move 2')).toBeDisabled();
  await box.getByLabel('Pikachu slot 1 move 1').selectOption('electric');
  await expect(box).toContainText('2 / 18');
  await expect(box).toContainText('Ground 0×');
  await box.getByLabel('Pikachu slot 1 move 4').selectOption('ice');
  await expect(box).toContainText('62 / 153');
  await page.locator('summary').filter({hasText:'Showdown'}).click();
  await paste.fill('Pikachu\n- Surf');
  await page.getByRole('button',{name:'Replace team (1)'}).click();
  await expect(box).toContainText('3 / 18');
  await expect(box).not.toContainText('Unknown move');
  await expect(box.getByRole('button',{name:'Undo move change'})).toHaveCount(0);
});

test('adventure scenes respect reduced motion and the sample is reachable without opening import', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.tm-slot-scene')).toHaveCount(6);
  expect(await page.locator('.tm-sky').evaluate(el => getComputedStyle(el,'::before').animationName)).toBe('none');
  await page.getByRole('button',{name:'Try example'}).click();
  await expect(page.getByLabel('Showdown team export')).toBeHidden();
  await expect(page.getByRole('region',{name:'Offensive move coverage'})).toContainText('69 / 153');
  await page.goto('/');
  await expect(page.locator('.tm-type-grid button[aria-pressed=true] > svg').first()).toBeVisible();
  await expect(page.locator('.tm-expedition-link')).toHaveAttribute('href','/team-builder');
});
