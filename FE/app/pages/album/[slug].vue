<script setup lang="ts">
import { findCategory } from '../../data/categories'

const slug = String(useRoute().params.slug)
const { data: album } = await useAsyncData(`album:${slug}`, async () => {
  const { loadAlbum } = await import('../../data/albums')
  return loadAlbum(slug)
})
if (!album.value) throw createError({ statusCode: 404, statusMessage: 'Page not found' })

const { title, date, cover } = album.value
const categories = album.value.categories.flatMap(item => findCategory(item) ?? [])
const day = date.slice(0, 10).split('-').reverse().join('/')

useSeoMeta({
  title,
  description: `Bộ ảnh ${title} (${categories.map(item => item.label).join(', ')}) chụp tại Châu Nguyễn JR Studio, Hà Nội.`,
  ogTitle: title,
  ogImage: cover.src,
})
</script>

<template>
  <main v-if="album" id="content" class="cnjr-main single-main">
    <div class="wrap single-head">
      <div class="eyebrow">
        <template v-for="(item, index) in categories" :key="item.slug"><template v-if="index">, </template><a :href="`/category/${item.slug}/`">{{ item.name }}</a></template>
      </div>
      <h1 class="h2">{{ album.title }}</h1>
      <div class="meta-date"><time :datetime="date">{{ day }}</time></div>
    </div>
    <div class="wrap single-body">
      <PhotoGallery :title="album.title" :images="album.images" />
    </div>
    <section v-if="album.related.length" class="sec related">
      <div class="wrap">
        <SectionHead eyebrow="Cùng concept" title="Khám phá thêm album khác">
          <a class="btn rv d2" href="/albums/">Toàn bộ thư viện ảnh</a>
        </SectionHead>
        <div class="grid stg rel">
          <AlbumCard v-for="item in album.related" :key="item.slug" :album="item" show-category />
        </div>
      </div>
    </section>
  </main>
</template>
