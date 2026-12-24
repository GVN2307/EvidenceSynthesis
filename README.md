# EvidenceSynthesis

[![CI](https://github.com/GVN2307/EvidenceSynthesis/actions/workflows/ci.yml/badge.svg)](https://github.com/GVN2307/EvidenceSynthesis/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/GVN2307/EvidenceSynthesis/actions/workflows/deploy.yml/badge.svg)](https://github.com/GVN2307/EvidenceSynthesis/actions/workflows/deploy.yml)
[![Next.js](https://img.shields.io/badge/Next.js-14-050505?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A **100% client-side** literature review and evidence synthesis platform that turns contradictory research papers into an interactive agreement map, contradiction matrix, and sensitivity analysis — running entirely in the browser with zero server storage.

---

## Screenshots

### Landing Page & Hybrid Synthesis Workbench

| Editorial Hero | Manual Entry & Engine Selector |
| :---: | :---: |
| ![EvidenceSynthesis Landing Hero](docs/screenshots/01-landing-hero.png) | ![Manual Entry Workbench](docs/screenshots/02-manual-entry.png) |

### Interactive Synthesis Dashboard

| Agreement Map | Contradiction Analysis |
| :---: | :---: |
| ![Agreement Map](docs/screenshots/03-dashboard-agreement.png) | ![Contradiction Cards](docs/screenshots/04-dashboard-contradictions.png) |

| Evidence Quality & Bias Profile | Raw Synthesis JSON |
| :---: | :---: |
| ![Evidence Quality Charts](docs/screenshots/05-dashboard-quality.png) | ![Raw Synthesis JSON](docs/screenshots/06-dashboard-raw.png) |

---

## Key Features

- **Hybrid LLM Engine Selection**:
  - **Local Browser Engine (WebGPU via `@mlc-ai/web-llm`)**: Runs `Qwen3.5-0.8B-q4f16_1-MLC` (~1.6 GB VRAM) directly on your local GPU. Free, lightweight, and private (no data leaves your machine).
  - **Cloud Engine (Google Gemini API)**: Connects to `gemini-3.8-flash` using your own API key via `NEXT_PUBLIC_GEMINI_API_KEY` or runtime input in the UI.
- **Client-Side PDF Extraction & OCR Fallback**: Parses native PDF text via `pdfjs-dist` with a self-hosted worker (`public/pdf.worker.mjs`) and lazily falls back to `tesseract.js` OCR for scanned pages.
- **Agreement Map**: Interactive React Flow network graph connecting studies by consensus (emerald) and conflict (coral-rose), paired with Key Verdict, Agreed Findings, Evidence Gaps, and Uncertainty Flags.
- **Contradiction Cards**: Displays disputed outcomes, expandable supporting evidence quotes, root-cause classification, and reconciled interpretations.
- **Evidence Quality Charts**: Recharts visualizations comparing study quality scores, study design distributions, and risk-of-bias flags.
- **"What-If" Sensitivity Analysis**: Toggle individual papers off in real time to recalculate global consensus, active contradictions, and confidence metrics.
- **Raw Data & Export**: Inspect, copy, or download the structured JSON / Markdown synthesis output and print-export reports.
- **Instant Demo Mode**: Pre-loaded with 3 Caffeine & Cognition studies (RCT, Cohort, Review) so anyone can explore the dashboard with zero setup.

---

## Architecture

```mermaid
flowchart TD
    User((User)) -->|Paste text / Upload PDF| Entry["ManualEntry Workbench"]
    User -->|Launch Instant Demo| Demo["Pre-loaded Dataset"]
    Entry -->|pdfjs-dist + tesseract.js| PDF["Client PDF / OCR Pipeline"]
    PDF --> Router{"Hybrid LLM Router\n(lib/gemini-client.ts)"}
    Router -->|WebGPU| LocalLLM["Qwen3.5-0.8B-q4f16_1-MLC\n(Browser GPU)"]
    Router -->|Gemini API| CloudLLM["gemini-3.8-flash\n(Cloud)"]
    LocalLLM -->|Structured JSON| Store["Zustand + localStorage"]
    CloudLLM -->|Structured JSON| Store
    Demo --> Store
    Store --> Dashboard["Interactive Dashboard"]
    Dashboard --> Graph["Agreement Map (React Flow)"]
    Dashboard --> Contra["Contradictions & Quotes"]
    Dashboard --> Quality["Evidence Quality (Recharts)"]
    Dashboard --> WhatIf["What-If Sensitivity"]
```

For full technical details, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Documentation

| Document | Purpose |
| --- | --- |
| [Documentation Index](docs/INDEX.md) | Overview of all docs and planning artifacts |
| [Architecture](docs/ARCHITECTURE.md) | System diagram, directory structure, PDF/OCR & LLM internals |
| [Planning & Requirements](docs/PLANNING_AND_REQUIREMENTS.md) | Problem statement, FR/NFR matrix, acceptance criteria, roadmap |
| [Design & Explanation](docs/EXPLANATION.md) | Rationale, contradiction taxonomy, engine trade-offs, UI tokens |
| [CI/CD Pipeline](docs/CICD.md) | GitHub Actions workflows, lockfile policy, Pages deployment |
| [Testing & Verification](docs/TESTING.md) | Automated checks, `scripts/` tests, manual smoke checklist |
| [Contributing](CONTRIBUTING.md) | Coding standards, commit style, PR checklist |

Planning artifacts: [`.planning/PLAN.md`](.planning/PLAN.md) · [`.planning/UI-SPEC.md`](.planning/UI-SPEC.md)

---

## Getting Started

### Prerequisites
- **Node.js** `20.x` (matches CI)
- **npm** `10.x` (or compatible)
- *(Optional)* A WebGPU-capable browser for local inference, or a free API key from [Google AI Studio](https://aistudio.google.com/)

### Installation

```bash
git clone https://github.com/GVN2307/EvidenceSynthesis.git
cd EvidenceSynthesis
npm ci
```

### Environment Variables (Optional)

Copy `.env.example` to `.env.local` if you want a default Gemini API key for local development:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

> **Note**: Never commit `.env.local`. Users can also enter their API key directly in the UI or select the local WebGPU engine with no key.

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts & Verification

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server on port `3000` |
| `npm run lint` | Run ESLint (`next/core-web-vitals` + `next/typescript`) |
| `npx tsc --noEmit` | Run strict TypeScript type checking |
| `npm run build` | Build the static export into `./dist` |

---

## CI/CD Pipeline

- **CI (`.github/workflows/ci.yml`)**: Runs `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build`, and verifies `dist/index.html` and `dist/dashboard/index.html` on every push and pull request to `main`.
- **Deploy (`.github/workflows/deploy.yml`)**: Builds the static export with GitHub Pages `basePath` enabled, creates `./dist/.nojekyll`, and deploys via `actions/deploy-pages@v4` on pushes to `main`.
- **Lockfile Policy**: `package-lock.json` is tracked in Git so `actions/setup-node@v4` (`cache: "npm"`) and `npm ci` succeed reliably.

See [`docs/CICD.md`](docs/CICD.md) for configuration and troubleshooting.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router, Static Export)
- **Language**: TypeScript 5
- **Local AI**: `@mlc-ai/web-llm` (WebGPU `Qwen3.5-0.8B-q4f16_1-MLC`)
- **Cloud AI**: `@google/generative-ai` (`gemini-3.8-flash`)
- **PDF & OCR**: `pdfjs-dist` + `tesseract.js`
- **State Management**: Zustand (`persist` middleware)
- **Visualizations**: React Flow (network graph), Recharts (quality & bias charts)
- **Styling**: Tailwind CSS + OKLCH hue-293 design tokens + Framer Motion

---

## Contributing

Contributions are welcome! Please review [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request.
