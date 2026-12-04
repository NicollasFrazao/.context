---
type: doc
name: security
description: The rules every change follows, the checks that guard them, and how to report a vulnerability
category: security
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Security

## Rules

<!-- fill: the rules of this system (tenancy, money, personal data...). Keep the general ones below. -->

- **Secrets live only in the environment** (`.env`, git-ignored, or the platform's secret store).
  Example files hold development values only.
- **External services sit behind ports with development adapters**: no real account is needed to run
  or test the project.
- Every input from outside is validated at the edge, and parsed into domain types before it reaches
  a use case.
- Queries use bindings or the query builder; nothing is built from strings.
- Errors shown to a client never carry stack traces, queries or secrets.

## Checks

| Check | Where |
| --- | --- |
<!-- stack:php-laravel -->
| Known vulnerabilities in Composer packages | `audit` CI job (`composer audit`) |
| Known high or critical vulnerabilities in runtime npm packages | `npm-audit` CI job (`--omit=dev`) |
| Type confusion, loose comparisons | PHPStan max + `phpstan-strict-rules` |
| Dangerous PHP (`eval`, `exit`, debug output) | PHP_CodeSniffer forbidden functions, PHPMD |
<!-- /stack -->
<!-- stack:typescript -->
| Known high or critical vulnerabilities in runtime packages | `audit` CI job (`npm audit --omit=dev`) |
| Unsafe patterns (injection, weak crypto, ReDoS) | `eslint-plugin-sonarjs` security rules |
<!-- /stack -->
| Static analysis of the code and the workflows | CodeQL |
| Dependency updates | Dependabot, weekly |
| Secrets pushed by mistake | GitHub secret scanning and push protection |

## Reporting a vulnerability

Privately, through GitHub's private vulnerability reporting; see [SECURITY.md](/SECURITY.md).
