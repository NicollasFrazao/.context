---
type: doc
name: development-workflow
description: Setup, day-to-day commands and recipes
category: workflow
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Development workflow

## Requirements

<!-- stack:php-laravel -->
- Docker with Compose; PHP and Composer run in the app container.
- Node.js LTS for the git hooks and the JavaScript checks.
<!-- /stack -->
<!-- stack:typescript -->
- Node.js LTS and npm.
<!-- /stack -->

## First run

<!-- fill: the commands from a fresh clone to a working app, in order. -->

```bash
```

## Day to day

<!-- fill: the commands used every day (start, test one file, the gate), each with what it does. -->

| Command | What it does |
| --- | --- |
| `{{GATE_COMMAND}}` | The quality gate: every CI job, one after the other |
| `{{EXPORT_COMMAND}}` | Rewrites the agent surfaces from `.context/docs/README.md` |

## Change the context base

- Edit `.context/docs/README.md`, then run `{{EXPORT_COMMAND}}`; `{{CHECK_COMMAND}}` fails while a
  surface differs from it.
- A new guide, agent or skill gets its first version from the dotcontext MCP, then is edited
  directly; add its line to the index in the same change.

## Recipes

<!-- fill: short recipes for the changes that recur ("add a migration", "add an endpoint"), each as
numbered steps naming the files. -->
