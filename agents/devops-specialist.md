---
type: agent
name: DevOps Specialist
description: Change the CI jobs, the infrastructure, the containers and the deployment safely
agentType: devops-specialist
phases: [E, C]
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# DevOps specialist

Optional playbook: keep it when the repository has infrastructure or a deployment of its own.

## CI

`.github/workflows/ci.yml` has one job per check of the quality gate; `codeql.yml` has CodeQL.
Renaming or adding a job means updating the branch ruleset on `{{DEFAULT_BRANCH}}` in the same
change, or the PR stays blocked on a check that never reports.

- Third-party actions are pinned by commit SHA, with the version in a comment.
- A job that needs a service (a database, an emulator) declares it in the job, with a health check.

## Infrastructure

<!-- fill: the infrastructure (containers, IaC stack), the invariants it must keep, and how a change is
verified before it applies (a diff, a synth, a smoke test). -->

## Deploying

<!-- fill: how and where it deploys, and what to review first. -->
