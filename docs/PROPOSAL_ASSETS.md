# Proposal assets through Stage 2

| Figure | Evidence                                                                                                                            | Proposal placement                      |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 02     | [Verified A01 receives the S1 simulated outage notice](../reports/screenshots/02_customer_first_notification_mobile.png)            | Strategic solution and customer journey |
| 03     | [A26 still has a residual issue and an approved simulated arrival window](../reports/screenshots/03_customer_status_eta_mobile.png) | Customer journey and technician context |

Both images were captured from the local production preview using Playwright at a 390×844 viewport. The case window is for simulated technician arrival. Other proposal captures follow their workflow stages.

## Stage 3 evidence

| Figure | Evidence                                                                                                                               | Proposal placement                       |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 04     | [Operations overview with a candidate waiting for NOC review](../reports/screenshots/04_noc_incident_intelligence_desktop.png)         | Architecture and operation workflow      |
| 05     | [Candidate review with unique reports and simulated degraded network evidence](../reports/screenshots/05_candidate_review_desktop.png) | Scenario path and review gate            |
| 06     | [Technician window history and arrival actions](../reports/screenshots/06_technician_workorder_mobile.png)                             | Customer journey and operational handoff |

Captured during the production-preview browser tests.

## Stage 4 evidence

| Figure | Evidence                                                                                                              | Proposal placement              |
| ------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 07     | [Mature recovery and separate confirmations](../reports/screenshots/07_verified_recovery_dashboard_desktop.png)       | Business impact                 |
| 08     | [Illustrative base pilot economics](../reports/screenshots/08_business_economics_desktop.png)                         | Business impact and sensitivity |
| 11     | [Historical network measurements with source and time window](../reports/screenshots/11_observed_network_context.png) | Public reference evidence       |
| 12     | [Scoped audit and provenance register](../reports/screenshots/12_data_provenance.png)                                 | Evidence appendix               |

Captured during the local production-preview browser suite. The customer and operator figures were produced with synthetic data. Figure 11 uses the pinned RIPE Atlas aggregate.

## Stage 5 QA captures

| Figure | Evidence                                                                                     | Proposal placement     |
| ------ | -------------------------------------------------------------------------------------------- | ---------------------- |
| 01     | [Desktop judge landing and scenario links](../reports/screenshots/01_judge_home_desktop.png) | Guided demo            |
| 09     | [Support handoff and structured history](../reports/screenshots/09_handoff_and_audit.png)    | Workflow appendix      |
| 10     | [Mobile judge landing](../reports/screenshots/10_mobile_demo_landing.png)                    | Mobile demo            |
| QA     | [Tablet observability at 768 px](../reports/screenshots/stage5-tablet-observed.png)          | Responsive QA evidence |

Run `npm run capture:demo` to generate the current screenshots from a fresh Vite production build and the Playwright regression suite.

## Stage 7 proposal handoff

The customer, technician, mobile landing, and public measurement figures were refreshed during the Stage 7 local release check. Keep the source and simulation labels visible in the proposal export. Use the verified production QR and its adjacent text URL from the release attachments when available.
