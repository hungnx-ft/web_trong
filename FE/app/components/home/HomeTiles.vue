<script setup lang="ts">
import type { Picture } from '../../data/albums'

type Tile = { slug: string, label: string, count: number, cover: Picture }
const { tiles, variant } = defineProps<{ tiles: Tile[], variant: 'marquee' | 'strip' }>()
</script>

<template>
  <!-- The list is rendered twice so the scrolling loop has no gap. -->
  <div :class="variant === 'marquee' ? 'mq-track' : 'strip-track'">
    <template v-for="copy in 2" :key="copy">
      <a
        v-for="tile in tiles"
        :key="tile.slug"
        :href="`/category/${tile.slug}/`"
        :aria-hidden="copy === 2 || undefined"
        :tabindex="copy === 2 ? -1 : undefined"
      >
        <img :src="tile.cover.src" :srcset="tile.cover.srcset" sizes="210px" alt="" loading="lazy" decoding="async">
        <span v-if="variant === 'marquee'" class="lb"><em>{{ tile.count }} bộ ảnh</em>{{ tile.label }}</span>
        <span v-else class="lb">{{ tile.label }}<small>{{ tile.count }} bộ ảnh</small></span>
      </a>
    </template>
  </div>
</template>
