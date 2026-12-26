# Mora+ hackathon release draft

Mora+ follows a broadband incident from first notice to verified recovery for each affected service. It includes an Indonesian customer conversation, operations and technician views, a service impact dashboard, and a separate page for historical public network evidence.

| Guided scenario                               | Reconciled simulation result                                                           |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| S1 · Network-first outage                     | 30 affected services, 26 delivered updates and 4 suppressed                            |
| S2 · Customer-first correlation               | 3 unique reporting services, 1 candidate and 0 confirmed incidents before NOC approval |
| S3 · Verified recovery after area restoration | 25 verified, 3 residual and 2 unknown. The 24-hour verified recovery rate is 83.3%.    |

The historical RIPE Atlas view uses 16 aggregates based on 690 samples from 23 contributing probes. IODA is link-only. The operational scenarios use fictional services, and the economics dashboard shows illustrative assumptions. The base pilot estimate is −Rp914,000. Mora+ is a hackathon prototype, with no live customer messaging or operator integration.

- [Walkthrough](DEMO_SCRIPT.md) and [proposal figures](PROPOSAL_ASSETS.md)
- [Automated checks](TEST_REPORT.md) and [independent checkpoint reconciliation](../reports/kpi-reconciliation.json)
- [Data sources and terms](DATA_SOURCE_REGISTER.md) and [third-party attribution](../THIRD_PARTY_NOTICES.md)
- [Release verification and rollback](DEPLOYMENT.md)
