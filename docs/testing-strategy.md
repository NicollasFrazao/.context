---
type: doc
name: testing-strategy
description: Test types, the coverage gate, and what each change must test
category: testing
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Testing strategy

## Test types

<!-- stack:php-laravel -->
| Type | Folder | Boots Laravel | What it covers |
| --- | --- | --- | --- |
| Unit | `tests/Unit/` | never | the domain and the use cases, on in-memory adapters |
| Feature | `tests/Feature/` | yes | HTTP, persistence on the testing database, the wiring |
| Contract | `tests/Feature/Contracts/` | yes | each port's rules, run against the in-memory and the real adapter |
<!-- /stack -->
<!-- stack:typescript -->
| Type | Folder | What it covers |
| --- | --- | --- |
| Unit | `test/unit/` | the domain and the use cases, with in-memory adapters |
| Integration | `test/integration/` | the adapters against the real service or a local emulator |
<!-- /stack -->

## Conventions

- A test names the behaviour, not the method: `it('refuses a code once it expired')`.
- One reason to fail per test; arrange, act and assert are separated by a blank line.
- Fakes over mocks: an in-memory adapter of a port is a class in the test support folder, reused by
  every test of that port.
- Time is injected (a clock port), never read from the system in the domain.

## Coverage gate

80% minimum, checked by `{{GATE_COMMAND}}` and in CI. A drop is fixed with tests, never by lowering
the threshold or excluding files.

## What each change must test

<!-- fill: per area or phase, the behaviour its tests must prove ("a company's data is never read
through another company"). -->

| Area | Must prove |
| --- | --- |

## Today

<!-- fill: what the suite covers now, updated by the pull request that adds tests. -->
