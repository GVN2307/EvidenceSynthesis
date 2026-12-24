# CI/CD Pipeline Guide

EvidenceSynthesis uses **GitHub Actions** to verify code quality on every pull request and deploy the static bundle to **GitHub Pages** on pushes to `main`.

## Workflows Overview

| Workflow | File | Trigger | Purpose |
|---|---|---|---|
| **CI** | `.github/workflows/ci.yml` | `push` / `pull_request` on `main` | Runs `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, and verifies `dist/` output. |
| **Deploy to GitHub Pages** | `.github/workflows/deploy.yml` | `push` on `main`, `workflow_dispatch` | Builds static export with `basePath` enabled, adds `.nojekyll`, uploads `./dist`, and deploys via `actions/deploy-pages@v4`. |

## Pipeline Flow

```mermaid
flowchart LR
    Commit["Push / PR to main"] --> CI["CI Workflow\n(ci.yml)"]
    CI --> Install["npm ci\n(uses package-lock.json)"]
    Install --> Lint["npm run lint"]
    Lint --> TSC["npx tsc --noEmit"]
    TSC --> Build["npm run build"]
    Build --> Verify["Verify dist/index.html\n& dist/dashboard/index.html"]

    Commit -->|Push to main only| Deploy["Deploy Workflow\n(deploy.yml)"]
    Deploy --> BuildPages["npm run build\n(GITHUB_ACTIONS=true)"]
    BuildPages --> NoJekyll["touch ./dist/.nojekyll"]
    NoJekyll --> Pages["GitHub Pages\n(deploy-pages@v4)"]
```

## Why `package-lock.json` Must Be Tracked
Earlier versions of `.gitignore` excluded `package-lock.json`. That caused GitHub Actions to fail inside `actions/setup-node@v4`:

```text
Error: Dependencies lock file is not found in /home/runner/work/EvidenceSynthesis/EvidenceSynthesis.
Supported file patterns: package-lock.json,npm-shrinkwrap.json,yarn.lock
```

### Fix Applied
1. Removed `package-lock.json` from `.gitignore` (while continuing to ignore `node_modules/`, `yarn.lock`, and `pnpm-lock.yaml`).
2. Commit `package-lock.json` so both `actions/setup-node@v4` (`cache: "npm"`) and `npm ci` can resolve deterministic dependency trees.

## Environment Variables & Secrets
- **No secrets are required** for building or deploying the static demo site.
- If you want a build-time default cloud key, add `NEXT_PUBLIC_GEMINI_API_KEY` as a repository secret and pass it in the build step.
  - **Security note**: Because Next.js inlines `NEXT_PUBLIC_*` variables into client-side JavaScript, never commit or expose a billed/production API key to a public GitHub Pages bundle. Prefer letting users paste their own key in the UI or use local WebGPU.

## GitHub Pages Repository Settings
Ensure the following settings are configured in **GitHub → Settings → Pages**:
1. **Source**: `GitHub Actions`
2. **Workflow permissions**: Read and write (already granted explicitly in `deploy.yml` via `permissions: pages: write` and `id-token: write`).

## Troubleshooting
- **Missing lockfile error**: Verify `git ls-files package-lock.json` outputs `package-lock.json`. If missing, run `npm install`, remove `package-lock.json` from `.gitignore`, commit, and push.
- **404 on assets or PDF worker**: Confirm `deploy.yml` runs with `GITHUB_ACTIONS=true` (automatic on GitHub runners) and that `touch ./dist/.nojekyll` runs before `upload-pages-artifact`.
- **Lint or type errors in CI**: Because `next.config.js` skips lint/type checks during `next build`, always run `npm run lint` and `npx tsc --noEmit` locally before pushing.
