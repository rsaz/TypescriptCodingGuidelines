# TypeScript Coding Guidelines

**Edition 2026.12** · Targets TypeScript **7.0** (native compiler) with **6.0** as the bridge release · Last reviewed December 13, 2026

Editors: [Richard Zampieri](https://github.com/rsaz) · [You? See CONTRIBUTING](CONTRIBUTING.md)

> One rulebook for two kinds of readers: **people** who want to know *why*, and **AI coding agents** that need rules they can apply, check and cite.

---

## Contents

- [How to use this document](#how-to-use-this-document)
- [TOOL: Toolchain and compiler](#tool-toolchain-and-compiler)
- [NAME: Naming](#name-naming)
- [DECL: Declarations](#decl-declarations)
- [TYPE: Built-in types](#type-built-in-types)
- [MODEL: Modeling data](#model-modeling-data)
- [ASSERT: Assertions, validation and conversion](#assert-assertions-validation-and-conversion)
- [FLOW: Control flow](#flow-control-flow)
- [FN: Functions](#fn-functions)
- [ERR: Errors](#err-errors)
- [ASYNC: Asynchronous code](#async-asynchronous-code)
- [MOD: Modules](#mod-modules)
- [CLASS: Classes](#class-classes)
- [DATA: The modern standard library](#data-the-modern-standard-library)
- [SEC: Security](#sec-security)
- [DOC: Comments, docs and tests](#doc-comments-docs-and-tests)
- [AGENT: Working agreement for AI agents](#agent-working-agreement-for-ai-agents)
- [Appendix A: Reference tsconfig.json](#appendix-a-reference-tsconfigjson)
- [Appendix B: Reference ESLint config](#appendix-b-reference-eslint-config)
- [Appendix C: What changed since the 2021 edition](#appendix-c-what-changed-since-the-2021-edition)

---

## How to use this document

### Rule format

Every rule has a stable **ID** (`TYPE-2`), a **level**, and where possible the **tool that enforces it**. Use the IDs in code review, commit messages and agent instructions: "fails ASSERT-4", "see MODEL-2".

| Level      | Meaning                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------- |
| **MUST**   | Required. Break it only with a written justification next to the code.                     |
| **SHOULD** | The default. Deviate when you have a concrete reason, and say what it is.                  |
| **MAY**    | A good option. Use your judgment.                                                          |

When this document conflicts with a project, the order of precedence is:

1. The project's compiler and linter configuration (machines win arguments).
2. The project's own written conventions (`AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`).
3. The patterns already established in the surrounding code.
4. This document.

### Every example compiles

Code blocks marked `ts` are extracted and type-checked by `npm run check` against the [reference tsconfig](#appendix-a-reference-tsconfigjson) with TypeScript 7. A line that *should* fail carries `// @ts-expect-error`, so the compiler proves the "don't" example is really an error. If you change an example, run the check.

### For AI agents

Load [`AGENTS.md`](AGENTS.md) into your context: it is the condensed, imperative form of this document. Come back here for rationale and examples. The [AGENT](#agent-working-agreement-for-ai-agents) section is the working agreement you are held to.

---

## TOOL: Toolchain and compiler

### TOOL-1: Turn on `strict` and the extra strictness flags
> **MUST** · Enforced by: `tsconfig.json`

`strict` is on by default since TypeScript 6.0. Keep it on, and add the flags that `strict` does not include:

| Flag                                 | What it catches                                                        |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `noUncheckedIndexedAccess`           | `arr[i]` and `record[key]` may be `undefined`                          |
| `exactOptionalPropertyTypes`         | `{ a?: string }` no longer accepts `{ a: undefined }`                  |
| `noImplicitOverride`                 | Overriding a method without `override`                                 |
| `noImplicitReturns`                  | Code paths that forget to return                                       |
| `noFallthroughCasesInSwitch`         | Accidental `case` fallthrough                                          |
| `noPropertyAccessFromIndexSignature` | `obj.typo` silently hitting an index signature                         |

**Why:** each one turns a common runtime bug into a compile error for almost no cost.

```ts
const scores: number[] = [10, 20];
const first = scores[0]; // number | undefined, because of noUncheckedIndexedAccess

// @ts-expect-error: 'first' is possibly 'undefined'
const doubled: number = first * 2;

const safe = (scores[0] ?? 0) * 2; // OK
```

### TOOL-2: Never weaken the compiler to make an error disappear
> **MUST** · Enforced by: code review, AGENT-2

Do not turn off a flag, add `skipLibCheck` to hide a real error, widen `include`/`exclude`, or downgrade a lint rule because one file fails. Fix the code. If the configuration is genuinely wrong, change it in its own commit with a reason.

### TOOL-3: Write erasable TypeScript
> **SHOULD** · Enforced by: `"erasableSyntaxOnly": true`

Use only syntax that disappears when types are removed. No `enum`, no `namespace` with values, no constructor parameter properties, no `import x = require()`.

**Why:** Node.js (22.18+ and 24+), Deno, Bun and every modern bundler run TypeScript by *stripping* types, without a compiler. Erasable code runs unchanged in all of them, and what you read is what executes.

```ts
// @ts-expect-error: enums emit runtime code and are not erasable
enum Color { Red, Green }

// Do: a union plus an `as const` object (see MODEL-4)
const COLOR = { red: "red", green: "green" } as const;
type Color2 = (typeof COLOR)[keyof typeof COLOR]; // "red" | "green"
```

### TOOL-4: Use `verbatimModuleSyntax`
> **MUST** · Enforced by: `"verbatimModuleSyntax": true`

Imports and exports are emitted exactly as written. Type-only imports must say so (`import type`), so a type stripper knows to drop them.

### TOOL-5: Type-check with TypeScript 7; keep 6.0 where tools need the API
> **SHOULD** · Enforced by: `package.json`

TypeScript 7.0 (July 2026) is the native port of the compiler, about 10× faster on full builds. Install it with `npm i -D typescript` and run `npx tsc --noEmit`.

TypeScript 7.0 ships **no programmatic API**. A new one is planned for 7.1. Tools that call the compiler API, such as typescript-eslint and Vue/Svelte/Astro/Angular template checkers, still need 6.0. Run both side by side:

```jsonc
// package.json
"devDependencies": {
  "@typescript/native": "npm:typescript@^7.0.2",          // tsc 7: type-check in CI
  "typescript": "npm:@typescript/typescript6@^6.0.2"      // 6.0 API for typescript-eslint
}
```

If you are on 5.x, upgrade to 6.0 first and fix every deprecation warning without `ignoreDeprecations`. The deprecations (`baseUrl`, `moduleResolution: node10`, `target: es5`, `outFile`, `module` namespaces, import `asserts`, and others) are hard errors in 7.0.

### TOOL-6: Lint with type information
> **MUST** · Enforced by: [Appendix B](#appendix-b-reference-eslint-config)

Use `typescript-eslint` with the `strictTypeChecked` and `stylisticTypeChecked` presets. Type-aware rules catch what the compiler doesn't, such as floating promises, unsafe `any` flow and unnecessary conditions.

### TOOL-7: Let a formatter own formatting
> **SHOULD** · Enforced by: Prettier, Biome or dprint

Do not hand-format code or review whitespace. Pick one formatter, commit its config, and run it on save and in CI. Indentation, quotes and semicolons are not covered by this document.

### TOOL-8: Use `isolatedDeclarations` for published libraries
> **MAY** · Enforced by: `"isolatedDeclarations": true`

This requires explicit types on everything exported, so `.d.ts` files can be generated per file, in parallel, without type-checking. It's worth it for libraries and large monorepos; for applications it is optional.

---

## NAME: Naming

### NAME-1: Follow the casing table
> **MUST** · Enforced by: `@typescript-eslint/naming-convention`

| Kind                                      | Convention          | Example                                 |
| ----------------------------------------- | ------------------- | --------------------------------------- |
| Variable, parameter, property             | camelCase           | `firstName`, `retryCount`               |
| Function, method                          | camelCase, verb     | `loadUser()`, `formatPrice()`           |
| Class, interface, type alias              | PascalCase, noun    | `UserRepository`, `PaymentMethod`       |
| Type parameter                            | PascalCase          | `T`, `TItem`, `Key`                     |
| Module-level constant (fixed config value) | UPPER_SNAKE_CASE    | `MAX_RETRIES`, `DEFAULT_TIMEOUT_MS`     |
| `as const` lookup object                  | UPPER_SNAKE_CASE    | `HTTP_STATUS.notFound`                  |
| Boolean                                   | `is`/`has`/`can`/`should` prefix | `isActive`, `hasAccess`    |
| File and folder                           | kebab-case          | `user-repository.ts`                    |

### NAME-2: No `I` or `T` prefixes, no Hungarian notation
> **MUST** · Enforced by: `@typescript-eslint/naming-convention`

Write `interface User`, not `IUser`, and `type Props`, not `TProps`. The type system already knows what kind of thing a name is. A prefix leaks implementation detail into every use site, and you have to rename everything when an interface becomes a type alias.

### NAME-3: Use UPPER_SNAKE_CASE only for real constants
> **SHOULD**

`const` means the binding can't be reassigned. It doesn't make the value a constant. Use UPPER_SNAKE_CASE only for module-level, hard-coded values that never change for the life of the program.

```ts
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // a real constant

function sum(values: readonly number[]): number {
  const total = values.reduce((acc, v) => acc + v, 0); // a plain local: camelCase
  return total;
}
```

### NAME-4: Name by meaning, with units
> **SHOULD**

Write `timeoutMs` instead of `timeout`, `priceCents` instead of `price`, and `userIds` instead of `list`. Treat acronyms as words: `HttpClient`, `parseJson`, `userId`, not `HTTPClient` or `parseJSON`. Long names are fine when the scope is large; short names (`i`, `x`) are fine when the scope is a single line.

### NAME-5: Give type parameters descriptive names when there is more than one
> **SHOULD**

`T` is fine for a single, obvious parameter. When there are several, or when the meaning matters, use `TKey`/`TValue` or `Input`/`Output`.

---

## DECL: Declarations

### DECL-1: Use `const` by default and `let` only when you reassign; never `var`
> **MUST** · Enforced by: `prefer-const`, `no-var`

`var` is function-scoped and hoisted, which causes surprises in loops and blocks. `const` tells the reader "this binding will not change", so there is one less thing to track.

```ts
const limit = 3;
let attempts = 0;
while (attempts < limit) {
  attempts += 1;
}

{
  const scoped = "only inside this block";
  console.log(scoped);
}
// @ts-expect-error: block-scoped, so it doesn't exist here
console.log(scoped);
```

### DECL-2: Annotate boundaries and infer the rest
> **SHOULD** · Enforced by: `@typescript-eslint/no-inferrable-types`, `explicit-module-boundary-types`

Annotate exported functions, public methods, the shape of empty collections, and `let` declared without a value. Let inference handle locals initialized from a value. Redundant annotations add noise, drift out of date, and can *widen* types by accident.

```ts
// Don't
const retries: number = 3;
const names: string[] = ["a", "b"];

// Do
const retries2 = 3;
const names2 = ["a", "b"];
const pending: string[] = []; // an empty collection needs a type
export function parsePort(raw: string): number { // a boundary: annotated
  return Number.parseInt(raw, 10);
}
```

### DECL-3: Don't initialize with dummy values to satisfy the compiler
> **SHOULD**

TypeScript tracks definite assignment through control flow. A placeholder like `let name = ""` hides the case where it is never set.

```ts
declare const role: "admin" | "guest";

let greeting: string; // assigned on every path below; the compiler verifies it
if (role === "admin") {
  greeting = "Welcome back, admin";
} else {
  greeting = "Hello";
}
console.log(greeting);
```

### DECL-4: Use `satisfies` to check a value without widening it
> **SHOULD**

An annotation (`: Type`) replaces the value's inferred type with the declared one. `satisfies Type` checks the value against the type but *keeps* the precise inferred type.

```ts
type Route = { path: string; auth: boolean };

const ROUTES = {
  home: { path: "/", auth: false },
  settings: { path: "/settings", auth: true },
} satisfies Record<string, Route>;

ROUTES.settings.path; // OK: the key is known
// @ts-expect-error: 'profile' does not exist, so the typo is caught
ROUTES.profile;
```

---

## TYPE: Built-in types

### TYPE-1: Use lowercase primitive types, never boxed ones
> **MUST** · Enforced by: `@typescript-eslint/no-wrapper-object-types`

Write `string`, `number`, `boolean`, `bigint` and `symbol`. Never write `String`, `Number`, `Boolean`, `Symbol` or `Object`: those name boxed wrapper objects, which you almost never want.

| Type      | Use it for                                                                          |
| --------- | ----------------------------------------------------------------------------------- |
| `boolean` | `true` / `false`. Not interchangeable with `0` / `1`                                |
| `number`  | IEEE 754 double. Integers are exact only up to `Number.MAX_SAFE_INTEGER` (2⁵³ − 1)  |
| `bigint`  | Integers of any size: `10n`. Can't be mixed with `number` in arithmetic             |
| `string`  | Text. Use template literals for interpolation                                      |
| `symbol`  | Unique keys; `unique symbol` for constants                                          |
| `T[]`     | Arrays; `readonly T[]` for inputs you won't mutate (MODEL-5)                         |
| `[A, B]`  | Fixed-length tuples; label them: `[lat: number, lng: number]`                        |

### TYPE-2: Use `unknown`, never `any`
> **MUST** · Enforced by: `@typescript-eslint/no-explicit-any`, `no-unsafe-*`

`any` turns off type checking for the value *and for everything it touches*. `unknown` means "I don't know yet": you must narrow it before using it.

```ts
function handle(input: unknown): string {
  // @ts-expect-error: 'input' is of type 'unknown'
  input.toUpperCase();

  if (typeof input === "string") {
    return input.toUpperCase(); // narrowed to string
  }
  return String(input);
}
```

If an `any` really is unavoidable, for example from an untyped dependency, contain it: convert it to `unknown` or a validated type on the first line that receives it, and put a comment explaining why.

### TYPE-3: Know the special types
> **MUST**

| Type        | Meaning                                                                          |
| ----------- | -------------------------------------------------------------------------------- |
| `unknown`   | Top type: any value, but you must narrow before use                              |
| `any`       | Opt-out of checking. Avoid (TYPE-2)                                              |
| `never`     | Bottom type: no value. Impossible branches, functions that always throw          |
| `void`      | A function's return value should be ignored                                      |
| `undefined` | Missing: absent property, unset variable, no argument                           |
| `null`      | Intentionally empty. Usually comes from external contracts (JSON, DOM, SQL)      |
| `object`    | Any non-primitive. Rarely what you want: prefer a specific shape                 |

What is assignable to what, with `strict` on (row = source, column = target). This table is computed by the compiler; see the check script:

| from \ to   | any | unknown | object | void | undefined | null | never |
| ----------- | :-: | :-----: | :----: | :--: | :-------: | :--: | :---: |
| `any`       | ✅  |   ✅    |   ✅   |  ✅  |    ✅     |  ✅  |  ❌   |
| `unknown`   | ✅  |   ✅    |   ❌   |  ❌  |    ❌     |  ❌  |  ❌   |
| `object`    | ✅  |   ✅    |   ✅   |  ❌  |    ❌     |  ❌  |  ❌   |
| `void`      | ✅  |   ✅    |   ❌   |  ✅  |    ❌     |  ❌  |  ❌   |
| `undefined` | ✅  |   ✅    |   ❌   |  ✅  |    ✅     |  ❌  |  ❌   |
| `null`      | ✅  |   ✅    |   ❌   |  ❌  |    ❌     |  ✅  |  ❌   |
| `never`     | ✅  |   ✅    |   ✅   |  ✅  |    ✅     |  ✅  |  ✅   |

`any` is the odd one out: it is assignable to everything except `never`, which is exactly why it's dangerous.

### TYPE-4: Pick one way to say "absent"
> **SHOULD**

Use `undefined` (with `?:` for optional properties) inside your code. Use `null` only where an external contract requires it, such as JSON, the DOM or a database driver, and convert at the boundary. Under `exactOptionalPropertyTypes`, `a?: string` means "may be missing" and `a: string | undefined` means "always present, may be undefined". Choose deliberately.

```ts
type Profile = { nickname?: string };

const ok: Profile = {};
// @ts-expect-error: with exactOptionalPropertyTypes, missing ≠ explicitly undefined
const notOk: Profile = { nickname: undefined };
```

### TYPE-5: Avoid `Function`, `{}` and `object` as types
> **MUST** · Enforced by: `@typescript-eslint/no-unsafe-function-type`, `no-empty-object-type`

`{}` means "anything except null and undefined", including `5` and `"x"`. `Function` accepts any callable and returns `any`. Write the real shape: `(id: string) => void`, `Record<string, unknown>`, or a named type.

### TYPE-6: Don't use floating-point numbers for money or large IDs
> **MUST**

Floating point can't represent `0.1` exactly. Store money as integer minor units (`priceCents: number`, or `bigint` for large values), or use a decimal library. 64-bit IDs from databases go above 2⁵³ − 1: keep them as `string` or `bigint`.

---

## MODEL: Modeling data

### MODEL-1: Use `type` for data, and `interface` for contracts you extend or implement
> **SHOULD**

Type aliases handle every case: object shapes, unions, tuples, mapped and conditional types. So `type` is the default for data, and these guidelines use it throughout. Use `interface` when a shape is meant to be extended (`extends`) or implemented by a class, where interfaces give clearer errors and faster checking. Don't rely on declaration merging except to augment third-party types.

### MODEL-2: Make illegal states unrepresentable
> **MUST**

Use a discriminated union instead of a bag of optional fields. The compiler then rules out impossible combinations, and narrowing gives you exactly the fields that exist.

```ts
// Don't: allows { status: "error" } with no error, or data and error together
type FetchStateLoose = { status: string; data?: string[]; error?: Error };

// Do
type FetchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: readonly string[] }
  | { status: "error"; error: Error };

function render(state: FetchState): string {
  if (state.status === "success") {
    return state.data.join(", "); // data exists here and only here
  }
  return state.status;
}
```

### MODEL-3: Check exhaustiveness at compile time
> **MUST** · Enforced by: `@typescript-eslint/switch-exhaustiveness-check`

When you switch over a union, make a newly added member a compile error until it is handled.

```ts
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.side ** 2;
    default:
      shape satisfies never; // fails to compile if a kind is not handled
      throw new Error(`Unhandled shape: ${JSON.stringify(shape)}`);
  }
}
```

### MODEL-4: Use literal unions or `as const` objects instead of `enum`
> **SHOULD** · Enforced by: `erasableSyntaxOnly`

Enums aren't erasable (TOOL-3). Numeric enums accept any number, and enums are nominal in a structural language. A union of string literals does the same job with no runtime cost. When you also need the values at runtime, derive the type from an `as const` object.

```ts
const LOG_LEVEL = {
  debug: "debug",
  info: "info",
  error: "error",
} as const;

type LogLevel = (typeof LOG_LEVEL)[keyof typeof LOG_LEVEL];

const ALL_LEVELS = Object.values(LOG_LEVEL); // available at runtime, typed precisely

function log(level: LogLevel, message: string): void {
  console.log(`[${level}] ${message}`);
}
log(LOG_LEVEL.info, "started");
log("error", "plain literals work too");
```

### MODEL-5: Make data `readonly` unless you mean to mutate it
> **SHOULD** · Enforced by: `@typescript-eslint/prefer-readonly-parameter-types` (optional)

Mark properties `readonly`, and take `readonly T[]` or `ReadonlyMap` as parameters. This documents intent and stops a function from mutating its caller's data.

```ts
type Order = { readonly id: string; readonly lines: readonly string[] };

function addLine(order: Order, line: string): Order {
  // @ts-expect-error: 'push' does not exist on readonly string[]
  order.lines.push(line);
  return { ...order, lines: [...order.lines, line] }; // return a new value
}
```

### MODEL-6: Brand primitive types that must not be mixed up
> **SHOULD**

Structurally, a `UserId` and an `OrderId` are both `string`. A brand makes them incompatible at zero runtime cost. Create branded values only through a function that validates them.

```ts
type Brand<T, Name extends string> = T & { readonly __brand: Name };
type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;

function toUserId(raw: string): UserId {
  if (!/^usr_[a-z0-9]+$/.test(raw)) throw new Error(`Invalid user id: ${raw}`);
  return raw as UserId; // the only allowed assertion: in the constructor function
}

declare function cancelOrder(id: OrderId): void;
// @ts-expect-error: a UserId is not an OrderId
cancelOrder(toUserId("usr_42"));
```

### MODEL-7: Derive types instead of duplicating them
> **SHOULD**

Keep one source of truth, and compute the related types from it with `typeof`, `keyof`, indexed access, `Pick`, `Omit`, `ReturnType` and `Parameters`.

```ts
const DEFAULT_SETTINGS = { theme: "light", pageSize: 20, beta: false };

type Settings = typeof DEFAULT_SETTINGS;
type SettingKey = keyof Settings; // "theme" | "pageSize" | "beta"
type SettingsPatch = Partial<Settings>;

function update(current: Settings, patch: SettingsPatch): Settings {
  return { ...current, ...patch };
}
```

### MODEL-8: Use template literal types for structured strings
> **MAY**

```ts
type HttpMethod = "GET" | "POST";
type Endpoint = `/api/${string}`;
type RouteKey = `${HttpMethod} ${Endpoint}`;

const key: RouteKey = "GET /api/users";
// @ts-expect-error: must start with /api/
const bad: RouteKey = "GET /users";
```

### MODEL-9: Keep type-level code simple
> **SHOULD**

Conditional, mapped and recursive types are powerful, but every reader and every compile pays for them. If a type needs more than a few lines of explanation, prefer a simpler, slightly less precise type. Test complex types (DOC-3). Readable types beat clever ones.

---

## ASSERT: Assertions, validation and conversion

### ASSERT-1: A type assertion is not a conversion
> **MUST**

`value as string` changes only what the *compiler believes*. At runtime nothing happens. Use a conversion function to change the value, and narrowing to learn what it is.

```ts
const count = 42;

const wrong = count as unknown as string; // still the number 42 at runtime
const right = String(count);              // the string "42"

console.log(typeof wrong, typeof right); // "number" "string"
```

### ASSERT-2: Never use angle-bracket assertions
> **MUST** · Enforced by: `@typescript-eslint/consistent-type-assertions`

`<string>value` is the older syntax, invalid in `.tsx` files and easy to confuse with generics. If you must assert, use `as`.

### ASSERT-3: Narrow instead of asserting
> **MUST** · Enforced by: `consistent-type-assertions` with `assertionStyle: "never"` (strict mode)

Use `typeof`, `instanceof`, `in`, `Array.isArray`, discriminant checks, and type predicates. Accept `as` only in a branded-type constructor (MODEL-6), in tests, or in a narrow adapter with a comment. `as unknown as T` is forbidden outside tests.

```ts
type Cat = { meow(): void };
type Dog = { bark(): void };

function speak(pet: Cat | Dog): void {
  if ("meow" in pet) {
    pet.meow(); // narrowed to Cat, no assertion needed
  } else {
    pet.bark();
  }
}
```

### ASSERT-4: Don't use non-null assertions (`!`)
> **MUST** · Enforced by: `@typescript-eslint/no-non-null-assertion`

`x!` is an assertion that can lie. Handle the missing case: return early, supply a default, or throw a descriptive error.

```ts
const users = new Map<string, { name: string }>();

function nameOf(id: string): string {
  const user = users.get(id);
  if (!user) throw new Error(`Unknown user: ${id}`);
  return user.name;
}
```

### ASSERT-5: Validate untrusted data at the boundary
> **MUST**

`JSON.parse`, `fetch().json()`, `process.env`, `localStorage`, message queues and LLM/tool output all return data the compiler knows nothing about. Treat that data as `unknown` and validate it *once* where it enters. After that the rest of the code can trust its types. Use a [Standard Schema](https://standardschema.dev) library (Zod, Valibot, ArkType) or write a type guard:

```ts
type User = { id: string; email: string };

function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value && typeof value.id === "string" &&
    "email" in value && typeof value.email === "string"
  );
}

function parseUser(json: string): User {
  const data: unknown = JSON.parse(json);
  if (!isUser(data)) throw new TypeError("Payload is not a User");
  return data;
}
```

### ASSERT-6: Convert explicitly and check the result
> **MUST**

| From → To       | Use                                         | Avoid                                         |
| --------------- | ------------------------------------------- | --------------------------------------------- |
| any → string    | `String(x)`, template literal               | `x + ""`, `x as string`                       |
| string → number | `Number(s)` then `Number.isFinite(n)`        | unary `+s`, `parseInt(s)` without radix       |
| string → int    | `Number.parseInt(s, 10)` then check `NaN`    | `parseInt(s)`                                 |
| string → bigint | `BigInt(s)` inside `try`                     | `Number(s)` for values above 2⁵³              |
| any → boolean   | An explicit comparison: `count > 0`          | `!!x` when `0` or `""` are valid values        |

```ts
function toPort(raw: string): number {
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new RangeError(`Invalid port: "${raw}"`);
  }
  return port;
}
```

### ASSERT-7: Prefer `@ts-expect-error` with a reason; never use `@ts-ignore`
> **MUST** · Enforced by: `@typescript-eslint/ban-ts-comment`

`@ts-ignore` silences whatever is wrong, forever. `@ts-expect-error` fails as soon as the error goes away, so it can't rot. Use it only in tests and type tests, always with a description.

---

## FLOW: Control flow

### FLOW-1: Use strict equality
> **MUST** · Enforced by: `eqeqeq`

`===` and `!==` only. `==` applies coercion rules nobody remembers (`"" == 0` is `true`).

### FLOW-2: Return early instead of nesting
> **SHOULD** · Enforced by: `max-depth` (3)

Handle the special cases first and return. More than two levels of nested `if` is a signal to extract a function.

```ts
type Account = { isActive: boolean; balanceCents: number };

// Don't
function canWithdrawNested(account: Account | undefined, amount: number): boolean {
  if (account) {
    if (account.isActive) {
      if (account.balanceCents >= amount) {
        return true;
      }
    }
  }
  return false;
}

// Do
function canWithdraw(account: Account | undefined, amount: number): boolean {
  if (!account?.isActive) return false;
  return account.balanceCents >= amount;
}
```

### FLOW-3: Use the ternary for choosing a value, not for control flow
> **SHOULD** · Enforced by: `no-nested-ternary`, `no-unused-expressions`

A ternary is good when it picks between two values and fits on a line. Never nest ternaries and never use them for side effects. Use `if`, a `switch`, or a lookup object instead.

```ts
declare const count: number;

const label = count === 1 ? "item" : "items"; // Do

// Don't: nested
const size = count > 100 ? "large" : count > 10 ? "medium" : "small";

// Do: a function with early returns
function sizeOf(n: number): "large" | "medium" | "small" {
  if (n > 100) return "large";
  if (n > 10) return "medium";
  return "small";
}
```

### FLOW-4: Default with `??`, not `||`
> **MUST** · Enforced by: `@typescript-eslint/prefer-nullish-coalescing`

`||` replaces *every* falsy value, including `0`, `""` and `false`, which are often valid. `??` replaces only `null` and `undefined`. Use `?.` to access properties through possibly-absent values.

```ts
type Options = { retries?: number; label?: string };

function configure(options: Options): { retries: number; label: string } {
  return {
    retries: options.retries ?? 3,  // 0 stays 0
    label: options.label ?? "none", // "" stays ""
  };
}
```

### FLOW-5: Conditions must be booleans
> **SHOULD** · Enforced by: `@typescript-eslint/strict-boolean-expressions`

`if (count)` is false for `0`, and `if (name)` is false for `""`. Say what you mean: `count > 0`, `name !== ""`, `user !== undefined`. Truthiness checks are fine on values whose type is an object or `undefined`.

### FLOW-6: Don't let `switch` cases fall through
> **MUST** · Enforced by: `noFallthroughCasesInSwitch`

Every non-empty `case` ends with `return`, `break` or `throw`. Switches over unions end with an exhaustive `default` (MODEL-3).

### FLOW-7: Use `for…of` and array methods; never `for…in` on arrays
> **SHOULD** · Enforced by: `@typescript-eslint/prefer-for-of`, `guard-for-in`

`for…in` iterates over string keys, including inherited ones. Use `for…of`, `.entries()`, or `map`/`filter`/`reduce` when you are transforming data.

---

## FN: Functions

### FN-1: Give exported functions explicit return types
> **SHOULD** · Enforced by: `@typescript-eslint/explicit-module-boundary-types`, `isolatedDeclarations`

The return type is a contract. Writing it down stops an implementation change from silently changing the public API, and makes errors appear at the function instead of at every caller. Internal helpers can rely on inference.

### FN-2: Use an options object instead of more than three parameters
> **SHOULD** · Enforced by: `max-params` (3)

Positional booleans and long parameter lists are unreadable at call sites (`createUser("a", true, false, 3)`). Use a single object, which names every argument and can grow without breaking callers.

```ts
type CreateUserOptions = {
  readonly email: string;
  readonly isAdmin?: boolean;
  readonly sendWelcome?: boolean;
};

function createUser({ email, isAdmin = false, sendWelcome = true }: CreateUserOptions): string {
  return `${email}:${String(isAdmin)}:${String(sendWelcome)}`;
}

createUser({ email: "dev@example.com", sendWelcome: false });
```

### FN-3: Don't mutate arguments
> **SHOULD**

Return new values. Pure functions are easier to test, cache, parallelize, and to reason about, for people and for agents. Contain mutation in local variables.

### FN-4: Use generics only to connect types
> **SHOULD** · Enforced by: `@typescript-eslint/no-unnecessary-type-parameters`

A type parameter should appear at least twice, for example linking an input to an output. If it appears once, use the constraint type directly. Use `const` type parameters to keep literal types, and `NoInfer` to stop an argument from driving inference.

```ts
// Don't: T appears once, so it adds nothing
function lengthOf<T extends { length: number }>(value: T): number {
  return value.length;
}
// Do
function lengthOf2(value: { length: number }): number {
  return value.length;
}

// const type parameter: keeps ["a", "b"] instead of widening to string[]
function tuple<const T extends readonly unknown[]>(...items: T): T {
  return items;
}
const pair = tuple("a", "b"); // readonly ["a", "b"]

// NoInfer: only `states` determines S
function machine<S extends string>(states: readonly S[], initial: NoInfer<S>): S {
  return states.includes(initial) ? initial : (states[0] ?? initial);
}
machine(["on", "off"], "on");
// @ts-expect-error: "dim" is not one of the states
machine(["on", "off"], "dim");
```

### FN-5: Let simple type predicates be inferred
> **MAY**

Since TypeScript 5.5, a function like `x => x !== undefined` is inferred as a type predicate, so `.filter()` narrows by itself. Write `value is T` by hand only when inference can't.

```ts
const maybe = ["a", undefined, "b"];
const defined = maybe.filter((x) => x !== undefined); // string[]
```

### FN-6: Prefer union parameters to overloads
> **SHOULD** · Enforced by: `@typescript-eslint/unified-signatures`

Use overloads only when the *return type* depends on which form was called. Otherwise a union parameter is simpler, and the implementation is checked against every case.

---

## ERR: Errors

### ERR-1: Throw only `Error` objects and keep the cause
> **MUST** · Enforced by: `@typescript-eslint/only-throw-error`

Only `Error` (and its subclasses) carries a stack trace. When you wrap an error, pass the original as `cause`.

```ts
class ConfigError extends Error {
  override name = "ConfigError";
}

function loadConfig(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new ConfigError("Config file is not valid JSON", { cause: error });
  }
}
```

### ERR-2: Treat caught values as `unknown`
> **MUST** · Enforced by: `useUnknownInCatchVariables` (part of `strict`)

Anything can be thrown, so narrow the value before you read it.

```ts
function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
```

### ERR-3: Return expected failures as values
> **SHOULD**

Use exceptions for bugs and failures you can't recover from. A failure the caller is expected to handle, such as a validation error, a missing record or a declined payment, belongs in the return type, so the compiler makes the caller deal with it.

```ts
type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

function parseAge(raw: string): Result<number, "not-a-number" | "out-of-range"> {
  const age = Number(raw);
  if (!Number.isInteger(age)) return { ok: false, error: "not-a-number" };
  if (age < 0 || age > 150) return { ok: false, error: "out-of-range" };
  return { ok: true, value: age };
}

const result = parseAge("42");
if (result.ok) console.log(result.value + 1);
else console.log(`Rejected: ${result.error}`);
```

### ERR-4: Never swallow errors
> **MUST** · Enforced by: `no-empty`

An empty `catch` hides bugs. Recover meaningfully, rethrow with context (ERR-1), or log *and* explain why continuing is safe.

---

## ASYNC: Asynchronous code

### ASYNC-1: Await or explicitly handle every promise
> **MUST** · Enforced by: `@typescript-eslint/no-floating-promises`, `no-misused-promises`

A promise that nobody awaits leads to unhandled rejections and race conditions. `await` it, `return` it, or mark a fire-and-forget call with `void` and a `.catch`.

```ts
declare function sendMetrics(): Promise<void>;

async function onSave(): Promise<void> {
  // Don't: sendMetrics(); (a floating promise; no-floating-promises reports it)
  void sendMetrics().catch((error: unknown) => {
    console.error("metrics failed", error);
  }); // fire-and-forget, on purpose and visibly
  await sendMetrics();
}
```

### ASYNC-2: Prefer `async`/`await` to `.then()` chains
> **SHOULD**

Linear code is easier to read, and `try`/`catch` works the same way it does for synchronous code.

### ASYNC-3: Run independent work concurrently
> **SHOULD**

Awaiting independent calls one after another makes their latencies add up. Use `Promise.all` when all must succeed, and `Promise.allSettled` when partial failure is acceptable.

```ts
declare function getUser(id: string): Promise<{ name: string }>;
declare function getOrders(id: string): Promise<string[]>;

async function dashboard(id: string): Promise<string> {
  const [user, orders] = await Promise.all([getUser(id), getOrders(id)]);
  return `${user.name}: ${orders.length} orders`;
}
```

### ASYNC-4: Make long-running work cancellable
> **SHOULD**

Accept an `AbortSignal` and pass it down. Use `AbortSignal.timeout()` and `AbortSignal.any()` instead of hand-rolled timers.

```ts
async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(5_000);
  const response = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.json(); // unknown: validate it (ASSERT-5)
}
```

### ASYNC-5: Release resources with `using`
> **SHOULD**

`using` and `await using` (explicit resource management) release a resource when the scope ends, including on `throw`, without `try`/`finally` boilerplate.

```ts
function openConnection(name: string): Disposable & { query(sql: string): string } {
  return {
    query: (sql) => `${name}: ${sql}`,
    [Symbol.dispose]: () => { console.log(`closed ${name}`); },
  };
}

function report(): string {
  using db = openConnection("reports");
  return db.query("select 1"); // "closed reports" is logged after this returns
}
```

---

## MOD: Modules

### MOD-1: Use ES modules only
> **MUST** · Enforced by: `@typescript-eslint/no-namespace`, `no-require-imports`

No `namespace` or `module` blocks for organizing code, no `require`, and no triple-slash references between your own files. Files are modules. Set `"type": "module"` in `package.json`.

### MOD-2: Prefer named exports
> **SHOULD** · Enforced by: `import/no-default-export`

Named exports keep one name per thing across the codebase, so renames are mechanical, search works, and agents find symbols reliably. Use a default export only where a framework requires one, such as route or page files.

### MOD-3: Mark type-only imports
> **MUST** · Enforced by: `verbatimModuleSyntax`, `@typescript-eslint/consistent-type-imports`

```ts
import type { IncomingMessage } from "node:http";
import { readFile } from "node:fs/promises";

export async function body(req: IncomingMessage, path: string): Promise<string> {
  return `${req.method ?? "GET"} ${await readFile(path, "utf8")}`;
}
```

### MOD-4: Use subpath imports instead of `baseUrl` and deep relative paths
> **SHOULD**

`baseUrl` is deprecated in 6.0 and an error in 7.0. Use Node's `#/` subpath imports (supported in `nodenext` and `bundler` resolution since TS 6.0). They work at runtime *and* in the compiler with no aliases to keep in sync:

```jsonc
// package.json
{ "imports": { "#/*": "./src/*" } }
```

```ts no-check
import { createUser } from "#/users/create-user.ts"; // instead of "../../../users/create-user"
```

### MOD-5: Write the real file extension in relative imports
> **MUST** (under `nodenext`)

Node resolves exactly what you write. Import `./user.ts` with `allowImportingTsExtensions` (type stripping), or import `./user.js` when you compile with `tsc`. `rewriteRelativeImportExtensions` converts the first form for you. With a bundler and `moduleResolution: "bundler"`, you can leave the extension off.

### MOD-6: Avoid barrel files in applications
> **SHOULD**

An `index.ts` that re-exports a whole folder creates import cycles, slows down tests and bundlers, and hides where things live. Import from the defining module. A barrel is fine for a published package's single entry point.

### MOD-7: Don't run side effects at import time
> **SHOULD**

Importing a module should not open connections, read files or change global state. Export functions and let the entry point call them. Tests, tree-shaking and type-stripping runtimes all depend on this.

---

## CLASS: Classes

### CLASS-1: Prefer functions and plain data
> **SHOULD**

Use a class when you need identity together with encapsulated state and invariants, such as a connection pool, a cache, or a state machine. For data, use types and object literals. For behavior, use functions.

### CLASS-2: Use `#private` for real privacy
> **SHOULD**

`private` is a compile-time check only: the field is still visible at runtime and in `JSON.stringify`. `#field` is enforced by JavaScript itself.

```ts
class Counter {
  #count = 0;
  increment(): number {
    this.#count += 1;
    return this.#count;
  }
}
```

### CLASS-3: Don't use constructor parameter properties
> **SHOULD** · Enforced by: `erasableSyntaxOnly`

`constructor(private readonly repo: Repo)` generates code, so it isn't erasable (TOOL-3). Declare the fields and assign them.

```ts
type Repo = { find(id: string): string | undefined };

class UserService {
  readonly #repo: Repo;
  constructor(repo: Repo) {
    this.#repo = repo;
  }
  name(id: string): string {
    return this.#repo.find(id) ?? "unknown";
  }
}
```

### CLASS-4: Mark overrides
> **MUST** · Enforced by: `noImplicitOverride`

`override` makes a typo in a method name a compile error, instead of a silent new method.

### CLASS-5: Compose rather than inherit
> **SHOULD**

Inherit only to model a real is-a relationship, and at most one level deep, except for `Error` subclasses and framework base classes. Inject collaborators instead.

### CLASS-6: Use standard decorators only
> **SHOULD**

Don't enable `experimentalDecorators` in new code. TC39 standard decorators (TS 5.0+) need no flag. Use decorators only when a framework requires them.

---

## DATA: The modern standard library

### DATA-1: Use non-mutating array methods
> **SHOULD**

`toSorted`, `toReversed`, `toSpliced` and `with` return new arrays. `sort()` and `reverse()` mutate in place and often corrupt the caller's data. Use `at(-1)` for the last element.

```ts
const prices = [30, 10, 20] as const;
const ascending = prices.toSorted((a, b) => a - b); // prices is unchanged
const last = prices.at(-1);
```

### DATA-2: Use the built-ins before reaching for a utility library
> **SHOULD**

| Need                     | Built-in (ES2023–ES2025)                         |
| ------------------------ | ------------------------------------------------- |
| Group items              | `Object.groupBy`, `Map.groupBy`                   |
| Set algebra              | `a.union(b)`, `intersection`, `difference`, `isSubsetOf` |
| Lazy pipelines           | Iterator helpers: `.values().filter().map().take()` |
| Deep copy                | `structuredClone(value)`                          |
| Escape for RegExp        | `RegExp.escape(text)`                             |
| Own-property check       | `Object.hasOwn(obj, key)`                         |
| Async-safe start         | `Promise.try(fn)`                                 |

```ts
type Item = { name: string; category: "fruit" | "veg" };
const items: Item[] = [
  { name: "apple", category: "fruit" },
  { name: "leek", category: "veg" },
];
const byCategory = Object.groupBy(items, (item) => item.category);
const both = new Set(["a", "b"]).intersection(new Set(["b", "c"])); // Set {"b"}
const firstTwo = items.values().map((i) => i.name).take(2).toArray();
```

### DATA-3: Use `Map` and `Set` for dynamic keys
> **SHOULD**

A plain object used as a dictionary inherits prototype keys and only supports string keys. `Map` has `size`, keeps insertion order, accepts keys of any type, and is safe against prototype pollution (SEC-3).

### DATA-4: Use `Temporal` for dates and times
> **SHOULD** (where your runtime supports it, or with a polyfill)

`Date` is mutable, mixes up local and UTC time, and indexes months from zero. `Temporal` (stage 4; types ship in TS 6.0+ under `lib: ["esnext"]` or `esnext.temporal`) has separate types for plain dates, instants and zoned times. Never hand-roll calendar arithmetic.

```ts
const due = Temporal.PlainDate.from("2026-12-13").add({ months: 1 });
console.log(due.toString()); // "2027-01-13"
```

---

## SEC: Security

### SEC-1: Never build code, queries, HTML or shell commands by concatenating strings
> **MUST**

Use parameterized queries, `textContent` or a templating layer that escapes, and `execFile`/`spawn` with an argument array instead of `exec` with a string. Never call `eval` or `new Function` on data.

```ts
import { execFile } from "node:child_process";

declare const userSuppliedPath: string;
execFile("ls", ["-l", userSuppliedPath], (error, stdout) => {
  if (error) {
    console.error(error.message);
    return;
  }
  console.log(stdout);
}); // the path is one argument: no shell injection possible
```

### SEC-2: Keep secrets out of source and validate configuration
> **MUST**

Read secrets from the environment or a secret manager. Parse `process.env` once at startup into a typed, validated object (ASSERT-5), and fail fast if a value is missing. Never log secrets or whole configuration objects.

### SEC-3: Don't merge untrusted objects into your own
> **MUST**

Deep-merging or assigning by key from a user payload can write to `__proto__`. Validate the shape first (ASSERT-5), use `Map` for dynamic keys (DATA-3), and check keys with `Object.hasOwn`.

---

## DOC: Comments, docs and tests

### DOC-1: Document the exported API with TSDoc
> **SHOULD**

Describe *what the caller needs to know*: purpose, units, edge cases, what is thrown. Don't repeat the types, which are already in the signature.

```ts
/**
 * Splits an amount into `parts` near-equal integer shares.
 * Any remainder goes to the earliest shares, so the shares always add up to the input.
 * @throws {RangeError} if `parts` is not a positive integer.
 */
export function allocate(amountCents: number, parts: number): number[] {
  if (!Number.isInteger(parts) || parts < 1) throw new RangeError("parts must be ≥ 1");
  const base = Math.trunc(amountCents / parts);
  const remainder = amountCents - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < remainder ? 1 : 0));
}
```

### DOC-2: Explain *why* in comments, not *what*
> **SHOULD**

The code says what happens. A comment should give the reason, a constraint, or a link to the bug, spec or decision. Delete commented-out code: git remembers it. Write `TODO` only with an issue reference.

### DOC-3: Test public types
> **SHOULD**

Types are API. Check that the right code compiles *and* that the wrong code doesn't, with `@ts-expect-error` or your test runner's `expectTypeOf`.

```ts
type NonEmpty<T> = readonly [T, ...T[]];
const ok: NonEmpty<number> = [1];
// @ts-expect-error: an empty array is rejected
const empty: NonEmpty<number> = [];
```

### DOC-4: Test behavior through the public API
> **SHOULD**

Tests call what callers call and assert on outcomes, not on private internals. Every bug fix comes with a test that fails without the fix.

---

## AGENT: Working agreement for AI agents

These rules apply to any automated system that writes or changes TypeScript: coding agents, code-generation pipelines, AI review bots. Most of them are good rules for people too.

### AGENT-1: You're not done until the checks pass
> **MUST**

Before reporting a task as complete, run the project's type check (`tsc --noEmit`), linter and the tests that cover the change, and read the output. Report the commands you ran and their results. If something fails, say so with the error, and don't call the task done. If you couldn't run a check, say which one and why.

### AGENT-2: Don't use escape hatches to get to green
> **MUST**

Never add any of these to make an error go away:

- `any`, `as any`, `as unknown as T`
- non-null `!`
- `@ts-ignore`, `@ts-nocheck`, or `@ts-expect-error` in production code
- `eslint-disable` comments
- weaker `tsconfig` or lint settings (TOOL-2)
- deleted, skipped (`.skip`) or weakened tests or assertions

If you believe one is truly needed, stop, explain why, and ask. An escape hatch hidden in a large diff is worse than a failing build.

### AGENT-3: Fix the type, not the symptom
> **MUST**

Read the *whole* compiler error, including the elaboration ("Types of property 'x' are incompatible…"). Find where the wrong type comes from and fix it there. Errors downstream usually disappear once the source type is right.

### AGENT-4: Match the codebase
> **MUST**

Before writing new code, read the neighboring files and follow their patterns: error handling, naming, module layout, test style. Follow the order of precedence in [How to use this document](#how-to-use-this-document). Consistency with the project beats consistency with this document.

### AGENT-5: Keep the diff to what was asked
> **MUST**

Change what the task needs. Don't do drive-by refactors, rename unrelated symbols, reformat untouched code or "improve" files you only read. If you spot a separate problem, report it instead of fixing it silently.

### AGENT-6: Verify APIs before you use them
> **MUST**

Don't invent functions, options or package exports. Confirm them in the installed version: read `node_modules/<pkg>/package.json` and its `.d.ts`, or the lockfile. Don't add a dependency without asking, and prefer the standard library (DATA-2).

### AGENT-7: Write code a reviewer can trust at a glance
> **SHOULD**

- No comments narrating the code ("// loop over users"), only *why* (DOC-2).
- No redundant annotations (DECL-2) and no defensive checks for states the types already exclude.
- No placeholder implementations, `TODO: implement`, or mock data left in production paths.
- Small, named functions with explicit boundary types (FN-1).

### AGENT-8: Cite rules
> **SHOULD**

When you flag or fix a guideline violation in review, in a PR description or in a commit message, name the rule ("Replace `||` with `??`, per FLOW-4"). It makes your reasoning checkable and teaches the reader the rule.

### AGENT-9: When intent is unclear, preserve behavior and ask
> **MUST**

When a requirement is ambiguous, don't guess at semantics. Keep the existing behavior, choose the conservative option, and ask a focused question. When a change *does* alter behavior, say so explicitly in your summary.

---

## Appendix A: Reference `tsconfig.json`

The file [`config/tsconfig.base.json`](config/tsconfig.base.json) is the reference configuration: extend it, and set `include`, `rootDir` and `types` per project. Since 6.0, `types` defaults to `[]` and `rootDir` defaults to the folder that contains `tsconfig.json`, so set both explicitly.

```jsonc
{
  "compilerOptions": {
    // Language and environment
    "target": "es2025",
    "lib": ["es2025"],                 // add "dom" for browsers, "esnext" for Temporal etc.
    "module": "nodenext",              // or "preserve" + "moduleResolution": "bundler" with a bundler
    "types": ["node"],                 // explicit since 6.0 (default is [])

    // Strictness (TOOL-1)
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noPropertyAccessFromIndexSignature": true,

    // Modern module semantics (TOOL-3, TOOL-4)
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "isolatedModules": true,
    "allowImportingTsExtensions": true,
    "rewriteRelativeImportExtensions": true,
    "resolveJsonModule": true,

    // Output: type-check only. Run with Node/Deno/Bun or a bundler, or turn emit back on.
    "noEmit": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

For a published library, also turn on `"declaration": true` and `"isolatedDeclarations": true` (TOOL-8), and turn off `noEmit`.

## Appendix B: Reference ESLint config

[`config/eslint.config.mjs`](config/eslint.config.mjs) is a flat config built on `typescript-eslint` `strictTypeChecked` and `stylisticTypeChecked`. It adds the rules this document refers to: `naming-convention`, `switch-exhaustiveness-check`, `consistent-type-assertions`, `consistent-type-imports`, `strict-boolean-expressions`, `eqeqeq`, `max-depth` and `max-params`. Remember TOOL-5: typescript-eslint needs the TypeScript 6.0 API.

## Appendix C: What changed since the 2021 edition

| 2021 rule                                                   | 2026 rule                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Interfaces named `IMyInterface`                             | No prefixes (NAME-2)                                                                       |
| Every `const` in `UPPER_CASE`                               | Only real module-level constants (NAME-3)                                                  |
| "Always define the type for your variable"                  | Annotate boundaries, infer locals (DECL-2)                                                 |
| "Always initialize variables"                               | Let definite-assignment analysis work; no dummy values (DECL-3)                            |
| `enum` recommended in the naming table                      | Literal unions / `as const` objects (MODEL-4)                                              |
| `<string>x` and `as` described as type *conversion*         | Assertions don't convert (ASSERT-1); no angle brackets (ASSERT-2)                          |
| `x as unknown as string` listed as "recommended"            | Forbidden outside tests (ASSERT-3); use `String(x)`                                        |
| "`unknown` is the default type for untyped variables"       | Incorrect: implicit `any` is an error under `strict` (TYPE-2)                              |
| "`never` is the default type for any variable"              | Incorrect: `never` is the type with no values (TYPE-3)                                     |
| Assignment table allowed `null` → `object` etc.             | Recomputed under `strict` by the compiler (TYPE-3)                                         |
| `==` in examples                                            | `===` only (FLOW-1)                                                                        |
| Ternaries "improve readability"                             | Only for simple value choice; never nested (FLOW-3)                                        |
| No guidance on async, errors, modules, security, tooling   | ASYNC, ERR, MOD, SEC, TOOL sections                                                        |
| Written for people only                                     | Stable rule IDs, levels, enforcement, AGENTS.md, compiler-checked examples                 |
