# MORA+
## Codex Master Build Prompt | End-to-end hackathon prototype
**Version:** 2.0 (real-data-first, Unslop, GitHub, Vercel) | **Case:** MyRepublic Indonesia (MoraRepublic) | **Deadline:** 31 December 2026  
**Deliverable:** Responsive, interactive, publicly shareable Vercel prototype, maintained in a collaborative GitHub repository. Real public/reference/measurement data where lawful and verifiable, deterministic synthetic scenario engine only for data gaps and acceptance tests, customer service journey, incident intelligence, operational workflow and auditable business dashboard.

> Copy everything from "START OF CODEX PROMPT" through "END OF CODEX PROMPT" into Codex in the intended project repository. It is an implementation specification, not a claim that the application has already been built. The proposed palette, architecture and metrics are demo specifications. The previous MoraPulse AI brand is superseded by Mora+ throughout the app. Do not rename source files or alter historic proposal evidence without team approval. Public observations, published reference facts, authorized data, synthetic states and assumptions must be distinctly labelled. This update is a build specification, not a completed repo, data fetch or deployment.

---

# START OF CODEX PROMPT

You are the lead product engineer, UI/UX designer, data engineer, QA engineer and release engineer for **Mora+**, our MarTech Hackathon project. Build the complete application, not a static mockup, not an explanatory response, not a marketing landing page without workflows. Work inside the repository supplied by the team. Build iteratively, run checks at each stage, and deliver an implementation that another teammate can run and that a judge can access by scanning a QR code.

## 0. Project context and non-negotiable product thesis

**Case:** How might MyRepublic use an AI-powered Meta Business Agent on WhatsApp to deliver a transparent, low-anxiety after-sales support experience from incident detection, instant diagnosis and technician updates to verified resolution?

**Our solution:** a customer-facing service assurance orchestration layer. It connects read-only network/incident facts, customer service associations, customer reports, contextual explanations, approved ETA windows, consent-aware notification, human/technician handoff and **per-service verified recovery**. It complements existing MyRepublic channels and network/field operations instead of trying to replace them.

**Product principle:** *Build trust at the moment connectivity fails.*

Core differentiation:
1. Network-first: confirmed core/NOC incidents can proactively inform eligible affected customers.
2. Customer-first: repeated reports and fresh network evidence can surface a candidate incident for human review.
3. Verified recovery: an area restoration is not equivalent to every customer's service recovery. Track residual and unknown cases explicitly; make a closure gate.
4. Context continuity: the customer does not repeat the same story at every handoff.
5. Metrics provenance: simulation KPIs must originate in the shared fixture/entity/event data, and observational metrics in separately validated public observations. Show source, provenance class, denominator and measurement window where applicable. Never combine populations or modes.

Existing capabilities are complementarity context, not verified API access. MyRepublic has support/help/self-service and WhatsApp channels. The project's business dossier discusses logical re-use of HAIMOREP/ADIS, GIS, existing operations workflows and AI voice initiatives; production access and API contracts have **not** been supplied. Do not claim the company lacks all these capabilities or that our app is officially integrated. Use generic adapter labels: Inventory/GIS, NOC, CRM/Consent, Work Order, Meta Business Agent. Production integration remains a proposed route pending permission and documentation.

**Public demo label throughout:** "Mora+ · Prototipe hackathon · Bukan layanan resmi MyRepublic". Mode-specific badges: "Observasi publik historis", "Referensi publik", "Simulasi alur layanan", or "Asumsi ilustratif". Do not globally label actual public measurements synthetic, and never label simulated operational states as actual data. Never ask public judges for a real phone number, subscriber ID, OTP, address, network credentials or payment. Use fictional service IDs unless running a properly isolated, authorized internal sandbox; the public Vercel app must not expose actual customer-level data.

**Brand naming contract:** user-facing wordmark **Mora+**, title metadata, favicon, README, QR landing, demo assets, screenshots, narration and UI strings. Use ASCII slug `mora-plus` for repository, package, paths, deployment project and environment identifiers, without claiming the domain or slug is already available. Preserve original filenames and historical research labels when citing the prior MoraPulse AI dossier/template. Use a small original signal-plus mark, not a MyRepublic logo, Meta logo, WhatsApp clone, or claim of affiliation. Rename existing local app identifiers carefully; provide migration note for team proposal and fixture version.

### Scope priorities

| Priority | Mandatory result |
|---|---|
| P0 | Real-first source acquisition & provenance, observed network context, GitHub workflow, Unslop design review, Vercel release gate; Judge home / guided scenario launcher, customer journey & original conversational UI, customer service status, confirmed/candidate incident handling, consent/dedup notifications, handoff & minimal work order, verified recovery gate, dashboard, deterministic scenario fixture for missing private fields, economics assumptions, audit log, public Vercel build and test evidence. |
| P1 | Filter enhancements, exportable evidence, optional timing fixture, contextual usage/presentation preferences, meaningful accessibility refinements, more scenario variations, printable walkthrough, optional development-only server adapter scaffold. |
| P2 / out of scope | Real network actions, actual WA notification dispatch, production login or payments, churn prediction, sentiment/personality profiling, autonomous NOC remediation, full CRM/WFM replacement, commercial upsell during outage, actual network map/coordinates, official branding assets without authorization. |

If time is limited, cut P1/P2, not the three core scenarios, real-first acquisition attempt, provenance, truth gates, KPI reconciliation or mobile judge experience. No need to train an LLM. Public observations use versioned pre-fetched snapshots, so no secret or live external API is necessary for judging. If public observation retrieval genuinely fails, label unavailable and retain independently working scenario tests rather than inventing records.

## 1. Execution protocol for Codex

1. Inspect existing repo structure, existing branches, package manager, AGENTS.md, README, environment versions and git status. Preserve user work. Do not delete existing files indiscriminately. If repo already contains a useful framework, adapt rather than rewrite it unnecessarily.
2. If repo is empty, initialize the architecture defined below. Record decisions in `docs/ARCHITECTURE.md`.
3. Create `docs/EXECUTION_PLAN.md` with stages 0-7 + source-acquisition gate, checklist and assigned owner. Implement sequentially, keeping changes scoped and testable. Stage 0 includes installing and reading the requested Unslop skill, DevEx and GitHub conventions. Stage 1 starts data discovery and fetches bounded real source data before fallback. If a gate fails, fix or document blocked with objective reason; never mark checks PASS without executing.
4. Build a functional vertical slice first: launch S1 -> confirmed outage -> notification -> show customer chat -> dashboard 30 / 26 -> S3 verified recovery -> 25/3/2. Then add S2.
5. Use strong typing, versioned public datasets and deterministic test fixture kept separate, pure domain functions, append-only event log and one analytics truth per mode. No UI hard-coded metrics. Document tests, provenance and source-specific limitations.
6. Access only officially public datasets or expressly authorized read-only operator sandboxes per source terms. No credential bypass, unsupported endpoints, API keys in frontend or private data in the repo/build. Use Vercel from the team-approved GitHub repo and a verified accessible production URL. Do not create or publish to an account without authorization; if ownership, credentials or access are unavailable, prepare complete deploy steps and stop at verified build.
7. Give final output with actual repo path, git branch/commit/PR if verified, real-source acquisition report (rows, hashes, scope, license and missingness), run commands, release checklist, implemented pages, Unslop screenshot review, metric cross-check, Vercel production link/QR only if verified, statuses and blockers. Never invent deployment, data or testing evidence.

## 2. Technology and system architecture

### Default stack (when starting from scratch)

- Node.js 22 LTS or existing supported project Node version; document and pin in `.nvmrc` and package engines.
- React 19-compatible current stable React + TypeScript strict + Vite, stable compatible versions pinned in lockfile.
- React Router with hash routing for robust static hosting and QR deep links; do not rely on a server rewrite.
- CSS variables + CSS modules or streamlined global styles; no dependency-heavy UI kit required. Reusable typed components.
- Recharts for data visualization; use responsive SVG/canvas charts with tooltips and accessible tabular alternatives. No arbitrary graphic elements masquerading as data. Lucide icons for simple navigation and state.
- Zod for data and input validation; React context/reducer or Zustand for simple session-scoped state. Avoid mixing duplicate stores.
- Vitest for domain and KPI tests; Playwright for Chrome/mobile E2E, optionally Firefox; axe tooling where available.
- `qrcode` for offline QR PNG/SVG generation from verified URL. QR must not encode any customer info or local addresses.
- P0 runs on Vercel as a static Vite app. Public data is ingested in a bounded, reproducible offline/script phase and published as validated, sanitized, licensed aggregates; no fragile live fetch on page load. Browser session storage / per-tab session for simulations, explicit reset, no cross-judge interference, no server database required. Observed data is immutable/read-only. Never bundle restricted operator files, raw measurement IPs, or secrets.
- Optional integration boundary: `MetaBusinessAgentAdapter` interface and mock implementation; actual Meta adapter executed on an authorized server only after official hackathon documentation and token setup. The browser must never hold secrets. No third-party network request from the judge browser; observed snapshots are packaged as same-origin approved assets. Add a narrowly scoped Vercel server-side adapter only if official authorization and documentation are available; keep it disabled by default.

Do not make a public static client pretend to enforce production authentication. Demo role switching is intentional and labelled as simulation. Future production access control requires backend authentication, authorization, logging and governance. Use interfaces, not fictional endpoints.

### Logical architecture

```
Judges / Customers | NOC / Support / Technician | Business reviewers
                       |
Responsive SPA + routes + scenario controller
                       |
UI -> Domain command bus -> Policy / state machine / event reducer
                          |   |   |   |
                          |   |   |   + Immutable append-only event log
                          |   |   + Approved knowledge projection
                          |   + Notification / escalation / recovery policy
                          + Inventory, incidents, telemetry, consent, work orders
                       |
         Public snapshots (sanitized, versioned) + isolated scenario fixture -> Typed analytics selectors by mode
                       |
      Original customer conversation / operational views / business views
                       |
    Future boundary: Meta Business Agent + official operator adapters
          (NOT connected at demo time; no real secrets or systems)
```

Use a separate immutable observed-data store and one simulation domain store per browser session with `scenarioId`, `fixtureVersion`, `clock`, `runId`, event sequence and initial immutable fixture. All simulation views observe shared state. Observed charts read only from validated public dataset snapshots, never the simulation reducer. Public references carry provenance. Mode changes never join real probe IDs/ASNs to synthetic service IDs. Domain commands append audit events only through validated APIs. UI cannot mutate arbitrary data or fabricate results. Reload restores a demo run inside its tab; explicit reset reloads fixture + fresh run ID. Do not aggregate S2 with S1/S3. Never persist free-form personal data.

### Proposed project structure

