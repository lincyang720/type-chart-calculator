import { test, expect, type Page } from '@playwright/test';
import { findPokemon, parseShowdown, restorePokemon } from '../../lib/teamRoster';
import species from '../../data/pokemon.json';
import roster from '../../data/teamRoster.json';

const exportText = 'Lead (Ninetales-Alola) (F) @ Light Clay\r\nAbility: Snow Warning\r\n- Blizzard\r\n\r\nRotom-Wash @ Leftovers\r\nTera Type: Grass\r\n- Volt Switch';

test('the roster round-trips the old IDs and separates forms', () => {
  expect(new Set(roster.map(item => item[0])).size).toEqual(1025);
  for (const [, name, ...types] of roster) expect(findPokemon(String(name))?.types).toEqual(types);
  for (const p of species.pokemon) expect(restorePokemon(p.id, p.types[0], p.types[1] ?? '')?.types).toEqual(p.types);
  expect(parseShowdown(exportText).team.map(p => p.types)).toEqual([['ice','fairy'], ['electric','water']]);
  for (const bad of ['Pikachu\nGengar', 'Pikachu\n\nUnknown', Array(7).fill('Pikachu').join('\n\n')]) {
    expect(parseShowdown(bad).team).toHaveLength(0);
    expect(parseShowdown(bad).error).toBeTruthy();
  }
});

async function events(page: Page) {
  return page.evaluate(() => Array.from((window as any).dataLayer ?? [], (item: any) => Array.from(item))
    .filter(e => e[0] === 'event').map(e => e[1]));
}

test.beforeEach(async ({page}) => {
  await page.route('https://**/*', route => route.abort());
  // No analytics requests leave this browser. Exercise both standalone and CMP builds.
  await page.addInitScript(() => {
    localStorage.setItem('typematchup-analytics-consent', 'accepted');
    const w = window as any;
    w.googlefc = {
      callbackQueue: { push: (c: any) => c.CONSENT_MODE_DATA_READY?.() },
      getGoogleConsentModeValues: () => ({analyticsStoragePurposeConsentStatus: 1}),
    };
  });
});

