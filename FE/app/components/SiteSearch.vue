<script setup lang="ts">
import type { Album } from '../data/albums'

const visible = ref(false)
const active = ref(false)
const query = ref('')
const results = ref<Album[] | null>(null)
const input = ref<HTMLInputElement | null>(null)
let hideTimer = 0
let searchTimer = 0

async function open() {
  clearTimeout(hideTimer)
  visible.value = true
  active.value = true
  document.body.classList.add('search-open')
  await nextTick()
  input.value?.focus()
}
function close() {
  active.value = false
  document.body.classList.remove('search-open')
  hideTimer = window.setTimeout(() => { visible.value = false }, 250)
}

watch(query, () => {
  clearTimeout(searchTimer)
  const text = query.value.trim()
  if (text.length < 2) {
    results.value = null
    return
  }
  searchTimer = window.setTimeout(async () => {
    const { searchAlbums } = await import('../data/albums')
    if (query.value.trim() === text) results.value = searchAlbums(text)
  }, 280)
})

useEventListener('keydown', (event) => {
  if (event.key === 'Escape' && active.value) close()
  if (event.key === '/' && !active.value && !/input|textarea/i.test(document.activeElement?.tagName ?? '')) {
    event.preventDefault()
    open()
  }
})
onBeforeUnmount(() => {
  clearTimeout(hideTimer)
  clearTimeout(searchTimer)
  document.body.classList.remove('search-open')
})
</script>

<template>
  <button type="button" class="cnjr-sbtn" aria-label="Tìm kiếm" title="Tìm kiếm" @click="open">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4.2-4.2" /></svg>
  </button>
  <Teleport to="body">
    <div class="cnjr-search" :class="{ on: active }" :hidden="!visible" @click.self="close">
      <div class="sbox">
        <form role="search" method="get" action="https://chaunguyenjrstudio.com/">
          <svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4.2-4.2" /></svg>
          <input ref="input" v-model="query" type="search" name="s" autocomplete="off" placeholder="Tìm album, tên khách, concept…" aria-label="Tìm kiếm">
          <button type="button" class="sclose" aria-label="Đóng" @click="close">✕</button>
        </form>
        <p class="shint">Gõ để tìm, Enter để xem tất cả kết quả</p>
        <div class="sres" aria-live="polite">
          <template v-if="results">
            <AlbumCard v-for="album in results" :key="album.slug" :album="album" show-category />
            <p v-if="!results.length">Không tìm thấy album nào.</p>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>
