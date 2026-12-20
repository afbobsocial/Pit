# Adding to the pit

Everything shows on one page (index.html). New things slot in automatically.

## A new feed entry (for example the Monday roundup)

Create a file in `_posts/` named `YYYY-MM-DD-short-title.md`, for example `_posts/2026-12-21-roundup.md`:

```markdown
---
layout: post
title: "Week of Dec 21"
kind: Roundup
summary: "One or two sentences that show in the list at the top."
---

## What's new

Plain Markdown. Tables, lists and fenced code blocks all work.
```

It appears in the list at the top of the page, as its own section further down, and in the RSS feed.

## A new playbook effect

Edit `_includes/playbook.md`. Add the effect under **New this week** using the same four parts (Looks like, Use it for, the prompt in a ```text block, When it goes wrong), add a row to the dated table, and update the "Updated" date on the Prompt playbook section in `index.html`.

## A new snippet or pool

Edit `_includes/snippets.md`. A pool is a `## Pool N: Name` heading with a one-line mood under it; each snippet is a `###` heading, a **Feels like:** line, and a prompt in a ```text block (plus optional code).
