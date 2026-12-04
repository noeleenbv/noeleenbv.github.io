"""Report literal image references and possible unused assets for manual review."""
from pathlib import Path
from collections import defaultdict
import hashlib
import re
from urllib.parse import unquote

repo = Path(__file__).resolve().parents[1]
sources = [*repo.glob('*.html'), *repo.glob('css/*.css'), *repo.glob('js/*.js'), *repo.glob('scripts/*')]
references = defaultdict(set)
for source in sources:
    if not source.is_file() or source.suffix not in ('.html', '.css', '.js', '.ps1', '.py'):
        continue
    contents = source.read_text(encoding='utf-8', errors='replace')
    for match in re.finditer(r'(?:\.\./)?img/[A-Za-z0-9_./%&+(){}@-]+', contents):
        value = unquote(match.group(0).replace('../', '', 1)).rstrip(').,')
        references[value].add(source.name)

files = sorted(path for path in (repo / 'img').rglob('*') if path.is_file())
unused = [p for p in files if p.relative_to(repo).as_posix() not in references]
duplicate = defaultdict(list)
for path in files:
    duplicate[hashlib.sha256(path.read_bytes()).hexdigest()].append(path.relative_to(repo).as_posix())
print(f'Assets: {len(files)}; literal references: {len(references)}; without literal reference: {len(unused)}')
print('Missing literal references:')
for name in sorted(references):
    if not (repo / name).exists():
        print(' ', name, 'in', ', '.join(sorted(references[name])))
print('Unused original-format files with matching WebP:')
for path in unused:
    if path.suffix.lower() in ('.png', '.jpg', '.jpeg') and path.with_suffix('.webp').exists():
        print(' ', path.relative_to(repo).as_posix())
print('Referenced original-format files without matching WebP:')
for path in files:
    if path.relative_to(repo).as_posix() in references and path.suffix.lower() in ('.png', '.jpg', '.jpeg') and not path.with_suffix('.webp').exists():
        print(' ', path.relative_to(repo).as_posix(), path.stat().st_size)
print('Duplicate contents:')
for names in duplicate.values():
    if len(names) > 1:
        print(' ', ' | '.join(names))
