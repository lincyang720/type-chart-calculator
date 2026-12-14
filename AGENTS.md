# TypeMatchup release follow-through

The owner requests GSC, Bing and generative search discovery checks on every production content release. Keep preview and staging URLs out of submissions. Follow operations/optimization-rules.md and track the release in the maintenance record.

1. After live smoke tests, confirm the new content and meaningful last-modified dates on www. Run `node scripts/release-discovery.mjs /changed-path /another-path` using only new or materially edited indexable canonical pages. Update llms.txt for changed tool capabilities. Handle removed URLs separately.
2. Run the same command once with `--submit` for Bing IndexNow. It uses the existing public key file. HTTP 200 means received and 202 means pending key verification. Do not resubmit an accepted batch to another endpoint.
3. The command can also submit the sitemap with a preauthorized GSC_SITEMAP_ACCESS_TOKEN. Otherwise submit sitemap.xml in the verified https://www.typematchup.org/ Search Console property using the signed-in UI. Prioritize URL Inspection for the most important changed page. Check prior requests and avoid repeated URL requests for the same revision. Do not repurpose the read-only weekly reporting credential.
4. For AI search, verify public robots rules, the rendered text and canonical links, relevant crawlable internal links and the discovery file. IndexNow also covers participating AI search services. There is no generic GEO submission endpoint. Never claim indexing or AI citation based on submission.
5. Record live URLs, release identifier, timestamp, status and any follow-up for each channel. Separate pending actions from confirmed receipts. No repeated notifications on unchanged releases.
