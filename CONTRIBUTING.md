# Contributing to CodePilot

Thanks for considering a contribution.

## Before opening a change

- Review existing issues and pull requests.
- For broad architectural or user-facing changes, discuss the proposal in an issue first.
- Preserve the separation between browser-visible configuration and server-only secrets.
- Avoid introducing dependencies without a clear need.

## Development workflow

1. Create a focused branch from `main`.
2. Install dependencies using the package manager and lockfile configured by the repository.
3. Implement one coherent change.
4. Add or update tests for affected behavior.
5. Run the relevant scripts from `package.json`, plus the checks used by CI.
6. Update setup instructions and environment-variable documentation when needed.
7. Open a pull request describing the change, validation performed, and any remaining limitations.

## Security and quality

- Never commit API keys, tokens, service-role credentials, or production data.
- Keep privileged operations on the server; do not expose private values through client-side environment variables.
- Do not claim a feature is production-ready solely because the application builds.
- Include accessible states and useful error handling for user-facing flows.
