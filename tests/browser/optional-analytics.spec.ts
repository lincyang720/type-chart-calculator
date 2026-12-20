import { test, expect, type BrowserContext, type Page } from '@playwright/test';

const key = 'tm-ga4-optional-v1';
const path = '/type-coverage-calculator';
const script = '#google-analytics-script';
const region = (page: Page) => page.getByRole('region', { name: 'Optional analytics' });
const control = (page: Page, name: string) => region(page).getByRole('button', { name });
const events = (page: Page) => page.evaluate(() => ((window as any).dataLayer || [])
  .filter((e: any) => e[0] === 'event').map((e: any) => e[1]));
const disabled = (page: Page) => page.evaluate(() => !!(window as any)['ga-disable-G-37RP6M77TC']);

async function mock(context: BrowserContext, status = 3, flag = '') {
  const requests: string[] = [];
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    requests.push(url.hostname);
    return route.abort();
  });
  await context.addInitScript(({status, flag, key}) => {
    const w = window as any;
    localStorage.setItem('typematchup-analytics-consent', 'accepted');
    if (flag === 'expired' || flag === 'seed') localStorage.setItem(key, JSON.stringify({
      choice: 'accepted', expires: Date.now() + (flag === 'expired' ? -100 : 100000),
    }));
    if (flag === 'gpc') Object.defineProperty(navigator, 'globalPrivacyControl', {value:true});
    if (flag === 'storage') Object.defineProperty(window, 'localStorage', {get: () => { throw Error('blocked'); }});
    if (flag === 'missing') return;
    w.googlefc = {
      callbackQueue: {push: (cb:any) => {
        w.notify = cb.CONSENT_MODE_DATA_READY;
        w.notify?.();
      }},
      getGoogleConsentModeValues: () => ({analyticsStoragePurposeConsentStatus: status}),
    };
  }, {status, flag, key});
  return requests;
}

test('optional analytics starts only on explicit consent and does not replay earlier edits', async ({context,page}) => {
  const requests = await mock(context);
  await page.goto(path);
  await expect(region(page)).toBeVisible();
  await expect(page.locator(script)).toHaveCount(0);
  const move = (name:string) => page.getByRole('checkbox', {name, exact:true});
  await move('Ice').check();
  await expect(page.getByRole('region',{name:'Dual-type coverage'})).toBeVisible();
  await control(page,'Allow Google Analytics').click();
  await expect(page.locator(script)).toHaveCount(1);
  expect(await events(page)).toEqual([]);
  await move('Fire').check();
  await expect.poll(() => events(page)).toContain('moves_result');
  const other = await context.newPage();
  await other.goto(path);
  await expect(other.locator(script)).toHaveCount(1);
  await control(other,'Change analytics choice').click();
  await control(other,'Decline Google Analytics').click();
  await expect.poll(() => disabled(page)).toBe(true);
  expect(await disabled(other)).toBe(true);
  await page.bringToFront();
  const before = await events(page);
  await move('Grass').check();
  expect(await events(page)).toEqual(before);
  await control(page,'Change analytics choice').click();
  await control(page,'Allow Google Analytics').click();
  await expect.poll(() => disabled(page)).toBe(false);
  await move('Ghost').check();
  await expect.poll(() => events(page)).toContain('moves_refine');
  expect(requests.filter(h => h==='www.googletagmanager.com')).toHaveLength(2);
  const commands=await page.evaluate(()=>(window as any).dataLayer.map((a:any)=>a[0]));
  expect(commands.filter((v:string)=>v==='config')).toHaveLength(1);
  expect(commands).not.toContain('consent');
});

test('fresh denial and an expired grant do not trigger script loading', async ({page,context}) => {
  const requests = await mock(context,3,'expired');
  await page.goto(path);
  await control(page,'Decline Google Analytics').click();
  await expect(region(page)).toContainText('Google Analytics is off');
  expect(requests).not.toContain('www.googletagmanager.com');
});

test('a later CMP refusal takes priority over an optional grant', async ({page,context}) => {
  await mock(context,3,'seed');
  await page.goto(path);
  await expect(page.locator(script)).toHaveCount(1);
  await page.evaluate(()=>{
    const w = window as any;
    w.googlefc.getGoogleConsentModeValues=()=>({analyticsStoragePurposeConsentStatus:2});
    w.notify();
  });
  await expect(region(page)).toHaveCount(0);
  expect(await disabled(page)).toBe(true);
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBeNull();
});

for (const [status, flag] of [[0,'seed'],[2,'seed'],[4,'seed'],[3,'gpc'],[3,'storage'],[3,'missing']] as const) {
  test('no optional prompt or tracking for '+status+' '+flag, async ({page,context})=>{
    const requests=await mock(context,status,flag);
    await page.goto(path);
    await page.getByRole('checkbox',{name:'Ice',exact:true}).check();
    await expect(page.getByRole('region',{name:'Dual-type coverage'})).toBeVisible();
    await expect(region(page)).toHaveCount(0);
    expect(requests).not.toContain('www.googletagmanager.com');
    expect(await events(page)).toEqual([]);
  });
}

test('a saved refusal stays off across reloads and legacy opt-ins', async ({page,context})=>{
  const requests=await mock(context);
  await page.goto(path);
  await control(page,'Decline Google Analytics').click();
  await page.reload();
  await expect(region(page)).toContainText('Google Analytics is off');
  expect(requests).not.toContain('www.googletagmanager.com');
});

test('Google grant keeps the original path with no extra prompt',async({page,context})=>{
  await mock(context,1);
  await page.goto(path);
  await expect(page.locator(script)).toHaveCount(1);
  await expect(region(page)).toHaveCount(0);
  await page.evaluate(()=>{
    const w = window as any;
    w.googlefc.getGoogleConsentModeValues=()=>({analyticsStoragePurposeConsentStatus:2});
    w.notify();
  });
  expect(await disabled(page)).toBe(true);
  await page.getByRole('checkbox',{name:'Ice',exact:true}).check();
  expect(await events(page)).toEqual([]);
});

test('a late choice never silently grants permission when writing preferences fails', async ({page,context})=>{
  const requests = await mock(context);
  await page.goto(path);
  await expect(region(page)).toBeVisible();
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('blocked')}});
  await control(page,'Allow Google Analytics').click();
  await expect(region(page).getByRole('alert')).toContainText('could not be saved');
  expect(await disabled(page)).toBe(true);
  expect(requests).not.toContain('www.googletagmanager.com');
});