```
mora-plus/
  README.md
  LICENSE                         # only if team provides/chooses license
  .gitignore
  .editorconfig
  .env.example                    # no secrets
  .nvmrc
  package.json
  package-lock.json
  tsconfig*.json
  vite.config.ts
  vercel.json                    # only needed settings/headers; verify actual behavior
  eslint.config.js
  .prettierrc
  AGENTS.md                      # repo conventions, data safety, stage gates
  CONTRIBUTING.md
  SECURITY.md
  THIRD_PARTY_NOTICES.md
  index.html
  src/
    main.tsx
    app/
      App.tsx
      routes.tsx
      AppShell.tsx
      CustomerShell.tsx
      providers.tsx
    design/
      tokens.css
      global.css
      components/
        Brand.tsx
        Button.tsx
        StatusPill.tsx
        MetricCard.tsx
        EmptyState.tsx
        Timeline.tsx
        ChartFrame.tsx
        DataTable.tsx
        FilterBar.tsx
        Modal.tsx
        Toast.tsx
        ProvenanceDialog.tsx
        ResponsiveNav.tsx
    domain/
      types.ts
      schemas.ts
      commands.ts
      events.ts
      reducer.ts
      selectors.ts
      invariants.ts
      clock.ts
      ids.ts
      services/
        correlation.ts
        notifications.ts
        recovery.ts
        eta-policy.ts
        handoff.ts
        knowledge.ts
        intent.ts
        agent.ts
    adapters/
      contracts.ts
      mock/
        mock-network.ts
        mock-crm.ts
        mock-wfm.ts
        mock-meta-agent.ts
    data/
      public/                     # reviewed sanitized snapshots only
        source-manifest.json
        network-observations.json
        product-catalog.json
        knowledge-references.json
      fixture.v1.json
      kb.v1.json
      expected_kpis.v1.json
      scenario-manifest.v1.json
    analytics/
      kpi.ts
      economics.ts
      observed.ts                # measurement scope, no service KPI mixing
      definitions.ts
      export.ts
    features/
      demo/                         # landing, scenario control, walkthrough
      observed/                     # sourced network context, data provenance
      customer/                     # home, chat, ticket, recovery
      operations/                   # incident, queue, detail, NOC review
      technician/                   # minimal work order/status update view
      business/                     # impact, metrics, economics
      audit/                        # logs and methodology
    assets/
      mora-plus-mark.svg             # original, simple mark (not copied logo)
  tests/
    unit/
    integration/
    e2e/
    fixtures/
  scripts/
    install-unslop.sh             # pinned skill, non-runtime developer tooling
    fetch-public-data.mjs         # bounded read-only acquisition
    normalize-public-data.mjs
    validate-public-data.mjs
    data-provenance-report.mjs
    generate-fixture.mjs
    validate-fixture.mjs
    reconcile-metrics.mjs
    generate-qr.mjs
    verify-build.mjs
    capture-demo.mjs
  docs/
    EXECUTION_PLAN.md
    ARCHITECTURE.md
    DATA_CONTRACT.md
    DATA_ACQUISITION.md
    DATA_DICTIONARY.md
    DATA_SOURCE_REGISTER.md
    DESIGN_DIRECTION.md
    UNSLOP_REVIEW.md
    KPI_DICTIONARY.md
    INTEGRATION_CONTRACT.md
    DEMO_SCRIPT.md
    DEPLOYMENT.md
    PRIVACY_AND_SAFETY.md
    TEST_REPORT.md
    PROPOSAL_ASSETS.md
  reports/
    readiness.json
    kpi-reconciliation.json
    fixture-validation.json
    public-acquisition.json
    source-validation.json
    e2e-summary.json
  demo-assets/                      # generated only from verified build
    screenshots/
    demo-qr.png
    demo-qr.svg
    demo-url.txt
    evidence/
  .github/
    workflows/ci.yml
    pull_request_template.md
    ISSUE_TEMPLATE/
    CODEOWNERS                 # only actual team handles once known
```

Adapt file naming to repo conventions. The separation of domain, analytics, data, adapters, UI and docs is mandatory, not exact file count.

## 3. Visual identity and design system

Use a distinctive ISP service assurance experience aligned with the former MoraPulse AI V3 proposal palette, now rebranded to **Mora+**. Apply the requested Unslop skill (see section 3.1) to create a crafted design, not an AI-dashboard template. MyRepublic's publicly recognizable purple identity is the inspiration. These HEX codes are the team's proposed design palette, not an assertion of official brand standards. Do not copy an existing MyRepublic or WhatsApp interface pixel-for-pixel, use proprietary artwork, use official verification badges or impersonate an official service. Design an original Mora+ wordmark and an abstract plus/signal symbol. Keep the name Mora+ fixed.

### Color tokens
Use the same tokens across the customer mockup, NOC dashboard, business dashboard, charts, PDFs/screenshots.

| Token | HEX | Usage |
|---|---|---|
| `--brand-deep` | #290C49 | Wordmark, limited high-emphasis moment or heading; not an all-purple shell |
| `--brand-primary` | #6324A4 | One brand accent for primary actions, selection, focal data |
| `--brand-violet` | #8C4FD5 | Secondary series, highlights |
| `--brand-orchid` | #C74A9B | Optional meaningful chart series only; no decorative stripes or gradients |
| `--brand-lavender` | #E6D8F4 | Tinted chart series, subtle fills |
| `--brand-subtle` | #F4EEF9 | Surfaces, selected row |
| `--accent-blue` | #1467C5 | Information / network links |
| `--accent-teal` | #087C80 | Healthy/verified, positive operational outcome |
| `--warning` | #9B5B17 | Pending, ETA at risk; light surface #FFF1E1 |
| `--danger` | #B4233A | Residual, critical or failed validation; light surface #FAECEE |
| `--neutral-unknown` | #64748B | Unknown / missing / unverified |
| `--ink` | #261936 | Body text |
| `--muted` | #695B78 | Secondary text |
| `--border` | #D7C9E1 | Dividers, table separators |
| `--background` | #F8F7FB | App background |
| `--surface` | #FFFFFF | Cards and text surfaces |

Chart series use purple/violet/lavender for neutral distributions, teal for confirmed healthy, wine red for faults/residual and slate for unknown. Avoid treating residual or unknown as positive. Always pair color with labels/icons/patterns. Use WCAG AA contrast for essential content; verify colors for small text. If needed darken accent text while retaining original fill color.

### Layout & typography

- Inter or locally available open licensed sans-serif, 400/500/600 weights; sentence case, tabular numeric columns, calm typography. If assets unavailable use system UI stack. Do not depend on external fonts at runtime. H1 28-34 px desktop, 24-26 mobile; section heading 18-22; body 14-16; small labels 12-13; numbers tabular. Make Indonesian copy readable, not overlong.
- Visual system: whitespace, subtle separators, 8/12/16/24 spacing, 8-12 px corners, limited shadows. Quiet graphite/purple-tinted neutral sidebar and near-white content. No hue gradients, glows, colored shadows, neon/pulsing badges, generic bento grids or decorative filler. Keep purple as accent and one focal moment per screen. Use rich color only when it encodes meaningful data.
- Desktop 1440 px: collapsible sidebar ~240 px, top breadcrumb/timestamp, content max width ~1440, dense but readable grids. On mobile 390 px: bottom/compact nav for customer, drawer for ops; allow wide tables to scroll within containers, never whole-page overflow. Conversational experience is mobile first.
- Distinct but cohesive modes: **Customer** warm/clear, **Operations** efficient/dense and status-oriented, **Business** executive reports with interpretation and strong charts. Use genuine rendered product/state artifacts and sourced observations, not random photos or decorative illustrations. No stock AI imagery; no paid generated assets without explicit approval. Build original abstract topology via safe schematic diagram (no actual geodata), accessible.
- Label all times in WIB; show as-of time and demo clock; use Indonesia locale for numbers (IDR, percentages, decimals). Avoid ambiguous UTC/local.
- Use visible keyboard focus, clickable target min 44px on mobile, sensible aria-labels, tab order, dialog focus trap, chart data tables. No key information encoded only in color. Support reduced motion; animations must not obscure state or simulate non-existent live work.

### 3.1. Explicitly install and use the requested Unslop Codex skill

The user specifically requests https://github.com/heydamir/unslop. We reviewed the repository README and `skills/unslop/SKILL.md`. It is a design-review skill for coding agents, not an NPM runtime UI framework. Follow its actual instructions, don't simply claim "unslop applied" or use a random template. The user already selected the product name, MyRepublic-inspired colors and the scope; preserve these in all passes.

**Bootstrap steps:**
1. Inspect whether the skill is installed in the current Codex/project environment. If absent, use the README's documented Codex installation:
   ```text
   $skill-installer install https://github.com/heydamir/unslop/tree/main/skills/unslop
   ```
   If installer is unavailable, follow the documented manual project-scope copy. Check out actual verified commit `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd` (record actual commit after checkout and use that snapshot; review any later version before changing). Example shell workflow, execute only if repo path absent and permission available; preserve existing skill files:
   ```bash
   tmp="$(mktemp -d)"
   git clone https://github.com/heydamir/unslop.git "$tmp/unslop"
   git -C "$tmp/unslop" checkout --detach 7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd
   mkdir -p .agents/skills
   test ! -e .agents/skills/unslop && cp -R "$tmp/unslop/skills/unslop" .agents/skills/unslop
   git -C "$tmp/unslop" rev-parse HEAD
   ```
   Do not overwrite user-installed version; if unavailable, report blocked and ask/direct how to enable. Read complete SKILL.md and the referenced files relevant to the review. Restart/reload Codex skill if needed, then invoke `$unslop` on the running product. Create reproducible `scripts/install-unslop.sh` or concise dev setup instructions. Prefer not to bundle large upstream visual refs in the application; keep skill directory excluded from runtime and optionally gitignored; retain required CC BY 4.0 credit and upstream link in THIRD_PARTY_NOTICES.md and docs. If copied/adapted, preserve authorship/license and mark modifications. Don't blindly execute third-party scripts without review, pin revision and verify commands.
2. Follow Unslop procedure after functional vertical slice and before final screenshot capture. Use existing pages as actual starting point; render desktop/mobile in browser; document real initial audit. Do not fabricate a "before". 
3. Audit UI with relevant signs/reference guide; classify heavy/light/no slop. Write five-line direction, show review if requested by the skill, preserve supplied brand/product scope. The desired direction below is an explicit project spec, not permission for unrelated redesign, paid image generation or any destructive change.
4. Use nine ordered passes per upstream skill: spacing, color, icons, copy, type, layout, details, visuals, motion; if already well-crafted use lighter polish as instructed. Do not remove functional sections, synthetic/source labels, accessibility, metrics or safety gates just to make UI cleaner. 
5. Render again, compare against audit, document exact fixes and screenshots. Run automated responsive/accessibility/E2E checks after design changes. No looping motion, fake loading, fake data, filler gradients/glows. No story video unless user requests; no paid asset generation.

**Mora+ five-line design direction**
- Product: customer assurance layer translating network facts into transparent, verifiable service recovery for ISP customers and support teams.
- Character: reassuring, precise, operationally credible.
- World: fiber-optic operations center meets humane customer desk; neutral surfaces, subtle ink-violet brand tint, legible status signals.
- Moments: the actual incident-to-recovery signal trace on the judge landing/NOC view and the verified recovery distribution in Business Impact. Make these meaningful, not decorative.
- Signature: a compact source-linked "status / as-of / confidence" signal marker consistently paired with recovery and ETA, with original plus mark on wordmark only.

**Unslop acceptance checks** (in addition to upstream review):
- 4 px rhythm, one consistent icon set, type weights 400–600, align numerical columns, consistent radii; one main focal chart per analytical screen.
- One purple brand accent in the chrome; muted neutral shell, only semantic chart colors. No gradient purple cards, glossy AI blobs, fake live badges, generic hero card grids, neon, huge unhelpful KPI panels or excessive chip rows.
- A real, functional product preview in hero; original Mora+ wordmark; copy specific to broadband incidents rather than generic "AI transforms your business".
- Clear visual hierarchy for real vs simulation disclosure, provenance, metric denominators and recovery states. Do not strip these as decoration.
- Before/after screenshot evidence, `docs/DESIGN_DIRECTION.md` and `docs/UNSLOP_REVIEW.md` including fixes per pass, checks and remaining limitations. Credit: Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0, https://github.com/heydamir/unslop. 
- Capture actual app screenshots, not AI-generated dashboard images. If visual skill is not executable in current environment, don't claim success; report installation/review blocker and follow accessible design spec manually while retaining P0 functionality.


## 4. Complete information architecture and route requirements

Each route must support deep links and actual interactions. No dead buttons. Use breadcrumb, route titles, consistent "Demo" indicator, back/next in guided mode, independent demo help. For user-facing language use Bahasa Indonesia; retain acronym definitions and English metrics where useful. Show professional concise copy. Never use chat clone or real WhatsApp account.

### A. Judge entry and scenario workspace

**`/#/` — Demo home**
- Elegant branded hero: Mora+, concise value proposition, hypothetical use case, primary **Mulai demo** and secondary **Lihat dashboard**.
- Two explicitly separated entry modes: **Jelajahi data jaringan publik** (read-only sourced historical observations and references) and **Mulai simulasi layanan** (S1/S2/S3). Default landing presents observed-data status and one product moment rather than three equal decorative cards. Three scenario entry points in purposeful guided navigation: Network-first, Customer-first, Verified recovery.
- Role navigation: Observed network context; Customer Experience; NOC & Support; Technician updates; Business Impact; Evidence & Audit. Mode labels persisted across navigation.
- One concise explanatory sentence and a live-rendered product preview: topology/incident-to-recovery path generated from the current scenario or verified observed-data snapshot clearly labelled; no fabricated claims. No decorative graphics detached from product.
- Disclaimer and “Demo guide” with ~3–4 minute flow. QR deep link leads here or guided route; no login.
- Accessible loading/error recovery if local storage invalid.

