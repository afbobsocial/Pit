# Adding to pit

## A new feed entry (for example the Monday roundup)

Create a file in `_posts/` named `YYYY-MM-DD-short-title.md`, for example `_posts/2026-12-21-roundup.md`:

```markdown
---
layout: post
title: "Week of Dec 21"
kind: Roundup
summary: "One or two sentences that show on the home page."
---

## What's new

Write the entry in plain Markdown. Tables, lists and fenced code blocks all work.
```

It appears at the top of the home page and in the RSS feed automatically.

## A new playbook effect

Open `playbook.md`, add the effect under **New this week** using the same four parts (Looks like, Use it for, the prompt in a ```text block, When it goes wrong), and add a row to the dated table. Update the `kicker` date at the top of the file.
