# Contributing

Thanks for helping improve the guidelines. Issues and pull requests are both welcome.

## Proposing or changing a rule

A rule needs:

1. **An ID** in the form `SECTION-N`. IDs are permanent: never renumber or reuse one. To retire a rule, keep its heading and mark it `**DEPRECATED**` with a pointer to its replacement.
2. **A level**: `MUST` (required; deviations are justified in a comment), `SHOULD` (the default), or `MAY` (a good option).
3. **Enforcement**, where possible: the compiler flag or lint rule that catches violations. Prefer rules a machine can check.
4. **A rationale**: why the rule exists, in a sentence or two.
5. **An example** that compiles. Lines that must fail get `// @ts-expect-error: reason`. Use ```` ```ts no-check ```` only when a block can't compile standalone.

Use this format, because `scripts/build-site.mjs` parses it:

```md
### FLOW-4: Default with `??`, not `||`
> **MUST** · Enforced by: `@typescript-eslint/prefer-nullish-coalescing`

Rationale…
```

## Before opening a pull request

```sh
npm install
npm run check        # every example type-checks with TypeScript 7
npm run build:site   # regenerate docs/index.html
```

If the rule is important enough for agents, update [AGENTS.md](AGENTS.md) too. Add a line to Appendix C when a change reverses earlier guidance.

## Evidence wins

If you disagree with a rule, bring a counter-example, a measurement or a bug it caused. Rules backed by tooling or data beat rules backed by taste.
