# AGENTS.md: TypeScript rules for AI coding agents

This file is the condensed form of [TypeScriptCodingGuidelines.md](TypeScriptCodingGuidelines.md), written to be loaded into an agent's context.
Copy it into any TypeScript repository (or reference it from your own `AGENTS.md` / `CLAUDE.md`). Rule IDs link back to the full rationale and examples.
Precedence: project config > project conventions > surrounding code > this file.

## Definition of done (AGENT-1)

1. `npx tsc --noEmit`: zero errors.
2. The project's linter: zero errors.
3. The tests covering the change pass. Bug fixes add a test that failed before.
4. Report the commands you ran and what they printed. If anything failed or was not run, say so. Never claim success you did not observe.

## Never, to get to green (AGENT-2, TOOL-2)

`any` · `as any` · `as unknown as T` · non-null `!` · `@ts-ignore` · `@ts-nocheck` · `@ts-expect-error` outside tests · `eslint-disable` · weakening `tsconfig` or lint rules · skipping, deleting or loosening tests.
If one seems necessary, stop and ask, with the reason.

## How to work

- Read the neighboring code first and match its patterns (AGENT-4).
- Change only what the task requires: no drive-by refactors or reformatting (AGENT-5).
- Verify every API, option and package export in `node_modules` before using it. Add no dependencies without asking (AGENT-6).
- Fix type errors at their source. Read the full error elaboration (AGENT-3).
- If intent is ambiguous, keep the current behavior and ask. Call out any behavior change (AGENT-9).
- Cite rule IDs in reviews, PRs and commits: "per FLOW-4" (AGENT-8).
- No narrating comments, placeholder code or redundant annotations (AGENT-7).

## Language rules

**Types**
- `unknown`, not `any`; narrow before use (TYPE-2). Lowercase primitives only (TYPE-1).
- No `Function`, `{}`, `object` as types (TYPE-5). No floating point for money; keep 64-bit IDs as `string`/`bigint` (TYPE-6).
- Prefer `undefined` with `?:`; use `null` only at external boundaries (TYPE-4).
- `type` for data; `interface` for contracts you extend or implement (MODEL-1).
- Discriminated unions over optional-field bags (MODEL-2). Exhaustive switches: `default: x satisfies never` (MODEL-3).
- No `enum`: use literal unions or `as const` objects (MODEL-4). No namespaces, no parameter properties (TOOL-3, CLASS-3).
- `readonly` data and `readonly T[]` parameters by default (MODEL-5). Brand IDs that must not mix (MODEL-6).
- Derive types (`typeof`, `keyof`, `Pick`) instead of duplicating them (MODEL-7). Keep type-level code simple (MODEL-9).

**Assertions and data**
- `as` doesn't convert anything; use `String()`, `Number()` + `Number.isFinite` (ASSERT-1, ASSERT-6).
- Narrow instead of asserting; never `<T>x` (ASSERT-2, ASSERT-3). Never `!` (ASSERT-4).
- Validate all external data (JSON, HTTP, env, storage, LLM/tool output) once at the boundary with a schema or type guard (ASSERT-5).
- Use `satisfies` to check literals without widening (DECL-4).

**Code**
- `const` > `let`; never `var` (DECL-1). Annotate exports and boundaries; infer locals (DECL-2, FN-1).
- `===` only (FLOW-1). Early returns; ≤ 2 levels of nesting (FLOW-2). No nested ternaries (FLOW-3).
- `??` for defaults, not `||` (FLOW-4). Boolean conditions only (FLOW-5). No `for…in` on arrays (FLOW-7).
- At most 3 positional parameters; otherwise use an options object (FN-2). Don't mutate arguments (FN-3).
- Generics only when the parameter appears twice; use `const` type params and `NoInfer` (FN-4).
- Throw only `Error`s, with `{ cause }` (ERR-1). Caught values are `unknown` (ERR-2). Expected failures go in a `Result` union (ERR-3). Never use an empty `catch` (ERR-4).
- No floating promises (ASYNC-1). Use `Promise.all` for independent work (ASYNC-3). Accept an `AbortSignal` (ASYNC-4). Use `using` for resources (ASYNC-5).
- ES modules, named exports, `import type` (MOD-1, MOD-2, MOD-3). Use `#/` subpath imports, not `baseUrl` (MOD-4). Use real extensions under `nodenext` (MOD-5). No barrels in apps or import-time side effects (MOD-6, MOD-7).
- Prefer functions and data over classes. Use `#private`, `override`, and composition (CLASS-1, CLASS-2, CLASS-4, CLASS-5).
- Prefer the modern standard library: `toSorted`, `Object.groupBy`, Set methods, iterator helpers, `structuredClone`, `Temporal` (DATA-1, DATA-2, DATA-4).
- Never concatenate untrusted input into SQL, HTML, shell commands or `eval` (SEC-1). No secrets in source (SEC-2). Don't merge untrusted objects (SEC-3).

## Naming (NAME-1 … NAME-5)

camelCase for values and functions, PascalCase for types and classes, UPPER_SNAKE only for real module-level constants, kebab-case for files.
No `I`/`T` prefixes. Booleans start with `is`/`has`/`can`/`should`. Include units in names (`timeoutMs`). Treat acronyms as words (`HttpClient`).

## Toolchain (TOOL-1 … TOOL-8)

TypeScript 7 `tsc` for type-checking; the TypeScript 6.0 API for typescript-eslint. `strict` plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `verbatimModuleSyntax`, `erasableSyntaxOnly`.
Reference configs: [config/tsconfig.base.json](config/tsconfig.base.json), [config/eslint.config.mjs](config/eslint.config.mjs).
