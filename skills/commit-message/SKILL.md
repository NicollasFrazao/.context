---
type: skill
name: Commit Message
description: Write a Conventional Commits message that passes commitlint and states the right version bump. Use when committing in this repository
skillSlug: commit-message
phases: [E, C]
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Commit message

Format, checked by commitlint (`@commitlint/config-conventional`) in the `commit-msg` hook and in CI:

```
type(scope): imperative summary in lower case, no period

Why the change was needed and what it does, wrapped at 72 columns (no body line over 100).

Closes #4
```

- **type decides the version**: `feat` (minor), `fix` / `perf` / `refactor` (patch), `!` or a
  `BREAKING CHANGE:` footer (major); `docs`, `test`, `build`, `ci`, `chore`, `style` release nothing.
- **scope** is optional and names an area of this repository.
  <!-- fill: the scopes in use here (domain, persistence, http, context, ci...). -->
- The body explains why; the diff already shows what.
- The closing keyword is in English (`Closes #4`); a stacked pull request links its issue in the PR
  body only.
- English only. One concern per commit.

Examples:

```
feat(domain): refuse a code once it expired
fix(persistence): keep the explicit id when saving a grid
build: check the layer rules in ci
docs(context): describe the ledger in the glossary
```
