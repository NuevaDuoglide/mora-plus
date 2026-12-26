# Mora+ Engineering Guidelines

## Source of truth
Read docs/Mora_Plus_Codex_Master_Build_Prompt_V2.md
in full before implementing a development stage.

## Engineering principles
- Real-data-first approach.
- Synthetic data only for unavoidable gaps.
- Never fabricate data provenance or test results.
- Follow the Mora+ design system.
- Use the Unslop skill for UI/UX development.
- Maintain modular, type-safe, documented code.
- Run tests before declaring a stage complete.
- Never commit secrets or private customer data.
- Do not deploy or publish without verification.

## Development workflow
- Implement incrementally by stage.
- Maintain progress and readiness reports.
- Use conventional commits.
- Preserve backward compatibility where practical.
- Document blockers and unresolved assumptions.