**`/#/demo` — Scenario control room**
- Scenario selector, reset (confirmation), run ID, fixture version, manual simulated clock; control actions advance deterministic steps. No hidden timer or random generation. Show current step and expected changes (guide hints, not dashboard result).
- S1: Confirm area incident -> correlate impacted services -> queue/deliver eligible notices -> inspect one customer/chat -> replay input/dedup test -> observe metrics.
- S2: separate fresh run; degrade telemetry -> report from A01/A02/A03 -> duplicate report -> review candidate -> approve -> link episodes/inspect data.
- S3: either continue S1 state or deterministically reconstruct S1 precursor when started directly -> mark area restored -> observe service health -> progress individual verification -> A26 residual report / work order -> close only verified eligible services -> mature 24h window.
- Big **Next step** and **Reset scenario**; individual action buttons enforce prerequisites; unavailable actions explain why. Independent scenario links `/#/demo/s1`, `/#/demo/s2`, `/#/demo/s3`. Use shared event state, not authored screenshot sequence.

### B. Customer-facing mockup (WhatsApp-channel simulation, visually original)

**`/#/customer` — Customer service overview**
- Select one synthetic persona via quick presets (WFH A01, Gamer A02, residual A26, suppressed A27, unknown A29, unaffected B01).
- Compact service summary: masked fictional service ID, illustrative FTTH package, area alias, service state, as-of/time. One primary CTA dependent on state: "Cek status", "Laporkan gangguan", "Buka percakapan", "Konfirmasi pemulihan".
- Service status card: no incident/confirmed area outage/monitoring/verified/residual/unknown. Account-specific status only after mock verification; no real ID input. Display account-specific notice only to selected/verified service, never leak others' data.
- Show active case/timeline, ETA window if approved and current, next update/checkpoint if available. Distinguish "Belum ada estimasi resmi" from a real time.
- Link to ticket history and explicit alternate support channels without simulating actual calls/messages. If user's broadband is down, external channel requires alternative connectivity; do not claim reach despite connectivity loss.

**`/#/customer/chat` — Original conversational experience**
- Clearly labelled "Simulasi percakapan kanal WhatsApp"; original purple Mora+ design, not a replica, no official verified badge, no actual messages.
- Chat timeline: initial message, approved proactive update (only if eligible), customer query, grounded response with case ref + as-of / source type, permitted quick replies, handoff/resolution confirmation. Right/left messages clearly differentiated with accessible role/timestamp.
- Input supports controlled free text with max length, no actual PII; provide suggestions: "Internet saya mati", "Kenapa lambat?", "Kapan pulih?", "Cek tiket", "Hubungkan ke petugas", "Sudah pulih", "Masih bermasalah". Provide clear simulate send button. Intent resolution using deterministic rules; if unknown, safe fallback with options. Don't pretend LLM call.
- Context: short/detailed preference and voluntarily declared internet usage (WFH/gaming/streaming/browsing). Same facts, SLA, severity and escalation irrespective of communication preference/usage. If user expresses urgency, acknowledge it without diagnosing personality.
- No invented ETA, compatibility, refund guarantee, or cause. No raw PON identifiers or network topology in customer copy. Do not show unrelated tickets. No unapproved remediation; basic approved non-destructive checklist if available.
- Show status detail drawer, ticket handoff acknowledgement, and notification history separately. On opt-out, no proactive outbound; still allow inbound verified account enquiry.
- **Verified recovery interaction:** "Sudah pulih" records explicit customer confirmation only; "Masih bermasalah" records contradiction/residual signal and opens or links a single work order (according to policy). A thank-you / feedback option is separate from technical recovery. Recovery gate blocks premature closure.
- On unknown/unsupported intent: "Kami belum memiliki informasi terverifikasi untuk menjawab itu. Saya dapat membantu mengecek status atau menghubungkan Anda dengan petugas." State that source is unavailable, not "all is normal".

**`/#/customer/case/:episodeId` — Case & technician updates**
- Case reference, last update, status timeline (reported/linked, diagnosis, ETA/revision, assigned, onsite, recovery check).
- Approved ETA window vs next checkpoint; show original window and current revised one only if suitable for customer; don't confuse dispatch arrival with restoration.
- Minimal feedback / recovery buttons with correct state transitions; no "close" action unless verified recovery gate passes.
- Simulated consent settings and simple identity gate; no actual OTP. "Hapus sesi demo" removes browser session state.

### C. NOC, service operations and human handoff

**`/#/ops` — Incident intelligence overview**
- KPI row: active service count, open confirmed incidents, candidate clusters waiting review, affected episodes, residual/unknown count. Units and scope on each card.
- Top insight: incident list sorted by status/severity/freshness with filter (candidate, confirmed, restored, residual open). Search fictional incident/case IDs.
- Schematic network topology: fictional PON nodes A/B/C, node health state, count impacted services, last observed timestamp, candidate/confirmed indicator; no actual addresses/GPS. On narrow screens list alternative. Node click shows incident detail/filter; map is a logical schematic, not geographical fact.
- Chart: impacted service count by node (horizontal bars, actual counts), and event timeline showing report/confirmed/notification/restoration milestones. Charts reflect current active run.
- Queue counts and actions: review candidate, examine freshness, mark simulated area restoration, inspect impacted services. All mutate through command bus with actor "NOC simulator"; no network equipment action.

**`/#/ops/incidents/:incidentId` — Incident detail**
- Incident overview: status, candidate vs NOC-confirmed, cause code (internal only), scope revision, source version, approval timestamps, affected count, eligible/suppressed, network restored timestamp.
- Tab panels or sections: affected service episodes (search/filter/pagination), telemetry observations, report correlation, ETA/update history, notifications, recovery cohort, event audit.
- Candidate derivation evidence: unique service reports in window, same node, fresh degraded signal, rule threshold. Distinguish duplicate reports from unique services; candidate requires human confirmation.
- NOC mock decision: approve / reject candidate with reason and source reference, not auto-confirm. On approval correlate full valid scope. Record exactly one confirmation/event for same idempotency key.
- For confirmed incidents show **Simulate area restoration** when prerequisite satisfied. It must not close episodes automatically.
- Demonstrate wrong-account, stale data, duplicated delivery blocking via test action and audit; do not actually direct messages to wrong account.
- Recovery list: network verified/residual/unknown and customer confirmation independently. Filter residual and create one-time handoff. Per-service details expose no private addresses.

**`/#/ops/handoffs` — Support desk**
- Queue of open handoffs by case, synthetic service ID, reason (residual, unsupported intent, missing facts), age, status and owner.
- Detail contains concise structured handoff: customer question/declared need, associated incident, evidence snapshot, latest approved status, prior steps, ETA (if valid), consent/identity state, reason for handoff. No raw logs or ambiguous assertions.
- "Ambil kasus" / "Kirim pembaruan simulasi" / "Lanjutkan pemeriksaan" with valid transitions and eligible notification checks. No closure for unresolved, unknown, or contradicted service.
- Use actual event log to show response history; no decorative fake chat counts.

### D. Minimal technician/work-order view (supporting, not a replacement WFM)

**`/#/technician` and `/#/technician/work-order/:id`**
- Compact mobile-first mockup. List assigned fictional work orders with associated episode, outcome status, approved window and freshness; no real technician location, route tracking or name.
- Work order detail: status, first approved window, latest approved update (revision reason), assigned/onsite/checking/complete inspection timestamps, evidence/reference field selected from approved synthetic options.
- Actions: assign simulator, approve ETA window (explicit "arrival window", not guaranteed restoration), update status, record observed arrival, record check outcome (healthy/degraded/unknown). Customer sees only safe approved projection.
- Completion of work order cannot bypass recovery policy. If callback says still degraded, episode remains open or is reopened; idempotency prevents multiple work orders for same active episode/reason.
- This is a mock input source for technician updates and handoff, not a full autonomous technician agent.

### E. Business impact dashboard

**`/#/business` — Executive impact (simulation + separately sourced market context)**
- Header: selected scenario, fixture version, as-of clock, status "Simulasi alur layanan". Add separate context/source link for actual public market facts or observed network measurements, never merge contextual public observations with simulation KPIs. Filter dimensions: active scenario/current run, cohort/node, date/event range where valid, incident status. Never combine scenarios or mix denominator/time windows. Any filter affecting population must affect every related metric and charts consistently. Show active filter chips and reset.
- Four core cards: affected services, eligible notified (delivered numerator / eligible denominator), verified recovery coverage (progress vs matured), residual + unknown. Also separate explicit customer confirmations. For each card show denominator, coverage/maturity, info button -> exact formula + source events + contributing IDs.
- Primary graphic: stacked horizontal recovery cohort bar, **25 network-verified / 3 residual / 2 unknown at canonical S1+S3 maturity**; bar must be derived. Use label/count/percentage and accessible table. On empty denominator show N/A, no misleading 0%.
- Contact/delivery journey: actual counts of affected -> eligible -> delivered -> responded, with suppressed explicitly represented (not a misleading funnel drop-off or all "loss"). Any unseeded stages are N/A. Avoid using marketing conversion terms for recovery.
- Event timeline commentary highlighting confirmed, notification delivery, area restoration and recovery evidence. X-axis is simulated event times. Explain why area restored is not equal to every customer restored.
- Secondary metrics section: repeat human-assisted contacts, time-to-first useful update median/p90 and coverage, work order ETA reliability, safety gates. N/A if requisite fields, sample size or maturity unavailable. No benchmark/target drawn as real measurement.
- Target vs measured table: target hypotheses for controlled pilot only; actual synthetic observation, external source/baseline if validated, dimension and comparator. Do not show targets as achieved using synthetic metrics.
- Export current filtered snapshot CSV and JSON, with metric definition/version, numerator, denominator, population, window, run ID, synthetic flag. Download local generated file, no external upload.

**`/#/business/economics` — Unit economics & sensitivity**
- Separate mode label **Illustrative assumptions, not current MyRepublic cost or forecast**. No estimates labelled real results. Show inputs, formula and outputs (see Section 8).
- Input editable with bounds: services, monthly event rate per thousand, baseline repeat sessions/ep, avoidable fraction, marginal contact cost, dispatch baseline and avoidable fraction, marginal dispatch cost, average billable AI replies, illustrative cost/reply, utility messages/cost, incremental fixed run cost. Validate percentage, money, positive counts, no NaN/Infinity.
- Scenario preset buttons: base pilot, lower-AI routing pilot, scale base, scale lower-AI, stress. Reset. Values recompute deterministically.
- Waterfall: gross avoidable value -> subtract AI -> subtract separate utility -> subtract fixed run cost -> net contribution (negative clearly signed). Legend and table exact values. Show per-episode marginal value, break-even volume, estimated ROI (N/A if cost denominator zero), sensitivity tornado (optional, use computed ranges, not sample bars). Show decision note: pilot buys evidence; scale only if quality/safety gates and marginal economics validated.
- Distinguish avoided capacity vs actual cash savings. Retention, tax, build costs and speculative revenue excluded; no double count.

### F. Observed network context — actual public data plane

**`/#/observed`**
- Read-only, sourced network context separate from NOC simulator. Header "Observasi jaringan publik historis", last dataset update (retrieved_at) and observation window (not current live SLA). Filter source, verified scope (Indonesia country, aggregate ASN only when verified), time window and measured variable. Show units and coverage on chart.
- Primary chart: actual IODA signal timeseries or RIPE Atlas RTT/loss aggregates by time interval, from acquired validated snapshot. If both acquired use switchable panels; do not mix dissimilar axes or treat them as the same metric. Display sample size, missingness, gaps not interpolated, and alerts as external signals, not confirmed internal incidents.
- Show public-reference catalog/FAQ links with date and scope; optionally national BPS context. Provide observed source summary table, attribution and provenance. No actual home location, probe IP or subscriber mapping.
- If public data is unavailable, render diagnostic state: source attempted, reason, next step, no chart fabricated. A separate "Run simulation" link preserves core demo. If only public reference is obtained, show genuine reference facts and unavailable observed-data chart explicitly.
- Do not let observed signals trigger a synthetic MyRepublic incident automatically. If demonstrating a scenario inspired by a real historical event, link source as context only; simulation customers/ETA/outcome clearly fictional, no join and no causal assertion. Public data can validate measurement normalization, not operator recovery.

