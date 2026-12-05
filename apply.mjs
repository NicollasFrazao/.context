#!/usr/bin/env node
/**
 * Applies this template to a repository: writes its `.context/` (docs, agents, skills) for one stack,
 * the stack's files outside `.context/`, the dotcontext block of `.gitignore`, and the agent surfaces.
 *
 * Usage: node apply.mjs --stack <php-laravel|typescript> --project "<Name>" [options] <repository>
 *
 * Options:
 *   --branch <name>   default branch named in the conventions (default: master)
 *   --gate <command>  the quality gate command (default: composer gate | npm run gate)
 *   --with <list>     optional files, comma-separated: api-conventions, data-flow, devops-specialist, database-specialist
 *   --force           overwrite files that already exist (default: keep them and report them)
 *   --dry-run         print what would be written, write nothing
 */
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATE_ROOT = dirname(fileURLToPath(import.meta.url));
const CONTEXT_FOLDERS = ['docs', 'agents', 'skills'];
const SURFACES = ['AGENTS.md', '.claude/CLAUDE.md', '.github/copilot-instructions.md'];
const GITIGNORE_MARKER = '.context/runtime/';

const STACKS = {
  'php-laravel': {
    gate: 'composer gate',
    exportCommand: 'php artisan context:export',
    checkCommand: 'php artisan context:check',
  },
  typescript: {
    gate: 'npm run gate',
    exportCommand: 'npm run export:context',
    checkCommand: 'npm run check:context',
  },
};

const OPTIONAL_FILES = {
  'api-conventions': 'docs/api-conventions.md',
  'data-flow': 'docs/data-flow.md',
  'devops-specialist': 'agents/devops-specialist.md',
  'database-specialist': 'agents/database-specialist.md',
};

/** Reads the command line into options; exits with the usage on a mistake. */
function parseArguments(argv) {
  const options = { branch: 'master', with: [], force: false, dryRun: false };
  const rest = [...argv];

  while (rest.length > 0) {
    const argument = rest.shift();

    if (argument === '--force') {
      options.force = true;
    } else if (argument === '--dry-run') {
      options.dryRun = true;
    } else if (argument === '--with') {
      options.with = (rest.shift() ?? '').split(',').filter(Boolean);
    } else if (argument.startsWith('--')) {
      options[argument.slice(2)] = rest.shift();
    } else {
      options.repository = argument;
    }
  }

  return options;
}

/** Stops with a message and the usage line. */
function fail(message) {
  console.error(`${message}\n\nUsage: node apply.mjs --stack <${Object.keys(STACKS).join('|')}> --project "<Name>" [--branch master] [--gate "<command>"] [--with api-conventions,data-flow,devops-specialist,database-specialist] [--force] [--dry-run] <repository>`);
  process.exit(1);
}

/** Checks the options and fills the stack's defaults. */
function validate(options) {
  const stack = STACKS[options.stack];

  if (stack === undefined) {
    fail(`Unknown or missing --stack "${options.stack ?? ''}".`);
  }

  if (!options.project) {
    fail('Missing --project.');
  }

  if (!options.repository || !existsSync(options.repository)) {
    fail(`The repository "${options.repository ?? ''}" does not exist.`);
  }

  const unknown = options.with.filter((name) => !(name in OPTIONAL_FILES));

  if (unknown.length > 0) {
    fail(`Unknown --with entries: ${unknown.join(', ')}.`);
  }

  return { ...options, ...stack, gate: options.gate ?? stack.gate, repository: resolve(options.repository) };
}

/** Every file under a folder, as paths relative to it. */
function filesUnder(folder) {
  return readdirSync(folder, { recursive: true })
    .map(String)
    .filter((path) => statSync(join(folder, path)).isFile());
}

