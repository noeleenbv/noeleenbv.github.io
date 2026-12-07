"""Validate the shared written-content contract on all portfolio project pages."""

import html
import re
import sys
from collections import Counter
from pathlib import Path

from project_dom import read_tree


ROOT = Path(__file__).resolve().parents[1]
INTRO_TITLES = ("Project overview", "My role")
CONTENT_TITLES = ("My contribution", "Achievements", "Software & Tools")
META_ORDER = ["Expertise:", "Client:", "Agency:", "Project date:"]


def find(root, tag=None, class_name=None):
    return [node for node in root.descendants() if (tag is None or node.tag == tag) and (class_name is None or node.has_class(class_name))]


def title(source, node):
    return html.unescape(re.sub(r"<[^>]*>", "", source[node.open_end:node.close_start])).strip()


def discover_pages(root=ROOT):
    """Find main case studies by their written-content markers, excluding previews."""
    pages = []
    for path in sorted(root.glob("*.html")):
        _, tree = read_tree(path)
        if find(tree, class_name="case-study-intro") or find(tree, class_name="case-study-content"):
            pages.append(path)
    return pages


def validate_page(path):
    source, root = read_tree(path)
    errors = []

    def fail(message):
        errors.append(f"{path.name}: {message}")

    id_counts = Counter(node.attrs["id"] for node in root.descendants() if "id" in node.attrs)
    for ident, count in id_counts.items():
        if count > 1:
            fail(f"duplicate id #{ident} ({count} elements)")
    for node in root.descendants():
        for ident in node.attrs.get("aria-labelledby", "").split():
            if ident not in id_counts:
                fail(f"unresolved aria-labelledby reference #{ident} on {node.tag}")

    heroes = find(root, "section", "case-study-hero")
    contents = find(root, "div", "case-study-content")
    if len(heroes) != 1 or len(contents) != 1:
        fail(f"expected one hero and one canonical content div, found {len(heroes)} and {len(contents)}")
        return errors
    hero, content = heroes[0], contents[0]
    if content.attrs.get("class") != "case-study-content" or "style" in content.attrs:
        fail("outer content wrapper must use only div.case-study-content without inline styling")
    if len(find(root, "section", "case-study-content")):
        fail("legacy section.case-study-content remains")

    intros = find(hero, "div", "case-study-intro")
    if len(intros) != 1 or Counter(intros[0].attrs.get("class", "").split()) != Counter(("case-study-stack", "case-study-intro")):
        fail("hero must contain one div.case-study-stack.case-study-intro")
        return errors
    intro = intros[0]
    if "style" in intro.attrs:
        fail("intro stack has inline styling")
    if intro.parent.tag != "div" or not intro.parent.has_class("col-md-12"):
        fail("intro stack is outside the established hero column")

    content_children = content.children
    if len(content_children) != 1 or content_children[0].tag != "div" or Counter(content_children[0].attrs.get("class", "").split()) != Counter(("container", "case-study-stack")):
        fail("content must directly contain div.container.case-study-stack")
        return errors
    stack = content_children[0]
    if "style" in stack.attrs:
        fail("content stack has inline styling")
    if content.parent.tag != "main":
        fail("canonical content wrapper must be a direct child of main")

    main = content.parent
    if hero.parent is not main or hero not in main.children or main.children[0] is not hero:
        fail("hero must be the first direct child of the case-study main")
        return errors
    hero_index = main.children.index(hero)
    content_index = main.children.index(content)
    if content_index <= hero_index:
        fail("written content must follow the hero and showcases")
        return errors

    embedded = hero.has_class("case-study-showcase-outer")
    separate = hero.has_class("case-study-hero-has-separate-showcase")
    if embedded == separate:
        fail("hero must identify either an embedded or a separate showcase")
    showcases = ([hero] if embedded else []) + main.children[hero_index + 1:content_index]
    if not showcases:
        fail("at least one outer showcase must precede written content")
    for showcase in showcases:
        if showcase.tag != "section" or not showcase.has_class("case-study-showcase-outer"):
            fail(f"section before written content at byte {showcase.start} lacks the shared outer showcase class")
            continue
        if "style" in showcase.attrs:
            fail(f"outer showcase at byte {showcase.start} has inline styling")
        markers = find(showcase, class_name="case-study-showcase-content")
        if not markers:
            fail(f"outer showcase at byte {showcase.start} needs a visual content marker")
        for marker in markers:
            if "style" in marker.attrs:
                fail(f"visual content marker at byte {marker.start} has inline styling")
    if showcases:
        ends = [showcase for showcase in showcases if showcase.has_class("case-study-showcase-end")]
        if ends != [showcases[-1]]:
            fail("only the final outer showcase must use case-study-showcase-end")
    for marker in find(root, class_name="case-study-showcase-content"):
        ancestor = marker.parent
        while ancestor is not None and ancestor not in showcases:
            ancestor = ancestor.parent
        if ancestor is None:
            fail(f"visual content marker at byte {marker.start} is outside an outer showcase")
    for showcase in find(root, class_name="case-study-showcase-outer"):
        if showcase not in showcases:
            fail(f"outer showcase at byte {showcase.start} is outside the hero-to-content sequence")

    for context, parent, allowed, required in (("intro", intro, INTRO_TITLES, "Project overview"), ("content", stack, CONTENT_TITLES, "Software & Tools")):
        names = []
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
            names.append(name)
            if name not in allowed:
                fail(f"nonstandard {context} heading {name!r}")
            ident = heading.attrs.get("id")
            if not ident or block.attrs.get("aria-labelledby") != ident or id_counts[ident] != 1:
                fail(f"{context} {name}: heading id and aria-labelledby must resolve uniquely")
            if "class" in heading.attrs:
                fail(f"{context} {name}: unnecessary heading class")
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
                if descendant.tag in {"p", "li"} and "class" in descendant.attrs:
                    fail(f"{context} {name}: unnecessary class on {descendant.tag}")
                if descendant.has_class("row") or descendant.has_class("case-study-copy") or descendant.has_class("case-study-contribution") or descendant.has_class("case-study-tools-section"):
                    fail(f"{context} {name}: legacy layout wrapper or class remains")
        counts = Counter(names)
        if counts[required] != 1:
            fail(f"{context} requires exactly one {required} block, found {counts[required]}")
        for name, count in counts.items():
            if name in allowed and count > 1:
                fail(f"duplicate standard {context} block {name!r}")
        known_names = [name for name in names if name in allowed]
        if known_names != sorted(known_names, key=allowed.index):
            fail(f"{context} blocks out of order: {known_names}")

    for heading in find(hero, "h2"):
        if not any(heading in list(block.descendants()) for block in intro.children):
            fail(f"hero h2 outside canonical intro block: {title(source, heading)}")
    for heading in find(content, "h2"):
        if not any(heading in list(block.descendants()) for block in stack.children):
            fail(f"content h2 outside canonical block: {title(source, heading)}")

    top_navs = find(root, "nav", "case-study-top-nav")
    top_next = None
    if len(top_navs) != 1:
        fail(f"expected one shared top project navigation, found {len(top_navs)}")
    else:
        top_nav = top_navs[0]
        if top_nav.attrs.get("class") != "case-study-top-nav" or top_nav.attrs.get("aria-label") != "Project navigation" or "style" in top_nav.attrs:
            fail("top project navigation must use the template class and accessible label without inline styling")
        if (top_nav.parent is not intro.parent or len(intro.parent.children) < 2
                or intro.parent.children[0] is not top_nav or intro.parent.children[1].tag != "h1"):
            fail("top project navigation must immediately precede the project title in the hero column")
        if len(top_nav.children) != 2:
            fail("top project navigation must directly contain Back to work and Next project links")
        else:
            top_back, top_next = top_nav.children
            if (top_back.tag != "a" or top_back.attrs.get("class") != "case-study-back"
                    or top_back.attrs.get("href") != "index.html#work" or title(source, top_back) != "Back to work"):
                fail("top Back to work link differs from template")
            if (top_next.tag != "a" or top_next.attrs.get("class") != "case-study-back case-study-top-next"
                    or title(source, top_next) != "Next project" or not top_next.attrs.get("href")):
                fail("top Next project link differs from template")
            for link, arrow in ((top_back, "fa fa-arrow-left"), (top_next, "fa fa-arrow-right")):
                if (len(link.children) != 1 or link.children[0].tag != "i"
                        or link.children[0].attrs.get("class") != arrow
                        or link.children[0].attrs.get("aria-hidden") != "true" or "style" in link.attrs):
                    fail(f"top {title(source, link)} link must contain the shared decorative arrow without inline styling")

    metas = find(hero, "div", "case-study-meta")
    if len(metas) != 1 or metas[0].attrs.get("class") != "case-study-meta case-study-meta-inline" or "style" in metas[0].attrs:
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

    dividers = find(root, class_name="case-study-intro-divider")
    if len(dividers) != 1:
        fail(f"expected one shared metadata divider, found {len(dividers)}")
    else:
        divider = dividers[0]
        if divider.tag != "hr" or divider.attrs.get("class") != "case-study-intro-divider" or "style" in divider.attrs:
            fail("metadata divider must be an unstyled hr.case-study-intro-divider")
        siblings = intro.parent.children
        if (len(metas) != 1 or divider.parent is not intro.parent or metas[0].parent is not intro.parent
                or intro not in siblings or siblings.index(intro) < 2
                or siblings[siblings.index(intro) - 2:siblings.index(intro)] != [metas[0], divider]):
            fail("metadata divider must sit directly between metadata and the intro stack in the hero column")

    navs = find(root, "div", "case-study-next-nav")
    if len(navs) != 1 or len(navs[0].children) != 2:
        fail("next-project navigation must contain two links")
    else:
        back, next_link = navs[0].children
        if back.tag != "a" or back.attrs.get("class") != "case-study-back case-study-next-back":
            fail("next navigation back link differs from template")
        if next_link.tag != "a" or next_link.attrs.get("class") != "case-study-next-link" or [child.tag for child in next_link.children] != ["strong", "i"]:
            fail("next-project link must contain strong project name and arrow icon")
        if top_next is not None and top_next.attrs.get("href") != next_link.attrs.get("href"):
            fail("top Next project destination must match the bottom next-project link")

    return errors


def main():
    pages = discover_pages()
    if not pages:
        print("No main case-study pages discovered", file=sys.stderr)
        return 1
    errors = [error for page in pages for error in validate_page(page)]
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Project structure valid: {len(pages)} discovered pages, all canonical written blocks and metadata checked.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
