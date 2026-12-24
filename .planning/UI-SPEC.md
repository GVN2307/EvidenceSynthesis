# UI-SPEC: EvidenceSynthesis × Chronis Design System

**Source Aesthetic:** Reverse-engineered from `https://chronis.in/` (`/static/css/chronis.css`, `/static/css/home.css`, and live browser inspection).

## 1. Color System (Single Hue `293` over `#050505`)
| Token | Value | Role |
|---|---|---|
| `--void` | `#050505` | Primary page canvas |
| `--slab` | `oklch(0.175 0.022 293)` | Base panel / card / recessed input bottom |
| `--slab-2` | `oklch(0.215 0.028 293)` | Elevated panel top, hover surface |
| `--slab-3` | `oklch(0.265 0.035 293)` | Highest surface, dark buttons |
| `--line` | `oklch(0.34 0.035 293)` | Subtle inset borders & dividers |
| `--ink` | `oklch(0.962 0.012 293)` | Primary text (cool violet-white) |
| `--ink-2` | `oklch(0.815 0.026 293)` | Secondary body / lede copy |
| `--ink-3` | `oklch(0.685 0.036 293)` | Muted metadata / labels / footer |
| `--violet` | `oklch(0.541 0.247 293)` | Brand accent & ambient glow |
| `--violet-2` | `oklch(0.702 0.165 293)` | Interactive hover / accent highlight |
| `--violet-3` | `oklch(0.811 0.101 293)` | Focus rings & key quote highlights |
| `--plate` | `linear-gradient(168deg in oklch, oklch(0.985 0.008 293), oklch(0.93 0.022 293) 46%, oklch(0.86 0.042 293))` | Primary metallic pearl CTA |
| `--agreement` | `#10b981` | Consensus / agreement semantic indicator |
| `--contradiction` | `oklch(0.72 0.17 16)` | Conflict semantic indicator (soft coral-rose tuned to dark obsidian) |
| `--uncertainty` | `oklch(0.82 0.13 78)` | Methodological bias / caution indicator |

## 2. Typography
- Display headings: `Space Grotesk` (extended-feel geometric grotesk, weight 500–600, tight negative tracking `-0.042em`, `line-height: 0.98–1.06`, `text-wrap: balance`).
- Body copy: `Inter` (weight 400–500, `line-height: 1.55–1.6`, crisp antialiasing).
- Monospace / metrics: `JetBrains Mono` (`font-variant-numeric: slashed-zero tabular-nums`, `font-feature-settings: "zero" 1, "tnum" 1`).

## 3. Surfaces, Radii & Motion
- No generic frosted glass blurs or neon SaaS drop shadows. Depth comes from:
  - Subtle radial violet top haze (`.chronis-haze`) and subtle ambient background canvas dots/stars.
  - Directional top-edge `1px` specular highlights (`inset 0 1px 0 oklch(1 0 0 / 0.07)`).
  - Recessed vertical-gradient inputs (`inset 0 2px 5px oklch(0 0 0 / 0.65), inset 0 0 0 1px var(--line)`).
  - Fine vertical brushed-metal micro-grain on elevated cards (`.chronis-metal`).
- Radii:
  - Cards / panels: `28px` (compact inner cards `18px–22px`).
  - Primary buttons: `16px` (`14px` in navbar).
  - Inputs & tabs: `14px`.
  - Pills / switches: `99px`.
- Motion:
  - `--out: cubic-bezier(0.16, 1, 0.3, 1)`
  - `--move: cubic-bezier(0.65, 0, 0.35, 1)`
  - Specular sweep on `.chronis-btn` hover, tactile `scale(0.97)` active press.

## 4. Layout & Component Architecture
1. **Landing Page (`app/page.tsx`)**
   - Fixed top veil navbar (`76px`) with wordmark, anchor links (`Workspace`, `Capabilities`), and compact pearl CTA.
   - Asymmetric full-bleed editorial hero with ambient violet haze, massive tight-tracked display headline (`Reconcile / conflicting / evidence.`), subtle paper-network visual ring, concise lede, primary metallic `.chronis-btn` (`Launch Instant Demo`), and secondary anchor link.
   - Subtle horizontal rhythm (`--gap: clamp(80px, 12vh, 148px)`).
   - Elevated recessed `ManualEntry` workbench (`#workspace`).
   - 3-column Brushed Obsidian capability cards (`Contradiction Maps`, `Bias Detection`, `What-If Analysis`) with subtle `translateX` hover nudge.
   - Minimal Chronis-style footer.
2. **Dashboard (`app/dashboard/page.tsx`)**
   - Fixed top veil navbar with Back link, topic title, active paper counter, and compact Confidence readout.
   - Crisp obsidian header with tabular-nums global confidence ring (violet-emerald arc).
   - Unified pill-style segmented tab bar (`Agreement Map`, `Contradictions`, `Evidence Quality`, `Raw Data`) + `What-If`, `Export Report`, `Share` controls.
   - Agreement Map tab: ReactFlow canvas blended onto `#050505` with subtle dot grid, violet-outlined paper nodes, emerald/rose edges, Key Verdict panel, Top Agreed Findings, **plus** Evidence Gaps & Uncertainty Flags cards.
   - Contradictions tab: Chronis brushed-obsidian cards with full expandable evidence quotes, root cause strip, and resolution bar.
   - Evidence Quality tab: Styled Recharts matching OKLCH hue 293 + semantic colors.
   - Raw Data tab: Recessed terminal-style JSON view with clean copy/markdown actions.
