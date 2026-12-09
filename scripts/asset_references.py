"""Collect literal and supported constructed website image references."""

import ast
from collections import defaultdict
from pathlib import Path
import re
from urllib.parse import unquote


IMAGE_PATH = re.compile(r"(?:\.\./)?img/[A-Za-z0-9_./%&+(){}@-]+\.(?:avif|gif|ico|jpe?g|png|svg|webp)", re.I)
PATH_FUNCTION = re.compile(
    r"function\s+(?P<stem>\w+)Path\s*\(\s*(?P<parameter>\w+)\s*\)\s*\{\s*"
    r"return\s*(?P<q1>['\"])(?P<prefix>img/[^'\"\r\n]+)(?P=q1)\s*\+\s*"
    r"(?P=parameter)\s*\+\s*(?P<q2>['\"])(?P<suffix>\.(?:avif|gif|jpe?g|png|svg|webp))(?P=q2)\s*;\s*\}",
    re.I,
)
CONSTRUCTED_IMAGE = re.compile(r"(?:['\"]img/[^'\"\r\n]+['\"]\s*\+|`img/[^`\r\n]*\$\{)")


def collect_references(root: Path):
    """Return image path -> source names, failing on unsupported local JS constructors."""
    references = defaultdict(set)
    sources = [*root.glob('*.html'), *root.glob('css/*.css'),
               *root.glob('js/*.js'), *root.glob('data/*.json'),
               *root.glob('img/**/*.svg')]
    for source in sources:
        if source.name.endswith('.min.js'):
            continue  # The editable JavaScript is the source of truth.
        contents = source.read_text(encoding='utf-8', errors='replace')
        for match in IMAGE_PATH.finditer(contents):
            value = unquote(match.group(0).removeprefix('../'))
            references[value].add(source.relative_to(root).as_posix())
        if source.suffix == '.html':
            fallback = re.search(r"\bsvgeezy\.init\(\s*false\s*,\s*['\"](png|jpe?g)['\"]", contents)
            if fallback:
                for image in re.finditer(r"<img\b[^>]*\bsrc\s*=\s*['\"]((?:\.\./)?img/[^'\"]+\.svg)['\"]", contents, re.I):
                    value = unquote(image.group(1).removeprefix('../'))[:-4] + '.' + fallback.group(1)
                    references[value].add(source.relative_to(root).as_posix() + ' (SVG fallback)')
        if source.suffix == '.js' and source.parent == root / 'js':
            for match in PATH_FUNCTION.finditer(contents):
                stem = re.escape(match.group('stem'))
                assignment = re.search(rf'\b(?:var|let|const)\s+{stem}Sets\s*=\s*(\[[\s\S]*?\]);', contents)
                if not assignment:
                    raise ValueError(f'{source.name}: {match.group("stem")}Path has no literal {match.group("stem")}Sets array')
                try:
                    sets = ast.literal_eval(assignment.group(1))
                    names = [entry[0] for group in sets for entry in group]
                except (SyntaxError, ValueError, TypeError, IndexError) as error:
                    raise ValueError(f'{source.name}: cannot resolve {match.group("stem")}Sets') from error
                if not names or any(not isinstance(name, str) or not re.fullmatch(r'[A-Za-z0-9_-]+', name) for name in names):
                    raise ValueError(f'{source.name}: invalid constructed image filename')
                for name in names:
                    references[match.group('prefix') + name + match.group('suffix')].add(
                        source.relative_to(root).as_posix() + ' (constructed)')
            supported = {match.start('q1') for match in PATH_FUNCTION.finditer(contents)}
            for match in CONSTRUCTED_IMAGE.finditer(contents):
                if match.start() not in supported:
                    raise ValueError(f'{source.name}: unsupported constructed image path near offset {match.start()}')
    return references


if __name__ == '__main__':
    for path in sorted(collect_references(Path(__file__).resolve().parents[1])):
        print(path)
