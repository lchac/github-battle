# Engineering docs

Software engineering documents for GitHub Battle. Add every new document to the index below.

| Document                                         | What it covers                                                                                                       | Status                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| [Product brief: modernization](product-brief.md) | Why and how the 2020 stack moved to Vite, React 19, React Router v8, Zod, ESLint/Prettier and CI, plus changes since | Shipped 2026-12-12 (#10) |
| [Roadmap](roadmap.md)                            | Ordered follow-ups: code and accessibility audits, release-please, automated tests, gitleaks scan                    | Living                   |
| [Security audit](security-audit.md)              | Threat model and findings for production: 3 medium and 6 low, all fixed or accepted. Observatory A+                  | Complete 2026-12-12      |

## Where things go

- `docs/*.md`: briefs, specs and design notes, one topic per file, kebab-case names.
- `docs/adr/NNNN-short-title.md`: Architecture Decision Records, numbered from `0001`, one decision each. Create the folder with the first ADR.
