# Nuxt Frontend

This is the Nuxt/Vue 3 frontend for the checked-in Chau Nguyen JR Studio snapshot. It prerenders 539 Vietnamese routes; no backend is required. The 684 English, Chinese, Japanese, and Korean source pages are excluded by `EXCLUDED_LANGUAGES` in `scripts/extract_pages.py`, and listings stop at `MAX_PAGES` (2), which excludes 138 later pages. The original HTML remains at the repository root as the migration source.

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

## Structure and deployment

- `app/` contains Nuxt pages and client interactions.
- `content/` contains the route manifest, page records, styles, and album data.
- `scripts/` extracts content and compares the generated output with the source.
- `public/assets/` contains the small set of copied local CSS, JavaScript, and icons.

Deploy `.output/public/` to a static host that serves directory `index.html` files and returns the generated `404.html` for unknown paths. Images, some stylesheets, social destinations, and the search form still use external URLs. `public/_redirects` sends old translated URLs to their Vietnamese paths and removed listing pages to page 1; it uses the Cloudflare format, and the local preview server ignores it.

The `audit` command checks route coverage, local links, and external destinations against the source snapshot.
