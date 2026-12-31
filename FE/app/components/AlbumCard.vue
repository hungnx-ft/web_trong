<script setup lang="ts">
import type { Album } from '../data/albums'
import { findCategory } from '../data/categories'

const { album, showCategory = false } = defineProps<{ album: Album, showCategory?: boolean }>()
const category = computed(() => findCategory(album.categories[0] ?? '')?.name)
</script>

<template>
  <a class="card" :href="`/album/${album.slug}/`">
    <img
      :src="album.cover.src"
      :srcset="album.cover.srcset"
      sizes="(max-width:600px) 50vw, 320px"
      :width="album.cover.width"
      :height="album.cover.height"
      :alt="album.title"
      loading="lazy"
      decoding="async"
    >
    <div class="meta">
      <em v-if="showCategory && category">{{ category }}</em>
      <h3>{{ album.title }}</h3>
    </div>
  </a>
</template>
