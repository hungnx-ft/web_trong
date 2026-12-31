"""Check that every route is generated and that local links resolve."""

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json


FE = Path(__file__).resolve().parents[1]
OUTPUT = FE / ".output" / "public"
LINK_ATTRIBUTES = ("href", "src", "poster", "action", "data-src")


class LocalLinks(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.paths = Counter()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if not value:
                continue
            if key in LINK_ATTRIBUTES:
                values = [value]
            elif key in {"srcset", "data-srcset"}:
                values = [item.split()[0] for item in value.split(",") if item.strip()]
            else:
                continue
            for item in values:
                if item.startswith("/") and not item.startswith("//"):
                    self.paths[unquote(urlsplit(item).path)] += 1


def expected_routes():
    """Every page the content must produce; later listing pages are covered by the link check."""
    content = FE / "content"
    categories = json.loads((content / "categories.json").read_text())
    return [
        "/", "/albums/", "/bang-gia/",
        *(f"/category/{category['slug']}/" for category in categories),
        *(f"/album/{path.stem}/" for path in sorted((content / "albums").glob("*.json"))),
    ]


def main():
    routes = expected_routes()
    missing = []
    broken = Counter()
    for route in routes:
        page = OUTPUT / route.lstrip("/") / "index.html"
        if not page.is_file():
            missing.append(route)
            continue
        links = LocalLinks()
        links.feed(page.read_text(errors="replace"))
        for path, count in links.paths.items():
            target = OUTPUT / path.lstrip("/")
            if not (target.is_file() or (target / "index.html").is_file()):
                broken[path] += count
    print(f"Routes: {len(routes)}; missing output: {len(missing)}; unresolved local links: {len(broken)}")
    for label, items in (("MISSING", missing), ("UNRESOLVED", list(broken))):
        for item in items[:30]:
            print(label, item)
    if missing or broken:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
