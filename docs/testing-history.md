# CodePilot — Historical Test Record

This document records earlier test work. It is not a claim that the current default branch has just been re-tested.

## Previously recorded result

- **33 tests passed**
- **7 test files**
- The result was recorded during earlier development validation.

The historic count is retained because it was part of the project's previous test record. The exact per-file breakdown and a reproducible run log were not available in the retrieved repository content, so this document does not invent test names, coverage percentages, or a pass rate for individual suites.

## Current automated checks

The repository's GitHub Actions workflow is configured to:

1. Install dependencies with Bun.
2. Run the Bun test suite with coverage enabled (`bun run test:coverage`).
3. Run ESLint.
4. Build the production application.

Coverage is printed by the test runner during CI. Treat the latest workflow log as the source of truth; do not copy a percentage into marketing material without recording the commit and report.

## Reporting policy

- Use the [latest GitHub Actions runs](https://github.com/emirhanayyildiz/codepilot/actions) as the source of truth for current CI status.
- Do not infer coverage from the number of passing tests.
- Do not claim load-test capacity or production reliability without a measured report.
- Keep historical results clearly separated from current branch verification.