test('invalid input cannot reuse a previous team member or a stale share', async ({page}) => {
  await page.goto('/pokemon/team-calculator#team=fairy.steel.zacian,,,,,');
  const member = page.getByLabel('Member 1 Pokémon name');
  await expect(member).toHaveValue('Zacian-Crowned');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  expect(await events(page)).toEqual([]);
  await member.fill('NoSuchSpecies');
  await expect(page.getByLabel('Member 1 primary type')).toHaveValue('');
  await expect(page.getByText(/No exact match/)).toBeVisible();
  await expect(page.getByText(/Analyzing 0 of 6/)).toBeVisible();
  expect(await events(page)).toEqual([]);
  await member.fill('Zacian');
  await expect(page.getByLabel('Member 1 secondary type')).toHaveValue('');
  await expect.poll(() => events(page)).toContain('team_result');
  await page.getByRole('button', {name:'Copy team link'}).click();
  await expect(page.getByLabel('Team share link')).toBeVisible();
  await member.fill('Gastrodon');
  await expect(page.getByLabel('Team share link')).toHaveCount(0);
  await expect(page.getByLabel('Member 1 secondary type')).toHaveValue('ground');
  await page.getByRole('button', {name:/View full report/}).click();
  await expect(page).toHaveURL(/#team=fairy.steel.zacian/);
  await expect.poll(() => events(page)).toContain('team_visible');
  expect(await events(page)).toEqual(expect.arrayContaining(['team_refine','team_report_open','team_result','team_share','team_visible']));
});

test('no default or repeated events, and consent withdrawal stops new events', async ({page}) => {
  await page.goto('/type-coverage-calculator?type1=grass&private=secret');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  await page.getByRole('radio',{name:'Check my moves'}).check();
  expect(await events(page)).toEqual([]);
  const move = (name:string) => page.getByRole('checkbox',{name, exact:true});
  await move('Normal').check();
  await page.getByText('Super effective against 0 of 18 single types').scrollIntoViewIfNeeded();
  await expect.poll(() => events(page)).toContain('moves_visible');
  await move('Fire').check();
  await move('Electric').check();
  await move('Fire').uncheck();
  await expect.poll(() => events(page)).toContain('moves_refine');
  await page.evaluate(() => {
    localStorage.setItem('typematchup-analytics-consent','rejected');
    (window as any).googlefc.getGoogleConsentModeValues = () => ({analyticsStoragePurposeConsentStatus: 2});
  });
  await page.getByRole('region',{name:'Suggested moves'}).getByRole('button').first().click();
  await expect(page.getByRole('checkbox',{checked:true})).toHaveCount(3);
  expect((await events(page)).sort()).toEqual(['moves_refine','moves_result','moves_visible']);
  const payloads = await page.evaluate(() => (window as any).dataLayer.filter((e:any) => e[0] === 'event').map((e:any) => e[2]));
  for (const data of payloads) {
    expect(Object.keys(data).sort()).toEqual(['page_location','page_referrer','send_to']);
    expect(data.page_location).toMatch(/\/type-coverage-calculator$/);
  }
});

test('Showdown preview is local, atomic and clears the original text on import', async ({page}) => {
  await page.goto('/team-builder');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  await page.getByRole('button',{name:'Browse all Pokémon'}).click();
  await page.getByLabel('Search Pokémon for slot 1').fill('alolan nine');
  await page.getByRole('dialog').getByRole('button',{name:/Ninetales-Alola/}).click();
  await page.locator('summary').filter({hasText:'Showdown'}).click();
  const input = page.getByLabel('Showdown team export');
  await input.fill('Pikachu\n\nUnknown');
  await expect(page.getByRole('button',{name:'Replace team'})).toBeDisabled();
  await expect(page.getByText('Your team · 1/6')).toBeVisible();
  await input.fill(exportText);
  await page.getByRole('button',{name:'Replace team (2)'}).click();
  await expect(page.getByText('Your team · 2/6')).toBeVisible();
  await expect(page.getByRole('columnheader',{name:'Rotom-Wash',exact:true})).toBeVisible();
  await expect(input).toHaveValue('');
  await expect(page.locator('#coverage-heading')).toBeInViewport();
  await expect.poll(() => events(page)).toContain('builder_visible');
  await expect.poll(() => events(page)).toContain('builder_import');
  expect(await page.evaluate(() => JSON.stringify((window as any).dataLayer))).not.toMatch(/Blizzard|Light Clay|Rotom|Ninetales/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('unknown or rejected analytics never prevents a matchup or sends a custom event', async ({page}) => {
  await page.addInitScript(() => {
    localStorage.setItem('typematchup-analytics-consent','rejected');
    Object.defineProperty(window, 'googlefc', {value: {
      callbackQueue: {push: (c:any) => c.CONSENT_MODE_DATA_READY?.()},
      getGoogleConsentModeValues: () => ({analyticsStoragePurposeConsentStatus: 0}),
    }, writable: true});
  });
  await page.goto('/pokemon/type-chart');
  await page.getByLabel('Swap attack and defense').click();
  await expect(page.locator('output')).toContainText('1×');
  expect(await events(page)).toEqual([]);
});

test('an example is separate from an intentional first pick and auto-fill', async ({page}) => {
  await page.goto('/team-builder');
  await page.getByRole('button',{name:'Try example'}).click();
  await expect.poll(() => events(page)).toContain('builder_sample');
  expect(await events(page)).not.toContain('builder_import');
  expect(await events(page)).not.toContain('builder_result');
  await page.getByRole('button',{name:'Clear team'}).click();
  await page.getByRole('button',{name:'Start with Pikachu'}).click();
  await page.getByRole('button',{name:'Fill 5 open slots'}).click();
  await page.getByRole('button',{name:'Undo auto-fill'}).click();
  await expect.poll(() => events(page)).toEqual(expect.arrayContaining(['builder_quick_pick','builder_result','builder_auto_fill','builder_undo_fill']));
  expect(await page.evaluate(() => JSON.stringify((window as any).dataLayer))).not.toMatch(/Pikachu|Gengar|Thunderbolt/);
});

test('explicit examples do not count as user-created results', async ({ page }) => {
  await page.goto('/type-coverage-calculator');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  await page.getByRole('button', { name: 'Try Ice + Electric' }).click();
  await page.getByRole('radio', { name: 'Check my team' }).check();
  await page.getByRole('button', { name: 'Try an example team' }).click();
  await expect.poll(() => events(page)).toEqual(['moves_sample', 'defense_sample']);
});

test('defensive summary measures the edited answer separately from the report', async ({ page }) => {
  await page.goto('/type-coverage-calculator');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  await page.getByRole('radio', { name: 'Check my team' }).check();
  const slot = (i: number) => page.getByLabel('Member ' + i + ' primary type');
  const answer = page.locator('.tm-defense-summary strong');
  await slot(1).selectOption('fire');
  await slot(2).selectOption('electric');
  await expect(answer).toHaveText('2 of 2 weak to Ground');
  await expect(answer).toBeInViewport();
  await page.getByRole('radio', { name: 'Check my moves' }).check();
  await page.waitForTimeout(1150);
  expect(await events(page)).toEqual(['defense_result', 'defense_refine']);
  await page.getByRole('radio', { name: 'Check my team' }).check();
  await expect.poll(() => events(page)).toEqual(['defense_result', 'defense_refine', 'defense_summary_visible']);
  await slot(3).selectOption('flying');
  await expect(page.locator('.tm-defense-summary')).not.toContainText('Ground');
  await page.locator('.tm-defense-summary').click();
  await expect.poll(() => events(page)).toContain('defense_visible');
  await page.getByRole('button', { name: 'Clear team' }).click();
  await expect(answer).toHaveCount(0);
  expect((await events(page)).filter(e => e === 'defense_summary_visible')).toHaveLength(1);
});

test('the attack summary stays in view while choosing the last row on a small phone', async ({ page }) => {
  await page.setViewportSize({width: 320, height: 568});
  await page.goto('/type-coverage-calculator');
  const move = (name: string) => page.getByRole('checkbox', { name, exact: true });
  const result = page.locator('.tm-move-feedback p');
  await move('Normal').check();
  await move('Fighting').check();
  await expect(result).toContainText('5 of 18');
  await move('Fairy').evaluate(el => el.closest('label')!.scrollIntoView({block: 'center'}));
  await move('Fairy').check();
  await expect(result).toContainText('7 of 18');
  await expect(result).toBeInViewport({ratio: 1});
  await expect.poll(() => events(page)).toContain('moves_visible');
  await page.getByRole('radio', {name: 'Check my team'}).check();
  await expect(result).toBeHidden();
  await page.getByRole('radio', {name: 'Check my moves'}).check();
  await expect(move('Fairy')).toBeChecked();
});

test('team report shortcut and first weakness count are distinct, opt-in milestones', async ({page}) => {
  await page.setViewportSize({width: 320, height: 568});
  await page.goto('/pokemon/team-calculator#team=fire.flying.charizard,bug.flying.butterfree,,,,');
  await expect(page.getByLabel('Member 2 Pokémon name')).toHaveValue('Butterfree');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  const open = page.getByRole('button', {name:/View full report/});
  const count = page.locator('#team-report tbody tr:first-child td:nth-child(2)');
  const rock = page.locator('#team-report tbody tr').filter({hasText:'Rock'});
  await expect(rock.locator('td').nth(1)).toHaveText('2');
  await open.click();
  await count.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1150);
  expect(await events(page)).toEqual([]);
  await page.getByLabel('Member 3 Pokémon name').fill('Excadrill');
  await expect(rock.locator('td').nth(2)).toHaveText('1');
  await expect.poll(() => events(page)).toContain('team_result');
  await open.click();
  await expect.poll(() => events(page)).toContain('team_visible');
  await open.click();
  await count.scrollIntoViewIfNeeded();
  await expect.poll(() => events(page)).toContain('team_table_visible');
  await open.click();
  await count.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1100);
  expect((await events(page)).sort()).toEqual(['team_report_open','team_result','team_table_visible','team_visible']);
  expect(await page.evaluate(() => JSON.stringify((window as any).dataLayer.filter((e:any) => e[0] === 'event'))))
    .not.toMatch(/charizard|butterfree|excadrill|#team/i);
});

test('manual scrolling can reach team detail without using the report shortcut', async ({page}) => {
  await page.goto('/pokemon/team-calculator');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  await page.getByRole('button',{name:'Clear team'}).click();
  await page.getByLabel('Member 1 primary type').selectOption('fire');
  const count = page.locator('#team-report tbody tr:first-child td:nth-child(2)');
  await count.scrollIntoViewIfNeeded();
  await expect.poll(() => events(page)).toContain('team_table_visible');
  expect(await events(page)).not.toContain('team_report_open');
});

test('a revoked team measurement cannot send a pending table view or shortcut', async ({page}) => {
  await page.goto('/pokemon/team-calculator');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  await page.getByLabel('Member 1 Pokémon name').fill('Gengar');
  await expect.poll(() => events(page)).toContain('team_result');
  await page.locator('#team-report tbody tr:first-child td:nth-child(2)').scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    localStorage.setItem('typematchup-analytics-consent','rejected');
    (window as any).googlefc.getGoogleConsentModeValues = () => ({analyticsStoragePurposeConsentStatus: 2});
  });
  await page.waitForTimeout(1150);
  await page.getByRole('button', {name:/View full report/}).click();
  expect(await events(page)).not.toContain('team_table_visible');
  expect(await events(page)).not.toContain('team_report_open');
});
