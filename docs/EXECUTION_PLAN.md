# Execution plan

| Stage                  | Owner / reviewer | Gate                                                                                                                                                     |
| ---------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 Foundation           | D / E            | Install Unslop, pin tooling, establish shell and routes, run install, lint, types and build                                                              |
| 1 Real data and domain | C / B, E         | D0 inventory and permission, D1 references, D2 two independent measurement sources, D3 offline validation, fixture and independent replay reconciliation |
| 2 Customer             | D, E / A         | Customer overview, original chat, safe profile and case history                                                                                          |
| 3 Operations           | C, D / E         | Candidate review, technician workflow and recovery                                                                                                       |
| 4 Business and audit   | B, D / C         | Metric reconciliation, economics, export and provenance UI                                                                                               |
| 5 QA                   | E, D / B         | Full browser coverage, Unslop audit, before and after evidence                                                                                           |
| 6 Vercel               | D / A, E         | Authorized preview, public production verification and QR                                                                                                |
| 7 Handoff              | A / B, C, D, E   | Release and proposal evidence                                                                                                                            |

Stage 1 is a team review gate. Stage 2 requires the user's direction to proceed.

## Progress at the review gate

- [x] Stage 0 local tooling, collaboration files, responsive shell, Unslop installation and build.
- [x] D0 source register and permission inventory. Operational exports await an approved custodian.
- [x] D1 public catalog and help sources retrieved and verified.
- [x] D2 IODA and RIPE Atlas retrieved. RIPE Atlas accepted for the research view. IODA remains link-only.
- [x] D3 offline snapshot validation, mock fixture tests and independent S1/S2/S3 reconciliation.
- [x] Stage 2 authorized and implemented. Customer routes, verified persona scoping, consent, handoff and recovery actions passed the local gate.
- [x] Stage 3 authorized and implemented. Customer agent, NOC review, support queue and technician workflows share the verified simulated run.
- [x] Stage 4 implemented. NOC and technician dashboards, public observability, business metrics, model, and audit verified locally.
- [x] Stage 5 automated QA, KPI timing, economics and independent reconciliation verified in the local production preview.
- [x] Stage 6 local release audit, cross-browser verification, responsive fixes and preview security checks completed.
- [x] Stage 7 release notes, public GitHub repository, and production verification and QR tooling prepared.
- [x] GitHub CI, Vercel production HTTPS, and automated decoding of both QR files passed.
- [ ] Release publication, reviewer sign-off, and proposal scans on physical devices.

See [readiness evidence](../reports/readiness.json) and the [test report](TEST_REPORT.md).
