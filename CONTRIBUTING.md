# Contributing

Thanks for helping improve the TypeScript Coding Guidelines! Every kind of contribution helps: a new rule, a counter-example that disproves one, a clearer sentence, a better example, or a fix to the website.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

| You want to… | Do this |
| --- | --- |
| Suggest a missing rule | Open a [**new rule** issue](https://github.com/rsaz/TypescriptCodingGuidelines/issues/new?template=1-new-rule.yml) |
| Disagree with or improve a rule | Open a [**rule change** issue](https://github.com/rsaz/TypescriptCodingGuidelines/issues/new?template=2-change-rule.yml) |
| Report a broken example or site bug | Open a [**bug** issue](https://github.com/rsaz/TypescriptCodingGuidelines/issues/new?template=3-bug.yml) |
| Fix a typo or an obvious mistake | Open a pull request directly |
| Report a security problem | Follow [SECURITY.md](SECURITY.md). Don't open a public issue |

For a new rule or a change to a rule's meaning, open an issue first, so the discussion happens before anyone writes code.

## Development setup

Requirements: Node.js 22.18 or later.

```sh
git clone https://github.com/<your-fork>/TypescriptCodingGuidelines.git
cd TypescriptCodingGuidelines
npm install
npm run check        # type-check every example in the guidelines with TypeScript 7
npm run build:site   # regenerate docs/index.html from the Markdown
```

To preview the site, open `docs/index.html` in a browser. No server is needed.

### How the repository fits together

```
TypeScriptCodingGuidelines.md   ← the source of truth
├─ scripts/check-examples.mjs   extracts every ```ts block and type-checks it
├─ scripts/build-site.mjs       parses the rules → docs/index.html (with scripts/site-template.html)
└─ AGENTS.md                    the condensed agent version (kept in sync by hand)
```

CI runs `npm run check` and fails if `docs/index.html` is out of date with the Markdown.

## Writing a rule

A rule needs:

1. **An ID** in the form `SECTION-N`, the next free number in its section. IDs are permanent: never renumber or reuse one. To retire a rule, keep its heading and mark it `**DEPRECATED**` with a pointer to its replacement.
2. **A level**: `MUST` (required; deviations are justified in a comment), `SHOULD` (the default), or `MAY` (a good option).
3. **Enforcement**, where possible: the compiler flag or lint rule that catches violations. Prefer rules a machine can check.
4. **A rationale**: why the rule exists, in a sentence or two.
5. **An example** that compiles. Lines that must fail get `// @ts-expect-error: reason`. Use ```` ```ts no-check ```` only when a block can't compile on its own.

Use exactly this format, because the site builder parses it:

```md
### FLOW-4: Default with `??`, not `||`
> **MUST** · Enforced by: `@typescript-eslint/prefer-nullish-coalescing`

`||` replaces every falsy value, including `0` and `""`. …
```

### Writing style

- Lead with the instruction; follow with the reason.
- Use short sentences, the active voice, and "you".
- Each example teaches one thing. Put the "don't" before the "do".
- Rules should be checkable by people *and* agents. Avoid "consider" and "try to".

## Pull request checklist

- [ ] `npm run check` passes
- [ ] `npm run build:site` was run and `docs/index.html` is committed
- [ ] No rule ID was renumbered or reused
- [ ] `AGENTS.md` is updated if the change matters to agents
- [ ] `CHANGELOG.md` (and Appendix C, if earlier guidance is reversed) is updated

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `feat(rules): add FLOW-8`, `fix(examples): correct ASSERT-5 type guard`, `docs: clarify MODEL-1`.

## Evidence wins

If you disagree with a rule, bring a counter-example, a bug it caused, a measurement or a source. Rules backed by tooling or data beat rules backed by taste.
