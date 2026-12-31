"""Extract the checked-in WordPress snapshot into Nuxt route data."""

from collections import Counter
from functools import cache
from hashlib import sha1, sha256
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import shutil
from xml.sax.saxutils import escape as xml_escape


ROOT = Path(__file__).resolve().parents[2]
FE = ROOT / "FE"
CONTENT = FE / "content"
PAGES = CONTENT / "pages"
TAG = lambda name: re.compile(rf"<{name}\b[^>]*>.*?</{name}>", re.I | re.S)
SCRIPT = re.compile(r"<script\b[^>]*>.*?</script\s*>|<script\b[^>]*/>", re.I | re.S)
HEAD = TAG("head")
BODY = TAG("body")
STYLE = re.compile(r"<style\b[^>]*>(.*?)</style\s*>", re.I | re.S)
BODY_OPEN = re.compile(r"<body\b([^>]*)>", re.I | re.S)
HTML_OPEN = re.compile(r"<html\b([^>]*)>", re.I | re.S)
CLASS = re.compile(r"\bclass\s*=\s*(['\"])(.*?)\1", re.I | re.S)
LANG = re.compile(r"\blang\s*=\s*(['\"])(.*?)\1", re.I | re.S)
# Only Vietnamese is published; translated source pages stay in the repository.
EXCLUDED_LANGUAGES = {"en", "zh", "ja", "ko"}
LANGUAGE_SWITCHER = re.compile(r'<div class="cnjr-lang"[^>]*>.*?</div>', re.S)
HREFLANG_LINK = re.compile(r"<link\b[^>]*\bhreflang\s*=[^>]*>\s*", re.I)
# Redundant WordPress pages that are not published, with their redirect targets.
EXCLUDED_ROUTES = {
    "/7731-2/": "/",
    "/albums/page/1/": "/albums/",
    "/author/admin/": "/",
    "/author/admin/page/2/": "/",
    # Unlinked landing pages that duplicate category pages.
    "/beauty-page/": "/category/beauty/",
    "/birthday-page/": "/category/birthday/",
    "/business-page/": "/category/business/",
    "/business/": "/category/business/",
    "/bw-page/": "/category/bw/",
    "/couple-page/": "/category/couple/",
    "/family-page/": "/category/family/",
    "/holiday-page/": "/category/tet/",
    "/kols-page/": "/category/kols/",
    "/men-page/": "/category/men/",
    "/muse-page/": "/category/muse/",
    "/new-concept-page/": "/category/new-concept/",
    "/portrait-page/": "/category/portrait/",
    "/pregnancy-page/": "/category/pregnancy/",
    "/sexy-page/": "/category/sexy/",
    "/trending-page/": "/category/trending/",
    "/viral-page/": "/category/viral/",
    "/wedding-page/": "/category/wedding/",
    "/xmas-page/": "/category/giang-sinh/",
}
# Only sample albums are published until new content arrives: the first cards of each category,
# plus albums that demonstrate the gallery and its pagination.
ALBUMS_PER_CATEGORY = 2
EXTRA_ALBUMS = {"/couple/giang-nhan/", "/new-concept/elly-tran/"}
LISTING_ROOTS = {"albums", "author", "category"}
FIGURE_LINK = re.compile(r'<figure[^>]*><a href="(/[^"/]+/[^"/]+/)"')
ALBUM_HREF = re.compile(r'href="(/[^"/]+/[^"/]+/)"')
CARD = re.compile(r'<li class="wp-block-post [^>]*>.*?</li>|<a class="card"[^>]*>.*?</a>', re.S)
GRID_ITEM = re.compile(r'<div class="[^"]*\brt-grid-item\b[^"]*"[^>]*>')
DIV_TAG = re.compile(r"<div\b|</div>")
# Listings publish only their first pages; later source pages stay in the repository.
MAX_PAGES = 2
PAGE_ROUTE = re.compile(r"^(.*/)page/(\d+)/$")
PAGE_HREF = r"href=['\"](/[^'\"]*/page/\d+/)['\"]"
PAGE_LINK = re.compile(rf"<li><a\b[^>]*{PAGE_HREF}[^>]*>[^<]*</a></li>|<a\b[^>]*{PAGE_HREF}[^>]*>[^<]*</a>\s*|<link\b[^>]*{PAGE_HREF}[^>]*>\s*", re.I)
PAGE_DOTS = re.compile(r'<span class="page-numbers dots">[^<]*</span>\s*')
PAGER = re.compile(r'<nav class="pager.*?</nav>\s*', re.S)
PAGE_TOTAL = re.compile(r"(data-total-pages=['\"]|Trang \d+ tr(?:ê|\\u00ea)n )(\d+)")


class HeadParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.meta = []
        self.links = []
        self.title = ""
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        data = {key: value for key, value in attrs if value is not None}
        if tag == "title":
            self.in_title = True
        elif tag == "meta" and not ("charset" in data or data.get("name") == "viewport"):
            self.meta.append(data)
        elif tag == "link" and data.get("rel") not in {"modulepreload", "preconnect", "dns-prefetch"}:
            href = data.get("href", "")
            if href.startswith("assets/"):
                data["href"] = "/" + href
            self.links.append(data)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


class TagParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.attrs = {}

    def handle_starttag(self, tag, attrs):
        self.attrs = {key: value if value is not None else "" for key, value in attrs}


def route_for(file):
    parent = file.relative_to(ROOT).parent
    return "/" if parent == Path(".") else "/" + parent.as_posix() + "/"


def raw_source(route):
    return (ROOT / route.lstrip("/") / "index.html").read_text(errors="replace")


@cache
def sample_albums():
    albums = set(EXTRA_ALBUMS)
    for file in (ROOT / "category").glob("*/index.html"):
        cards = dict.fromkeys(FIGURE_LINK.findall(file.read_text(errors="replace")))
        albums.update(list(cards)[:ALBUMS_PER_CATEGORY])
    return frozenset(albums)


def album_for(route):
    parts = route.strip("/").split("/")
    if len(parts) < 2 or parts[0] in LISTING_ROOTS or parts[1] == "page":
        return None
    return f"/{parts[0]}/{parts[1]}/"


@cache
def is_published(route):
    if route.split("/")[1] in EXCLUDED_LANGUAGES or route in EXCLUDED_ROUTES:
        return False
    album = album_for(route)
    if album:
        return album in sample_albums()
    page = PAGE_ROUTE.match(route)
    if not page and not route.startswith("/category/"):
        return True
    if page and int(page.group(2)) > MAX_PAGES:
        return False
    source = raw_source(route)
    return any(f'href="{album}"' in source for album in sample_albums())


def redirect_for(route):
    """Return the target and status for a source route that is not published."""
    if route in EXCLUDED_ROUTES:
        return EXCLUDED_ROUTES[route], 301
    # Temporary, because these paths may return with new content.
    if album_for(route):
        listing = f"/category/{route.split('/')[1]}/"
    else:
        page = PAGE_ROUTE.match(route)
        listing = page.group(1) if page else route
    if listing in EXCLUDED_ROUTES:
        return EXCLUDED_ROUTES[listing], 302
    exists = (ROOT / listing.strip("/")).is_dir()
    return listing if exists and is_published(listing) else "/albums/", 302


def remove_grid_items(source):
    """Remove plugin grid items, which are nested divs, for unpublished albums."""
    output = []
    position = 0
    for match in GRID_ITEM.finditer(source):
        depth = 0
        for tag in DIV_TAG.finditer(source, match.start()):
            depth += -1 if tag.group().startswith("</") else 1
            if depth == 0:
                break
        link = ALBUM_HREF.search(source, match.start(), tag.end())
        if link and not is_published(link.group(1)):
            output.append(source[position:match.start()])
            position = tag.end()
    return "".join(output) + source[position:]


def limit_albums(source):
    def keep(match):
        link = ALBUM_HREF.search(match.group())
        return match.group() if not link or is_published(link.group(1)) else ""

    return remove_grid_items(CARD.sub(keep, source))


def limit_pagination(source):
    source = PAGE_LINK.sub(lambda m: m.group() if is_published(next(filter(None, m.groups()))) else "", source)
    source = PAGE_DOTS.sub("", source)
    source = PAGER.sub(lambda m: m.group() if "<a" in m.group() else "", source)
    return PAGE_TOTAL.sub(lambda m: m.group(1) + str(min(int(m.group(2)), MAX_PAGES)), source)


def read_source(file):
    source = HREFLANG_LINK.sub("", LANGUAGE_SWITCHER.sub("", file.read_text(errors="replace")))
    source = source.replace('href="/albums/page/1/"', 'href="/albums/"')
    return limit_pagination(limit_albums(source))


