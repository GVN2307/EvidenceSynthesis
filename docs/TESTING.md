# Testing & Verification Guide

## 1. Automated CI Checks
Every pull request and push to `main` executes the following checks via `.github/workflows/ci.yml`:

```bash
npm ci
npm run lint
npx tsc --noEmit
npm test
npm run build
```

All five commands must exit with code `0` before merging.

## 1b. Unit Test Suite (`__tests__/`)
Unit tests run via **Vitest** (`vitest.config.ts`) in Node with `@/*` path resolution:

- `__tests__/synthesis-utils.test.ts` — JSON fence/trailing-comma sanitization, Zod validation & `fullText` hydration, What-If exclusion & confidence clamping, Markdown report generation, and RFC-4180 CSV escaping.
- `__tests__/schemas.test.ts` — `ContradictionSchema`, `SynthesisResultSchema`, and `DemoSynthesisSchema` validation against valid and out-of-range payloads.
- `__tests__/store.test.ts` — `useDemoStore` actions (`loadDemoData`, `addPaper`, `setIsAnalyzing`, `reset`).

Run tests in watch mode during development with:
```bash
npm run test:watch
```

## 2. Repository Test Scripts (`scripts/`)
The `scripts/` directory contains standalone Node scripts used for validating synthesis prompts, PDF parsing, and Gemini model availability:

- `scripts/list-models.js` — Lists available Gemini models for a configured key.
- `scripts/test-pdf-analysis.js` — Exercises PDF text extraction on sample papers.
- `scripts/test-synthesis.js` — Runs a single synthesis scenario.
- `scripts/test-multi-synthesis.js` — Runs multi-paper contradiction scenarios.
- `scripts/run-all-tests.js` — Executes the script-based suite and writes results to `scripts/test_results/`.

> Note: Scripts that call the Gemini API require a valid `GEMINI_API_KEY` in your local `.env.local` and are not run automatically in public GitHub Actions.

## 3. Manual Smoke-Test Checklist
After running `npm run dev` and opening `http://localhost:3000`:

1. **Landing page**: Hero headline, orbital SVG motif, veil navbar, `ManualEntry` workbench, and 3 capability cards render cleanly with no console errors.
2. **Instant demo**: Clicking **Launch instant demo** navigates to `/dashboard/` and populates the 3 Caffeine & Cognition papers.
3. **Agreement Map**: React Flow canvas renders nodes and emerald/rose edges; Key Verdict, Top Agreed Findings, Evidence Gaps, and Uncertainty Flags display.
4. **Contradictions tab**: Expanding a card reveals the full evidence quote, root cause, and resolution text.
5. **Evidence Quality tab**: Recharts visualizations render cleanly inside their containers.
6. **Raw Data tab**: Structured JSON displays cleanly and copy/export actions work.
7. **What-If Analysis**: Toggling a paper off updates active counts and confidence metrics immediately.
