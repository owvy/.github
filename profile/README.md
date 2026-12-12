# owvy

Small, strict TypeScript libraries. Each one does one thing, has zero or minimal dependencies, and ships typed ESM and CJS builds.

| Package                                                                                                                                                                                                                                                                       | What it does                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [**zuko**](https://github.com/owvy/zuko) · [`@owvy/zuko`](https://www.npmjs.com/package/@owvy/zuko)                                                                                                                                                                           | Structured zustand stores for React: state, computed values and actions in one typed chain, with Provider and hooks included. |
| [**capsule**](https://github.com/owvy/capsule) · `@owvy/capsule`                                                                                                                                                                                                              | One tiny wrapper for error handling: handle the errors you name, rethrow the rest, typed fallbacks.                           |
| [**config**](https://github.com/owvy/config) · [`@owvy/eslint-config`](https://www.npmjs.com/package/@owvy/eslint-config) · [`@owvy/tsconfig`](https://www.npmjs.com/package/@owvy/tsconfig) · [`@owvy/prettier-config`](https://www.npmjs.com/package/@owvy/prettier-config) | The strict TypeScript, ESLint and Prettier setup every owvy package uses.                                                     |

**Every package follows the same bar:**

- Strict TypeScript (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `isolatedDeclarations`) and type-aware ESLint, with no `any` in public types.
- CI on every PR: lint, typecheck, tests, build, [publint](https://publint.dev), [are-the-types-wrong](https://arethetypeswrong.github.io) and [knip](https://knip.dev).
- Releases from Conventional Commits with [release-please](https://github.com/googleapis/release-please), published to npm with provenance and no stored tokens.
