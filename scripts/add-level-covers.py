#!/usr/bin/env python3
"""Give every unit card on the Oxford Discover level pages a picture tile.

Units that have word pictures already show up to three of them. Units with no
pictures get a generated subject tile (same icon and colours as the unit page
cover) so no card looks empty. Idempotent.
"""
import glob
import importlib.util
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

spec = importlib.util.spec_from_file_location(
    "builder", os.path.join(ROOT, "scripts", "build-unit-experience.py"))
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)

STYLE = (
    '<style>'
    '.ph-ox-thumbs-cover{width:76px;height:76px;border-radius:14px;overflow:hidden;display:block;flex:0 0 auto;'
    'box-shadow:0 6px 14px rgba(1,35,81,.18)}'
    '.ph-ox-thumbs-cover svg{display:block;width:100%;height:100%}'
    '</style>'
)


def tile(subject, unit_no):
    icon, c1, c2 = builder.subject_style(subject)
    gid = "lt%d" % unit_no
    return (
        f'<span class="ph-ox-thumbs-cover" role="img" aria-label="Unit {unit_no} cover">'
        f'<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice">'
        f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>'
        f'<rect width="300" height="300" fill="url(#{gid})"/>'
        f'<circle cx="250" cy="50" r="70" fill="#fff" opacity=".14"/>'
        f'<g transform="translate(96,96) scale(4.5)" fill="none" stroke="#fff" stroke-width="1.6" '
        f'stroke-linecap="round" stroke-linejoin="round">{builder.SUBJECT_ICONS[icon]}</g>'

        f'</svg></span>'
    )


ART_RE = re.compile(r'<article class="ph-ox-unit">(?P<body>.*?)</article>', re.S)
NUM_RE = re.compile(r'<span class="ph-ox-num">Unit (\d+)</span>')
SUBJ_RE = re.compile(r'<p class="ph-sec-sub">Big Question \d+ &middot; (?P<subj>[^<]+)</p>')


def patch_page(path):
    with open(path, encoding="utf-8") as fh:
        src = fh.read()
    out = src
    added = 0

    # walk each section so each card gets its Big Question subject
    sections = re.split(r'(?=<section class="ph-sec">)', out)
    rebuilt = []
    for sec in sections:
        m = SUBJ_RE.search(sec)
        subject = m.group("subj") if m else ""

        def repl(match):
            nonlocal added
            body = match.group("body")
            if "ph-ox-thumbs" in body:
                return match.group(0)
            num = NUM_RE.search(body)
            if not num:
                return match.group(0)
            cover = ('<div class="ph-ox-thumbs">' + tile(subject, int(num.group(1))) + '</div>')
            new_body = re.sub(r'(<div class="ph-ox-unit-head">.*?</div>)',
                              lambda h: h.group(1) + cover, body, count=1, flags=re.S)
            added += 1
            return '<article class="ph-ox-unit">' + new_body + '</article>'

        rebuilt.append(ART_RE.sub(repl, sec))

    out = "".join(rebuilt)
    if ".ph-ox-thumbs-cover{" not in out:
        out = out.replace("</head>", STYLE + "\n</head>", 1)
    if out != src:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(out)
    return added


def main():
    total = 0
    for path in sorted(glob.glob(os.path.join(ROOT, "courses", "oxford-discover", "level-*.html"))):
        n = patch_page(path)
        total += n
        print(os.path.basename(path), "covers added:", n)
    print("total:", total)


if __name__ == "__main__":
    main()
