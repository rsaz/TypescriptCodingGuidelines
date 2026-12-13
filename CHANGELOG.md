# Changelog

Editions are named by year and month (`YYYY.MM`). Rule IDs are permanent: a rule is never renumbered, and a retired rule is marked deprecated instead of being deleted.

## 2026.12

The 2026 edition, a full rewrite for TypeScript 7.

### Added
- 94 rules in 16 sections, each with a stable ID, a MUST/SHOULD/MAY level, its rationale and enforcement.
- **AGENT** section: a working agreement for AI coding agents.
- `AGENTS.md`: the condensed, agent-ready form of the rules.
- Compiler-checked examples (`npm run check`), including the assignability table.
- Reference `tsconfig.base.json` and ESLint flat config.
- Interactive site (`docs/`): command palette, rule explorer and agent-pack builder.
- Open-source community files: code of conduct, security policy, issue forms and PR template.

### Fixed (from the 2021 draft)
- Type assertions were described as conversions; `as unknown as string` was recommended.
- `unknown` and `never` were described as "default" types.
- The assignability table was wrong under `strict`.
- `I`-prefixed interfaces, `enum`, `UPPER_CASE` for every `const`, and `==` were recommended.

See [Appendix C](TypeScriptCodingGuidelines.md#appendix-c-what-changed-since-the-2021-edition) for the full list.

## 2021.09

The initial draft: naming conventions, declarations, types, casting and control flow.