/** Keeps the blocks of the chosen stack, drops the others, and removes the markers. */
function resolveStackBlocks(text, stack) {
  const lines = text.split('\n');
  const kept = [];
  let blockStack = null;

  for (const line of lines) {
    const opening = /^<!-- stack:([\w-]+) -->$/.exec(line.trim());

    if (opening) {
      blockStack = opening[1];
      continue;
    }

    if (line.trim() === '<!-- /stack -->') {
      blockStack = null;
      continue;
    }

    if (blockStack === null || blockStack === stack) {
      kept.push(line);
    }
  }

  return kept.join('\n');
}

/** Replaces the {{PLACEHOLDERS}} with the options. */
function fillPlaceholders(text, options) {
  const values = {
    PROJECT: options.project,
    DATE: new Date().toISOString().slice(0, 10),
    DEFAULT_BRANCH: options.branch,
    GATE_COMMAND: options.gate,
    EXPORT_COMMAND: options.exportCommand,
    CHECK_COMMAND: options.checkCommand,
  };

  return text.replaceAll(/\{\{([A-Z_]+)\}\}/g, (match, name) => values[name] ?? match);
}

/** Writes one file unless it exists (and --force is off); returns what happened. */
function writeFile(path, content, options) {
  if (existsSync(path) && !options.force) {
    return 'kept';
  }

  if (!options.dryRun) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }

  return 'written';
}

/** The template files of `.context/` for these options, optional ones included only on request. */
function contextFiles(options) {
  const excluded = Object.entries(OPTIONAL_FILES)
    .filter(([name]) => !options.with.includes(name))
    .map(([, path]) => path);

  return CONTEXT_FOLDERS.flatMap((folder) => filesUnder(join(TEMPLATE_ROOT, folder)).map((path) => join(folder, path)))
    .filter((path) => !excluded.includes(path));
}

/** Applies the template; returns the report lines. */
function apply(options) {
  const report = [];
  const render = (path) => fillPlaceholders(resolveStackBlocks(readFileSync(path, 'utf8'), options.stack), options);

  for (const path of contextFiles(options)) {
    const target = join(options.repository, '.context', path);
    report.push(`${writeFile(target, render(join(TEMPLATE_ROOT, path)), options)}  .context/${path}`);
  }

  const stackRoot = join(TEMPLATE_ROOT, 'stacks', options.stack);

  for (const path of filesUnder(stackRoot)) {
    const target = join(options.repository, path);
    report.push(`${writeFile(target, readFileSync(join(stackRoot, path), 'utf8'), options)}  ${path}`);
  }

  const index = render(join(TEMPLATE_ROOT, 'docs', 'README.md'));

  for (const surface of SURFACES) {
    report.push(`${writeFile(join(options.repository, surface), index, options)}  ${surface}`);
  }

  report.push(appendGitignore(options));

  return report;
}

/** Adds the dotcontext block to `.gitignore` unless it is there. */
function appendGitignore(options) {
  const path = join(options.repository, '.gitignore');
  const current = existsSync(path) ? readFileSync(path, 'utf8') : '';

  if (current.includes(GITIGNORE_MARKER)) {
    return 'kept  .gitignore (the dotcontext block is there)';
  }

  if (!options.dryRun) {
    const separator = current === '' || current.endsWith('\n') ? '' : '\n';
    appendFileSync(path, `${separator}\n${readFileSync(join(TEMPLATE_ROOT, 'stacks', 'common', 'gitignore'), 'utf8')}`);
  }

  return 'written  .gitignore (dotcontext block appended)';
}

const options = validate(parseArguments(process.argv.slice(2)));
const report = apply(options);

console.log(`${options.dryRun ? 'Dry run on' : 'Applied to'} ${options.repository} (nothing is committed):\n`);
console.log(report.join('\n'));
console.log(`
Next steps:
  1. Fill every "<!-- fill: ... -->" and set "status: filled" in its frontmatter
     (the dotcontext MCP lists them: context({ action: "listToFill" })).
  2. Wire the surface check: ${options.checkCommand}, as a CI job and in the gate.
  3. Run ${options.exportCommand} after editing .context/docs/README.md.`);
