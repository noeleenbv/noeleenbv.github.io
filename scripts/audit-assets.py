"""Report image references, including constructed JavaScript paths, for review."""
from pathlib import Path
from collections import defaultdict
import hashlib
from asset_references import collect_references

repo = Path(__file__).resolve().parents[1]
references = collect_references(repo)

files = sorted(path for path in (repo / 'img').rglob('*') if path.is_file())
unused = [p for p in files if p.relative_to(repo).as_posix() not in references]
duplicate = defaultdict(list)
for path in files:
    duplicate[hashlib.sha256(path.read_bytes()).hexdigest()].append(path.relative_to(repo).as_posix())
missing = [name for name in sorted(references) if not (repo / name).exists()]
print(f'Assets: {len(files)}; referenced paths: {len(references)}; unreferenced assets: {len(unused)}')
print('Missing references:')
for name in missing:
    print(' ', name, 'in', ', '.join(sorted(references[name])))
print('Unreferenced assets (review before removal):')
for path in unused:
    print(' ', path.relative_to(repo).as_posix())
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
raise SystemExit(bool(missing))
