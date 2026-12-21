# CLAUDE.md — Baseet Studio website

Guidance for AI agents working in this repository. Read this before touching any file.

When a chat has **no access to this repository** (Claude web, Copilot web, or any paste-only agent), the human pastes `claude-web-workflow.md`. That file owns the channel: how the agent asks, dumps context, ships a numbered zip, and what it leaves for the human. This file owns the **map**. Trust this file over the workflow when they disagree about layout.

---

## 1. What this repo is

**Baseet Studio** marketing site: `https://baseetstudio.com`. Astro 5 static site, Node.js **22.12+**. English is the default locale (unprefixed URLs). Seven more locales live under a prefix: `ar`, `ur`, `hi`, `fil`, `ms`, `ta`, `zh`. Arabic and Urdu are RTL.

The site is the studio’s front door. Copy is calm, confident, human. Visual system lives in `DESIGN.md`; audience and voice live in `PRODUCT.md`.

Two Cloudflare Workers sit beside the static site. The site posts to them; they are not part of the Astro build.

| Piece | Where | Live |
|---|---|---|
| Static site | this repo → `dist/` → Nginx / Coolify | `https://baseetstudio.com` |
| Contact form Worker | `workers/form-handler/` | `https://baseet-form-handler.baseetstudio.workers.dev` |
| Booking Worker | `workers/booking-api/` | URL in `src/content/data/links.json` → `forms.booking_api_url` |

The old Hugo site is gone. `.specify/memory/constitution.md` still talks about Hugo, YAML, and bilingual-only i18n. **This file wins** when they disagree.

---

## 2. Top-level layout

```text
CLAUDE.md                          this map
AGENTS.md                          stale Spec Kit stub — do not treat as current
claude-web-workflow.md             paste-only agent channel (Claude / Copilot web)
README.md                          install, dev, build
PRODUCT.md  DESIGN.md              voice, audience, tokens
astro.config.mjs                   site URL, i18n, redirects, sitemap
package.json                       scripts; no lint script
src/                               the site
scripts/                           build-time helpers and owner locale pipelines
public/                            static assets served as-is
workers/                           form-handler + booking-api
tests/                             node:test files
docs/                              human notes, scene references
skyscapes/                         raw Poly Haven skies (gitignored jpgs/hdrs)
3d-glb/                            GLB models; .blend files gitignored
source svgs/                       source artwork
logo and stuff/                    brand extras
dist/                              build output — never edit
.cursor/skills/impeccable/         design skill + detector hooks
```

---

## 3. `src/` — how a page is built

```text
src/pages/                 file routes. EN pages at the root; other locales under [locale]/
src/views/                 one view per page family; pages pass `lang`
src/layouts/               Base.astro (shell), Page, Project, Service
src/components/            home/, nav/, project/, shared/, clients/, service/, background/, icons/
src/lib/                   locale, i18n, content loaders, region, theme, scene/
src/content/locales/       LIVE copy: {en,ar,ur,hi,fil,ms,ta,zh}/*.json
src/content/data/          LIVE non-copy: links.json, scenes/, service-showcase.json, work-lab-extra.json
src/scripts/               client: forms, booking widget, visitor/region, project previews
src/animations/            GSAP
src/styles/                global, glass, nav, projects/, …
src/config/booking.ts      re-exports workers/booking-api/src/config.ts
```

**Routing pattern.** `src/pages/index.astro` renders `<HomePage lang="en" />`. `src/pages/[locale]/index.astro` does the same with `parseLocaleParam`. Shared views take `lang`. Do not fork a page into eight copies.

**Project landings** are custom: `src/pages/projects/<slug>.astro` (geeb, numu, moneybox, matrix, invexo, ordelo, zyrn, medev, jemeti, photorestore-ai, medical-education-app, nss-virtual-education-fair). Locale-prefixed landings re-import those files. Subpages come from `src/pages/projects/[slug]/[page].astro`, except hand-built overrides (Geeb faq/features/pro/terms/privacy/download, Numu and Moneybox features/download/terms/privacy). A `navItems` URL with no matching page 404s.

**Old slugs redirect** in `astro.config.mjs`: `zaryn` and `baseetims` → `invexo`; `deshikitchen` → `ordelo`.

**Locales.** `src/lib/locale.ts` is the source of truth: `LOCALES`, `PREFIXED_LOCALES`, `localizedPath`, `isRtl`, studio name per language. Never translate the meaning of the brand; use `studioName` / `studioFullName`.

**Copy.** User-facing strings come from `src/content/locales/<lang>/`. UI chrome uses `t(key, lang)` from `src/lib/i18n.ts` against `ui.json`. Page JSON (`home.json`, `projects.json`, `projects/<slug>.json`, `services.json`, `services/<slug>.json`, `clients.json`, `team.json`, `footer.json`) is loaded by `src/lib/content.ts` with English fallback.

**`src/content/data/` leftovers.** `projects.json`, `home.json`, `services.json`, `team.json`, `footer.json`, `clients.json`, and `data/projects/` / `data/services/` are **not** what the pages read. Live copy is under `locales/`. Live non-copy in `data/` is `links.json` (contact, social, regions, form URLs, store links), `scenes/`, `service-showcase.json`, `work-lab-extra.json`.

**`#` URLs hide the control.** Do not invent a store link, social URL, or badge target. If `links.json` has `"#"`, the renderer hides that icon.

---

## 4. Locales and copy rules

Eight locales. `tests/locale-parity.test.ts` fails when:

- a target locale is missing a key that English has, or has an extra key
- a copy string is still identical English
- project `status` values drift from English (those are codes; display text is in `ui.json`)
- `**bold**`, `{placeholders}`, or `|` separators change
- Cyrillic sneaks in

