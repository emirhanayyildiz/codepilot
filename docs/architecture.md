# CodePilot architecture and operational notes

Status: architecture overview and engineering checklist based on the current repository configuration and documented product behavior. Items marked as follow-up are not claims that the feature is already implemented.

## Product boundary

CodePilot is an AI-assisted web coding workspace. Its user-facing workflow combines a chat-oriented interface with project files and a preview experience.

## Current technology choices

- **React 19:** component-based interface composition.
- **TypeScript:** static checking and explicit application contracts.
- **TanStack Start / Router:** application routing and full-stack application structure.
- **Vite:** development server and production bundling.
- **AI SDK:** integration layer for model-backed interactions.
- **Supabase:** configured backend integration.
- **Drizzle ORM:** database schema and query tooling.

These dependencies describe the repository's configured stack; they do not imply that every listed service is required for every local workflow.

## Architecture principles

### Keep model credentials server-side

Provider secrets must remain in server-side environment variables. Do not expose private API keys through client-visible variables or commit them to source control.

### Treat model output as untrusted input

Generated code and text should be treated as untrusted. Validate structured inputs at application boundaries, constrain any execution or preview environment, and avoid granting generated content access to privileged application capabilities.

### Separate user-facing failures from diagnostic details

Show a clear retry or recovery message to users while keeping sensitive provider responses and stack traces out of the public interface. Server logs should avoid recording credentials, tokens, or private user content unnecessarily.

## CI pipeline

The current GitHub Actions workflow runs on pushes to the main/master branches and on pull requests. It installs dependencies with Bun, runs the automated test command, runs ESLint, and builds the production application.

The latest verified main-branch coverage report is recorded in [coverage-report.md](coverage-report.md), including the exact commit and Actions run. Re-run coverage after code changes; the report is not a production reliability guarantee.

## Operational follow-up

The following are recommended validation tasks, not completed production guarantees:

1. Add request-level limits and timeouts around model-provider calls.
2. Define retry behavior for transient provider failures, with bounded retries and backoff.
3. Add structured, redacted server-side logs and basic latency/error metrics.
4. Test malformed input, oversized prompts, provider timeouts, and interrupted streams.
5. Run a documented load test before making any concurrency or scale claims.
6. Review authentication, authorization, rate limits, and data-retention behavior before handling real user data at scale.

## Load-test reporting template

Do not publish a concurrency figure until it has been measured. A useful report should record the test date, commit SHA, environment, workload, virtual-user count, duration, p50/p95/p99 latency, error rate, throughput, resource use, and observed bottlenecks.


## Supabase schema typing

The application currently uses Supabase authentication APIs in the checked-in integration code. The repository does not include a generated table schema, so the local `Database` type intentionally exposes no table definitions rather than inventing a database schema. If table queries are added, generate and commit the real types from the linked Supabase project before using them. The service-role key is server-only and must never use a `VITE_` prefix.
