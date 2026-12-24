# Low T Medical Clinic — Codex instructions

This repository is public. Everything committed, including branches and history, is publicly readable. The owner controls writes. Keep private recovery records, internal business information, credentials and patient data outside Git. Never copy private document links into commits, issues, logs or pull requests. Use fictional test fixtures only.

## Scope and source authority
Reconstruct the patient-facing website for LowTMedicalClinic.com. The owner supplies authorized recovery references separately. Treat historical records as evidence, not production authorization. Separate verified original evidence, inferred behavior and newly authored implementation; record gaps. Do not access third-party systems without permission or claim parity from page counts.

## Current foundation
Read README.md and docs/architecture.md, docs/recovery-ledger.md, docs/quality.md and docs/release.md. Node 22, dependency-free static generation, route/content registry, reusable navigation/layout and shared styles. Use npm ci --ignore-scripts, npm run check and npm run dev. Preserve the previous preview/ scaffold but build from src/. Keep the implementation portable and avoid adding framework, dependency or data-store complexity without a documented reason.

## Development milestones and acceptance
1. Ingest approved references in a private workspace; reconcile public routes, original assets, content and known unknowns. Update the private recovery ledger; only public-safe implementation belongs here.
2. Reconstruct verified core pages and visual hierarchy; preserve draft status, noindex and safe local preview until reviewed. Add genuine, differentiated content and verified URLs only.
3. Extend reusable template families and interactive modules after requirements and safety review. Use synthetic inputs; clinical decision logic and live integrations remain disabled. Do not invent clinician relationships, eligibility, prices or location availability.
4. Run npm run check and add tests for every new feature. Review actual browser layout, WCAG accessibility, true 404, canonical behavior, security and performance. Report failures and unresolved gates.
5. Prepare a pull request, owner-reviewed release and rollback plan. A code merge is not launch authorization.

## Non-negotiables
No real patient data, clinical intake, payments, messaging, tracking, remote production integrations or automatic medical decisions. Never bypass release checks. No public deploy, DNS, email record or GoDaddy registrar change without explicit authorization. Use actual authentication on hosted previews; robots/noindex is not privacy. Keep medical, legal and operational claims pending qualified review. Do not commit private archive documents. Record material assumptions and approval status rather than silently filling gaps.
