"""Small source-positioned HTML tree for project structure checks."""

from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path


VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


@dataclass(eq=False)
class Node:
    tag: str
    attrs: dict[str, str]
    start: int
    open_end: int
    parent: "Node | None" = None
    children: list["Node"] = field(default_factory=list)
    close_start: int = 0
    end: int = 0

    def has_class(self, name: str) -> bool:
        return name in self.attrs.get("class", "").split()

    def descendants(self):
        for child in self.children:
            yield child
            yield from child.descendants()


class ProjectParser(HTMLParser):
    def __init__(self, source: str):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.line_starts = [0]
        for index, char in enumerate(source):
            if char == "\n":
                self.line_starts.append(index + 1)
        self.root = Node("#document", {}, 0, 0, end=len(source), close_start=len(source))
        self.stack = [self.root]
        self.feed(source)
        self.close()

    def source_offset(self):
        line, column = self.getpos()
        return self.line_starts[line - 1] + column

    def handle_starttag(self, tag, attrs):
        start = self.source_offset()
        end = start + len(self.get_starttag_text())
        parent = self.stack[-1]
        node = Node(tag, dict(attrs), start, end, parent)
        parent.children.append(node)
        if tag in VOID:
            node.close_start = end
            node.end = end
        else:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            node = self.stack.pop()
            node.close_start = node.open_end
            node.end = node.open_end

    def handle_endtag(self, tag):
        start = self.source_offset()
        end = self.source.find(">", start) + 1
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                for node in self.stack[index:]:
                    node.close_start = start
                    node.end = end
                del self.stack[index:]
                return


def read_tree(path: Path):
    source = path.read_text(encoding="utf-8")
    return source, ProjectParser(source).root
