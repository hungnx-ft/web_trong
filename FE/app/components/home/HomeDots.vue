<script setup lang="ts">
const sections = [
  { id: 'top', label: 'Đầu trang' },
  { id: 'about', label: 'Về chúng tôi' },
  { id: 'services', label: 'Concept' },
  { id: 'albums', label: 'Album' },
  { id: 'academy', label: 'Academy' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'tiktok', label: 'Hậu trường' },
  { id: 'faq', label: 'Hỏi đáp' },
  { id: 'book', label: 'Đặt lịch' },
]
const current = ref('top')

function spy() {
  const line = window.innerHeight * 0.38
  const reached = sections.slice(1).filter(({ id }) => {
    const element = document.getElementById(id)
    return element && element.getBoundingClientRect().top <= line
  })
  current.value = window.scrollY < 200 ? 'top' : reached.at(-1)?.id ?? 'top'
  for (const { id } of sections) document.getElementById(id)?.classList.toggle('is-active', id === current.value && id !== 'top')
  document.body.classList.toggle('spying', current.value !== 'top')
}
useEventListener('scroll', spy)
onMounted(spy)
onBeforeUnmount(() => document.body.classList.remove('spying'))
</script>

<template>
  <nav class="cnjr-dots" aria-label="Mục trên trang">
    <a v-for="section in sections" :key="section.id" :href="`#${section.id}`" :class="{ on: current === section.id }">
      <span>{{ section.label }}</span><i />
    </a>
  </nav>
</template>
