import snapshot from '../../content/snapshot.json'
import pageIndex from '../../content/index.json'

type Picture = { src: string, srcset?: string, alt?: string }
type Album = { id: number, title: string, url: string, cat: string, img: Picture }
type Cover = { slug: string, img: Picture }

const data = snapshot as { covers: Cover[], albums: Record<string, { items: Album[] }> }
const routes = pageIndex as Record<string, string>

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char)
}

export function useSnapshotInteractions(root: HTMLElement, lang: string) {
  const cleanups: (() => void)[] = []
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = <T extends Element = Element>(selector: string, scope: ParentNode = root) => scope.querySelector<T>(selector)
  const $$ = <T extends Element = Element>(selector: string, scope: ParentNode = root) => [...scope.querySelectorAll<T>(selector)]
  const listen = (target: EventTarget, type: string, handler: EventListener) => {
    target.addEventListener(type, handler)
    cleanups.push(() => target.removeEventListener(type, handler))
  }
  const timer = (callback: () => void, ms: number) => {
    const id = window.setTimeout(callback, ms)
    cleanups.push(() => clearTimeout(id))
  }
  const interval = (callback: () => void, ms: number) => {
    const id = window.setInterval(callback, ms)
    cleanups.push(() => clearInterval(id))
  }
  const localUrl = (url: string) => {
    if (lang === 'vi' || !url.startsWith('/')) return url
    const translated = `/${lang}${url}`
    return routes[translated] ? translated : `https://chaunguyenjrstudio.com${translated}`
  }

  const loader = $<HTMLElement>('#cnjrLoader')
  if (loader) timer(() => loader.classList.add('off'), 2100)

  const reveal = $$('.rv,.stg,.mask')
  if (reduce || !('IntersectionObserver' in window)) {
    reveal.forEach(element => element.classList.add('in'))
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('in')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' })
    reveal.forEach(element => observer.observe(element))
    cleanups.push(() => observer.disconnect())
  }

  $$('.cnjr-theme').forEach(button => listen(button, 'click', () => {
    const light = document.documentElement.getAttribute('data-theme') === 'light'
    if (light) document.documentElement.removeAttribute('data-theme')
    else document.documentElement.setAttribute('data-theme', 'light')
    try { localStorage.setItem('cnjr-theme', light ? 'dark' : 'light') } catch { /* storage may be disabled */ }
  }))

  const languages = $<HTMLElement>('.cnjr-lang')
  const currentLanguage = languages && $('a.on', languages)
  if (languages && currentLanguage) {
    listen(currentLanguage, 'click', event => {
      if (window.innerWidth > 820) return
      event.preventDefault()
      languages.classList.toggle('open')
    })
    listen(document, 'click', event => {
      if (!languages.contains(event.target as Node)) languages.classList.remove('open')
    })
  }

  const menu = $<HTMLElement>('.wp-block-navigation__responsive-container')
  const menuOpen = $('.wp-block-navigation__responsive-container-open')
  const menuClose = $<HTMLButtonElement>('.wp-block-navigation__responsive-container-close')
  if (menu && menuOpen) {
    const album = $<HTMLElement>('.has-child', menu)
    const submenu = album && $<HTMLElement>('.wp-block-navigation__submenu-container', album)
    const submenuToggle = album && $<HTMLButtonElement>('.wp-block-navigation__submenu-icon', album)
    if (submenu && submenuToggle) {
      submenu.id ||= 'cnjr-album-submenu'
      submenuToggle.setAttribute('aria-controls', submenu.id)
      submenuToggle.setAttribute('aria-expanded', 'false')
      listen(submenuToggle, 'click', event => {
        event.preventDefault()
        const expanded = album.classList.toggle('cnjr-submenu-open')
        submenuToggle.setAttribute('aria-expanded', String(expanded))
      })
    }
    const close = () => {
      menu.classList.remove('is-menu-open', 'has-modal-open')
      document.body.classList.remove('has-modal-open')
      menuOpen.setAttribute('aria-expanded', 'false')
      album?.classList.remove('cnjr-submenu-open')
      submenuToggle?.setAttribute('aria-expanded', 'false')
    }
    listen(menuOpen, 'click', () => {
      menu.classList.add('is-menu-open', 'has-modal-open')
      document.body.classList.add('has-modal-open')
      menuOpen.setAttribute('aria-expanded', 'true')
      menuClose?.focus()
    })
    if (menuClose) listen(menuClose, 'click', close)
    listen(menu, 'click', event => {
      if ((event.target as Element).closest('a')) close()
    })
    listen(document, 'keydown', event => { if ((event as KeyboardEvent).key === 'Escape') close() })
    listen(window, 'resize', () => { if (window.innerWidth > 1200) close() })
    cleanups.push(close)
  }

  const hero = $<HTMLElement>('.cnjr-hero')
  if (hero) {
    let slides: [string, string][] = []
    try { slides = JSON.parse(hero.dataset.slides || '[]') } catch { /* source has no valid slides */ }
    const layers = $$<HTMLElement>('.slide', hero)
    const number = $('.hnav .no', hero)
    let current = 0
    let layer = 0
    const go = (next: number) => {
      if (slides.length < 2 || layers.length < 2) return
      current = (next + slides.length) % slides.length
      const target = layers[1 - layer]
      const previous = layers[layer]
      const slide = slides[current]
      if (!target || !previous || !slide) return
      const [src, srcset] = slide
      const background = $<HTMLImageElement>('img.bg', target)
      const foreground = $<HTMLImageElement>('img.fg', target)
      if (background) background.src = src
      if (foreground) { foreground.src = src; foreground.srcset = srcset || '' }
      target.classList.add('on')
      previous.classList.remove('on')
      layer = 1 - layer
      if (number) number.textContent = String(current + 1).padStart(2, '0')
    }
    $$<HTMLButtonElement>('.hnav button', hero).forEach(button => listen(button, 'click', () => go(current + Number(button.dataset.dir || 0))))
    if (!reduce && slides.length > 1) interval(() => { if (!document.hidden) go(current + 1) }, 5000)
  }

  if (document.body.classList.contains('cnjr-home')) {
    const sections = ['about', 'services', 'albums', 'academy', 'feedback', 'tiktok', 'faq', 'book']
      .map(id => $<HTMLElement>(`#${id}`))
      .filter((element): element is HTMLElement => Boolean(element))
    if (sections.length > 2) {
      const dots = document.createElement('nav')
      dots.className = 'cnjr-dots'
      dots.setAttribute('aria-label', 'Mục trên trang')
      dots.innerHTML = '<a href="#top" data-sec="top"><span>Đầu trang</span><i></i></a>'
        + sections.map(section => {
          const label = $<HTMLAnchorElement>(`.cnjr-nav a[href$="#${section.id}"]`)?.textContent?.trim() || section.id
          return `<a href="#${section.id}" data-sec="${section.id}"><span>${escapeHtml(label)}</span><i></i></a>`
        }).join('')
      document.body.append(dots)
      cleanups.push(() => dots.remove())
      const spy = () => {
        const line = window.innerHeight * 0.38
        const current = window.scrollY < 200 ? 'top' : [...sections].reverse().find(section => section.getBoundingClientRect().top <= line)?.id || 'top'
        $$<HTMLAnchorElement>('a', dots).forEach(anchor => anchor.classList.toggle('on', anchor.dataset.sec === current))
        sections.forEach(section => section.classList.toggle('is-active', section.id === current))
        document.body.classList.toggle('spying', current !== 'top')
      }
      listen(window, 'scroll', spy)
      spy()
    }
  }

  const coverMap = new Map(data.covers.map(cover => [cover.slug, cover]))
  $$<HTMLElement>('[data-tiles]').forEach(host => {
    $$<HTMLAnchorElement>('a[data-slug]', host).forEach(anchor => {
      const cover = coverMap.get(anchor.dataset.slug || '')
      if (!cover) { anchor.remove(); return }
      const image = document.createElement('img')
      image.src = cover.img.src
      image.srcset = cover.img.srcset || ''
      image.alt = cover.img.alt || ''
      image.loading = 'lazy'
      const placeholder = $('.ph', anchor)
      if (placeholder) placeholder.replaceWith(image)
      else anchor.prepend(image)
    })
    if (host.classList.contains('mq-track') || host.hasAttribute('data-marquee')) {
      const clones = [...host.children].map(child => child.cloneNode(true))
      host.append(...clones)
    }
  })

  const tiktok = $('.tk-wrap')
  if (tiktok) {
    const track = $<HTMLElement>('.tk-track', tiktok)
    const items = $$('.tk-item', tiktok)
    const count = $('.tk-nav .no', tiktok)
    let current = 0
    const move = (next: number) => {
      if (!track || !items.length) return
      const visible = window.innerWidth <= 600 ? 1 : window.innerWidth <= 1000 ? 2 : 3
      const max = Math.max(0, items.length - visible)
      current = Math.max(0, Math.min(next, max))
      const width = items[0]?.getBoundingClientRect().width || 0
      track.style.transform = `translateX(-${current * (width + (window.innerWidth <= 600 ? 12 : 18))}px)`
      if (count) count.textContent = visible > 1 ? `${current + 1}–${Math.min(current + visible, items.length)}` : String(current + 1)
      $$<HTMLButtonElement>('.tk-nav button', tiktok).forEach(button => { button.disabled = Number(button.dataset.dir) < 0 ? current === 0 : current >= max })
    }
    $$<HTMLButtonElement>('.tk-nav button', tiktok).forEach(button => listen(button, 'click', () => move(current + Number(button.dataset.dir || 0))))
    listen(window, 'resize', () => move(current))
    move(0)
  }

  const makeCard = (album: Album, showCategory: boolean) => {
    const srcset = album.img.srcset ? ` srcset="${escapeHtml(album.img.srcset)}" sizes="(max-width:600px) 50vw, 320px"` : ''
    const category = showCategory ? `<em>${escapeHtml(album.cat)}</em>` : ''
    return `<a class="card" href="${escapeHtml(localUrl(album.url))}"><img src="${escapeHtml(album.img.src)}"${srcset} alt="${escapeHtml(album.img.alt || '')}" loading="lazy" decoding="async"><div class="meta">${category}<h3>${escapeHtml(album.title)}</h3></div></a>`
  }
  const albums = $('.cnjr-albums')
  if (albums) {
    const grid = $<HTMLElement>('[data-grid]', albums)
    const tabs = $$<HTMLButtonElement>('.tabs button', albums)
    let stopped = false
    let hovered = false
    const load = (category: string) => {
      if (!grid) return
      grid.innerHTML = (data.albums[category]?.items || []).slice(0, Number(albums.getAttribute('data-per')) || 9).map(album => makeCard(album, category === 'new')).join('') || '<p class="cnjr-empty">Chưa có album.</p>'
      $$('.rv,.stg,.mask', grid).forEach(element => element.classList.add('in'))
    }
    tabs.forEach(button => listen(button, 'click', () => {
      stopped = true
      tabs.forEach(tab => tab.classList.remove('on'))
      button.classList.add('on')
      load(button.dataset.tab || 'new')
    }))
    listen(albums, 'mouseenter', () => { hovered = true })
    listen(albums, 'mouseleave', () => { hovered = false })
    if (!reduce && tabs.length > 1) interval(() => {
      if (stopped || hovered || document.hidden) return
      const current = tabs.findIndex(tab => tab.classList.contains('on'))
      const next = tabs[(current + 1) % tabs.length]
      if (!next) return
      tabs.forEach(tab => tab.classList.remove('on'))
      next.classList.add('on')
      load(next.dataset.tab || 'new')
    }, 5000)
    load('new')
  }

  const search = $<HTMLElement>('.cnjr-search')
  const searchOpen = $('.cnjr-sbtn')
  if (search && searchOpen) {
    const input = $<HTMLInputElement>('input[type=search]', search)
    const results = $<HTMLElement>('.sres', search)
    let pending = 0
    const open = () => {
      search.hidden = false
      search.classList.add('on')
      document.body.classList.add('search-open')
      input?.focus()
    }
    const close = () => {
      search.classList.remove('on')
      document.body.classList.remove('search-open')
      timer(() => { search.hidden = true }, 250)
    }
    listen(searchOpen, 'click', open)
    const closeButton = $('.sclose', search)
    if (closeButton) listen(closeButton, 'click', close)
    listen(search, 'click', event => { if (event.target === search) close() })
    listen(document, 'keydown', event => {
      const key = (event as KeyboardEvent).key
      if (key === 'Escape' && !search.hidden) close()
      if (key === '/' && search.hidden && !/input|textarea/i.test((document.activeElement as Element)?.tagName || '')) {
        event.preventDefault()
        open()
      }
    })
    if (input && results) listen(input, 'input', () => {
      clearTimeout(pending)
      const query = input.value.trim().toLocaleLowerCase()
      if (query.length < 2) { results.replaceChildren(); return }
      pending = window.setTimeout(() => {
        const unique = new Map<number, Album>()
        Object.values(data.albums).flatMap(group => group.items).forEach(album => unique.set(album.id, album))
        const matches = [...unique.values()].filter(album => album.title.toLocaleLowerCase().includes(query)).slice(0, 8)
        results.innerHTML = matches.length ? matches.map(album => makeCard(album, true)).join('') : '<p>Không tìm thấy album nào.</p>'
      }, 280)
    })
    cleanups.push(() => clearTimeout(pending))
  }

  let lightbox: HTMLElement | undefined
  let photos: HTMLImageElement[] = []
  let photoIndex = 0
  const closeLightbox = () => {
    lightbox?.remove()
    lightbox = undefined
    document.body.classList.remove('lb-open')
  }
  const showPhoto = (index: number) => {
    if (!photos.length) return
    photoIndex = (index + photos.length) % photos.length
    const original = photos[photoIndex]
    if (!original) return
    const image = document.createElement('img')
    image.src = original.dataset.full || original.closest('a')?.getAttribute('href') || original.src
    image.alt = original.alt
    const box = lightbox?.querySelector('.lb-box')
    box?.replaceChildren(image)
    const count = lightbox?.querySelector('.lb-nav .no')
    if (count) count.textContent = `${photoIndex + 1} / ${photos.length}`
  }
  const openLightbox = (content: Element, kind = '') => {
    closeLightbox()
    lightbox = document.createElement('div')
    lightbox.className = 'cnjr-lb on'
    lightbox.innerHTML = `<button type="button" class="lb-close" aria-label="Đóng">✕</button><div class="lb-box ${kind}"></div>${kind === 'photo' ? '<div class="lb-nav"><button type="button" data-dir="-1" aria-label="Ảnh trước">←</button><span class="no"></span><button type="button" data-dir="1" aria-label="Ảnh sau">→</button></div>' : ''}`
    lightbox.querySelector('.lb-box')?.append(content)
    document.body.append(lightbox)
    document.body.classList.add('lb-open')
    listen(lightbox, 'click', event => {
      const target = event.target as Element
      if (target === lightbox || target.closest('.lb-close')) closeLightbox()
      const button = target.closest<HTMLButtonElement>('.lb-nav button')
      if (button) showPhoto(photoIndex + Number(button.dataset.dir || 0))
    })
  }
  listen(root, 'click', event => {
    const target = event.target as Element
    const image = target.closest<HTMLImageElement>('.cnjr-gal img,.ngg-gallery-thumbnail img')
    if (image) {
      event.preventDefault()
      const gallery = image.closest('.cnjr-gal,.ngg-galleryoverview')
      photos = $$<HTMLImageElement>('img', gallery || root)
      openLightbox(document.createElement('img'), 'photo')
      showPhoto(photos.indexOf(image))
      return
    }
    const play = target.closest('.tk-item .play,.vid .play')
    if (!play) return
    const host = play.closest<HTMLElement>('.tk-item,.vid')
    const source = host?.querySelector('video')?.src || host?.dataset.embed
    if (!source) return
    if (host?.querySelector('video')) {
      const video = document.createElement('video')
      video.src = source
      video.controls = true
      video.autoplay = true
      video.playsInline = true
      openLightbox(video)
    } else {
      const frame = document.createElement('iframe')
      frame.src = source
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.title = 'Video'
      openLightbox(frame)
    }
  })
  listen(document, 'keydown', event => {
    const key = (event as KeyboardEvent).key
    if (key === 'Escape') closeLightbox()
    if (!lightbox || !photos.length) return
    if (key === 'ArrowRight') showPhoto(photoIndex + 1)
    if (key === 'ArrowLeft') showPhoto(photoIndex - 1)
  })
  cleanups.push(closeLightbox)

  return () => cleanups.forEach(cleanup => cleanup())
}
