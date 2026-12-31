# Remaining Work

- **Images:** Page images, responsive `srcset` variants, and gallery originals still load from `chaunguyenjrstudio.com`. Select the images that must work offline, download those files, and update their references. Some older gallery URLs are unavailable on the source site.
- **Search:** Suggestions search album titles locally, but pressing Enter still submits to the live WordPress site. Build a results page before changing the form action.

Facebook, TikTok, Zalo, Messenger, and phone links are intentional external actions.

## Nuxt Frontend

- The 34 published albums are samples to be replaced with new content by editing `FE/content/`; a content editor or CMS would require a separate task.
- `npm audit` still reports nine moderate advisories in Nuxt's transitive build dependencies. The high-severity `tar` advisory is resolved by the pinned override; recheck the remaining advisories when upstream updates are available.
