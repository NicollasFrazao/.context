# .context

A template for the `.context/` folder of a repository: the guides, agent playbooks and skills that
[dotcontext](https://github.com/vinilana/dotcontext) reads and serves to coding agents, already
shaped by a set of engineering conventions, for **PHP / Laravel** and **TypeScript** projects.

dotcontext scaffolds a `.context/` with generic files that each project then fills. This template is
what several projects ended up with after that: the same guides, the same normative conventions, the
same review and test playbooks, and a script that keeps `AGENTS.md`, `.claude/CLAUDE.md` and
`.github/copilot-instructions.md` in step with one source. Applying it gives a new repository that
shape on day one; what is specific to the project is left as marked gaps to fill.

## What is in it

| Path | What it holds |
| --- | --- |
| `docs/` | The guides. `README.md` is the index and the single source of the agent surfaces; `development-conventions.md` is the normative file (quality gate, layer rules, doc comments, public API docs for published packages, readability, commits, branches, language); `api-conventions.md`, optional, is the normative REST standard for repositories with an HTTP API; `adr/` holds the decision records, a template and ADR 0001 (layered architecture) |
| `agents/` | Playbooks: code reviewer, test writer, architect; devops and database specialists as options |
| `skills/` | Procedures: code review, commit message, test generation, context refresh |
| `stacks/php-laravel/` | The Artisan commands `context:export` / `context:check` and their Pest tests |
| `stacks/typescript/` | `scripts/check-context-surfaces.mjs` (`export:context` / `check:context`) and its Vitest tests |
| `stacks/common/gitignore` | The block that keeps dotcontext's local state out of git |
| `apply.mjs` | Applies the template to a repository |

Every file keeps dotcontext's frontmatter (`scaffoldVersion: "2.0.0"`), so `listToFill`, the agent
discovery and the skill registry work on it unchanged.

## Apply it

Requires Node.js 20 or later; the script has no dependencies.

```bash
git clone https://github.com/NicollasFrazao/.context.git /tmp/context-template
node /tmp/context-template/apply.mjs --stack typescript --project "My Service" path/to/repository
```

| Option | Default | Meaning |
| --- | --- | --- |
| `--stack` | (required) | `php-laravel` or `typescript` |
| `--project` | (required) | The project's name, used in the index and the records |
| `--branch` | `master` | The default branch the conventions name |
| `--gate` | `composer gate` / `npm run gate` | The command that runs every CI check locally |
| `--with` | none | Optional files: `api-conventions` (every repository with an HTTP API), `data-flow`, `devops-specialist`, `database-specialist` |
| `--force` | off | Overwrite files that exist; without it they are kept and reported |
| `--dry-run` | off | Report what would be written |

The script writes `.context/docs`, `.context/agents` and `.context/skills` with the stack's blocks
resolved and the placeholders filled, copies the stack's files to their paths, writes the three agent
surfaces as copies of the index, and appends the dotcontext block to `.gitignore`. It commits nothing.

Then:

1. **Fill the gaps.** Every `<!-- fill: ... -->` says what the project must write there; each file
   starts as `status: unfilled`, so dotcontext's `context({ action: "listToFill" })` lists them and
   `fillSingle` helps write them. Set `status: filled` when a file is done.
2. **Wire the surface check.**
   - PHP / Laravel: add `"check:context": "@php artisan context:check"` to `composer.json` and to the
     gate, and call `ScratchRepository::deleteAll()` in an `afterEach` of `tests/Pest.php`.
   - TypeScript: add `"check:context": "node scripts/check-context-surfaces.mjs"` and
     `"export:context": "node scripts/check-context-surfaces.mjs --write"` to `package.json`.
   - Add a `context` job to CI that runs it, and make it a required check.
3. **Never** regenerate the surfaces with dotcontext's `exportDocs`, `exportContext` or
   `reverseSync`: they write targets the repository does not control and re-import generated files
   as sources. Edit `.context/docs/README.md` and run the export command instead.

## The conventions it encodes

- **One source for the agents.** `.context/docs/README.md` is the index; the surfaces are byte-for-byte
  copies checked in CI; the rules live one hop away in `development-conventions.md`.
- **Rules as commands, enforced by tools.** Cognitive complexity ≤ 15, nesting ≤ 3, ≤ 4 parameters,
  no magic numbers, no unused code, a doc comment on every public symbol whose summary is a sentence
  that says more than the name, `TODO(#N)` only — each line names the linter rule that fails the
  build.
- **A local gate equal to CI.** One CI job per check, every one required by the branch ruleset.
- **Layers checked in CI.** The domain imports nothing; use cases import only the domain (Deptrac or
  dependency-cruiser).
- **Conventional Commits decide the version**, squash merges, English closing keywords, small PRs
  whose verification is stated as results.
- **Decision records next to the context** in `.context/docs/adr/`.
- **A new context file starts from dotcontext**, then is edited by hand.
- **Process as well as code.** The issue comes first, stacked pull requests are drafts until their
  base merges, heavy commands run one at a time, delegated agents report results and never merge,
  and documentation moves in the same pull request as the code.

## Keep a project in step

The template moves on; a project applied earlier does not follow on its own. Re-run with `--dry-run`
to see which files differ, and port the changes you want by hand: the project's files hold its own
content, so `--force` would erase it.

## Develop

Changes go through pull requests; CI runs `syntax` (`npm run check:syntax`), `test` (`npm test`:
`apply.mjs` on both stacks, with no placeholder left and the repository's own files kept) and
`commitlint` (Conventional Commits on every commit of the pull request). Node.js 22 or later; the
tests use `node:test` and need no install.

## Security

Report a vulnerability privately; see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
