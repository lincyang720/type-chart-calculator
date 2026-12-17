import {test,expect} from '@playwright/test';
import {drawPool,parseShowdown,speciesNumber} from '../../lib/teamRoster';
import {packTeam,unpackTeam} from '../../lib/teamSnapshot';
import {blankMoves} from '../../lib/teamOffense';

test('validates the full lineup, normalized move names and filter eligibility',()=>{
  const team=['pikachu',null,'rotomwash',null,null,null];
  const sets=blankMoves();
  sets[0]=parseShowdown('Pikachu\n- Thunderbolt\n- Volt Switch\n- Protect\n- PrivateText').sets[0];
  // Imported moves share dictionary entries across tests in this worker.
  sets[0][0]={...sets[0][0]!,override:'skip'};
  sets[2][2]={kind:'grass',name:'Manual attack'};
  const code=packTeam({team,sets});
  expect(unpackTeam(code)).toEqual({team,sets});
  expect(code).not.toContain('PrivateText');
  for(const invalid of ['1//////','1/pikachu....','2/invalid','1/abc..../a/b/c/d/e',code+'~bad',code.replace('skip','invalid')])expect(unpackTeam(invalid)).toBeNull();
  expect(drawPool([],1)).toHaveLength(151);
  expect(drawPool([],9)).toHaveLength(120);
  expect(drawPool([],1,'water').every(p=>p.types.includes('water')&&Number(speciesNumber(p.id))<=151)).toBe(true);
});

test.beforeEach(async({page})=>{
  await page.route('https://**/*',r=>r.abort());
  await page.goto('/team-builder');
});

test('filter a draw and recover from an undersized pool without losing the team',async({page})=>{
  await page.locator('.tm-draw-filter summary').click();
  await page.getByLabel('Random generation').selectOption('1');
  await page.getByLabel('Random type').selectOption('water');
  await page.getByRole('button',{name:'Random team'}).click();
  const ids=()=>page.locator('.tm-slot .tm-party-icon').evaluateAll(els=>els.map(el=>Number(el.getAttribute('data-number'))));
  const original=await ids();
  expect(original).toHaveLength(6);
  expect(original.every(n=>n<=151)).toBe(true);
  await expect(page.locator('.tm-slot-types').filter({hasText:'Water'})).toHaveCount(6);
  await page.getByLabel('Random type').selectOption('dragon');
  await expect(page.getByRole('button',{name:'Shuffle 6'})).toBeDisabled();
  await expect(page.getByText(/Only 3 available/)).toBeVisible();
  expect(await ids()).toEqual(original);
  await page.getByRole('button',{name:'Reset filters'}).click();
  await expect(page.getByRole('button',{name:'Shuffle 6'})).toBeEnabled();
});

test('save, reopen, share and remove a team with moves and no private Showdown text',async({page})=>{
  const click=(name:string)=>page.getByRole('button',{name,exact:true}).click();
  await page.locator('summary').filter({hasText:'Showdown'}).click();
  await page.getByLabel('Showdown team export').fill('SecretLabel (Pikachu) @ Light Ball\nAbility: Static\n- Thunderbolt\n\nRotom-Wash\n- Surf');
  await click('Load team (2)');
  await click('Save team');
  await expect(page.getByText('Saved in this browser.')).toBeVisible();
  const shelf=await page.evaluate(()=>localStorage.getItem('tm.savedTeams.v1'));
  expect(shelf).not.toMatch(/Secret|Static|Light Ball/);
  await page.reload();
  await page.getByText('Saved teams (1)').click();
  await click('Load');
  await expect(page.getByText('Your team · 2/6')).toBeVisible();
  await click('Copy team link');
  const link=await page.getByLabel('Team share link').inputValue();
  expect(link).toContain('/team-builder#squad=');
  expect(decodeURIComponent(link)).not.toMatch(/Secret|Static|Light Ball/);
  await page.goto('about:blank');
  await page.goto(link);
  await expect(page.getByText('Your team · 2/6')).toBeVisible();
  await expect(page.getByText(/2 damaging moves counted/)).toBeVisible();
  await page.getByText('Saved teams (1)').click();
  await click('Remove');
  await click('Confirm removal');
  await expect(page.getByText('Saved teams (1)')).toHaveCount(0);
  await expect(page.getByText('Your team · 2/6')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('malformed shared links are ignored, storage failure leaves manual copying usable',async({page})=>{
  await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('Storage blocked')}});
  await page.goto('about:blank');await page.goto('/team-builder#squad=1%2Finvalid');
  await expect(page.getByText(/team link is invalid/)).toBeVisible();
  await page.getByRole('button',{name:'Start with Pikachu'}).click();
  await page.getByRole('button',{name:'Save team'}).click();
  await expect(page.getByText(/storage unavailable/)).toBeVisible();
  await page.getByRole('button',{name:'Copy team link'}).click();
  await expect(page.getByLabel('Team share link')).toBeVisible();
});

test('same-tab links protect the current team and ignore report anchors', async ({page}) => {
  await page.getByRole('button', {name:'Start with Pikachu'}).click();
  const team = ['rotomwash','pikachu',null,null,null,null];
  const hash = '#squad=' + encodeURIComponent(packTeam({team,sets:blankMoves()}));
  const visit = (fragment:string) => page.evaluate(value => {location.hash = value;}, fragment);
  await visit('#coverage-heading');
  await expect(page.getByText('Your team · 1/6')).toBeVisible();
  page.once('dialog', dialog => dialog.dismiss());
  await visit(hash);
  await expect(page).toHaveURL(/team-builder$/);
  await expect(page.getByText('Your team · 1/6')).toBeVisible();
  page.once('dialog', dialog => dialog.accept());
  await visit(hash);
  await expect(page.getByText('Your team · 2/6')).toBeVisible();
});
