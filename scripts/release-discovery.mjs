// Run after production smoke tests, never against a preview. Dry run by default.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { checkSite, readBuild, site as origin } from './worker-checks.mjs';

const site = origin + '/';
const sitemap = site + 'sitemap.xml';
const args = process.argv.slice(2);
const submit = args.includes('--submit');
const urls = [...new Set(args.filter(p => p !== '--submit').map(path => {
  assert.match(path, /^\/[a-z0-9/-]*$/);
  const url = new URL(path, site);
  assert.equal(url.origin + '/', site);
  return url.href;
}))];
assert(urls.length > 0, 'Provide the changed canonical paths, e.g. /team-builder');
const request = (url, options = {}) => fetch(url, {redirect:'error', signal:AbortSignal.timeout(25000), ...options});
async function read(url) {
  const response = await request(url);
  assert.equal(response.status, 200, url);
  assert(!/noindex/i.test(response.headers.get('x-robots-tag') ?? ''), url);
  return response.text();
}
const [robots, discovery, keyFile] = await Promise.all(
  ['robots.txt', 'llms.txt', 'key.txt'].map(p => read(site + p))
);
const xml = await checkSite(origin, readBuild());
assert(robots.includes('Sitemap: ' + sitemap));
assert.match(robots, /User-Agent:\s*\*\s+Allow:\s*\/\s/i);
assert(!/^Disallow:\s*\//im.test(robots), 'Review new crawler restrictions manually before submission');
assert(discovery.includes(sitemap));
assert.equal(discovery.trim(), readFileSync('public/llms.txt', 'utf8').trim(), 'Discovery file has not reached production');
const key = keyFile.trim();
assert.match(key, /^[A-Za-z0-9-]{8,128}$/);
assert.equal(key, readFileSync('public/key.txt','utf8').trim());
for (const url of urls) {
  const variants = url === site ? [site, site.slice(0,-1)] : [url];
  assert(variants.some(href => xml.includes('<loc>' + href + '</loc>')), 'Missing from sitemap: ' + url);
  const html = await read(url);
  assert(variants.some(href => html.includes('rel="canonical" href="' + href + '"')), 'Canonical mismatch: ' + url);
  assert(!/<meta [^>]*name="(?:robots|googlebot|bingbot)"[^>]*noindex/i.test(html), url);
  assert(/<h1[ >]/i.test(html), 'Missing static heading: ' + url);
}
console.log(JSON.stringify({time:new Date().toISOString(), urls, sitemap, sitemapEntries:(xml.match(/<loc>/g) ?? []).length, publicChecks:'pass'}));
if (!submit) {
  console.log('Dry run. No notifications sent.');
} else {
  // Keep Google independent of IndexNow and of the read-only GSC reporting job.
  const token = process.env.GSC_SITEMAP_ACCESS_TOKEN;
  if (token) {
    try {
      const endpoint = 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(site) + '/sitemaps/' + encodeURIComponent(sitemap);
      const r = await request(endpoint, {method:'PUT', headers:{Authorization:'Bearer ' + token}});
      console.log('GSC sitemap HTTP', r.status, r.ok ? 'submitted' : 'use Search Console');
      if (!r.ok) process.exitCode = 1;
    } catch {
      console.error('GSC sitemap response unavailable. Check Search Console before retrying.');
      process.exitCode = 1;
    }
  } else {
    console.log('GSC sitemap pending. Use the verified www property in Search Console.');
  }
  const r = await request('https://www.bing.com/indexnow', {
    method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host:new URL(site).hostname, key, keyLocation:site + 'key.txt', urlList:urls}),
  });
  console.log('Bing IndexNow HTTP', r.status, r.status === 200 ? 'received' : r.status === 202 ? 'key verification pending' : 'check response');
  if (![200,202].includes(r.status)) process.exitCode = 1;
}
