# Project Guidelines

## General
- Keep the existing TanStack Start architecture.
- Prefer small, focused changes.
- Preserve TypeScript strictness.
- Do not commit secrets, local environment files, or generated build output.

## Application
- Use server-only modules for secrets and privileged service access.
- Validate data received from clients before using it.
- Keep Supabase authentication and authorization checks on the server.
- Do not expose service-role credentials in browser bundles.

## UI
- Reuse existing components in `src/components/ui`.
- Keep the interface responsive and accessible.
- Use the existing Tailwind CSS setup.

## Verification
- Run the available lint, build, and test commands after changes.
- Do not claim a check passed unless it was actually run.
