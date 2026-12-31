import { expect, openPage, test } from './support'

test('album pagination and category links stay on the mirror', async ({ page }) => {
  await openPage(page, '/albums/')
  await page.locator('a[href="/albums/page/2/"]').first().click()
  await expect(page).toHaveURL(/\/albums\/page\/2\/$/)
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('.pager .page-numbers')).toHaveText(['1', '2'])
  await expect(page.locator('.pager .wp-block-query-pagination-next')).toHaveCount(0)

  await openPage(page, '/category/new-concept/')
  const post = page.locator('main figure a[href^="/"]').first()
  await expect(post).toBeVisible()
  await post.click()
  await expect(page).toHaveURL(/\/[^/]+\/[^/]+\/$/)
  await expect(page.locator('main')).toBeVisible()
})

test('direct deep links, removed translations, and missing route', async ({ page }) => {
  await openPage(page, '/couple/giang-nhan/nggallery/page/2/')
  await expect(page.locator('html')).toHaveAttribute('lang', /^vi/i)
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('.cnjr-lang')).toHaveCount(0)

  const translated = await page.goto('/en/albums/', { waitUntil: 'domcontentloaded' })
  expect(translated?.status()).toBe(404)
  const missing = await page.goto('/e2e-missing-route/', { waitUntil: 'domcontentloaded' })
  expect(missing?.status()).toBe(404)
})

test('external destinations remain unchanged', async ({ page }) => {
  await openPage(page, '/')
  await expect(page.locator('a[href="https://zalo.me/0948190585"]').first()).toHaveAttribute('href', 'https://zalo.me/0948190585')
  await expect(page.locator('.cnjr-search form')).toHaveAttribute('action', 'https://chaunguyenjrstudio.com/')
})

test('responsive menu opens, scrolls, closes, and follows a category', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'), 'Mobile viewport only')
  for (const width of [320, 393, 768, 1024]) {
    await page.setViewportSize({ width, height: 852 })
    await openPage(page, '/albums/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.locator('.cnjr-nav .wp-block-navigation__responsive-container.is-menu-open')
    await expect(menu).toBeVisible()
    const toggle = menu.getByRole('button', { name: 'Album submenu' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(menu.locator('.wp-block-navigation__submenu-container')).toBeVisible()
    expect(await page.evaluate(() => {
      const menu = document.querySelector('.cnjr-nav .is-menu-open') as HTMLElement
      return menu.scrollWidth <= menu.clientWidth && document.documentElement.scrollWidth <= innerWidth
    })).toBe(true)
    await toggle.press('Escape')
    await expect(menu).toBeHidden()
    await expect(page.locator('body')).not.toHaveClass(/has-modal-open/)
  }

  await page.setViewportSize({ width: 393, height: 852 })
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.locator('.cnjr-nav .is-menu-open .wp-block-navigation__responsive-container-close').click()
  await expect(page.locator('.cnjr-nav .is-menu-open')).toHaveCount(0)
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('button', { name: 'Album submenu' }).click()
  await page.locator('.cnjr-nav .is-menu-open a[href="/category/tet/"]').click()
  await expect(page).toHaveURL(/\/category\/tet\/$/)
})

test('desktop navigation exposes the album page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Desktop viewport only')
  await openPage(page, '/')
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden()
  await page.getByRole('link', { name: 'Album', exact: true }).click()
  await expect(page).toHaveURL(/\/albums\/$/)
})
