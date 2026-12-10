#!/usr/bin/env python3
"""Build the picture-vocabulary pages and the image manifest.

One data file per book (assets/vocab/<book>/units.json) holds the units, their
words with Arabic meanings, and the game links. This script writes one page per
unit into the course folder and rebuilds assets/vocab/manifest.json.

Run from the repo root:  python3 scripts/build-vocab-pages.py
"""
import json
import os
import re
import unicodedata
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOKS = [("oxford-discover-1", "courses/oxford-discover")]

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unit {unit} &middot; {title} &middot; Games &middot; {book_title} &middot; Sina Language Academy</title>
<meta name="description" content="{book_title}, Unit {unit}: {title}. Every word of the unit with a picture and its Arabic meaning, plus five picture games and links to Wordwall and Baamboozle.">
<link rel="stylesheet" href="../../../assets/site.css?v=3">
<link rel="stylesheet" href="../../../assets/courses.css?v=2">
<link rel="stylesheet" href="../../../assets/oxford.css?v=2">
<link rel="stylesheet" href="../../../assets/vocab.css?v=2">
</head>
<body>
<div class="ph-wrap">
<div class="ph-brand"><img class="ph-brand-logo" src="../../../assets/brand/logo.jpg" alt="Sina Language Academy logo"><span class="ph-brand-text"><span class="ph-brand-name">Sina Language Academy</span><span class="ph-brand-line">English courses &amp; assessments for all levels. Modern teaching, interactive panel</span><span class="ph-brand-ar" lang="ar">أكاديمية سينا للغات</span></span></div>
<nav class="ph-nav" aria-label="Stages, courses and placement"><a href="../../../index.html">Stages</a><a href="../../index.html" aria-current="page">Courses</a><a href="../../../placement/index.html">Placement test</a></nav>
<main>
<p class="ph-ox-crumb"><a href="../../../index.html">All stages</a> / <a href="../../primary-1/index.html">Primary 1</a> / <a href="../level-1.html">{book_title}</a> / <a href="../{unit_page}">Unit {unit}</a> / Games</p>
<header class="ph-ox-head"><p class="ph-ox-kicker">{book_title} &middot; Big Question {unit}</p><h1>Unit {unit} &middot; {title}</h1>
<p class="ph-ox-sub">{big_question}</p>
<div class="ph-ox-unitnav"><a class="ph-link" href="../{unit_page}">&larr; The unit page</a>{next_link}</div></header>
"""

TAIL = """<p class="ph-vocab-note">Pictures made for Sina Language Academy. Oxford&rsquo;s own book pages, pictures and audio are not used here.</p>
</main>
</div>
<script src="../../../assets/vocab/games.js?v=1"></script>
</body>
</html>
"""


def slug(word):
    s = unicodedata.normalize("NFKD", word).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return s


def img_rel(book_slug, unit, word):
    return "../../../assets/vocab/%s/unit-%02d/%s.webp" % (book_slug, unit, slug(word))


def build_page(book, book_slug, unit, next_unit):
    words = []
    cards = []
    for group in unit["groups"]:
        items = []
        for w in group["words"]:
            rel = img_rel(book_slug, unit["unit"], w["w"])
            has = os.path.exists(os.path.join(ROOT, rel.replace("../", "")))
            items.append((w, rel, has))
            if has:
                words.append({"word": w["w"], "ar": w.get("ar", ""), "img": rel})
        cards.append((group["label"], items))

    next_link = ('<a class="ph-link" href="%s">Unit %d games &rarr;</a>' % (next_unit["page"], next_unit["unit"])) if next_unit else ""
    out = [HEAD.format(
        unit=unit["unit"], title=unit["title"], book_title=book["title"],
        big_question=unit.get("big_question", ""), unit_page=unit["unit_page"],
        next_link=next_link)]

    out.append('<section class="ph-ox-lesson"><h2>Games</h2>')
    out.append('<p class="ph-vocab-note">Five games on the same words. Switch any time; the words stay the same.</p>')
    out.append('<div class="ph-game-bar" data-game-bar role="tablist" aria-label="Choose a game">')
    for key, label in [("match", "Picture match"), ("memory", "Memory"), ("quiz", "Picture quiz"),
                       ("spell", "Word puzzle"), ("slide", "Slide puzzle")]:
        out.append('<button class="ph-game-tab" type="button" role="tab" data-game="%s">%s</button>' % (key, label))
    out.append('</div>')
    out.append('<div id="game-host" aria-live="polite"></div>')
    out.append('</section>')

    out.append('<section class="ph-ox-lesson"><h2>Words with pictures</h2>')
    out.append('<p class="ph-vocab-note">%d words. Tap a card to hear the word in English.</p>' % len(words))
    for label, items in cards:
        out.append('<p class="ph-vocab-sub">%s</p>' % label)
        out.append('<ul class="ph-vocab-grid">')
        for w, rel, has in items:
            if has:
                out.append(
                    '<li class="ph-vocab-card" data-say="%s" tabindex="0" role="button" aria-label="%s, %s">'
                    '<img src="%s" alt="%s" loading="lazy">'
                    '<b class="ph-vocab-en">%s</b><span class="ph-vocab-ar" lang="ar">%s</span>'
                    '<span class="ph-vocab-say">tap to hear</span></li>'
                    % (w["w"], w["w"], w.get("ar", ""), rel, w["w"], w["w"], w.get("ar", "")))
            else:
                out.append(
                    '<li class="ph-vocab-card"><b class="ph-vocab-en">%s</b>'
                    '<span class="ph-vocab-ar" lang="ar">%s</span></li>'
                    % (w["w"], w.get("ar", "")))
        out.append('</ul>')
    out.append('</section>')

    links = unit.get("links") or {}
    ww = links.get("wordwall") or []
    bb = links.get("baamboozle") or ""
    if ww or bb:
        out.append('<section class="ph-ox-lesson"><h2>More games on Wordwall and Baamboozle</h2>')
        out.append('<div class="ph-vocab-links">')
        for item in ww:
            out.append('<a class="ph-vocab-link" href="%s" target="_blank" rel="noopener"><b>Wordwall &middot; %s</b><span>Same pictures and words, another template.</span></a>' % (item["url"], item["template"]))
        if bb:
            out.append('<a class="ph-vocab-link" href="%s" target="_blank" rel="noopener"><b>Baamboozle &middot; team game</b><span>Play in two teams on the board.</span></a>' % bb)
        out.append('</div></section>')

    out.append('<script type="application/json" id="vocab-data">%s</script>' %
               json.dumps({"unit": unit["unit"], "title": unit["title"], "words": words}, ensure_ascii=False))
    out.append(TAIL)
    return "".join(out)


def add_unit_page_link(unit):
    """Add a link from the unit page to its words-and-games page, once."""
    path = os.path.join(ROOT, "courses/oxford-discover", unit["unit_page"])
    if not os.path.exists(path):
        return False
    html = open(path, encoding="utf-8").read()
    if unit["page"] in html:
        return False
    link = '<a class="ph-ox-tool" href="games/%s">Games: pictures, matching, memory, puzzle</a>' % unit["page"]
    marker = '<div class="ph-ox-toollist">'
    if marker not in html:
        return False
    html = html.replace(marker, marker + link, 1)
    open(path, "w", encoding="utf-8").write(html)
    return True


def main():
    manifest = {"generated": str(date.today()), "note": "Pictures made for Sina Language Academy; no book artwork is used.", "books": []}
    for book_slug, course_dir in BOOKS:
        data = json.load(open(os.path.join(ROOT, "assets/vocab", book_slug, "units.json"), encoding="utf-8"))
        book = data["book"]
        book_entry = {"slug": book_slug, "title": book["title"], "units": []}
        units = data["units"]
        for i, unit in enumerate(units):
            nxt = units[i + 1] if i + 1 < len(units) else None
            html = build_page(book, book_slug, unit, nxt)
            out_path = os.path.join(ROOT, course_dir, "games", unit["page"])
            open(out_path, "w", encoding="utf-8").write(html)
            add_unit_page_link(unit)
            files = []
            for group in unit["groups"]:
                for w in group["words"]:
                    rel = img_rel(book_slug, unit["unit"], w["w"])
                    if os.path.exists(os.path.join(ROOT, rel.replace("../", ""))):
                        files.append({"word": w["w"], "ar": w.get("ar", ""), "file": rel.replace("../../", ""),
                                      "source": "original illustration made for Sina Language Academy",
                                      "licence": "made for this site; no attribution required, no third-party rights"})
            book_entry["units"].append({"unit": unit["unit"], "title": unit["title"],
                                        "page": course_dir + "/games/" + unit["page"], "words": files})
            print("built %s (%d pictures)" % (unit["page"], len(files)))
        manifest["books"].append(book_entry)
    with open(os.path.join(ROOT, "assets/vocab/manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    print("manifest written")


if __name__ == "__main__":
    main()