### G. Evidence, data dictionary and demo assets


**`/#/audit`**
- Searchable event log chronological with occurred_at, actor, event_type, IDs, evidence_ref, idempotency_key, before/after summary, allow/suppress decision. Paginate; no actual customer data.
- Event detail safe projection, linked scenario, trace chain. Export JSON/CSV for B/C/E; use consistent escape and sanitized values to avoid CSV formula injection.
- Fixture metadata/version, expected vs actual comparison (do not display PASS until recomputed), invariants status and data dictionary. Include public source registry, provenance, acquisition outcomes and data gaps. Explicitly identify real public reference, observed snapshot, derived public aggregate, synthetic simulation, and assumption. Link to docs or rendered methodology.
- Explain simulated versus proposed integration; approved knowledge item source/version; assumptions and source register, plus per-metric denominator and missingness.
- Provide **demo readiness** panel with computed scenario tests/fixture reconciliation only if those evidence reports are generated; otherwise display "Not run".

## 4.1. Mandatory real-data-first acquisition pipeline

**Data policy is changed from synthetic-first to genuine data first.** Implement real data at the highest safe, defensible granularity. Do not misrepresent public Internet measurements, marketing claims, proxy benchmarks or fictional customer records as internal MyRepublic telemetry. Actual subscriber-level location, consent, work orders, NOC alarm scope/ETA and individual recovery require authorized operator access or consent; public data cannot prove those fields. If you cannot lawfully obtain them after reasonable attempts, document the blocker and simulate only the necessary missing operational fields. Deterministic fixture remains mandatory for tests regardless of availability of observed data. The QR demo should be reproducible without relying on a judge's Internet connection to third-party APIs.

### Source priority and field-level fallback plan

| Data/feature | Source priority, realistic access | How to use and what NOT to infer |
|---|---|---|
| Customer/line inventory, service-node mapping | Ask hackathon mentors for an approved sanitized export or sandbox, using pseudonyms and coarse service areas; expected highly restricted | Real data in isolated authorized environment only; no actual subscriber mapping in public repo/QR. If unavailable, synthesize pseudonymous lines and node mappings. Never use public probe coordinates to invent real customer location. |
| Maintenance/incidents/ETA & technician status | Approved internal incident/work-order sandbox or published official service notices if publicly accessible and reuse permitted; no unofficial authenticated scraping. | Use published notices only for stated scope/date/status and not individual work orders, ETA or verified recovery. If internal data lacking, still show public external signals separately; synthesize complete private episode and ETA flow. |
| Actual external network observation | **RIPE Atlas** public results (public probe metadata, RTT/packet loss), **IODA** public API (historical network/country/AS-scale signals/outage events). | True observed historical telecom signal, independently sourced; aggregate and redact all probe IDs, IPs, exact coordinates. May characterize a country/verified ASN, not PON/last-mile/customer-specific failure or MyRepublic NOC confirmation. No inference of cause unless documented by authority. |
| Measured Internet performance | **M-Lab NDT** public dataset, enriched/queryable or permitted precomputed summaries. | Throughput, RTT and where defined packet loss. Use bounded sample/aggregate with time/area/ASN (if resolved), sample counts and selection-bias caveat. No actual household assignments, raw IPs or commercial analytics without source permission. |
| ISP product catalog | Official MyRepublic Indonesia https://www.myrepublic.co.id/package, official product page or verified documentation. | Real public names, advertised rates/terms/speed/technology only in scope and as-of date. Example source page visibly lists Ultra at 1 Gbps, but fetch/review current snapshot before use. Never use advertised speed as measured speed, price as ARPU, or map to specific real subscriber. |
| NLP/knowledge | Official https://www.myrepublic.co.id/help and official support page, plus team-reviewed explanation, approved incident KB if supplied. | Real public support guidance paraphrased and cited, team-reviewed safe answer constraints. Don't reprint whole pages; no false approval/contractual promises. Internal cause mappings without operator approval remain simulated. |
| Preferences/ usage | Explicit consent-based voluntary user input in isolated testing or approved anonymized survey aggregate; BPS aggregates are optional context. | No personality scoring, DPI, payload interception, raw browser history or inference about real individuals. Demo preferences/usage are simulated when no lawful dataset; public aggregate never maps to individual person. |
| Market opportunity | BPS Telekomunikasi Indonesia 2025, official company filings/press releases with period and scope. | Public actual market reference, not operator internal KPI; retain source, year, measure and definition. Do not assume market population = addressable pilot. |
| Cost, service KPIs, recovery outcome | Operator-authorized aggregate with baseline, comparator, dates, missingness and metric definitions; otherwise dossier assumptions + simulation only. | No field ROI/CSAT/churn/MTTR claims from proxy or fictional data. Distinguish assumptions, pilot targets, simulated outcomes and measured public context. |

### Practical data retrieval order (execute, not just list links)

**Gate D0: inventory and access.** Establish `docs/DATA_SOURCE_REGISTER.md` listing which exact fields need data, expected granularity, source/owner, access permission, data handling, required date window, license/terms, deadline, owner C and verifier B/E. Search official sources and actual available exports. Ask for authorized mentor dataset with a minimal request (pseudo line ID, coarse node or zone ID, incident ID/status, timestamps, safe cause category, approved ETA, service health, consent status) and a permitted redistributable aggregate. Never wait past deadline for access; do not request real direct identifiers, authentication data or actual private home coordinates.

**Gate D1: public reference first.** Retrieve bounded official MyRepublic package/help pages, verify source date/scope and permitted reuse, manually or by a source-compliant importer. Extract a handful of factual rows (e.g. name, advertised Mbps, product technology; price only if verified with period, region/terms). Normalize and paraphrase safe FAQ entries with reference, not full copyrighted pages. Store `public/product-catalog.json` and `public/knowledge-references.json` only if valid; distinguish manually curated real reference from synthetic operational KB. Verify at least one source with a nonempty record before showing public references. No fabricated fields when extraction fails.

**Gate D2: public actual network data.** Try these in order, with an intentionally small time window, source verification, and log of attempts. Retrieve only public read endpoints; never actively probe customers or run tests on their network.

1. IODA official API documentation: https://api.ioda.inetintel.cc.gatech.edu/v2/ . Confirm actual entity and datasource IDs using the documented metadata endpoints. Select Indonesia country-level signal, or an independently verified ASN only if data is present. Check endpoint schema and date params using API docs; fetch small historical interval (e.g. 24–72 hours or a documented historic event period), signals and outage events/summary if available. Preserve original observation units, source type, start/stop and retrieved timestamp. Missing means unavailable, not outage or normal. If no outage event found in queried window, describe as "no alert returned by this source in this window", not "no outage".
2. RIPE Atlas docs: https://atlas.ripe.net/docs/apis/rest-api-manual/measurements/ and https://atlas.ripe.net/docs/apis/rest-api-reference/measurements/measurements_results . Search public measurements and probe metadata for relevant Indonesian scope; verify public status, measurement type, target, time, probe geography/ASN and coverage. Use documented `/api/v2/measurements/{msm}/results/` with bounded start/stop, public_only, confirmed public probe IDs, correct date-time format per docs. No invented measurement ID. One valid observed snapshot is sufficient P0. Compute per time bin distinct probe count, sample count, median RTT and loss percentage where valid for measurement type. Explicit missing/error states. Drop raw IP, exact probe coordinates, IDs before publish; don't make a location map of probes or individual customers. Respect source terms; cache and avoid excessive requests.
3. M-Lab NDT docs: https://www.measurementlab.net/data/ndt/ and https://www.measurementlab.net/kb/getting-started-bigquery/ . Use official current schema; M-Lab publishes data CC0; parsed NDT tables or approved precomputed aggregate. If a BigQuery account/project is already authorized, dry-run and cap bytes/cost, query only time filters and required aggregate columns, never raw client IP. Don't enable paid billing, use paid API or initiate real public tests without approval. If inaccessible, report blocker and use verified IODA/Atlas source instead. No requirement for massive download or all three datasets. For queries, store SQL and query metadata in docs, not identifiers/raw results.
4. For ASN attribution, use official RIPEstat AS overview https://stat.ripe.net/docs/data-api/api-endpoints/as-overview or relevant APNIC RDAP/WHOIS resource registry; verify holder/ownership and date, corroborate public official operator naming. Do not use a guessed ASN, ISP string, merger inference or scraped IP range as proof. If ambiguous, choose Indonesia country-level context labelled no MyRepublic attribution. Even a verified ASN is not equivalent to all MyRepublic customers or an internal incident.
5. BPS Statistik Telekomunikasi Indonesia 2025 (official publication link in references): option for market context. Capture actual relevant indicator only with units/year/page, not broad conclusions or invented numbers.

**Minimum real-first release gate:** try at least two independent actual-network sources (IODA, RIPE Atlas; M-Lab optional if suitable) and obtain at least one meaningful, nonempty public observation dataset if feasible plus actual MyRepublic public KB/catalog reference(s). Validate schema, coverage, licenses, hashes and provenance before publishing. If both sources are unavailable, empty, insufficient representativeness or cannot lawfully redistribute, log URL, attempt time, response status, reason and alternate source tried; do not invent data. Publish official references if available and an "observations unavailable" state; use deterministic scenarios for operational workflow. In readiness, mark real observation blocked/partial, never silently PASS. This is "synthetic only at the actual gap", not a demand to label third-party observations as MyRepublic internal data.

**Gate D3: data normalization & reproducibility.** The public artifact consumes reviewed aggregate data (JSON/CSV) with `schema_version` and provenance record; never require Internet during build or runtime. Raw external retrieval stays local outside public repo, only if terms permit and minimal fragments are necessary; default do not retain private or sensitive fields. Add documented commands:
- `npm run data:discover` (source status / metadata and permissions)
- `npm run data:fetch -- --source ioda --from <ISO-UTC> --to <ISO-UTC> --scope <validated-entity>` and equivalent RIPE Atlas using actual documented query; implement as controlled scripts (not hardcoded fake endpoint).
- `npm run data:normalize`, `npm run data:validate`, `npm run data:report`; explicit `--offline` mode from checked-in approved derived snapshot; no silent refresh or fallback.
- `npm run validate:fixture`, `npm run reconcile` independently for canonical test scenarios.

Use timeouts, bounded retry/backoff, rate limit respect, allowlisted source hosts, validated start/end, maximum payload/rows, HTTP/content type checks, schema version, unit checks, and atomic file writes. Record failures without manufacturing content. Never use user-supplied arbitrary URL or insecure forward proxy. Record files/checksum and command in `reports/public-acquisition.json`, `reports/source-validation.json`; commit small approved derived data only if redistribution allowed. If redistribution not allowed, document reproducible source access and do not ship raw data; link external source. Restrict any operator-authorized export to private environment with least privilege, never public GitHub/Vercel; no credentials in fixture or source.

### Field-level provenance (mandatory)

Introduce `SourceKind` enum:
- `PUBLIC_OBSERVED`: actual public measurement records, sanitized at aggregate level.
- `DERIVED_PUBLIC_OBSERVED`: computed actual aggregates with transformation and input hashes.
- `PUBLIC_REFERENCE`: actual published product, knowledge or market fact with known date/scope.
- `AUTHORIZED_INTERNAL`: genuine permitted operator records. Private sandbox only; deploy aggregate only if explicitly authorized and disclosure-safe.
- `SYNTHETIC_SIMULATION`: generated fixture, fictional account/episode/event.
- `ASSUMPTION`: economics/pilot targets and hypothetical parameters.
- `UNAVAILABLE`: missing/not authorized/unsuitable data; not a value.

Manifest schema example (shape, NOT actual values):
```ts
interface SourceRecord {
  sourceId: string;
  sourceKind: SourceKind;
  publisher: string;
  datasetName: string;
  sourceUrl: string;
  method: "official_api" | "approved_export" | "manual_reference" | "derived" | "fixture";
  retrievedAt: string; // UTC ISO; not observation timestamp
  observationStart?: string;
  observationEnd?: string;
  scope: { geography?: string; asn?: number; verifiedAttribution?: boolean; grain: string };
  licenseOrTermsUrl?: string;
  redistributionDecision: "approved" | "link_only" | "restricted" | "pending";
  inputSha256?: string; outputSha256?: string;
  recordCount?: number; validCount?: number; missingCount?: number;
  units?: Record<string,string>;
  transformations: string[];
  limitations: string[];
  status: "accepted" | "partial" | "blocked" | "rejected";
  fallbackReason?: string;
  verifiedBy?: string; // actual reviewer once known; no invented sign-off
}
```

