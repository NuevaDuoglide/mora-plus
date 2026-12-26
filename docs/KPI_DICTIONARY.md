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
