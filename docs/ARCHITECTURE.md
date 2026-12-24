# System Architecture

EvidenceSynthesis is a **100% client-side** Next.js 14 application compiled as a static export (`output: "export"`). There is no application backend, database server, or persistent cloud storage of user papers. All parsing, OCR, LLM inference (when using WebGPU), state management, and interactive visualizations execute in the user's browser.

## High-Level Architecture

```mermaid
flowchart TD
    User((User)) -->|Paste text / Upload PDF| Entry["ManualEntry Workbench\n(components/ManualEntry.tsx)"]
    User -->|Launch Instant Demo| DemoData["Pre-loaded Dataset\n(lib/demo-data.ts)"]

    Entry -->|Text & Scanned PDFs| PDF["Client PDF + OCR Pipeline\n(lib/pdf-utils.ts)\npdfjs-dist + tesseract.js"]
    PDF --> Router{"Hybrid LLM Router\n(lib/gemini-client.ts)"}

    Router -->|engineType = 'webgpu'| LocalLLM["WebGPU Engine\n@mlc-ai/web-llm\nLlama-3.2-1B-Instruct-q4f16_1-MLC"]
    Router -->|engineType = 'gemini'| CloudLLM["Gemini Cloud API\n@google/generative-ai\ngemini-3.5-flash"]

    LocalLLM -->|Structured JSON| Parser["JSON Sanitizer & Merger\n(lib/gemini-client.ts)"]
    CloudLLM -->|Structured JSON| Parser

    Parser --> Store["Zustand Store + localStorage\n(lib/store.ts)"]
    DemoData --> Store

    Store --> Dash["Dashboard Page\n(app/dashboard/page.tsx)"]
    Dash --> Map["Agreement Map\n(React Flow)"]
    Dash --> Contra["Contradiction Cards\n(Evidence Quotes & Root Cause)"]
    Dash --> Quality["Evidence Quality Charts\n(Recharts)"]
    Dash --> WhatIf["What-If Sensitivity Drawer\n(Real-time Paper Exclusion)"]
    Dash --> Raw["Raw Synthesis JSON\n(Copy / Export)"]
```

## Directory Layout

```text
EvidenceSynthesis/
├── .github/
│   └── workflows/
│       ├── ci.yml                # PR & push CI (lint, typecheck, build)
│       └── deploy.yml            # GitHub Pages static deployment
├── .planning/
│   ├── PLAN.md                   # UI redesign execution plan
│   └── UI-SPEC.md                # Chronis-inspired design token spec
├── app/
│   ├── layout.tsx                # Root layout, fonts (Space Grotesk, Inter, JetBrains Mono)
│   ├── globals.css               # OKLCH design tokens, brushed-metal surfaces, haze
│   ├── page.tsx                  # Landing page, hero, workbench, capabilities grid
│   └── dashboard/
│       └── page.tsx              # Interactive synthesis dashboard
├── components/
│   ├── ui/                       # Reusable Radix / shadcn-style primitives
│   ├── AgreementGraph.tsx        # React Flow agreement/contradiction network graph
│   ├── ContradictionCard.tsx     # Expandable contradiction card with quotes & resolution
│   ├── EvidenceQuality.tsx       # Recharts study design & quality visualizations
│   ├── ManualEntry.tsx           # PDF upload, manual text entry, LLM engine switcher
│   ├── providers.tsx             # React Query & client providers
│   ├── RawSynthesis.tsx          # Formatted JSON viewer & export helpers
│   ├── TourMode.tsx              # Guided onboarding tour overlay
│   └── WhatIfAnalysis.tsx        # Interactive paper toggle / sensitivity calculator
├── docs/
│   ├── INDEX.md                  # Documentation hub
│   ├── ARCHITECTURE.md           # This file
│   ├── PLANNING_AND_REQUIREMENTS.md
│   ├── EXPLANATION.md
│   ├── CICD.md
│   ├── TESTING.md
│   └── screenshots/              # Captured localhost UI screenshots
├── lib/
│   ├── demo-data.ts              # Pre-loaded Caffeine & Cognition study dataset
│   ├── gemini-client.ts          # Active client-side hybrid LLM synthesis engine
│   ├── gemini.ts                 # Legacy server-side Gemini helper (unused in static export)
│   ├── pdf-utils.ts              # pdfjs-dist text extraction + lazy Tesseract OCR fallback
│   ├── store.ts                  # Zustand store persisted to localStorage
│   └── utils.ts                  # Tailwind `cn()` helper
├── public/
│   └── pdf.worker.mjs            # Self-hosted PDF.js worker (respects basePath)
├── scripts/                      # Local Node verification & test scripts
├── types/
│   ├── demo.ts                   # DemoPaper & DemoSynthesis TypeScript interfaces
│   ├── index.ts                  # Shared types barrel
│   └── synthesis.ts              # Zod validation schemas for synthesis payloads
├── next.config.js                # Static export (`dist/`), GitHub Pages `basePath`
├── package.json                  # Scripts & dependencies
└── package-lock.json             # Tracked lockfile required by `npm ci`
```

