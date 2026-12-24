# Design & Concept Explanation

This guide explains **why** EvidenceSynthesis is designed the way it is and **how** its analytical concepts translate into UI components.

## 1. Why 100% Client-Side?
Most AI literature-review tools upload user PDFs to a backend server, proxy API calls through paid compute, and store documents in a cloud database. EvidenceSynthesis takes the opposite approach:

1. **Zero hosting cost**: Static export deploys free to GitHub Pages (`./dist`).
2. **Privacy by default**: In WebGPU mode, neither the paper text nor the extracted findings ever leave the browser.
3. **Bring-your-own-key flexibility**: In Gemini mode, users supply their own key in the UI or `.env.local` instead of trusting a shared server quota.
4. **Offline-friendly demo**: The pre-loaded Caffeine & Cognition dataset renders immediately with no network dependency or API key.

## 2. How Contradictions Are Modeled
Rather than treating disagreements as simple "Study A says yes, Study B says no", the synthesis prompt and `DemoSynthesis` schema classify every conflict with:

- **Disputed outcome**: The specific metric being measured (e.g., reaction time, memory consolidation).
- **Direct claims & quotes**: Paper A and Paper B claims paired with expandable supporting evidence quotes.
- **Root cause taxonomy**:
  - `Dose-Dependent Non-Linearity`
  - `Study Design & Population Mismatch`
  - `Measurement Protocol Variance`
  - `Funding/Conflict Bias`
- **Resolution & confidence**: A reconciled interpretation scored from `0` to `1`.

This lets readers distinguish a genuine scientific conflict from a methodological mismatch.

## 3. "What-If" Sensitivity Analysis
Single studies with small samples or questionable designs can skew a narrative review. The **What-If Analysis** panel lets the user toggle individual papers off:

- The dashboard dynamically excludes the deselected paper from the active consensus set.
- Contradictions involving only an excluded paper drop out of view.
- Overall confidence metrics update immediately so the user can see which study carries the most weight in the synthesis.

## 4. Hybrid LLM Engine Trade-Offs

| Dimension | WebGPU (`Qwen3.5-0.8B-q4f16_1-MLC`) | Gemini API (`gemini-3.8-flash`) |
|---|---|---|
| Privacy | 100% local (on-device GPU) | Sent to Google Gemini API |
| Cost | Free, unlimited | Free-tier / pay-as-you-go via user API key |
| First-run latency | Downloads model weights into browser cache | Instant API call |
| Hardware requirement | WebGPU-capable browser & GPU | Any browser with internet |
| Output accuracy | Best for concise abstracts | Strongest for long, multi-paper synthesis |

## 5. Chronis-Inspired Visual Language
As documented in [`.planning/UI-SPEC.md`](../.planning/UI-SPEC.md), the interface uses a restrained single-hue (`293`) obsidian palette over `#050505`:

- **Display headings (`Space Grotesk`)**: Tight negative tracking gives scientific titles editorial clarity.
- **Body copy (`Inter`)**: Comfortable line-height (`1.55–1.6`) for reading quotes and resolutions.
- **Metrics (`JetBrains Mono`)**: Slashed-zero `tabular-nums` ensure percentages, p-values, and sample sizes align cleanly without jitter.
- **Semantic accents**: Emerald (`#10b981`) for agreement, soft coral-rose (`oklch(0.72 0.17 16)`) for contradiction, and amber (`oklch(0.82 0.13 78)`) for uncertainty.
- **No heavy glassmorphism**: Depth comes from subtle radial haze, `1px` specular top-edge highlights, and recessed vertical-gradient inputs.
