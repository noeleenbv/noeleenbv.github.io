"""Copy website imagery to the adjacent private original-assets archive, verifying hashes."""
from pathlib import Path
import csv
import hashlib
import shutil

repo = Path(__file__).resolve().parents[1]
archive = repo.parent / 'original-assets'
manifest = archive / 'manifest.csv'

def digest(path):
    sha = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            sha.update(chunk)
    return sha.hexdigest()

archive.mkdir(exist_ok=True)
records = []
if manifest.exists():
    with manifest.open(newline='', encoding='utf-8') as stream:
        records.extend(tuple(row[key] for key in ('repository_path', 'archive_destination', 'sha256', 'optimised_website_path')) for row in csv.DictReader(stream))
for source in sorted((repo / 'img').rglob('*')):
    if not source.is_file():
        continue
    relative = source.relative_to(repo)
    destination = archive / relative
    source_hash = digest(source)
    if destination.exists() and digest(destination) != source_hash:
        destination = archive / '_conflicts' / relative.parent / f'{source.stem}-{source_hash[:12]}{source.suffix}'
    destination.parent.mkdir(parents=True, exist_ok=True)
    if not destination.exists():
        shutil.copy2(source, destination)
    if digest(destination) != source_hash:
        raise RuntimeError(f'Archive verification failed: {relative}')
    record = (str(relative).replace('\\', '/'), str(destination), source_hash, '')
    if not any(row[:3] == record[:3] for row in records):
        records.append(record)

with manifest.open('w', newline='', encoding='utf-8') as stream:
    writer = csv.writer(stream)
    writer.writerow(('repository_path', 'archive_destination', 'sha256', 'optimised_website_path'))
    writer.writerows(records)
print(f'Archived and verified {len(records)} files at {archive}')
