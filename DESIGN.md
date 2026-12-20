# Design System — the pit

## 1. Visual Philosophy

**the pit** merges two pinned references from the `artyfartybob` ecosystem:

1. **Figma identity (hero & material world):** Deep indigo canvas (`#070024`) overlaid with fine static white film grain (`22%` opacity), one electric yellow (`#fcff40`) primary ink/accent, and the `pill | ring` lockup expanding to `artyfartybob | the pit` in `Helvetica Neue` bold above the `Bai Jamjuree` tagline.
2. **10SPOT (`localhost:3000`) architecture (ledger & UX grammar):** Swiss press-sheet structure with `2px` solid section dividers, crisp `1px` row hairlines, tabular `IBM Plex Mono` telemetry, vertical desktop marginalia rails (with guaranteed gutter clearance), segmented active tabs with a tiny corner marker, dark inset specimen boxes, and a floating bottom navigation pill.

No eyebrow/kicker labels above headings. No nested cards. No one-sided accent bars on rounded boxes.

## 2. Color Tokens

| Token | Value | Role |
|---|---|---|
| `--night` | `#070024` | Primary page ground |
| `--surface-deep` | `#040016` | Inset prompt/code specimen wells, search input, tables |
| `--surface-raised` | `#0e0734` | Expanded ledger row background, motion rules bar, toasts |
| `--surface-hover` | `#160d47` | Subtle hover state on ledger rows |
| `--surface-dock` | `rgba(7, 0, 36, 0.96)` | Blurred fixed top dock & floating bottom nav pill |
| `--yellow` | `#fcff40` | Brand mark, headings, links, active tab/CTA fills, scroll bar |
| `--yellow-soft` | `rgba(252, 255, 64, 0.96)` | Hero tagline |
| `--yellow-tint` | `rgba(252, 255, 64, 0.08)` | Subtle tint for headers, diagnostics, hover pills |
| `--yellow-tint-strong` | `rgba(252, 255, 64, 0.14)` | Active filter chip background |
| `--ink-primary` | `#eeeaf8` | Primary reading prose & prompts (high contrast on `#070024`) |
| `--ink-secondary` | `#c5bee0` | Descriptions, table cells, secondary actions |
| `--ink-muted` | `#9e96c2` | Telemetry, timestamps, indices (WCAG AA ≥ 5:1 on `#070024`) |
| `--ink-inverse` | `#070024` | Text/icons on `--yellow` solid fills |
| `--hairline-subtle` | `rgba(252, 255, 64, 0.15)` | Row separators, default chip/input borders |
| `--hairline-strong` | `rgba(252, 255, 64, 0.36)` | Interactive borders, motion bar, floating pill |
| `--hairline-solid` | `#fcff40` | Major `2px` section rules |

## 3. Typography

- **Brand Lockup:** `"Helvetica Neue", Helvetica, Arial, sans-serif`, `700`, `17.4px`, `line-height: 1` (exact Figma match).
- **Hero Tagline & Long-Form Body:** `Bai Jamjuree` (`400, 500, 600, 700`), shared with `artyfartybob.com` and `misnomer.artyfartybob.com`.
  - Tagline: `clamp(1.45rem, 3.1vw, 2.65rem)`, `400`, `line-height: 1.24`, `letter-spacing: -0.015em`.
  - Body: `1rem` (`16px`), `line-height: 1.65`; dispatch prose `1.03125rem` (`16.5px`), `line-height: 1.72`, `max-width: 42.5rem` (`~68ch`).
- **Display & UI Headings:** `Space Grotesk` (`400, 500, 600, 700`), matching `localhost:3000`.
  - Ledger masthead: `clamp(1.9rem, 3.8vw, 2.75rem)`, `600`, `tracking: -0.03em`.
  - Section headings: `clamp(1.5rem, 2.8vw, 2rem)`, `500`, `tracking: -0.025em`.
  - Row titles: `1.0625rem` (`17px`), `500`, `tracking: -0.015em`.
- **Telemetry, Indices & Code:** `IBM Plex Mono` (`400, 500`) with `font-variant-numeric: tabular-nums`.
  - Rails / labels: `10px–11px`, uppercase, `tracking: 0.08em–0.16em`.
  - Prompt/code specimen blocks: `13px`, `line-height: 1.68`.

