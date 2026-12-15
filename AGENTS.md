# TypeMatchup release follow-through

## Cloudflare static cache

- Run `npm run verify` first, then `npm run cf:build`. The latter populates static assets. Keep the resulting `.next` and `.open-next` together until checks and discovery finish. Another Next build changes the build ID.
- For a staged release, run `npx wrangler versions upload`, then `npm run cf:preview -- <version-uuid>` with the full uploaded UUID. Verify the changed feature separately. The Wrangler build hook checks local cache files even on a direct upload.
- After release approval and CI, confirm the merged tree matches the preview and production has not changed. Use `npm run cf:promote -- <version-uuid>` for a 100% rollout. It checks the preview again before switching and checks www afterwards. A direct `wrangler versions deploy` skips these checks. The separate `npm run deploy` path builds, deploys directly and checks www.
- On a failed live check, stop search submissions and inspect the active version. Use `npm run cf:live` with the same build to recheck. There is no automatic rollback.

## Production content discovery

The owner requests GSC, Bing and generative search discovery checks on every production content release. Keep preview and staging URLs out of submissions. Follow operations/optimization-rules.md and track the release in the maintenance record.

1. After live smoke tests, confirm the new content and meaningful last-modified dates on www. Run `node scripts/release-discovery.mjs /changed-path /another-path` using only new or materially edited indexable canonical pages. Update llms.txt for changed tool capabilities. Handle removed URLs separately.
2. Run the same command once with `--submit` for Bing IndexNow. It uses the existing public key file. HTTP 200 means received and 202 means pending key verification. Do not resubmit an accepted batch to another endpoint.
3. The command can also submit the sitemap with a preauthorized GSC_SITEMAP_ACCESS_TOKEN. Otherwise submit sitemap.xml in the verified https://www.typematchup.org/ Search Console property using the signed-in UI. Prioritize URL Inspection for the most important changed page. Check prior requests and avoid repeated URL requests for the same revision. Do not repurpose the read-only weekly reporting credential.
4. For AI search, verify public robots rules, the rendered text and canonical links, relevant crawlable internal links and the discovery file. IndexNow also covers participating AI search services. There is no generic GEO submission endpoint. Never claim indexing or AI citation based on submission.
5. Record live URLs, release identifier, timestamp, status and any follow-up for each channel. Separate pending actions from confirmed receipts. No repeated notifications on unchanged releases.
