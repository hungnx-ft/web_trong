<script setup lang="ts">
import type { Picture } from '../data/albums'

const { images, title } = defineProps<{ images: Picture[], title: string }>()
const current = ref<number | null>(null)
const open = computed(() => current.value !== null)
const show = (index: number) => { current.value = (index + images.length) % images.length }
const step = (delta: number) => { if (current.value !== null) show(current.value + delta) }
const close = () => { current.value = null }

useEventListener('keydown', (event) => {
  if (!open.value) return
  if (event.key === 'Escape') close()
  if (event.key === 'ArrowRight') step(1)
  if (event.key === 'ArrowLeft') step(-1)
})
watch(open, value => document.body.classList.toggle('lb-open', value))
onBeforeUnmount(() => document.body.classList.remove('lb-open'))
</script>

<template>
  <div class="cnjr-gal">
    <figure v-for="(image, index) in images" :key="image.src" class="gal-item">
      <a :href="image.src" @click.prevent="show(index)">
        <img
          :src="image.thumb ?? image.src"
          :srcset="image.srcset"
          sizes="(max-width:1000px) 50vw, 400px"
          :width="image.width"
          :height="image.height"
          :alt="`${title} – ảnh ${index + 1}`"
          loading="lazy"
          decoding="async"
        >
      </a>
    </figure>
  </div>
  <Teleport v-if="current !== null" to="body">
    <div class="cnjr-lb on" role="dialog" aria-modal="true" :aria-label="title" @click.self="close">
      <button type="button" class="lb-close" aria-label="Đóng" @click="close">✕</button>
      <div class="lb-box"><img :key="current" :src="images[current]?.src" :alt="`${title} – ảnh ${current + 1}`"></div>
      <div class="lb-nav">
        <button type="button" aria-label="Ảnh trước" @click="step(-1)">←</button>
        <span class="no">{{ current + 1 }} / {{ images.length }}</span>
        <button type="button" aria-label="Ảnh sau" @click="step(1)">→</button>
      </div>
    </div>
  </Teleport>
</template>
