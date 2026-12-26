# CodePilot — System Architecture

## Product boundary

CodePilot is a web-based AI coding workspace. The repository uses React 19, TypeScript, TanStack Start/Router, Vite, Tailwind CSS, AI SDK integrations, Supabase client integration and Drizzle configuration.

## High-level request flow

```mermaid
flowchart TD
  U[User] --> UI[React application]
  UI --> R[TanStack routes]
  R --> S[Server-side application routes]
  S --> AI[AI SDK / configured model gateway]
  S --> DB[Configured persistence services]
  UI --> P[Project and preview utilities]
  P --> U
```

The exact provider, persistence mode and environment differ by deployment. Configure external services explicitly; do not assume local development has production credentials.

## Main areas

- `src/routes/`: file-based application routes.
- `src/components/`: shared UI and coding workspace components.
- `src/lib/`: project parsing, history, URL and runner-result utilities.
- `src/hooks/`: client-side state and workspace hooks.
- `tests/`: Bun tests for isolated business logic and security boundaries.
- `drizzle/`: database schema/migrations where configured.
- `.github/workflows/ci.yml`: automated test, lint and production build pipeline.

## Engineering decisions

| Choice | Benefit | Trade-off |
|---|---|---|
| TypeScript + React | Typed component model and broad ecosystem | Requires disciplined type and component boundaries |
| TanStack Start | Integrated routing and server rendering | Build output depends on adapter/runtime configuration |
| Bun | Fast install and test workflow | CI and contributors should use a compatible Bun version |
| Supabase + Drizzle configuration | Flexible hosted data and schema tooling | Secrets, migrations and access policies require environment-specific setup |

## Security checklist

- Keep provider keys and database service-role credentials server-side only.
- Never expose secrets through `VITE_*` variables or committed `.env` files.
- Validate user-provided project files and external URLs at trust boundaries.
- Treat model output as untrusted content; escape/render safely and isolate code previews.
- Review database row-level security and migration permissions before production deployment.
- Keep CI permissions least-privilege and review dependency updates.

## Local verification

```bash
bun install
bun run test
bun run lint -- --rule 'prettier/prettier: off'
bun run build
```

A passing test suite does not imply a passing production build. The current default branch has a known build issue: `src/routes/chat.$threadId.tsx` imports `@/components/codepilot/ChatWindow`, but that module was not found during the latest recorded build review. Resolve the missing component/import and require a green production build before claiming release readiness.

## Deployment

The Vite/TanStack configuration delegates framework and Nitro behavior to `@lovable.dev/vite-tanstack-config`. Use the deployment adapter and environment variables configured for the target platform. A generic Docker image is intentionally not prescribed here until the actual production output/runtime target is fixed and verified.