## Core Subsystems

### 1. Client-Side PDF & OCR Pipeline (`lib/pdf-utils.ts`)
- Dynamically imports `pdfjs-dist` and `tesseract.js` to keep the initial page bundle small.
- Points `GlobalWorkerOptions.workerSrc` to `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/pdf.worker.mjs` so PDF parsing works both at `http://localhost:3000` and under `/EvidenceSynthesis` on GitHub Pages.
- Extracts native text per page. When a page yields fewer than 50 trimmed characters, it lazily initializes a Tesseract English worker, renders the page to an HTML `<canvas>` at `2.0x` scale, and runs OCR.

### 2. Hybrid LLM Synthesis Router (`lib/gemini-client.ts`)
- Supports two engines:
  - **WebGPU (`webgpu`)**: Uses `@mlc-ai/web-llm` to load `Llama-3.2-1B-Instruct-q4f16_1-MLC` directly in the browser with JSON-mode output (`response_format: { type: "json_object" }`). Zero API keys required; data never leaves the device.
  - **Gemini (`gemini`)**: Uses `@google/generative-ai` with `gemini-3.5-flash` and `responseMimeType: "application/json"`. Accepts either `NEXT_PUBLIC_GEMINI_API_KEY` from the environment or a key entered at runtime in the UI.
- Sanitizes fenced markdown blocks and trailing commas before `JSON.parse`, then re-attaches original paper `fullText` so downstream components can reference source text without forcing the LLM to echo it.

### 3. State Management (`lib/store.ts`)
- Uses **Zustand** with `persist` middleware under the storage key `evidence-synthesis-demo-storage`.
- Holds `papers`, `synthesis`, and `isAnalyzing` state, allowing seamless navigation between `/` and `/dashboard` without a backend session.

### 4. Static Export & GitHub Pages Routing (`next.config.js`)
- `output: "export"` and `distDir: "dist"` generate pure HTML/CSS/JS bundles.
- `trailingSlash: true` guarantees routes like `/dashboard/` resolve cleanly on GitHub Pages.
- When `GITHUB_ACTIONS === "true"`, `basePath` and `assetPrefix` are automatically derived from `GITHUB_REPOSITORY`.
- `images: { unoptimized: true }` disables Next.js's server-side image optimizer, which is unavailable on static hosts.

## Known Technical Notes
- `lib/gemini.ts` is retained from an earlier prototype and references `process.env.GEMINI_API_KEY`; the live app exclusively uses `lib/gemini-client.ts`.
- `firestore.rules` and `firestore.indexes.json` exist in the repository from an earlier Firebase setup; the current production build is 100% client-side with zero Firestore dependency.
- `next.config.js` sets `eslint.ignoreDuringBuilds: true` and `typescript.ignoreBuildErrors: true` for export resilience. To prevent silent regressions, `.github/workflows/ci.yml` runs `npm run lint` and `npx tsc --noEmit` explicitly as separate CI gates.
