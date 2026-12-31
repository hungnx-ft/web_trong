# Remaining Work

- **Images:** Page images, responsive `srcset` variants, and gallery originals still load from `chaunguyenjrstudio.com`. Select the images that must work offline, download those files, and update their references. Some older gallery URLs are unavailable on the source site.
- **Search:** Search forms submit to the live WordPress site. Build a local search index and results page before changing their form actions.

Facebook, TikTok, Zalo, Messenger, and phone links are intentional external actions.

## Nuxt Frontend

- `FE/` now prerenders 63 Vietnamese routes, including 34 sample albums to be replaced with new content. Page content remains derived from the checked-in HTML snapshot; run `npm run extract` after source edits. A direct content editor or CMS would require a separate task.
- `npm audit` still reports nine moderate advisories in Nuxt's transitive build dependencies. The high-severity `tar` advisory is resolved by the pinned override; recheck the remaining advisories when upstream updates are available.
