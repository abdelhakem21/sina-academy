#!/usr/bin/env python3
"""Add the design system stylesheet and the page's register to a page. Idempotent.

    scripts/apply-theme.py                      # the known site pages, per PAGES
    scripts/apply-theme.py --stage prep a.html b.html   # explicit files and register
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THEME = '<link rel="stylesheet" href="%sassets/site/theme.css?v=3">'

PAGES = {
    "index.html": "brand",
    "courses/index.html": "brand",
    "kg1/index.html": "kg",
    "kg2/index.html": "kg",
    "courses/oxford-discover/index.html": "primary-lower",
    "courses/levels/index.html": "adult",
}
for n in (1, 2, 3):
    PAGES["primary-%d/index.html" % n] = "primary-lower"
    PAGES["courses/oxford-discover/level-%d.html" % n] = "primary-lower"
for n in (4, 5, 6):
    PAGES["primary-%d/index.html" % n] = "primary-upper"
    PAGES["courses/oxford-discover/level-%d.html" % n] = "primary-upper"
for n in (1, 2, 3):
    PAGES["prep-%d/index.html" % n] = "prep"
    for f in ("index.html", "unit-1.html", "unit-2.html", "unit-3.html"):
        PAGES["prep-%d/moe/%s" % (n, f)] = "prep"


def rel_root(path):
    return "../" * path.count("/")


def apply(page, stage):
    full = os.path.join(ROOT, page)
    if not os.path.isfile(full):
        print("skip", page)
        return
    s = open(full, encoding="utf-8").read()
    before = s
    link = THEME % rel_root(page)
    if "assets/site/theme.css" not in s:
        s = re.sub(r'(<link rel="stylesheet" href="[^"]*assets/site\.css[^"]*">)',
                   lambda m: m.group(1) + "\n" + link, s, count=1)
    if 'data-stage=' not in s:
        s = re.sub(r"<body([^>]*)>", lambda m: '<body data-stage="%s"%s>' % (stage, m.group(1)), s, count=1)
    else:
        s = re.sub(r'<body data-stage="[^"]*"', '<body data-stage="%s"' % stage, s, count=1)
    if s != before:
        open(full, "w", encoding="utf-8").write(s)
        print("updated", page, stage)
    else:
        print("unchanged", page)


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--stage":
        stage = sys.argv[2]
        for page in sys.argv[3:]:
            apply(page, stage)
    else:
        for page, stage in PAGES.items():
            apply(page, stage)
