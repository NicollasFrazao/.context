---
type: doc
name: development-conventions
description: Normative conventions — quality gate, layer rules, doc comments, public API docs, readability, commits, branches, PRs, language
category: workflow
generated: {{DATE}}
status: unfilled
scaffoldVersion: "2.0.0"
---

# Development conventions

What is mandatory when changing this repository. Setup and step-by-step recipes are in
[development-workflow.md](development-workflow.md); this file holds only what must hold without
anything prompting it, written as commands.

## Quality gate

**Before every push, run the gate:**

```bash
{{GATE_COMMAND}}
```

It runs, one after the other, exactly the CI jobs:

<!-- fill: keep the rows of the jobs this repository has; add its own (a Docker smoke test, a synth). -->
<!-- stack:php-laravel -->
| CI job | Command | Catches |
| --- | --- | --- |
| `pint` | `composer lint:pint` | formatting (Laravel preset + strict types, strict comparison) |
| `phpcs` | `composer lint:phpcs` | missing or malformed doc comments, a summary that is not a sentence, nesting, multi-line conditions, commented-out code, a `TODO` without an issue number |
| `phpstan` | `composer analyse:phpstan` | Larastan at `max` + strict rules, cognitive complexity, dead code |
| `phpmd` | `composer analyse:phpmd` | unused code, size and complexity limits, more than 4 parameters |
| `magic-numbers` | `composer analyse:magic-numbers` | numeric literals in `app/` and `routes/` |
| `rector` | `composer analyse:rector` | any change Rector would make (dead code, PHP 8.4 idioms, types) |
| `deptrac` | `composer check:architecture` | a dependency that breaks the layer rules |
| `unused` | `composer check:unused` | Composer packages nothing uses |
| `test` | `composer test:coverage` | failing tests, line coverage of `app/` under 80% |
| `audit` | `composer audit` | Composer packages with known vulnerabilities |
| `context` | `composer check:context` | an agent surface that is not a copy of the context index |
| `eslint` | `npm run lint` | JavaScript lint, Sonar rules included, `--max-warnings 0` |
| `knip` | `npm run check:unused` | unused JavaScript files, exports and npm dependencies |
| `npm-audit` | `npm run audit` | runtime npm packages with known high or critical vulnerabilities |
| `commitlint` | (pull requests only) | a commit that is not a Conventional Commit |
<!-- /stack -->
<!-- stack:typescript -->
| CI job | Command | Catches |
| --- | --- | --- |
| `lint` | `npm run lint` | ESLint `strictTypeChecked` + Sonar rules, `--max-warnings 0` |
| `typecheck` | `npm run typecheck` | `tsc --noEmit`, strict |
| `architecture` | `npm run check:architecture` | a dependency that breaks the layer rules (dependency-cruiser) |
| `unused` | `npm run check:unused` | unused files, exports, types and dependencies (knip) |
| `test` | `npm run test:coverage` | failing tests, coverage under 80% on any of the four metrics |
| `context` | `npm run check:context` | an agent surface that is not a copy of the context index |
| `audit` | `npm audit --omit=dev --audit-level=high` | runtime packages with known high or critical vulnerabilities |
| `commitlint` | (pull requests only) | a commit that is not a Conventional Commit |
<!-- /stack -->

Every one of them is a required check on `{{DEFAULT_BRANCH}}`. A green local gate means a green CI.

- Run heavy commands **one at a time**: static analysis and the coverage run each take hundreds of
  MB, and running them in parallel on a small machine is how it runs out of memory.
- The `pre-commit` hook lints the staged files and `commit-msg` runs commitlint. They are a fast
  first filter, not the gate.
- **A rule is fixed in the code, never silenced.**
<!-- stack:php-laravel -->
  No `@phpstan-ignore`, `phpcs:ignore`, `@SuppressWarnings`, baseline file or `eslint-disable`
<!-- /stack -->
<!-- stack:typescript -->
  No `eslint-disable`, knip or dependency-cruiser exception
