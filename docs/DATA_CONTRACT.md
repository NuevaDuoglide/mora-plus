# Stage 1 data contract

The version 1 public snapshot contains rows with a source kind and provenance identifier. The source manifest ties them to a distributor decision, evidence IDs, original response digest, exact observation window, scope, counts and output digest. Artifacts are held to strict allowlists, including a fixed geography and unit per metric. `UNAVAILABLE` describes a data gap, and null records carry a reason.

The synthetic fixture and operational events inherit their fixture version and provenance from separate envelopes. Each event carries a scenario ID, run ID, increasing sequence, UTC event time, actor and idempotency key. Commands accept bounded fictional IDs and validated timestamps. The append-only record includes blocked outcomes. Replaying the same input uses an identical fixture and command clock. Each simulated episode is unique by service and incident and can have at most one active work order for a residual report. The MVP starts with a fixed active inventory and explicit one-scope-version canonical scenarios.

The public and simulation planes have distinct row kinds, schemas and projections. External measurements have no join key to a fictional line or incident. Approved operational knowledge and public support references are independently versioned; a public catalog offers no evidence of a subscriber’s product or service health.
