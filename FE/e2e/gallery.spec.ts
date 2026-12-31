import { expect, openPage, test } from './support'

test('gallery lightbox supports next, previous, and Escape', async ({ page }) => {
  await openPage(page, '/new-concept/elly-tran/')
  const thumbnails = page.locator('.ngg-gallery-thumbnail img')
  expect(await thumbnails.count()).toBeGreaterThan(1)
  await thumbnails.first().click()
  const lightbox = page.locator('.cnjr-lb.on')
  await expect(lightbox).toBeVisible()
  await expect(lightbox.locator('.lb-nav .no')).toContainText('1 /')
  await lightbox.getByRole('button', { name: 'Ảnh sau' }).click()
  await expect(lightbox.locator('.lb-nav .no')).toContainText('2 /')
  await page.keyboard.press('ArrowLeft')
  await expect(lightbox.locator('.lb-nav .no')).toContainText('1 /')
  await page.keyboard.press('Escape')
  await expect(lightbox).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveClass(/lb-open/)
})

test('representative pages raise no client exceptions', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  for (const route of ['/', '/albums/', '/category/new-concept/', '/new-concept/elly-tran/']) {
    await openPage(page, route)
  }
  expect(errors).toEqual([])
})
