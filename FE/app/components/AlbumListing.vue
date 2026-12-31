<script setup lang="ts">
import { findCategory } from '../data/categories'

const route = useRoute()
const slug = route.params.slug ? String(route.params.slug) : undefined
const page = Number(route.params.page ?? 1)
const category = slug ? findCategory(slug) : undefined
const base = slug ? `/category/${slug}/` : '/albums/'
const pageUrl = (number: number) => number === 1 ? base : `${base}page/${number}/`

const { data: listing } = await useAsyncData(`listing:${slug ?? ''}:${page}`, async () => {
  const { listAlbums } = await import('../data/albums')
  return listAlbums(slug, page)
})
// Page 1 lives at the listing root, so /page/1/ is not a page of its own.
if (!listing.value || (slug && !category) || route.params.page === '1') {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const heading = category?.name ?? 'Thư viện ảnh'
const suffix = page > 1 ? ` – Trang ${page}` : ''
useSeoMeta({
  title: `${heading}${suffix}`,
  description: category
    ? `Các bộ ảnh ${category.label} chụp tại Châu Nguyễn JR Studio, Hà Nội.`
    : 'Toàn bộ album ảnh concept của Châu Nguyễn JR Studio, Hà Nội.',
  ogTitle: heading,
  ogImage: listing.value.items[0]?.cover.src,
})
</script>

<template>
  <main id="content" class="cnjr-main archive-main">
    <section class="sec">
      <div class="wrap">
        <div class="sec-head">
          <div class="rv flow">
            <p class="eyebrow">{{ category ? 'Album' : 'Tất cả album' }}</p>
            <h1 class="h2">{{ heading }}</h1>
            <p v-if="!category" class="lead">Toàn bộ album của studio, mới nhất xếp trước. Chọn một danh mục trên menu Album để lọc theo concept.</p>
          </div>
        </div>
        <h2 class="screen-reader-text">Danh sách</h2>
        <div class="grid stg archive-grid">
          <AlbumCard v-for="album in listing?.items" :key="album.slug" :album="album" />
        </div>
        <nav v-if="listing && listing.pages > 1" class="pager" aria-label="Phân trang">
          <a v-if="page > 1" :href="pageUrl(page - 1)">← Trang trước</a>
          <template v-for="number in listing.pages" :key="number">
            <span v-if="number === page" aria-current="page">{{ number }}</span>
            <a v-else :href="pageUrl(number)">{{ number }}</a>
          </template>
          <a v-if="page < listing.pages" :href="pageUrl(page + 1)">Trang sau →</a>
        </nav>
      </div>
    </section>
  </main>
</template>
