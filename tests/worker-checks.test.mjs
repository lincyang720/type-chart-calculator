import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { checkAssets, checkSite, site, waitForSite } from '../scripts/worker-checks.mjs';

const routes = ['/', '/sitemap.xml', '/types/dark', '/types/ghost', '/types/steel-fairy',
  '/pokemon/garchomp', '/blog/every-4x-weakness-gen-9', '/pokemon/team-calculator'];
const pages = routes.filter(path => path !== '/sitemap.xml');
const xml = paths => '<urlset>' + paths.map(p => '<url><loc>' + site + p + '</loc></url>').join('') + '</urlset>';
const build = { id: 'a-bc', paths: [...pages].sort() };

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'worker-checks-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function put(path, contents) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), contents);
  }
  put('.next/BUILD_ID', build.id);
  put('.next/prerender-manifest.json', JSON.stringify({ routes: Object.fromEntries(routes.map(p => [p, {}])) }));
  put('.next/server/app/sitemap.xml.body', xml(pages));
  put('.open-next/server-functions/default/handler.mjs', 'build=a-bc');
  for (const p of routes) {
    const file = build.id + (p === '/' ? '/index' : p) + '.cache';
    const content = p === '/sitemap.xml' ? JSON.stringify({ body: xml(pages) }) : 'cached';
    put('.open-next/cache/' + file, content);
    put('.open-next/assets/cdn-cgi/_next_cache/' + file, content);
  }
  return { root, put };
}

test('reject missing or stale ASSETS even when the OpenNext source cache is present', t => {
  const { root, put } = fixture(t);
  assert.equal(checkAssets(root).id, build.id);
  const file = '.open-next/assets/cdn-cgi/_next_cache/a-bc/types/dark.cache';
  put(file, 'older');
  assert.throws(() => checkAssets(root), /stale uploaded cache/);
  rmSync(join(root, file));
  assert.throws(() => checkAssets(root), /ENOENT/);
});

test('reject a local sitemap missing the article section', t => {
  const { root, put } = fixture(t);
  put('.next/server/app/sitemap.xml.body', xml(pages.filter(p => !p.startsWith('/blog/'))));
  assert.throws(() => checkAssets(root), /missing prerendered blog/);
});

const respond = (paths = pages, status = 200, id = build.id) => async url => url.endsWith('/sitemap.xml')
  ? new Response(xml(paths), { headers: { 'content-type': 'application/xml' } })
  : new Response(`<!--${id.replaceAll("-", "_")}--><script>${JSON.stringify(JSON.stringify({ b: id }))}</script><link rel="canonical" href="${url}"><h1>Test</h1>`, { status });

test('reject partial sitemaps and same-size substitutions', async () => {
  for (const paths of [pages.slice(1), [...pages.slice(1), '/other']]) {
    await assert.rejects(checkSite(site, build, respond(paths)), /Sitemap: expected/);
  }
});

test('a 404, redirect or different build cannot pass a release check', async () => {
  await assert.rejects(checkSite(site, build, respond(pages, 404)), /HTTP 404/);
  await assert.rejects(checkSite(site, build, respond(pages, 301)), /HTTP 301/);
  await assert.rejects(checkSite(site, build, respond(pages, 200, 'xyz')), /different build/);
});

test('allow propagation, then fail closed on persistent errors', async t => {
  t.mock.method(console, 'warn', () => {});
  t.mock.method(console, 'log', () => {});
  let attempts = 0;
  const pause = async () => {};
  const check = () => checkSite(site, build, respond(pages, ++attempts === 1 ? 404 : 200));
  await waitForSite(site, build, check, pause);
  assert.equal(attempts, 2);
  await assert.rejects(waitForSite(site, build, async () => { throw Error('offline'); }, pause), /Stop before/);
});

test('allow Cloudflare preview noindex without weakening production checks', async t => {
  t.mock.method(console, 'log', () => {});
  const request = async url => {
    const res = await respond()(site + new URL(url).pathname);
    res.headers.set('x-robots-tag', 'noindex');
    return res;
  };
  await checkSite('https://preview.example', build, request);
  await assert.rejects(checkSite(site, build, request), /disallows indexing/);
});
