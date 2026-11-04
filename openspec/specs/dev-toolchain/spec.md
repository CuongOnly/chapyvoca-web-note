# dev-toolchain Specification

## Purpose
One local command and one CI gate decide whether the repository is mergeable: types, lint, package boundaries, tests, size budgets, specs and generated agent configs.

## Requirements

### Requirement: One command verifies the repository
The repository SHALL provide `pnpm check`, which runs typecheck, lint, package-boundary check, unit tests and size budgets, and exits non-zero on any failure.

#### Scenario: Boundary violation fails the check
- **WHEN** a file in `05-source/frontend/games/*` imports from `05-source/shared/domain`
- **THEN** `pnpm check` SHALL exit non-zero and name the offending import

#### Scenario: Clean workspace passes
- **WHEN** `pnpm check` runs on a fresh clone after `pnpm install`
- **THEN** it SHALL exit 0

### Requirement: CI enforces the same gate
Pull requests SHALL be blocked unless `pnpm check`, `pnpm spec:validate` and `pnpm agents:check` pass in CI.

#### Scenario: Agent config edited by hand
- **WHEN** a generated file such as `CLAUDE.md` or `.agents/skills/**` differs from `.rulesync/` output
- **THEN** the CI job `agents` SHALL fail
