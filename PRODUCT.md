# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js App Router (static export) + TypeScript + Tailwind CSS v4 + Markdown `content/` + GitHub Pages (automated via GitHub Actions).

## Users

Experimental designers, creative technologists, and "vibe coders" building expressive web experiences with AI coding tools (Claude Code, Cursor, Lovable, v0, Bolt) who want concrete, plain-English motion, texture, and interaction prompts instead of generic default output.

## Product Purpose

**the pit** (`https://pit.artyfartybob.com`) is a free, open, one-page interactive dossier and living feed collecting AI repos, `.md`s, motion prompts, experimental UI snippets, and plain-English catch-ups. Success means a visitor can arrive, immediately grab a prompt or drop-in snippet in one click, discover techniques by mood or category, and read weekly dispatches without accounts, paywalls, or clutter.

## Positioning

Unlike generic prompt dumps or heavy animation docs, the pit pairs opinionated, number-driven prompts (timings, curves, reduced-motion fallbacks, and "When it goes wrong" recovery replies) with the tactile craft sensibility of the `artyfartybob` universe.

## Operating Context

- Visitors frequently bounce between the pit and an AI coding tool, copying a single base motion rules prompt once per project and then grabbing individual effect prompts as needed.
- New dispatches are added as plain Markdown files under `content/dispatches/`, playbook effects in `content/playbook.md`, and snippets/pools in `content/snippets.md`.
- No backend, no database, no sign-in, no tracking pixels.

## Capabilities and Constraints

- Static export (`output: "export"`) compatible with GitHub Pages (`public/.nojekyll`, `public/CNAME`) and Vercel.
- Atom RSS feed generated automatically at build time (`scripts/generate-feed.mjs` → `public/feed.xml`).
- Zero paid dependencies or external APIs required at runtime.
- Instant client-side search (`/` shortcut), section tabs (defaulting to Snippets & pools for low upfront reading load), `"Surprise me"` random prompt shuffler, expandable press-sheet rows, collapsed-by-default dispatches with `"Read"` toggle, one-click clipboard copy with top-center toast confirmation, hash deep-linking, and an interactive floating 3D blob pet (`PitPet`) with Web Audio reactions.

## Brand Commitments

- **Name:** `artyfartybob | the pit`
- **Voice:** Plain English, generous, slightly irreverent, zero hype ("I’m collecting AI repos, .mds and junk overall. You’re free to take it.").
- **Identity assets:** `pill.svg` and `ring.svg` brand glyphs, Figma indigo (`#070024`) grain canvas, electric yellow (`#fcff40`) primary ink/accent, and `Bai Jamjuree` hero voice linking Pit to `artyfartybob.com` and `misnomer.artyfartybob.com`.
- **Cross-site lineage:** Follows the Swiss press-sheet structure, mono telemetry, marginalia rails, and floating bottom navigation pill established on `10SPOT` (`localhost:3000`).

## Evidence on Hand

- `content/snippets.md` — 4 pools, 12 experimental snippets with prompts and optional CSS drop-in code.
- `content/playbook.md` — base motion rules prompt, 6 motion habits, 15 effects (13 starter + 2 head-tracking) with prompts and "When it goes wrong" follow-up replies, changelog, and sources.
- `content/dispatches/2026-12-14-where-things-stand.md` — inaugural plain-English catch-up dispatch with comparison tables and links.

## Product Principles

1. **Free to take:** Zero accounts, zero gates, one-click copy directly from every row.
2. **Numbers over adjectives:** Every prompt specifies exact timings, easings, sizes, and fallbacks.
3. **Calm surface around sharp utility:** Let the Figma hero breathe, then switch cleanly into a high-scanability press-sheet ledger.
4. **Markdown stays the source of truth:** Adding a new post, snippet, or effect never requires touching React components.
5. **Respect reduced motion and real devices:** Pointer-only hovers, full keyboard access, WCAG AA contrast, and reduced-motion fallbacks everywhere.

## Accessibility & Inclusion

- Semantic landmarks, `aria-expanded` / `aria-controls` on all accordions, `role="tablist"` on section filters, `aria-live="polite"` toast announcements, and skip link (`#ledger`).
- Minimum 4.5:1 contrast for body and secondary muted text on `#070024`.
- All entrance, dock, and scroll-driven animations disabled or reduced under `prefers-reduced-motion: reduce`.
