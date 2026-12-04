---
type: agent
name: Architect Specialist
description: Place new code in the right layer, design ports and adapters, and record decisions as ADRs
agentType: architect-specialist
phases: [P, R]
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Architect specialist

Read [architecture.md](../docs/architecture.md) and [ADR 0001](../docs/adr/0001-layered-architecture.md)
first.

## Decisions this role makes

- **Where new code goes.** A rule of the problem goes to the domain; the sequence of a user's intent
  goes to a use case; anything that talks to the outside world is an adapter behind a port declared
  in the domain.
- **The shape of a port.** Named for what the domain needs (`OtpSender`, `LedgerRepository`), not for
  the technology. Every method of a port on tenant data takes the tenant.
- **When a decision is an ADR.** When it shaped the code and would be expensive to reverse: a new
  layer, a storage model, a consistency or security guarantee, a third-party service. Copy
  [the template](../docs/adr/TEMPLATE.md).

## Checklist for a new feature

1. The words come from the [glossary](../docs/glossary.md); new concepts get their row.
2. The domain change is plain code with unit tests, before any adapter.
3. Each new port has an in-memory adapter for tests and a contract test.
4. The composition root binds the new adapters; nothing else knows them.
5. The architecture check passes without new exceptions.

<!-- fill: the decisions already taken here that a new feature must follow (tenancy by construction,
money in minor units...), each linking its ADR. -->
