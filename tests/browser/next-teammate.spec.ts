import { expect, test } from '@playwright/test';
import { nextTeammates, compareTeammate, teamDefenses } from '../../lib/nextTeammate';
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
  await page.getByLabel('Search Pokémon for slot 3').fill('Swampert');
  await page.getByRole('option', {name:/^Swampert /}).first().click();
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
