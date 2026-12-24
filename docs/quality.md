# Acceptance criteria

## Automated foundation
npm run check must pass on a clean checkout: public-file guard, native tests, deterministic static preview build. Automated tests cover route validity, duplicate paths/titles, HTML escaping, internal links, 404 artifact, no active forms or scripts, indexing rules, header policy and production release rejection. Synthetic approved fixtures exercise sitemap/canonical output without approving real pages. Tests also exercise content-review digest invalidation, core color contrast and a real loopback HTTP preview with status codes and response headers.

## Repository administrator gates
Enable GitHub main-branch rules: pull requests with required successful Verify public-safe build check, no force pushes/deletions, owner review as appropriate. For a sole maintainer, avoid requiring an unavailable second reviewer. Enable secret scanning and push protection, review connected apps and collaborators, use MFA and recovery methods. Consider signed commits and review commit-email privacy. Verify private vulnerability reporting and independent backup/restore. These settings require actual administrator verification, not a markdown checkbox.

## Manual gates
Check the actual rendered browser UI on mobile/desktop and keyboard/screen reader. Validate focus, contrast, navigation and no overflow; measure performance and accessibility on hosted preview. Verify true HTTP status codes and headers; review accurate clinical and legal content with qualified reviewers. Reconcile every approved URL against the evidence ledger. Test availability and data handling only with synthetic fixtures. Document unresolved findings and get owner approval before release.

A passing foundation check does not establish medical compliance, historical feature parity or production readiness.
