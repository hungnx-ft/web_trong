<script setup lang="ts">
import pageIndex from '../../content/index.json'
import styleBlocks from '../../content/styles.json'
import { useSnapshotInteractions } from '../composables/useSnapshotInteractions'

type PageRecord = {
  route: string
  title: string
  lang: string
  bodyClass: string
  meta: Record<string, string>[]
  links: Record<string, string>[]
  scripts: Record<string, string>[]
  styles: string[]
  before: string
  header: string
  main: string
  footer: string
  after: string
}

const route = useRoute()
const pages = import.meta.glob<PageRecord>('../../content/pages/*.json', { import: 'default' })
const index = pageIndex as Record<string, string>
const styles = styleBlocks as Record<string, string>
const path = computed(() => route.path === '/' ? '/' : `${route.path.replace(/\/+$/, '')}/`)

const { data: page } = await useAsyncData(`page:${path.value}`, async () => {
  const id = index[path.value]
  const load = id && pages[`../../content/pages/${id}.json`]
  if (!load) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  }
  return load()
}, { watch: [path] })

const body = computed(() => {
  if (!page.value) return ''
  return page.value.before + page.value.header + page.value.main + page.value.footer + page.value.after
})
const root = ref<HTMLElement | null>(null)
let dispose: (() => void) | undefined

onMounted(() => {
  if (root.value && page.value) dispose = useSnapshotInteractions(root.value, page.value.lang)
})
onBeforeUnmount(() => dispose?.())

useHead((() => {
  if (!page.value) return {}
  return {
    title: page.value.title,
    htmlAttrs: { lang: page.value.lang },
    bodyAttrs: { class: page.value.bodyClass },
    meta: page.value.meta,
    link: page.value.links,
    style: page.value.styles.map(id => ({ innerHTML: styles[id] || '' })),
    script: page.value.scripts,
  }
}) as Parameters<typeof useHead>[0])
</script>

<template>
  <!-- Content is generated only from checked-in snapshot HTML. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div v-if="page" id="snapshot-root" ref="root" v-html="body" />
</template>
