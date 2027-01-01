<script setup lang="ts">
import { visibleCategories } from '../data/categories'

const links = [
  { label: 'Về chúng tôi', href: '/#about' },
  { label: 'Concept', href: '/#services' },
  { label: 'Bảng giá', href: '/bang-gia/' },
  { label: 'Academy', href: '/#academy' },
  { label: 'Feedback', href: '/#feedback' },
  { label: 'Hậu trường', href: '/#tiktok' },
  { label: 'Hỏi đáp', href: '/#faq' },
]

const menuOpen = ref(false)
const subOpen = ref(false)
const closeButton = ref<HTMLButtonElement | null>(null)

function closeMenu() {
  menuOpen.value = false
  subOpen.value = false
}
async function openMenu() {
  menuOpen.value = true
  await nextTick()
  closeButton.value?.focus()
}
function onPanelClick(event: MouseEvent) {
  if ((event.target as Element).closest('a')) closeMenu()
}
useEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu() })
useEventListener('resize', () => { if (window.innerWidth > 1200) closeMenu() })
watch(menuOpen, open => document.body.classList.toggle('menu-open', open))
onBeforeUnmount(() => document.body.classList.remove('menu-open'))

function toggleTheme() {
  const root = document.documentElement
  const light = root.getAttribute('data-theme') === 'light'
  if (light) root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', 'light')
  try { localStorage.setItem('cnjr-theme', light ? 'dark' : 'light') }
  catch { /* storage may be disabled */ }
}
</script>

<template>
  <div class="site-header">
    <div class="cnjr-topbar">
      <div class="wrap">
        <div>Mở cửa <b>08:00 – 19:00</b> · Số 7A ngõ 109 Trường Chinh, Thanh Xuân, Hà Nội</div>
        <div class="soc">
          <a href="https://www.facebook.com/chaunguyenjrstudio" target="_blank" rel="noopener">Facebook</a>
          <a href="https://www.tiktok.com/@tiemanhchaunguyenjr" target="_blank" rel="noopener">TikTok</a>
          <a href="https://zalo.me/0948190585" target="_blank" rel="noopener">Zalo</a>
        </div>
      </div>
    </div>
    <header class="cnjr-header">
      <div class="wrap hdr">
        <a class="brand" href="/">
          <img src="https://chaunguyenjrstudio.com/wp-content/uploads/2024/04/CN_logo_w.png" alt="Châu Nguyễn JR Studio" width="44" height="44">
          <span>Châu Nguyễn <small>JR Studio · Hà Nội</small></span>
        </a>
        <nav class="cnjr-nav" aria-label="Menu chính">
          <button type="button" class="nav-open" aria-label="Mở menu" aria-controls="nav-panel" :aria-expanded="menuOpen" @click="openMenu">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h16v1.5H4zM4 15h16v1.5H4z" /></svg>
          </button>
          <div id="nav-panel" class="nav-panel" :class="{ 'is-open': menuOpen }" @click="onPanelClick">
            <button ref="closeButton" type="button" class="nav-close" aria-label="Đóng menu" @click="closeMenu">
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="m13.06 12 6.47-6.47-1.06-1.06L12 10.94 5.53 4.47 4.47 5.53 10.94 12l-6.47 6.47 1.06 1.06L12 13.06l6.47 6.47 1.06-1.06L13.06 12Z" /></svg>
            </button>
            <ul class="nav-list">
              <li><a href="/">Trang chủ</a></li>
              <li class="has-child" :class="{ 'sub-open': subOpen }">
                <a href="/albums/">Album</a>
                <button type="button" class="nav-caret" aria-label="Danh mục album" aria-controls="nav-albums" :aria-expanded="subOpen" @click="subOpen = !subOpen">
                  <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 4 6 8l4.5-4" stroke-width="1.5" /></svg>
                </button>
                <ul id="nav-albums" class="nav-sub">
                  <li v-for="category in visibleCategories" :key="category.slug">
                    <a :href="`/category/${category.slug}/`">{{ category.label }}</a>
                  </li>
                  <li class="all"><a href="/albums/">Xem toàn bộ thư viện ảnh →</a></li>
                </ul>
              </li>
              <li v-for="link in links" :key="link.href"><a :href="link.href">{{ link.label }}</a></li>
            </ul>
          </div>
        </nav>
        <div class="hdr-cta">
          <a class="tel" href="tel:0948190585">094 819 0585</a>
          <a class="btn solid" href="/#book">Đặt lịch</a>
          <SiteSearch />
          <button type="button" class="cnjr-theme" aria-label="Đổi nền tối / sáng" title="Nền tối / sáng" @click="toggleTheme">
            <svg class="sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            <svg class="moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          </button>
        </div>
      </div>
    </header>
  </div>
</template>
