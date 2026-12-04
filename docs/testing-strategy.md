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

- **Files mirror the code**: the test of a file sits at the same path under the test folder, with the
  test suffix of the stack.
- A test names the behaviour, not the method: `it('refuses a code once it expired')`.
- **Arrange, act, assert**: three blocks separated by a blank line, one act per test, and one reason
  to fail.
- **Fakes over mocks.** An in-memory adapter of a port is a class in the test support folder, reused
  by every test of that port and checked by the port's contract test. A mock is for an interaction
  the test is about (a message sent, a call not made), not for supplying data.
- **A catalogue of builders.** Test data comes from named builders or factories in the support folder
  (`aCustomer()`, `CompanyFactory`), each with valid defaults, so a test states only what it is about.
- Time is injected (a clock port), never read from the system in the domain; tests move a fixed
  clock, never sleep.
- **Limits that keep the suite fast and deterministic**: a unit test has no network, disk or random
  source it does not control; a slow test has an explicit timeout; a property-based test sets its
  number of runs and seed, so a failure reproduces.
<!-- fill: the builders, helpers and limits this suite has, with their paths. -->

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
