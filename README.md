# Low T Medical Clinic

Development repository for LowTMedicalClinic.com. Public source repository; restricted recovery material stays outside Git.

## Quick start

Requires Node 22. In a local clone:

    npm ci --ignore-scripts
    npm run check
    npm run dev

Open http://127.0.0.1:4173. npm run build generates portable static files in dist/. The default build is a non-production preview. Production is blocked until explicit content and release approval. No deployment is automated.

## Status

Version 0.1.0 engineering foundation: eight draft pages, reusable navigation/layout, brand-token CSS, route validation, release gate, automated tests, and a local preview. The original website has not been recovered in full. No clinical data, live enrollment, payments or production integrations are included.

Start with [AGENTS.md](AGENTS.md), [architecture](docs/architecture.md), [recovery tracking](docs/recovery-ledger.md), [quality gates](docs/quality.md) and [release runbook](docs/release.md). The earlier disposable scaffold remains in preview/.

## Rights

Public visibility is not a grant of permission to use the Low T Medical Clinic name, trademarks, code or third-party assets. No open-source license is granted by this README.
