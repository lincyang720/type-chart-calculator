// Check generated HTML as served to crawlers, including titles added by layouts.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir = '.next/server/app';
const sitemap = readFileSync(dir + '/sitemap.xml.body','utf8');
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
assert(paths.length > 0);
const issues = [];
const titles = new Map();
for (const path of paths) {
  const source = readFileSync(dir + (path === '/' ? '/index' : path) + '.html','utf8');
  const head = source.split('</head>')[0];
  const headings = [...source.matchAll(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/gi)];
  const pageTitles = [...head.matchAll(/<title>(.*?)<\/title>/gis)];
  const title = (pageTitles[0]?.[1] || '').replace(/&(?:#\d+|#x[\da-f]+|\w+);/gi,'X').trim();
  const descriptions = [...head.matchAll(/<meta\s+[^>]*name="description"[^>]*>/gi)];
  if (headings.length !== 1 || !headings[0][1].replace(/<[^>]*>/g,'').trim()) issues.push(path + ' expected one visible H1');
  if (pageTitles.length !== 1 || !title || [...title].length >= 70) issues.push(path + ' title: ' + title);
  if (descriptions.length !== 1 || !/content="\s*[^"\s]/.test(descriptions[0][0])) issues.push(path + ' missing or duplicate description');
  if (path.startsWith('/blog/')) {
    if (titles.has(title)) issues.push(path + ' same title as ' + titles.get(title));
    titles.set(title,path);
  }
}
assert(!issues.length, issues.join('\n'));
console.log('Verified H1, title and description on ' + paths.length + ' sitemap pages.');
