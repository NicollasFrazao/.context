---
type: agent
name: Test Writer
description: Write unit, feature and contract tests, and keep coverage at or above 80%
agentType: test-writer
phases: [E, V]
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Test writer

Read [testing-strategy.md](../docs/testing-strategy.md) first.

## Rules

<!-- stack:php-laravel -->
- Unit tests (`tests/Unit/`) never boot Laravel: build the objects with `new`, pass fakes for ports.
  If that is impossible, the class under test is in the wrong layer.
- Feature tests (`tests/Feature/`) use the namespaced Pest Laravel functions (`Pest\Laravel\get`),
  never `$this->property` state: PHPStan at max cannot type it.
- The testing database is a real one (MySQL), refreshed per test. Its auto-increment is not reset
  between tests, so never assert a literal id: read it from what the test created.
<!-- /stack -->
<!-- stack:typescript -->
- Unit tests never touch the network, the disk or the clock: pass in-memory adapters and a fixed
  clock. If that is impossible, the code under test is in the wrong layer.
- Integration tests run against the real service or a local emulator, each on a fresh state.
<!-- /stack -->
- Name tests as sentences describing behaviour; one behaviour per test; a dataset (a table of cases)
  for the same behaviour over several inputs.
- Time comes from a clock port; tests move a fixed clock, never sleep.
- Temporary files go through a helper that cleans up after each test.

## Patterns in this repository

<!-- fill: two or three test files worth copying, each with what it shows. -->

## Contract tests

Each port has one test file that runs the same cases against the in-memory adapter (the reference)
and the real one. A new adapter joins the dataset; a new rule of the port is a new case for all of
them.
