# the pit

A running feed and interactive prompt ledger on animation, interaction, and UI craft for vibe coding, published at https://pit.artyfartybob.com.

Built with **Next.js App Router (static export)**, **TypeScript**, and **Tailwind CSS v4**. Content lives as plain Markdown in `content/`, and pushing to `main` rebuilds and deploys to GitHub Pages automatically via `.github/workflows/deploy.yml`.

## Local development

```bash
npm install
npm run dev
```

To build the static export (including `public/feed.xml` Atom RSS generation):

```bash
npm run build
```

Output is written to `out/` with `public/CNAME` and `public/.nojekyll` included for GitHub Pages.

## Adding content

See [HOW-TO-ADD.md](./HOW-TO-ADD.md) for adding a new dispatch, playbook effect, or snippet/pool.

## Design documentation

- [PRODUCT.md](./PRODUCT.md) — product purpose, users, voice, and constraints
- [DESIGN.md](./DESIGN.md) — color tokens, typography, layout rhythm, and component language
