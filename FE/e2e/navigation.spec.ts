import { expect, openPage, test } from './support'

test('album pagination and category links', async ({ page }) => {
  await openPage(page, '/albums/')
  await page.locator('a[href="/albums/page/2/"]').first().click()
  await expect(page).toHaveURL(/\/albums\/page\/2\/$/)
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('.pager [aria-current="page"]')).toHaveText('2')
  await expect(page.locator('.pager')).not.toContainText('Trang sau')

  await openPage(page, '/category/new-concept/')
  const post = page.locator('main a.card').first()
  await expect(post).toBeVisible()
  await post.click()
  await expect(page).toHaveURL(/\/album\/[^/]+\/$/)
  await expect(page.locator('main')).toBeVisible()
})

test('direct deep links and missing routes', async ({ page }) => {
  await openPage(page, '/album/giang-nhan/')
  await expect(page.locator('html')).toHaveAttribute('lang', /^vi/i)
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('.cnjr-gal img')).toHaveCount(27)

  expect((await page.request.get('/albums/page/99/')).status()).toBe(404)
  const missing = await page.goto('/e2e-missing-route/', { waitUntil: 'domcontentloaded' })
  expect(missing?.status()).toBe(404)
})

test('external destinations remain unchanged', async ({ page }) => {
  await openPage(page, '/')
  await expect(page.locator('a[href="https://zalo.me/0948190585"]').first()).toHaveAttribute('href', 'https://zalo.me/0948190585')
})

test('responsive menu opens, scrolls, closes, and follows a category', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'), 'Mobile viewport only')
  for (const width of [320, 393, 768, 1024]) {
    await page.setViewportSize({ width, height: 852 })
    await openPage(page, '/albums/')
    await page.getByRole('button', { name: 'Mở menu' }).click()
    const menu = page.locator('.nav-panel.is-open')
    await expect(menu).toBeVisible()
    const toggle = menu.getByRole('button', { name: 'Danh mục album' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(menu.locator('.nav-sub')).toBeVisible()
    expect(await page.evaluate(() => {
      const menu = document.querySelector('.nav-panel.is-open') as HTMLElement
      return menu.scrollWidth <= menu.clientWidth && document.documentElement.scrollWidth <= innerWidth
    })).toBe(true)
    await toggle.press('Escape')
    await expect(menu).toBeHidden()
    await expect(page.locator('body')).not.toHaveClass(/menu-open/)
  }

  await page.setViewportSize({ width: 393, height: 852 })
  await page.getByRole('button', { name: 'Mở menu' }).click()
  await page.locator('.nav-close').click()
  await expect(page.locator('.nav-panel.is-open')).toHaveCount(0)
  await page.getByRole('button', { name: 'Mở menu' }).click()
  await page.getByRole('button', { name: 'Danh mục album' }).click()
  await page.locator('.nav-panel.is-open a[href="/category/tet/"]').click()
  await expect(page).toHaveURL(/\/category\/tet\/$/)
})

test('desktop navigation exposes the album page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Desktop viewport only')
  await openPage(page, '/')
  await expect(page.getByRole('button', { name: 'Mở menu' })).toBeHidden()
  await page.locator('.cnjr-nav').getByRole('link', { name: 'Album', exact: true }).click()
  await expect(page).toHaveURL(/\/albums\/$/)
})

test('header stays at the top while scrolling', async ({ page }) => {
  await openPage(page, '/category/new-concept/')
  await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }))
  await expect.poll(() => page.locator('.cnjr-header').evaluate(header => header.getBoundingClientRect().top)).toBe(0)
  await expect(page.locator('.cnjr-sbtn')).toBeInViewport()
})

test('every page type has one main heading', async ({ page }) => {
  for (const route of ['/', '/albums/', '/category/sexy/', '/album/elly-tran/', '/bang-gia/']) {
    await openPage(page, route)
    await expect(page.locator('h1')).toHaveCount(1)
  }
})

test('price list is reachable from the menu', async ({ page }, testInfo) => {
  await openPage(page, '/')
  if (testInfo.project.name.startsWith('mobile')) await page.getByRole('button', { name: 'Mở menu' }).click()
  await page.locator('.cnjr-nav').getByRole('link', { name: 'Bảng giá' }).click()
  await expect(page).toHaveURL(/\/bang-gia\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Bảng giá' })).toBeVisible()
})
