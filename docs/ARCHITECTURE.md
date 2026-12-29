# Architecture

Mora+ is a static Vite and React application using TypeScript strict mode, hash routes, Zod contracts and source-local styles. npm and Node are pinned. Browser assets are served from one origin. The Stage 1 shell exposes a read-only checkpoint replay and the public-data table.

- `src/domain/` defines an append-only command log for fictional episodes. A pure command policy validates inputs, evaluates consent, and emits decisions. A projection derives current state or state at a historical cutoff. A caller supplies each run identity, and replay uses the deterministic fixture clock.
- `src/analytics/` reads projected synthetic data by run. Independently, the script in `scripts/scenario-evidence.ts` processes audit events, checks checkpoints and generates reconciliation evidence.
- `src/adapters/` projects authorized mock customer facts and answers from fixture knowledge. Operator and messaging integration remain proposed.
- `scripts/public-*.mjs` retrieves scoped public sources in a local command. Normalization validates, derives and allowlists the shareable fields before writing `src/data/public/`.
- The observed page consumes pinned immutable snapshots. Public probe coverage has no relationship to synthetic lines, node IDs or consent records.
- Vitest covers policies and data ingestion. Playwright checks two viewport profiles against the production preview with axe and tracked network requests. CI uses the pinned snapshots.

The later UI stages will use the same command engine for interactive workspaces and implement per-tab session persistence and reset.

## Stage 2 customer session

The customer routes and scenario checkpoint links share one tab-scoped session provider. The stored envelope contains a fixture version, run ID, whitelisted checkpoint, fictional persona, simulated verification state and validated customer commands. Reload reconstructs the chosen checkpoint and replays those commands through the domain engine. The public snapshot path remains independent. The conversation display is transient and never stores raw questions. Handoffs, consent, preferences and recovery actions use the append-only domain log.

## Stage 3 shared operation

The operations and technician views replay their validated commands in the same tab run as the customer. NOC review, notification sends, handoff transitions, assignment, approved window revisions, arrival and inspection append domain events. The operator role selector is the demo navigation. It does not represent production authorization.

The customer agent resolves supported Indonesian phrases and constrained variants to intents. The mock adapter receives a service-scoped facts projection and presentation preference, and can propose a handoff. The conversation dispatches only typed commands. Results distinguish customer confirmation, network verification, technician arrival and an estimate for restoration. Neither raw input nor a private operational payload is stored in the session.

## Stage 4 analytics

`selectScenario` builds a cohort from a single run and selected filters. `summarizeScenario` and the business view derive their counts and rates from that selection. Separate maturity cutoffs are reconstructed from the event sequence. The technician dashboard uses the same first-window arrival comparison as the business view. Audit projects safe typed event details and caps its table page size. CSV protects string cells that resemble spreadsheet formulas. Exports are generated locally.

The observed dashboard reads only validated pinned snapshots. Source choice and historical window are URL filters over those artifacts. The chart preserves the actual time spacing and avoids drawing across missing buckets. Link-only sources expose recorded verification and terms without bundling the restricted series.

## Stage 8 customer simulator

`/#/demo` opens the original Mora+ WhatsApp-channel simulation directly. Desktop uses a judge controller, conversation and evidence rail. Compact widths use native modal drawers for the controller and evidence, with a scrollable transcript and a composer sized to the visible viewport. The existing customer, canonical checkpoint and operating routes still use the same session provider.

The Stage 8 variant extends the canonical fixture with version `mora-plus-lifecycle-v1`. The judge catalog builds typed command sequences. The command engine validates each step, projects it into the append-only event log and evaluates service and marketing policies. The lifecycle transcript reads delivered notices, safe intent markers and commercial events for the verified fictional line. Reactive text uses the service-scoped mock adapter facts as of the event sequence. Confirmed network scope and outreach use the same records read by operations, business and audit. Projections reject events from a different run, fixture or variant.

The existing adapter can be replaced by an authorized Meta Business Agent integration. The prototype uses the deterministic adapter and offline simulation records.
