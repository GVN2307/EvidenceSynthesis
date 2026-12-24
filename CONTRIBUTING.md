# Contributing to EvidenceSynthesis

Thank you for contributing! Please follow these guidelines to keep the codebase clean, reproducible, and easy to review.

## Getting Started
1. Fork the repository and create a feature branch from `main`.
2. Install dependencies with `npm ci` (do **not** commit `node_modules/`).
3. Start the dev server with `npm run dev`.

## Coding Standards
- **TypeScript**: Prefer strict types and avoid `any`. Reuse schemas/interfaces from `types/`.
- **Styling**: Follow the OKLCH hue-293 design tokens documented in [`.planning/UI-SPEC.md`](.planning/UI-SPEC.md) and defined in `app/globals.css` / `tailwind.config.js`.
- **Client-side boundary**: All new features must remain compatible with `output: "export"` (no server actions, API routes, or runtime Node-only imports in client components).
- **Minimal diffs**: Keep pull requests focused on a single feature or fix.

## Lockfile Policy
Always commit `package-lock.json` when adding, updating, or removing packages. GitHub Actions relies on it for `actions/setup-node@v4` caching and deterministic `npm ci` installs.

## Pre-PR Verification Checklist
Run these locally before opening a pull request:
```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Commit Style
Use clear [Conventional Commits](https://www.conventionalcommits.org/) prefixes:
- `feat:` new user-facing capability
- `fix:` bug fix or CI fix
- `docs:` documentation updates
- `chore:` maintenance, dependencies, or tooling
- `refactor:` code restructuring without behavior changes
