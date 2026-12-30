# Stage 6 release verification

The local production artifact is a static Vite build in `dist`. The hash router keeps deep links on the site root. Stage 6 verified the static build locally. Stage 7 records hosted verification for the production release.

## Run the local gate

```bash
npm ci
npm exec -- playwright install --with-deps chromium firefox webkit
MORA_CROSS_BROWSER=1 npm run release:check
npm audit --audit-level=high
```

The cross-browser option runs the release audit in Firefox and WebKit alongside the standard Chromium suite. For Chromium alone, omit `MORA_CROSS_BROWSER` and install Chromium. The tests start Vite's loopback preview with the same response header values configured for Vercel. HSTS is configured for hosted HTTPS and excluded from the HTTP loopback test. Run with `CAPTURE_STAGE_6=1` to capture the 320 px audit screenshots.

## Hosted handoff

1. Team A and D confirm the repository and Vercel project. Connect the approved GitHub repository in the team's Vercel workspace. Use Node 22, the repository root and the checked-in Vite settings. The build runs `npm ci` and `npm run build`, then serves `dist`.
2. Open the approved preview from a fresh browser and verify root, direct hash routes, reload, same-origin assets, security headers, mobile layout and one guided scenario. Record the Git SHA, preview URL, and actual build and browser results. Keep the team's preview access settings.
3. After owner approval and CI, verify the stable production HTTPS alias in a logged-out desktop and mobile browser. Check header values including HSTS, the observed-data labels, scenario flow and the absence of a deployment protection prompt. Record the deployed Git SHA and production deployment ID.
4. Generate the judge QR only after the stable public URL is verified. Review the proposal export on two physical devices. Keep a previous verified deployment available for rollback and recheck the stable hostname after a rollback.

The configured CSP allows local scripts and stylesheets and the dynamic chart style attributes. It restricts background connections and disallows embedding, inline scripts, and form navigation. The policy is a containment layer for the public simulation. The customer identity gate is part of that simulation.

[Vercel project configuration](https://vercel.com/docs/project-configuration) · [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [OWASP Content Security Policy guidance](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)

## Stage 7 release handoff

The approved public repository is [NuevaDuoglide/mora-plus](https://github.com/NuevaDuoglide/mora-plus). The public history starts from a verified source snapshot. The existing development history remains in the original workspace. The owner can invite teammates through the repository's collaborator settings once their GitHub handles are available.

Record the successful Actions run, Vercel build, source commit, production deployment ID, and stable alias in the release draft. The checked-in CORS header limits cross-origin reads to the assigned production origin. Update it if the stable production domain changes. Run the production verification on a clean checkout of that commit with npm dependencies and Playwright Chromium installed.

```bash
npm run generate:qr -- --url "${MORA_PRODUCTION_ORIGIN}/#/demo" --commit "$MORA_PRODUCTION_SHA"
```

The verifier requires the approved stable production alias and compares the anonymously served files byte-for-byte with a clean local build. It checks the configured HTTPS headers, runs the desktop and 390 px browser suites against the alias, and confirms that both the PNG and SVG decode to the same judge URL. A successful run writes the QR images, readable URL, browser screenshots, and machine evidence under `demo-assets/`. Review the exported proposal with two physical devices when available.

Use [the GitHub release draft](RELEASE_NOTES.md) as the release body. Once the owner approves publication, target the verified production commit for `v0.1.0-hackathon` and attach the generated assets. Keep the stable Vercel alias assigned through judging. If a production deployment fails and a known-good deployment is available, use Vercel's Instant Rollback and verify the public alias again. For an initial release with no previous deployment, redeploy the last verified commit after resolving the failure.

[Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github) · [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback) · [GitHub release CLI](https://cli.github.com/manual/gh_release_create)

## Production evidence

The Git-linked deployment dpl_Gehw8eY4KHUGf9tWjRL4HdWFttxC promoted commit 85e862aa100f5f6502b36e6ea4738d24ea8f7a3a to the stable alias. The release draft contains the QR files, text URL, production screenshots and deployment evidence. The previous deployment had a wildcard CORS response. If recovery is needed before a newer known-good deployment exists, redeploy the verified commit recorded here. [Judge demo](https://mora-plus-five.vercel.app/#/demo) · [GitHub Actions](https://github.com/NuevaDuoglide/mora-plus/actions/runs/51895421457) · [Vercel build](https://vercel.com/wisnu-duoglides-projects/mora-plus/Gehw8eY4KHUGf9tWjRL4HdWFttxC) · [Release draft](https://github.com/NuevaDuoglide/mora-plus/releases/tag/untagged-bdf413d7c1281079add7)

## Stage 8 release gate

Keep the existing Vercel Git integration and static Vite build. Stage 8 uses the same production response policy. Verify the draft PR checks and review the local evidence before team approval. If Vercel creates a preview, verify the preview separately from production.

After approval and release through the existing workflow, verify the commit and stable public alias in a clean logged-out browser. Open the deep link directly, identify a fictional customer, send a chat prompt and repeat on a phone. Check headers and asset parity. Generate the QR only against the verified Stage 8 production URL. The existing Stage 7 hosted evidence and QR are historical.
