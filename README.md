# owvy/.github

Org-wide defaults for every owvy repository:

- [`profile/README.md`](./profile/README.md): the profile shown on [github.com/owvy](https://github.com/owvy). It only links to the org's repositories and npm scope, so it never needs updating when a package is added.
- `CONTRIBUTING.md`, `SECURITY.md`, issue and PR templates: used by every repo that doesn't define its own.
- **Reusable workflows** in [`.github/workflows`](./.github/workflows).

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

### One-time setup per package

1. **npm:** the package's **Settings → Trusted Publisher → GitHub Actions**, with organization `owvy`, the repository, and workflow `release.yml`.
2. **GitHub repo Settings → General → Pull Requests:** allow **squash merging** only, with the default commit message set to **"Pull request title"**.
3. **GitHub repo Settings → Actions → General:** tick **"Allow GitHub Actions to create and approve pull requests"** (release-please opens the release PR).
