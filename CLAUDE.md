@AGENTS.md

## This repository

- The source of truth is `TypeScriptCodingGuidelines.md`. `AGENTS.md` and `docs/index.html` are derived from it: update them when rules change (`npm run build:site` regenerates the page).
- Every ```ts block in the guidelines is type-checked: run `npm run check` after editing. Mark lines that must fail with `// @ts-expect-error: reason`; mark blocks that cannot compile standalone with ```ts no-check.
- Rule IDs are stable. Never renumber or reuse an ID: deprecate it instead.
