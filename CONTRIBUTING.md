# Development workflow

1. Read AGENTS.md and the architecture and release guides.
2. Use Node 22 and npm ci --ignore-scripts. Use npm run dev for a loopback-only preview.
3. Make narrowly scoped changes on a branch. Keep approved private references outside the repository. Add only releasable code, text and assets.
4. Update route records and tests for changed behavior. Run npm run check. Inspect pages at 375, 768, 1024 and 1440 px and with keyboard navigation.
5. Open a pull request; require successful checks and owner review before merging. Avoid force pushes and protect main once the owner configures the rule.
6. Follow docs/release.md for any proposed release. A merge is not authorization to deploy.

Use documented evidence, explicit assumptions and marked gaps. Do not invent historical content or claim restored functionality without proof.
