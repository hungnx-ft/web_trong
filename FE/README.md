# Nuxt Frontend

This is the Nuxt/Vue 3 frontend for the checked-in Chau Nguyen JR Studio snapshot. It prerenders 63 Vietnamese routes, including 34 sample albums that stand in until new content arrives; no backend is required. The original HTML remains at the repository root as the migration source.

## Local development

From `FE/`:

```sh
npm ci
npm run dev
```

Open the URL shown by Nuxt. To check the production output:

```sh
npm run typecheck
npm run lint
npm test
npm run generate
npm run audit
npm run preview
```

`npm run extract` regenerates `content/`, local copied assets, `sitemap.xml`, `robots.txt`, and `_redirects` from the repository's static pages. Run it only when those source pages change, then review the generated diff. Route data contains trusted markup extracted from the local snapshot; do not import untrusted HTML into it.

## Published routes

Constants in `scripts/extract_pages.py` select which source pages are published:

- `EXCLUDED_LANGUAGES`: skips translated pages.
- `ALBUMS_PER_CATEGORY` and `EXTRA_ALBUMS`: choose the sample albums. Cards, home tabs, and search show only these albums, and categories without any are skipped.
- `MAX_PAGES`: limits listings to two pages; a second page without sample albums is skipped.
- `EXCLUDED_ROUTES`: drops redundant WordPress pages and duplicate category landing pages.

After changing them, run `npm run extract` and update the route count in `tests/routes.test.mjs`.

## Structure and deployment

- `app/` contains Nuxt pages and client interactions.
- `content/` contains the route manifest, page records, styles, and album data.
- `scripts/` extracts content and compares the generated output with the source.
- `public/assets/` contains the small set of copied local CSS, JavaScript, and icons.

Deploy `.output/public/` to a static host that serves directory `index.html` files and returns the generated `404.html` for unknown paths. Images, some stylesheets, social destinations, and the search form still use external URLs. `public/_redirects` sends every excluded URL to its closest published page: 301 for translations and redundant pages, 302 for albums and listing pages that may return. It uses the Cloudflare format, and the local preview server ignores it.

The `audit` command checks route coverage, local links, and external destinations against the source snapshot.
