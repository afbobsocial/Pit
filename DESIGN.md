# Design System — the pit

## 1. Visual Philosophy

**the pit** is a calm, tactile **Matte Paper White + Signal Vermilion Social Media Feed** built for fast scrolling and zero reading fatigue.

- Grounded on matte studio paper (`#F7F5F0`) with a subtle static dark paper tooth (`5.5%` opacity), crisp `#FFFFFF` embedded post attachments, carbon ink (`#111113`), and one committed accent: **Signal Vermilion** (`#E84200`, darkened to `#C93700` for accessible text and `#D93B00` for white-text buttons).
- Guided by `design-taste-frontend` (`taste-skill`), `taste-copywriting`, `awesome-design-md`, and `impeccable` (`craft-floor.md`): zero decorative eyebrow kickers above headings, zero emojis, single-color SVG icons, zero one-sided border bars on rounded boxes, clean native-case UI labels, and monospace reserved strictly for prompts, code, and short indices.

## 2. Color Tokens

| Token | Value | Role |
|---|---|---|
| `--paper` | `#f7f5f0` | Primary matte paper ground |
| `--surface-card` | `#ffffff` | Embedded attachment cards, drawer sheet, sidebar panels, inputs |
| `--surface-well` | `#f1eee6` | Inset prompt and code preview wells |
| `--surface-hover` | `#efece3` | Subtle hover tint on feed posts and nav buttons |
| `--surface-dock` | `rgba(247, 245, 240, 0.94)` | Blurred sticky tabs header and mobile bars |
| `--ink-primary` | `#111113` | Primary titles, body copy, solid Copy CTAs (~17:1 on paper) |
| `--ink-secondary` | `#43413d` | Post hooks, prose secondary copy (~9.4:1 on paper) |
| `--ink-muted` | `#66625a` | Handles, timestamps, counts, placeholders (~5.6:1 on paper) |
| `--ink-inverse` | `#ffffff` | Text/icons on carbon and vermilion fills |
| `--vermilion` | `#e84200` | Graphic mark accent, active tab bar, scroll progress bar, 3D blob |
| `--vermilion-ink` | `#c93700` | Accessible vermilion links, active icons, inline code (`≥ 5.0:1`) |
| `--vermilion-fill` | `#d93b00` | Solid vermilion CTA fill with `#ffffff` text (`≥ 4.6:1`) |
| `--vermilion-tint` | `rgba(232, 66, 0, 0.08)` | Active filter banner and diagnostic recovery strip |
| `--hairline-subtle` | `#e2dfd6` | Feed post dividers, column borders, card outlines |
| `--hairline-strong` | `#c5c0b4` | Hover borders and interactive pill outlines |
| `--hairline-solid` | `#111113` | Strong contrast dividers |

## 3. Typography

- **Brand Lockup:** `"Helvetica Neue", Helvetica, Arial, sans-serif`, `700`, `16px`.
- **UI, Post Titles & Navigation:** `Space Grotesk` (`400, 500, 600, 700`).
  - Feed post titles: `18px`, `600`, `tracking: -0.015em`.
  - Drawer titles: `clamp(1.4rem, 3vw, 2rem)`, `600`, `tracking: -0.025em`.
  - Left nav links: `15px`; tab items: `14px`.
- **Body & Captions:** `Bai Jamjuree` (`400, 500, 600, 700`).
  - Post hooks: `15px`, `line-height: 1.52`.
  - Dispatch reader prose inside drawer: `16px`, `line-height: 1.72`, `max-width: 65ch`.
- **Code, Prompts & Numeric Indices:** `IBM Plex Mono` (`400, 500`) with `tabular-nums`.
  - Preview wells: `12.5px`, `line-height: 1.6`.
  - Drawer specimen boxes: `13px`, `line-height: 1.68`.

## 4. Layout Architecture

- **Desktop (`xl ≥ 1280px`):** 3-column social feed centered in `max-w-[1220px]`:
  - **Left sticky nav (`256px`):** Brand lockup, bio, `For you`, `Snippets`, `Playbook`, `Catch-ups`, `Saved`, vermilion `Surprise me` CTA, footer links.
  - **Center stream (`minmax(0, 636px)`):** Bordered on left and right by `1px solid #e2dfd6`, sticky tab strip with `2.5px` vermilion active indicator, pinned Base Motion Rules post, interleaved feed stream posts, calm end-of-feed footer.
  - **Right sticky sidebar (`300px`):** Search input (`/`), **glossy vermilion 3D Blob Pet card**, `Filter by vibe` card, `How to work this way` & `Changelog and sources` shortcuts.
- **Tablet (`lg` `1024–1279px`):** 2 columns (Left nav + Center stream) with inline vibe pills and compact `Search` + `Pet` trigger bar.
- **Mobile (`< 1024px`):** Sticky top header (`the pit`, Search toggle, `Pet` pill), sticky horizontal tabs, scrollable vibe pills, single-column social timeline, and fixed 4-button bottom navigation bar (`Home`, `Surprise`, `Saved`, `Top`).

## 5. Component Vocabulary

- **Feed Post:** `PillAvatar` (`36px` circle with `#111113`/`#E84200` pill mark), author/handle/vibe line, bold title + crisp 1-line hook, embedded white attachment card (3-line prompt preview or 3-bullet Dispatch clipping), and 4-action social bar (`Copy`, `Open`, `Like`, `Save`).
- **FeedDrawer:** Right slide-over sheet (`max-w-[660px]`) on desktop, rounded bottom sheet on mobile (`max-h-[92dvh]`), with Prev/Next deck arrows, `Copy prompt`, `Save`, `Close` (`Esc` + Arrow keys).
- **SpecimenBox:** `#FFFFFF` header strip + `#F1EEE6` inset prompt/code well + carbon-to-vermilion `Copy` pill.
- **PitPet (3D Blob Companion):** Smooth glossy Signal Vermilion (`#F04500`) Three.js `SphereGeometry` gelatin blob with soft contact shadow on paper white, cursor-tracking carbon eyes, blush on tickle, procedural Web Audio synth (`playTickle`, `playPoke`, `playCelebrate`, `playShuffle`, `playLike`, `playWake`), and 2D Canvas fallback. Lives cleanly inside the right sidebar on desktop (`148px`) and as a top-right `Pet` toggle on mobile/tablet (`96px` popover when opened).
- **ToastStack:** Top-center `#111113` floating pill with `#FFFFFF` text and `#FF6F3C` check icon.

## 6. Motion & Browser Surfaces

- **Browser surfaces:** Vermilion `::selection` with white text, `#C93700` caret, custom thin scrollbar (`#C5C0B4` on `#F7F5F0`), `2px` `#C93700` `:focus-visible` outlines, pure CSS `2px` vermilion scroll progress bar.
- **Timing:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, crisp `140–240ms` presses/drawers/pops. Fully respects `prefers-reduced-motion: reduce`.
