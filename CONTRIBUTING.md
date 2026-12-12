# Contributing to owvy

Thanks for helping. Every owvy repository works the same way.

## Workflow

1. Fork and create a branch.
2. `npm ci`, make your change, add or update tests.
3. Run the checks: `npm run lint && npm run typecheck && npm test`. CI runs the same checks plus build, publint, attw and knip.
4. Open a pull request. **The PR title must follow [Conventional Commits](https://www.conventionalcommits.org/)**, because PRs are squash-merged and the title becomes the commit that decides the next version:

| Title                                                             | Release                       |
| ----------------------------------------------------------------- | ----------------------------- |
| `fix: handle null status`                                         | patch                         |
| `feat: add timeout option`                                        | minor                         |
| `feat!: rename on() to match()`, or a `BREAKING CHANGE:` footer   | major (minor while below 1.0) |
| `docs:`, `test:`, `refactor:`, `ci:`, `build:`, `chore:`, `deps:` | no release                    |

Start the description with a lowercase letter.

## Code style

Shared configs from [owvy/config](https://github.com/owvy/config): strict TypeScript, type-aware ESLint, Prettier. `npm run lint -- --fix` and `npm run format` fix most issues.

## Releases

Maintainers merge the open "Release vX.Y.Z" pull request. That publishes to npm automatically.
