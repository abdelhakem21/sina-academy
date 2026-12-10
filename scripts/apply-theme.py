#!/usr/bin/env python3
"""Add the design system stylesheet and the page's register to a page. Idempotent."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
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
def rel_root(path):
    depth = path.count("/")
    return "../" * depth
for page, stage in PAGES.items():
    full = os.path.join(ROOT, page)
    if not os.path.isfile(full):
        print("skip", page); continue
    s = open(full, encoding="utf-8").read()
    before = s
    link = '<link rel="stylesheet" href="%sassets/site/theme.css?v=2">' % rel_root(page)
    if "assets/site/theme.css" not in s:
        s = re.sub(r'(<link rel="stylesheet" href="[^"]*assets/site\.css[^"]*">)', r'\1\n' + link, s, count=1)
    if 'data-stage=' not in s:
        s = s.replace("<body>", '<body data-stage="%s">' % stage, 1)
    else:
        s = re.sub(r'<body data-stage="[^"]*"', '<body data-stage="%s"' % stage, s, count=1)
    if s != before:
        open(full, "w", encoding="utf-8").write(s)
        print("updated", page, stage)
    else:
        print("unchanged", page)
