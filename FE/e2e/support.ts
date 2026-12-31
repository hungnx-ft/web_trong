import { expect, test as base } from '@playwright/test'
import type { Page } from '@playwright/test'

const transparentGif = Buffer.from('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=', 'base64')

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (request.resourceType() === 'image' && url.hostname !== '127.0.0.1') {
        await route.fulfill({ status: 200, contentType: 'image/gif', body: transparentGif })
      } else {
        await route.continue()
      }
    })
    await use(page)
  },
})

export { expect }

export async function openPage(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('main')).toBeVisible()
  // The loader hides only after hydration, so controls are ready once it is gone.
  await page.locator('.cnjr-ld').waitFor({ state: 'hidden' })
}
