# Business KPI dictionary

Each export contains one synthetic run, fixture version, filter, as-of timestamp, observation window, rate components and evidence references. The browser computes cards, charts and exported rows from the same scoped episode selection. Counts can be zero. Rates without a denominator are unavailable. Active inventory counts only services in the selected node scope. Incident status filters restrict the affected cohort and its downstream events; the active service figure remains the eligible population for comparison.

| KPI                        | Numerator                                                                 | Denominator or window                                                                                          |
| -------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Impact                     | Distinct active service IDs attached to confirmed episodes                | Active services in selected node scope                                                                         |
| Delivery reach             | Initial update receipts with valid send-time eligibility                  | Initial update decisions that found the episode eligible                                                       |
| Verified recovery coverage | Verified episodes with no contradiction at their 24-hour cutoff           | Affected episodes that reached 24 hours after area restoration                                                 |
| Recovery progress          | Current verified, residual, unknown, and pending episodes                 | Current affected episodes, separate from the maturity window                                                   |
| Explicit confirmation      | Affected episodes with positive customer confirmation recorded            | Affected episodes. A customer response alone does not verify network recovery                                  |
| ETA reliability            | Arrivals inside the first approved window                                 | Orders with recorded arrival and an approved window. Latest-window result and unmeasured count remain separate |
| First useful update        | Unavailable for this fixture                                              | Requires qualifying delivery or view evidence and episode timing                                               |
| Repeat human contacts      | Unavailable for this fixture                                              | Requires human session capture and seven-day maturity                                                          |
| Safety outcomes            | Actual wrong-recipient deliveries, duplicates, unsupported closure events | Calculated from delivery receipts and case transitions in scope. Blocked attempts counted separately           |
| Work order volume          | Unique work orders in scope                                               | Snapshot count. Assignment changes and revisions add no orders                                                 |

VRC is reconstructed from the ordered event history at each applicable cutoff. Current recovery can change after maturity while its historical coverage remains stable. The data plane for observations is separate from the simulated run. RIPE Atlas is a 23-probe contributing historical sample against one target, with no verified MyRepublic attribution. IODA remains a link-only dataset.

The economics page uses the proposal's illustrative assumptions and monthly formulas. Five presets are tested independently. Gross figure represents potential avoidable capacity valued at the assumptions. AI replies, separately billable utility messages and fixed operations are modeled separately. Results are not field measurements or forecasts. No target is reported as achieved against a real comparator.

## Timed S1 variant and automated reconciliation

The separate `timed-notified` checkpoint cycles simulated first updates at one to four minutes by service index. It records 26 eligible, measured deliveries, four unmeasured affected episodes, a two-minute median and four-minute nearest-rank p90. Coverage is 26/30 affected and 26/26 eligible. Untagged runs show timing metrics as unavailable, and no scenario supplies seven-day human-contact coverage. The earlier canonical checkpoints and saved session references are compatible.

`npm run reconcile` checks independent event counts against the fixture and dashboard at all 11 checkpoints, and independently verifies the five economics presets. JSON exports include the safe event fields and window times needed to reconstruct the metrics. CSV exports carry the displayed values, evidence IDs and scope. Zero episode volume produces no gross-value-per-episode, contribution-per-episode or break-even estimate.

## Stage 8 proposal economics v2

Source. _Proposal MartechHack 2026 - plAIground Crew_, section 7, using the Stage 8 brief, the fixed-cost assumptions in Section 7.2 and the rollout in Section 7.4 and Table D.4. The prospective model uses a monthly covered-service population and hypothetical incremental contribution in IDR. The exchange-rate assumption is Rp18,500/USD and the model uses Rp832.50 per AI reply-equivalent. The v1 historical model remains available under `/business/economics?model=v1`.

| Measure                       | Calculation                                                                                                                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Recovery contribution         | 40 episodes per 1,000 services. Per episode, avoided repeat contacts contribute 0.75 × 20% × Rp12,000 and avoided visits contribute 10% × 10% × Rp120,000. Subtract 3.4 utility notifications × Rp400 and 1 pilot or 0.5 scaled AI reply-equivalent × Rp832.50.                            |
| Billing reminder contribution | Eligible recipients are 3% of covered services. Per recipient, 0.05 avoided billing contacts × Rp12,000, less one Rp400 utility message and 0.05 AI reply-equivalents.                                                                                                                     |
| Retention contribution        | Eligible recipients are 1%. Per recipient, 3 percentage points of incremental paid-month retention × Rp70,000 margin. Subtract 5% × Rp10,000 expected reward cost, Rp1,000 for the message and 0.1 AI reply-equivalents.                                                                   |
| Upgrade contribution          | Eligible recipients are 2%. Per recipient, 4 percentage points of incremental paid activation × Rp30,000 incremental margin after costs and discounts. Subtract Rp1,000 for the message and 0.1 AI reply-equivalents.                                                                      |
| Monthly net                   | Recovery plus scaled commercial contributions, less incremental fixed costs. The pilot covers recovery alone. Section 7.2 specifies monthly fixed costs of Rp1m, Rp3m and Rp7m at the three tiers.                                                                                         |
| Three-year NPV                | Year-end net flows discounted at 12%, less Rp50m at time zero. Year 1 uses 2 months at 10,000 and 10 at 50,000 services, both recovery-only. Years 2 and 3 use 150,000 and 300,000 services with eligible commercial activity. Monthly fixed costs are Rp2m at 50,000 and Rp4m at 150,000. |

Monthly contribution reconciles to −Rp677,000, Rp3,120,375 and Rp11,361,125. The proposal rollout yields annual cash flows of Rp3,121,000, Rp62,166,750 and Rp136,333,500. The calculated pre-tax NPV is Rp99,385,052.05 and matches Rp99.385 million at the proposal's precision.

The proposal values are planning assumptions. Billing benefits count only avoided billing contacts. Recovery uses technical contacts. Retention and upgrade assume separate eligible cohorts. The business dashboard's synthetic outcome counts use distinct accepted events in a single tab run and carry no financial attribution. Commercial counts are run-wide, while technical filters apply to the network KPIs.

[Programmatic reconciliation](../reports/stage8-reconciliation.json)
