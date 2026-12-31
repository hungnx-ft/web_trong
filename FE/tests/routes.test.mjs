import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const root = new URL('../', import.meta.url).pathname
const routes = JSON.parse(readFileSync(join(root, 'content/routes.json'), 'utf8'))
const index = JSON.parse(readFileSync(join(root, 'content/index.json'), 'utf8'))
const styles = JSON.parse(readFileSync(join(root, 'content/styles.json'), 'utf8'))

test('every baseline route has a unique content record', () => {
  assert.equal(routes.length, 1361)
  assert.equal(new Set(routes).size, routes.length)
  for (const route of routes) {
    const key = index[route]
    assert.ok(key, `missing index entry: ${route}`)
    const file = join(root, 'content/pages', `${key}.json`)
    assert.ok(existsSync(file), `missing content file: ${route}`)
    const page = JSON.parse(readFileSync(file, 'utf8'))
    assert.equal(page.route, route)
    assert.ok(page.title)
    assert.ok(page.main.trim(), `empty page: ${route}`)
    for (const style of page.styles) assert.ok(styles[style], `missing style ${style} on ${route}`)
  }
})

test('representative page types are present', () => {
  for (const route of ['/', '/albums/', '/albums/page/20/', '/category/new-concept/', '/new-concept/elly-tran/', '/en/couple/giang-nhan/nggallery/page/2/', '/author/admin/', '/bang-gia/']) {
    assert.ok(index[route], `missing route: ${route}`)
  }
})
