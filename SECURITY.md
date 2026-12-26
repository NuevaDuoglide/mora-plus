# Security and privacy

Report a potential exposure privately to the hackathon repository owner or a maintainer through a team-approved channel. Include a minimal reproduction and omit any actual credentials or sensitive records from the report.

Stage 1 uses static public research aggregates and fictional operational IDs. Source clients make bounded read-only requests. Browser verification only uses packaged data and internal routes. Requests for restricted exports require owner and data custodian approval. See the [privacy and safety policy](docs/PRIVACY_AND_SAFETY.md).

The local release gate includes npm dependency review, a credential-pattern scan over tracked and unignored text files, and a production artifact allowlist and privacy-pattern scan. Browser verification checks the release response headers, same-origin traffic, the delimiters between simulated service profiles, and that question text stays out of storage and exports. The credential scan covers common formats and does not cover repository history or binary data. See the Stage 6 section of [the test report](docs/TEST_REPORT.md) and the [deployment gate](docs/DEPLOYMENT.md).
