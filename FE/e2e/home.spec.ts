import { expect, openPage, test } from './support'

test('home navigation, hero, and album filter', async ({ page }) => {
  await openPage(page, '/')
  await expect(page.locator('#about')).toBeAttached()
  await expect(page.locator('#albums')).toBeAttached()

  const slide = page.locator('.cnjr-hero .hnav .no')
  await expect(slide).toHaveText('01')
  await page.locator('.cnjr-hero .hnav').getByRole('button', { name: 'Slide sau' }).click()
  await expect(slide).toHaveText('02')

  const grid = page.locator('.cnjr-albums .grid')
  const firstAlbum = grid.locator('a.card').first()
  await expect(firstAlbum).toHaveAttribute('href', /^\/album\/.+\/$/)
  const initialHref = await firstAlbum.getAttribute('href')
  await page.locator('.cnjr-albums .tabs button[data-tab="beauty"]').click()
  await expect(page.locator('.cnjr-albums .tabs button[data-tab="beauty"]')).toHaveClass(/\bon\b/)
  await expect(grid.locator('a.card').first()).not.toHaveAttribute('href', initialHref!)
})

test('theme choice survives navigation and reload', async ({ page }) => {
  await openPage(page, '/')
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light')
  await page.locator('.cnjr-theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cnjr-theme'))).toBe('light')
  await openPage(page, '/albums/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('FAQ can be opened and booking link stays local', async ({ page }) => {
  await openPage(page, '/')
  const answer = page.locator('.faq-list details').nth(1)
  await expect(answer).not.toHaveAttribute('open', '')
  await answer.locator('summary').click()
  await expect(answer).toHaveAttribute('open', '')
  await expect(page.locator('.cnjr-hero a[href="#book"]')).toBeVisible()
})

test('quick search returns albums and handles no results', async ({ page }) => {
  await openPage(page, '/')
  await page.locator('.cnjr-sbtn').click()
  const search = page.locator('.cnjr-search')
  await expect(search).toBeVisible()
  await search.locator('input[type="search"]').fill('Khánh Ly')
  await expect(search.locator('.sres a.card').first()).toBeVisible()
  await expect(search.locator('.sres a.card').first()).toHaveAttribute('href', /^\/album\//)
  await search.locator('input[type="search"]').press('Enter')
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/)
  await expect(search.locator('.sres a.card').first()).toBeVisible()

  await search.locator('input[type="search"]').fill('zzzz-no-album-12345')
  await expect(search.locator('.sres')).toContainText('Không tìm thấy album nào.')
  await search.locator('input[type="search"]').press('Escape')
  await expect(search).toBeHidden()

  await page.keyboard.press('/')
  await expect(search).toBeVisible()
  await search.locator('input[type="search"]').fill('Khánh Ly')
  await search.locator('.sres a.card').first().click()
  await expect(page).toHaveURL(/\/album\/[^/]+\/$/)
})
