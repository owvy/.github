# owvy

Small, strict TypeScript libraries. Each one does one thing, has zero or minimal dependencies, and ships typed ESM and CJS builds.

<!-- packages:start -->

| Repository | What it does | npm |
| --- | --- | --- |
| [**capsule**](https://github.com/owvy/capsule) | One tiny wrapper for error handling in TypeScript: handle the errors you name, rethrow the rest, typed fallbacks. Zero deps. | [![@owvy/capsule](https://img.shields.io/npm/v/@owvy/capsule?label=%40owvy%2Fcapsule&color=0b7)](https://www.npmjs.com/package/@owvy/capsule) |
| [**config**](https://github.com/owvy/config) | Shared strict TypeScript, ESLint and Prettier configs for owvy packages | [![@owvy/eslint-config](https://img.shields.io/npm/v/@owvy/eslint-config?label=%40owvy%2Feslint-config&color=0b7)](https://www.npmjs.com/package/@owvy/eslint-config)<br>[![@owvy/prettier-config](https://img.shields.io/npm/v/@owvy/prettier-config?label=%40owvy%2Fprettier-config&color=0b7)](https://www.npmjs.com/package/@owvy/prettier-config)<br>[![@owvy/tsconfig](https://img.shields.io/npm/v/@owvy/tsconfig?label=%40owvy%2Ftsconfig&color=0b7)](https://www.npmjs.com/package/@owvy/tsconfig) |
| [**zuko**](https://github.com/owvy/zuko) | Structured zustand stores for React: state, computed values and actions in one typed chain, with Provider and hooks included | [![@owvy/zuko](https://img.shields.io/npm/v/@owvy/zuko?label=%40owvy%2Fzuko&color=0b7)](https://www.npmjs.com/package/@owvy/zuko) |

<!-- packages:end -->

**Every package follows the same bar:**

- Strict TypeScript (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `isolatedDeclarations`) and type-aware ESLint, with no `any` in public types.
- CI on every PR: lint, typecheck, tests, build, [publint](https://publint.dev), [are-the-types-wrong](https://arethetypeswrong.github.io) and [knip](https://knip.dev).
- Releases from Conventional Commits with [release-please](https://github.com/googleapis/release-please), published to npm with provenance and no stored tokens.

<sub>The package list is generated from repositories tagged `owvy-package`.</sub>
