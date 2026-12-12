# GitHub Battle

Browse the most-starred GitHub repositories by language, or battle two GitHub users: each player scores followers × 3 plus the total stars of their public repos.

Live: https://suspicious-borg-74e440.netlify.app/

## Stack

React 19, React Router 8, TypeScript 6, Zod 4, Vite 8. Lint with ESLint (typescript-eslint, type-aware) and format with Prettier. CI runs on GitHub Actions and Netlify deploys.

## Getting started

Requires Node 26 (see `.nvmrc`).

```sh
nvm use
npm ci
npm run dev
```

Then open http://localhost:5173.

## Scripts

| Script                            | What it does                            |
| --------------------------------- | --------------------------------------- |
| `npm run dev`                     | Start the Vite dev server               |
| `npm run build`                   | Type-check, then build to `dist/`       |
| `npm run preview`                 | Serve the production build locally      |
| `npm run typecheck`               | Run `tsc -b` (app and Vite config)      |
| `npm run lint`                    | Run ESLint                              |
| `npm run format` / `format:check` | Format with Prettier / check formatting |

## GitHub API rate limit

The app calls the public GitHub REST API without credentials, so each visitor gets 60 requests per hour. A battle uses 4 requests and each Popular language uses 1. In development, React StrictMode runs effects twice, so battles use 8. When the limit is hit, the app shows when it resets.

## Security headers

`public/_headers` sets a strict Content Security Policy and other security headers on Netlify. The policy only allows images from GitHub's avatar hosts and API calls to `api.github.com`. If you load anything from a new host, add it to the policy, or the browser will block it. `vite dev` doesn't apply these headers, so check a deploy preview.

## Contributing

- Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). CI checks them with commitlint on every pull request.
- Every pull request must pass type-check, lint, format check and build. CI also runs [zizmor](https://docs.zizmor.sh/) on the workflows.
- Engineering docs (product brief, specs, ADRs) live in [`docs/`](docs/README.md). Agent rules live in [`CLAUDE.md`](CLAUDE.md).

## History

This was my first React project, modernized in December 2026. The original README, kept as written:

> ### My First React Project
>
> Following the Tyler McGinnis' React course. Then the Alex Anderson's TypeScript course.
>
> You can check my [Github Battle App](https://suspicious-borg-74e440.netlify.app/)