When you add or change copy:

1. Edit English first.
2. Mirror the same keys into every other locale.
3. Keep non-copy fields (`slug`, `href`, `color`, `status`, image paths) identical across locales.
4. Keep placeholders and markup tokens.

`scripts/proper-locale-data/`, `scripts/locale-translations/`, `scripts/write-proper-locales.mjs`, and `scripts/generate-locale-drafts.mjs` are **owner-run** pipelines. Do not run them unless the human asks.

---

## 5. Scene, clouds, theme

The page background is a fullscreen cloudscape, not a sphere mesh.

| Piece | File |
|---|---|
| Boot / canvas | `src/components/background/CloudscapeBg.astro`, `src/lib/scene/cloudscape-boot.ts` |
| Runtime | `src/lib/scene/cloudscape-runtime.ts` |
| Cloud raymarch | `src/lib/scene/cloud-shader.ts` |
| Equirect sky | `src/lib/scene/sky-dome.ts`, processed images in `public/images/skyscapes/` |
| Time of day | `src/lib/theme.ts`, `src/lib/scene/sky-theme.ts`, `public/theme-boot.js` |
| Per-route camera | `src/lib/scene/resolve-scene-config.ts` + `src/content/data/scenes/` |
| Dev playground | `src/components/shared/CloudPlayground.astro` + `src/integrations/cloud-playground-dev.ts` (dev only) |

Honor `prefers-reduced-motion`. Decorative animation collapses; hover response may stay.

---

## 6. Workers

Read `workers/README.md` before touching either Worker.

- **form-handler** writes D1 and notifies Telegram. Telegram secrets stay on the Cloudflare dashboard. Do not `secret bulk` the Google `.env` onto this Worker.
- **booking-api** talks to Google Calendar. Hours and meeting types live in `workers/booking-api/src/config.ts`; the site imports that file through `src/config/booking.ts` so the widget cannot drift.
- Secrets: repo-root `.env` (gitignored). Names are in `example.env`. Never dump, print, or commit `.env`, `.dev.vars`, or Worker secrets.

Local Worker dev needs each Worker’s own `npm install`. Deploy commands are in the Worker READMEs. Do not deploy unless the human asks.

---

## 7. Commands

From the repo root:

```bash
npm install
ASTRO_TELEMETRY_DISABLED=1 npm run dev       # http://localhost:4321
ASTRO_TELEMETRY_DISABLED=1 npm run build     # prebuild: verify-icons + project-name SVGs
npm run preview
npm test                                     # node --experimental-strip-types --test tests/**/*.test.ts
```

There is **no** `npm run lint`. Do not invent one.

`npm run build` already runs `prebuild`. Do not use `npx run build`.

If Astro fails on `mkdir .../Library/Preferences/astro`, telemetry is writing to the Mac boot volume. Keep `ASTRO_TELEMETRY_DISABLED=1`.

`ENOSPC` means the **home disk** is full. npm and Astro write to `~/.npm` and `~/Library` even when the repo is on an external volume.

Other scripts: `icons:copy`, `icons:verify`, `names:build`, `favicon:build`, `skyscapes:sheet`, `skyscapes:process`.

---

## 8. Conventions

- TypeScript, Astro 5, Tailwind 3 (`tailwind.config.mjs`). Tokens also live as CSS variables in `src/styles/global.css` and in `DESIGN.md`.
- Icons: Phosphor SVGs under `public/icons/{bold,fill,regular}/`. Mappings in `src/components/icons/iconMappings.ts`. `prebuild` fails if a mapped icon file is missing. After adding a mapping, run `npm run icons:copy` then `npm run icons:verify`.
- Internal links go through `localizedPath` / `localizeHref` so locale prefixes stay correct. Trailing slashes match the rest of the site.
- New UI: reuse existing components. Shared chrome is `src/components/nav/` and `src/components/shared/`. A project-only widget stays under `src/components/project/`.
- Do not hard-code visitor-facing English in `.astro` files when a locale key belongs there.
- WCAG 2.1 AA. Visible focus. Keyboard for nav, language switcher, FAQ, cards-as-links.
- Design work: read `PRODUCT.md` and `DESIGN.md`. The impeccable skill in `.cursor/skills/impeccable/` is available when the human asks for design, polish, or critique.

---

## 9. What not to touch

| Path | Why |
|---|---|
| `.env`, `workers/**/.dev.vars`, `workers/**/.env` | Secrets |
| `dist/`, `.astro/`, `node_modules/` | Build output |
| `skyscapes/*.jpg`, `skyscapes/*.hdr`, `3d-glb/*.blend` | Raw / local; processed skies are in `public/images/skyscapes/` |
| `scripts/proper-locale-data/`, `scripts/locale-translations/` | Owner pipelines |
| `.specify/` | Spec Kit leftovers; constitution is stale |
| `AGENTS.md`, `.github/agents/copilot-instructions.md` | Stale auto-generated stubs |

`public/icons/` is generated by `icons:copy` but committed. Prefer regenerating over hand-editing SVGs.

---

## 10. Known gaps

- `AGENTS.md` and `.github/agents/copilot-instructions.md` still describe Hugo or empty Spec Kit templates. Ignore them; use this file.
- `src/content/data/{projects,home,services,team,footer,clients}.json` look authoritative and are not. Edit `src/content/locales/`.
- `package.json` has no lint script, despite older docs saying `npm run lint`.
- PRODUCT.md still describes Arabic as upcoming; `/ar/` is live, along with the other prefixed locales.
