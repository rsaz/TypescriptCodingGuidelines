# Security policy

This repository is documentation: the guidelines, reference configs, a few build scripts and a static site. Security problems are unlikely, but they can happen. Examples:

- a rule or example that recommends an **insecure practice**, such as unsafe input handling or weak validation;
- a reference config (`config/`) that weakens a security-relevant setting;
- a script injection or similar problem in the generated site (`docs/index.html`) or in `scripts/`.

## Reporting

**Don't open a public issue for a security problem.** Report it privately through GitHub's
[private vulnerability reporting](https://github.com/rsaz/TypescriptCodingGuidelines/security/advisories/new).

Include what you found, where (file and rule ID), and how it could be exploited or misapplied. We aim to acknowledge reports within 5 working days and to publish a fix, with credit if you want it, as soon as it is verified.

## Supported versions

Only the latest edition on `main` is maintained.
