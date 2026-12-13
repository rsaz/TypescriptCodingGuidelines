<div align="center">

<img src="typescript-guidelines-logo.png" alt="TypeScript Coding Guidelines" width="560">

### TypeScript guidelines for people and AI agents

Rules with stable IDs, a level, a reason and the tool that enforces them.<br>
Every example is proven by the real compiler.

[![Check](https://github.com/rsaz/TypescriptCodingGuidelines/actions/workflows/check.yml/badge.svg)](https://github.com/rsaz/TypescriptCodingGuidelines/actions/workflows/check.yml)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7.0-3178c6?logo=typescript&logoColor=white)](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
[![Rules](https://img.shields.io/badge/rules-94-3178c6)](TypeScriptCodingGuidelines.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](CONTRIBUTING.md)

**[Website](https://rsaz.github.io/TypescriptCodingGuidelines/)** ·
**[Read the guidelines](TypeScriptCodingGuidelines.md)** ·
**[AGENTS.md](AGENTS.md)** ·
**[Contribute](CONTRIBUTING.md)**

<a href="https://rsaz.github.io/TypescriptCodingGuidelines/"><img src="docs/screenshot.png" alt="The guidelines website: a blue hero with a compiler-checked code example and a terminal running npm run check" width="900"></a>

</div>

## Why this exists

Style guides tell you what to do. They rarely prove it, and they were never written for AI agents that now produce much of our TypeScript. This one is different:

- **🔢 Stable rule IDs.** `TYPE-2`, `FLOW-4`, `AGENT-2`. Cite them in code review, commit messages and agent output, so reasoning is short and checkable.
- **✅ Every example is compiler-checked.** `npm run check` type-checks every example with TypeScript 7. "Don't" lines carry `// @ts-expect-error`, so the compiler proves they really fail. Even the assignability table is generated as code and verified.
- **🤖 Written for agents too.** The [AGENT section](TypeScriptCodingGuidelines.md#agent-working-agreement-for-ai-agents) defines "done", forbids escape hatches (`any`, `!`, `@ts-ignore`, weakening the config) and sets scope discipline. [`AGENTS.md`](AGENTS.md) is the drop-in version.
- **⚡ Current.** It covers TypeScript 7 and the 6.0 → 7.0 migration, erasable syntax and Node's native type stripping, `verbatimModuleSyntax`, `#/` subpath imports, `satisfies`, `NoInfer`, `using`, `Temporal` and ES2025.

## What's inside

| | For | What it is |
| --- | --- | --- |
| 📘 [TypeScriptCodingGuidelines.md](TypeScriptCodingGuidelines.md) | people | 94 rules in 16 sections, each with a level, rationale, enforcement and examples |
| 🤖 [AGENTS.md](AGENTS.md) | agents | The condensed, imperative form to load into an agent's context |
| 🌐 [Website](https://rsaz.github.io/TypescriptCodingGuidelines/) | both | Command palette (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>), rule explorer, deep links (`#flow-4`) and an **agent-pack builder** |
| ⚙️ [config/tsconfig.base.json](config/tsconfig.base.json) | projects | The reference compiler configuration |
| 🧹 [config/eslint.config.mjs](config/eslint.config.mjs) | projects | The reference typescript-eslint flat config |

## Sections

| | | | |
| --- | --- | --- | --- |
| **TOOL** Toolchain and compiler | **NAME** Naming | **DECL** Declarations | **TYPE** Built-in types |
| **MODEL** Modeling data | **ASSERT** Assertions and validation | **FLOW** Control flow | **FN** Functions |
| **ERR** Errors | **ASYNC** Asynchronous code | **MOD** Modules | **CLASS** Classes |
| **DATA** Modern standard library | **SEC** Security | **DOC** Comments, docs, tests | **AGENT** Working agreement for AI agents |

## Use it in your project

**Give your agents the rules.** Download `AGENTS.md` into your repository, or reference it from your own `AGENTS.md` or `CLAUDE.md`:

```sh
curl -o AGENTS.md https://raw.githubusercontent.com/rsaz/TypescriptCodingGuidelines/main/AGENTS.md
```

Or build a smaller pack on the [website](https://rsaz.github.io/TypescriptCodingGuidelines/#agent-pack) with only the rules you enforce.

**Adopt the compiler settings.** Copy [`config/tsconfig.base.json`](config/tsconfig.base.json) and extend it:

```jsonc
// tsconfig.json
{
  "extends": "./tsconfig.base.json",
  "include": ["src"],
  "compilerOptions": { "rootDir": "src" }
}
```

**Cite the rules.** In reviews and commits: *"Replace `||` with `??`, per FLOW-4."*

## Contributing

Contributions are welcome: new rules, counter-examples, better examples, and fixes to the site. If a rule contradicts your experience, please try to disprove it. Evidence beats taste.

```sh
git clone https://github.com/rsaz/TypescriptCodingGuidelines.git
cd TypescriptCodingGuidelines
npm install
npm run check        # type-check every example with TypeScript 7
npm run build:site   # regenerate docs/index.html from the Markdown
```

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the rule format, and use the [issue forms](https://github.com/rsaz/TypescriptCodingGuidelines/issues/new/choose) to propose or challenge a rule. By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately, as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © Richard Zampieri and contributors. Copy it, adapt it, and make it your team's own.
