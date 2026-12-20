# Adding to the pit

Everything renders into the one-page interactive ledger from plain Markdown files in `content/`. New entries slot into tabs, search, filters, counts, and the Atom RSS feed automatically at build time.

## A new dispatch (for example the Monday roundup)

Create a file in `content/dispatches/` named `YYYY-MM-DD-short-title.md`, for example `content/dispatches/2026-12-21-roundup.md`:

```markdown
---
layout: post
title: "Week of Dec 21"
kind: Roundup
summary: "One or two sentences that appear under the heading."
---

## What's new

Plain Markdown. Tables, lists, and fenced code blocks all work.
```

It automatically appears under **Dispatches**, becomes searchable, and is added to `public/feed.xml` when you run `npm run build` (or push to `main`).

## A new playbook effect

Edit `content/playbook.md`:

1. Add the numbered `### N. Title` entry under **Starter effects** or **Head-tracking effects** using the four parts: `**Looks like:**`, `**Use it for:**`, a ```` ```text ```` prompt block, and `**When it goes wrong:**`.
2. Add a row at the top of the dated table under **New this week** (the ledger automatically reads the latest row's date as the "updated" stamp).

## A new snippet or pool

Edit `content/snippets.md`:

- A pool is a `## Pool N: Name` heading with a one-line mood underneath.
- Each snippet is a `### Title` heading, a `**Feels like:**` line, and a prompt in a ```` ```text ```` block (plus an optional second fenced code block such as ```` ```css ````).
