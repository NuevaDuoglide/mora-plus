# Mora+

Mora+ is a MyRepublic MarTech Hackathon prototype for following broadband disruptions through verified recovery in a WhatsApp-channel simulation. It also demonstrates fictional invoices, payments, package upgrades and loyalty offers. Historical public observations have their own view.

## Run locally

Use Node 22.24.0 and npm 10.9.9.

```bash
npm ci
npm run dev
```

Open the Vite URL with `/#/demo` and select a fictional number such as **000026**. The judge controls, chat and customer evidence share the same simulation. On mobile, open the scenario and evidence drawers from the conversation. See the [3–4 minute walkthrough](docs/STAGE8_JUDGE_WALKTHROUGH.md).

The existing `/#/demo/s1`, `/#/demo/s2` and `/#/demo/s3` routes display canonical checkpoints. `/#/customer`, `/#/ops`, `/#/technician`, `/#/business` and `/#/audit` provide the legacy views. `/#/observed` shows the pinned historical public data. `/#/business/economics` opens proposal v2 and the historical v1 model is linked there.

```bash
npm run check
npm audit --audit-level=high
npm exec -- playwright install chromium
npm run test:e2e
```

The offline check validates the pinned public data, the separately versioned fictional fixture, scenario reconciliation and the static build. Live maintenance commands and attribution are documented in [Data acquisition](docs/DATA_ACQUISITION.md).

## Evidence

- [Stage readiness](reports/readiness.json) and [test report](docs/TEST_REPORT.md)
- [Stage 8 desktop simulator](reports/screenshots/stage8/01_simulator_desktop.png) and [mobile conversation](reports/screenshots/stage8/02_simulator_mobile.png)
- [Source decisions](docs/DATA_SOURCE_REGISTER.md) and [synthetic checkpoints](reports/kpi-reconciliation.json)
- [Architecture](docs/ARCHITECTURE.md), [privacy](docs/PRIVACY_AND_SAFETY.md) and [contributing](CONTRIBUTING.md)

`src/domain` contains the scenario policies. `src/data/public` contains approved-for-review public snapshot artifacts and provenance. Acquisition and evidence tools live in `scripts`. Project UI credits and data terms are in [Third-party notices](THIRD_PARTY_NOTICES.md).

Open `/#/ops`, `/#/technician`, or `/#/observed` for the dashboards. Load a case checkpoint before opening `/#/business` to inspect the same run. Run `npm run release:check` for Chromium and the loopback security checks. Set `MORA_CROSS_BROWSER=1` to include Firefox and WebKit after installing their Playwright dependencies. To recapture the Stage 8 walkthrough from the production bundle, run `npm run capture:demo -- --stage8`. See [release verification](docs/DEPLOYMENT.md) for the Stage 7 GitHub and Vercel handoff. The project license awaits team confirmation.
