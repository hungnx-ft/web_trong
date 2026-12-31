import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const content = new URL('../content/', import.meta.url).pathname
const read = path => JSON.parse(readFileSync(join(content, path), 'utf8'))
const categories = read('categories.json')
const albums = readdirSync(join(content, 'albums')).map(file => ({ file, ...read(`albums/${file}`) }))

const assertPicture = (picture, label) => {
  assert.match(picture?.src ?? '', /^(https:\/\/|\/)/, `missing image source: ${label}`)
}

test('categories are unique and complete', () => {
  assert.equal(new Set(categories.map(category => category.slug)).size, categories.length)
  for (const category of categories) {
    assert.match(category.slug, /^[a-z0-9-]+$/)
    assert.ok(category.name && category.label, `missing name or label: ${category.slug}`)
    assert.ok(albums.some(album => album.categories.includes(category.slug)), `empty category: ${category.slug}`)
  }
})

test('every album is complete and uses known categories', () => {
  assert.ok(albums.length)
  const known = new Set(categories.map(category => category.slug))
  for (const album of albums) {
    assert.match(album.file, /^[a-z0-9-]+\.json$/)
    assert.ok(album.title?.trim(), `missing title: ${album.file}`)
    assert.match(album.date ?? '', /^\d{4}-\d{2}-\d{2}/, `invalid date: ${album.file}`)
    assert.ok(!Number.isNaN(Date.parse(album.date)), `invalid date: ${album.file}`)
    assert.ok(album.categories?.length, `no category: ${album.file}`)
    for (const category of album.categories) assert.ok(known.has(category), `unknown category ${category}: ${album.file}`)
    assertPicture(album.cover, `${album.file} cover`)
    assert.ok(album.images?.length, `no images: ${album.file}`)
    album.images.forEach((image, index) => assertPicture(image, `${album.file} #${index + 1}`))
  }
})

test('hero slides and price lists have images', () => {
  read('hero.json').forEach((slide, index) => assertPicture(slide, `hero #${index + 1}`))
  for (const group of read('pricing.json')) {
    assert.ok(group.title)
    group.images.forEach((image, index) => assertPicture(image, `${group.title} #${index + 1}`))
  }
})
