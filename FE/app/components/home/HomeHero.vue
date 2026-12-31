<script setup lang="ts">
import slides from '../../../content/hero.json'

const reduce = ref(false)
const current = ref(0)
// Two stacked layers cross-fade: `front` is shown, the other holds the previous photo.
const layers = ref<(number | null)[]>([0, null])
const front = ref(0)
let timer = 0

function go(step: number) {
  current.value = (current.value + step + slides.length) % slides.length
  const back = 1 - front.value
  layers.value[back] = current.value
  front.value = back
}
onMounted(() => {
  reduce.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce.value) timer = window.setInterval(() => { if (!document.hidden) go(1) }, 5000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section id="top" class="cnjr-hero">
    <div v-for="(slide, index) in layers" :key="index" class="slide" :class="{ on: front === index }">
      <template v-if="slide !== null">
        <img class="bg" :src="slides[slide]?.src" alt="" aria-hidden="true">
        <img class="fg" :src="slides[slide]?.src" :srcset="slides[slide]?.srcset" sizes="100vw" alt="" :fetchpriority="index === 0 ? 'high' : undefined">
      </template>
    </div>
    <div class="copy">
      <div class="wrap">
        <span class="eyebrow">Studio chụp ảnh concept · Hà Nội</span>
        <h1>Đẹp trong <em>từng khoảnh khắc</em></h1>
        <p>Concept độc quyền, ê-kíp makeup – stylist – photographer đồng hành trọn buổi. Ảnh của bạn, kể theo cách của bạn.</p>
        <div class="acts"><a class="btn solid" href="#book">Đặt lịch chụp</a><a class="btn" href="#albums">Xem album</a></div>
      </div>
    </div>
    <div class="hnav">
      <button type="button" aria-label="Slide trước" @click="go(-1)">←</button>
      <span><i class="no">{{ String(current + 1).padStart(2, '0') }}</i> / <b>{{ slides.length }}</b></span>
      <button type="button" aria-label="Slide sau" @click="go(1)">→</button>
    </div>
  </section>
</template>
