# 0001. Layered architecture: the rules of the problem in plain code, the framework at the edges

- Status: accepted
- Date: {{DATE}}

## Context

{{PROJECT}} has rules that must be read, tested and changed without the framework, the database or
the network in the way. Framework-first code mixes them with I/O, so a rule can only be tested
through HTTP and a refactor of the edges risks the rules.

## Decision

<!-- stack:php-laravel -->
- Four layers in `app/`: `Domain` (entities, value objects, domain services, the interfaces of
  storage and external services, domain errors), `Application` (use cases and their DTOs),
  `Infrastructure` (Eloquent models and repositories, queues, adapters of external services) and
  `Http` (controllers, form requests, views).
- `Domain` depends on nothing outside itself; `Application` only on `Domain`; `Infrastructure` and
  `Http` never on each other. `app/Providers/` is the composition root that binds each interface to
  its adapter.
- Deptrac checks the rules in CI with `--fail-on-uncovered`, so a new package is classified before it
  is used.
<!-- /stack -->
<!-- stack:typescript -->
- Three layers in `src/`: `domain` (entities, value objects, domain errors, the interfaces of
  storage and external services), `application` (use cases) and `infrastructure` (adapters).
- `domain` imports nothing outside itself; `application` only `domain`. One composition root wires
  the adapters.
- dependency-cruiser checks the rules in CI, and forbids import cycles.
<!-- /stack -->
- Variation points are interfaces in the domain with one implementation each until a second one is
  needed; tests use in-memory implementations of them.

## Alternatives considered

- **The framework's default structure.** Fastest to start, but rules end up in controllers and
  models, testable only through HTTP and the database.
- **Hexagonal with a package per port.** Same idea with more ceremony than a project of this size
  needs.

## Consequences

- Rules are unit-tested in milliseconds, without the framework.
- Every external dependency needs an interface and an adapter, and the composition root grows with
  them.
- A new layer or an exception to the rules is a new record, not a config change.
