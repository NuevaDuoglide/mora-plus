# Contributing to Mora+

Use Node version in `.nvmrc`, npm 10.9.9 and `npm ci`. Read AGENTS.md and the full master specification before starting a stage. Keep a short-lived feature branch from the team-approved `main`. Use conventional commits, for example `feat(data): validate observation provenance`, and use the pull request template.

Run `npm run check`, `npm audit --audit-level=high`, and `npm run test:e2e` before requesting review. Obtain a data and metrics review from B and C, and UI and QA review from D and E when relevant. Require successful CI and a review before merging when the team sets branch protection. Stage work and sign-offs are tracked in the execution plan and readiness report.

This is an initial local repository. Team A owns the choice of GitHub namespace, account and visibility. Once authorized, set the approved remote, push a feature branch and open a PR. The initial Git setup can use `gh repo create <approved-owner>/mora-plus --private --source=. --remote=origin` after the owner approves account and visibility, or connect the existing approved remote. Branch protection and teammate handles are pending team setup.