def extract(file, styles):
    source = read_source(file)
    head_match = HEAD.search(source)
    body_match = BODY.search(source)
    if not head_match or not body_match:
        raise ValueError(f"Missing head or body: {file}")
    head = head_match.group()
    body = body_match.group()
    parser = HeadParser()
    parser.feed(head)
    scripts = []
    for match in SCRIPT.finditer(source):
        tag = TagParser()
        tag.feed(match.group().split(">", 1)[0] + ">")
        attrs = tag.attrs
        script_type = attrs.get("type", "")
        if script_type != "application/ld+json" and not (match.start() < body_match.start() and "cnjr-theme" in match.group()):
            continue
        if attrs.get("src", "").startswith("assets/"):
            attrs["src"] = "/" + attrs["src"]
        if "src" not in attrs:
            attrs["innerHTML"] = match.group().split(">", 1)[1].rsplit("</script", 1)[0]
        attrs["tagPosition"] = "head" if match.start() < body_match.start() else "bodyClose"
        scripts.append(attrs)
    style_ids = []
    for match in STYLE.finditer(head):
        css = match.group(1)
        key = sha256(css.encode()).hexdigest()[:16]
        styles[key] = css
        style_ids.append(key)
    body_open = BODY_OPEN.search(body)
    html_open = HTML_OPEN.search(source)
    body_class = CLASS.search(body_open.group(1)) if body_open else None
    lang = LANG.search(html_open.group(1)) if html_open else None
    inner = body[body.index(">") + 1:body.lower().rfind("</body>")]
    inner = SCRIPT.sub("", inner)
    # The original home page uses relative asset paths; Nuxt routes need root paths.
    inner = re.sub(r'(?P<attr>\b(?:src|href|poster)\s*=\s*["\'])assets/', r'\g<attr>/assets/', inner, flags=re.I)
    parts = []
    for name in ("header", "main", "footer"):
        match = TAG(name).search(inner)
        if match:
            parts.append((name, match.start(), match.end(), match.group()))
    parts.sort(key=lambda item: item[1])
    regions = {"before": "", "header": "", "main": "", "footer": "", "after": ""}
    if parts:
        regions["before"] = inner[:parts[0][1]]
        for i, (name, _start, end, markup) in enumerate(parts):
            regions[name] = markup
            if i + 1 < len(parts):
                regions[name] += inner[end:parts[i + 1][1]]
        regions["after"] = inner[parts[-1][2]:]
    else:
        regions["main"] = inner
    return {
        "route": route_for(file),
        "title": parser.title.strip(),
        "lang": lang.group(2) if lang else "vi",
        "bodyClass": body_class.group(2) if body_class else "",
        "meta": parser.meta,
        "links": parser.links,
        "scripts": scripts,
        "styles": style_ids,
        **regions,
    }


def main():
    files = sorted(p for p in ROOT.rglob("index.html") if FE not in p.parents and "assets" not in p.parts)
    if len(files) != 1361:
        raise ValueError(f"Expected 1,361 baseline pages; found {len(files)}")
    files = [file for file in files if file.relative_to(ROOT).parts[0] not in EXCLUDED_LANGUAGES]
    if len(files) != 677:
        raise ValueError(f"Expected 677 Vietnamese pages; found {len(files)}")
    removed = [route_for(file) for file in files if not is_published(route_for(file))]
    files = [file for file in files if is_published(route_for(file))]
    PAGES.mkdir(parents=True, exist_ok=True)
    for old in PAGES.glob("*.json"):
        old.unlink()
    styles = {}
    routes = {}
    indexable = []
    kinds = Counter()
    for file in files:
        record = extract(file, styles)
        route = record["route"]
        key = sha1(route.encode()).hexdigest()[:16]
        if route in routes:
            raise ValueError(f"Duplicate route: {route}")
        routes[route] = key
        robots = next((meta.get("content", "") for meta in record["meta"] if meta.get("name", "").lower() == "robots"), "")
        if "noindex" not in robots.lower():
            indexable.append(route)
        kinds["main" if "<main" in record["main"].lower() else "special"] += 1
        (PAGES / f"{key}.json").write_text(json.dumps(record, ensure_ascii=False, separators=(",", ":")))
    CONTENT.mkdir(exist_ok=True)
    (CONTENT / "index.json").write_text(json.dumps(routes, ensure_ascii=False, indent=2) + "\n")
    (CONTENT / "routes.json").write_text(json.dumps(list(routes), ensure_ascii=False, indent=2) + "\n")
    (CONTENT / "styles.json").write_text(json.dumps(styles, ensure_ascii=False, separators=(",", ":")))
    snapshot = (ROOT / "assets" / "snapshot.js").read_text().split("=", 1)[1].strip().rstrip(";")
    snapshot = json.loads(snapshot)
    for group in snapshot["albums"].values():
        group["items"] = [album for album in group["items"] if is_published(album["url"])]
    (CONTENT / "snapshot.json").write_text(json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")))
    public = FE / "public" / "assets"
    shutil.copytree(ROOT / "assets", public, dirs_exist_ok=True, ignore=shutil.ignore_patterns(".DS_Store"))
    origin = "https://chaunguyenjrstudio.com"
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += "".join(f"  <url><loc>{xml_escape(origin + route)}</loc></url>\n" for route in indexable)
    sitemap += "</urlset>\n"
    (FE / "public" / "sitemap.xml").write_text(sitemap)
    (FE / "public" / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {origin}/sitemap.xml\n")
    redirects = ""
    for route in removed:
        target, status = redirect_for(route)
        redirects += f"{route} {target} {status}\n"
    redirects += "".join(f"/{lang} / 301\n/{lang}/* /:splat 301\n" for lang in sorted(EXCLUDED_LANGUAGES))
    (FE / "public" / "_redirects").write_text(redirects)
    print(f"Extracted {len(routes)} routes and {len(styles)} style blocks: {dict(kinds)}")


if __name__ == "__main__":
    main()
