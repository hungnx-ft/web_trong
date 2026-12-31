/* Châu Nguyễn JR – front-end behaviour (no dependencies). */
(function () {
	'use strict';
	var $ = function (s, c) { return (c || document).querySelector(s); };
	var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var CFG = window.CNJR || { rest: '/wp-json/cnjr/v1/', logo: '', lang: 'vi', home: '/', i18n: {} };
	var T = CFG.i18n || {};
	// REST responses carry Vietnamese permalinks; in English prefix them with /en/
	function langUrl(url) {
		if (!url) return url;
		if (CFG.lang && CFG.lang !== 'vi' && url.indexOf(CFG.home) === 0) {
			var rest = url.slice(CFG.home.length);
			if (!/^(en|zh|ja|ko)(\/|$|\?)/.test(rest) && !/^wp-/.test(rest)) url = CFG.home + CFG.lang + '/' + rest;
		}
		if (url.indexOf(CFG.home) === 0 && new URL(CFG.home, location.href).origin !== location.origin) {
			return '/' + url.slice(CFG.home.length);
		}
		return url;
	}
	function api(path) {
        if (window.CNJR_SNAPSHOT) {
            var snapshot = window.CNJR_SNAPSHOT;
            if (path === 'covers') return Promise.resolve(snapshot.covers);
            var params = new URLSearchParams(path.split('?')[1] || '');
            var cat = params.get('cat') || 'new';
            var result = snapshot.albums[cat] || {items: []};
            var query = (params.get('s') || '').toLocaleLowerCase();
            if (query) result = {items: Object.values(snapshot.albums).flatMap(function (d) { return d.items; }).filter(function (p, i, all) { return all.findIndex(function (x) { return x.id === p.id; }) === i && p.title.toLocaleLowerCase().indexOf(query) >= 0; }).slice(0, 8)};
            return Promise.resolve(result);
        }

		var url = CFG.rest + path + (CFG.preview ? (path.indexOf('?') > -1 ? '&' : '?') + 'wp_theme_preview=' + encodeURIComponent(CFG.preview) : '');
		var opt = { credentials: 'same-origin', headers: {} };
		if (CFG.nonce) opt.headers['X-WP-Nonce'] = CFG.nonce;
		return fetch(url, opt).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
	}

	/* ---------- theme preview: keep ?wp_theme_preview on internal links so every page previews ---------- */
	if (CFG.preview) {
		var here = location.origin;
		document.addEventListener('click', function (e) {
			var a = e.target.closest('a[href]'); if (!a) return;
			var href = a.getAttribute('href');
			if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
			var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
			if (u.origin !== here || u.searchParams.has('wp_theme_preview')) return;
			u.searchParams.set('wp_theme_preview', CFG.preview);
			a.href = u.toString();
		}, true);
	}

	/* ---------- scroll reveal ---------- */
	var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
		es.forEach(function (e) {
			if (!e.isIntersecting) return;
			var el = e.target;
			if (el.classList.contains('stg')) {
				Array.prototype.forEach.call(el.children, function (c, i) { c.style.transitionDelay = (i * 70) + 'ms'; });
			}
			el.classList.add('in');
			io.unobserve(el);
		});
	}, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' }) : null;
	function watch(scope) {
		$$('.rv,.stg,.mask', scope).forEach(function (el) {
			if (el.classList.contains('in')) return;
			if (io) io.observe(el); else el.classList.add('in');
		});
	}
	watch();

	/* ---------- section spy: highlight menu link + section, side dots ---------- */
	var SL = T.secs || {}, SECS = ['about', 'services', 'albums', 'academy', 'feedback', 'tiktok', 'faq', 'book'].map(function (k) { return [k, SL[k] || k]; });
	var secEls = SECS.map(function (s) { return document.getElementById(s[0]); }).filter(Boolean);
	if (secEls.length > 2 && document.body.classList.contains('cnjr-home')) {
		var dots = document.createElement('nav'); dots.className = 'cnjr-dots'; dots.setAttribute('aria-label', T.nav || 'Mục trên trang');
		dots.innerHTML = '<a href="#top" data-sec="top"><span>' + (T.top || 'Đầu trang') + '</span><i></i></a>' + SECS.filter(function (s) { return document.getElementById(s[0]); }).map(function (s) { return '<a href="#' + s[0] + '" data-sec="' + s[0] + '"><span>' + s[1] + '</span><i></i></a>'; }).join('');
		document.body.appendChild(dots);
		var navLinks = $$('.cnjr-nav a[href*="#"]');
		var current = '';
		function setActive(id) {
			if (id === current) return; current = id;
			secEls.forEach(function (el) { el.classList.toggle('is-active', el.id === id); });
			document.body.classList.toggle('spying', !!id && id !== 'top');
			$$('a', dots).forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-sec') === (id || 'top')); });
			navLinks.forEach(function (a) {
				var li = a.closest('li'); if (!li) return;
				var h = a.getAttribute('href').split('#')[1] || '';
				li.classList.toggle('is-current', !!id && h === id);
			});
		}
		function spy() {
			var line = window.innerHeight * 0.38, best = '', bestTop = -Infinity;
			secEls.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top <= line && r.top > bestTop) { bestTop = r.top; best = el.id; } if (r.top <= line && r.bottom < line) { /* passed */ } });
			// if the last matched section has scrolled fully past, keep it (page end) – else clear near the top
			if (window.scrollY < 200) best = '';
			setActive(best);
		}
		var ticking = false;
		window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { spy(); ticking = false; }); } }, { passive: true });
		spy();
	}

	/* ---------- preloader ---------- */
	var ld = $('#cnjrLoader');
	if (ld) {
		var ROT = 2100; // one logo rotation (must match the CSS animation)
		var t0 = Date.now();
		function hideLoader() {
			// never stop mid-spin: wait for the current rotation to finish, at least one full turn
			var passed = Date.now() - t0;
			var wait = Math.max(ROT - passed, Math.ceil(passed / ROT) * ROT - passed);
			setTimeout(function () { ld.classList.add('off'); }, wait);
		}
		if (document.readyState === 'complete') hideLoader(); else window.addEventListener('load', hideLoader);
		setTimeout(function () { ld.classList.add('off'); }, 7000); // safety net on a slow connection
	}

	/* ---------- theme toggle ---------- */
	$$('.cnjr-theme').forEach(function (b) {
		b.addEventListener('click', function () {
			var light = document.documentElement.getAttribute('data-theme') === 'light';
			if (light) document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', 'light');
			try { localStorage.setItem('cnjr-theme', light ? 'dark' : 'light'); } catch (e) {}
		});
	});

	/* ---------- hero slider (slides from MetaSlider) ---------- */
	var hero = $('.cnjr-hero');
	if (hero) {
		var MS = [];
		try { MS = JSON.parse(hero.getAttribute('data-slides') || '[]'); } catch (e) {}
		var L = $$('.slide', hero), cur = 0, layer = 0, timer, no = $('.hnav .no', hero);
		function setSlide(layer, s) {
			var bg = layer.querySelector('img.bg'), fg = layer.querySelector('img.fg');
			if (fg) { fg.removeAttribute('srcset'); fg.src = s[0]; if (s[1]) { fg.srcset = s[1]; fg.sizes = '100vw'; } }
			if (bg) { bg.src = s[0]; }
		}
		function go(n) {
			if (MS.length < 2) return;
			cur = (n + MS.length) % MS.length;
			var nx = L[1 - layer];
			setSlide(nx, MS[cur]);
			nx.classList.add('on'); L[layer].classList.remove('on'); layer = 1 - layer;
			if (no) no.textContent = ('0' + (cur + 1)).slice(-2);
			var pre = new Image(); pre.src = MS[(cur + 1) % MS.length][0];
		}
		function auto() { clearInterval(timer); if (!reduce && MS.length > 1) timer = setInterval(function () { go(cur + 1); }, 5000); }
		$$('.hnav button', hero).forEach(function (b) { b.addEventListener('click', function () { go(cur + parseInt(b.getAttribute('data-dir'), 10)); auto(); }); });
		if (MS[1]) { var p1 = new Image(); p1.src = MS[1][0]; }
		auto();
	}

	/* ---------- random album covers → marquee + strip ---------- */
	var tileHosts = $$('[data-tiles]');
	if (tileHosts.length) {
		api('covers').then(function (list) {
			var map = {};
			list.forEach(function (c) { map[c.slug] = c; });
			tileHosts.forEach(function (host) {
				$$('a[data-slug]', host).forEach(function (a) {
					var c = map[a.getAttribute('data-slug')];
					var ph = a.querySelector('.ph');
					if (!c) { a.remove(); return; }
					var img = document.createElement('img');
					img.src = c.img.src; if (c.img.srcset) { img.srcset = c.img.srcset; img.sizes = '(max-width:600px) 40vw, 220px'; }
					img.alt = c.img.alt || ''; img.loading = 'lazy';
					if (ph) a.replaceChild(img, ph); else a.insertBefore(img, a.firstChild);
				});
				if (host.classList.contains('mq-track') || host.hasAttribute('data-marquee')) {
					// duplicate once so the loop is seamless
					host.innerHTML += host.innerHTML;
				}
			});
		}).catch(function () { $$('.ph', document).forEach(function (p) { p.classList.add('err'); }); });
	}

	/* ---------- album tabs ---------- */
	function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	var curTab = 'new';
	function card(p) {
		var ss = p.img.srcset ? ' srcset="' + p.img.srcset + '" sizes="(max-width:600px) 50vw, 320px"' : '';
		// inside a category the label would repeat the tab name – show it only on "Mới nhất"
		var cat = curTab === 'new' ? '<em>' + esc((T.cats && T.cats[p.cat]) || p.cat) + '</em>' : '';
		return '<a class="card" href="' + langUrl(p.url) + '"><img src="' + p.img.src + '"' + ss + ' alt="" loading="lazy" decoding="async"><div class="meta">' + cat + '<h3>' + esc(p.title) + '</h3></div></a>';
	}

	var albums = $('.cnjr-albums');
	if (albums) {
		var grid = $('[data-grid]', albums), per = parseInt(albums.getAttribute('data-per'), 10) || 9;
		var loader = '<div class="sld"><div class="ld-logo"><img src="' + CFG.logo + '" alt=""></div><div class="ld-text">Châu Nguyễn</div><span>' + (T.loading || 'Đang tải album…') + '</span></div>';
		function load(cat) {
			curTab = cat;
			grid.classList.add('in'); grid.innerHTML = loader;
			api('albums?cat=' + encodeURIComponent(cat) + '&per_page=' + per)
				.then(function (d) {
					grid.classList.remove('in');
					grid.innerHTML = d.items.length ? d.items.map(card).join('') : '<p class="cnjr-empty">' + (T.empty || 'Chưa có album.') + '</p>';
					watch(albums);
				})
				.catch(function (e) { if (window.console) console.warn('cnjr albums', e); grid.innerHTML = '<p class="cnjr-empty">' + (T.error || 'Không tải được album, thử lại sau.') + '</p>'; });
		}
		var tabs = $$('.tabs button', albums), auto = null, paused = false;
		function select(btn) {
			tabs.forEach(function (x) { x.classList.remove('on'); });
			btn.classList.add('on'); load(btn.getAttribute('data-tab'));
		}
		function startAuto() {
			clearInterval(auto);
			if (reduce || tabs.length < 2) return;
			auto = setInterval(function () {
				if (paused || document.hidden) return;
				var i = tabs.findIndex(function (x) { return x.classList.contains('on'); });
				select(tabs[(i + 1) % tabs.length]);
			}, 5000);
		}
		tabs.forEach(function (b) {
			b.addEventListener('click', function () { select(b); paused = true; clearInterval(auto); }); // a click stops the rotation
		});
		// pause while the visitor is reading this section, resume when the pointer leaves
		albums.addEventListener('mouseenter', function () { paused = true; });
		albums.addEventListener('mouseleave', function () { paused = false; });
		load('new');
		startAuto();
	}

	/* ---------- header search: overlay + live album suggestions ---------- */
	var sBtn = $('.cnjr-sbtn'), sWrap = $('.cnjr-search');
	if (sBtn && sWrap) {
		var sInput = $('input[type=search]', sWrap), sRes = $('.sres', sWrap), sForm = $('form', sWrap), sTimer = null, sLast = '';
		function openSearch() {
			sWrap.hidden = false; document.body.classList.add('search-open');
			requestAnimationFrame(function () { sWrap.classList.add('on'); sInput.focus(); });
		}
		function closeSearch() {
			sWrap.classList.remove('on'); document.body.classList.remove('search-open');
			setTimeout(function () { sWrap.hidden = true; }, 250);
		}
		sBtn.addEventListener('click', openSearch);
		$('.sclose', sWrap).addEventListener('click', closeSearch);
		sWrap.addEventListener('click', function (e) { if (e.target === sWrap) closeSearch(); });
        document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && !sWrap.hidden) closeSearch();
			if (e.key === '/' && sWrap.hidden && !/input|textarea/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); openSearch(); }
		});
		sForm.addEventListener('submit', function () { /* let it go to the search page */ });
		sInput.addEventListener('input', function () {
			var q = sInput.value.trim();
			clearTimeout(sTimer);
			if (q.length < 2) { sRes.innerHTML = ''; sLast = ''; return; }
			sTimer = setTimeout(function () {
				if (q === sLast) return;
				sLast = q;
				api('albums?cat=new&per_page=8&s=' + encodeURIComponent(q))
					.then(function (d) {
						if (q !== sLast) return;
						sRes.innerHTML = d.items.length
							? d.items.map(card).join('')
							: '<p>' + (T.noResult || 'Không tìm thấy album nào.') + '</p>';
					})
					.catch(function () { sRes.innerHTML = ''; });
			}, 280);
		});
	}

	/* ---------- TikTok carousel ---------- */
	var tk = $('.tk-wrap');
	if (tk) {
		var track = $('.tk-track', tk), items = $$('.tk-item', tk), idx = 0, tno = $('.tk-nav .no', tk);
		var prev = $('[data-dir="-1"]', tk), next = $('[data-dir="1"]', tk);
		function perView() { var w = window.innerWidth; return w <= 600 ? 1 : w <= 1000 ? 2 : 3; }
		function tkGo(n) {
			var pv = perView(), max = Math.max(0, items.length - pv);
			idx = Math.max(0, Math.min(n, max));
			var gap = window.innerWidth <= 600 ? 12 : 18, step = items[0].getBoundingClientRect().width + gap;
			track.style.transform = 'translateX(-' + (idx * step) + 'px)';
			if (tno) tno.textContent = pv > 1 ? (idx + 1) + '–' + Math.min(idx + pv, items.length) : (idx + 1);
			if (prev) prev.disabled = idx === 0; if (next) next.disabled = idx >= max;
		}
		if (prev) prev.addEventListener('click', function () { tkGo(idx - 1); });
		if (next) next.addEventListener('click', function () { tkGo(idx + 1); });
		window.addEventListener('resize', function () { tkGo(idx); });
		tkGo(0);
	}

	/* ---------- play buttons: open the video in a lightbox (TikTok/YouTube embeds have a fixed minimum size) ---------- */
	var lb = null;
	function openLightbox(node, kind) {
		if (!lb) {
			lb = document.createElement('div'); lb.className = 'cnjr-lb';
			lb.innerHTML = '<button type="button" class="lb-close" aria-label="Đóng">✕</button><div class="lb-box"></div>';
			document.body.appendChild(lb);
			lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-close')) closeLightbox(); });
			document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });
		}
		var box = lb.querySelector('.lb-box'); box.innerHTML = ''; box.appendChild(node);
		box.className = 'lb-box' + (kind ? ' ' + kind : '');
		var nav0 = lb.querySelector('.lb-nav'); if (nav0 && 'photo' !== kind) nav0.style.display = 'none';
		lb.classList.add('on'); document.body.classList.add('lb-open');
	}
	function closeLightbox() {
		if (!lb) return;
		lb.classList.remove('on'); document.body.classList.remove('lb-open');
		lb.querySelector('.lb-box').innerHTML = '';
	}
	/* gallery photos */
	var galImgs = [], galIdx = 0;
	function showPhoto(i) {
		if (!galImgs.length) return;
		galIdx = (i + galImgs.length) % galImgs.length;
		var cur = galImgs[galIdx];
		var img = document.createElement('img');
		img.src = cur.getAttribute('data-full') || cur.src; img.alt = cur.alt || '';
		openLightbox(img, 'photo');
		var nav = lb.querySelector('.lb-nav');
		if (!nav) {
			nav = document.createElement('div'); nav.className = 'lb-nav';
			nav.innerHTML = '<button type="button" data-p="-1" aria-label="Anh truoc">\u2190</button><span class="no"></span><button type="button" data-p="1" aria-label="Anh sau">\u2192</button>';
			lb.appendChild(nav);
			nav.addEventListener('click', function (e) {
				var b = e.target.closest('button'); if (!b) return;
				e.stopPropagation(); showPhoto(galIdx + parseInt(b.getAttribute('data-p'), 10));
			});
		}
		nav.style.display = galImgs.length > 1 ? '' : 'none';
		nav.querySelector('.no').textContent = (galIdx + 1) + ' / ' + galImgs.length;
		var pre = new Image(); pre.src = galImgs[(galIdx + 1) % galImgs.length].getAttribute('data-full') || '';
	}
	document.addEventListener('keydown', function (e) {
		if (!lb || !lb.classList.contains('on') || !lb.querySelector('.lb-box.photo')) return;
		if (e.key === 'ArrowRight') showPhoto(galIdx + 1);
		if (e.key === 'ArrowLeft') showPhoto(galIdx - 1);
	});
	document.addEventListener('click', function (e) {
		var gimg = e.target.closest('.cnjr-gal img');
		if (!gimg) return;
		galImgs = $$('.cnjr-gal img', gimg.closest('.cnjr-gal'));
		showPhoto(galImgs.indexOf(gimg));
	});

	document.addEventListener('click', function (e) {
		var btn = e.target.closest('.tk-item .play, .vid .play');
		if (!btn) return;
		var box = btn.closest('.tk-item, .vid');
		var video = box.querySelector('video');
		if (video) { // self-hosted mp4
			var v = document.createElement('video'); v.src = video.src; v.controls = true; v.autoplay = true; v.playsInline = true;
			openLightbox(v); return;
		}
		var src = box.getAttribute('data-embed');
		if (!src) return;
		var f = document.createElement('iframe');
		f.src = src; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.setAttribute('allowfullscreen', '');
		f.title = 'Video'; f.setAttribute('scrolling', 'no');
		openLightbox(f);
	});
})();
