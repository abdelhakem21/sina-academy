#!/usr/bin/env python3
"""Put an "About the teacher" link in the site navigation on every page.

Idempotent: a page that already carries the link is left alone, so this can be
re-run after pages are rebuilt from the other generators.

  - pages with the ph shell (site.css .ph-wrap/.ph-brand/.ph-nav): the link is
    appended to the existing .ph-nav pill row, with the same relative prefix as
    the nav's own first link.
  - pages with the od shell (od.css .od-top): a small .od-nav row is added under
    the top bar, with the same relative prefix as the od logo.
  - the exam and placement pages: a link row under their brand header.
Redirect stubs and the two full-screen games carry no site chrome and are skipped.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINK = "About the teacher"
SKIP = {
    "games/Tug-of-War.html", "games/XO.html",           # full-screen games, no site chrome
    "courses/oxford-discover/l1-unit-01-vocab.html",     # redirect stub
    "primary-1/cambridge-primary-path/unit-1.html",      # redirect stub
    "primary-2/power-up/unit-1.html",                    # redirect stub
}
SPECIAL = {"exam/index.html", "placement/index.html"}


def rel_root_from_href(href):
    if href.endswith("index.html"):
        return href[: -len("index.html")]
    return None


def ensure_nav_js(html):
    """Every page with the pill nav loads assets/nav.js (one line high, scrolls on a phone)."""
    if "assets/nav.js" in html:
        return html, True
    m = re.search(r'<nav class="ph-nav"[^>]*>', html)
    first = re.search(r'<a href="([^"]*)"', html[m.end():]) if m else None
    prefix = rel_root_from_href(first.group(1)) if first else None
    if prefix is None or "</body>" not in html:
        return html, False
    tag = '<script src="%sassets/nav.js" defer></script>\n' % prefix
    return html.replace("</body>", tag + "</body>", 1), True


def patch_ph(html):
    m = re.search(r'<nav class="ph-nav"[^>]*>.*?</nav>', html, re.S)
    if not m:
        return None, "ph-nav not found"
    nav = m.group(0)
    first = re.search(r'<a href="([^"]*)"', nav)
    prefix = rel_root_from_href(first.group(1)) if first else None
    if prefix is None:
        return None, "could not read nav prefix"
    new_nav = nav.replace(
        "</nav>", '<a href="%sabout.html">%s</a></nav>' % (prefix, LINK))
    return html.replace(nav, new_nav, 1), None


def patch_od(html):
    m = re.search(r'<div class="od-top">.*?\n</div>', html, re.S)
    if not m:
        return None, "od-top not found"
    logo = re.search(r'src="([^"]*)assets/brand/logo\.jpg"', m.group(0))
    prefix = logo.group(1) if logo else None
    if prefix is None:
        return None, "could not read logo prefix"
    nav = '\n<nav class="od-nav" aria-label="Site"><a href="%sabout.html">%s</a></nav>' % (prefix, LINK)
    return html[: m.end()] + nav + html[m.end():], None


def patch_special(html):
    if "</header>" not in html:
        return None, "no header"
    row = ('\n<p class="about-row"><a href="../about.html">%s</a></p>' % LINK)
    style = ('<style>.about-row{margin:0 0 14px}.about-row a{color:#012351;font-weight:700;'
             'text-decoration:none;font-size:15px;border-bottom:2px solid #e3e6ec;padding-bottom:2px}'
             '.about-row a:hover{border-bottom-color:#012351}</style>\n')
    html = html.replace("</head>", style + "</head>", 1)
    return html.replace("</header>", "</header>" + row, 1), None


def main():
    counts = {"ph": 0, "od": 0, "special": 0, "already": 0, "skipped": 0, "navjs": 0}
    problems = []
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in (".git", "node_modules")]
        for name in files:
            if not name.endswith(".html"):
                continue
            path = os.path.join(base, name)
            rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
            html = open(path, encoding="utf-8").read()
            if 'class="ph-nav"' in html:
                html, ok = ensure_nav_js(html)
                if ok:
                    counts["navjs"] += 1
                open(path, "w", encoding="utf-8").write(html)
            if '>%s</a>' % LINK in html:
                counts["already"] += 1
                continue
            if rel in SKIP:
                counts["skipped"] += 1
                continue
            if rel in SPECIAL:
                new, err = patch_special(html)
                kind = "special"
            elif 'class="ph-nav"' in html:
                new, err = patch_ph(html)
                kind = "ph"
            elif 'class="od-top"' in html:
                new, err = patch_od(html)
                kind = "od"
            else:
                problems.append((rel, "no known shell"))
                continue
            if err:
                problems.append((rel, err))
                continue
            open(path, "w", encoding="utf-8").write(new)
            counts[kind] += 1
    print(counts)
    for rel, err in problems[:20]:
        print("PROBLEM", rel, "-", err)
    print("problems:", len(problems))


if __name__ == "__main__":
    main()