Every observed series, source-backed reference and imported field carries provenanceId. Every synthetic scenario record carries fixture version and simulation ID. Every assumption has assumption ID, value, unit and rationale. Enforce distinct types/stores, data dictionary, no accidental join between real external observations/public facts and fake NOC/service IDs. Dashboard tab mode visible, exports preserve source kind and provenance. If dataset uses derived aggregate label which can confuse user, provide a "Metode dan sumber" drawer on chart with date, sample size, scope and limitations. No actual operator or customer impact claims from public data.

### Public observation data validation and chart

Use actual aggregated measurements after D2. Schema:
`observation_id, source_id, source_kind, entity_scope, entity_code, bucket_start, bucket_end, metric_name, value|null, unit, valid_samples, expected_samples?, distinct_probes?, derived_method, missing_reason?, provenance_id`. Use a null when not enough data or measurement not available; threshold declared in docs. IODA signals keep correct original unit rather than invent packet-loss or speed. RIPE Atlas RTT ms, valid packet loss only if sent/received inferred correctly from actual schema, distinct probes. M-Lab throughput Mbps and latency ms if applicable. Do not equate test results with provider SLA. Filter by actual source scope and time. Include chart tooltips/provenance and accessible data table.

No public-source aggregate changes the S1/S2/S3 expected counts. Use two data planes:
- **Observed plane**: immutable sourced historical snapshots, external network context and reference facts.
- **Scenario plane**: deterministic customer/incident engine, state changes, service KPIs; label all as simulation even when seeded with real public product reference labels.
- An approved internal dataset is a future restricted third plane, not publicly exposed. Don't delay or downgrade deterministic coverage testing for it.



## 5. Data strategy and canonical data contract

Generate deterministic, repeatable fixture and explicit expected states. Use actual public/reference/observation data wherever valid, but keep the canonical fixture separate to test service-level semantics. No actual names, account info, home locations or private NOC telemetry in the public Vercel artifact. Use pseudonymous service IDs (A01..A30, B01..B35, C01..C35); node PON-A contains A01..A30, PON-B B group, PON-C C group. All 100 active FTTH demo services; if optional FWA added, isolate from P0. Use fake area aliases Zone A/B/C. Use IDs consistently in fixtures and tests; if legacy fixture uses alternative IDs, include mapping once without duplicate services.

Data proposed by team:
- Customer service/location -> service_id and node mapping validity, not GPS.
- Maintenance/ETA -> work order + immutable approved revision history.
- NLP -> paraphrased public authoritative support FAQ + team-reviewed entries, source/date/scope; separate published support guidance from operator-approved incident facts. No model training needed.
- Customer character -> consent-based communication preference only; no personality scoring.
- ISP packages -> real published public product facts captured and timestamped first; use illustrative product IDs only for gaps in simulation. Product catalog facts are not proof of an actual subscriber's package.
- Internet usage -> voluntarily declared purpose (unknown permitted), not traffic interception or DPI.

### Entities (include Zod schema, PK/FK validation, TS types, JSON definitions)

| Entity | Grain | Required fields / rules |
|---|---|---|
| Service | one active service line | service_id (PK), pseudo account_ref, node_id, area_alias, technology, product_id, active_from, active_to?, mapping_valid_from/to; no private coordinates. |
| Node / topology | one synthetic node | node_id, node_type, area_alias, parent_id?, active; mapping valid at time of event. |
| Product | one SKU/version | product_id, technology, advertised_speed_mbps, label, effective_date, source_kind=public_reference or synthetic_simulation, provenance_id; do not use as technical proof or sell during incident. |
| Preferences | one service record | service_id, presentation concise/detail, update cadence preference, accessibility preference, self_declared_usage, consented_at; no permanent emotional label. |
| Consent | service-channel purpose record | service_id, channel=WHATSAPP_MOCK, verified_identity (simulated), opted_in_at, revoked_at?, purpose; eligibility at send time, not historical opt-in alone. |
| NetworkEvent | one observation | event_id, node_id, optional service_id, observed_at (UTC ISO), source, alarm_code, state=HEALTHY/DEGRADED/UNKNOWN, evidence_ref, source_version. Freshness threshold configurable (demo assumption 15 minutes), timestamps monotonic. Missing is unknown. |
| CustomerReport | one inbound event | report_id, service_id, accepted_at, intent_code, symptom_code, dedup_key, verification_state, safe text or test template. Distinct reports counted by service in correlation windows, not count of messages. |
| Incident | one candidate or confirmed event group | incident_id, scoped nodes and scope_version, status=CANDIDATE/CONFIRMED/AREA_RESTORED/REJECTED, candidate_at, confirmed_at?, restored_at?, cause_code?, source_version, review actor/reason. |
| Episode | one affected service x confirmed incident or one local episode | episode_id, service_id, incident_id?, report_at?, opened_at, status, recovery_state, verify_until?, verified_at?, customer_confirmation_at?, contradiction?, closed_at?, scope_version. Unique pair; local episode linked once, never counted twice. |
| Notification | one allowed/suppressed update | notification_id, episode_id, message_type, status_version, channel, state=QUEUED/DELIVERED/SUPPRESSED/FAILED, attempt_at, delivered_at?, reason?, expected_eligible flag evaluated at send, useful_status flag, idempotency_key. Delivered receipt distinct from sent and read. |
| WorkOrder | one active support dispatch per episode / reason | workorder_id, episode_id, assignment, status, created_at, first_approved_window, latest_approved_window, actual_arrival?, outcome?, history; approved/revised fields append-only. |
| ETARevision | one approved window | revision_id, workorder_id, window_start/end, approved_at, approved_actor, source_version, reason, active_at; original vs latest tracked separately; update checkpoint optional. |
| HumanContact | one human-assisted session | contact_id, episode_id, began_at, channel, session_id, end?, human_assisted flag; dedup session. Optional in timed test fixture, not invented in P0 baseline. |
| KnowledgeEntry | one approved cause code/version | knowledge_id, cause_code, version, approved_at, approved_explanation_id, allowed_actions, escalation_rule, source_ref, expires_at?; approved safe content only. |
| EventLog | one immutable domain event | event_id, run_id, scenario_id, occurred_at, actor, event_type, target IDs, evidence_ref, idempotency_key, safe payload, state revision. |

### Enum / state machine requirements

- Incident: candidate -> confirmed or rejected; confirmed -> area restored. No direct auto candidate->confirmed. Rejection reason required. Restoration only for confirmed.
- Episode: OPEN -> linked/awaiting update -> verifying after restoration -> verified / residual / unknown. Closure requires valid verification and no contradictory customer report. Network-verified may remain open pending operational workflow; customer confirmation separate. If fresh contradiction arrives after closure, explicitly reopen / invalidate current verified status and log reason, never erase history.
- Work order: requested -> assigned -> en route (optional) -> arrived -> checked/outcome, independent of episode closure. Duplicate active order for same episode/reason prevented. Actual arrival must have valid timeline; revision cannot overwrite first approved window.
- Notification: evaluate purpose/consent/verified identity/scope before dispatch. For each (episode, message_type, status_version, channel) max one deliver receipt. Lost eligibility suppresses. Record blocked attempt, not "wrong delivery".
- Correlation: 3 unique verified services reporting same node within rolling 5 minutes **and** fresh degraded telemetry -> one candidate. Threshold is demo assumption, not production SLA. Duplicate reports from same service do not create third unique service; no confirmed outage without NOC review. For local issue, open local episode; link to confirmed incident only when mapping valid and scope confirmed.
- Freshness: check at decision time, not merely timestamp existent. Network restored area event allows verification, not closure. On unknown, stale, missing data or unresolved contradiction, never mark healthy. Use explicit unknown/residual outcome. Use last known approved state with timestamp, indicate current uncertain condition.
- Timed metrics: occurrence timestamps UTC, display WIB (Asia/Jakarta). Use deterministic virtual clock instead of real `Date.now()` in domain tests. Relative times from clock, no elapsed metric based on screen loading time.

### Notification and safe agent adapter

Create `FactsProjection` with only verified current case reference, public status, approved cause text, approved arrival window if valid, approved next update checkpoint if present, service-safe ID and source/freshness. Do not give arbitrary raw internal payload to agent.
Define `AgentRequest` (intent, safe facts, customer preference, language) -> `AgentResponse` (response text, source refs, safe action proposals, simulated/provider flag). In production, action proposals must pass typed command policy before execution. In mock mode use templates/intent rules; deterministic. Support out-of-scope, invalid ID, missing facts, stale info, revoked consent, contradictory recovery, request-to-bypass policy. Never create unsupported claims or allow prompt injection from customer message/knowledge. No raw prompts stored outside current demo.

Examples of approved response templates:
- Confirmed area issue: "Kami menemukan gangguan jaringan yang telah terkonfirmasi di area layanan Anda. Tim sedang menangani. [Status / waktu pembaruan resmi]. Referensi kasus: [case]."
- No approved ETA: "Saat ini belum ada estimasi pemulihan yang terkonfirmasi. Kami akan memberikan pembaruan berdasarkan informasi resmi yang tersedia."
- Area restored, verification pending: "Gangguan area telah dinyatakan pulih pada [waktu]. Kami masih memeriksa layanan Anda secara individual. Apakah koneksi Anda sudah kembali normal?"
- Residual: "Baik, layanan Anda masih mengalami kendala. Kami lanjutkan pemeriksaan melalui kasus [case] dan tidak akan menyatakan kasus selesai sebelum pemulihan terverifikasi."
- Candidate: "Kami menerima laporan Anda dan sedang memeriksa apakah kendala terkait gangguan area. Saat ini belum ada konfirmasi gangguan area."
- Identity gate: "Silakan pilih layanan demo dan lakukan verifikasi simulasi sebelum melihat informasi kasus. Jangan masukkan data pelanggan asli."

Never imply real-time production integration. Any ETA is explicitly approved simulation. If information is absent, state uncertainty rather than generate. Outbound beyond relevant session windows or policies is only simulated and must be reviewed against current official Meta documentation when integration becomes available; no real message or payment operation.

## 6. Deterministic core scenarios and expected evidence

Canonical data fixture version `mora-plus-fixture-v1` with immutable seeds; define `runId` separately per demo execution. Dates are fictional; use 24 Dec 2026 at 09:00 WIB as the documented simulation origin (UTC 02:00Z). All command inputs deterministic. For source/test assertions use event timestamps, not browser clock. Do not call random without a seeded deterministic helper.

### S1 — Network-first confirmed area outage

1. Reset to 100 active services, no active confirmed incident.
2. Synthetic confirmed incident INC-42 for PON-A at 09:00 WIB, scope 30 services. Use approved cause code AREA_LINK. UI creates 30 unique service-incident episodes. B/C 70 unaffected.
3. A01-A26 verified mock identity + valid opt-in at send; A27-A30 missing/revoked consent (choose 2 missing, 2 revoked and document). 26 eligible, 4 suppressed.
4. Dispatch allowed proactive update once per eligible episode; simulate delivered receipt for 26 at a deterministic timestamp. No duplicate receipts. Deliver UI notice to A01; A27 shows no outbound; inbound case enquiry remains permitted once verified. B01 never sees INC-42 account-specific status.
5. Replay same confirmed event and delivery command; 30 episodes unchanged, 26 receipts unchanged. Audit logs blocked duplicate attempt separately.
6. KPI expected: affected 30/100 (30% impacted, not fault rate); eligible notified 26/26=100%; suppression 4; wrong-account 0; actual duplicate delivered 0. Recovery initially unknown/pending, not verified. Display pending maturity for VRC.

Optional timed update extension (must be implemented explicitly if displayed): mark 26 delivery events as first useful status delivered 1/2/3/4 minutes after confirmed, cycle by service index 0..25. Median 2 minutes, nearest-rank p90 4 minutes, coverage 26/30 affected (86.7%), eligible coverage 26/26. Show no-update 4. Calculate from timestamps and tags. If not seeded with useful-status semantics, first useful update is N/A. Never show speed improvement without real/matched baseline.

### S2 — Customer-first report correlation

