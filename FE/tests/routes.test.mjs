import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const root = new URL('../', import.meta.url).pathname
const routes = JSON.parse(readFileSync(join(root, 'content/routes.json'), 'utf8'))
const index = JSON.parse(readFileSync(join(root, 'content/index.json'), 'utf8'))
const styles = JSON.parse(readFileSync(join(root, 'content/styles.json'), 'utf8'))

test('every Vietnamese route has a unique content record', () => {
  assert.equal(routes.length, 539)
  assert.equal(new Set(routes).size, routes.length)
  for (const route of routes) {
    const key = index[route]
    assert.ok(key, `missing index entry: ${route}`)
    const file = join(root, 'content/pages', `${key}.json`)
    assert.ok(existsSync(file), `missing content file: ${route}`)
    const page = JSON.parse(readFileSync(file, 'utf8'))
    assert.equal(page.route, route)
    assert.match(page.lang, /^vi/i)
    assert.ok(page.title)
    assert.ok(page.main.trim(), `empty page: ${route}`)
    for (const style of page.styles) assert.ok(styles[style], `missing style ${style} on ${route}`)
  }
})

test('representative page types are present', () => {
  for (const route of ['/', '/albums/', '/albums/page/2/', '/category/new-concept/', '/new-concept/elly-tran/', '/couple/giang-nhan/nggallery/page/2/', '/author/admin/', '/bang-gia/']) {
    assert.ok(index[route], `missing route: ${route}`)
  }
})

test('translated routes are excluded and redirected', () => {
  const redirects = readFileSync(join(root, 'public/_redirects'), 'utf8')
  for (const lang of ['en', 'zh', 'ja', 'ko']) {
    assert.ok(!routes.some(route => route.startsWith(`/${lang}/`)), `translated route found: ${lang}`)
    assert.ok(redirects.includes(`/${lang}/* /:splat 301\n`), `missing redirect: ${lang}`)
  }
})

test('listings stop at page 2 and later pages are redirected', () => {
  const redirects = readFileSync(join(root, 'public/_redirects'), 'utf8')
  assert.ok(!routes.some(route => Number(route.match(/\/page\/(\d+)\/$/)?.[1]) > 2))
  assert.ok(redirects.includes('/albums/page/3/ /albums/ 301\n'))
  assert.ok(redirects.includes('/category/new-concept/page/25/ /category/new-concept/ 301\n'))
})
