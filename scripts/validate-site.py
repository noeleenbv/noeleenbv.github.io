"""Check local HTML/CSS links and asset path casing for GitHub Pages."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
import re
from asset_references import collect_references

root = Path(__file__).resolve().parents[1]
missing = []
ids = {page.resolve(): set(re.findall(r'\bid=["\']([^"\']+)', page.read_text(encoding='utf-8'))) for page in root.glob('*.html')}

def check(source, value, source_label=None):
    value = value.strip()
    if not value or value.startswith(('data:', 'mailto:', 'tel:', 'javascript:', '//')):
        return
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        return
    target = (source.parent / unquote(parsed.path)).resolve() if parsed.path else source.resolve()
    try:
        relative = target.relative_to(root)
    except ValueError:
        missing.append((source_label or str(source.relative_to(root)), value, 'outside repository'))
        return
    cursor = root
    for part in relative.parts:
        if not cursor.is_dir() or part not in {p.name for p in cursor.iterdir()}:
            missing.append((source_label or str(source.relative_to(root)), value, 'missing or wrong case'))
            return
        cursor /= part
    if parsed.fragment and target in ids and unquote(parsed.fragment) not in ids[target]:
        missing.append((source_label or str(source.relative_to(root)), value, 'missing fragment'))

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if value is None:
                continue
            if key in ('src', 'href', 'poster', 'data-src'):
                check(self.source, value)
            elif key == 'srcset':
                for item in value.split(','):
                    check(self.source, item.strip().split()[0])

for source in root.glob('*.html'):
    Page(source).feed(source.read_text(encoding='utf-8'))
for source in root.glob('css/*.css'):
    for value in re.findall(r"url\(\s*['\"]?([^)\'\"]+)", source.read_text(encoding='utf-8')):
        check(source, value)
for value, sources in collect_references(root).items():
    # The collector includes literal and constructed image paths. Resolve every
    # path from the site root, including images loaded after JavaScript timers.
    check(root / 'index.html', value, ', '.join(sorted(sources)))
for source, value, issue in missing:
    print(f'{source}: {value} ({issue})')
print(f'Checked {len(list(root.glob("*.html")))} pages, CSS URLs and image paths; {len(missing)} invalid local references')
raise SystemExit(bool(missing))