1. Separate fresh run, no S1 history; initial three verified fictional services A01, A02, A03 on PON-A. Set synthetic degraded telemetry fresh.
2. Customer reports at 09:01, 09:02, 09:04 WIB; duplicate A01 report within window. After duplicate if only two unique, still not candidate; at third unique + fresh degraded signal, create exactly one candidate (use INC-CAND-01 or documented ID).
3. Dashboard review candidate with 3 unique services, evidence of rule/time freshness; confirmed count is 0 until NOC mock approve.
4. NOC operator approves candidate with explicit reason and approved scope. Confirm incident, link 3 existing report/local episodes once and create remaining affected episodes if full scope PON-A adopted. Confirm total scoped episodes 30, reports 3 unique. Send proactive updates only via valid notification policy if action chosen. Record rejection/alternate path as negative test.
5. Verify duplicate reports, stale telemetry, different node, single service, rejected and replay: no incorrect escalation/confirmation. S2 logs never counted with S1+S3.

### S3 — Verified recovery with residual and unknown

1. Continue canonical S1 or start from reconstructed S1; area restored 11:00 WIB. 30 affected remain in cohort; no immediate closure.
2. Seed per-service fresh health checks after 11:00: A01..A25 HEALTHY -> network-verified; A26..A28 DEGRADED -> residual; A29..A30 missing/stale -> unknown. Store evidence time/source. Distinguish area restore vs individual verification.
3. A26 chooses "Masih bermasalah". Open or link WO-1 once, maintain residual, handoff includes history. UI work-order update: approved 13:00-15:00 WIB arrival window at 11:05, actual arrival 14:20 if step is explicitly run, outcome still degraded in canonical snapshot. First approval immutable; not a recovery ETA. Replay no duplicate order.
4. A01 chooses "Sudah pulih" on separate optional step -> explicit customer confirmation count 1, network-verified remains 25. No contradiction. Unconfirmed 24 network-verified are not customer-confirmed. Do not equate network and customer verification.
5. Advance virtual clock until at least 24h post-restoration. Compute matured VRC; preserve historical verification within window, classify residual/unknown from recorded evidence and contradictions at cutoff. Do not reinterpret historical healthy evidence as stale solely because display time advanced for maturity; distinguish verification-at-event evidence from current live freshness. At maturity, 25/30=83.3%, residual 3/30=10.0%, unknown 2/30=6.7%. All included in denominator. False closure 0, wrong account 0, duplicate delivered 0. Explicit confirmation separately 0 until step, then 1.
6. Negative tests: restore alone no closure; healthy but stale no verified; customer contradiction invalidates current verification / reopens; zero denominator N/A; missing knowledge fallback; ETA missing, revised, invalid window; unauthorized account cannot see other episode.

### Core acceptance table (scenario metrics generated from simulated domain state, NOT field evidence)

| Run/checkpoint | Expected |
|---|---|
| S1 initial | 100 active, 0 confirmed, 0 affected; ratio N/A when denominator zero |
| S1 notification complete | 1 confirmed, 30 affected, 26 eligible, 26 delivered, 4 suppressed; unique rate 100%, 30% affected |
| S1 replay | Same counts; zero actual duplicates/wrong account |
| S2 before human review | 3 distinct reports, 1 candidate, 0 confirmed |
| S2 after review | 1 confirmed, 3 report-linked episodes, 30 affected if scope PON-A; no duplicate |
| S3 after area restore only | no auto verified or closed; verification pending |
| S3 mature | network verified 25/30 = 83.3%, residual 3/30 = 10%, unknown 2/30 = 6.7%; WO-1 one active work order; customer confirmations independent |
| S3 customer confirmation step | confirmed separately 1; VRC unchanged |
| All | zero wrong-account delivery, duplicate delivered notification, false closure |

Use expected fixture JSON only for testing/comparison, never to fill actual rendered dashboard. `scripts/reconcile-metrics.mjs` independently recomputes from exported/produced event state and compared expected fixture using assertions, not imported UI constants.

## 7. KPI dictionary and dashboard truth contract

Each metric must expose metric_id, version, definition, formula, numerator, denominator, unit, filter/cohort, time window, as-of/cutoff, synthetic flag, sources/events, sample/maturity, unavailable reason, and target (if any) separated from measurement. When denominator zero or pending data, return null and UI "N/A" / "Belum matang". Do not convert missing to zero. Distinguish count=0 valid when source coverage confirmed.

| Metric | Exact calculation / window |
|---|---|
| Affected services | distinct active services mapped to confirmed incident scope at event time; count episodes unique service x incident. For single incident impacted fraction = distinct affected / all active services in fixture; do not sum unique services across incidents and call it population. |
| Eligible notified delivery reach | unique episodes with expected eligible outbound AND at least one valid delivered receipt for intended initial update / all episodes eligible for that update, evaluated when send decision made; separately report 4 suppressed and eligible count. Multiple updates never inflate numerator. |
| Verified recovery coverage (VRC, north star) | affected episodes with qualifying evidence of network-verified recovery within 24h after area restored and not contradicted as of window cutoff / all affected episodes whose area-restored+24h window has matured. Include residual and unknown in denominator. Show provisional verification progress separately before maturity; define current status as separate field. |
| Residual / unknown | distinct affected episode counts and proportion at chosen cutoff, separate verified/remaining states; mutually exclusive at snapshot. Network restored is not individual recovery. |
| Customer confirmation | distinct affected episodes with explicit positive customer confirm by cutoff; denominator all affected episodes (optional) and response coverage separate. Never equate to VRC. Contradiction separately. |
| Repeat human contacts | total additional unique human-assisted sessions after first session per affected episode within 7 days of open / all affected episodes with 7-day maturity and valid session capture. Episodes with no additional contacts contribute zero. No human sessions simulated unless seeded. No real-world improvement claim. |
| First useful update | median and nearest-rank p90 elapsed from NOC confirmation (network-first) or report accepted (customer-first) to first useful delivered status or validated viewed status, distinct episode, within defined window; report coverage and absent count; compare strata separately. If optional deterministic timing data implemented, exact expected values above. |
| ETA reliability | observed arrival within first approved arrival window / work orders with first approved window and observed completed arrival. Exclude canceled/no-show from denominator only with separate counts; report original vs latest separately. Actual arrival not recovery. If only one WO sample, show 1/1 plus sample caveat, not stable rate. |
| Safety gates | actual wrong-account delivery count (must 0), duplicate delivery count (must 0), false closure events count (must 0), missed eligible initial updates (eligible minus delivered), blocked invalid attempts (separate). |
| Work-order volume | count unique work orders opened in selected run, not assignments/updates; count per affected cohort only if complete tracking. |

Pilot hypotheses (not demo outcomes): VRC +10 percentage points vs comparator; repeat contacts -15–20% relative; median first useful update -30% vs matched control; delivery reach 90%; ETA baseline-first; zero critical wrong-account/false closure. Only claim after controlled pilot. Need real baseline, strata, maturity and sample size; do not extrapolate synthetic fixture to production. Dashboard should label target, illustrative scenario and measured fixture distinctly.

**Analytics design rules**
- One selector `computeMetrics(state, filter, cutoff)` or equivalent, reused by cards, charts, export and tests.
- Include population selection once; all numerators/denominators use matching scope. Log how historical state is reconstructed at cutoff. If historical filters not implemented, remove rather than fake.
- Percentage display rounded to 1 decimal, use unrounded values for computation. Rate 25/30 = 83.3% (not 83.4); 3/30=10%, 2/30=6.7%. Totals may round.
- Distinct IDs and idempotency. No metric constants embedded in components or chart slices. Every chart tooltip includes count and proportion + synthetic label. KPI card info dialog clarifies denominator/maturity.
- Evidence export includes raw safe relevant event refs and computed metric rows, one run only. Validate fixture schema / foreign keys / event order / eligible status / expected outputs independently. 

## 8. Unit economics model (illustrative, faithfully reproduce proposal assumptions)

Let:
```text
episodes = services × episodes_per_1000_per_month / 1000
avoided_contacts = episodes × baseline_repeat_sessions_per_episode × avoidable_contact_fraction
avoided_dispatches = episodes × baseline_dispatch_per_episode × avoidable_dispatch_fraction
gross = avoided_contacts × marginal_contact_cost + avoided_dispatches × marginal_dispatch_cost
ai_cost = episodes × avg_billable_ai_replies × illustrative_ai_reply_cost_idr
utility_cost = episodes × separately_billable_utility_messages × utility_cost_per_message
run_cost = ai_cost + utility_cost + incremental_fixed_run_cost
net = gross - run_cost
ROI = net / run_cost (if run_cost > 0 else N/A)
variable_per_episode = ai unit cost + utility unit cost
gross_per_episode = gross / episodes (if episodes > 0)
contribution_per_episode = gross_per_episode - variable_per_episode
break_even_episodes = ceil(fixed_run_cost / contribution_per_episode) if contribution_per_episode > 0
```

Default assumptions: 10,000 services × 40 episodes/1000/month = 400; 0.5 repeat human contact/episode × 20% avoidable × Rp12,000; 0.10 dispatch/episode × 10% avoidable × Rp120,000. Gross Rp960,000 (= Rp480,000 contact + Rp480,000 dispatch), Rp2,400/episode. Illustrative AI reply cost Rp742.50 (not actual tariff), 2 replies/episode -> Rp594,000. 2 separately billable utility messages/episode × Rp350 -> Rp280,000. Fixed incremental ops Rp1,000,000. Total cost Rp1,874,000. **Net -Rp914,000, ROI approximately -48.8%**. Contribution per episode Rp215. Break-even 4,652 episodes/month under these same assumptions. The negative pilot is intentional, not a bug: pilot buys evidence.

| Preset | Episodes | AI replies/episode | Fixed cost | Expected net/month |
|---|---:|---:|---:|---:|
| Base pilot | 400 | 2 | Rp1,000,000 | -Rp914,000 |
| Lower-AI pilot | 400 | 0.5 | Rp1,000,000 | -Rp468,500 |
| Scale base | 4,000 | 2 | Rp3,000,000 | -Rp2,140,000 |
| Scale lower-AI | 4,000 | 0.5 | Rp3,000,000 | +Rp2,315,000 |
| Stress | 4,000 | 3 | Rp3,000,000 | -Rp5,110,000 |

Scale assumptions use 100,000 synthetic eligible services at same rate, not all company customers, not actual forecast. At lower-AI scale contribution Rp1,328.75/episode; break-even 2,258 ep/month with fixed Rp3m. Show exact signed outputs and assumptions. If fixed cost zero or episodes zero handle correctly. Lower average AI replies is a hypothesis requiring a supported routing strategy, not a claim about Meta billing. Avoid double-counting actual utility and AI messages; separate billable utility assumption only. Do not monetize hypothetical retention or satisfaction.

## 9. UX details and visual evidence for proposal

Build ready-to-capture screens at 1440×900 desktop and 390×844 mobile. Keep navigation consistent; no placeholder lorem ipsum, decorative charts, or fake proof. Use concise realistic synthetic dialogue and state labels. Important mixed visual layout per V3: not all cards/charts; use one meaningful chart and explanatory insight near it, table only for detail, diagrams for topology/flow.

Screenshots generated by Playwright from **actual running prototype** at deterministic checkpoints (no fabricated mock imagery):
1. `01_judge_home_desktop.png` — branded landing, 3 scenario entry points.
2. `02_customer_first_notification_mobile.png` — proactive update and customer context.
3. `03_customer_status_eta_mobile.png` — approved status/ETA or unknown fallback.
4. `04_noc_incident_intelligence_desktop.png` — network correlation + 30 affected.
5. `05_candidate_review_desktop.png` — S2 pending review, NOT confirmed.
6. `06_technician_workorder_mobile.png` — WO-1 first approved ETA and inspection.
7. `07_verified_recovery_dashboard_desktop.png` — mature 25/3/2 + denominator + customer confirmation separate.
8. `08_business_economics_desktop.png` — model -Rp914,000 with assumptions label.
9. Optional `09_handoff_and_audit.png` — context and blocked duplicate.
10. `10_mobile_demo_landing.png` — public QR destination responsive.
11. `11_observed_network_context.png` — actual sourced public chart and provenance (capture only if data acquired; otherwise evidence of unavailable state).
12. `12_data_provenance.png` — source register, record counts, fallback reasons, and mode differentiation.

