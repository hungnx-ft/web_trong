/** Add the `in` class to scroll-reveal elements once they enter the viewport. */
export function useReveal() {
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    const elements = document.querySelectorAll('.rv,.stg,.mask')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(element => element.classList.add('in'))
      return
    }
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('in')
        observer?.unobserve(entry.target)
      }
    }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' })
    elements.forEach(element => observer?.observe(element))
  })
  onBeforeUnmount(() => observer?.disconnect())
}
