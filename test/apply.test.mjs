import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const APPLY = join(dirname(fileURLToPath(import.meta.url)), '..', 'apply.mjs');
const SURFACES = ['AGENTS.md', '.claude/CLAUDE.md', '.github/copilot-instructions.md'];
const LEFTOVERS = ['{{', '<!-- stack:', '<!-- /stack -->'];
const STACK_FILES = {
  'php-laravel': ['app/Console/Context/ContextSurfaces.php', 'tests/Support/ScratchRepository.php'],
  typescript: ['scripts/check-context-surfaces.mjs', 'scripts/context-surfaces.mjs'],
};
const OPTIONAL_FILES = ['.context/docs/api-conventions.md', '.context/docs/data-flow.md', '.context/agents/devops-specialist.md', '.context/agents/database-specialist.md'];

const scratch = [];

after(() => {
  for (const folder of scratch) {
    rmSync(folder, { recursive: true, force: true });
  }
});

/** A new empty repository folder with a `.gitignore` of its own. */
function emptyRepository() {
  const folder = mkdtempSync(join(tmpdir(), 'context-template-'));
  scratch.push(folder);
  writeFileSync(join(folder, '.gitignore'), 'node_modules/\n');

  return folder;
}

/** Runs apply.mjs with the arguments; returns its exit code and output. */
function apply(...args) {
  const result = spawnSync(process.execPath, [APPLY, ...args], { encoding: 'utf8' });

  return { status: result.status, output: result.stdout + result.stderr };
}

/** Every file under a folder, as paths relative to it. */
function filesUnder(folder) {
  return readdirSync(folder, { recursive: true })
    .map(String)
    .filter((path) => statSync(join(folder, path)).isFile());
}

/** Tells whether a path exists under the repository. */
function exists(repository, path) {
  try {
    statSync(join(repository, path));

    return true;
  } catch {
    return false;
  }
}

for (const stack of Object.keys(STACK_FILES)) {
  describe(`apply --stack ${stack}`, () => {
    const repository = emptyRepository();
    const first = apply('--stack', stack, '--project', 'Demo', repository);

    it('succeeds', () => {
      assert.equal(first.status, 0, first.output);
    });

    it('leaves no placeholder and no block of another stack', () => {
      for (const path of filesUnder(join(repository, '.context'))) {
        const text = readFileSync(join(repository, '.context', path), 'utf8');

        for (const leftover of LEFTOVERS) {
          assert.ok(!text.includes(leftover), `${path} still holds "${leftover}"`);
        }
      }
    });

    it('names the project in the index', () => {
      assert.match(readFileSync(join(repository, '.context/docs/README.md'), 'utf8'), /^# Demo: context index/);
    });

    it('writes the agent surfaces as copies of the index', () => {
      const index = readFileSync(join(repository, '.context/docs/README.md'), 'utf8');

      for (const surface of SURFACES) {
        assert.equal(readFileSync(join(repository, surface), 'utf8'), index, surface);
      }
    });

    it('copies the stack files', () => {
      for (const path of STACK_FILES[stack]) {
        assert.ok(exists(repository, path), path);
      }
    });

    it('leaves the optional files out unless asked', () => {
      for (const path of OPTIONAL_FILES) {
        assert.ok(!exists(repository, path), path);
      }
    });

    it('appends the dotcontext block to .gitignore once', () => {
      apply('--stack', stack, '--project', 'Demo', repository);
      const gitignore = readFileSync(join(repository, '.gitignore'), 'utf8');

      assert.ok(gitignore.startsWith('node_modules/\n'));
      assert.equal(gitignore.split('.context/runtime/').length - 1, 1);
    });

    it('keeps a file the repository changed, unless --force', () => {
      const conventions = join(repository, '.context/docs/development-conventions.md');
      writeFileSync(conventions, 'our own\n');

      apply('--stack', stack, '--project', 'Demo', repository);
      assert.equal(readFileSync(conventions, 'utf8'), 'our own\n');

      apply('--stack', stack, '--project', 'Demo', '--force', repository);
      assert.notEqual(readFileSync(conventions, 'utf8'), 'our own\n');
    });
  });
}

describe('apply options', () => {
  it('adds the optional files named by --with', () => {
    const repository = emptyRepository();
    const result = apply('--stack', 'typescript', '--project', 'Demo', '--with', 'api-conventions,data-flow,devops-specialist,database-specialist', repository);

    assert.equal(result.status, 0, result.output);

    for (const path of OPTIONAL_FILES) {
      assert.ok(exists(repository, path), path);
    }
  });

  it('writes nothing on --dry-run', () => {
    const repository = emptyRepository();
    const result = apply('--stack', 'typescript', '--project', 'Demo', '--dry-run', repository);

    assert.equal(result.status, 0, result.output);
    assert.ok(!exists(repository, '.context'));
    assert.equal(readFileSync(join(repository, '.gitignore'), 'utf8'), 'node_modules/\n');
  });

  it('refuses an unknown stack, a missing project and an unknown --with', () => {
    const repository = emptyRepository();

    assert.equal(apply('--stack', 'cobol', '--project', 'Demo', repository).status, 1);
    assert.equal(apply('--stack', 'typescript', repository).status, 1);
    assert.equal(apply('--stack', 'typescript', '--project', 'Demo', '--with', 'frontend', repository).status, 1);
    assert.ok(!exists(repository, '.context'));
  });
});