Each screenshot must include correct mode/provenance label and plausible state; observed data screenshot must include actual snapshot source, date, sample coverage and unit, never a synthetic number presented as real. Capture no real PII or credentials. Provide `docs/PROPOSAL_ASSETS.md` mapping screenshot figure and caption:
- Section 3 Strategic Solution: 02, 03; journey loop.
- Section 4 Persona & Journey: 02, 03, customer timeline; residual handoff.
- Section 5 Architecture: 04, 05, fixture and safe adapter diagram.
- Section 6 GTM: judge flow and controlled pilot design; not production claims.
- Section 7 Business Impact: 07, 08, data/metric methodology. 
- Appendix A: valid QR + human-readable HTTPS link + guide.
- Appendix B: customer storyboard 02/03/06 and dashboard 07.
- Appendix C: test matrix & failure / audit evidence.
- Appendix D: evidence register + KPI formulas and assumptions/reconciliation.

Create a clean editable SVG/PNG architecture diagram and customer journey diagram from **actual implemented architecture**, not hypothetical production endpoints. Use same palette and readable captions; export 2x for proposal. Keep diagram labels legible at A4. Make dashboard evidence CSV/JSON alongside figures.

## 10. Testing, quality and safety gates

### Real-data and software quality tests
- Validate source registry, acquisition HTTP/status/time window/response hash, licensing/redistribution decision, aggregate schema, missing values, bounds/unit conversions, documented source identity. Check that public artifacts contain no raw IP addresses, exact probe coordinates, subscriber IDs, phone/email addresses, credentials or private fields.
- Verify observed-data chart/table against sanitized snapshot and independent counts; an intentionally empty successful query is N/A, not a zero outage count or a generated series. Network failure uses last verified cache with stale banner or unavailable state. No UI fallback silently injects mock values.
- Test that mode switch, URI filters, export, metrics and source badges cannot mix observed data with simulation episodes; references/assumptions distinctly typed. Test source code never contains hard-coded claims masquerading as telemetry.
- Use ESLint/Prettier, TypeScript strict, dependency lockfile, CI pipeline and secret/artifact scanning. Review dependency audit findings; don't apply force upgrades blindly. No high/critical unresolved exploitable vulnerability in deployable build; documented false positives/risks reviewed, not hidden. No external service network traffic in public test mode except allowed same-origin static assets.
- Run Unslop audit checklist and screenshot comparison; check visual quality and accessibility on desktop/mobile. Use snapshot review as visual evidence, not only passing CSS checks.

### Domain unit tests (must all pass)
- Schema validates all fixtures; no duplicate primary key, orphan foreign key, invalid node mapping or event timestamp.
- Confirmed incident maps precisely 30, other nodes unaffected; reopen/replay idempotency; local episode attaches once.
- Eligible send evaluated at decision; A27-A30 suppressed, revoked/missing opt-in, wrong service not delivered; repeat event dedup.
- Candidate 3 unique reports + fresh degraded telemetry; duplicate, stale, missing, different node, threshold not met; human approval gate.
- Restore != individual recovery; fresh health/no contradiction -> verify; stale/missing -> unknown; degraded/contradiction -> residual; closure blocked; late contradiction reopens; duplicate work order blocked.
- ETA first approved window preserved; revised window tracked; no ETA when unapproved, invalid or stale; arrival separate from recovery.
- Agent safe response unknown, unverified identity, prompt injection-like text, unsupported root cause, no approved ETA; disclosure on simulated agent.
- Metrics distinct, zero denominator, pending 24h/7d maturity, scenario separation, optional first update timestamps; repeat with no seeded capture N/A. Canonical expected 25/30 etc.
- Economics formulas plus all presets; zero denominator/invalid values; signed negative ROI; no invented savings.
- Export safe CSV, filters consistent, no unsafe input persisted.

### E2E workflows
1. Judge lands from route; selects scenario; no sign-in.
2. S1 runs, customer mobile sees matching approved incident update; A27 no outbound; B01 unaffected; repeat action unchanged. Dashboard count updates without refresh.
3. S2 separate fresh run, duplicated report no extra unique service, pending candidate until human approve; after approval link correct cohort.
4. S3 direct start or continue S1; restore only not closed; individual health -> 25/3/2; residual handoff once; customer confirmation independent; maturity. Tech update visible safely.
5. KPI provenance info dialog displays formula and contributing records; export values match dashboard; filters and reset function, no data leakage across routes.
6. Economics preset change recomputes waterfall and labels, validate base and stress.
7. Navigation, refresh, back, direct hash route, reset storage, invalid route / corrupted fixture graceful fallback; two tabs independent.
8. Accessibility keyboard and reduced motion; 390px/768px/1440px layouts; no horizontal page overflow; no content clip, modals focus/close, buttons not dead.
9. Console errors and broken resources zero during core flows. No external network request needed for mocked app. Test production build via preview, not only dev mode.
10. Manual reviewer E verifies screenshots and QR on two devices (record only actual checks; if unavailable mark pending).

Create report output with pass/fail/skipped counts and evidence. Add data provenance, source-safety and real/synthetic separation gates, dependency/security audit and screenshot-based Unslop report. Do not treat unavailable external data as successful collection. Test suite should exercise actual commands and UI, not hardcoded screenshot text or tests that always pass. If browser binaries unavailable, report blocked and install only with team environment permission; do not fake test results.

## 11. Delivery roadmap and stage gates (24–31 December 2026 WIB)

Actual current day context: 24 December. Target deploy earlier (27th), content/screenshots validated (28th), freeze (29th), early submit (30th if open), official deadline 31st; confirm deadline time with organizers. No promise of real integration availability before hackathon.

| Stage | Target | Concrete output / gate |
|---|---|---|
| 0 / Foundation | First working day | repo inspection, GitHub branch/PR policy, pinned Unslop skill, working shell, routes/tokens, schema, AGENTS/docs; npm ci / lint / typecheck / build pass. |
| 1 / Real data & domain | 24–25 Dec target | public source register, bounded acquisition, sanitized snapshot(s), evidence/limitations, fallback decision; separately fixture 100 services, KB, engine; S1/S2/S3 tests & reconciler. |
| 2 / Customer | 25 Dec | original mobile conversation, customer service overview, case timeline, preferences/consent, status and handoff; S1/customer tests. |
| 3 / Ops & technician | 25–26 Dec | incident intelligence, candidate review, safe mock technician ETA/work-order, verification; S2/S3 tests. |
| 4 / Business & audit | 26 Dec | KPI dictionary, meaningful charts, economics, exports, audit/provenance, scenario merge guards. B cross-check. |
| 5 / QA and responsive | 26–27 Dec | all core E2E, negative cases, accessibility, Unslop audit/passes/check, before-after captures, preview build, screenshots draft, console checks. E sign-off. |
| 6 / Vercel public demo | 27 Dec target | approved GitHub repo connected to Vercel, preview validated, production stable HTTPS link, mobile scan; QR generated; no PII, restricted or secret data. |
| 7 / Release handoff | 28–29 Dec | freeze, final screenshots and assets, KPI reconciliation, README + proposal mapping, readiness report; A/B/C/D/E review. |

### Team responsibilities (A–E)
- A product/strategy & integration: lock scope, narrative fit, review customer-first differentiation, confirm mentor assumptions, approve stable demo URL and proposal QR placement. No unsupported deployment/production claims.
- B business owner: verify source suitability and actual vs simulated labels, independently recompute KPI/economics, review fixture vs public context, update Section 2/7 (3 pages), evidence/assumptions; sign target and actual labels, denominator/window, export vs UI.
- C network/data: real-source discovery/permission, retrieval, aggregate and provenance, data schema, separate fixture and state transitions, safe adapters and telemetry validation; re-run invariants, own technical appendix.
- D frontend/deploy: brand Mora+, Unslop review, screens, responsive interactions, charts, GitHub PR/CI, Vercel preview/production, QR and screenshots; verify URL from outside teammate session.
- E journey/QA: persona and copy, negative cases, user tests on mobile, human handoff/ETA/recovery, verify provenance separation and Unslop screenshots, check dashboard and scan QR with B and D. Report actual PASS/FAIL.
- C+D agree schema/API; B+C+E agree KPI contract; D+E agree screenshots; A+B+C verify proposal claims; D/A/E validate final QR PDF. Keep the same fixture versions throughout.

## 12. Production-quality GitHub collaboration and Vercel deployment

**Ownership decision:** repository slug `mora-plus`, display name Mora+. Prefer a private team-owned GitHub repo during development; explicitly invite/review actual teammate GitHub handles, not invented names. Public judge site on Vercel is independent of repo visibility; public source code is optional after organizers' rules, copyright/source-data terms and team approval. Do not make repo public, create new remote, invite people or alter protections without team's authorization. If repo already exists, inspect remote and use it. Do not force-push or delete branches. Require owner approval if unable to establish ownership/context.

### 12.1. Repository setup and professional engineering standards

- If starting empty: create/init local project with committed readme, .gitignore, .editorconfig, Node/pnpm/npm version pin (use one package manager, default npm here), ESLint, Prettier, TS strict, README with live demo placeholder until verified, CONTRIBUTING, SECURITY/privacy, LICENSE only after ownership/license choice, THIRD_PARTY_NOTICES, data-source register, architecture, QA and deployment docs.
- Use actual `git remote -v` and repo metadata, `git status --short`, `git log --oneline -n 5`. Preserve existing work. If no remote exists, prepare commands and ask team owner to confirm namespace and repository visibility. Example conditional command (do not use invented account name): `gh repo create <approved-owner>/mora-plus --private --source=. --remote=origin` after owner confirms identity/account and app access. If existing remote, do not replace it. Do not issue public/push actions without authorization.
- Recommended workflow: `main` stays releasable; short-lived branches `feat/foundation`, `feat/real-data`, `feat/domain-engine`, `feat/customer-flow`, `feat/ops-workorder`, `feat/business-dashboard`, `fix/qa-release`, `docs/proposal-handoff`. Each issue/PR links task/stage, explicit scope, actual test command/results, screenshot if UI changes, data/privacy/source impact. Use conventional commits (e.g. `feat(data): add validated public observation snapshots`) and squash merge where appropriate. No direct pushes to main when collaborating; request review. Branch protection/rulesets where plan and access permit: required status checks, one review, no force push. Do not assume protection enabled; document actual state.
- Actual team roles: A maintain product/merge decisions; B reviewer data/metrics; C maintain data/domain; D frontend/deploy; E QA/review. Add CODEOWNERS only when actual handles supplied, don't invent users. Pair review C+B for provenance/KPI, D+E for UI/QA. Assign real issues in approved repository or create local checklist if connector/permission unavailable.
- Files/PR hygiene: split concerns, type-safe contracts, pure domain functions, no duplicated calculation truth, accessible components, meaningful names; no copy-pasted UI, giant untyped god-object, `any` without rationale, suppressed errors, secrets, raw datasets, large generated files, vendor blobs/no-license assets, commented dead code, or `node_modules` committed. Use .gitignore: .env*, except .env.example; .vercel, node_modules, dist, private/raw data, local browser traces with sensitive text, transient skill artifacts. Commit approved small derived snapshots, source manifests, fixture, tests and reproducible scripts. Do not commit actual private material even to private repo without explicit permission.
- Use deterministic lockfile, `npm ci`, predictable scripts, documented environment variables, error handling, safe input, performance (lazy route loading if useful, reduced payload), keyboard navigation. No paid external services needed for P0. Real fetch process is explicit maintenance operation, not an uncontrolled CI live dependency; CI runs source-schema/safety checks using the approved pinned snapshot.
- CI on PR and main: least privilege GitHub Actions, checkout trusted pinned action versions (pin commit if appropriate), Node setup and npm ci, format check, lint, typecheck, Vitest, data schema/provenance/no PII scan, fixture validation & reconciliation, build, Playwright smoke/full tests; upload test outputs/screenshots without secrets. Enforce fail-closed for important tests; accurately report unavailable external services/manual checks. Use dependency audit and secret scanning with actual results; handle findings and don't blindly run force upgrades. Store report checks and actual git SHA for evidence; no fabricated badges or CI outcomes.
- `npm run check` includes lint/typecheck/unit/integration/public-data validation/reconciliation/build. Implement `npm run test:e2e`, `npm run capture:demo`, `npm run release:check`, `npm run data:report`, `npm run generate:qr`. Use appropriate separate commands for browser and hosted URL check.
- README should contain purpose, actual screenshots, tested quickstart, real/synthetic provenance, architecture, directory map, scripts, scenario walkthrough, KPI/economics, privacy, limitations, contribution, license, credits for Unslop. Don't add fake stars/benchmarks/live link. 

