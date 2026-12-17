# owvy/.github

Org-wide defaults for every owvy repository:

- [`profile/README.md`](./profile/README.md): the profile shown on [github.com/owvy](https://github.com/owvy). It only links to the org's repositories and npm scope, so it never needs updating when a package is added.
- `CONTRIBUTING.md`, `SECURITY.md`, issue and PR templates: used by every repo that doesn't define its own.
- **Reusable workflows** in [`.github/workflows`](./.github/workflows).

This repo checks its own formatting with the shared `@owvy/config` Prettier style (`npm run lint`, fix with `npm run format`), like every owvy package.

## Using the workflows in a package repo

Add three small files. Each calls the shared workflow, so improving CI here improves every repo.

```yaml
# .github/workflows/ci.yml
name: CI
on:
  push: { branches: [main] }
  pull_request:
permissions: { contents: read }
jobs:
  ci:
    uses: owvy/.github/.github/workflows/node-ci.yml@main
```

```yaml
# .github/workflows/pr-title.yml
name: PR title
on:
  pull_request:
    types: [opened, edited, reopened, synchronize]
permissions: {}
jobs:
  title:
    uses: owvy/.github/.github/workflows/pr-title.yml@main
```

```yaml
# .github/workflows/release.yml (the filename must be release.yml; npm trusted publishing checks it)
name: Release
on:
  push: { branches: [main] }
permissions: { contents: write, pull-requests: write, id-token: write }
jobs:
  release:
    uses: owvy/.github/.github/workflows/release.yml@main
```

Plus the release-please files. For a single package:

```json
// release-please-config.json
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "release-type": "node",
  "bump-minor-pre-major": true,
  "packages": { ".": {} }
}
```

```json
// .release-please-manifest.json (the current published version)
{ ".": "0.1.0" }
```

### `node-ci.yml` inputs

| Input           | Default        |                                                            |
| --------------- | -------------- | ---------------------------------------------------------- |
| `node-versions` | `["22", "24"]` | Test matrix                                                |
| `packages`      | `["."]`        | Package directories to check with publint (and attw)       |
| `attw`          | `true`         | Turn off for packages without JS/types (e.g. JSON configs) |
| `knip`          | `true`         | Unused files, exports and dependencies                     |

It runs whichever of these scripts exist: `lint`, `typecheck`, `test`, `build`, `test:dist`.

## Changelog for apps

Apps that use [`@owvy/ship`](https://github.com/owvy/ship) (changelog fragments, release media and Slack release posts) add one more caller. It checks each pull request's `changelog/pending/<number>.md` and media, and after a merge adds the fragments to `changelog/HISTORY.md` (`changelog build`) and commits the result. It runs the `@owvy/ship` the app's lockfile pins (`npm ci --ignore-scripts`), since `ship.config.ts` imports it.

```yaml
# .github/workflows/changelog.yml
name: Changelog
on:
  pull_request:
  push: { branches: [main], paths: [changelog/pending/**] }
  workflow_dispatch:
permissions: { contents: write, pull-requests: read }
jobs:
  changelog:
    uses: owvy/.github/.github/workflows/changelog.yml@main
    # with: { format: npx --yes prettier@3 --write changelog/HISTORY.md }
```

Input: `format` (a command run on the history after a build). The build pushes to the default branch, so a ruleset that requires pull requests there must let GitHub Actions bypass it.

### One-time setup per package

1. **npm:** the package's **Settings → Trusted Publisher → GitHub Actions**, with organization `owvy`, the repository, and workflow `release.yml`.
2. **GitHub repo Settings → General → Pull Requests:** allow **squash merging** only, with the default commit message set to **"Pull request title"**.
3. **GitHub repo Settings → Actions → General:** tick **"Allow GitHub Actions to create and approve pull requests"** (release-please opens the release PR).
