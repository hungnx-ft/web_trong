# Repository Guidelines

## Project Structure & Module Organization

`FE/` is the Nuxt and Vue 3 frontend. Its `app/` directory contains pages and client interactions; `content/` holds the route manifest and extracted page records; `public/` holds copied local assets; `scripts/` contains extraction and audit tools. The 1,361 legacy `index.html` pages at the repository root are the source snapshot. `assets/` contains the original theme files and `assets/snapshot.js`. Avoid changing copied WordPress plugin files for frontend behavior.

## Build, Test, and Development Commands

From `FE/`, run `npm ci` to install pinned dependencies and `npm run dev` to serve Nuxt. Run `npm run generate` to prerender the site into `.output/public/`, then `npm run preview` to inspect it. Run `npm run extract` only after changing source pages; it regenerates `content/`, copied assets, and the sitemap. `npm run audit` compares generated routes and links with the source snapshot.

## Coding Style & Naming Conventions

Use Vue single-file components and TypeScript for new frontend behavior. Keep browser-only code in client lifecycle hooks or composables. Follow existing `cnjr-` class names and CSS variables when preserving the theme. Use two-space indentation in `FE/` code. Keep external media and destination URLs unchanged unless a task explicitly changes them.

## Testing Guidelines

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run generate`, `npm run audit`, and `npm run e2e` after frontend changes. Install Playwright browsers with `npx playwright install chromium webkit` before the first E2E run. The Node suite checks route records; the audit covers all 539 generated Vietnamese pages, local links, and external destinations. E2E tests exercise navigation, search, theme switching, albums, and galleries on desktop and mobile.

## Commit & Pull Request Guidelines

Existing commits use short subjects without a strict prefix. Use a short imperative subject supplied by the user, with no attribution trailers. Pull requests should describe the change, list verification commands, note remaining remote dependencies, and include screenshots for visible UI changes.
