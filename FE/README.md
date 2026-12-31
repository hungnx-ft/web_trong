# Nuxt Frontend

This is the Nuxt/Vue 3 frontend for Chau Nguyen JR Studio. It prerenders 63 Vietnamese routes, including 34 sample albums that stand in until new content arrives; no backend is required.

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

## Content

`content/` is the source of page content. To add or remove a route, update:

- `content/pages/<id>.json`: the page record (and the cards in listing page records), containing trusted markup; do not import untrusted HTML into it.
- `content/index.json` and `content/routes.json`: the route-to-ID map and the prerender list.
- `content/snapshot.json`: albums shown in the home tabs and search.
- `public/sitemap.xml` and `public/_redirects`.
- The route count in `tests/routes.test.mjs`.

The original WordPress snapshot, including translated pages and all albums, is available in Git history at commit `bf49f58`.

## Structure and deployment

- `app/` contains Nuxt pages and client interactions.
- `content/` contains the route manifest, page records, styles, and album data.
- `scripts/` contains the audit and the local preview server.
- `public/assets/` contains the local theme and plugin CSS.

Deploy `.output/public/` to a static host that serves directory `index.html` files and returns the generated `404.html` for unknown paths. Images, some stylesheets, social destinations, and the search form still use external URLs. `public/_redirects` sends every removed URL to its closest published page: 301 for translations and redundant pages, 302 for albums and listing pages that may return. It uses the Cloudflare format, and the local preview server ignores it.

The `audit` command checks that every route is generated and that local links resolve.
