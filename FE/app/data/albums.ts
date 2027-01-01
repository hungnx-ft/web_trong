/**
 * Album summaries, newest first. Import this module dynamically so that only
 * pages that need it in the browser (search) download it.
 */
import { categories, visibleCategories } from './categories'

export type Picture = { src: string, srcset?: string, thumb?: string, width?: number, height?: number }
export type Album = { slug: string, title: string, date: string, categories: string[], cover: Picture }

export const PER_PAGE = 24
const RELATED = 4

const titles = import.meta.glob<string>('../../content/albums/*.json', { eager: true, import: 'title' })
const dates = import.meta.glob<string>('../../content/albums/*.json', { eager: true, import: 'date' })
const groups = import.meta.glob<string[]>('../../content/albums/*.json', { eager: true, import: 'categories' })
const covers = import.meta.glob<Picture>('../../content/albums/*.json', { eager: true, import: 'cover' })
// Photos are only read while prerendering; the browser gets them in the page itself.
const photos = import.meta.server ? import.meta.glob<Picture[]>('../../content/albums/*.json', { eager: true, import: 'images' }) : {}

export const albums: Album[] = Object.keys(titles)
  .map(file => ({
    slug: file.slice(file.lastIndexOf('/') + 1, -'.json'.length),
    title: titles[file]!,
    date: dates[file]!,
    categories: groups[file]!,
    cover: covers[file]!,
  }))
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))

export const albumsIn = (category: string) => albums.filter(album => album.categories.includes(category))

export function loadAlbum(slug: string) {
  const album = albums.find(item => item.slug === slug)
  const images = photos[`../../content/albums/${slug}.json`]
  if (!album || !images) return undefined
  const shared = (other: Album) => other.categories.filter(category => album.categories.includes(category)).length
  const related = albums
    .filter(other => other.slug !== slug && shared(other))
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, RELATED)
  return { ...album, images, related }
}

/** One page of a listing, or undefined when the page does not exist. */
export function listAlbums(category: string | undefined, page: number) {
  const items = category ? albumsIn(category) : albums
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE))
  if (!Number.isInteger(page) || page < 1 || page > pages) return undefined
  return { items: items.slice((page - 1) * PER_PAGE, page * PER_PAGE), pages }
}

/** A tile per category, using a different cover for each while there are enough albums. */
export function categoryTiles() {
  const used = new Set<string>()
  return visibleCategories.flatMap((category) => {
    const items = albumsIn(category.slug)
    const album = items.find(item => !used.has(item.slug)) ?? items[0]
    if (!album) return []
    used.add(album.slug)
    return [{ slug: category.slug, label: category.label, count: items.length, cover: album.cover }]
  })
}

/** Lowercase without Vietnamese accents, so "ngoc" finds "Ngọc". */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd')

/** Albums whose title contains the query, then albums in a category with a word starting with it. */
export function searchAlbums(query: string) {
  const text = fold(query.trim())
  const inTitle = albums.filter(album => fold(album.title).includes(text))
  const groups = categories
    .filter(({ name, label }) => ` ${fold(name)} ${fold(label)}`.includes(` ${text}`))
    .map(category => category.slug)
  const inCategory = albums.filter(album => !inTitle.includes(album) && album.categories.some(slug => groups.includes(slug)))
  return [...inTitle, ...inCategory]
}
