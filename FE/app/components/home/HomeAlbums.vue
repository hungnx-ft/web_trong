<script setup lang="ts">
import type { Album } from '../../data/albums'

type Tab = { slug: string, label: string, albums: Album[] }
const { tabs } = defineProps<{ tabs: Tab[] }>()

const active = ref(0)
const hovered = ref(false)
let timer = 0

function select(index: number) {
  clearInterval(timer)
  active.value = index
}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || tabs.length < 2) return
  timer = window.setInterval(() => {
    if (!hovered.value && !document.hidden) active.value = (active.value + 1) % tabs.length
  }, 5000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="cnjr-albums" @mouseenter="hovered = true" @mouseleave="hovered = false">
    <div class="tabs stg">
      <button
        v-for="(tab, index) in tabs"
        :key="tab.slug"
        type="button"
        :class="{ on: active === index }"
        :aria-pressed="active === index"
        :data-tab="tab.slug"
        @click="select(index)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="grid stg">
      <AlbumCard v-for="album in tabs[active]?.albums" :key="album.slug" :album="album" :show-category="active === 0" />
    </div>
    <div class="grid-foot"><a class="btn" href="/albums/">Xem toàn bộ thư viện ảnh</a></div>
  </div>
</template>
