# Nuxt Frontend Migration Plan

## Goal and Scope

Replace the current static WordPress snapshot with a complete Nuxt and Vue 3 frontend. The baseline is the 1,361 existing `index.html` routes, including Vietnamese and translated pages, albums, archives, pagination, author pages, and gallery views. Preserve existing public paths and user-facing external URLs. Images and other external assets may remain remote. Backend, CMS, admin features, and new content are outside this migration. “Complete” means parity with this repository's snapshot, with source defects documented rather than silently reproduced or hidden.

> **Scope update:** only 63 Vietnamese routes are now published, including 34 sample albums; see `README.md`. References below to 1,361 routes and translations describe the original migration. The source snapshot and extraction script were later removed.

## 1. Inventory and Content Model

- Freeze a route and link inventory from every existing `index.html`; classify page type, locale, pagination, gallery views, aliases, query parameters, and fragment links.
- Extract complete page content into structured, reviewable data: page sections, text, navigation, albums, image order, captions, translations, and SEO metadata. Do not treat `assets/snapshot.js` as the full content source.
- Compare extracted records with `assets/snapshot.js`; resolve duplicates, missing records, and pages without usable content. Record existing external links, forms, remote scripts, and missing assets.
- Capture representative desktop and mobile screenshots for each page type before implementation.

**Done when:** every baseline route has a page type, locale, content record, expected URL, and recorded exceptions.

## 2. Project Foundation

- Create the Nuxt project in `FE/` with Vue 3, TypeScript, shared layouts, components, styles, data modules, and a `public/` directory for assets that must be local. Keep generated files out of version control.
- Add `dev`, `build`, `generate`, `preview`, `test`, `lint`, and `typecheck` scripts; pin dependencies and include the lockfile.
- Prerender routes explicitly from the manifest instead of relying only on link crawling. Verify direct loads, trailing slashes, nested routes, and a real 404 on the chosen static host.
- Define the public site origin in configuration for canonical URLs and sitemap generation; keep development and staging out of search indexes.

**Done when:** a clean install starts locally and generates all manifest routes without errors.

## 3. Templates and Behavior

- Build shared header, footer, navigation, mobile menu, theme switcher, search overlay, album cards, pagination, and gallery components.
- Implement the home page, album index, category archives, album detail, author, price, language, and all other route classes found in the inventory; retain content order and page-specific layouts.
- Recreate hero slides, cover strips, album tabs, masonry layouts, scroll effects, section navigation, TikTok carousel, photo/video lightboxes, gallery pagination, and theme persistence where present. Respect reduced-motion settings.
- Preserve live search suggestions, keyboard shortcuts, and current external search form submissions. Keep the existing language switcher destinations unchanged; translated routes still need to render when opened directly.
- Move site-specific behavior into Vue components. Replace WordPress/plugin runtime behavior with equivalent Vue behavior and record any external script whose removal changes a user-facing feature.

**Done when:** every route renders its intended content and all existing user-visible interactions work on desktop and mobile.

## 4. URLs, Metadata, and Assets

- Keep local links local where a mirrored route exists; preserve existing external media, font, social, search, and unavailable language/gallery destinations. Audit protocol-relative URLs, phone links, query strings, fragments, and `srcset` values.
- Match each page's title, description, canonical URL, social tags, locale, `hreflang`, indexability, and heading structure. Generate a sitemap and robots file from the approved route inventory.
- Check image loading, alt text, responsive variants, lazy loading, and layout stability without downloading the entire remote image library. Audit copied WordPress CSS, fonts, and icons before removing dependencies.

**Done when:** route and external-link audits show no accidental URL changes, and metadata matches the approved source inventory.

## 5. Verification and Release

- Add meaningful tests for route mapping, content extraction, external-link preservation, and core interactions; run lint, typecheck, tests, and static generation from a clean install in CI.
- Crawl every generated route and check HTTP status, primary content, internal links, missing assets, metadata, locale, and browser console errors. Compare representative pages visually at desktop and mobile widths; test keyboard access and gallery/search controls.
- Check hydration errors, generated output size, and loading behavior on slow connections. Separate failures caused by remote assets from frontend regressions.
- Document local development, generation, deployment, known remote dependencies, and how content is updated without a backend.
- Deploy to staging only with an approved host; repeat the crawl and visual checks there. Prepare a rollback path before any approved production switch.

**Final acceptance:** all 1,361 baseline routes are accounted for and load directly; no broken local links, hydration errors, or generation failures remain; page content, core interactions, metadata, and representative layouts pass review; external destinations remain as agreed. Any unavailable source content, remote failure, or intentional difference is recorded explicitly before release.
