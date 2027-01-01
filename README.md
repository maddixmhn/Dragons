# ARX STUDIO — Original UI registry & 25 commercial templates

> Original bilingual commercial website starter concepts. Fictional dragon names are internal branch codenames and palette inspirations only. Independent and open to contributions; no franchise artwork or private client source.

**25 commercial website concepts · 24 UI assets · English + Persian · Light + Dark · Zero build dependencies**

## Quick start
Node 22.13+ (24 recommended).
```sh
npm run build   # dist/ static gallery
npm run dev     # local gallery and shared SQLite read-only API on 127.0.0.1:3000
npm test        # routes, content, API and catalog verification
```
Repository: https://github.com/maddixmhn/arx-studio. Canonical preview: https://studio.maddix.ir · fallback: https://arx-studio-maddix.vercel.app. Verify the deployed SHA before claiming the registry or category enhancements are live. Deploy on Vercel using the included vercel.json (build npm run build, output dist). This is a static deployment; the optional persistent API needs its own host.

## UI registry

The studio landing page also exposes 24 original, dependency-free UI assets at `/registry/`: 12 components, six backgrounds and six motion effects. Each item has a localized detail route, a live preview, a width/accent control, a complete downloadable standalone HTML file and code-copy view. The catalog can be filtered by type or searched in English and Persian. The original 25 category routes and optional local SQLite API are preserved. The category guide copies use the canonical preview hostname.

See [Registry architecture and QA](docs/REGISTRY.md) for the asset index, source contract, limits and test commands.

The Enterprise template includes an original synthetic content workbench (local path: `/templates/balerion/#a-workbench`), and Portfolio includes an original accessible casebook (local path: `/templates/dreamfyre/#a-casebook`). See [category consolidation](docs/CATEGORY-CONSOLIDATION.md) for boundaries and testing. Neither feature imports a prior project or real client data.


## Explore
Main branch is the studio landing page; the original template gallery remains at /gallery/. Each template has an independent route and named branch, with common backend and design tokens. Original professional visuals and distinct category-specific layouts with working local interactions, light default, Persian RTL toggle, responsive and reduced-motion design. The demo frontends are not complete production backends. Each branch has a dedicated category guide under docs/templates/ and a prepared branch-root README in docs/branches/<slug>.md.

