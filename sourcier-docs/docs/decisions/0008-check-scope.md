# ADR 0008: `tsconfig.json` restates `include`/`exclude`

**Status:** Accepted
**Date:** 2026-12-23

## Context

`tsconfig.json` extended `@elcoosp/docs-toolkit/tsconfig.base.json` and
declared nothing else:

```json
{ "extends": "@elcoosp/docs-toolkit/tsconfig.base.json" }
```

TypeScript resolves `include`/`exclude` inherited from an extended config
relative to the file that declares them — here
`node_modules/@elcoosp/docs-toolkit/tsconfig.base.json`. The project's
`**/*` therefore matched `node_modules/@elcoosp/docs-toolkit/**/*`, and
`astro check` reported 65 files, all of them the toolkit's own sources,
while never looking at a single file of this site. It failed with 76 errors
(`ts(7031)`, `ts(2345)`, `ts(2322)` …) inside `Search.astro` and
`PageActions.astro`, none of which this repository can fix, and it would
have reported "0 errors" over an empty project if the dependency happened to
be clean. Either way the gate was measuring the wrong tree.

## Decision

Restate both fields in the site's own `tsconfig.json`, where paths resolve
against the site root:

```json
{
  "extends": "@elcoosp/docs-toolkit/tsconfig.base.json",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", "node_modules"]
}
```

`compilerOptions` (strict Astro preset, `skipLibCheck`, MDX checking) still
comes from the toolkit.

## Consequences

- `astro check` reports 5 files — this site's own sources — with 0 errors,
  0 warnings, 0 hints.
- Dependency sources are no longer type-checked by this repo's gate; they are
  the toolkit's own CI's responsibility.
- The same trap applies to any future `extends` of a shared config: re-declare
  `include`/`exclude` rather than inheriting them.
