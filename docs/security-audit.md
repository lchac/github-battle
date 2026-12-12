# Security audit

Audited 2026-12-12 against `main` at `c797532` (merge of #10), which is the code in production at https://suspicious-borg-74e440.netlify.app/. Fixes land in separate PRs, and each one updates the Status column below. Since the audit, `main` gained the footer (#11), the roadmap (#13) and a Dependabot rule (#14), none of which changes the findings.

**Result:** no high-severity findings. 3 medium and 6 low findings, plus 2 manual checks, both passed.

**Status (2026-12-12): complete.** 8 findings fixed (#17, #18, #19 and repo settings), L5 accepted, both manual checks passed. Production scores A+ on Mozilla HTTP Observatory.

## Threat model

GitHub Battle is a static single-page app on Netlify. It has no backend, login, cookies or stored user data. It reads the public GitHub REST API without credentials.

| What we protect                   | Threat                                                                              |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| Visitors' browsers                | Script injection through data the app renders (GitHub API fields, URL query params) |
| What Netlify serves               | A malicious npm package or GitHub Action, or a tampered build or deploy             |
| The repo, CI and Netlify accounts | Account takeover, over-privileged CI tokens, leaked secrets                         |

Untrusted inputs are GitHub API fields (`name`, `company`, `location`, `html_url`, `avatar_url`), the `playerOne`/`playerTwo` query params, usernames typed in Battle, npm packages, and GitHub Actions.

Out of scope: authentication, sessions, CSRF, server hardening and SQL, because none of them exist here. Rate-limit abuse is also out: the GitHub limit is per visitor IP.

## Findings

| ID  | Severity | Finding                                                                      | Status                     |
| --- | -------- | ---------------------------------------------------------------------------- | -------------------------- |
| M1  | Medium   | No security headers apart from HSTS                                          | Fixed 2026-12-12 (#17)     |
| M2  | Medium   | Secret scanning and push protection are off                                  | Fixed 2026-12-12 (setting) |
| M3  | Medium   | Default GitHub Actions token has write access and can approve PRs            | Fixed 2026-12-12 (setting) |
| L1  | Low      | URL schemas accept any scheme (`javascript:`, `data:`, `http:`)              | Fixed 2026-12-12 (#18)     |
| L2  | Low      | Usernames from the URL are only trimmed, not validated                       | Fixed 2026-12-12 (#18)     |
| L3  | Low      | GitHub Actions are pinned to major tags, not commit SHAs                     | Fixed 2026-12-12 (#19)     |
| L4  | Low      | `actions/checkout` keeps the token in `.git/config` during jobs              | Fixed 2026-12-12 (#19)     |
| L5  | Low      | Third-party OAuth credentials remain in git history                          | Accepted                   |
| L6  | Low      | 35 stale Dependabot alerts are open, and Dependabot security updates are off | Fixed 2026-12-12 (setting) |
| C1  | Manual   | 2FA on the GitHub and Netlify accounts                                       | Passed                     |
| C2  | Manual   | Netlify deploy previews for fork PRs and build environment variables         | Passed                     |

### M1. No security headers apart from HSTS

Production sends `strict-transport-security: max-age=31536000; includeSubDomains; preload` and redirects HTTP to HTTPS. There is no `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options` or `frame-ancestors`, `Referrer-Policy` or `Permissions-Policy`. The repo has no `public/_headers` file and no `[[headers]]` in `netlify.toml`.

Impact: no second line of defense if an injection bug ever lands, and the site can be framed by any page (clickjacking). The app has no sensitive actions, so the framing risk is low.

Recommendation: add `public/_headers` with a CSP allowing `'self'`, `connect-src https://api.github.com` and `img-src` for GitHub avatars (`avatars.githubusercontent.com`, `github.com`), plus `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and a minimal `Permissions-Policy`. Check with Mozilla HTTP Observatory.

Fixed 2026-12-12 in #17: `public/_headers` sets a strict CSP (`script-src 'self'`, `style-src 'self'`, GitHub avatar hosts for images, `api.github.com` for fetch, `frame-ancestors 'none'`), `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. Mozilla HTTP Observatory: A+ (130/100, 12/12 tests) on the deploy preview, then on production after merge ([report](https://developer.mozilla.org/en-US/observatory/analyze?host=suspicious-borg-74e440.netlify.app)). On Deploy Preview URLs only, the CSP blocks Netlify's injected review toolbar (inline `style` and an `app.netlify.com` frame). Production doesn't get that script.

### M2. Secret scanning and push protection are off

`security_and_analysis` shows `secret_scanning`, `secret_scanning_push_protection`, non-provider patterns and validity checks all `disabled`. Both are free for public repos. Push protection would have blocked the 2020 OAuth secret at push time, and secret scanning would flag it in history (L5).

Recommendation: enable secret scanning and push protection in Settings → Code security.

Fixed 2026-12-12: secret scanning and push protection enabled (verified with the API: both `enabled`).

### M3. Default GitHub Actions token has write access and can approve PRs

The repo's default workflow permissions are `write`, and `can_approve_pull_request_reviews` is `true`. `ci.yml` overrides this with `permissions: contents: read`, so today's CI is fine. Any future workflow without its own `permissions` block would get a write token.

Recommendation: set the default to read-only and turn off "Allow GitHub Actions to create and approve pull requests". release-please (roadmap item 4) uses its own token, so it doesn't need either.

Fixed 2026-12-12: default workflow permissions set to `read`, and Actions can no longer approve pull requests (verified with the API).

### L1. URL schemas accept any scheme

`z.url()` accepts `javascript:alert(1)`, `data:text/html,…`, `vbscript:` and `http:` (tested with Zod 4.6.7). `html_url` and `avatar_url` go straight into `href` and `src` in `Card`, `Popular` and `Results`.

Mitigations already in place: React 19 replaces `javascript:` URLs in `href` and `src` with a blocked placeholder ("React has blocked a javascript: URL as a security precaution"). The values come from GitHub over HTTPS, and users can't set them. Browsers block top-level `data:` navigation.

Recommendation: restrict the URL schemas to `https:` (for example `z.url({ protocol: /^https$/ })`) as defense in depth, matching the validated-boundary rule in `CLAUDE.md`.

Fixed 2026-12-12: `html_url` must be `https:` on `github.com`, and `avatar_url` must be `https:` on `avatars.githubusercontent.com`. Other schemes, hosts and lookalike domains are rejected. Checked against live profile and search responses.

### L2. Usernames from the URL are only trimmed, not validated

`battleParamsSchema` accepts any non-empty string. API paths encode it with `encodeURIComponent`, so there is no path injection into `api.github.com`. However:

- The error text echoes it, so `?playerOne=Your account is locked, call …` renders "Your account is locked, call … doesn't exist" (text-only content spoofing on a shareable link).
- Battle builds `https://www.github.com/${username}` links and image URLs from typed input without encoding. The input is self-typed, and the host is fixed.

Recommendation: validate usernames against GitHub's rules (`^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$`) in one schema, used by Battle and Results.

Fixed 2026-12-12: one `githubUsernameSchema` (letter or digit first, then letters, digits and hyphens, 39 max) validates the results query and the Battle form. Spaces, sentences, `../` and HTML are rejected. Battle also encodes usernames in its `github.com` URLs.

### L3. GitHub Actions are pinned to major tags

`ci.yml` uses `actions/checkout@v7` and `actions/setup-node@v7`. The repo allows all actions (`allowed_actions: all`, `sha_pinning_required: false`). A moved or compromised tag would run new code in CI. The token is read-only and there are no secrets, which limits the impact.

Recommendation: pin to full commit SHAs with a version comment. The existing Dependabot `github-actions` config keeps them updated. Optionally restrict allowed actions to GitHub-owned and verified creators.

Fixed 2026-12-12: all actions are pinned to full commit SHAs with the version in a comment (`actions/checkout` v7.0.1, `actions/setup-node` v7.2.0, `zizmorcore/zizmor-action` v0.9.2). A new CI job runs zizmor 1.33.1 on every pull request and push to `main`. Dependabot now waits 7 days before proposing a new release. zizmor reported 10 findings on `main` (4 high, 2 medium, 2 low) and none after the fix, including with `--persona auditor`.

### L4. `actions/checkout` keeps the token in `.git/config`

`persist-credentials` defaults to `true`, so the job token stays on disk for later steps, including `npm ci` install scripts. Impact is limited by the read-only token.

Recommendation: set `persist-credentials: false` on both checkouts.

Fixed 2026-12-12: `persist-credentials: false` on every checkout. PR commit SHAs reach commitlint through environment variables instead of inline `${{ }}` expressions.

### L5. Third-party OAuth credentials remain in git history

The GitHub OAuth `client_id`/`client_secret` added in `e1da283` (2020-10-11) were removed from the code in `1109ab8`, but stay in history. They are not in the production bundle (verified: no match in `/assets/index-BWn_Hw7n.js`, and no source maps served). The account has no OAuth Apps, so the credentials belong to a third party (likely the course's) and can't be revoked here. An OAuth app secret only raises API rate limits and gives no access to accounts.

Secret scanning, enabled under M2, reported 0 alerts after scanning history. It didn't flag this OAuth client secret, so this finding stays a manual record.

Decision (2026-12-12): **accepted**. History is not rewritten. Reasons: a rewrite would break every existing clone and PR, and the value has been public since 2020. Optionally tell the course author.

### L6. 35 stale Dependabot alerts are open, and security updates are off

35 open alerts (5 critical, 10 high, 10 moderate, 10 low) all point at packages removed with Webpack (`webpack-dev-server`, `node-forge`, `elliptic`, `loader-utils`…) or at patched versions now in the lockfile (`ansi-regex` 6.6.0, `json5` 2.2.3, `postcss` 8.5.35). `npm audit` on `main` reports 0 vulnerabilities. The alerts haven't auto-closed, and the dependency graph SBOM endpoint returns 404, so GitHub may not have re-analyzed the lockfile. Separately, `dependabot_security_updates` is `disabled`: security fixes only come with the monthly version updates.

Recommendation: confirm the dependency graph is on and re-analyzing, dismiss or close the stale alerts so real ones stand out, and enable Dependabot security updates.

Fixed 2026-12-12: Dependabot security updates enabled. The 35 stale alerts were dismissed with a reason and comment: 31 as `not_used` (packages removed in #10) and 4 as `inaccurate` (locked versions outside the vulnerable range). Open alerts: 0.

### C1. 2FA on the GitHub and Netlify accounts (passed)

The `gh` token can't read the 2FA status (`two_factor_authentication: null`), so this was checked by hand. The owner confirmed on 2026-12-12 that 2FA is enabled on both the GitHub and Netlify accounts.

### C2. Netlify fork-PR previews and environment variables (passed)

Checked by the owner in the Netlify UI on 2026-12-12 (screenshots):

- Untrusted deploys policy: **Require approval**. Deploy previews for PRs from forks by non-members wait for approval before running their code.
- Project environment variables: **none set**. Team-level variables weren't in the screenshot. If any are added later, scope them away from deploy previews.

## What passed

- **Dependencies:** `npm audit` reports 0 vulnerabilities, for all packages and for production only. All 254 lockfile packages resolve from `registry.npmjs.org` with integrity hashes. No unreviewed install scripts. Production dependencies are `react`, `react-dom`, `react-router`, `react-icons` and `zod`.
- **Bundle:** no secrets, no source maps, and no `.env` or `.git` files served (those paths return the SPA's `index.html`).
- **Transport:** HTTPS only, with HTTP → HTTPS 301 and HSTS with `preload`.
- **Rendering:** no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `document.write` or `target=_blank` in `app/`. React escapes all text. GitHub data is validated by Zod at one boundary, and API path segments are encoded.
- **CI:** uses `pull_request`, not `pull_request_target`. `permissions: contents: read`. No `${{ }}` expressions in `run:` (since #19, PR SHAs reach commitlint through `env`), so there is no script injection. No secrets in the workflows.
- **Repo access:** one collaborator (`lchac`), no deploy keys, no webhooks. `main` is protected with required checks, admins included, and no force pushes or deletions.
- **Privacy:** no cookies, storage or analytics. Avatars load from GitHub, which receives the site origin as referrer under the browser default policy.
- **Fork PRs:** Actions need approval for first-time contributors.

## How this audit was done

`npm audit` (all and `--omit=dev`), `npm install-scripts ls`, a lockfile source and integrity check, GitHub REST API (`security_and_analysis`, Dependabot alerts, Actions permissions, collaborators, keys, hooks, branch protection), a regex scan of all git history for tokens and keys, `curl` of production headers, the bundle, and the HTTP redirect, a Zod scheme test, and a review of `app/`, `ci.yml`, `dependabot.yml` and `netlify.toml`. gitleaks, zizmor and Mozilla Observatory weren't run during the audit. Later, Observatory scored the headers fix A+ (M1), and zizmor checked and now guards the workflows (L3, L4). gitleaks is still to run.
