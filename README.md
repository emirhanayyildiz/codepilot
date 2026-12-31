# CodePilot — AI-Assisted Coding Workspace

[![CI](https://github.com/emirhanayyildiz/codepilot/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/emirhanayyildiz/codepilot/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

CodePilot is an AI-assisted coding workspace designed to help users create, edit, and preview web projects. The application combines a chat-oriented coding interface with a project workspace for managing web files.

**Live demo:** [codepilot-ai-psi-seven.vercel.app](https://codepilot-ai-psi-seven.vercel.app/)

## Features

- Chat-based coding interface.
- Project workspace for managing HTML, CSS, and JavaScript files.
- Code blocks and project preview workflow.
- Language selection and conversation-history management.
- Server-side integration foundation for shareable project workflows.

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

Configure external services in your own server environment. Never commit secrets or expose private API keys through client-side environment variables.

See [KURULUM.md](./KURULUM.md) for additional setup notes.

## Available scripts

| Command | Purpose |
|---|---|
| `bun run dev` | Start the development server. |
| `bun run build` | Create a production build. |
| `bun run preview` | Preview the production build. |
| `bun run lint` | Run ESLint. |
| `bun run format` | Format files with Prettier. |
| `bun test` | Run the Bun test suite. |

## Architecture and operations

See [docs/architecture.md](docs/architecture.md) for the current architecture, security boundaries, CI behavior, and operational validation plan. Load-test figures and coverage percentages are intentionally not claimed without measured reports.

## Testing

The repository includes a test-results report documenting 33 passing tests across 7 test files. Treat this as a recorded report, not a guarantee that every current environment or production build passes. Check the [latest CI runs](https://github.com/emirhanayyildiz/codepilot/actions) for current status.

## Developer

Created and maintained by [Emirhan Ayyıldız](https://github.com/emirhanayyildiz).

## License

MIT. See [LICENSE](LICENSE).
