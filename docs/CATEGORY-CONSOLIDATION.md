# Original category enhancements
The enterprise content workbench and portfolio casebook are independently written enhancements to the existing Studio templates. Generic workflow and editorial requirements were used as the design brief; no legacy repository code, artwork, photos, text, customer content, data or identity is included. The Studio MIT license is unchanged.

- `/templates/balerion/#a-workbench`: five fictional content records. Filter by both language titles, ID and stage; sort by title, ID or workflow; open a native dialog, edit both titles and stage, update counts, reset. Edits stay in memory until reload; no persistence, authentication, CMS server, external call, actual publishing or real identities. All dynamic user text is rendered as text, not HTML.
- `/templates/dreamfyre/#a-casebook`: three original fictional studies, each with a distinct original CSS illustration, design method and intended outcome. Manual previous/next and direct selection; keyboard-native buttons and disclosures, localized status, no autoplay. Without JavaScript all three studies are visible.

The upgrade does not migrate real accounts or apps, replace existing client services, redirect any hostname, or authorize removing an old repository. Keep existing category URLs, 25 template branches and the 24-asset registry draft unchanged.

Verification: `npm test` covers all template routes, the existing registry and optional API, plus generated markup and isolated JavaScript interaction fixtures for filtering, sorting, validation, local mutation/reset, text rendering, dialog focus fallback, casebook wrapping and Persian status. Real-browser rendering, native dialog focus in actual engines and assistive-tech testing are separate production gates.