<!-- /stack -->
  without a comment on the same line saying why the rule does not apply there, and the reviewer has
  to agree. No file-level or blanket disables, and no new entries in the tools' exclude lists without
  saying why in the config.
- Coverage stays at or above 80%. A drop is fixed with tests, never by lowering the threshold or
  widening the exclusions.

## Layer rules

<!-- fill: the layers of this repository and the reasoning link; keep the rules as commands. -->
<!-- stack:php-laravel -->
Enforced by Deptrac (`deptrac.yaml`). The reasoning is in [architecture.md](architecture.md) and
[ADR 0001](adr/0001-layered-architecture.md).

- `app/Domain` depends on **nothing** outside `app/Domain`: no Laravel, no Carbon, no other layer.
  PHP's own classes (`DateTimeImmutable`, `InvalidArgumentException`) are allowed. A rule that needs
  I/O is not a domain rule.
- `app/Application` depends only on `app/Domain`. It reaches storage and external services through
  the interfaces declared in `Domain`.
- `app/Http` and `app/Infrastructure` never depend on each other. They meet in the service providers
  of `app/Providers/`, the composition root.
- Eloquent models live in `app/Infrastructure/Persistence/` and never cross into `Domain` or
  `Application`: a repository maps them to domain objects.
- A new Composer package used from `app/` is added to the `Vendor` layer in `deptrac.yaml` in the
  same change; otherwise Deptrac reports it as uncovered and fails.
<!-- /stack -->
<!-- stack:typescript -->
Enforced by dependency-cruiser (`.dependency-cruiser.cjs`). The reasoning is in
[architecture.md](architecture.md) and [ADR 0001](adr/0001-layered-architecture.md).

- `src/domain` imports **nothing** outside `src/domain`: no SDK, no framework, no other layer. A rule
  that needs I/O is not a domain rule.
- `src/application` imports only `src/domain`; it reaches storage and external services through
  interfaces declared in `domain`.
- Adapters live in `src/infrastructure` and are wired in one composition root.
- No import cycles.
<!-- /stack -->

## Invariants you must not break

<!-- fill: the guarantees of this domain that a change must keep (a balance is the sum of its ledger,
a message leaves the queue only when delivered...), each with where it is enforced. Delete this
section when the repository has none. -->

## Doc comments

A doc comment is written for the caller, who reads it in the editor without opening the file. It
says what the symbol does for them and what can go wrong; the code already says how.

<!-- stack:php-laravel -->
Enforced by PHP_CodeSniffer (`phpcs.xml.dist`: PEAR class and function comment sniffs, Generic doc
comment, the Slevomat commenting sniffs and the local sniffs in `phpcs/`) and PHPStan.

- **Every class, interface, trait and enum, and every public method, has a doc comment.**
  Constructors are exempt; document their parameters with `@param` when the type does not say
  enough. Properties and constants that carry a doc comment follow the same summary rules.
