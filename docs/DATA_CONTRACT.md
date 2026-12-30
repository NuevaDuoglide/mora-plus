# Stage 1 data contract

The version 1 public snapshot contains rows with a source kind and provenance identifier. The source manifest ties them to a distributor decision, evidence IDs, original response digest, exact observation window, scope, counts and output digest. Artifacts are held to strict allowlists, including a fixed geography and unit per metric. `UNAVAILABLE` describes a data gap, and null records carry a reason.

The synthetic fixture and operational events inherit their fixture version and provenance from separate envelopes. Each event carries a scenario ID, run ID, increasing sequence, UTC event time, actor and idempotency key. Commands accept bounded fictional IDs and validated timestamps. The append-only record includes blocked outcomes. Replaying the same input uses an identical fixture and command clock. Each simulated episode is unique by service and incident and can have at most one active work order for a residual report. The MVP starts with a fixed active inventory and explicit one-scope-version canonical scenarios.

The public and simulation planes have distinct row kinds, schemas and projections. External measurements have no join key to a fictional line or incident. Approved operational knowledge and public support references are independently versioned; a public catalog offers no evidence of a subscriber’s product or service health.

## Stage 8 variant and commercial records

`mora-plus-lifecycle-v1` extends the canonical base at the run and event level. It supplies six fictional lookup numbers, two fictional fiber packages and an account-scoped December invoice. Catalog amounts, appointment windows and service observations in this variant carry synthetic provenance. The copied base service inventory retains `mora-plus-fixture-v1`. Historical checkpoint evidence remains on the base version.

| Record         | Stage 8 contract                                                                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Incident       | Optional origin identifies core, aggregation, optical access, performance or scheduled maintenance. A customer-correlated candidate needs NOC approval and can have an unknown cause after confirmation.             |
| Local episode  | Independently numbered per line. Classification can remain under investigation or record a simulated premises / Wi-Fi diagnosis. A confirmed area incident can link an open local case.                              |
| Service update | One snapshot per eligible state transition, with an episode, service, virtual time, template and send-time eligibility. Initial incident notices use the existing episode receipt.                                   |
| Recovery       | Area restoration permits individual checks. Clearing a customer contradiction requires healthy inspection and fresh matching healthy line evidence after the contradiction. Closure uses the existing evidence gate. |
| Invoice        | One account-scoped invoice, with package at issue, amount, due time and confirmed payment status. An approaching or overdue reminder is eligible once per invoice. Confirmed payment suppresses later reminders.     |
| Offer          | Usage-based upgrade or a fictional recovery reward. Issuance, acceptance, decline and simulated activation are typed decisions. A proactive promotion cap applies across offer kinds for 24 virtual hours.           |
| Chat intent    | Scoped request and reply markers retain only recognized intent codes. Request text stays transient in the composer.                                                                                                  |
