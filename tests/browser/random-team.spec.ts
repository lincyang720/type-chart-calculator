import {test,expect,type Page} from '@playwright/test';
import {browseRoster,findPokemon,randomDraft,speciesNumber,chineseName} from '../../lib/teamRoster';
import roster from '../../data/teamRoster.json';

test('one entry per species and localized lookup keep the correct form', () => {
  const picks = Array.from({length:1025},(_,i)=>randomDraft([null],[],()=>(i+.5)/1025)[0]);
  expect(new Set(picks.map(p=>speciesNumber(p.id))).size).toBe(1025);
  expect(picks.every(p => !!chineseName(p.id))).toBe(true);
  expect(browseRoster('皮卡丘','electric')[0].name).toBe('Pikachu');
  expect(browseRoster('#0025','water')).toEqual([]);
  expect(browseRoster('洛托姆','water').map(p=>p.name)).toContain('Rotom-Wash');
  expect(browseRoster('不存在','')).toEqual([]);
  expect(browseRoster('','')).toHaveLength(roster.length);
  const form = findPokemon('Rotom-Wash')!;
  for(const value of [0,.1,.33,.5,.99999]){
    const drawn = randomDraft([form,null,null,null,null,null],[],()=>value);
    expect(drawn[0]).toBe(form);
    expect(new Set(drawn.map(p => speciesNumber(p.id))).size).toBe(6);
  }
});

const ids = (page:Page) => page.locator('.tm-slot .tm-party-icon').evaluateAll(icons=>icons.map(i=>i.getAttribute('data-number')));
test.beforeEach(async ({page})=>{
  await page.route('https://**/*',r=>r.abort());
  await page.goto('/team-builder');
});

test('keep a random pick, shuffle others, undo, lock the whole team and unlock', async ({page})=>{
  await page.getByRole('button',{name:'Random team'}).click();
  const first=await ids(page);
  expect(new Set(first).size).toBe(6);
  const keeps=page.locator('.tm-keep');
  await keeps.first().click();
  await page.getByRole('button',{name:'Shuffle 5'}).click();
  const next=await ids(page);
  expect(next[0]).toBe(first[0]);
  expect(next.slice(1).every(n=>!first.includes(n))).toBe(true);
  await page.getByRole('button',{name:'Undo random'}).click();
  expect(await ids(page)).toEqual(first);
  await expect(keeps.first()).toHaveAttribute('aria-pressed','true');
  for(let i=1;i<6;i++)await keeps.nth(i).click();
  await expect(page.getByRole('button',{name:'All kept'})).toBeDisabled();
  await keeps.last().click();
  await page.getByRole('button',{name:'Shuffle 1',exact:true}).click();
  expect((await ids(page)).slice(0,5)).toEqual(first.slice(0,5));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('manual picks, imported moves and hand-edited attacks survive subsequent random draws',async ({page})=>{
  await page.getByRole('button',{name:'Try example'}).click();
  await page.getByRole('button',{name:'Random fill'}).click();
  await expect(page.locator('.tm-keep')).toHaveCount(4);
  const original=await ids(page);
  expect(original.slice(0,2)).toEqual(['25','94']);
  await page.getByText('Review moves & edit types').click();
  await page.getByLabel(/slot 3 move 1$/).selectOption('fire');
  await expect(page.locator('.tm-keep')).toHaveCount(3);
  await page.getByRole('button',{name:'Shuffle 3'}).click();
  expect((await ids(page)).slice(0,3)).toEqual(original.slice(0,3));
  await expect(page.getByText(/6 damaging moves counted/)).toBeVisible();
  await page.getByRole('button',{name:'Clear team'}).click();
  await page.getByRole('button',{name:'Start with Swampert'}).click();
  await page.getByRole('button',{name:'Random fill'}).click();
  await page.getByRole('button',{name:'Undo random'}).click();
  await expect(page.getByText('Your team · 1/6')).toBeVisible();
  await expect(page.getByRole('button',{name:'Change Swampert in slot 1'})).toBeVisible();
});

test('picker handles national numbers and Chinese names and explains a switch', async ({page})=>{
  await page.getByRole('button',{name:'Browse all Pokémon'}).click();
  const dialog=page.getByRole('dialog');
  await expect(dialog.locator('[lang^=zh]')).toHaveCount(0);
  await expect(dialog).not.toContainText(/\p{Script=Han}/u);
  await dialog.getByRole('searchbox').fill('皮卡丘');
  await expect(dialog).not.toContainText(/\p{Script=Han}/u);
  await dialog.getByRole('button',{name:/^Pikachu /}).click();
  await page.getByRole('button',{name:'Choose Pokémon for slot 2'}).click();
  await dialog.getByRole('searchbox').fill('823');
  await dialog.getByRole('button',{name:/^Corviknight /}).click();
  await page.getByText('How can these teammates help?').click();
  await expect(page.locator('.tm-team-tips')).toContainText('Corviknight takes 0× from Ground attacks that hit Pikachu super effectively.');
});
