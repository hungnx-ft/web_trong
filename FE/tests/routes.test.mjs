import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const root = new URL('../', import.meta.url).pathname
const routes = JSON.parse(readFileSync(join(root, 'content/routes.json'), 'utf8'))
const index = JSON.parse(readFileSync(join(root, 'content/index.json'), 'utf8'))
const styles = JSON.parse(readFileSync(join(root, 'content/styles.json'), 'utf8'))

test('every Vietnamese route has a unique content record', () => {
  assert.equal(routes.length, 63)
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
  for (const route of ['/', '/albums/', '/albums/page/2/', '/category/new-concept/', '/new-concept/elly-tran/', '/couple/giang-nhan/nggallery/page/2/', '/bang-gia/']) {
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
  assert.ok(redirects.includes('/albums/page/3/ /albums/ 302\n'))
  assert.ok(redirects.includes('/category/new-concept/page/25/ /category/new-concept/ 302\n'))
})

test('redundant pages are excluded and every redirect target exists', () => {
  const redirects = readFileSync(join(root, 'public/_redirects'), 'utf8').trim().split('\n').map(line => line.split(' '))
  for (const route of ['/7731-2/', '/albums/page/1/', '/author/admin/', '/author/admin/page/2/', '/beauty-page/', '/holiday-page/', '/business/']) {
    assert.ok(!index[route], `redundant route found: ${route}`)
    assert.ok(redirects.some(([from]) => from === route), `missing redirect: ${route}`)
  }
  for (const [from, target] of redirects) {
    assert.ok(target === '/:splat' || index[target], `broken redirect: ${from} -> ${target}`)
  }
})

test('only sample albums are published', () => {
  const snapshot = JSON.parse(readFileSync(join(root, 'content/snapshot.json'), 'utf8'))
  const redirects = readFileSync(join(root, 'public/_redirects'), 'utf8')
  for (const [category, group] of Object.entries(snapshot.albums)) {
    assert.ok(group.items.length, `empty home tab: ${category}`)
    for (const album of group.items) assert.ok(index[album.url], `unpublished album: ${album.url}`)
  }
  assert.ok(!index['/beauty/dieu-anh-2/'])
  assert.ok(!index['/category/video/'])
  assert.ok(redirects.includes('/category/video/ /albums/ 302\n'))
  assert.ok(redirects.includes('/beauty/dieu-anh-2/ /category/beauty/ 302\n'))
})
