# GitHub Battle modernization — product brief

Status: shipped 2026-12-12 in #10. This file records the decisions and their reasons; update it when one changes. Later changes are listed under [Changes since the upgrade](#changes-since-the-upgrade).

## Context and problem

GitHub Battle is a small React single-page app (about 560 lines of components) deployed on Netlify. Users can browse popular repos by language, or compare two GitHub users by a score of followers × 3 plus total stars. It was built by hand in 2020 from a course and moved to TypeScript in 2021. It has not been touched since.

The source is already TypeScript in strict mode. The runtime and toolchain around it are five years old:

| Area       | Today                                                                      | Problem                                                                                                                 |
| ---------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| UI library | React 16.13, `ReactDOM.render`                                             | Two majors behind, so no concurrent features or current types                                                           |
| Routing    | react-router-dom 5 (`Switch`, `component=`)                                | v5 API is gone since v6                                                                                                 |
| Build      | Webpack 4, webpack-dev-server 3, Babel                                     | Slow, unmaintained, and Dependabot keeps flagging them                                                                  |
| Language   | TypeScript 4.3, type-check never runs in the build                         | Type errors can ship                                                                                                    |
| Quality    | No tests, lint, formatter or CI                                            | No safety net for future features                                                                                       |
| Secrets    | GitHub OAuth `client_secret` hardcoded in `app/utils/api.ts` and committed | The credential is public and belongs to an OAuth app outside this account (likely the course's). It must leave the code |

As a result, every new feature starts with fighting the tooling, and the repo is unsafe to share as-is.

## Goals

Ship a modern, safe baseline today, so the next feature starts with building, not fighting the tooling.

1. Current stack: Vite, the latest React, React Router v8 and TypeScript 6.0.
2. Robust types: data from GitHub and the URL is validated with Zod, and the compiler enforces current conventions.
3. Guardrails: lint, format and type-check run in CI on every pull request.
4. No leaked credentials in the code or the live app.

## Non-goals

- No AI features. The app stays a plain client-side GitHub API app.
- No new user-facing features. Popular, Battle and Results behave as they do today.
- No visual redesign beyond what the upgrade forces.

## Scope

| Area                 | From                                                      | To                                                                                                                  |
| -------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Build and dev server | Webpack 4, webpack-dev-server 3, Babel, copy/html plugins | Vite with the React plugin. Babel and all Webpack config are removed                                                |
| UI library           | React 16.13                                               | React 19 (19.3.1 at upgrade), `createRoot`                                                                          |
| Language             | TypeScript 4.3, not checked in build                      | TypeScript 6.0, the newest version typescript-eslint supports (TS 7 once it does). `tsc -b` runs as part of `build` |

Routing moves from react-router-dom 5 to React Router v8 in declarative mode (`<BrowserRouter>` + `<Routes>`). `Switch` becomes `Routes`, `component=` becomes `element=`, and `location`/`history` props become `useLocation`/`useNavigate`/`useSearchParams`. Framework mode (loaders, SSR) stays out of scope. v8 (8.0.0, June 2026) was chosen over v7 on 2026-12-12: it is the current major, its breaking changes only touch framework and data modes, and `react-router-dom` is gone, so everything imports from `react-router`.

GitHub API calls go unauthenticated. The hardcoded `client_id`/`client_secret` are removed from the code. They belong to an OAuth app outside this account, so there is nothing to revoke on our side. The app accepts GitHub's limit of 60 requests per hour per visitor IP. When the limit is hit, it shows a clear message that includes the reset time. A token proxy (Netlify function) is deferred to a later feature.

External data is validated at the boundary with Zod. Each GitHub response and the Results URL query has a schema. The TypeScript types are inferred from those schemas, so types and checks cannot drift apart. Fields GitHub can return as `null` are typed as nullable. Invalid data fails with a readable error instead of a broken UI. `query-string` is replaced by React Router's `useSearchParams` plus a Zod schema.

Code follows current TypeScript conventions:

- No `enum`s. Use string-literal unions or `as const` objects instead.
- No `I`/`E` name prefixes.
- `tsconfig` turns on `strict`, `erasableSyntaxOnly`, `verbatimModuleSyntax` and `noUncheckedIndexedAccess`, so the compiler enforces these rules.
- Unused `prop-types` and `babel-plugin-syntax-dynamic-import` are removed. `react-icons` moves to its current major.

The package manager stays npm, with the existing `package-lock.json`. pnpm can be reconsidered later. Node is pinned to 26 ("Lithium"), the Active LTS line, supported until 2029-04-30 ([Node.js release schedule](https://github.com/nodejs/Release)). The version is pinned in `.nvmrc` with `engines` set to `>=26`, and it is used locally, in CI (`actions/setup-node` reads `.nvmrc`) and on Netlify.

Documentation:

- The root `README.md` is rewritten: what the app does, the stack, setup (Node 26, `npm ci`, `npm run dev`), scripts, and the GitHub rate-limit note.
- A new `docs/` folder holds all software engineering documents for the project, starting with this brief as `docs/product-brief.md`. `docs/README.md` indexes them. Later specs, ADRs (`docs/adr/`) and design notes go there too.
- `CLAUDE.md` at the root gives coding agents project context and rules, including Conventional Commits. It points to `docs/` instead of repeating it.

Quality baseline:

- ESLint (flat config) with typescript-eslint and React Hooks rules, plus Prettier for formatting.
- GitHub Actions CI on every pull request runs type-check, lint, format check and build. A failing step blocks merge.
- commitlint (`@commitlint/config-conventional`, header up to 72 characters) checks every commit in a pull request in CI. There is no local git hook. Dependabot uses `build`/`ci` prefixes, so its PRs pass.
- Netlify keeps doing deploys. Build settings live in `netlify.toml`, and Node comes from `.nvmrc`.
- Automated tests are deferred to a later iteration.

## Success criteria

The upgrade is done when every box below is ticked.

- [x] `npm run build` runs type-check and Vite build with zero errors
- [x] `npm run lint` passes with zero errors; Prettier check passes
- [x] GitHub Actions CI is green on the upgrade pull request
- [x] No `enum`, no `any` and no `I`/`E` prefixes remain in `app/`
- [x] Every GitHub response and the Results query is parsed by a Zod schema
- [x] No credentials anywhere in the app source
- [x] Netlify deploy preview works: Popular (all 6 languages), Battle, Results, the 404 page, theme toggle, and a deep link reload on `/battle/results`
- [ ] Rate-limit and unknown-user errors show a readable message
    - Unknown user: verified. Rate limit: the message is implemented but hasn't been exercised yet.
- [x] Dependabot shows no open alerts for removed Webpack/Babel packages
- [x] A new contributor can run the app from the README alone; `docs/` holds the product brief and an index

## Constraints and timeline

The target is to finish in one day, on 2026-12-12, as a single upgrade pull request with one commit per step. The order keeps the app runnable after each step:

1. Remove the hardcoded OAuth credentials from the code.
2. Replace Webpack and Babel with Vite. Move `index.html` to the root and `_redirects` into `public/`. Upgrade TypeScript and `tsconfig`.
3. Upgrade to the latest React (`createRoot`) and `react-icons`.
4. Migrate routing to React Router v8. Replace `query-string` with `useSearchParams`.
5. Add Zod schemas for the GitHub API and the Results query.
6. Apply the TypeScript conventions (enums, prefixes, stricter flags).
7. Add ESLint and Prettier, and fix the findings.
8. Add GitHub Actions CI with commitlint. Move Netlify build settings into `netlify.toml`. Verify the deploy preview. Rewrite the README.

If the day runs short, steps 1–4 and 8 are the minimum shippable cut. Steps 5–7 can follow as a second pull request.

## Risks

| Risk                                          | Impact                                                                        | Mitigation                                                              |
| --------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| No automated tests                            | Regressions are caught only by manual checks                                  | Manual checklist in Success criteria; tests are the first follow-up     |
| Unauthenticated 60 requests/hour limit        | Heavy use or shared IPs hit errors                                            | Readable rate-limit message; token proxy as a later feature             |
| Third-party credentials stay in git history   | We cannot revoke them. They raise API rate limits but grant no account access | Remove them from the code. A history rewrite is not needed              |
| Netlify build settings still point to Webpack | Deploy fails after merge                                                      | Resolved: `netlify.toml` builds with Vite, and the #10 deploy succeeded |

## Changes since the upgrade

| PR  | Change                                                                                                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- |
| #11 | Footer shows version, commit and build time. tsconfig is split into app and Node projects, so `typecheck` and `build` use `tsc -b` |
| #14 | Dependabot holds `typescript` below 6.1 until typescript-eslint supports TypeScript 7                                              |
| #17 | Security headers and a strict CSP in `public/_headers`                                                                             |
| #18 | URL and username validation with Zod. Unknown users are caught before the battle                                                   |
| #19 | Actions pinned to commit SHAs, zizmor job in CI, 7-day Dependabot cooldown                                                         |

The security audit ([`security-audit.md`](security-audit.md)) has the reasons for #17 to #19.
