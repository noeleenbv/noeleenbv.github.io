"""Restore archived PNGs and keep Oxipng output only after strict lossless checks.

Usage: python scripts/optimize-png-lossless.py --oxipng PATH img/path.png ...
The adjacent original-assets archive is read-only. No Pillow dependency is needed.
"""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import struct
import subprocess
import zlib


REPO = Path(__file__).resolve().parents[1]
ARCHIVE = REPO.parent / "original-assets"
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
CHANNELS = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def png_content(path):
    data = path.read_bytes()
    if not data.startswith(PNG_SIGNATURE):
        raise ValueError(f"Not a PNG: {path}")
    offset = len(PNG_SIGNATURE)
    preserved_chunks = []
    image_data = []
    header = None
    while offset < len(data):
        if offset + 12 > len(data):
            raise ValueError(f"Truncated PNG chunk: {path}")
        size = struct.unpack_from(">I", data, offset)[0]
        kind = data[offset + 4:offset + 8]
        payload = data[offset + 8:offset + 8 + size]
        if len(payload) != size or offset + 12 + size > len(data):
            raise ValueError(f"Truncated PNG payload: {path}")
        crc = struct.unpack_from(">I", data, offset + 8 + size)[0]
        if zlib.crc32(kind + payload) != crc:
            raise ValueError(f"Invalid PNG CRC: {path}")
        if kind == b"IHDR":
            header = struct.unpack(">IIBBBBB", payload)
        elif kind == b"IDAT":
            image_data.append(payload)
        elif kind != b"IEND":
            preserved_chunks.append((kind, payload))
        offset += size + 12
        if kind == b"IEND":
            break
    if header is None or not image_data or offset != len(data):
        raise ValueError(f"Incomplete PNG: {path}")
    width, height, depth, colour, compression, filtering, interlace = header
    if colour not in CHANNELS or compression or filtering or interlace:
        raise ValueError(f"Unsupported PNG format for pixel verification: {path}")
    row_bytes = (width * CHANNELS[colour] * depth + 7) // 8
    bytes_per_pixel = max(1, (CHANNELS[colour] * depth + 7) // 8)
    scanlines = zlib.decompress(b"".join(image_data))
    if len(scanlines) != height * (row_bytes + 1):
        raise ValueError(f"Unexpected PNG scanline size: {path}")
    decoded = hashlib.sha256()
    previous = bytearray(row_bytes)
    for row_index in range(height):
        start = row_index * (row_bytes + 1)
        filter_type = scanlines[start]
        row = bytearray(scanlines[start + 1:start + 1 + row_bytes])
        if filter_type not in range(5):
            raise ValueError(f"Invalid PNG filter: {path}")
        if filter_type == 1:
            for index in range(bytes_per_pixel, row_bytes):
                row[index] = (row[index] + row[index - bytes_per_pixel]) & 255
        elif filter_type == 2:
            for index in range(row_bytes):
                row[index] = (row[index] + previous[index]) & 255
        elif filter_type == 3:
            for index in range(row_bytes):
                left = row[index - bytes_per_pixel] if index >= bytes_per_pixel else 0
                row[index] = (row[index] + ((left + previous[index]) // 2)) & 255
        elif filter_type == 4:
            for index in range(row_bytes):
                left = row[index - bytes_per_pixel] if index >= bytes_per_pixel else 0
                above = previous[index]
                upper_left = previous[index - bytes_per_pixel] if index >= bytes_per_pixel else 0
                predictor = left + above - upper_left
                distances = (abs(predictor - left), abs(predictor - above), abs(predictor - upper_left))
                nearest = left if distances[0] <= min(distances[1:]) else above if distances[1] <= distances[2] else upper_left
                row[index] = (row[index] + nearest) & 255
        decoded.update(row)
        previous = row
    return header, preserved_chunks, decoded.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--oxipng", type=Path, required=True)
    parser.add_argument("--level", type=int, choices=(4, 6), default=4)
    parser.add_argument("--archive-root", type=Path, default=ARCHIVE,
                        help="Read originals from this archive root (default: adjacent original-assets)")
    parser.add_argument("paths", nargs="+", help="PNG paths relative to the website root")
    args = parser.parse_args()
    if not args.oxipng.is_file():
        parser.error(f"Oxipng executable not found: {args.oxipng}")
    from asset_references import collect_references
    referenced = collect_references(REPO)
    for relative in args.paths:
        name = Path(relative)
        if name.is_absolute() or ".." in name.parts or name.suffix.lower() != ".png" or name.parts[0] != "img":
            parser.error(f"Expected an img/ PNG path within the website: {relative}")
        if name.as_posix() not in referenced:
            parser.error(f"PNG is not referenced by the website (it may have been superseded by WebP): {relative}")
        original = args.archive_root / name
        restored = REPO / name
        if not original.is_file():
            parser.error(f"Archived original missing: {original}")
        archived_hash = sha256(original)
        original_content = png_content(original)
        previous_webp = restored.with_suffix(".webp")
        previous_size = previous_webp.stat().st_size if previous_webp.exists() else None
        restored.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(original, restored)
        if sha256(restored) != archived_hash:
            raise RuntimeError(f"Restored copy differs from archive: {name}")
        candidate = restored.with_name(restored.stem + ".oxipng-candidate.png")
        candidate.unlink(missing_ok=True)
        try:
            result = subprocess.run(
                [str(args.oxipng), "-o", str(args.level), "--nx", "--out", str(candidate), str(restored)],
                capture_output=True, text=True, check=False,
            )
            if result.returncode:
                raise RuntimeError(f"Oxipng failed for {name}: {result.stderr.strip()}")
            candidate_content = png_content(candidate) if candidate.exists() else None
            pixels_match = candidate_content is not None and original_content[2] == candidate_content[2]
            metadata_match = candidate_content is not None and original_content[:2] == candidate_content[:2]
            beneficial = candidate.exists() and candidate.stat().st_size < original.stat().st_size
            if pixels_match and metadata_match and beneficial:
                candidate.replace(restored)
                status = "optimised"
                final_content = candidate_content
            else:
                status = "original retained"
                final_content = original_content
        finally:
            candidate.unlink(missing_ok=True)
        if sha256(original) != archived_hash:
            raise RuntimeError(f"Archived original changed: {original}")
        result = {
            "file": name.as_posix(), "status": status,
            "originalBytes": original.stat().st_size,
            "websiteBytes": restored.stat().st_size,
            "previousWebpBytes": previous_size,
            "reductionPercent": round(100 * (1 - restored.stat().st_size / original.stat().st_size), 2),
            "dimensionsBefore": list(original_content[0][:2]),
            "dimensionsAfter": list(final_content[0][:2]),
            "bitDepth": original_content[0][2],
            "pixelsMatch": final_content[2] == original_content[2],
            "metadataMatch": final_content[:2] == original_content[:2],
            "archiveSha256": archived_hash,
        }
        print(json.dumps(result))


if __name__ == "__main__":
    main()
