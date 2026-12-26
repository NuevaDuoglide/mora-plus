# Mora+

Mora+ is a MyRepublic MarTech Hackathon prototype for following broadband disruptions through per-service recovery. The prototype combines customer support, incident review, technician handoff, and per-service recovery. Historical public observations have their own view.

## Run locally

Use Node 22.24.0 and npm 10.9.9.

```bash
npm ci
npm run dev
```

Open the Vite URL shown in the terminal. `/#/observed` shows the pinned historical public data. `/#/demo/s1`, `/#/demo/s2` and `/#/demo/s3` display computed scenario checkpoints. Open a checkpoint’s customer link to use its simulated state, or visit `/#/customer` directly for the default S1 view.

```bash
npm run check
npm audit --audit-level=high
npm exec -- playwright install chromium
npm run test:e2e
```

The offline check validates the pinned public data, the separately versioned fictional fixture, scenario reconciliation and the static build. Live maintenance commands and attribution are documented in [Data acquisition](docs/DATA_ACQUISITION.md).

## Evidence

- [Stage readiness](reports/readiness.json) and [test report](docs/TEST_REPORT.md)
- [Desktop shell](reports/screenshots/chromium-desktop.png) and [mobile shell](reports/screenshots/chromium-mobile.png)
- [Source decisions](docs/DATA_SOURCE_REGISTER.md) and [synthetic checkpoints](reports/kpi-reconciliation.json)
- [Architecture](docs/ARCHITECTURE.md), [privacy](docs/PRIVACY_AND_SAFETY.md) and [contributing](CONTRIBUTING.md)

`src/domain` contains the scenario policies. `src/data/public` contains approved-for-review public snapshot artifacts and provenance. Acquisition and evidence tools live in `scripts`. Project UI credits and data terms are in [Third-party notices](THIRD_PARTY_NOTICES.md).

The Stage 6 local audit is complete. Open `/#/ops`, `/#/technician`, or `/#/observed` for the dashboards. Load a case checkpoint before opening `/#/business` to inspect the same run. Run `npm run release:check` for Chromium and the loopback security checks. Set `MORA_CROSS_BROWSER=1` to include Firefox and WebKit after installing their Playwright dependencies. To recapture the proposal figures locally, run `npm run capture:demo`. See [release verification](docs/DEPLOYMENT.md) for the Stage 7 GitHub and Vercel handoff. The project license awaits team confirmation.
