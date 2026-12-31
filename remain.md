# Remaining Work

- **Images:** Page images, responsive `srcset` variants, and gallery originals still load from `chaunguyenjrstudio.com`. Select the images that must work offline, download those files, and update their references. Some older gallery URLs are unavailable on the source site.
- **Gallery viewers:** Three distinct Vietnamese `nggallery/image/` link destinations still open on the live site. Mirror those viewer pages if gallery navigation must remain local.
- **Languages:** The snapshot has 171 routes for each of English, Chinese, Japanese, and Korean, but language switcher links still open the live site. Review translation coverage before localizing those links.
- **Search:** Search forms submit to the live WordPress site. Build a local search index and results page before changing their form actions.

Facebook, TikTok, Zalo, Messenger, and phone links are intentional external actions.

## Nuxt Frontend

- `FE/` now prerenders the 1,361 mirrored routes. Page content remains derived from the checked-in HTML snapshot; run `npm run extract` after source edits. A direct content editor or CMS would require a separate task.
- The source route `/7731-2/` has an incomplete title and placeholder content. Review the original content before correcting its Nuxt copy.
- `npm audit` still reports nine moderate advisories in Nuxt's transitive build dependencies. The high-severity `tar` advisory is resolved by the pinned override; recheck the remaining advisories when upstream updates are available.
