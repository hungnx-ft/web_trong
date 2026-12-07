"""Route links to mirrored pages through the local static site."""

from html import unescape
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import json
import re


ROOT = Path(__file__).resolve().parents[1]
HOST = "chaunguyenjrstudio.com"
HREF = re.compile(r"(?P<prefix>\bhref\s*=\s*)(?P<quote>['\"])(?P<url>.*?)(?P=quote)", re.I | re.S)
SNAPSHOT_SRC = re.compile(r"((?:/|\.\./)?assets/snapshot\.js)(?:\?[^\"']*)?")
THEME_SRC = re.compile(r"((?:/|\.\./)?assets/wp-content/themes/cnjr/assets/js/main\.js)(?:\?[^\"']*)?")


def local_url(raw):
    parts = urlsplit(unescape(raw))
    if parts.hostname != HOST:
        return None
    path = parts.path or "/"
    if not path.endswith("/"):
        return None
    for key, values in parse_qs(parts.query).items():
        if re.fullmatch(r"query-\d+-page", key) and values[0].isdigit():
            path = path.rstrip("/") + "/page/" + values[0] + "/"
            break
    if not (ROOT / path.lstrip("/") / "index.html").is_file():
        return None
    return path + ("#" + parts.fragment if parts.fragment else "")


def localize():
    html_count = 0
    for file in ROOT.rglob("index.html"):
        original = file.read_text(errors="replace")

        def replace(match):
            target = local_url(match.group("url"))
            if target is None:
                return match.group()
            return match.group("prefix") + match.group("quote") + target + match.group("quote")

        updated = HREF.sub(replace, original)
        updated = SNAPSHOT_SRC.sub(r"\1?v=local-links-1", updated)
        updated = THEME_SRC.sub(r"\1?v=local-links-1", updated)
        if updated != original:
            file.write_text(updated)
            html_count += 1

    data_file = ROOT / "assets" / "snapshot.js"
    data = json.loads(data_file.read_text().split("=", 1)[1].strip().rstrip(";"))
    changed = 0

    def walk(value):
        nonlocal changed
        if isinstance(value, dict):
            for key, item in value.items():
                if key == "url" and isinstance(item, str):
                    target = local_url(item)
                    if target and target != item:
                        value[key] = target
                        changed += 1
                else:
                    walk(item)
        elif isinstance(value, list):
            for item in value:
                walk(item)

    walk(data)
    if changed:
        data_file.write_text("window.CNJR_SNAPSHOT = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"Localized links in {html_count} HTML pages and {changed} snapshot records")


if __name__ == "__main__":
    localize()
