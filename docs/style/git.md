# Git, pull requests and merging

How changes are named, checked and merged. The same file ships in every project, so change it in all of them or not at all. The local gate command for each repo is in its `AGENTS.md`.

## No hosted CI

GitHub Actions stays off in every repo to save cost, and no self-hosted runner is kept on. The local gate is the only gate, so it runs on the exact commit that merges.

The local gate is the repo's full check: type check, build and the full test suite (for naufaldi.com, `bun run build` plus its `bun test` suites).

## Branches

- Branch from the latest `main`. Name it `type/short-name`: `fix/sticky-reading-toc`, `feat/blog-editorial-masonry`. The type is a commit type below.
- Work in a git worktree of the project folder, so `main` stays clean.
- Never push to `main` directly, and never force push `main`.
- Rebasing a feature branch rewrites it; push it with `--force-with-lease`, never plain `--force`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org): `type(scope): description`.

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `chore`, `revert`.
- The scope is the area: `writing`, `community`, `reading`, `content`. Leave it out when the change spans areas.
- The description is imperative, lowercase and has no period: `fix(reading): keep sticky desktop contents inside the main scroller`.
- The body says what changed for the reader and why, wrapped at 72 characters, then `Fixes #93` or `Refs #105` for its issues.
- Credit an agent or contributor with a `Co-Authored-By:` trailer.
- One logical change per commit, and the gate passes at every commit. A refactor lands before the behavior change it enables.

## Pull requests

- One PR per issue or tightly related set of issues. The title is the main commit's subject.
- The body has: what changed and why, how it was checked (the commands and what they printed), and before and after screenshots for anything visible.
- Record product and engineering decisions, with their reason, in the PR or issue. A visual decision also gets a dated entry in `DESIGN.md`.
- Note any gap in proof in the PR instead of adding test-only work to close it.

## Merging

1. Rebase the branch on the latest `main`.
2. Run the full local gate on that exact commit. It must pass.
3. If `main` moves before the merge, rebase again. Rerun the full gate only when the new `main` commits touch the same packages or areas; otherwise rerun the affected tests.
4. Merge the PR, post the status on the issue, and remove the worktree.

## Deploys

A merge is not a deploy. Deploys, production data changes, spending money and anything sent outside the team need the maintainer's explicit yes, every time.
