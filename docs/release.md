# Release and recovery runbook

## Local review
Use Node 22: npm ci --ignore-scripts, npm run check, npm run dev. The server listens only on 127.0.0.1:4173. It returns real 404s for unknown routes. The default static build creates dist/ with noindex metadata and response-header configuration, no public sitemap, and robots.txt disallowing crawlers. These controls are not authentication.

## Cloudflare preview (not configured by this repository)
When explicitly authorized, create a company-controlled Pages project. Build command: npm run build. Output directory: dist. Use access-controlled preview hosting and verify direct URL access from an unauthenticated session. Do not connect a production custom domain or enable automatic production deployment during development. For static assets, Cloudflare Pages reads _headers; test these response headers on actual hosting. Verify slash/canonical behavior and a real 404. Reference: https://developers.cloudflare.com/pages/configuration/headers/

## Production approval
A production build must use the separate explicit command npm run build:production with LOWT_RELEASE_ID matching a reviewed release record. Every route must be approved, have a non-sensitive review reference and date, and have its canonical confirmed. Record contentDigest from routeDigest(routes) in src/lib/validation.mjs only after review; editing the reviewed route registry invalidates that release digest. This ties review to route data, not to all other source or hosting changes; independently approve the release commit and artifact. Owner, clinical/compliance and applicable security approvals are separate from engineering tests. Release config is currently false. This is a software guardrail, not authorization or access control. Do not change the flags to bypass review.

Before publishing: verify accurate service availability, clinical copy, prices and policies; asset rights; manual browser and WCAG review; complete approved route and redirect map; no patient data; secret scanning; access and backup checks. Test build on the protected preview and inspect security headers, crawler rules, canonical URLs, XML sitemap, performance and redirects. Owner approves the exact release and deployment plan.

## Domain cutover and rollback
Registrar remains GoDaddy. Export current DNS zone, document nameservers/DNSSEC and preserve MX, SPF, DKIM, DMARC, verification records and existing subdomains. Change only the approved website records after testing. Validate apex and www, TLS, HTTP-to-HTTPS, mail and existing subdomains. Preserve prior approved release artifact and DNS records for rollback. If production is unsafe, return to a tested owner-controlled holding page; do not rely on an inaccessible former provider.

Maintain an independent, access-controlled repository mirror/backup and approved release artifact with commit ID and checksum. Rehearse restore periodically. Submit the approved sitemap only after cutover and monitor Search Console. No changes to Cloudflare or GoDaddy are made by the build or CI.