| Codename / branch | Category | Preview | Developer guide |
|---|---|---|---|
| `balerion` | Enterprise / سازمانی | /templates/balerion/ | [Guide](docs/templates/balerion.md) |
| `dreamfyre` | Portfolio / پورتفولیو | /templates/dreamfyre/ | [Guide](docs/templates/dreamfyre.md) |
| `rhaegal` | Sustainability / پایداری | /templates/rhaegal/ | [Guide](docs/templates/rhaegal.md) |
| `vhagar` | Industrial / صنعتی | /templates/vhagar/ | [Guide](docs/templates/vhagar.md) |
| `meraxes` | Corporate / شرکتی | /templates/meraxes/ | [Guide](docs/templates/meraxes.md) |
| `drogon` | E-commerce / فروشگاه | /templates/drogon/ | [Guide](docs/templates/drogon.md) |
| `viserion` | Luxury & jewelry / لوکس و جواهر | /templates/viserion/ | [Guide](docs/templates/viserion.md) |
| `caraxes` | Fitness / تناسب اندام | /templates/caraxes/ | [Guide](docs/templates/caraxes.md) |
| `syrax` | SaaS / نرم‌افزار ابری | /templates/syrax/ | [Guide](docs/templates/syrax.md) |
| `meleys` | Fashion / مد و پوشاک | /templates/meleys/ | [Guide](docs/templates/meleys.md) |
| `sunfyre` | Beauty / زیبایی | /templates/sunfyre/ | [Guide](docs/templates/sunfyre.md) |
| `vermithor` | Finance / مالی | /templates/vermithor/ | [Guide](docs/templates/vermithor.md) |
| `silverwing` | Healthcare / سلامت | /templates/silverwing/ | [Guide](docs/templates/silverwing.md) |
| `seasmoke` | Logistics / لجستیک | /templates/seasmoke/ | [Guide](docs/templates/seasmoke.md) |
| `tessarion` | Education / آموزش | /templates/tessarion/ | [Guide](docs/templates/tessarion.md) |
| `moondancer` | Events / رویداد | /templates/moondancer/ | [Guide](docs/templates/moondancer.md) |
| `vermax` | Travel / گردشگری | /templates/vermax/ | [Guide](docs/templates/vermax.md) |
| `arrax` | Real estate / املاک | /templates/arrax/ | [Guide](docs/templates/arrax.md) |
| `tyraxes` | Developer docs / مستندات توسعه‌دهنده | /templates/tyraxes/ | [Guide](docs/templates/tyraxes.md) |
| `stormcloud` | News & weather / خبر و هواشناسی | /templates/stormcloud/ | [Guide](docs/templates/stormcloud.md) |
| `morning` | Restaurant / رستوران | /templates/morning/ | [Guide](docs/templates/morning.md) |
| `quicksilver` | Creative agency / آژانس خلاق | /templates/quicksilver/ | [Guide](docs/templates/quicksilver.md) |
| `grey-ghost` | Cybersecurity / امنیت سایبری | /templates/grey-ghost/ | [Guide](docs/templates/grey-ghost.md) |
| `sheepstealer` | Farm & food / کشاورزی و غذا | /templates/sheepstealer/ | [Guide](docs/templates/sheepstealer.md) |
| `cannibal` | Gaming / بازی | /templates/cannibal/ | [Guide](docs/templates/cannibal.md) |

## Repository structure
- src/catalog.mjs — categories, localized text and original visual tokens
- scripts/build.mjs — static page generator
- public — shared styles and language/theme/filter interactions
- server/index.mjs — optional common local read-only SQLite backend
- docs — architecture and provenance
- tests — verification
- .dragon — selected template on a category branch, absent on main

Read [architecture](docs/ARCHITECTURE.md), [original source and licenses](docs/PROVENANCE.md), [contributing](CONTRIBUTING.md) and [security](SECURITY.md). MIT license applies to our original code, not literary/franchise naming. No commercial endorsement or rights to third-party assets are granted.

## فارسی
استودیو ARX شامل ۲۵ قالب مستقل نمایشی برای ۲۵ حوزه کاربردی است. حالت روشن و انگلیسی پیش‌فرض، حالت تیره با بافت و رنگ اختصاصی و رابط فارسی راست‌به‌چپ دارد. نسخه گالری استاتیک و بک‌اند SQLite محلی فقط‌خواندنی است؛ رزرو، ورود کاربر، خرید و اطلاعات واقعی فعال نیستند. توسعه جامعه آزاد است و رعایت مجوزها، دسترس‌پذیری و امنیت الزامی است.

Optional browser QA (if Playwright and Chromium are installed): `npm run build && node scripts/browser-smoke.mjs`. It tests the 25 routes on a local HTTP server, search, persistence and mobile layout; it is not a required dependency. Version 0.2 automated structure, HTTP/SQLite, local interaction logic and art-asset tests passed; Chromium execution was blocked by a missing browser binary. Browser QA remains a release gate.

## Optional full-stack commerce starter
Run `npm run commerce` for the loopback-only [SQLite commerce demo](docs/COMMERCE-STARTER.md): synthetic catalog and integer-cent quotes, transactional stock updates, idempotent local orders and a read-only receipt. No real payment, identity or customer data; static Vercel gallery is independent. Architecture evolved from common storefront requirements, no private client code/assets included.

## Curated development toolchain
[Machine-readable per-category catalog](tooling/catalog.json): optional UI frameworks, domain projects, skills, MCP and plugins; not auto-installed, enable only reviewed components.
