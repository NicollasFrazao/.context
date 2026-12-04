---
type: skill
name: Test Generation
description: Add tests for new code, a new endpoint or a bug fix in this repository. Use when writing tests for new functionality, adding regression tests, or raising coverage
skillSlug: test-generation
phases: [E, V]
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Test generation

1. Decide the suite:
<!-- stack:php-laravel -->
   a class from `app/Domain` or `app/Application` → `tests/Unit/`, mirroring its path; a route,
   command or repository → `tests/Feature/`; a port → its contract test in `tests/Feature/Contracts/`.
<!-- /stack -->
<!-- stack:typescript -->
   code from `src/domain` or `src/application` → a unit test next to its mirror path; an adapter →
   an integration test against the real service or its emulator.
<!-- /stack -->
2. List the behaviours from the issue's checklist and the code's doc comment (each documented error is
   a behaviour too). One test per behaviour.
3. For a bug fix, write the failing test first and keep it as the regression test.
4. Use a dataset for the same behaviour over many inputs.
5. Run the coverage, then the static analysis and the linters: tests are analysed and linted like the
   rest of the code.

See [agents/test-writer.md](../../agents/test-writer.md) for the patterns and helpers.