### 12.2. Vercel is the requested deployment target (not GitHub Pages/Netlify)

Use official docs: https://vercel.com/docs/frameworks/frontend/vite and https://vercel.com/docs/git/vercel-for-github. Choose a team-authorized Vercel account/project connected to approved GitHub repository. For Vite static P0:
- Vercel Framework Preset: Vite; correct root directory (repo root or app workspace if adapted). Build command `npm run build`, output `dist`, install `npm ci` where supported; check detected config and Node runtime setting. Base path `/` for Vercel production domain; hash router deep links avoid server rewrite requirements. If choosing BrowserRouter, explicitly verify correct SPA rewrite on direct route, refresh and 404; default HashRouter. Add `vercel.json` only if needed for correct build/routing/security headers, validate config against current official docs. Optional server functions are separately scoped and off by default, no invented integration API.
- Build static artifact with only checked, redistributable, sanitized public snapshots + fictional operational scenarios. Add restrictive security headers appropriate for static SPA (verify actual behavior, no external third-party resources by default). Prevent accidental publishing raw inputs or environment credentials; inspect build output and filenames. No PII, session login tokens, customer data, actual account number, operational network topology, or raw public probe IPs even if public.
- Do not enable broad API CORS, runtime fetch to arbitrary URLs or server secrets. If legitimate server integration later authorized, use server-side Vercel environment variables (not VITE_* exposed values), minimal permissions, allowlisted destinations, rate limits, schema validation and proper authorization. Don't add unneeded backend solely to make app look enterprise.
- Create GitHub-to-Vercel integration only when team grants appropriate access; select correct approved repo and project, confirm plan/account constraints especially for private team/org repository. If not authorized or plan disallows, report and give owner next step. No temporary anonymous deploy, no preview bypass token in QR, no secret sharing. 
- Each feature branch/PR can get Vercel Preview deployment after authorized Git integration; verify actual preview link with logged-in teammate as appropriate. Main production deployment auto-triggered only after CI/review/merge. Keep preview protection where appropriate; ensure the approved production public site is accessible to judges without account or bypass. Check deployment protection settings without weakening unrelated projects. Use actual production project domain stable alias, not unverified guessed `mora-plus.vercel.app` or generated commit-specific preview URL.
- CLI optional if owner explicitly authorized (verify installed/authenticated scope first): `vercel link`, `vercel` preview, `vercel --prod` only after release approval and correct project link, preserve .vercel in .gitignore. Prefer GitHub integration as normal team workflow; don't create surprise deployments.
- Capture actual Vercel build output, project/deployment ID or URL, production environment, commit SHA, timestamp, check CI evidence, screenshot. If deploy not possible, create docs and set status PENDING; never assume the project is live.

### 12.3. Release, QR and acceptance

- Locally: `npm ci; npm run check; npm run test:e2e; npm run build; npm run preview` (run separate terminals as needed), verify built production bundle. On approved Vercel preview, test deep links, no console errors, response status, assets, observed data source labels, scenario state, responsive layout. Ensure test actual URL rather than dev proxy. 
- Production: after release freeze and team approval, merge to main, confirm exact commit/deployment status; open stable public production URL in logged-out/incognito session, 390 px and desktop, run guided flow and deep link. Ensure no authentication wall, Vercel deployment protection prompt, missing route, preview expiration, redirect loop or secrets. Use actual https origin. Verify target will remain accessible through submission/judging; document owner and rollback to previous known-good deployment if failure.
- Generate QR only after verified public stable production domain. Example `npm run generate:qr -- --url https://<actual-verified-production-domain>/#/demo`; no fake URL or QR, localhost, temporary deploy, preview with auth, credential query, PII or private addresses. Use high contrast dark-on-white, quiet zone, error correction M/Q, PNG >=512 px and SVG, human-readable URL alternative. Provide `demo-assets/demo-url.txt`, `demo-qr.png`, `demo-qr.svg`, screenshots and actual verification evidence. Test QR from exported proposal PDF on at least two phones if available, or record manual test pending. 
- Preserve production URL through judging. Verify on deadline (31 Dec; confirm exact time from organizer), no unnecessary redeploy once frozen. Record release tag `v0.1.0-hackathon` only if release approved and actual commit validated. Include rollback procedure and keep team repo accessible. 
- Never claim deployment, collaborators, PR checks, hosted URL or external data were verified without actual result.



## 13. 3–4 minute judge walkthrough (must be real clickable flow)

1. **0:00–0:30**: open QR/demo home. Say "Mora+ is a hackathon prototype. The observed data is historical public evidence; customer workflow and internal incident/ETA signals shown in the scenario are simulated." Briefly show sourced context, then start network-first.
2. **0:30–1:20**: confirm synthetic area issue. Show 30 affected, 26 eligible notifications, 4 suppressed; open A01 chat and grounded status. Replay event and verify no duplicate.
3. **1:20–2:00**: switch fresh S2, three unique reports + fresh telemetry -> candidate, NOC review required. Show no auto-confirm; approve with evidence. Explain product complements existing ops. 
4. **2:00–3:00**: start S3 reconstructed from S1. Area restored, but some customers not yet recovered. Run per-service health check, A26 residual and handoff, approved technician update. A01 optional explicit confirmation. Advance virtual time, show 25/3/2, VRC 83.3% and separate customer confirmation.
5. **3:00–3:40**: show business dashboard provenance and economics -Rp914,000 base pilot, explaining assumptions and controlled pilot gate. No claims of measured business impact. Close with readiness and integration boundary.

Provide a 60-second fallback script (S1 -> S3 direct -> metrics, no complex clicks) for judges scanning independently. All actions are available guided and manual.

## 14. Definition of done

- [ ] All mandatory routes rendered and navigable, desktop and mobile.
- [ ] Three canonical scenarios genuinely execute domain state changes.
- [ ] Public source acquisition attempted and documented; actual licensed/sanitized public reference/snapshot(s) versioned when obtained; no sensitive raw data, explicit gap/fallback provenance.
- [ ] Fixture/schema and simulation event log independently versioned; no private subscriber data.
- [ ] Observed network page renders computed real public data or genuine unavailable status, never fabricated. Real source provenance and source health visible. 
- [ ] S1 30/26/4, S2 3 unique/one candidate/0 pre-approval confirmed, S3 25/3/2 exact from actual computations.
- [ ] No duplicate/wrong-account delivery or false closure; negative tests.
- [ ] KPI definitions, coverage, denominators, maturity and synthetic labels visible.
- [ ] Economics five presets and formula tests exact; base negative clearly displayed.
- [ ] Customer, ops, technician, business mockups share state and branded consistent UI.
- [ ] No production claim, unauthorized network actions, fictitious API, private information or actual external messaging.
- [ ] Responsive layout, keyboard controls, readable charts and no dead controls.
- [ ] Unslop installed/read, direction and nine-pass audit documented, rendered screens compared, license attribution preserved, no visual regressions.
- [ ] GitHub repo and collaborative branch/PR/CI workflow ready; no secrets, raw restricted data, or unreviewed push.
- [ ] Passing check commands with actual evidence (or explicit outstanding blocker).
- [ ] Verified build and authorized Vercel production deployment/QR or documented pending deployment (no fake URL/QR).
- [ ] Actual screenshot assets, README, architecture, data, QA, KPI and proposal docs.

**Final Codex response format:** 
1. Summary of actual implementation, name Mora+, real acquisition vs synthetic gaps, no merely proposed design.
2. Repository tree / key files, actual GitHub repo/branch/commit/PR only if available.
3. Commands to run & verification evidence, PASS/FAIL/SKIP.
4. Exact scenario outputs and metrics, independent reconciliation, observed data coverage/source/hash and source failures. Never imply scenario metrics are real KPIs.
5. Vercel production URL + QR assets only if genuinely deployed and verified; otherwise pending steps.
   Report preview vs production and the actual git commit deployed.
6. Screenshots, Unslop audit/visual regression evidence, and proposal asset mapping.
7. Known limitations and next steps for team A/B/C/D/E.

Begin now by inspecting the repository and producing the stage plan, then execute stage 0 through 7. Do not stop after planning; build the application incrementally. Prioritize P0 and tests. Keep the project reproducible and real-data-first, with clearly separated and explicitly labeled synthetic scenario fixtures and illustrative assumptions.

# END OF CODEX PROMPT

---

## Source notes for the team (context for review, not production API documentation)

- MoraPulse AI Strategic Business Dossier (historical name), 23 December 2026, local working document: `MoraPulse_AI_Business_Strategy_and_Execution_Blueprint.pdf`, pp. 6–13, 18–19 and 25: datasets, service inventory, fixture contract, KPI formulas, economics and team handoff. The detailed mock scenario counts and financial assumptions above intentionally follow this dossier. Optional timing fixture and exact UI/routes are proposed additions.
- MoraPulse AI Proposal Template V3 (historical name): 9 body pages + cover/appendices; palette #290C49, #6324A4, #8C4FD5, #C74A9B, #087C80 and related tints. Used as the design reference.
- MyRepublic Indonesia official support and help pages: https://www.myrepublic.co.id/contact and https://www.myrepublic.co.id/help ; self-service support https://support.myrepublic.co.id/ . Public evidence of channels; not evidence of API access or missing capabilities.
- MyRepublic Indonesia corporate profile: https://www.myrepublic.co.id/about .
- Public identity context: MyRepublic's announcement of purple brand identity https://myrepublic.net/sg/blog/press-release/myrepublic-blasts-off-into-next-decade-of-growth-with-new-logo/ ; Indonesia merger press release https://www.moratelindo.co.id/download/press-release/2025-12-18%20-%20Press-Release_%20Moratelindo%20and%20MyRepublic%20Indonesia%20Announce%20Strategic%20Merger%20to%20Accelerate%20Equitable%20Development%20of%20Digital%20Ecosystem%20in%20Indonesia.pdf . Purple-inspired palette is our proposal design, not a verified official HEX specification. 
- Meta Business Agent API is expected to be provided by hackathon organizers according to supplied brief; verify actual current docs, credentials, messaging and approved template policies on official channels before connecting any integration. This master prompt avoids assuming endpoint details.

- [Unslop repository](https://github.com/heydamir/unslop), authored by Damir Sokolovsky (@heydamir); [README](https://github.com/heydamir/unslop/blob/main/README.md), [SKILL.md](https://github.com/heydamir/unslop/blob/main/skills/unslop/SKILL.md), verified default-branch commit `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`. CC BY 4.0; credit and link back where copied/adapted. It is a design skill, not a frontend library or dataset. Installation is for the future Codex build, not claimed executed here.
- Public source starting points: MyRepublic packages https://www.myrepublic.co.id/package and help https://www.myrepublic.co.id/help ; RIPE Atlas results https://atlas.ripe.net/docs/apis/rest-api-reference/measurements/measurements_results and measurement metadata https://atlas.ripe.net/docs/apis/rest-api-manual/measurements/ ; IODA API https://api.ioda.inetintel.cc.gatech.edu/v2/ and project scope https://www.caida.org/projects/ioda/ ; M-Lab NDT https://www.measurementlab.net/data/ndt/ and license/data catalog https://www.measurementlab.net/data/ ; RIPEstat AS overview https://stat.ripe.net/docs/data-api/api-endpoints/as-overview ; BPS Statistik Telekomunikasi Indonesia 2025 https://www.bps.go.id/id/publication/2026/08/31/49c6f2edbe4fdc176175d833/statistik-telekomunikasi-indonesia-2025.html . These are verified source locations, **not a statement that measurement rows have already been downloaded or an internal ISP dataset obtained**.
- Vercel official [Vite deployment guide](https://vercel.com/docs/frameworks/frontend/vite), [GitHub integration](https://vercel.com/docs/git/vercel-for-github), [deployment protection](https://vercel.com/docs/deployment-protection), and [generated URLs](https://vercel.com/docs/deployments/generated-urls). Confirm saved account/team permissions and current settings at implementation time.
