import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export const site = 'https://www.typematchup.org';
const probes = ['/types/dark', '/types/ghost', '/types/steel-fairy', '/pokemon/garchomp',
  '/blog/every-4x-weakness-gen-9', '/pokemon/team-calculator'];

export function sitemapPaths(xml) {
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => {
    const parsed = new URL(url);
    assert.equal(parsed.origin, site, 'Unexpected sitemap origin');
    return parsed.pathname;
  });
  assert(paths.length && paths.length === new Set(paths).size, 'Empty or duplicate sitemap entries');
  return paths.sort();
}

export function readBuild(root = '.') {
  const read = name => readFileSync(join(root, '.next', name), 'utf8');
  const id = read('BUILD_ID').trim();
  assert.match(id, /^[\w-]+$/);
  const routes = Object.keys(JSON.parse(read('prerender-manifest.json')).routes);
  const xml = read('server/app/sitemap.xml.body');
  const paths = sitemapPaths(xml);
  const blogs = routes.filter(p => p.startsWith('/blog/'));
  assert(blogs.length && blogs.every(p => paths.includes(p)), 'Built sitemap is missing prerendered blog posts');
  for (const path of [...probes, '/sitemap.xml']) assert(routes.includes(path), 'Missing prerender ' + path);
  return { id, routes, xml, paths };
}

// The adapter reads ASSETS, not .open-next/cache. Match the manifest, not a fixed file count.
export function checkAssets(root = '.') {
  const build = readBuild(root);
  const dir = join(root, '.open-next');
  const assets = join(dir, 'assets/cdn-cgi/_next_cache', build.id);
  const handler = readFileSync(join(dir, 'server-functions/default/handler.mjs'));
  assert(handler.includes(build.id), 'Worker and .next BUILD_ID differ. Run npm run cf:build');
  for (const path of build.routes) {
    const file = (path === '/' ? 'index' : path.slice(1)) + '.cache';
    const source = readFileSync(join(dir, 'cache', build.id, file));
    const target = readFileSync(join(assets, file));
    assert(source.length && source.equals(target), 'Missing or stale uploaded cache for ' + path);
    if (path === '/sitemap.xml') assert(JSON.parse(target).body === build.xml, 'Stale sitemap cache');
  }
  return build;
}

export async function checkSite(origin, build, request = fetch) {
  async function read(path) {
    const res = await request(origin + path, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    assert.equal(res.status, 200, path + ' HTTP ' + res.status);
    // Workers version previews carry a platform noindex header.
    if (origin === site) assert(!/noindex/i.test(res.headers.get('x-robots-tag') ?? ''), path + ' disallows indexing');
    if (path === '/sitemap.xml') assert.match(res.headers.get('content-type') ?? '', /^(application|text)\/xml\b/i);
    return res.text();
  }
  const xml = await read('/sitemap.xml');
  const paths = sitemapPaths(xml);
  const missing = build.paths.filter(p => !paths.includes(p));
  assert(!missing.length && paths.length === build.paths.length,
    `Sitemap: expected ${build.paths.length}, got ${paths.length}. Missing: ${missing.slice(0, 4).join(', ')}`);
  await Promise.all(probes.map(async path => {
    const html = await read(path);
    // Next normalizes hyphens in the HTML comment. The embedded RSC payload keeps the original ID.
    assert(html.includes(String.raw`\"b\":\"${build.id}\"`), path + ' served a different build');
    assert(/<h1[ >]/.test(html) && html.includes('rel="canonical" href="' + site + path + '"'),
      path + ' missing H1 or canonical');
  }));
  console.log(`${origin} verified build ${build.id}, ${paths.length} sitemap URLs, ${probes.length} page probes`);
  return xml;
}

// A traffic switch can briefly return responses from the previous build.
export async function waitForSite(origin, build, check = checkSite, pause = delay) {
  for (const ms of [0, 5000, 10000, 20000, 30000]) {
    if (ms) await pause(ms);
    try {
      await check(origin, build);
      return;
    } catch (error) {
      console.warn(error.message);
    }
  }
  throw new Error(origin + ' did not pass release checks. Stop before search submissions and inspect deployment status.');
}
