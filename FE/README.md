# Nuxt Frontend

This is the Nuxt/Vue 3 frontend for Chau Nguyen JR Studio. It prerenders every page from the JSON files in `content/`, currently 34 sample albums that stand in until new content arrives; no backend is required.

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

| File | Contents |
| --- | --- |
| `content/albums/<slug>.json` | One album, published at `/album/<slug>/` |
| `content/categories.json` | Categories in menu order; `hidden` keeps one out of the menu and home page |
| `content/hero.json` | Home page slides |
| `content/pricing.json` | Price list images |

To publish an album, add its file and rebuild. Listings, home tabs, search, album counts, and related albums update from it.

```json
{
  "title": "Khánh Ly",
  "date": "2026-12-02",
  "categories": ["new-concept", "tet"],
  "cover": { "src": "https://example.com/cover.jpg" },
  "images": [
    { "src": "https://example.com/01.jpg", "thumb": "https://example.com/01-small.jpg", "width": 333, "height": 500 }
  ]
}
```

- The first category is the label shown on album cards. Every category must exist in `categories.json` and contain at least one album.
- Albums are sorted by `date`, newest first, with 24 per listing page.
- `srcset`, `thumb`, `width`, and `height` are optional; `width` and `height` prevent layout shifts while photos load.

Other text lives in the page components under `app/`. The original WordPress snapshot is available in Git history at commit `bf49f58`.

## Structure and deployment

- `app/pages/`, `app/layouts/`, and `app/components/` contain the pages and interface.
- `app/data/` loads, sorts, and searches the album data.
- `app/assets/css/theme.css` contains all site styles.
- `scripts/` contains the audit and the local preview server.

Deploy `.output/public/` to a static host that serves directory `index.html` files and returns the generated `404.html` for unknown paths. Images, fonts, social destinations, and the search form still use external URLs.

The `audit` command checks that every album and category page is generated and that local links resolve.
