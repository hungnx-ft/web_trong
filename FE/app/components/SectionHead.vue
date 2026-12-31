<script setup lang="ts">
defineProps<{ eyebrow: string, title: string }>()
</script>

<template>
  <div class="sec-head">
    <div class="rv">
      <span class="eyebrow">{{ eyebrow }}</span>
      <div class="mask"><h2 class="h2">{{ title }}</h2></div>
    </div>
    <slot />
  </div>
</template>
