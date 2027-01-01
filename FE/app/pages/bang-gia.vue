<script setup lang="ts">
import groups from '../../content/pricing.json'

useSeoMeta({
  title: 'Bảng giá',
  description: 'Bảng giá chụp ảnh concept, couple, sinh nhật và gia đình tại Châu Nguyễn JR Studio, Hà Nội.',
  ogTitle: 'Bảng giá',
  ogImage: groups[0]?.images[0]?.src,
})
</script>

<template>
  <main id="content" class="cnjr-main page-main">
    <div class="wrap single-head">
      <h1 class="h2">Bảng giá</h1>
    </div>
    <div class="wrap page-body">
      <section v-for="(group, index) in groups" :key="group.title">
        <h2>{{ group.title }}</h2>
        <div class="price-list">
          <img
            v-for="(image, number) in group.images"
            :key="image.src"
            :src="image.src"
            :srcset="image.srcset"
            sizes="(max-width:781px) 100vw, 413px"
            :width="image.width"
            :height="image.height"
            :alt="`${group.title} – trang ${number + 1}`"
            :loading="index ? 'lazy' : undefined"
          >
        </div>
      </section>
    </div>
  </main>
</template>