## 4. Layout & Spacing

- **Container:** Max width `61.25rem` (`980px`), horizontal padding `20px` (mobile), `32px` (tablet), `48px` (desktop `≥ 1280px`).
- **Marginalia Rails:** Rendered only at `xl` (`≥ 1280px`), fixed `20px` from left/right viewport edges, vertically centered, guaranteeing `≥ 100px` gutter clearance outside the `980px` ledger container (preventing the rail overlap seen on narrower viewports).
- **Rhythm:** Major sections separated by `2px` solid `--hairline-solid` rules with generous top breathing room; compact row padding (`16px` vertical) keeps scanability high.
- **Browser Surfaces:** Custom yellow-on-indigo `::selection`, `caret-color: var(--yellow)`, custom thin scrollbar, `2px` yellow `:focus-visible` ring with `3px` offset, and `0.22em` underline offset.

## 5. Component Vocabulary

- **BrandDock:** Fixed full-width top dock (`56px` height when scrolled) transitioning smoothly from Frame 1 (`pill | ring`) → Frame 2 (`pill artyfartybob | the pit ring`) → docked compact icon bar (`backdrop-filter: blur(12px)`).
- **Motion Rules Bar:** Full-bordered top utility bar with `Preview` (expands 6-habit 3-column spec grid + full prompt) and solid `--yellow` `Copy motion rules` CTA.
- **Segmented Tabs:** 4-column (`2×2` mobile) crisp hairline grid; active state uses solid `--yellow` fill, `--ink-inverse` text, and a small square marker.
- **Press-Sheet Ledger Row:** Single horizontal hairline row with mono index (`P1.01` / `#01`), title, inline description/category, quick `Copy` pill button, and `+`/`−` toggle revealing the full accordion dossier.
- **SpecimenBox:** Dark inset `#040016` container with labeled header strip and one-click `Copy` button confirming inline (`Copied`) and via toast.
- **When-It-Goes-Wrong Diagnostic Strip:** Full `1px` bordered, `--yellow-tint` rounded box with inline `When it goes wrong` mono label and optional `Copy reply` pill.
- **FloatingNavPill:** Centered bottom dock appearing past the hero for instant jumping (`Snippets`, `Playbook`, `Dispatches`, `↑`).
- **PitPet (3D Blob Companion):** Transparent floating Three.js gelatin blob (`SphereGeometry` with indexed smooth normals and organic vertex wobble, acid-yellow `#fcff40` + violet rim light `#b27bff`, cursor-tracking glossy indigo eyes, happy blush on tickle, and 2D Canvas fallback) paired with a procedural Web Audio synth (`src/lib/petAudio.ts`). Floats open bottom-right on desktop (`156px`) and tucks cleanly into a top-right `Pet` pill on mobile (`< 1024px`) so it never blocks row controls or hero cues. Reacts to pokes, rubs/tickles, prompt copies (`pit:pet-react` `copy`), and `"Surprise me"` shuffles.
- **ToastStack:** Top-center `aria-live="polite"` confirmation pill stack (positioned below the docked header so it never collides with the bottom nav pill or 3D pet).
- **Low-Friction Defaults:** Ledger opens on **Snippets & pools** with single-line clamped row previews, punchy 1-line section descriptions, a **`Surprise me`** random picker next to search, and **Dispatches** collapsed to clean cards with a **`Read`** toggle so visitors are never hit with a wall of text.

## 6. Motion & Accessibility

- **Timing:** `--dur-fast: 150ms`, `--dur-base: 220ms`, `--dur-slow: 400ms`.
- **Easing:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Zero bounce.
- **Scroll Progress:** Pure CSS `animation-timeline: scroll(root)` `2px` yellow bar (`prefers-reduced-motion: no-preference`).
- **Reduced Motion:** All transitions, dock animations, and hero entrances turn off cleanly under `prefers-reduced-motion: reduce`.
- **Hover Gating:** Micro-interactions on brand glyphs gated to `@media (hover: hover) and (pointer: fine)`.
