---
type: doc
name: architecture
description: Layers and their dependency rules, where each kind of code goes, and the composition root
category: architecture
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Architecture

<!-- fill: one paragraph: where the framework lives and where the rules of the problem live. Link
ADR 0001. -->

## Layers

<!-- stack:php-laravel -->
```
app/
  Domain/          entities, value objects, domain services,         depends on nothing outside Domain
                   repository interfaces, domain exceptions          (PHP's own classes allowed)
  Application/     use cases (command handlers), DTOs                Domain
  Infrastructure/  Eloquent models and repositories, queued jobs,    Domain, Application, Laravel
                   adapters of external services
  Http/            controllers, form requests, resources, views      Domain, Application, Laravel
  Providers/       composition root: binds ports to adapters         everything
```
<!-- /stack -->
<!-- stack:typescript -->
```
src/
  domain/          entities, value objects, domain errors            nothing outside domain
  application/     use cases                                         domain
  infrastructure/  adapters of storage and external services         domain, application, SDKs
  <entry>          composition root (handler, server, CLI)            everything
```
<!-- /stack -->

### Layer rules

<!-- fill: the table "Rule | Why", one row per rule the architecture check enforces. -->

| Rule | Why |
| --- | --- |

### Where things go

<!-- fill: the table "Kind of code | Folder". -->

| Kind of code | Folder |
| --- | --- |

### Design rules inside the layers

- Constructor injection only; no service location outside the composition root and the framework's
  edges.
- Composition over inheritance. Classes are `final` unless they are designed for extension; value
  objects are immutable.
- Variation points are interfaces in the domain with one implementation each until a second one is
  needed.
- Domain errors are dedicated classes extending one base, named for what went wrong, created by named
  constructors.
- Money is an integer number of minor units in a value object, never a float.

## What exists today

<!-- fill: one line per folder that has code, updated by the pull request that adds it. -->

## Runtime

<!-- fill: the processes and services that run, and how they start. -->
