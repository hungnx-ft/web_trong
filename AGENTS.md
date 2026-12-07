# Repository Guidelines

## Project Structure & Module Organization

This repository is a static snapshot of a WordPress site. `index.html` is the home page; `albums/index.html`, `category/*/index.html`, and post directories contain crawled pages. `assets/snapshot.js` provides album and cover data to the front end. The custom theme code lives in `assets/wp-content/themes/cnjr/assets/js/main.js` and `assets/wp-content/themes/cnjr/assets/css/main.css`. Other files under `assets/wp-content/plugins/` and `assets/wp-includes/` are copied WordPress or plugin assets; avoid changing them for site-specific behavior. `scripts/crawl_site.py` refreshes sitemap pages and runs `scripts/localize_links.py` to connect mirrored pages. There is no test directory or build configuration.

## Build, Test, and Development Commands

No build or package installation is required. From the repository root, run `python3 -m http.server 8000` and open `http://localhost:8000/` or `/albums/`. Run `python3 scripts/crawl_site.py` to refresh sitemap pages and archive pagination; it also localizes links to mirrored pages. Run `node --check assets/wp-content/themes/cnjr/assets/js/main.js` to check JavaScript syntax. Images, language variants, and full search results still use the live WordPress site and require network access.

## Coding Style & Naming Conventions

Follow the existing plain HTML, CSS, and browser JavaScript style; do not add a framework for small changes. Keep theme selectors under the existing `cnjr-` naming pattern, use the current CSS custom properties for colors and typography, and preserve the page's responsive rules. Match nearby indentation and line endings when editing existing files. Keep `assets/snapshot.js` as data, with the `window.CNJR_SNAPSHOT` assignment intact.

## Testing Guidelines

There is no automated test framework or coverage target. After changes, run the JavaScript syntax check and inspect the page in a browser at desktop and mobile widths. Check navigation, theme switching, album filtering, image loading, and the browser console for errors when those areas are affected.

## Commit & Pull Request Guidelines

This directory has no Git history, so no repository-specific commit convention can be verified. Use a short, imperative commit subject describing the change; include no attribution trailers. Pull requests should state what changed, how it was checked, and any dependence on remote assets. Include screenshots for visible UI changes and link a related issue when one exists.
