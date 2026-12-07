"""Mirror sitemap pages and linked archive pagination from the live site."""

from concurrent.futures import ThreadPoolExecutor, as_completed
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlsplit, urlunsplit
from xml.etree import ElementTree
import re
import subprocess

from localize_links import localize


ORIGIN = "https://chaunguyenjrstudio.com"
ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SITEMAP_NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
ATTRIBUTE = re.compile(r"(?P<name>\b(?:href|src)\s*=\s*)(?P<quote>['\"])(?P<value>.*?)(?P=quote)", re.I | re.S)


def fetch(url):
    return subprocess.check_output(
        ["curl", "-L", "--fail", "--silent", "--show-error", "--retry", "2", "--max-time", "40", url],
        stderr=subprocess.PIPE,
    ).decode("utf-8", "replace")


def normalize(url):
    parts = urlsplit(urljoin(ORIGIN + "/", unescape(url)))
    if parts.netloc != urlsplit(ORIGIN).netloc:
        return None
    path = parts.path or "/"
    if not path.endswith("/"):
        path += "/"
    return urlunsplit(("https", parts.netloc, path, parts.query, ""))


def local_path(url):
    parts = urlsplit(url)
    path = parts.path
    for key, values in parse_qs(parts.query).items():
        if re.fullmatch(r"query-\d+-page", key) and values[0].isdigit():
            path = path.rstrip("/") + "/page/" + values[0] + "/"
            break
    segments = [segment for segment in path.split("/") if segment]
    if any(segment in (".", "..") for segment in segments):
        raise ValueError(url)
    return ROOT.joinpath(*segments, "index.html")


class PaginationLinks(HTMLParser):
    def __init__(self, page_url):
        super().__init__()
        self.page_url = page_url
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        if tag != "a":
            return
        href = dict(attrs).get("href", "")
        target = normalize(urljoin(self.page_url, href))
        if target and (re.search(r"/page/\d+/$", urlsplit(target).path) or re.search(r"query-\d+-page=\d+", target)):
            self.urls.add(target)


def rewrite(page, known):
    def replace(match):
        raw = match.group("value")
        value = unescape(raw)
        if raw == "?cst":
            base_path = re.sub(r"/page/\d+/$", "/", urlsplit(page).path)
            base = normalize(ORIGIN + base_path)
            value = base_path if base in known else ORIGIN + base_path
            return match.group("name") + match.group("quote") + value + match.group("quote")
        if value.startswith("/wp-content/") or value.startswith("/wp-includes/"):
            value = ORIGIN + value
        parts = urlsplit(urljoin(page, value))
        if match.group("name").strip().lower().startswith("href"):
            target = normalize(urlunsplit((parts.scheme, parts.netloc, parts.path, parts.query, "")))
            if target in known:
                path = local_path(target).relative_to(ROOT).parent
                value = "/" + (str(path) + "/" if str(path) != "." else "") + ("#" + parts.fragment if parts.fragment else "")
            elif raw.startswith("/") and not raw.startswith("//"):
                value = ORIGIN + raw
        if parts.netloc == urlsplit(ORIGIN).netloc and parts.path.startswith(("/wp-content/", "/wp-includes/")):
            asset = ASSETS / parts.path.lstrip("/")
            if asset.is_file():
                value = "/assets" + parts.path + ("?" + parts.query if parts.query else "")
            elif raw.startswith("/wp-"):
                value = ORIGIN + raw
        return match.group("name") + match.group("quote") + value + match.group("quote")

    return ATTRIBUTE.sub(replace, known[page])


def main():
    index = ElementTree.fromstring(fetch(ORIGIN + "/sitemap_index.xml"))
    sitemaps = [node.text for node in index.findall(".//s:loc", SITEMAP_NS)]
    urls = set()
    for sitemap in sitemaps:
        xml = ElementTree.fromstring(fetch(sitemap))
        found = {normalize(node.text) for node in xml.findall(".//s:loc", SITEMAP_NS)}
        urls.update(found - {None})
        print(f"{sitemap.rsplit('/', 1)[-1]}: {len(found)} URLs", flush=True)

    pages = {}
    failures = {}
    pending = urls
    while pending:
        print(f"Fetching {len(pending)} pages ({len(pages)} done)", flush=True)
        with ThreadPoolExecutor(max_workers=4) as pool:
            futures = {pool.submit(fetch, url): url for url in pending}
            for future in as_completed(futures):
                url = futures[future]
                try:
                    html = future.result()
                    if "<html" not in html[:2000].lower():
                        raise ValueError("Response is not HTML")
                    pages[url] = html
                except Exception as exc:
                    failures[url] = str(exc)
                if (len(pages) + len(failures)) % 50 == 0:
                    print(f"  {len(pages)} fetched, {len(failures)} failed", flush=True)
        discovered = set()
        for url in pending & pages.keys():
            links = PaginationLinks(url)
            links.feed(pages[url])
            discovered.update(links.urls)
        pending = discovered - pages.keys() - failures.keys()

    for url, html in pages.items():
        if url == ORIGIN + "/" and (ROOT / "index.html").exists():
            continue
        output = local_path(url)
        output.parent.mkdir(parents=True, exist_ok=True)
        html = rewrite(url, pages)
        if 'id="cnjr-main-js"' in html:
            html = html.replace('<script data-wp-strategy="defer" defer id="cnjr-main-js"', '<script src="/assets/snapshot.js"></script><script data-wp-strategy="defer" defer id="cnjr-main-js"')
        output.write_text(html)

    localize()

    print(f"Saved {len(pages)} pages; failed {len(failures)}", flush=True)
    for url, reason in sorted(failures.items()):
        print(f"FAILED {url}: {reason}", flush=True)


if __name__ == "__main__":
    main()
