# CodePilot — AI-Assisted Coding Workspace

[![CI](https://github.com/emirhanayyildiz/codepilot/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/emirhanayyildiz/codepilot/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

CodePilot is an AI-assisted coding workspace designed to help users create, edit, and preview web projects. The application combines a chat-oriented coding interface with a project workspace for managing web files.

**Deployment:** [CodePilot production preview](https://codepilot-ai-psi-seven.vercel.app/) — access is currently restricted by Vercel deployment protection; this is not a public demo.

## Features

- Chat-based coding interface.
- Project workspace for managing HTML, CSS, and JavaScript files.
- Code blocks and project preview workflow.
- Language selection and conversation-history management.
- Server-side integration foundation for shareable project workflows.

## Screenshots

Screenshots are not included yet. Add verified desktop and mobile captures after public preview access is enabled; do not use mockups as product screenshots.

## Technology stack

- React 19 and TypeScript
- TanStack Start and TanStack Router
- Vite
- Tailwind CSS 4
- AI SDK
- Supabase integration
- Drizzle ORM configuration

## Requirements

- [Bun](https://bun.sh/) (recommended package manager)
- Environment variables and service configuration for external integrations

## Getting started

```bash
git clone https://github.com/emirhanayyildiz/codepilot.git
cd codepilot
bun install
bun run dev
```

Copy `.env.example` to `.env` and set the Supabase project URL and publishable key for local development. Configure server-side values in your deployment environment. Never commit secrets or expose private API keys through client-side environment variables.

See [KURULUM.md](./KURULUM.md) for additional setup notes.

## Available scripts

| Command | Purpose |
|---|---|
| `bun run dev` | Start the development server. |
| `bun run build` | Create a production build. |
| `bun run preview` | Preview the production build. |
| `bun run lint` | Run ESLint. |
| `bun run typecheck` | Run strict TypeScript checks without emitting files. |
| `bun run format` | Format files with Prettier. |
| `bun run test` | Run the Bun test suite. |
| `bun run test:coverage` | Run tests and print measured coverage in CI/local output. |

## Architecture and operations

See [docs/architecture.md](docs/architecture.md) for the current architecture, security boundaries, CI behavior, and operational validation plan. The latest recorded test coverage is documented in [docs/coverage-report.md](docs/coverage-report.md); load-test capacity is not claimed without a separate measured report.

## Testing

The historical development record documents **33 passing tests across 7 test files**. This is a previously recorded result, not a fresh run against every current commit. See [docs/testing-history.md](docs/testing-history.md) for the qualification and reporting rules. Check the [latest CI runs](https://github.com/emirhanayyildiz/codepilot/actions) for current status.

## Developer

Created and maintained by [Emirhan Ayyıldız](https://github.com/emirhanayyildiz).

## License

MIT. See [LICENSE](LICENSE).
