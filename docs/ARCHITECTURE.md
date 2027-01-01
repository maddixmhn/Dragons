# ARX Studio: one foundation / 25 directions

Repository: https://github.com/maddixmhn/arx-studio. Existing Vercel preview: https://studio.maddix.ir; verify the actual deployed SHA.

- **Static studio:** Node build writes the registry landing to dist/index.html, the original template gallery to dist/gallery/index.html, each asset to dist/registry/<slug>/index.html, and all 25 commercial templates to dist/templates/<slug>/index.html. The Vercel configuration deploys this generated directory. No build-time packages or network dependency. Browser JS handles language/theme, gallery and registry search, and category-specific local interactions; English/light default. Each category renderer belongs to one of the three independent premium modules. Original artwork is in public/art; each has bilingual alt metadata.
- **Shared backend:** native Node HTTP API and SQLite via node:sqlite, schema contains only public template metadata, parameterized selectors, transaction seed. Local only by default, binds 127.0.0.1. Database is excluded from Git. Node >=22.13 required, node:sqlite may be experimental on certain releases.
- **Public Vercel preview:** static demo only; local API and SQLite are deliberately not included in a stateless Vercel deployment. Persistent database, authentication, payments and booking require a separate backend and credentials. Recommended production migration: PostgreSQL shared schema, per-tenant row authorization, migrations, audit and backups, scoped API keys in server-side env, parameterized SQL and validation. Start with one backend per environment; avoid deploying 25 copies of the same secrets.
- **Branch design:** main shows gallery at / and /gallery/. Each category branch contains one .dragon selection file and presents that template at / while retaining gallery and all shared routes. Branches are real commits, not duplicated copies. Maintain design library on main and regularly rebase/merge. Changes to shared files belong to main; no force-push.
- **Demo honesty:** 25 original site architectures, layouts and working local interactions are category-specific, not 25 production business backends. No transactions or medical/advice claims are implemented. External reference URLs are optional future work.

## API
GET /api/health, /api/templates and /api/templates/:slug. Read-only; other methods 405; unknown route 404. Seed persists on local /data/dragons.sqlite. Run npm run dev.

The 24 UI assets and their exact standalone source downloads are described in [REGISTRY.md](REGISTRY.md). The original Enterprise workbench and Portfolio casebook are documented in [CATEGORY-CONSOLIDATION.md](CATEGORY-CONSOLIDATION.md). They run locally with synthetic data; no real login, publication or backend is implied.
