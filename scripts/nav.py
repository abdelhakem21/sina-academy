#!/usr/bin/env python3
"""One source for the site nav.

Every page that carries the shared header nav gets the same links in the same
order, with its own active link and its own relative paths. Page-specific pills
that are not part of the site set (the phonics level switcher) are kept, placed
straight after KG1, which is the section they belong to.

    scripts/nav.py            # rewrite every page that already has the nav
    scripts/nav.py --check    # report differences without writing
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# The site set, in the one order every page uses.
CANON = [
    ("Stages", "index.html"),
    ("KG1", "kg1/index.html"),
    ("Courses", "courses/index.html"),
    ("Placement test", "placement/index.html"),
    ("About the teacher", "about.html"),
    ("Teacher", "teacher/index.html"),
    ("Support", "support.html"),
]
# The student sign-in pill, only on pages that already carry it, before Support.
PILL = ("دخول الطلاب", "students/index.html")
PILL_BEFORE = "Support"
ARIA_LABEL = "Main navigation"

NAV_RE = re.compile(r'<nav class="ph-nav".*?</nav>', re.S)
TOPCANON = [  # the Oxford Discover unit pages keep their own header; same links, same order
    ("Stages", "index.html"),
    ("KG1", "kg1/index.html"),
    ("Courses", "courses/index.html"),
    ("Placement test", "placement/index.html"),
    ("About the teacher", "about.html"),
    ("Teacher", "teacher/index.html"),
    ("Support", "support.html"),
]
TOPCANON = CANON
TOPNAV_RE = re.compile(r'<nav class="topnav"[^>]*>.*?</nav>', re.S)
ODNAV_RE = re.compile(r'<nav class="od-nav"[^>]*>.*?</nav>', re.S)
LINK_RE = re.compile(r'<a\s([^>]*)>(.*?)</a>', re.S)
TAG_RE = re.compile(r'<[^>]+>')


def text_of(html):
    return TAG_RE.sub("", html).strip()


def attr(attrs, name):
    m = re.search(r'%s="([^"]*)"' % name, attrs)
    return m.group(1) if m else None


def nav_for(page, existing, cls="ph-nav"):
    """page: path from repo root. existing: the nav markup already on the page."""
    depth = page.count("/")
    root = "../" * depth
    norm = os.path.normpath(page).replace(os.sep, "/")

    old = [(text_of(t), attr(a, "href"), "aria-current" in a) for a, t in LINK_RE.findall(existing)]
    extras = [(t, h, c) for t, h, c in old if t not in [c[0] for c in CANON] + [PILL[0]]]
    active = [t for t, h, c in old if c]
    has_pill = any(t == PILL[0] for t, h, c in old)

    def anchor(label, href, current):
        cur = ' aria-current="page"' if current else ""
        return '<a href="%s"%s>%s</a>' % (href, cur, label)

    parts = []
    for label, target in CANON:
        href = root + target
        if label == PILL_BEFORE and has_pill:
            pill_href = root + PILL[1]
            parts.append(anchor(PILL[0], pill_href, PILL[0] in active))
        is_current = label in active or (not active and os.path.normpath(href).replace(os.sep, "/") == norm)
        parts.append(anchor(label, href, is_current))
        if label == "KG1":
            for t, h, c in extras:
                parts.append(anchor(t, h, c))
    if cls == "topnav":
        return '<nav class="topnav" aria-label="%s">%s</nav>' % (ARIA_LABEL, "".join(parts))
    if cls == "od-nav":
        return '<nav class="od-nav" aria-label="%s">%s</nav>' % (ARIA_LABEL, "".join(parts))
    return '<nav class="ph-nav" aria-label="%s">%s</nav>' % (ARIA_LABEL, "".join(parts))


def main(check):
    changed = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in (".git", "node_modules")]
        for name in filenames:
            if not name.endswith(".html"):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
            if rel.startswith(("students/", "placement/")):
                continue  # their own agents own these pages and their app navs
            s = open(full, encoding="utf-8").read()
            m = NAV_RE.search(s) or TOPNAV_RE.search(s) or ODNAV_RE.search(s)
            if not m:
                continue
            if m.group(0).startswith('<nav class="topnav"'):
                cls = "topnav"
            elif m.group(0).startswith('<nav class="od-nav"'):
                cls = "od-nav"
            else:
                cls = "ph-nav"
            new = nav_for(rel, m.group(0), cls)
            if new == m.group(0):
                continue
            changed += 1
            if check:
                print("differs", rel)
            else:
                open(full, "w", encoding="utf-8").write(s[:m.start()] + new + s[m.end():])
                print("updated", rel)
    print("%d page(s) %s" % (changed, "differ" if check else "updated"))


if __name__ == "__main__":
    main("--check" in sys.argv)
