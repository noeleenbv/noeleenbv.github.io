"""Validate the shared written-content contract on all portfolio project pages."""

import html
import re
import sys
from collections import Counter
from pathlib import Path

from project_dom import read_tree


ROOT = Path(__file__).resolve().parents[1]
PAGES = [
    "ascenta.html", "declare-cloud.html", "gen-infinity.html", "lovefetti.html",
    "ocado-brandshops.html", "ocado-campaign-banners.html",
    "ocado-christmas-shop.html", "ocado-email-design.html", "winetourism.html",
    "project-template.html",
]
INTRO_TITLES = {"Project overview", "Project description", "My role"}
CONTENT_TITLES = {"My contribution", "Achievements", "Software & Tools"}
META_ORDER = ["Expertise:", "Client:", "Agency:", "Project date:"]


def find(root, tag=None, class_name=None):
    return [node for node in root.descendants() if (tag is None or node.tag == tag) and (class_name is None or node.has_class(class_name))]


def title(source, node):
    return html.unescape(re.sub(r"<[^>]*>", "", source[node.open_end:node.close_start])).strip()


def validate_page(path):
    source, root = read_tree(path)
    errors = []

    def fail(message):
        errors.append(f"{path.name}: {message}")

    ids = [node.attrs["id"] for node in root.descendants() if node.tag in {"h1", "h2", "h3", "h4", "h5", "h6"} and "id" in node.attrs]
    all_ids = {node.attrs["id"] for node in root.descendants() if "id" in node.attrs}
    for ident, count in Counter(ids).items():
        if count > 1:
            fail(f"duplicate heading id #{ident}")
    for node in root.descendants():
        for ident in node.attrs.get("aria-labelledby", "").split():
            if ident not in all_ids:
                fail(f"unresolved aria-labelledby reference #{ident} on {node.tag}")

    heroes = find(root, "section", "case-study-hero")
    contents = find(root, "div", "case-study-content")
    if len(heroes) != 1 or len(contents) != 1:
        fail(f"expected one hero and one canonical content div, found {len(heroes)} and {len(contents)}")
        return errors
    hero, content = heroes[0], contents[0]
    if len(find(root, "section", "case-study-content")):
        fail("legacy section.case-study-content remains")

    intros = find(hero, "div", "case-study-intro")
    if len(intros) != 1 or set(intros[0].attrs.get("class", "").split()) != {"case-study-stack", "case-study-intro"}:
        fail("hero must contain one div.case-study-stack.case-study-intro")
        return errors
    intro = intros[0]
    if intro.parent.tag != "div" or not intro.parent.has_class("col-md-12"):
        fail("intro stack is outside the established hero column")

    content_children = content.children
    if len(content_children) != 1 or content_children[0].tag != "div" or set(content_children[0].attrs.get("class", "").split()) != {"container", "case-study-stack"}:
        fail("content must directly contain div.container.case-study-stack")
        return errors
    stack = content_children[0]
    if content.parent.tag != "main":
        fail("canonical content wrapper must be a direct child of main")

    for context, parent, allowed in (("intro", intro, INTRO_TITLES), ("content", stack, CONTENT_TITLES)):
        if not parent.children:
            fail(f"{context} stack has no blocks")
        for block in parent.children:
            if block.tag != "section" or block.attrs.get("class") != "case-study-block":
                fail(f"{context} stack contains {block.tag}.{block.attrs.get('class', '')}, expected section.case-study-block")
                continue
            if "style" in block.attrs:
                fail(f"inline styles on {context} block")
            if len(block.children) != 2 or block.children[0].tag != "h2" or block.children[1].tag != "div" or block.children[1].attrs.get("class") != "case-study-block-body":
                fail(f"{context} block at byte {block.start} must contain h2 followed by div.case-study-block-body")
                continue
            heading, body = block.children
            name = title(source, heading)
            if name not in allowed:
                fail(f"nonstandard {context} heading {name!r}")
            ident = heading.attrs.get("id")
            if not ident or block.attrs.get("aria-labelledby") != ident or ids.count(ident) != 1:
                fail(f"{context} {name}: heading id and aria-labelledby must resolve uniquely")
            if len(heading.children) != 1 or heading.children[0].tag != "i" or heading.children[0].attrs.get("class") != "fa fa-arrow-right case-study-role-arrow" or heading.children[0].attrs.get("aria-hidden") != "true":
                fail(f"{context} {name}: shared decorative heading arrow is missing or differs")
            if "style" in heading.attrs or "style" in body.attrs:
                fail(f"{context} {name}: inline spacing or typography style")
            if not body.children or any(child.tag not in {"p", "ul", "ol"} for child in body.children):
                fail(f"{context} {name}: body must directly contain paragraphs and/or lists")
            for child in body.children:
                if child.tag in {"ul", "ol"} and (child.attrs.get("class") != "case-study-contribution-list" or child.attrs.get("role") != "list"):
                    fail(f"{context} {name}: list must use the shared class and list role")
            for descendant in block.descendants():
                if "style" in descendant.attrs:
                    fail(f"{context} {name}: inline style on {descendant.tag}")
                if descendant.has_class("row") or descendant.has_class("case-study-copy") or descendant.has_class("case-study-contribution") or descendant.has_class("case-study-tools-section"):
                    fail(f"{context} {name}: legacy layout wrapper or class remains")

    for heading in find(hero, "h2"):
        if not any(heading in list(block.descendants()) for block in intro.children):
            fail(f"hero h2 outside canonical intro block: {title(source, heading)}")
    for heading in find(content, "h2"):
        if not any(heading in list(block.descendants()) for block in stack.children):
            fail(f"content h2 outside canonical block: {title(source, heading)}")

    metas = find(hero, "div", "case-study-meta")
    if len(metas) != 1 or metas[0].attrs.get("class") != "case-study-meta case-study-meta-inline":
        fail("metadata wrapper must use the shared classes only")
    else:
        fields = []
        for item in metas[0].children:
            if item.tag != "p" or item.attrs.get("class") != "case-study-meta-item" or len(item.children) != 1 or item.children[0].tag != "strong":
                fail("metadata items must be p.case-study-meta-item with one strong label")
                continue
            fields.append(title(source, item.children[0]))
        if fields != [field for field in META_ORDER if field in fields] or len(set(fields)) != len(fields):
            fail(f"metadata order or labels differ: {fields}")
        if "Expertise:" not in fields or "Client:" not in fields:
            fail("metadata requires Expertise and Client")

    navs = find(root, "div", "case-study-next-nav")
    if len(navs) != 1 or len(navs[0].children) != 2:
        fail("next-project navigation must contain two links")
    else:
        back, next_link = navs[0].children
        if back.tag != "a" or back.attrs.get("class") != "case-study-back case-study-next-back":
            fail("next navigation back link differs from template")
        if next_link.tag != "a" or next_link.attrs.get("class") != "case-study-next-link" or [child.tag for child in next_link.children] != ["strong", "i"]:
            fail("next-project link must contain strong project name and arrow icon")

    return errors


def main():
    errors = [error for name in PAGES for error in validate_page(ROOT / name)]
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Project structure valid: {len(PAGES)} pages, all canonical written blocks and metadata checked.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
