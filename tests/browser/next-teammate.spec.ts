import { expect, test } from '@playwright/test';
import { draftTeam, nextTeammates, compareTeammate, teamDefenses } from '../../lib/nextTeammate';
import { findPokemon } from '../../lib/teamRoster';
import data from '../../data/pokemon.json';

const member = (name: string) => findPokemon(name)!;
const swampert = member('Swampert');
const bird = member('Corviknight');
const pool = data.pokemon.map(p => member(p.id));

test('defensive gap counts are reproducible after each addition', () => {
  const rows = teamDefenses([swampert]);
  const example = compareTeammate(rows, bird);
  expect(example.covers.map(r => [r.attack, r.damage])).toEqual([['grass', .25]]);
  expect(example.remaining).toBe(0);
  expect(nextTeammates([swampert, bird], pool)).toHaveLength(0);
  expect(nextTeammates([], pool)).toHaveLength(0);
  expect(nextTeammates(Array(6).fill(swampert), pool)).toHaveLength(0);
  for (const first of pool) {
    const team = [first];
    const choices = nextTeammates(team, pool);
    const old = teamDefenses(team).filter(row => row.exposed).length;
    expect(new Set(choices.map(c => [...c.member.types].sort().join())).size).toBe(choices.length);
    for (const choice of choices) {
      expect(choice.member.id).not.toBe(first.id);
      expect(choice.remaining).toBeLessThanOrEqual(old);
      expect(choice.covers.length).toBeGreaterThan(0);
      expect(choice.remaining).toEqual(teamDefenses([...team, choice.member]).filter(r => r.exposed).length);
    }
  }
});

test.beforeEach(async ({page}) => {
  await page.route('https://**/*', r => r.abort());
  await page.goto('/team-builder');
});

test('compare risks, add a partner and return to edit without losing the original slot', async ({page}) => {
  await page.getByRole('button',{name:'Browse all Pokémon'}).click();
  await page.getByLabel('Team slot').selectOption('2');
  await page.getByLabel('Search Pokémon for slot 3').fill('Swampert');
  await page.getByRole('dialog').getByRole('button', {name:/^Swampert /}).first().click();
  await page.getByRole('button',{name:/Find my next/}).click();
  const panel = page.getByRole('region',{name:'Who should I add next?'});
  await expect(panel).toBeInViewport();
  const search = panel.getByLabel('Compare a Pokémon');
  await search.fill('Swampert');
  await expect(panel.getByText(/Already on this team/)).toBeVisible();
  await search.fill('Wooper');
  await expect(panel.getByText(/Grass 4× \(shared\)/)).toBeVisible();
  await search.fill('Corviknight');
  await expect(panel.getByText(/1 → 0/)).toBeVisible();
  await expect(panel.getByText(/Grass ¼×/)).toBeVisible();
  await panel.getByRole('button',{name:'Add Corviknight to slot 1'}).click();
  await expect(page.getByText('Team snapshot (2/6)')).toBeVisible();
  await expect(page.getByRole('button',{name:'Remove Swampert from slot 3'})).toBeVisible();
  await expect(panel.getByText(/Every current weakness/)).toBeVisible();
  await expect(panel.getByRole('article')).toHaveCount(0);
  await page.getByRole('button',{name:'Clear team'}).click();
  await expect(panel).toHaveCount(0);
});

test('import five, use the sixth slot and switch to replacements', async ({page}) => {
  await page.locator('summary').filter({hasText:'Showdown'}).click();
  await page.getByLabel('Showdown team export').fill('Pikachu\n\nRaichu\n\nJolteon\n\nLuxray\n\nAmpharos');
  await page.getByRole('button',{name:'Load team (5)'}).click();
  const panel = page.getByRole('region',{name:'Who should fill the last slot?'});
  // Only two distinct shortlist typings block Ground without increasing the gap total.
  await expect(panel.getByRole('article')).toHaveCount(2);
  await expect(panel.getByText(/4× weakness Electric/)).toBeVisible();
  await expect(panel.getByText(/Fire 2× .new./)).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await panel.getByRole('button',{name:/Add .* to slot 6/}).first().click();
  await expect(page.getByText('Team snapshot (6/6)')).toBeVisible();
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Suggested team replacements'})).toBeVisible();
});

test('auto-fill respects holes, forms and selected slots for each quick pick', () => {
  for (const name of ['Gengar','Swampert','Charizard','Lucario','Pikachu','Dragonite']) {
    const slots = [null,member(name),null,null,member('Rotom'),null];
    const result = draftTeam(slots,pool);
    expect(result.filter(Boolean)).toHaveLength(6);
    expect(result[1]?.name).toBe(name);
    expect(result[4]?.name).toBe('Rotom');
    expect(result.some(p => p?.name === 'Rotom-Wash')).toBe(false);
    expect(new Set(result.map(p => p?.id)).size).toBe(6);
    expect(slots.filter(Boolean)).toHaveLength(2);
    expect(draftTeam(result,pool)).toEqual(result);
  }
});

test('browse and complete a team without typing, cancel and undo safely', async ({page}) => {
  await page.getByRole('button',{name:'Browse all Pokémon'}).click();
  const picker = page.getByRole('dialog');
  await expect(picker.getByRole('searchbox')).not.toBeFocused();
  await picker.getByLabel('Filter by type').selectOption('water');
  await picker.getByRole('button',{name:/^Squirtle /}).click();
  await expect(page.locator('.tm-team-start')).toContainText('Electric (2×)');
  await page.getByRole('button',{name:'Choose Pokémon for slot 4'}).click();
  await page.keyboard.press('Escape');
  await expect(picker).toHaveCount(0);
  await page.getByRole('button',{name:'Fill 5 open slots'}).click();
  await expect(page.getByText('Your team · 6/6')).toBeVisible();
  await page.getByRole('button',{name:'Undo auto-fill'}).click();
  await expect(page.getByText('Your team · 1/6')).toBeVisible();
  await expect(page.getByRole('button',{name:'Change Squirtle in slot 1'})).toBeVisible();
  await page.getByRole('button',{name:'Clear team'}).click();
  await expect(page.getByRole('button',{name:/^Start with /})).toHaveCount(6);
});

test('auto-fill retains imported moves and a subsequent roster change invalidates undo', async ({page}) => {
  await page.getByRole('button',{name:'Try example'}).click();
  await page.getByRole('button',{name:'Fill 4 open slots'}).click();
  await expect(page.getByText('69 / 153')).toBeVisible();
  await page.getByRole('button',{name:'Undo auto-fill'}).click();
  await expect(page.getByText('69 / 153')).toBeVisible();
  await page.getByRole('button',{name:'Fill 4 open slots'}).click();
  await page.getByRole('button',{name:'Remove Gengar from slot 2'}).click();
  await expect(page.getByRole('button',{name:'Undo auto-fill'})).toHaveCount(0);
});
