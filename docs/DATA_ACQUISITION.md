# Public data acquisition

Public source maintenance is explicit. CI, build and browser operations use the pinned files. The commands below require Node 22.24.0 and the package lock. The MyRepublic capture additionally requires Playwright Chromium.

```bash
npm ci
npm exec -- playwright install chromium
npm run data:discover
npm run data:normalize
npm run data:validate -- --offline
npm run data:report -- --offline
```

Discovery retrieves the two official MyRepublic pages first, then bounded IODA and RIPE Atlas data. To replay individual sources with the pinned windows use the following commands.

```bash
npm run data:fetch -- --source references
npm run data:fetch -- --source ioda --from 2026-12-23T00:00:00Z --to 2026-12-24T00:00:00Z --scope ID
npm run data:fetch -- --source atlas --from 2026-12-23T00:00:00Z --to 2026-12-23T02:00:00Z --scope ID
npm run data:normalize
```

- API requests use HTTPS, 12-second timeouts, a maximum of two attempts with backoff and bounded response streams. Rate-limit delays beyond the retry budget stop the request. IODA uses a maximum 24h window aligned to five minutes, country identity ID and datasource BGP. RIPE Atlas uses a maximum six-hour window aligned to fifteen minutes, public ping measurement 1001 and a bounded page of 24 public, currently connected probes listed in Indonesia. Probe IDs are verified in memory and included only in the upstream request.
- The bounded capture of each official MyRepublic page runs in Chromium with a same-origin GET allowlist, document and wait limits, and a resource budget. Visible adjacent fact text confirms the reference and is hashed separately from the response body. Source page contents and contact details are discarded.
- Normalization verifies publication eligibility and consistency before writing the derived artifacts by atomic replacement. Failure or insufficient coverage retains a previously verified snapshot and records candidates in ignored local cache. All windows remain historical and carry retrieval time separately. `data:normalize -- --offline` reads and validates the pinned artifacts without refreshing them.
- HTTP status, timestamps, actual request parameters other than probe IDs, content type and input hashes are recorded in [public-acquisition.json](../reports/public-acquisition.json). Output hashes, fields, counts and disposal decisions are recorded in the [source manifest](../src/data/public/source-manifest.json). The validator applies strict schema, source links, artifact and response hashes, coverage, units and protected data checks.
- The final reproducible acquisition returned HTTP 200 for all nine retrieval endpoints and pages. An earlier run on 24 Dec timed out rendering the package at 12:06:43 UTC after HTTP 200, and the Atlas transport failed before receiving HTTP status at 12:06:58 UTC. The same-site resource budget was increased for the catalog, and direct IPv4 HTTPS fixed Atlas. IODA’s earlier entity path probe returned HTTP 404. The final pipeline uses the documented entity query.
- The independent Atlas cross-check made a second bounded read and recomputed all sixteen values and denominators. It matched the pinned response hash and all aggregates. [Cross-check evidence](../reports/atlas-crosscheck.json)

## Interpretation

RIPE Atlas is a purposive small sample with one target. Country codes are source probe metadata. The figures characterize the selected observed paths, with no validated ASN/operator attribution or national representativeness. Zero observed loss is a reported result for the measured packets. Inadequate samples produce a null. IODA returned no alert for the queried 24h window. Other outages may be outside the selected source, scope or time.

For raw RIPE Atlas data and source references consult their respective official pages. [RIPE Atlas measurement](https://atlas.ripe.net/measurements/1001/) · [IODA Indonesia](https://ioda.inetintel.cc.gatech.edu/country/ID)
