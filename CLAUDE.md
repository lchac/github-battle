# GitHub Battle

Client-side React SPA: browse popular GitHub repos by language, and battle two GitHub users (score = followers × 3 + total stars). No backend. It calls the public GitHub REST API unauthenticated and deploys to Netlify.

The stack was modernized in December 2026 (#10). Before touching build, routing, types, dependencies or tooling, read `docs/product-brief.md`: it records the stack, the decisions and their reasons. Scripts and versions live in `package.json` and `.nvmrc`. Planned work and its order live in `docs/roadmap.md`.

## Commits and branches

- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope): subject`.
    - Types: `feat`, `fix`, `refactor`, `perf`, `style`, `test`, `docs`, `build`, `ci`, `chore`, `revert`.
    - Scope is optional and names the area: `api`, `popular`, `battle`, `results`, `routing`, `types`, `security`, `lint`, `deps`, `readme`.
    - Subject: imperative, lowercase, no trailing period, 72 characters max.
    - Breaking changes: `type!:` plus a `BREAKING CHANGE:` footer.
- One logical change per commit.
- Before each commit, `npm run lint`, `npm run format:check` and `npm run build` pass (`npm run format` fixes formatting). When `.github/` changes, `uvx zizmor .github/` also reports no findings.
- Branch names: `type/short-kebab-description`, e.g. `feat/battle-share-link`.
- Commit locally as you go; pushing needs a human's approval every time. Before any `git push` (force pushes included), name the branch and commits and wait for an explicit yes.

## Code rules

- Data from outside the app (GitHub API responses, URL params) is parsed with a Zod schema at the boundary; TypeScript types are inferred from the schema with `z.infer`.
- Types are explicit and honest: `unknown` plus narrowing where a type is not known, nullable where GitHub can send `null`.
- Use string-literal unions or `as const` objects for fixed sets of values, and plain names for types (`Repo`, `Player`).
- GitHub usernames, from forms or URLs, go through `githubUsernameSchema` in `app/schemas/github.ts`.
- `public/_headers` sets a strict Content Security Policy. Loading anything from a new host (images, API calls) means adding that host to the policy, then checking a deploy preview, since `vite dev` ignores the headers.
- Credentials stay out of the source; anything secret goes through Netlify environment variables and a server-side function.

## Docs

Engineering documents live in `docs/`, indexed in `docs/README.md`. When you write one, add it to that index. Record each architecture decision as an ADR in `docs/adr/`.

- A change to behavior, scripts, config, dependencies or a recorded decision updates the docs that describe it in the same PR.
- When a roadmap item ships, and before a release, review every doc against the app: report discrepancies first, then fix them in one docs PR.
