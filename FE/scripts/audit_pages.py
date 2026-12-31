"""Check static output against the checked-in page and link inventory."""

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json


ROOT = Path(__file__).resolve().parents[2]
FE = ROOT / "FE"
OUTPUT = FE / ".output" / "public"


class PageLinks(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.external = Counter()
        self.internal = Counter()
        self.metadata = Counter()
        self.headings = []
        self.in_title = False
        self.in_h1 = False
        self.h1_text = ""
        self.in_main = False
        self.main_text = []

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "title":
            self.in_title = True
        if tag == "h1":
            self.in_h1 = True
            self.h1_text = ""
        if tag == "main":
            self.in_main = True
        if tag == "meta" and (data.get("name") in {"description", "robots"} or data.get("property") in {"og:title", "og:description", "og:image"}):
            self.metadata[(data.get("name") or data.get("property"), data.get("content", ""))] += 1
        if tag == "link" and data.get("rel") in {"canonical", "alternate"}:
            self.metadata[(data.get("rel"), data.get("hreflang", ""), data.get("href", ""))] += 1
        for key in ({
            "a": ("href", "data-src"),
            "form": ("action",),
            "img": ("src", "srcset", "data-src", "data-srcset"),
            "source": ("src", "srcset"),
            "video": ("src", "poster"),
            "iframe": ("src",),
        }.get(tag, ())):
            value = data.get(key, "")
            if not value:
                continue
            values = [item.strip().split()[0] for item in value.split(",")] if "srcset" in key else [value]
            for item in values:
                url = urlsplit(item)
                if url.scheme in {"http", "https"} or item.startswith("//"):
                    self.external[(tag, key, item)] += 1
                elif item.startswith("/") and not item.startswith("//"):
                    self.internal[(tag, key, url.path)] += 1

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "h1":
            self.in_h1 = False
            self.headings.append(" ".join(self.h1_text.split()))
        if tag == "main":
            self.in_main = False

    def handle_data(self, data):
        if self.in_title:
            self.metadata[("title", data.strip())] += 1
        if self.in_h1:
            self.h1_text += data
        if self.in_main and data.strip():
            self.main_text.append(" ".join(data.split()))


def parse(path):
    result = PageLinks()
    result.feed(path.read_text(errors="replace"))
    return result


def main():
    routes = json.loads((FE / "content" / "routes.json").read_text())
    missing = []
    changed = []
    changed_metadata = []
    broken = Counter()
    for route in routes:
        relative = route.lstrip("/")
        original = ROOT / relative / "index.html"
        generated = OUTPUT / relative / "index.html"
        if not generated.is_file():
            missing.append(route)
            continue
        old = parse(original)
        new = parse(generated)
        if old.external != new.external:
            changed.append(route)
        if old.metadata != new.metadata or old.headings != new.headings or old.main_text != new.main_text:
            changed_metadata.append(route)
        for (_, _, path), count in new.internal.items():
            target = OUTPUT / path.lstrip("/")
            if path and not (target.is_file() or (target / "index.html").is_file()):
                broken[path] += count
    print(f"Routes: {len(routes)}; missing output: {len(missing)}; changed external destinations: {len(changed)}; changed metadata/headings: {len(changed_metadata)}; unresolved local routes: {len(broken)}")
    for label, items in (("MISSING", missing), ("EXTERNAL CHANGED", changed), ("METADATA CHANGED", changed_metadata), ("UNRESOLVED", list(broken))):
        for item in items[:30]:
            print(label, item)
    if missing or changed or changed_metadata or broken:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
