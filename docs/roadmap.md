# Roadmap

Planned work after the modernization (see [product brief](product-brief.md)), in order. Take the top item first. When an item ships, delete it here and link its PR from the docs index or an ADR if it made a decision.

Each audit produces a findings doc in `docs/` (like [`security-audit.md`](security-audit.md), shipped 2026-12-12 in #15, #17, #18 and #19) and fixes in separate PRs. Each finding gets a severity (high, medium or low) and a fix or an accepted-risk note.

## 1. Code audit

Why: the code was migrated step by step. Check that it now reads as one consistent codebase before building features on it.

Scope:

- Structure and naming: `app/component/` versus `components/`, file layout, where types and schemas live.
- React practices: data fetching in effects (race handling, double fetch in StrictMode), `useReducer` usage, lazy routes, context.
- Error and loading states across Popular, Battle and Results.
- CSS: unused rules, theme handling, inline styles versus classes.
- Bundle size and code splitting (`vite build` output).
- Consistency with `CLAUDE.md` rules. Add any rule the audit shows is missing.

Done when: findings doc merged and agreed refactors done in small PRs.

## 2. Accessibility audit

Why: no accessibility pass has been done. The target is WCAG 2.2 level AA.

Scope:

- Automated checks with axe or Lighthouse on every route, in both themes.
- Keyboard: tab order, visible focus, and everything usable without a mouse (tooltips are hover-only today).
- Screen reader names: the theme toggle is an emoji-only button with no accessible label, and the icon-only reset button in Battle has none either.
- Forms: both player inputs use `id='username'` (duplicate IDs break the label link).
- Colour contrast in light and dark themes, including the faded footer.
- Loading and error messages announced to assistive tech (live regions), page titles per route, heading order.

Done when: findings doc merged, axe shows no serious or critical issues, and a manual keyboard pass is clean.

## 3. Releases with release-please

Why: the footer shows the version from `package.json`, which stays `1.0.0` until something bumps it.

Scope: `googleapis/release-please-action` on pushes to `main`, `CHANGELOG.md`, tags and GitHub Releases. Give it a fine-grained token or GitHub App token, stored as a repo secret. The default `GITHUB_TOKEN` won't work: the repo blocks Actions from creating PRs (security audit M3), and PRs it opens wouldn't trigger the required CI checks anyway.

Done when: a release PR is merged and the footer shows the new version.

## 4. Automated tests

Why: deferred in the brief. Today regressions are caught only by manual checks.

Scope: Vitest and React Testing Library. Unit tests for scoring and schemas, and render tests for Popular, Battle and Results with the GitHub API faked. Add `npm test` to CI.

Done when: tests run in CI on every pull request and cover the battle score, schema parsing and the three routes.

## 5. Secrets scan with gitleaks

Why: the security audit scanned git history with a regex, not a dedicated scanner, and GitHub secret scanning didn't flag the known 2020 OAuth secret (L5).

Scope: run gitleaks over the full history. Record findings in `docs/security-audit.md`. Each one is either the known L5 secret or a new finding to fix or accept.

Done when: gitleaks results are recorded in the audit doc.
