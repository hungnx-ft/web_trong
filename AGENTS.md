# Repository Guidelines

## Project Structure & Module Organization

`FE/` is the Nuxt and Vue 3 frontend. Its `app/` directory contains pages and client interactions; `content/` is the content source: the route manifest, page records, styles, and album data; `public/` holds local assets, the sitemap, and redirects; `scripts/` contains the audit and preview tools. `docs/colors.md` describes the theme colors. Avoid changing copied WordPress plugin files for frontend behavior.

## Build, Test, and Development Commands

From `FE/`, run `npm ci` to install pinned dependencies and `npm run dev` to serve Nuxt. Run `npm run generate` to prerender the site into `.output/public/`, then `npm run preview` to inspect it. `npm run audit` checks that every route is generated and that local links resolve.

## Coding Style & Naming Conventions

Use Vue single-file components and TypeScript for new frontend behavior. Keep browser-only code in client lifecycle hooks or composables. Follow existing `cnjr-` class names and CSS variables when preserving the theme. Use two-space indentation in `FE/` code. Keep external media and destination URLs unchanged unless a task explicitly changes them.

## Testing Guidelines

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run generate`, `npm run audit`, and `npm run e2e` after frontend changes. Install Playwright browsers with `npx playwright install chromium webkit` before the first E2E run. The Node suite checks route records; the audit covers all 63 generated pages and their local links. E2E tests exercise navigation, search, theme switching, albums, and galleries on desktop and mobile.

## Commit & Pull Request Guidelines

Existing commits use short subjects without a strict prefix. Use a short imperative subject supplied by the user, with no attribution trailers. Pull requests should describe the change, list verification commands, note remaining remote dependencies, and include screenshots for visible UI changes.
