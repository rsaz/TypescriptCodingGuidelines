# TypeScript Coding Guidelines

[![TypeScript Coding Guidelines](typescript-guidelines-logo.png)](TypeScriptCodingGuidelines.md)

**One rulebook for two kinds of readers:** people who want to know *why*, and AI coding agents that need rules they can apply, check and cite.
Edition **2026.12** · written for **TypeScript 7** (native compiler), with **6.0** as the bridge release.

> "Simple to maintain, to build, to scale, to read should be the goal when developing any application."

## What's inside

| File | For | What it is |
| --- | --- | --- |
| [TypeScriptCodingGuidelines.md](TypeScriptCodingGuidelines.md) | people | The full guidelines: 94 rules in 16 sections, each with an ID, a level (MUST/SHOULD/MAY), its rationale, the tool that enforces it, and examples |
| [AGENTS.md](AGENTS.md) | agents | The condensed, imperative form. Drop it into any repository, or reference it from your own `AGENTS.md` / `CLAUDE.md` |
| [docs/index.html](docs/index.html) | both | An interactive rule browser: search, filter by level, deep-link to rules (`#flow-4`), and build an **agent pack**, a Markdown subset of rules to paste into an agent's instructions |
| [config/tsconfig.base.json](config/tsconfig.base.json) | projects | The reference compiler configuration (Appendix A) |
| [config/eslint.config.mjs](config/eslint.config.mjs) | projects | The reference typescript-eslint flat config (Appendix B) |

## What makes it different

- **Every example is compiler-checked.** `npm run check` extracts every `ts` block and type-checks it with TypeScript 7. "Don't" lines carry `// @ts-expect-error`, so the compiler *proves* they are wrong, and the check fails if one ever starts compiling. Even the assignability table is generated as code and verified.
- **Stable rule IDs.** `TYPE-2`, `FLOW-4`, `AGENT-2`. Cite them in reviews, commits and agent output, so reasoning is short and checkable.
- **A working agreement for AI agents.** The [AGENT section](TypeScriptCodingGuidelines.md#agent-working-agreement-for-ai-agents) defines "done" (type check, lint and tests run and reported), forbids escape hatches like `any`, `!`, `@ts-ignore` and weakened configs, and sets scope discipline.
- **Current.** It covers erasable syntax and Node's native type stripping, `verbatimModuleSyntax`, `#/` subpath imports, `satisfies`, `const` type parameters, `NoInfer`, `using`, `Temporal`, ES2025 Set and iterator helpers, and the TypeScript 6.0 → 7.0 migration.

## Use it

**In your project**

```sh
curl -o AGENTS.md https://raw.githubusercontent.com/<you>/TypescriptCodingGuidelines/main/AGENTS.md
```

Then extend the reference config:

```jsonc
// tsconfig.json
{ "extends": "./config/tsconfig.base.json", "include": ["src"], "compilerOptions": { "rootDir": "src" } }
```

**Working on this repository**

```sh
npm install
npm run check        # type-check every example in the guidelines
npm run build:site   # regenerate docs/index.html from the Markdown
```

The Markdown is the single source of truth: the page is generated from it, and CI fails if they drift apart. To publish the browser, enable GitHub Pages on the `docs/` folder.

## Contributing and license

Suggestions, counter-examples and measurements are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). If a rule here contradicts your experience, please try to disprove it.
Licensed under [MIT](LICENSE). Copy it, adapt it, and make it your team's own.
