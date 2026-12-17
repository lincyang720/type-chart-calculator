import {test,expect,type Page} from '@playwright/test';

const button = (page:Page,name:string)=>page.getByRole('button',{name,exact:true});
const events = (page:Page)=>page.evaluate(()=>Array.from((window as any).dataLayer??[],(e:any)=>Array.from(e))
  .filter(e=>e[0]==='event' && String(e[1]).startsWith('picks_')));

test.beforeEach(async({page})=>{
  await page.route('https://**/*',route=>route.abort());
});

test('guide to card, independent comparison and reply without exposing initial favorites', async({page,context})=>{
  await page.goto('/blog/fav-pokemon-of-each-type');
  await page.getByRole('link',{name:/Make a favorites card/}).click();
  await expect(page).toHaveURL(/picks#guide$/);
  await button(page,'See all 20').click();
  await expect(page.locator('.picks-grid button')).toHaveCount(20);
  await button(page,'Sylveon').click();
  await button(page,'Show fewer').click();
  await expect(button(page,'Sylveon')).toHaveAttribute('aria-pressed','true');
  await button(page,'Gengar').click();
  await expect(button(page,'Make my card')).toBeDisabled();
  await button(page,'Pikachu').click();
  await expect(button(page,'Eevee')).toBeDisabled();
  await button(page,'Make my card').click();
  const link=await page.getByLabel('My card link').inputValue();
  expect(link).toMatch(/\/picks#v1=700.94.25$/);
  const other=await context.newPage();
  await other.route('https://**/*',route=>route.abort());
  await other.goto(link);
  await expect(button(other,'Compare picks')).toBeDisabled();
  await expect(other.locator('.picks-grid [aria-pressed=true]')).toHaveCount(0);
  for (const name of ['Pikachu','Gengar','Lapras']) await button(other,name).click();
  await button(other,'Compare picks').click();
  await expect(other.getByText('2 of 3 in common')).toBeVisible();
  await expect(other.locator('.picks-card')).toContainText('Sylveon');
  expect(await other.getByLabel('My card link').inputValue()).toMatch(/#v1=25.94.131$/);
  await button(other,'Edit picks').click();
  await button(other,'Gengar').click();
  await expect(button(other,'Compare picks')).toBeDisabled();
  expect(await events(other)).toEqual([]);
  await other.close();
});

test('the three guide pair links preselect one, never accept arbitrary or duplicate data',async({page})=>{
  for(const name of ['Pikachu','Jigglypuff','Gengar']){
    await page.goto('/picks#pair='+name.toLowerCase());
    await expect(button(page,name)).toHaveAttribute('aria-pressed','true');
    await expect(page.getByText('1 / 3')).toBeVisible();
  }
  for(const hash of ['#v1=133.133.94','#v1=a.b.c','#pair=eevee','#v1=131.25']){
    await page.goto('/picks'+hash);
    await expect(page.getByRole('alert').filter({hasText:'incomplete'})).toBeVisible();
    await expect(page.getByText('0 / 3')).toBeVisible();
  }
});

test('separate friend views, comparisons and clipboard errors with analytics consent', async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('typematchup-analytics-consent','accepted');
    (window as any).googlefc={callbackQueue:{push:(c:any)=>c.CONSENT_MODE_DATA_READY?.()},
      getGoogleConsentModeValues:()=>({analyticsStoragePurposeConsentStatus:1})};
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied');}}});
  });
  await page.goto('/picks#v1=25.94.39');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  await expect.poll(async()=>(await events(page)).map(e=>e[1])).toContain('picks_friend_open');
  for (const name of ['Eevee','Lapras','Arcanine','Compare picks','Copy card link']) await button(page,name).click();
  await expect(page.getByText('0 of 3 in common')).toBeVisible();
  await expect(page.getByText(/Select and copy/)).toBeVisible();
  const log=await events(page);
  expect(log.map(e=>e[1])).toEqual(['picks_friend_open','picks_start','picks_compare','picks_manual_copy']);
  expect(JSON.stringify(log)).not.toMatch(/#v1|pikachu|eevee/);
});

test('GO Gear follows a completed Pikachu card, never an inbound pair, friend reply or unrelated card',async({page})=>{
  const offer=page.getByRole('link',{name:/See the Pikachu code/});
  const tap=async(...names:string[])=>{for(const name of names) await button(page,name).click();};
  await page.goto('/picks#pair=pikachu');
  await expect(button(page,'Pikachu')).toHaveAttribute('aria-pressed','true');
  await tap('Lapras','Eevee','Make my card');
  await expect(offer).toHaveCount(0);
  await page.goto('/picks#v1=25.94.39');
  await tap('Pikachu','Lapras','Eevee','Compare picks');
  await expect(offer).toHaveCount(0);
  await page.goto('/picks');
  await tap('Eevee','Lapras','Arcanine','Make my card');
  await expect(offer).toHaveCount(0);
  await tap('Edit picks','Lapras','Pikachu');
  await expect(offer).toHaveCount(0);
  await tap('Make my card');
  await expect(offer).toBeVisible();
  await tap('Edit picks');
  await expect(offer).toHaveCount(0);
  expect(await events(page)).toEqual([]);
});

test('GO Gear opens the public code in a new tab and leaves the private card intact',async({page,context})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('typematchup-analytics-consent','accepted');
    (window as any).googlefc={callbackQueue:{push:(c:any)=>c.CONSENT_MODE_DATA_READY?.()},
      getGoogleConsentModeValues:()=>({analyticsStoragePurposeConsentStatus:1})};
  });
  await context.route('https://pokemongocrocs.com/**',r=>r.fulfill({contentType:'text/html',body:'<code id="code-pikachu">test</code>'}));
  await page.goto('/picks#guide');
  await expect(page.locator('#google-analytics-script')).toHaveCount(1);
  for(const name of ['Pikachu','Eevee','Lapras','Make my card']) await button(page,name).click();
  const offer=page.getByRole('link',{name:/See the Pikachu code/});
  const before=await page.getByLabel('My card link').inputValue();
  await offer.scrollIntoViewIfNeeded();
  await expect.poll(async()=>(await events(page)).map(e=>e[1])).toContain('picks_gear_visible');
  const [other]=await Promise.all([page.waitForEvent('popup'),offer.click()]);
  await other.waitForLoadState('domcontentloaded');
  expect(other.url()).toBe('https://pokemongocrocs.com/?utm_source=typematchup&utm_medium=referral&utm_campaign=picks_gear#code-pikachu');
  expect(await other.evaluate(()=>window.opener===null)).toBe(true);
  await other.close();
  expect(await page.getByLabel('My card link').inputValue()).toBe(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const log=await events(page);
  expect(log.map(e=>e[1])).toContain('picks_gear_open');
  expect(JSON.stringify(log)).not.toMatch(/#v1|pikachu|eevee|lapras/i);
});
