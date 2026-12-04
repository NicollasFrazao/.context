---
type: doc
name: tooling
description: Every script, hook and CI job, and what each one catches
category: tooling
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Tooling

<!-- fill: one row per script, what it runs and what it catches; the CI jobs mirror the gate. -->

## Scripts

| Script | Runs | Catches |
| --- | --- | --- |
<!-- stack:php-laravel -->
| `composer gate` | every check below, one after the other | everything the CI catches |
| `composer check:context` / `php artisan context:export` | `app/Console/Context/` | agent surfaces drifting from `.context/docs/README.md` |
<!-- /stack -->
<!-- stack:typescript -->
| `npm run gate` | every check below, one after the other | everything the CI catches |
| `npm run check:context` / `npm run export:context` | `scripts/check-context-surfaces.mjs` | agent surfaces drifting from `.context/docs/README.md` |
<!-- /stack -->

## Git hooks (husky)

- `pre-commit`: lint-staged, the linters on the staged files only.
- `commit-msg`: commitlint (Conventional Commits).

## CI (`.github/workflows/ci.yml`)

One job per check, every one a required check on `{{DEFAULT_BRANCH}}`. Renaming a job breaks the
required check: update the ruleset in the same change. Third-party actions are pinned by commit SHA,
with the version in a comment.

## Dependabot

Weekly, grouped by tool family. Majors that are migrations are held, each with the issue that will
do it.
