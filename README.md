# DRAGONS — Twenty-five worlds, one foundation

> Original bilingual web template concepts inspired by the names of 25 fictional dragons. Unofficial, independent and open to contributions. No franchise artwork or private client source.

🌐 **[Explore all 25 live templates](https://dragons-tau.vercel.app)** · [Browse branches](https://github.com/maddixmhn/Dragons/branches)

**25 categories · English + Persian · Light + Dark · 6 layouts · 7 CSS textures · Zero build dependencies**

## Quick start
Node 22.13+ (24 recommended).
```sh
npm run build   # dist/ static gallery
npm run dev     # local gallery and shared SQLite read-only API on 127.0.0.1:3000
npm test        # routes, content, API and catalog verification
```
Deploy on Vercel using the included vercel.json (build npm run build, output dist). This is a static deployment; the optional persistent API needs its own host. Public Vercel gallery: https://dragons-tau.vercel.app — the home route and all 25 template routes returned HTTP 200 at release verification.

## Explore
Main branch is the gallery. Each template has an independent route and named branch, with common backend and design tokens. Original CSS art and category-specific copy, light default and Persian RTL toggle, responsive and reduced-motion design.

| Dragon / branch | Category | Preview |
|---|---|---|
| `balerion` | Enterprise / سازمانی | [Live preview](https://dragons-tau.vercel.app/templates/balerion/) |
| `dreamfyre` | Portfolio / پورتفولیو | [Live preview](https://dragons-tau.vercel.app/templates/dreamfyre/) |
| `rhaegal` | Sustainability / پایداری | [Live preview](https://dragons-tau.vercel.app/templates/rhaegal/) |
| `vhagar` | Industrial / صنعتی | [Live preview](https://dragons-tau.vercel.app/templates/vhagar/) |
| `meraxes` | Corporate / شرکتی | [Live preview](https://dragons-tau.vercel.app/templates/meraxes/) |
| `drogon` | E-commerce / فروشگاه | [Live preview](https://dragons-tau.vercel.app/templates/drogon/) |
| `viserion` | Luxury & jewelry / لوکس و جواهر | [Live preview](https://dragons-tau.vercel.app/templates/viserion/) |
| `caraxes` | Fitness / تناسب اندام | [Live preview](https://dragons-tau.vercel.app/templates/caraxes/) |
| `syrax` | SaaS / نرم‌افزار ابری | [Live preview](https://dragons-tau.vercel.app/templates/syrax/) |
| `meleys` | Fashion / مد و پوشاک | [Live preview](https://dragons-tau.vercel.app/templates/meleys/) |
| `sunfyre` | Beauty / زیبایی | [Live preview](https://dragons-tau.vercel.app/templates/sunfyre/) |
| `vermithor` | Finance / مالی | [Live preview](https://dragons-tau.vercel.app/templates/vermithor/) |
| `silverwing` | Healthcare / سلامت | [Live preview](https://dragons-tau.vercel.app/templates/silverwing/) |
| `seasmoke` | Logistics / لجستیک | [Live preview](https://dragons-tau.vercel.app/templates/seasmoke/) |
| `tessarion` | Education / آموزش | [Live preview](https://dragons-tau.vercel.app/templates/tessarion/) |
| `moondancer` | Events / رویداد | [Live preview](https://dragons-tau.vercel.app/templates/moondancer/) |
| `vermax` | Travel / گردشگری | [Live preview](https://dragons-tau.vercel.app/templates/vermax/) |
| `arrax` | Real estate / املاک | [Live preview](https://dragons-tau.vercel.app/templates/arrax/) |
| `tyraxes` | Developer docs / مستندات توسعه‌دهنده | [Live preview](https://dragons-tau.vercel.app/templates/tyraxes/) |
| `stormcloud` | News & weather / خبر و هواشناسی | [Live preview](https://dragons-tau.vercel.app/templates/stormcloud/) |
| `morning` | Restaurant / رستوران | [Live preview](https://dragons-tau.vercel.app/templates/morning/) |
| `quicksilver` | Creative agency / آژانس خلاق | [Live preview](https://dragons-tau.vercel.app/templates/quicksilver/) |
| `grey-ghost` | Cybersecurity / امنیت سایبری | [Live preview](https://dragons-tau.vercel.app/templates/grey-ghost/) |
| `sheepstealer` | Farm & food / کشاورزی و غذا | [Live preview](https://dragons-tau.vercel.app/templates/sheepstealer/) |
| `cannibal` | Gaming / بازی | [Live preview](https://dragons-tau.vercel.app/templates/cannibal/) |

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
مجموعه دراگونز شامل ۲۵ قالب مستقل نمایشی برای ۲۵ حوزه کاربردی است. حالت روشن و انگلیسی پیش‌فرض، حالت تیره با بافت و رنگ اختصاصی و رابط فارسی راست‌به‌چپ دارد. نسخه گالری استاتیک و بک‌اند SQLite محلی فقط‌خواندنی است؛ رزرو، ورود کاربر، خرید و اطلاعات واقعی فعال نیستند. توسعه جامعه آزاد است و رعایت مجوزها، دسترس‌پذیری و امنیت الزامی است.

Optional browser QA (if Playwright and Chromium are installed): `npm run build && node scripts/browser-smoke.mjs`. It tests the 25 routes on a local HTTP server, search, persistence and mobile layout; it is not a required dependency. On this initial build, automated HTTP/SQLite tests passed; Chromium execution was blocked by a missing browser binary. Browser QA remains a release gate.
