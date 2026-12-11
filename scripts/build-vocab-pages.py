#!/usr/bin/env python3
"""Build the picture-and-games page for every unit of every course book.

Word lists, Arabic meanings and example sentences come from the course data
files (data/<course>/level-<n>.json), so a unit page exists from the moment the
book data exists, pictures or not. Pictures are resolved per word:

  1. assets/vocab/<book-slug>/unit-NN/<word-slug>.webp   (this unit's own set)
  2. assets/vocab/words/<word-slug>.webp                 (shared library, drawn once)
  3. otherwise a neutral placeholder tile is shown

Run from the repo root:  python3 scripts/build-vocab-pages.py
"""
import json
import os
import re
import shutil
import unicodedata
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = os.path.join(ROOT, "assets/vocab/words")

BOOKS = [
    dict(slug="oxford-discover-1", title="Oxford Discover 1", stage="Primary 1",
         data="data/oxford-discover/level-1.json", course="courses/oxford-discover",
         page="l1-unit-{nn}.html", level_page="level-1.html"),
    dict(slug="oxford-discover-2", title="Oxford Discover 2", stage="Primary 2",
         data="data/oxford-discover/level-2.json", course="courses/oxford-discover",
         page="l2-unit-{nn}.html", level_page="level-2.html"),
    dict(slug="oxford-discover-3", title="Oxford Discover 3", stage="Primary 3",
         data="data/oxford-discover/level-3.json", course="courses/oxford-discover",
         page="l3-unit-{nn}.html", level_page="level-3.html"),
    dict(slug="oxford-discover-4", title="Oxford Discover 4", stage="Primary 4",
         data="data/oxford-discover/level-4.json", course="courses/oxford-discover",
         page="l4-unit-{nn}.html", level_page="level-4.html"),
    dict(slug="oxford-discover-5", title="Oxford Discover 5", stage="Primary 5",
         data="data/oxford-discover/level-5.json", course="courses/oxford-discover",
         page="l5-unit-{nn}.html", level_page="level-5.html"),
    dict(slug="oxford-discover-6", title="Oxford Discover 6", stage="Primary 6",
         data="data/oxford-discover/level-6.json", course="courses/oxford-discover",
         page="l6-unit-{nn}.html", level_page="level-6.html"),
    dict(slug="power-up-2", title="Power Up 2", stage="Primary 2",
         data="data/power-up/level-2.json", course="primary-2/power-up",
         page="unit-{n}.html", level_page="index.html"),
    dict(slug="cambridge-primary-path-1", title="Cambridge Primary Path 1", stage="Primary 1",
         data="data/cambridge-primary-path/level-1.json", course="primary-1/cambridge-primary-path",
         page="unit-{n}.html", level_page="index.html"),
]

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unit {unit} &middot; {title} &middot; Games &middot; {book_title} &middot; Sina Language Academy</title>
<meta name="description" content="{book_title}, Unit {unit}: {title}. Every word of the unit with a picture and its Arabic meaning, plus picture games and links to Wordwall and Baamboozle.">
<link rel="stylesheet" href="../../../assets/site.css?v=7">
<link rel="stylesheet" href="../../../assets/courses.css?v=2">
<link rel="stylesheet" href="../../../assets/oxford.css?v=2">
<link rel="stylesheet" href="../../../assets/vocab.css?v=4">
</head>
<body>
<div class="ph-wrap">
<div class="ph-brand"><img class="ph-brand-logo" src="../../../assets/brand/logo.jpg" alt="Sina Language Academy logo"><span class="ph-brand-text"><span class="ph-brand-name">Sina Language Academy</span><span class="ph-brand-line">English courses &amp; assessments for all levels. Modern teaching, interactive panel</span><span class="ph-brand-ar" lang="ar">أكاديمية سينا للغات</span></span></div>
<nav class="ph-nav" aria-label="Stages, courses and placement"><a href="../../../index.html">Stages</a><a href="../../index.html" aria-current="page">Courses</a><a href="../../../placement/index.html">Placement test</a><a href="../../../about.html">About the teacher</a></nav>
<main>
<p class="ph-ox-crumb"><a href="../../../index.html">All stages</a> / <a href="../../{stage_dir}/index.html">{stage}</a> / <a href="../{level_page}">{book_title}</a> / <a href="../{unit_page}">Unit {unit}</a> / Games</p>
<header class="ph-ox-head"><p class="ph-ox-kicker">{book_title} &middot; Big Question {bq_number}</p><h1>Unit {unit} &middot; {title}</h1>
<p class="ph-ox-sub">{big_question}</p>
<div class="ph-ox-unitnav">{prev_link}<a class="ph-link" href="../{unit_page}">The unit page</a>{next_link}</div></header>
"""

TAIL = """</main>
</div>
<script src="../../../assets/nav.js?v=3" defer></script>
<script src="../../../assets/vocab/games.js?v=1"></script>
</body>
</html>
"""

def tail(pictured, total):
    """The credit says what the page really shows: our own drawings, and a letter
    tile for any word still waiting for one."""
    if pictured == 0:
        note = "Pictures for these words are still being drawn, so each word shows its first letter for now."
    elif pictured < total:
        note = ("Pictures made for Sina Language Academy; %d of the %d words %s theirs so far, "
                "the rest show a first letter." % (pictured, total, "has" if pictured == 1 else "have"))
    else:
        note = "Pictures made for Sina Language Academy."
    return ('<p class="ph-vocab-note">%s The book&rsquo;s own pages, pictures and audio are not used here.</p>\n'
            % note) + TAIL



def slug(word):
    s = unicodedata.normalize("NFKD", word).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return s


def base_word(word):
    """'amphibian / amphibians' -> 'amphibian'."""
    return word.split("/")[0].strip()


def unit_dir(book_slug, unit):
    return os.path.join(ROOT, "assets/vocab", book_slug, "unit-%02d" % unit)


def resolve_picture(book_slug, unit, word):
    """Return (page-relative path, absolute path) or (None, None)."""
    s = slug(base_word(word))
    own = os.path.join(unit_dir(book_slug, unit), s + ".webp")
    if os.path.exists(own):
        shared = os.path.join(SHARED, s + ".webp")
        if not os.path.exists(shared):
            shutil.copyfile(own, shared)
        return "../../../" + os.path.relpath(own, ROOT), own
    shared = os.path.join(SHARED, s + ".webp")
    if os.path.exists(shared):
        return "../../../" + os.path.relpath(shared, ROOT), shared
    return None, None


def unit_groups(book, unit):
    groups = []
    for key, label in (("words", "Words"), ("moreWords", "More words in the unit")):
        items = []
        for w in unit.get(key) or []:
            text = w["word"]
            items.append((text, w.get("arabic") or "", w.get("example") or "",
                          resolve_picture(book["slug"], unit["unit"], text)))
        if items:
            groups.append((label, items))
    return groups


def build_page(book, unit, next_unit, prev_unit=None):
    groups = unit_groups(book, unit)
    pictured = [{"word": w, "ar": ar, "img": rel}
                for label, items in groups for w, ar, s, (rel, abs_) in items if rel]
    total = sum(len(items) for label, items in groups)

    def page_of(u):
        return book["page"].format(n=u["unit"], nn="%02d" % u["unit"])

    next_link = ('<a class="ph-link" href="%s">Unit %d &rarr;</a>' % (page_of(next_unit), next_unit["unit"])) if next_unit else ""
    prev_link = ('<a class="ph-link" href="%s">&larr; Unit %d</a>' % (page_of(prev_unit), prev_unit["unit"])) if prev_unit else ""
    bq = unit.get("bigQuestion")
    bq_number = ""
    if isinstance(bq, dict):
        bq_number = bq.get("number", "")
        bq = bq.get("text", "")
    out = [HEAD.format(
        unit=unit["unit"], title=unit["title"], book_title=book["title"],
        big_question=bq or "", bq_number=bq_number, unit_page=page_of(unit),
        stage=book["stage"], stage_dir=book["stage"].lower().replace(" ", "-"),
        level_page=book["level_page"], next_link=next_link, prev_link=prev_link)]

    out.append('<section class="ph-ox-lesson"><h2>Games</h2>')
    if len(pictured) >= 4:
        out.append('<p class="ph-vocab-note">Five games on the same words. Switch any time; the words stay the same.</p>')
        out.append('<div class="ph-game-bar" data-game-bar role="tablist" aria-label="Choose a game">')
        for key, label in [("match", "Picture match"), ("memory", "Memory"), ("quiz", "Picture quiz"),
                           ("spell", "Word puzzle"), ("slide", "Slide puzzle")]:
            out.append('<button class="ph-game-tab" type="button" role="tab" data-game="%s">%s</button>' % (key, label))
        out.append('</div>')
        out.append('<div id="game-host" aria-live="polite"></div>')
    else:
        out.append('<p class="ph-vocab-note">The picture games for this unit open as soon as its pictures are drawn. '
                   'The word cards below are already here.</p>')
    out.append('</section>')

    out.append('<section class="ph-ox-lesson"><h2>Words of the unit</h2>')
    out.append('<p class="ph-vocab-note">%d words. Tap a card to hear the word in English.</p>' % total)
    for label, items in groups:
        out.append('<p class="ph-vocab-sub">%s</p>' % label)
        out.append('<ul class="ph-vocab-grid">')
        for word, ar, sentence, (rel, abs_) in items:
            if rel:
                out.append(
                    '<li class="ph-vocab-card" data-say="%s" tabindex="0" role="button" aria-label="%s, %s">'
                    '<img src="%s" alt="%s" loading="lazy">'
                    '<b class="ph-vocab-en">%s</b><span class="ph-vocab-ar" lang="ar">%s</span>'
                    '<span class="ph-vocab-say">tap to hear</span></li>'
                    % (base_word(word), base_word(word), ar, rel, base_word(word), word, ar))
            else:
                out.append(
                    '<li class="ph-vocab-card ph-vocab-card--soon">'
                    '<div class="ph-vocab-ph" aria-hidden="true">%s</div>'
                    '<b class="ph-vocab-en">%s</b><span class="ph-vocab-ar" lang="ar">%s</span></li>'
                    % (base_word(word)[:1].upper(), word, ar))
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
               json.dumps({"unit": unit["unit"], "title": unit["title"], "words": pictured}, ensure_ascii=False))
    out.append(tail(len(pictured), total))
    return "".join(out), pictured, total


def add_unit_page_link(book, page_name, unit_page):
    path = os.path.join(ROOT, book["course"], unit_page)
    if not os.path.exists(path):
        return False
    html = open(path, encoding="utf-8").read()
    if page_name in html:
        return False
    link = '<a class="ph-ox-tool" href="games/%s">Games: pictures, matching, memory, puzzle</a>' % page_name
    marker = '<div class="ph-ox-toollist">'
    if marker not in html:
        return False
    html = html.replace(marker, marker + link, 1)
    open(path, "w", encoding="utf-8").write(html)
    return True


def main():
    os.makedirs(SHARED, exist_ok=True)
    manifest = {"generated": str(date.today()),
                "note": "Original illustrations made for Sina Language Academy; no book artwork is used. "
                        "assets/vocab/words/ holds one picture per word, reused across units and books.",
                "books": []}
    built = 0
    for book in BOOKS:
        data_path = os.path.join(ROOT, book["data"])
        if not os.path.exists(data_path):
            continue
        data = json.load(open(data_path, encoding="utf-8"))
        book["level"] = data.get("level", 1)
        units = data["units"]
        overrides = {}
        ov_path = os.path.join(ROOT, "assets/vocab", book["slug"], "units.json")
        if os.path.exists(ov_path):
            for u in json.load(open(ov_path, encoding="utf-8")).get("units", []):
                overrides[u["unit"]] = u
        entry = {"slug": book["slug"], "title": book["title"], "units": []}
        games_dir = os.path.join(ROOT, book["course"], "games")
        os.makedirs(games_dir, exist_ok=True)
        for i, unit in enumerate(units):
            if overrides.get(unit["unit"], {}).get("links"):
                unit["links"] = overrides[unit["unit"]]["links"]
            nxt = units[i + 1] if i + 1 < len(units) else None
            prv = units[i - 1] if i > 0 else None
            page_name = book["page"].format(n=unit["unit"], nn="%02d" % unit["unit"])
            html, pictured, total = build_page(book, unit, nxt, prv)
            open(os.path.join(games_dir, page_name), "w", encoding="utf-8").write(html)
            add_unit_page_link(book, page_name, page_name)
            entry["units"].append({
                "unit": unit["unit"], "title": unit["title"],
                "page": "%s/games/%s" % (book["course"], page_name),
                "wordCount": total,
                "words": [{"word": w["word"], "ar": w["ar"], "file": w["img"].replace("../../../", ""),
                           "source": "original illustration made for Sina Language Academy",
                           "licence": "made for this site; no attribution required, no third-party rights"}
                          for w in pictured]})
            built += 1
        entry["units"].sort(key=lambda u: u["unit"])
        manifest["books"].append(entry)
        print("%-28s %2d units, %3d pictures" % (book["slug"], len(entry["units"]),
                                                 sum(len(u["words"]) for u in entry["units"])))
    with open(os.path.join(ROOT, "assets/vocab/manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    print("pages built: %d, manifest written" % built)


if __name__ == "__main__":
    main()
