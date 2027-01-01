# Original UI registry
The first registry increment is a dependency-free HTML/CSS/JavaScript collection using the existing static build, with no new framework, runtime service, installation command, or third-party design asset. React Bits and 21st.dev inspired the *idea* of an explorable asset library; no code, design reproduction, demo branding, images, screenshots or remote data were copied.

## 24 assets
- Components (12): action button, metric card, segmented navigation, validated local form, native accordion, dashboard filter, command palette, confirmation dialog, interactive bar chart, pricing toggle, notification toast and token preference.
- Backgrounds (6): aurora field, perspective signal grid, static deterministic particles, original procedural SVG paper grain, contour lines, prismatic mesh.
- Effects (6): viewport reveal, stagger, pointer magnetic button, text transition, pointer parallax, finite border trace. No infinite loops or WebGL requirements.

## Architecture and use
- `/registry/`: bilingual catalog, category filters and search; `/gallery/`: unchanged 25-template collection.
- `/registry/<slug>/`: persistent theme and language, live preview, device width and exploratory accent overrides, native disclosure for the complete downloadable code.
- `/registry/manifest.json`: machine-readable asset metadata and links with explicit license, dependencies and compatibility.
- `/registry/source/<slug>.html`: downloadable independent HTML document with scoped shared CSS, exact same preview markup, same interaction JS, theme/language controls and MIT notice. Save to disk and open locally in a modern browser. The download uses default tokens, not temporary preview overrides. The localhost gallery's strict CSP intentionally disallows inline JS when serving the raw standalone file as a web navigation; its intended use is the downloaded file. Every source excerpt shown in the detail view is exactly the complete downloadable file, not a placeholder/mock snippet.
- Catalog card previews are inert, excluded from tab order, and have actual separate detail links; the detail demo is interactive. Form data is not transmitted; metrics, prices and status are synthetic. No real payment, server commands, backend agent or customer data.
- Motion is finite and user-triggered except the one-time viewport reveal; reduced motion disables animation and pointer transforms. Native disclosure/read-only catalog/source downloads still work with JS disabled. Interactive filtering and simulated controls require JS. No motion while idle.
- Native dialog, native disclosure, labels, accessible status and keyboard-operable standard controls. This is not an accessibility certification. Full browser/device/screen-reader/contrast audit is a release gate.

## Verification
`npm test` builds all 25 template pages and 24 registry routes, checks the registry manifest, source/preview exact parity, local route serving, and existing catalog/API/demo tests. Optional real Chromium script: install Playwright and Chromium separately into your QA environment, then run `CHROMIUM_PATH=/path/to/chromium node scripts/registry-browser-smoke.mjs`. It exercises all 24 routes, responsive dimensions, local interactions, keyboard/dialog focus, search, Persian/RTL, theme, clipboard, no-JS and reduced motion. Do not advertise verified browser rendering until it actually runs successfully.

## Explicit limits and next phases
No React/TS package exports or installer are claimed. A future release could add typed React wrappers with contracts, browser-tested accessibility and design-token extraction only after agreement on a packaging API. Performance budgets, real-browser snapshots, keyboard and assistive-tech checks must gate production. Preserve original templates and .dragon branch behavior. Feature branch previews are disabled in vercel.json; the draft is not deployed.
