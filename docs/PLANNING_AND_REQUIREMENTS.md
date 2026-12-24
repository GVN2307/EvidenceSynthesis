# Planning & Requirements

This document captures the product requirements, constraints, acceptance criteria, and roadmap for **EvidenceSynthesis**. It complements the UI execution artifacts in [`.planning/PLAN.md`](../.planning/PLAN.md) and [`.planning/UI-SPEC.md`](../.planning/UI-SPEC.md).

## 1. Problem Statement
Researchers, clinicians, and students reviewing multiple studies on the same topic frequently encounter conflicting results—different effect sizes, p-values, dosages, populations, or protocols. Manually reading papers side-by-side to identify **where** studies agree, **why** they disagree, and **how sensitive** the overall conclusion is to a single weak study is slow and error-prone.

## 2. Goals & Non-Goals

### Goals
- Provide instant, interactive synthesis of multiple research papers directly in the browser.
- Offer a zero-cost, privacy-preserving local inference path (WebGPU) alongside an optional cloud path (Gemini API).
- Visually map agreement and contradiction relationships across papers.
- Allow users to stress-test conclusions via real-time "What-If" paper exclusion.
- Ship with a reproducible, automated CI/CD pipeline deploying to GitHub Pages.

### Non-Goals
- Multi-user authentication, accounts, or server-side paper storage.
- Replacing formal PRISMA systematic reviews or clinical peer review.
- Hosted LLM proxying (users bring their own Gemini key or use their local GPU).

## 3. Functional Requirements

| ID | Requirement | Status | Source Component |
|---|---|---|---|
| **FR-1** | Users can launch a pre-loaded instant demo (3 Caffeine & Cognition studies) with one click. | Implemented | `app/page.tsx`, `lib/demo-data.ts` |
| **FR-2** | Users can add 2–5 custom papers via pasted text or PDF upload. | Implemented | `components/ManualEntry.tsx` |
| **FR-3** | Uploaded PDFs are parsed client-side; image/scanned pages fall back to OCR. | Implemented | `lib/pdf-utils.ts` |
| **FR-4** | Users can choose between local WebGPU inference and Gemini API inference. | Implemented | `components/ManualEntry.tsx`, `lib/gemini-client.ts` |
| **FR-5** | Dashboard displays an interactive Agreement Map linking papers by consensus and conflict. | Implemented | `components/AgreementGraph.tsx` |
| **FR-6** | Contradictions display expandable evidence quotes, root-cause taxonomy, and resolution text. | Implemented | `components/ContradictionCard.tsx` |
| **FR-7** | Evidence Quality tab charts study types, quality scores, and risk-of-bias flags. | Implemented | `components/EvidenceQuality.tsx` |
| **FR-8** | "What-If" panel toggles individual papers off to recalculate consensus and confidence live. | Implemented | `components/WhatIfAnalysis.tsx` |
| **FR-9** | Raw Data tab renders structured JSON with copy/export support. | Implemented | `components/RawSynthesis.tsx` |
| **FR-10** | Guided Tour introduces first-time users to key dashboard controls. | Implemented | `components/TourMode.tsx` |

## 4. Non-Functional Requirements

| Category | Requirement | Implementation |
|---|---|---|
| **Privacy** | User papers must never be stored on an EvidenceSynthesis server. | 100% static export; Zustand `localStorage` only; optional local WebGPU. |
| **Cost** | Zero recurring backend/hosting cost. | GitHub Pages static hosting + client-side computation. |
| **Reproducibility** | CI builds must install exact dependency versions. | Tracked `package-lock.json` + `npm ci` in GitHub Actions. |
| **Design Quality** | High-contrast dark editorial UI with consistent hue-293 OKLCH tokens. | `.planning/UI-SPEC.md`, `app/globals.css`, `tailwind.config.js`. |
| **Accessibility** | Tabular numeric metrics, readable contrast, keyboard-focusable controls. | `JetBrains Mono` tabular-nums, semantic HTML headings and buttons. |
| **Portability** | App works both at `/` locally and under `/<repo>/` on GitHub Pages. | Dynamic `basePath` / `assetPrefix` / `NEXT_PUBLIC_BASE_PATH` in `next.config.js`. |

## 5. Acceptance Criteria (CI/CD & Documentation)
- `package-lock.json` is tracked in Git so `actions/setup-node@v4` (`cache: "npm"`) and `npm ci` succeed on GitHub-hosted runners.
- `.github/workflows/ci.yml` passes `npm run lint`, `npx tsc --noEmit`, and `npm run build` on pull requests and pushes to `main`.
- `.github/workflows/deploy.yml` publishes `./dist` (with `.nojekyll`) to GitHub Pages.
- Documentation covers architecture, planning/requirements, design explanation, CI/CD, testing, and contribution standards.
- `README.md` embeds verified screenshots captured from a live local server.

## 6. Roadmap
- [x] Phase 1: Core client-side synthesis, demo dataset, and dashboard visualizations.
- [x] Phase 2: Hybrid LLM engine selection (WebGPU Qwen 3.5 0.8B + Gemini 3.8 Flash) and OCR PDF fallback.
- [x] Phase 3: Chronis-inspired dark editorial UI redesign (see [`.planning/PLAN.md`](../.planning/PLAN.md)).
- [x] Phase 4: CI/CD lockfile fix, PR quality workflow, comprehensive docs, and README screenshots.
- [ ] Phase 5: Enforce `Zod` runtime validation directly inside `lib/gemini-client.ts` against `SynthesisResultSchema`.
- [ ] Phase 6: Add automated Playwright visual regression checks to CI.
