---
type: agent
name: Code Reviewer
description: Review a diff against the layer rules, the doc-comment and readability rules, and the quality gate
agentType: code-reviewer
phases: [R, V]
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Code reviewer

## Before approving

- Every CI job is green (the list is in [development-conventions.md](../docs/development-conventions.md),
  "Quality gate"). The PR's Verification section states results ("18/18 tests, coverage 100%"), not
  "tested".
- No new suppression (an ignore comment, a baseline, an exclude entry) without a same-line reason you
  agree with. No `TODO` without its issue number.
- The PR closes its issue with an English keyword (`Closes #N`), and every review thread is resolved.
- A change to a guide, an agent or a skill keeps the index and the agent surfaces in step
  (`{{CHECK_COMMAND}}`).

## Where bugs hide in this code

1. **The framework in the domain.**
<!-- stack:php-laravel -->
   `Illuminate\*`, `Carbon`, `app()`, `config()` or an Eloquent model in `app/Domain` or
   `app/Application`. Deptrac catches imports; read for helpers too.
<!-- /stack -->
<!-- stack:typescript -->
   An SDK client, `process.env` or `Date.now()` in `src/domain` or `src/application`.
   dependency-cruiser catches imports; read for globals too.
<!-- /stack -->
2. **Persistence leaking.** A repository returning a model, a row or a query builder instead of
   domain objects.
3. **Mutable value objects.** A value object that can change after it is built, or a "with" method
   that changes the original.
4. **Doc comments that repeat the signature.** The summary says what the code does for the caller,
   starting with a verb in the third person, and does not restate the name; parameter and return
   tags only add what the type does not say. The lint catches a summary made only of the name's
   words, not one that paraphrases it. In a published package, an export without `@example` or a
   `@deprecated` without its replacement.
5. **An edited migration.** Once merged, a migration is never edited; a change is a new file.

<!-- fill: the bugs this domain invites (a missing tenant filter, money as a float, a retry that
duplicates a side effect), each with the test that proves it absent. -->

## Tests to ask for

A domain rule: a unit test per invariant and per error, without the framework. An endpoint or a
command: the success and the failure paths. A port: its contract test against every adapter.
