# Security policy

## Reporting a vulnerability

Please do not open a public issue. Report it privately through GitHub's
[private vulnerability reporting](https://github.com/NicollasFrazao/.context/security/advisories/new)
with:

- what an attacker can do (for example: make `apply.mjs` write outside the target repository, or make
  the surface exporters read or overwrite a file they should not);
- the command or the files that reproduce it;
- the commit you tested.

You can expect an acknowledgement within a week. Fixes are released on `master` and credited in the
advisory unless you prefer otherwise.

## Supported versions

Only the latest commit on `master` is supported.

## Scope

In scope: `apply.mjs`, the surface exporters in `stacks/`, and any guidance in the templates that would
lead a repository to weaken its security (a rule that disables a check, a secret in a versioned file).

Out of scope: what a repository writes into the gaps the template leaves for it.
