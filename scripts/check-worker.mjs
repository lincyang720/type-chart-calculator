import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { checkAssets, site, waitForSite } from './worker-checks.mjs';

const [mode, version, ...options] = process.argv.slice(2);
try {
  const build = checkAssets();
  console.log(`Worker ${build.id}: ${build.routes.length} prerender caches verified in ASSETS`);
  if (mode === 'preview' || mode === 'promote') {
    assert.match(version ?? '', /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/, 'Pass the full Worker version UUID');
    const preview = `https://${version.slice(0, 8)}-type-chart-calculator.lincyang85.workers.dev`;
    await waitForSite(preview, build);
    if (mode === 'promote') {
      assert(options.length === 0 || (options.length === 2 && options[0] === '--message'), 'Only --message is supported');
      execFileSync('wrangler', ['versions', 'deploy', version + '@100%', '--yes', ...options], { stdio: 'inherit' });
      await waitForSite(site, build);
    }
  } else if (mode === 'live') {
    await waitForSite(site, build);
  } else {
    assert.equal(mode, 'assets', 'Expected assets, preview, promote, or live');
  }
} catch (error) {
  console.error(error.message);
  if (error.code === 'ENOENT') console.error('Missing build files. Run npm run cf:build before uploading.');
  process.exitCode = 1;
}
