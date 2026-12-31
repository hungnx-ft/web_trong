/** Listen on `window` while the component is mounted. */
export function useEventListener<K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void) {
  onMounted(() => window.addEventListener(type, handler))
  onBeforeUnmount(() => window.removeEventListener(type, handler))
}
