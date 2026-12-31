<script setup lang="ts">
import '../assets/css/theme.css'

const loading = ref(true)
let timer = 0
onMounted(() => { timer = window.setTimeout(() => { loading.value = false }, 2100) })
onBeforeUnmount(() => clearTimeout(timer))
useReveal()
</script>

<template>
  <div>
    <div class="cnjr-ld" :class="{ off: !loading }" aria-hidden="true">
      <div class="ld-logo"><img src="https://chaunguyenjrstudio.com/wp-content/uploads/2022/11/CN-2-300x272.png" alt=""></div>
      <div class="ld-text">Châu Nguyễn<small>JR Studio · Hà Nội</small></div>
      <div class="ld-bar"><i /></div>
    </div>
    <a class="skip-link" href="#content">Bỏ qua đến nội dung</a>
    <SiteHeader />
    <slot />
    <SiteFooter />
    <div class="cnjr-float">
      <a href="tel:0948190585" title="Gọi">Gọi</a>
      <a class="alt" href="https://zalo.me/0948190585" target="_blank" rel="noopener" title="Zalo">Zalo</a>
    </div>
  </div>
</template>
