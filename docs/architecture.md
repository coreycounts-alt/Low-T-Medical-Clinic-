# Architecture decision — 0.1.0 foundation

## Static first
Use Node 22, standard JavaScript modules, native node:test and static HTML output. There are no third-party runtime or build dependencies in this milestone. This is a deliberate reversible choice: the website is primarily public educational content, and portable static output is simple to host, crawl, validate and back up. Adopt a typed framework or client components in a later separately reviewed decision if verified interaction requirements justify them. Do not introduce a database to serve public pages without a clear need.

## Structure
- src/content/routes.json: public-safe route/content registry with review state, canonical flag and provenance.
- src/content/release.json: default-deny release record. Approved content must have non-sensitive review references and a matching SHA-256 digest of the reviewed route registry.
- src/lib/validation.mjs and site.mjs: deterministic route and output contracts, release gate and SEO/headers generation.
- src/components and src/layouts: reusable page rendering.
- src/styles: semantic design tokens, responsive layout, typography fallbacks. Obtain verified licensed fonts and media separately.
- scripts: build, localhost preview and basic restricted-file guard.
- tests: native unit and generated-output tests.
- dist: disposable generated build; never commit.
- preview: initial legacy scaffold, not the build source.
- docs: public-safe engineering documentation only.

## Migration boundaries
Keep existing path candidates, but canonical slash behavior and redirects require source evidence and hosting tests. Draft preview pages are newly authored and not an exact recovery. For larger verified inventories, extend the route model with pagination, reviewed references and sharded sitemap generation only when required. Do not generate pages to satisfy a numeric sitemap target. Use real 404/410 behavior and reviewed redirects, not a universal homepage fallback. Clinical intake, calculators involving medical decisions, patient accounts, vendor integrations and checkout are separate gated workstreams with synthetic fixtures only until approved.

The public Git history is readable to everyone. A private work environment and separate restricted recovery archive remain required.
