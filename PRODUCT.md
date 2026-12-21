# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js App Router (static export) + TypeScript + Tailwind CSS v4 + Three.js + Markdown `content/` + GitHub Pages (automated via GitHub Actions with automatic `basePath`).

## Users

Experimental designers, creative technologists, and vibe coders building expressive web experiences with AI coding tools (Claude Code, Cursor, Lovable, v0, Bolt) who want fast, scannable, plain-English motion, texture, and interaction prompts instead of long walls of text.

## Product Purpose

**the pit** (`https://pit.artyfartybob.com`) is a free, open social-style feed collecting AI repos, `.md`s, motion prompts, experimental UI snippets, and plain-English catch-ups. Success means a visitor can scroll through bite-sized prompt posts, copy or bookmark favorites in one tap, flip through full dossiers in a slide-over drawer, and stay entertained by a reactive 3D blob pet without accounts, paywalls, or clutter.

## Positioning

Unlike static documentation lists or generic prompt dumps, the pit presents opinionated, number-driven prompts (exact timings, curves, reduced-motion fallbacks, and recovery replies) as a calm, paper-white social feed with a playful tactile companion.

## Operating Context

- Visitors scroll the feed like a social timeline (`For you`, `Snippets`, `Playbook`, `Catch-ups`, `Saved`), copy the pinned Base Motion Rules once per project, and grab or bookmark individual prompt cards as needed.
- New dispatches are added as plain Markdown files under `content/dispatches/`, playbook effects in `content/playbook.md`, and snippets/pools in `content/snippets.md`.
- No backend, no database, no sign-in; likes and saved bookmarks persist locally in `localStorage`.

## Capabilities and Constraints

- Static export (`output: "export"`) with automatic `NEXT_PUBLIC_BASE_PATH` support so GitHub Pages works cleanly on both `/Pit` and custom domain `pit.artyfartybob.com`.
- Atom RSS feed generated automatically at build time (`scripts/generate-feed.mjs` → `public/feed.xml`).
- Zero paid dependencies or external APIs required at runtime.
- Instant client-side search (`/` shortcut), vibe/category filtering, `Surprise me` randomizer, one-click clipboard copy with top-center toast, persistent `Like` and `Save`, slide-over reader drawer with Prev/Next keyboard navigation, hash deep-linking, and an interactive floating/sidebar 3D blob pet (`PitPet`) with Web Audio synth.

## Brand Commitments

- **Name:** `artyfartybob | the pit`
- **Voice:** Plain English, concise, generous, zero hype ("Collecting AI repos, .mds and junk. Free to take.").
- **Identity assets:** `pill.svg` and `ring.svg` brand glyphs re-colored in carbon ink (`#111113`) + Signal Vermilion (`#E84200`) on matte paper white (`#F7F5F0`).
- **Look & feel:** Paper-white social media feed (3-column layout on desktop, native feed + bottom bar on mobile) guided by `taste-skill`, `awesome-design-md`, and `impeccable`.

## Evidence on Hand

- `content/snippets.md` — 4 pools, 12 experimental snippets with prompts and optional CSS drop-in code.
- `content/playbook.md` — base motion rules prompt, 6 motion habits, 15 effects (13 starter + 2 head-tracking) with prompts and "When it goes wrong" follow-up replies, changelog, and sources.
- `content/dispatches/2026-12-14-where-things-stand.md` — inaugural plain-English catch-up dispatch with comparison tables and links.

## Product Principles

1. **Feed, not wall of text:** Bite-sized scannable posts first; full prompts, tables, and essays open inside a clean slide-over drawer.
2. **Free to take:** Zero accounts, zero gates, one-click copy on every post.
3. **Numbers over adjectives:** Every prompt specifies exact timings, easings, sizes, and fallbacks.
4. **Markdown stays the source of truth:** Adding a post, snippet, or effect never requires touching React components.
5. **Respect reduced motion and real devices:** WCAG AA+ contrast on paper white, pointer-only hover flourishes, full keyboard support, and reduced-motion fallbacks everywhere.

## Accessibility & Inclusion

- Semantic landmarks, `role="tablist"` feed tabs, `role="dialog"` slide-over drawer with `Escape` / Arrow key support and body scroll lock, `aria-pressed` on Like/Save/Mute toggles, `aria-live="polite"` toast announcements, and skip link (`#feed`).
- Minimum 4.5:1 contrast for body, muted, link, and button text on `#F7F5F0` and `#FFFFFF`.
- All entrance, pop, drawer, pet idle, and scroll-driven animations disabled cleanly under `prefers-reduced-motion: reduce`.
