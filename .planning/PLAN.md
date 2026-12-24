# PLAN: Blend EvidenceSynthesis UI onto Chronis Design System

- [x] **Step 1**: Reverse-engineer `https://chronis.in/` live DOM + stylesheets (`chronis.css`, `home.css`) and record tokens in `.planning/UI-SPEC.md`.
- [x] **Step 2**: Install Chronis OKLCH hue-293 tokens, typography (`Space Grotesk`, `Inter`, `JetBrains Mono`), and utility classes in `app/globals.css`, `tailwind.config.js`, and `app/layout.tsx`.
- [x] **Step 3**: Redesign `app/page.tsx` and `components/ManualEntry.tsx` (veil navbar, asymmetric editorial hero, metallic pearl CTAs, recessed workbench inputs, capability cards, footer).
- [x] **Step 4**: Redesign `app/dashboard/page.tsx`, `components/AgreementGraph.tsx`, `components/ContradictionCard.tsx`, `components/EvidenceQuality.tsx`, `components/WhatIfAnalysis.tsx`, `components/RawSynthesis.tsx`, and `components/TourMode.tsx`.
  - Expandable evidence quotes (remove hard 50-char cut in `ContradictionCard`).
  - Surface `evidenceGaps` and `uncertaintyFlags` in the dashboard.
  - Consistent model labels in `ManualEntry` and footer.
- [x] **Step 5**: Verify with `npm run lint` and `npm run build`, confirming 0 errors.
