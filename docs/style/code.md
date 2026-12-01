# Code style

The rules every change follows, in any language. The same file ships in every project, so change it in all of them or not at all. Rules that only apply in one repo (its stack, scripts and paths) are in that repo's `AGENTS.md`.

## Language and names

- English for identifiers, file and folder names, comments, logs, error messages, API fields and database columns.
- Name a thing for what it holds or does: `examDuration`, not `data2`. No abbreviations a new reader would have to look up.
- Files are kebab-case. React and Svelte components are PascalCase. Dart files are snake_case, as Dart requires.
- A test sits next to the code it tests and takes its name (`seo.ts`, `seo.spec.ts`).

## Types and structure

- TypeScript is strict. No `any`; a `catch` binding is `unknown` or a narrower type. `tsc --noEmit` and the framework's own check are clean.
- Import through the repo's path alias (`@/…`), never long relative paths out of the source folder.
- Match the file you're in: its quotes, semicolons, import order and indentation (2 spaces unless the language says otherwise).
- Make the smallest change that delivers the result. Follow the repo's existing patterns before adding a helper, wrapper or layer. Duplication beats the wrong abstraction.
- Model state so invalid combinations can't exist: one source of truth per rule, types or parsing at the boundary.
- UI follows `ui.md`: components use role tokens, never raw colors or ramp steps.

## Tooling and dependencies

- Use the repo's package manager only (Bun where `bun.lock` exists). Never mix npm, yarn or pnpm in one repo.
- Never type a package or tool version from memory. Add a dependency with the package manager so it resolves the current one, and say why in the PR. Prefer the standard library and what the repo already has.
- A generated file is never edited by hand. Change its source and rerun the generator.
- A shipped database migration is never edited or renamed. Add a new one.

## Secrets and data

- Secrets come from the environment. Each repo keeps its env encrypted with SOPS and age (`.sops.yaml`, recipient in the maintainer's settings); only the encrypted file is committed, and decrypted files are ignored. Run commands with `sops exec-env <file> "<command>"` instead of writing a plaintext `.env`.
- Never log, commit or return a secret unmasked. Per-machine settings (local database URLs, ports) stay out of the shared encrypted file.
- Adding, renaming or removing an env var updates the encrypted file and the variable's entry in `AGENTS.md` in the same change.
- Test data is made up. No real names, emails, phone numbers or private content.

## Tests and proof

Proof scales with risk. Tests exist to catch breakage, not to show effort.

- High risk (payments, auth, permissions, migrations, data writes, concurrency): a regression test that fails before the change and passes after, plus an integration test on the real flow.
- Normal (a feature or bug in app code): one test of the user-visible behavior, or an extension of an existing one.
- Low risk (copy, styling, docs, config, a refactor covered by tests): the existing tests pass; no new tests.
- Every UI change: before and after screenshots of the same screen and steps, inspected and linked in the PR.
- Write tests from the user's point of view: what a person does and sees, not private helpers or call order.
- A flaky test unrelated to the change: rerun it once, then skip it with an issue link and carry on.

## Comments

- Say why, or name the rule or document the code follows. The code already says what.
- No commented-out code. A comment changes in the same commit as the code it describes.
