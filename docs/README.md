# Engineering docs

Software engineering documents for GitHub Battle. Add every new document to the index below.

| Document                                         | What it covers                                                                                             | Status              |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------------- |
| [Product brief: modernization](product-brief.md) | Why and how the 2020 stack moves to Vite, latest React, React Router v8, Zod, ESLint/Prettier and CI       | Approved 2026-12-12 |
| [Roadmap](roadmap.md)                            | Ordered follow-ups: security, code and accessibility audits, release-please, automated tests               | Living              |
| [Security audit](security-audit.md)              | Threat model and findings for production: 3 medium, 6 low, manual checks passed, fixes tracked per finding | In progress         |

## Where things go

- `docs/*.md`: briefs, specs and design notes, one topic per file, kebab-case names.
- `docs/adr/NNNN-short-title.md`: Architecture Decision Records, numbered from `0001`, one decision each. Create the folder with the first ADR.
