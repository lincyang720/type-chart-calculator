import {test, expect, type Page} from '@playwright/test';
import {readDraft, typeLeads} from '../../lib/typeDraft';

async function setup(page: Page, allowed = true) {
  await page.route('https://**/*', r=>r.abort());
  await page.addInitScript(consent=>{
    const w = window as any;
    if (consent) localStorage.setItem('typematchup-analytics-consent', 'accepted');
    w.googlefc = {callbackQueue:{push:(c:any)=>c.CONSENT_MODE_DATA_READY?.()},
      getGoogleConsentModeValues:()=>({analyticsStoragePurposeConsentStatus:consent ? 1 : 0})};
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async (value:string)=>{
      if (!consent) throw Error('blocked');
      w.copied=value;
    }}});
  },allowed);
}
const events = (p:Page)=>p.evaluate(()=>Array.from((window as any).dataLayer??[],(e:any)=>Array.from(e)).filter(e=>e[0]==='event'));
const names = async (p:Page)=>(await events(p)).map(e=>e[1]);
const lineup = (p:Page)=>p.locator('.tm-slot[data-filled=true] .tm-card-name').allInnerTexts();
const link = (p:Page)=>p.evaluate(()=>String((window as any).copied).split(' ').pop()!);
const panel = (p:Page)=>p.getByRole('region',{name:'One swap challenge'});

test('entry allowlist and roster match, malformed challenges do not replace a team',async ({page})=>{
  const squad = '#swap=tinkaton,dragonite,swampert,blissey,calyrexshadow,clefable';
  for(const hash of ['#build=', '#build=mew', '#build=scizor&build=lanturn', '#swap=foo', squad+',foo',
    squad+'&change=0.pikachu', squad+'&change=2.dragonite', squad+'&change=4.clefable',
    squad+'&change=6.unknown', squad+'&change=1.pikachu&change=2.mew', squad.replace('clefable','dragonite')]) {
    expect(readDraft(hash)).toBeNull();
  }
  await setup(page);
  for(const slug of ['dark','steel','water-ground','normal-ice']) {
    await page.goto('/types/'+slug);
    await expect(page.locator('a[href*="#build="]')).toHaveCount(0);
  }
  for(const [slug,name] of Object.entries(typeLeads)) {
    const id=name.toLowerCase();
    expect(readDraft('#build='+id)?.members[0].types.slice().sort()).toEqual(slug.split('-').sort());
    await page.goto('/types/'+slug);
    const button = page.getByRole('link',{name:'Build around '+name});
    await button.scrollIntoViewIfNeeded();
    await expect.poll(()=>names(page)).toContain('draft_entry_visible');
    await button.click();
    await expect(panel(page)).toContainText('Cover for '+name);
    await expect(page.locator('#coverage-heading')).toBeInViewport();
    const team=await lineup(page);
    expect(team[0]).toBe(name);
    expect(new Set(team).size).toBe(6);
    await expect.poll(()=>names(page)).toContain('draft_invite_visible');
    expect(await names(page)).not.toContain('builder_result');
    await page.evaluate(()=>{location.hash='build=invalid'});
    await expect(page.getByRole('alert').filter({hasText:'invalid'})).toBeVisible();
    expect(await lineup(page)).toEqual(team);
    page.once('dialog', d=>d.dismiss());
    await page.evaluate(()=>{location.hash='build=scizor'});
    await expect.poll(()=>page.evaluate(()=>location.hash)).toBe('');
    expect(await lineup(page)).toEqual(team);
    await page.getByRole('button',{name:'Undo auto-fill'}).click();
    await expect(panel(page)).toHaveCount(0);
    expect(await lineup(page)).toEqual([name]);
  }
});

test('recipient compares one swap without typing, then replies with a single change',async ({page,browser})=>{
  await setup(page);
  await page.goto('/team-builder#build=tinkaton');
  await panel(page).getByText('Copy challenge for a friend').click();
  const initial=await lineup(page);
  const invite=await link(page);
  expect(invite).toContain('/team-builder#swap=');
  expect(await names(page)).toContain('draft_invite_copied');
  const friend=await browser.newPage({viewport:{width:320,height:568}});
  await setup(friend);
  await friend.goto(invite);
  await expect(panel(friend)).toBeInViewport();
  expect(await lineup(friend)).toEqual(initial);
  await expect.poll(()=>names(friend)).toContain('draft_swap_visible');
  expect(await names(friend)).not.toContain('draft_swap');
  await panel(friend).getByText('Swap one teammate').click();
  await friend.locator('.tm-picker-list button').first().click();
  await expect(panel(friend)).toContainText('Dragonite → Bulbasaur');
  await expect(panel(friend)).toContainText('Now exposed to Ground');
  await expect.poll(()=>names(friend)).toContain('draft_reply_visible');
  await panel(friend).getByText('Try a different swap').click();
  await friend.getByLabel('Team slot').selectOption('2');
  await friend.locator('.tm-picker-list button').nth(1).click();
  const changed=await lineup(friend);
  expect(changed.filter((name,i)=>name!==initial[i])).toHaveLength(1);
  await panel(friend).getByText('Copy my reply').click();
  const reply=await link(friend);
  expect(reply).toContain(invite+'&change=3.');
  expect(await names(friend)).toContain('draft_reply_copied');
  expect(JSON.stringify(await events(friend))).not.toMatch(/#swap|tinkaton|change=/i);
  expect(await lineup(page)).toEqual(initial);
  await friend.close();
  page.once('dialog', d=>d.accept());
  await page.goto(reply);
  await expect(panel(page)).toContainText('Your friend’s swap');
  expect(await lineup(page)).toEqual(changed);
  await page.reload();
  await expect.poll(()=>names(page)).toContain('draft_reply_open');
  await expect(panel(page).getByRole('button')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Clear team'}).click();
  await expect(panel(page)).toHaveCount(0);
});

test('denied clipboard and analytics use a manual, lineup-only fallback',async ({page})=>{
  await setup(page,false);
  await page.goto('/team-builder#build=scizor');
  await panel(page).getByText('Copy challenge for a friend').click();
  await expect(page.getByLabel('Swap link')).toHaveValue(/#swap=scizor(,[a-z0-9]+){5}$/);
  expect(await names(page)).toEqual([]);
});

test('a custom lineup replaces the old invitation and an import ends the challenge',async ({page})=>{
  await setup(page);
  await page.goto('/team-builder#build=tinkaton');
  await panel(page).getByText('Copy challenge for a friend').click();
  const old=await link(page);
  await page.getByRole('button',{name:'Change Dragonite in slot 2'}).click();
  await page.locator('.tm-picker-list button').first().click();
  await expect(panel(page)).not.toContainText('Copied.');
  await panel(page).getByText('Copy challenge for a friend').click();
  expect(await link(page)).not.toBe(old);
  expect(await link(page)).toContain('tinkaton,bulbasaur,');
  await page.locator('.tm-import summary').click();
  await page.getByLabel('Showdown team export').fill('Pikachu');
  await page.getByRole('button',{name:/Replace team/}).click();
  await expect(panel(page)).toHaveCount(0);
});
