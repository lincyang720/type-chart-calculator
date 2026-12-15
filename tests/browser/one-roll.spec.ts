import {test,expect,type Page} from '@playwright/test';
import {unpackTeam} from '../../lib/teamSnapshot';

async function setup(page:Page, consent=true) {
  await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(enabled=>{
    const w=window as any;
    if(enabled) localStorage.setItem('typematchup-analytics-consent','accepted');
    w.googlefc={callbackQueue:{push:(c:any)=>c.CONSENT_MODE_DATA_READY?.()},
      getGoogleConsentModeValues:()=>({analyticsStoragePurposeConsentStatus:enabled?1:0})};
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async(text:string)=>{w.copied=text;}}});
  },consent);
}
const click=(p:Page,name:string)=>p.getByRole('button',{name,exact:true}).click();
const log=(p:Page)=>p.evaluate(()=>Array.from((window as any).dataLayer??[],(e:any)=>Array.from(e)).filter(e=>e[0]==='event'));
const lineup=(p:Page)=>p.locator('.tm-slot .tm-card-name').allInnerTexts();
const copied=(p:Page)=>p.evaluate(()=>String((window as any).copied));
const cards=(p:Page)=>p.locator('.roll-grid button');

test('one roll survives a two-way exchange without changing either team or sending the lineup',async({page,browser,baseURL})=>{
  await setup(page);
  await page.goto('/team-builder');
  await click(page,'Random team');
  const original=await lineup(page);
  await expect(page.getByRole('button',{name:'Choose one'})).toBeInViewport();
  await click(page,'Choose one');
  await expect(page.locator('.roll-next')).toHaveCount(0);
  await cards(page).first().click();
  await expect(page.locator('.roll-next')).toContainText('battle partner');
  expect(await copied(page)).toBe('undefined');
  await click(page,'Copy challenge');
  expect(await copied(page)).toContain(original[0]);
  expect(await copied(page)).toContain('send me your pick');
  const link=(await copied(page)).split(' ').pop()!;
  expect(link).toContain('/team-builder#squad=');
  expect(link).toMatch(/&keep=1$/);
  const other=await browser.newPage({baseURL,viewport:{width:320,height:568}});
  await setup(other);
  await other.goto(link);
  await expect(other.locator('.roll-friend')).toContainText(original[0]);
  expect(await lineup(other)).toEqual(original);
  await expect(other.getByRole('button',{name:'Roll my six'})).toBeInViewport();
  await click(other,'Roll my six');
  await expect(cards(other)).toHaveCount(6);
  await expect(other.getByRole('button',{name:'Roll my six'})).toHaveCount(0);
  const own=await cards(other).allInnerTexts();
  await cards(other).nth(2).click();
  await expect(other.locator('.roll-next')).toContainText('friend who invited you');
  await click(other,'Copy my reply');
  expect(await copied(other)).toContain('You kept '+original[0]);
  expect(await copied(other)).toContain('I kept '+own[2]);
  const reply=(await copied(other)).split(' ').pop()!;
  await other.getByRole('button',{name:/Check my team/}).click();
  await other.getByRole('link',{name:/Edit team/}).first().click();
  await expect(other.getByLabel('Challenge link')).toHaveValue(reply);
  expect(reply).toMatch(/&keep=3$/);
  expect(unpackTeam(new URLSearchParams(new URL(reply).hash.slice(1)).get('squad'))?.sets.flat().every(m=>!m)).toBe(true);
  expect(await lineup(other)).toEqual(original);
  expect(await lineup(page)).toEqual(original);
  expect(await other.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const events=await log(other);
  expect(events.map(e=>e[1])).toEqual(expect.arrayContaining(['roll_friend_open','roll_draw','roll_reply_pick','roll_reply_copied']));
  expect(JSON.stringify(events)).not.toMatch(/#squad|&keep=/);
  await other.goto('about:blank');await other.goto(reply);
  await expect(other.locator('.roll-friend')).toContainText(own[2]);
  await other.close();
  await click(page,'Shuffle 6');
  await expect(page.locator('.roll-next')).toHaveCount(0);
  await expect(page.getByLabel('Challenge link')).toHaveCount(0);
});

test('ordinary links keep moves and support a separate draw without consent',async({page})=>{
  await setup(page,false);
  await page.goto('/team-builder#squad=1/pikachu.thunderbolt.../////');
  await expect(page.getByText('Your team · 1/6')).toBeVisible();
  await expect(page.locator('.roll-friend')).toHaveCount(0);
  await click(page,'Roll my six');await cards(page).last().click();
  await click(page,'Copy my reply');
  expect((await copied(page)).split(' ').pop()).not.toContain('thunderbolt');
  await click(page,'Copy team link');
  expect(await copied(page)).toContain('thunderbolt');
  expect(await log(page)).toEqual([]);
  await page.goto('about:blank');
  await page.goto('/team-builder#squad=1/pikachu..../////&keep=7');
  await expect(page.getByRole('alert').filter({hasText:'invalid'})).toBeVisible();
  await expect(page.locator('.roll-panel')).toHaveCount(0);
});

test('Picks invitations and replies only share the current card and match count',async({page})=>{
  await setup(page);await page.goto('/picks#pair=pikachu');
  await expect(page.getByText('1 / 3')).toBeVisible();
  for(const name of ['Gengar','Lapras','Make my card','Copy invite'])await click(page,name);
  const invitation=await copied(page);
  expect(invitation).toContain('before you see mine');
  const link=invitation.split(' ').pop()!;
  expect(link).toContain('/picks#v1=25.94.131');
  await page.goto(link);
  await expect(page.locator('.picks-card')).toHaveCount(0);
  for(const name of ['Pikachu','Gengar','Eevee','Compare picks','Copy reply'])await click(page,name);
  expect(await copied(page)).toContain('2 of 3');
  expect(await copied(page)).toContain('/picks#v1=25.94.133');
  expect(await copied(page)).not.toContain('25.94.131');
  expect((await log(page)).map(e=>e[1])).toEqual(expect.arrayContaining(['picks_invite_copied','picks_friend_open','picks_compare','picks_reply_copied']));
});