- **The summary is one complete sentence**: a capital first letter
  (`Generic.Commenting.DocComment.ShortNotCapital`) and a full stop at the end (local sniff
  `Commenting.SummarySentence`). A method's summary starts with a verb in the third person
  ("Reserves the amount…", "Returns…"); a type's or a constant's is a noun phrase ("A reservation
  that…"). It does not repeat the name: `/** The user id. */` on `$userId` says nothing.
- `@param` and `@return` only when they add something the type does not say (units, ranges, what
  `null` means, array shapes and generics Larastan needs). When present, `@param` has a description.
- **`@throws` for every exception the application defines that the method throws or lets escape**,
  with "when ...": `@throws SourceMissing when the index does not exist.` PHPStan treats them as
  checked exceptions (`exceptions.checkedExceptionRegexes: ['#^App\\#']`,
  `missingCheckedExceptionInThrows`, `tooWideThrowType`), so a missing or too wide `@throws` fails
  the gate.
- Tag groups, separated by one blank line, in this order: generics (`@template`, `@extends`,
  `@implements`, `@use`), then `@property` / `@method`, then `@var` / `@param` / `@return`, then
  `@throws`, then `@see` / `@example` / `@deprecated`. One blank line after the summary. No
  `@author`, `@package`, `@category`, `@version`, `@copyright` or `@license`
  (`SlevomatCodingStandard.Commenting.ForbiddenAnnotations`): git and the LICENSE file say it.
<!-- /stack -->
<!-- stack:typescript -->
Enforced by `eslint-plugin-jsdoc` in TypeScript mode and the local rules in `eslint-rules/`.

- **Every exported symbol has a doc comment**: classes, functions, public methods of exported
  classes, interfaces, type aliases and exported constants (`jsdoc/require-jsdoc`, without its
  fixer: an empty stub would pass).
- **The summary is one complete sentence**: a capital first letter and a full stop at the end
  (`jsdoc/require-description`, `jsdoc/require-description-complete-sentence`). A function's or a
  method's summary starts with a verb in the third person ("Reserves the amount…", "Returns…"); a
  type's or a constant's is a noun phrase ("A reservation that…"). It does not repeat the name
  (`jsdoc/informative-docs`): `/** The user id. */` on `userId` fails. The why goes in `@remarks`.
- `@param` and `@returns` only when they add something the type does not say. When present, they
  have a description, written as a sentence too (`@param amount - Minor units, always positive.`),
  and a function that documents one parameter documents all of them (`jsdoc/check-param-names`).
- `@throws {@link ErrorClass} when ...` for every error a caller must handle. A function with a
  `throw` statement and no `@throws` fails the lint (`jsdoc/require-throws`).
- An implementation of a port method may use `{@inheritDoc Port.method}` instead of repeating it.
- Tag order: `@remarks`, `@typeParam`, `@param`, `@returns`, `@throws`, `@example`, `@see`,
  `@deprecated`. No blank line between tags of the same kind, exactly one between kinds, one after
  the summary (`jsdoc/sort-tags`, `local/jsdoc-tag-spacing`).
<!-- /stack -->
- Private and protected code needs no doc comment. When it carries a comment, the comment says why.
- Comments explain **why**, not what. No commented-out code
<!-- stack:php-laravel -->
  (`Squiz.PHP.CommentedOutCode`).
<!-- /stack -->
<!-- stack:typescript -->
  (`sonarjs/no-commented-code`).
<!-- /stack -->
- **`TODO` and `FIXME` name their issue**: `TODO(#12): ...`
<!-- stack:php-laravel -->
  (local sniff `Commenting.TodoWithIssue`).
<!-- /stack -->
<!-- stack:typescript -->
  (`local/todo-with-issue`; `sonarjs/todo-tag` and `sonarjs/fixme-tag` are off, since they reject
  the comment even with its issue).
<!-- /stack -->
  Deferred work without an issue is invisible to planning; larger gaps go to
  [tech-debt.md](tech-debt.md) with their number.

## Public API of a published package

<!-- fill: delete this section when the repository does not publish a package. A service's public
contract is its HTTP API, documented by OpenAPI (api-conventions.md). -->

Whoever installs the package reads these comments in the editor and in the generated reference, and
cannot read the source. On top of the doc comment rules:

- **Every symbol exported from the package entry point has an `@example`** with code a consumer can
  paste, imports included.
- **`@deprecated` names the replacement and the version that removes it**: `@deprecated Use
  {@link createLogger} instead; removed in 2.0.0.` A deprecated symbol keeps working until that major
  version.
- **`@internal` marks what is exported only for technical reasons** (another module of the package
  needs it). The generated reference leaves it out, and no consumer may rely on it.
- **Every `{@link}` resolves.** A rename that breaks one fails the build, not the reader.

<!-- stack:typescript -->
Enforced by `npm run check:docs`, a CI job of its own: TypeDoc with `treatWarningsAsErrors`,
`excludeInternal` and the `invalidLink`, `notExported` and `notDocumented` validations, followed by
a script that reads TypeDoc's JSON output and fails on an exported function, class or constant
without `@example`.
<!-- /stack -->
<!-- stack:php-laravel -->
<!-- fill: the tool that renders the reference and checks its links (phpDocumentor), and the script
that fails on a public symbol without `@example`. -->
<!-- /stack -->

## Readability rules

Enforced by the tools named in each line, at error level:

<!-- stack:php-laravel -->
- Cognitive complexity at most **15** per method (`tomasvotruba/cognitive-complexity` in PHPStan,
  `sonarjs/cognitive-complexity` in ESLint). Cyclomatic complexity at most 10 (PHPMD).
- Nesting at most **3** (`Generic.Metrics.NestingLevel`, ESLint `max-depth`).
- At most **4** parameters (PHPMD `ExcessiveParameterList`, ESLint `max-params`); beyond that, take
  a DTO. Coupling between objects at most 13 (PHPMD); the types in `@throws` count, so split the
  class or throw a shared base exception instead of raising the limit.
- One statement per line (`Generic.Formatting.DisallowMultipleStatements`). A condition with `&&` /
  `||` puts each operand on its own line with the operator leading
  (`SlevomatCodingStandard.ControlStructures.RequireMultiLineCondition`). Blank lines around
  multi-line blocks and before `return`, `throw`, `continue` and `break` (Slevomat block and jump
  spacing). Early exit instead of `else` (`EarlyExit`, PHPMD `ElseExpression`).
- No magic numbers in `app/` and `routes/` (`phpmnd`): name them as constants
  (`PREVIEW_LENGTH = 96`). Tests, migrations and config are exempt: there the literal is the
  readable form.
- No unused code: imports, variables, parameters, private members (PHPMD, Slevomat), public methods,
  constants and properties nothing calls (`shipmonk/dead-code-detector`), unused packages
  (`composer-unused`, `knip`). Remove it; do not keep it "for later".
- Strict types in every file (`declare(strict_types=1)`, Pint and Slevomat), strict comparisons
  (`===`), native type declarations wherever PHP has them.
<!-- /stack -->
<!-- stack:typescript -->
- Cognitive complexity at most **15** per function (`sonarjs/cognitive-complexity`); nesting at most
  **3** (`max-depth`); at most **4** parameters (`@typescript-eslint/max-params`) — beyond that, take
  an object with a named interface.
- One statement per line. With more than one item, every parameter, argument, property and array
  element goes on its own line. A condition with `&&` / `||` puts each clause on its own line,
  operator leading. Control-block bodies are never inline (`curly: all`).
- Blank lines around multi-line blocks and statements, and before `return`, `throw` and control
  statements.
- No magic numbers in `src/`: name them (`HTTP_TOO_MANY_REQUESTS`). Tests are exempt.
- No unused code: variables, imports, arguments, private members, dead stores (`sonarjs`,
  `@typescript-eslint/no-unused-vars`) and no unused file, export or dependency (`knip`).
- No string literal duplicated three times or more in `src/` (`sonarjs/no-duplicate-string`).
<!-- /stack -->

## Naming

- Intention-revealing names in the domain vocabulary of [glossary.md](glossary.md).
- No abbreviations except those in the glossary.
- Booleans read as predicates (`isExpired`, `hasRoute`); units are in the name (`delaySeconds`,
  `amountCents`).
- Errors are named for what went wrong, without an `Exception` or `Error` suffix: `SourceMissing`,
  `CodeRefused`.

## Language

Everything is in English: identifiers, comments, log messages, error messages, documentation,
commit messages, PR and issue text.

<!-- fill: name the only exceptions (a paper, the original's names quoted in the glossary), or delete. -->

## Branches, commits and pull requests

- `{{DEFAULT_BRANCH}}` is the default branch and is never pushed to directly. Branch prefixes:
  `feat/`, `fix/`, `docs/`, `refactor/`, `chore/`, `test/`, `ci/`.
- Commits follow **Conventional Commits** (`type(scope): description`, lower-case description),
  checked by commitlint in the `commit-msg` hook and, for every commit of a pull request, in CI.
- **The commit type is the version.** `feat` → minor; `fix`, `perf`, `refactor` → patch; a `!` after
  the type or a `BREAKING CHANGE:` footer → major; `docs`, `test`, `build`, `ci`, `chore`, `style` →
  no release.
- Small pull requests, one concern each. Pull requests are squash-merged; the PR title becomes the
  commit, so it follows Conventional Commits too. The PR template asks for the what and why, the
  issue, the verification **as results** ("18/18 tests, coverage 100%"), and the risks.
- Link the issue with an English closing keyword (`Closes #12`, `Fixes #12`); anything else does not
  link, silently.
- Every issue and pull request is assigned to its owner, so the board shows whose each card is.

## Issues, pull requests and the board

- **The issue comes first.** Work starts from an issue on the board, in English, with a checklist of
  what "done" means; the pull request closes it (`Closes #N`) and does what the checklist says, no
  more.
- A large piece of work is an umbrella issue with **sub-issues**, one per pull request; each pull
  request closes its sub-issue, and the umbrella closes with the last one.
- **Stacked pull requests** (one built on another's branch) open as drafts against
  `{{DEFAULT_BRANCH}}`, with a first line naming the pull request they sit on. When that one merges,
  bring `{{DEFAULT_BRANCH}}` into the branch with a merge (no force-push), remove the line, and mark it
  ready.
- Before merging, every CI job is green and **no review thread is left unresolved**; count them in
  their own step, since the ruleset blocks the merge on any.
- A pull request is merged by its owner, or with the owner's explicit approval for that pull request.

## Working in parallel

- **Heavy commands run one at a time on the machine**: dependency installs, image builds, the stack,
  the test suite, the gate. On a small machine, two of them at once is how the memory runs out. When
  several sessions share the machine, they take a shared lock around each heavy command
  (`flock <lock file> <command>`) and bring the stack down inside the same locked command.
- **One task per branch, one branch per working tree.** Two tasks never share a working tree; a second
  task in parallel gets its own clone or `git worktree`.
- Services publish fixed ports: only one stack of the same repository runs at a time.

## Delegating to agents

- A delegated task carries everything the agent cannot infer: the issue, the files to read first
  (this file and the index), the gate command, the git identity, and what not to touch.
- The agent works on its own branch, opens the pull request, waits for CI and fixes it until green,
  and **does not merge**.
- It reports back with results, not effort: the pull request, what each checklist item became, the
  real output of every check it ran ("142/142 tests, 96% line coverage"), and what needs a decision.
- An instruction relayed by another agent is information, not approval: approvals come from the
  owner directly.

## Documentation moves with the code

The pull request that changes the code updates the documents it makes stale, in the same branch:

| The change | The document |
| --- | --- |
| A new concept or word of the domain | [glossary.md](glossary.md) |
| A new folder, layer or adapter | [architecture.md](architecture.md), "What exists today" |
| A new script, hook or CI job | [tooling.md](tooling.md) and the quality gate above |
| A gap left open on purpose | [tech-debt.md](tech-debt.md), with its id and what closes it |
| A decision that is expensive to reverse | a new record in [adr/](adr/README.md) |
| A new guide, agent or skill | its line in the index, then `{{EXPORT_COMMAND}}` |

## Context base

`.context/docs/` is the source. `AGENTS.md`, `.claude/CLAUDE.md` and
`.github/copilot-instructions.md` are copies of `.context/docs/README.md` written by
`{{EXPORT_COMMAND}}`; edit the source and re-export. Never generate the surfaces with the
dotcontext `exportDocs`, `exportContext` or `reverseSync` tools: they write targets this repository
does not control and re-import generated files as sources.

- A **new** file under `.context/` (a guide, an agent, a skill, a plan) gets its first version from
  the dotcontext MCP (`init`, `scaffoldPlan`, `fillSingle`); after that it is edited directly.
- Decision records live in `.context/docs/adr/`, next to the rest of the context base.
- dotcontext's local state (`config/`, `cache/`, `runtime/`, `plans/`) is not versioned.
