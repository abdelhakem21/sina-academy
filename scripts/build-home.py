#!/usr/bin/env python3
"""Build the homepage and the stage pages from what is actually in the repo.

Nothing on these pages is typed by hand: every unit link is a page that exists,
every count is counted, and a book with no units says so. Run it after units are
added and the pages follow:

    python3 scripts/build-home.py

It writes index.html, kg1/index.html, kg2/index.html, primary-1..6/index.html
and prep-1..3/index.html. It never touches a unit page, a book page or a
redirect stub, so every address that works today keeps working.
"""
import os, re, json, html, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SITE_CSS = "assets/site.css?v=11"
THEME_CSS = "assets/site/theme.css?v=3"
SHELL_CSS = "assets/site/shell.css?v=2"
NAV_JS = "assets/nav.js?v=4"

STUB = re.compile(r'http-equiv="refresh"', re.I)
TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S)
TAG_RE = re.compile(r"<[^>]+>")


# ---------------------------------------------------------------- helpers
def full(rel):
    return os.path.join(ROOT, rel)


def read(rel):
    with open(full(rel), encoding="utf-8") as f:
        return f.read()


def exists_page(rel):
    """A page that exists and is not a redirect stub."""
    p = full(rel)
    if not os.path.isfile(p):
        return False
    if os.path.getsize(p) < 1500:
        return False
    with open(p, encoding="utf-8", errors="replace") as f:
        return not STUB.search(f.read(4000))


def page_title(rel):
    m = TITLE_RE.search(read(rel))
    if not m:
        return ""
    t = html.unescape(TAG_RE.sub("", m.group(1))).strip()
    t = t.split(" · ")[0].split(" &middot; ")[0].strip()
    # a title that only repeats the unit number adds nothing to a chip
    if re.match(r"^Unit\s+\d+$", t, re.I):
        return ""
    return t


def load_json(rel):
    p = full(rel)
    if not os.path.isfile(p):
        return None
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def esc(s):
    return html.escape(s, quote=True)


# ---------------------------------------------------------------- books
def book(name, name_ar, kind, page, units, total=None, slug=None):
    built = [u for u in units if u["ok"]]
    return {
        "name": name,
        "name_ar": name_ar,
        "kind": kind,
        "page": page if page and exists_page(page) else None,
        "units": units,
        "built": len(built),
        "total": total,
        "slug": slug,
    }


_MANIFEST = None


def manifest_pics(slug):
    """(units with every word pictured, units with some pictures, units in the book)."""
    global _MANIFEST
    if not slug:
        return None
    if _MANIFEST is None:
        _MANIFEST = load_json("assets/vocab/manifest.json") or {}
    for bk in _MANIFEST.get("books", []):
        if bk.get("slug") != slug:
            continue
        full_units = 0
        some_units = 0
        units = bk.get("units", [])
        for u in units:
            words = u.get("words", [])
            have = sum(1 for w in words if os.path.isfile(full(w.get("file", ""))))
            if have:
                some_units += 1
            if have and have == u.get("wordCount") and len(words) == u.get("wordCount"):
                full_units += 1
        return full_units, some_units, len(units)
    return None


def unit(label, href, title="", ok=None):
    if ok is None:
        ok = exists_page(href)
    return {"label": label, "href": href, "title": title, "ok": ok}


def data_units(rel):
    """Unit titles and count straight from the book's own data file."""
    d = load_json(rel)
    if not d:
        return {}, None
    titles = {}
    for u in d.get("units", []):
        titles[int(u["unit"])] = u.get("title", "")
    return titles, d.get("unitCount") or len(titles)


def od_book(level, stage_name_ar):
    titles, total = data_units("data/oxford-discover/level-%d.json" % level)
    units = []
    for n in sorted(titles) or range(1, (total or 0) + 1):
        units.append(unit(n, "courses/oxford-discover/l%d/unit-%02d/index.html" % (level, n), titles.get(n, "")))
    return book("Oxford Discover %d" % level, "أكسفورد ديسكفر", "سلسلة دولية",
                "courses/oxford-discover/level-%d.html" % level, units, total,
                slug="oxford-discover-%d" % level)


def moe_book(stage_n):
    units = []
    for n in range(1, 7):
        href = "primary-%d/moe/unit-%d.html" % (stage_n, n)
        units.append(unit(n, href, page_title(href) if exists_page(href) else ""))
    return book("Ministry English", "إنجليزي الوزارة", "كتاب الوزارة",
                "primary-%d/moe/index.html" % stage_n, units)


def cpp_book(stage_n):
    if stage_n == 1:
        titles, total = data_units("data/cambridge-primary-path/level-1.json")
        units = []
        for n in range(1, (total or 9) + 1):
            if n == 1:
                href = "primary-1/cambridge-primary-path/unit-1/vocabulary.html"
            else:
                href = "primary-1/cambridge-primary-path/unit-%d.html" % n
            units.append(unit(n, href, titles.get(n, "")))
        return book("Cambridge Primary Path 1", "كامبريدج برايمري باث", "سلسلة دولية",
                    "primary-1/cambridge-primary-path/index.html", units, total,
                    slug="cambridge-primary-path-1")
    return book("Cambridge Primary Path", "كامبريدج برايمري باث", "سلسلة دولية",
                "primary-%d/cambridge-primary-path/index.html" % stage_n, [], None)


def power_up_book(stage_n):
    if stage_n == 2:
        titles, total = data_units("data/power-up/level-2.json")
        units = []
        for n in range(1, (total or 9) + 1):
            if n == 1:
                href = "primary-2/power-up/unit-1/vocabulary.html"
            else:
                href = "primary-2/power-up/unit-%d.html" % n
            units.append(unit(n, href, titles.get(n, "")))
        return book("Power Up 2", "باور أب", "سلسلة دولية",
                    "primary-2/power-up/index.html", units, total, slug="power-up-2")
    return book("Power Up", "باور أب", "سلسلة دولية",
                "primary-%d/power-up/index.html" % stage_n, [], None)


def hello_book(stage_n):
    units = []
    for n in range(1, 7):
        href = "prep-%d/hello/unit-%d.html" % (stage_n, n)
        t = ""
        if exists_page(href):
            m = re.search(r"Unit \d+:\s*(.+?)\s*(?:·|&middot;)", read(href)[:3000])
            t = html.unescape(m.group(1)).strip() if m else ""
        units.append(unit(n, href, t))
    return book("Hello", "هيلو", "كتاب الوزارة",
                "prep-%d/hello/index.html" % stage_n, units)


def ellevate_book(stage_n):
    data_rel = "data/ellevate/level-%d.json" % (3 if stage_n == 1 else 99)
    titles, total = data_units(data_rel) if stage_n == 1 else ({}, None)
    units = []
    if stage_n == 1:
        for n in range(1, (total or 12) + 1):
            units.append(unit(n, "prep-1/ellevate/unit-%d/vocabulary.html" % n, titles.get(n, "")))
    return book("Ellevate 3" if stage_n == 1 else "Ellevate", "إليفيت", "سلسلة دولية",
                "prep-%d/ellevate/index.html" % stage_n, units, total)


def empty_book(name, name_ar, kind, page):
    return book(name, name_ar, kind, page, [], None)


def kg1_books():
    units = []
    level_total = {1: 26, 2: 8, 3: 8, 4: 8, 5: 8}
    for lvl in (1, 2, 3, 4, 5):
        if lvl == 1:
            for i in range(26):
                letter = chr(ord("a") + i)
                units.append({
                    "level": lvl, "label": letter.upper(), "title": "",
                    "href": "kg1/phonics-world/level-1/%s/index.html" % letter,
                    "ok": exists_page("kg1/phonics-world/level-1/%s/index.html" % letter),
                })
        else:
            for n in range(1, level_total[lvl] + 1):
                units.append({
                    "level": lvl, "label": str(n), "title": "",
                    "href": "kg1/phonics-world/level-%d/u%d/index.html" % (lvl, n),
                    "ok": exists_page("kg1/phonics-world/level-%d/u%d/index.html" % (lvl, n)),
                })
    total = sum(level_total.values())
    b = book("Oxford Phonics World", "أكسفورد فونيكس وورلد", "فونيكس",
             "kg1/phonics-world/index.html", units, total)
    b["grouped"] = True
    return [b]


# ---------------------------------------------------------------- stages
STAGES = []


def stage(slug, name_ar, name_en, attr, books, intro=""):
    built = sum(b["built"] for b in books)
    total = sum((b["total"] or b["built"]) for b in books)
    planned_empty = any(b["built"] == 0 for b in books)
    short = any(b["total"] and b["built"] < b["total"] for b in books)
    if built == 0:
        state = "soon"
    elif planned_empty or short:
        state = "partial"
    else:
        state = "ready"
    STAGES.append({
        "slug": slug, "name_ar": name_ar, "name_en": name_en, "attr": attr,
        "books": books, "built": built, "total": total, "state": state,
        "intro": intro, "page": slug + "/index.html",
    })


def build_stages():
    STAGES.clear()
    stage("kg1", "كي جي 1", "KG1", "kg", kg1_books())
    stage("kg2", "كي جي 2", "KG2", "kg", [])
    ar_ord = ["أولى", "تانية", "تالتة", "رابعة", "خامسة", "سادسة"]
    for n in range(1, 7):
        attr = "primary-lower" if n <= 3 else "primary-upper"
        stage("primary-%d" % n, "%s ابتدائي" % ar_ord[n - 1], "Primary %d" % n, attr, [
            od_book(n, ar_ord[n - 1]),
            moe_book(n),
            cpp_book(n),
            power_up_book(n),
            empty_book("All Sorts", "أول سورتس", "سلسلة قراءة", "primary-%d/all-sorts/index.html" % n),
        ])
    for n in range(1, 4):
        stage("prep-%d" % n, "%s إعدادي" % ar_ord[n - 1], "Prep %d" % n, "prep", [
            hello_book(n),
            ellevate_book(n),
            empty_book("Hello Plus", "هيلو بلس", "سلسلة إضافية", "prep-%d/hello-plus/index.html" % n),
        ])


# ---------------------------------------------------------------- counts
def site_counts():
    units = 0
    seen = set()
    for s in STAGES:
        for b in s["books"]:
            for u in b["units"]:
                if u["ok"] and u["href"] not in seen:
                    seen.add(u["href"])
                    units += 1
    games = 0
    for d in ("courses/oxford-discover/games",
              "primary-1/cambridge-primary-path/games",
              "primary-2/power-up/games"):
        p = full(d)
        if os.path.isdir(p):
            games += len([f for f in os.listdir(p) if f.endswith(".html")])
    words = 0
    withpic = 0
    man = load_json("assets/vocab/manifest.json") or {}
    for bk in man.get("books", []):
        for u in bk.get("units", []):
            for w in u.get("words", []):
                words += 1
                if os.path.isfile(full(w.get("file", ""))):
                    withpic += 1
    ready_stages = sum(1 for s in STAGES if s["state"] == "ready")
    return {"units": units, "games": games, "words": words, "withpic": withpic,
            "stages": len(STAGES), "ready_stages": ready_stages}


# ---------------------------------------------------------------- html
STATE_TEXT = {"ready": "جاهز", "partial": "جاهز جزئياً", "soon": "قيد الإعداد"}

PAGE_CSS = """
.hm-hero{margin:6px 0 26px}
.hm-kicker{margin:0;font-size:12.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--sk-gold)}
.hm-h1{margin:10px 0 0;font-size:clamp(25px,4.4vw,38px);line-height:1.25;color:var(--sk-navy);font-weight:700}
.hm-lead{margin:12px 0 0;max-width:60ch;font-size:16px;line-height:1.85;color:var(--sk-muted)}
.hm-stats{display:grid;gap:10px;margin:22px 0 0;grid-template-columns:repeat(2,minmax(0,1fr))}
@media(min-width:760px){.hm-stats{gap:14px;grid-template-columns:repeat(4,minmax(0,1fr))}}
.hm-stat{min-width:0;background:#fff;border:1px solid var(--sk-line);border-radius:14px;padding:12px 14px}
.hm-stat b{display:block;font-size:clamp(22px,3.4vw,27px);line-height:1.1;color:var(--sk-navy);font-weight:700}
.hm-stat span{display:block;margin-top:4px;font-size:13px;line-height:1.5;color:var(--sk-muted);font-weight:600}
.hm-h2{margin:0 0 6px;font-size:clamp(19px,3vw,23px);line-height:1.3;color:var(--sk-navy);font-weight:700}
.hm-sub{margin:0 0 18px;font-size:14.5px;line-height:1.7;color:var(--sk-muted)}
.hm-sec{margin:34px 0 0}
.hm-grid{list-style:none;margin:0;padding:0;display:grid;gap:14px;grid-template-columns:1fr}
@media(min-width:620px){.hm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:980px){.hm-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.hm-card{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid var(--sk-line);border-radius:16px;padding:16px 17px 15px;box-shadow:0 8px 22px rgba(14,27,61,.07)}
.hm-card--soon{background:transparent;border-style:dashed;box-shadow:none}
.hm-card__top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.hm-card__name{margin:0;font-size:19px;line-height:1.3;font-weight:700;color:var(--sk-navy)}
.hm-card__en{display:block;margin-top:2px;font-size:12px;font-weight:600;letter-spacing:.06em;color:var(--sk-muted);direction:ltr;text-align:right}
.hm-card__meta{margin:0;font-size:13.5px;line-height:1.6;color:var(--sk-muted);font-weight:600}
.hm-card__go{margin-top:auto;padding-top:6px;font-size:14px;font-weight:700;color:var(--sk-navy);text-decoration:none}
.hm-card__go:hover{text-decoration:underline}
.hm-card__go--unit{font-weight:600;color:#6b5510}
.hm-chip{display:inline-block;padding:4px 11px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.03em;white-space:nowrap}
.hm-chip--ready{background:var(--sk-gold);color:var(--sk-navy)}
.hm-chip--partial{background:#fff;color:var(--sk-navy);box-shadow:inset 0 0 0 1.5px var(--sk-navy)}
.hm-chip--soon{background:transparent;color:var(--sk-muted);box-shadow:inset 0 0 0 1.5px var(--sk-line)}
.hm-book{margin:0 0 14px;background:#fff;border:1px solid var(--sk-line);border-radius:16px;padding:16px 17px 17px}
.hm-book--soon{background:transparent;border-style:dashed;box-shadow:none}
.hm-book__head{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 10px}
.hm-book__name{margin:0;font-size:18px;font-weight:700;color:var(--sk-navy);direction:ltr;text-align:right}
.hm-book__kind{margin:0;font-size:12px;font-weight:700;letter-spacing:.06em;color:#6b5510;background:#f7efd6;border-radius:999px;padding:3px 10px}
.hm-book__count{margin:0 0 0 auto;font-size:13px;font-weight:700;color:var(--sk-muted)}
.hm-book__link{margin:6px 0 0;font-size:13.5px;font-weight:600}
.hm-book__note{margin:6px 0 0;font-size:13px;line-height:1.6;color:var(--sk-muted);font-weight:600}
.hm-units{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}
.hm-unit{display:block;padding:9px 11px;border-radius:11px;border:1px solid var(--sk-line);background:#fffdf8;text-decoration:none;color:var(--sk-ink)}
.hm-unit:hover{border-color:var(--sk-gold);background:#fff;box-shadow:0 6px 14px rgba(14,27,61,.08)}
.hm-unit b{display:block;font-size:14px;font-weight:700;color:var(--sk-navy)}
.hm-unit span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px;font-size:12px;line-height:1.45;color:var(--sk-muted);direction:ltr;text-align:right}
.hm-unit--soon{display:block;padding:9px 11px;border-radius:11px;border:1px dashed var(--sk-line);color:var(--sk-muted);font-size:13px;font-weight:600;background:transparent}
.hm-unit--soon b{color:var(--sk-muted);font-weight:700}
.hm-unit--soon span{color:var(--sk-muted);font-weight:600}
.hm-lev{margin:16px 0 0}
.hm-lev__head{display:flex;align-items:baseline;gap:10px;margin:0 0 4px}
.hm-lev__name{margin:0;font-size:15px;font-weight:700;color:var(--sk-navy)}
.hm-lev__link{font-size:13px;font-weight:600;color:var(--sk-muted);text-decoration:none}
.hm-lev__link:hover{color:var(--sk-navy);text-decoration:underline}
.hm-letters{display:flex;flex-wrap:wrap;gap:7px}
.hm-letters .hm-unit,.hm-letters .hm-unit--soon{width:54px;padding:8px 0;text-align:center}
.hm-letters .hm-unit b{font-size:15px}
.hm-todo{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.hm-todo li{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;padding:12px 14px;border-radius:12px;background:#fff;border:1px solid var(--sk-line);font-size:14px;line-height:1.7}
.hm-todo b{color:var(--sk-navy);font-weight:700;direction:ltr}
.hm-todo span{color:var(--sk-muted);font-weight:600}
.hm-cta{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 0}
.hm-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 20px;border-radius:12px;font-size:15px;font-weight:700;text-decoration:none;background:linear-gradient(150deg,var(--sk-navy-2),var(--sk-navy));color:#fff;box-shadow:0 8px 18px rgba(14,27,61,.22)}
body .ph-wrap a.hm-btn{color:#fff}
body .ph-wrap a.hm-btn--ghost{color:var(--sk-navy)}
.hm-btn--ghost{background:transparent;color:var(--sk-navy);box-shadow:inset 0 0 0 1.5px var(--sk-line)}
.hm-note{margin:14px 0 0;font-size:13px;line-height:1.7;color:var(--sk-muted)}
"""


def nav(root, current):
    items = [("Stages", "index.html"), ("KG1", "kg1/index.html"), ("Courses", "courses/index.html"),
             ("Placement test", "placement/index.html"), ("About the teacher", "about.html"),
             ("Teacher", "teacher/index.html"), ("Support", "support.html")]
    parts = []
    for label, href in items:
        cur = ' aria-current="page"' if href == current else ""
        if href == "support.html" and current == "index.html":
            parts.append('<a href="%sstudents/index.html">دخول الطلاب</a>' % root)
        parts.append('<a href="%s%s"%s>%s</a>' % (root, href, cur, label))
    if current == "index.html":
        pass
    return '<nav class="ph-nav" aria-label="Main navigation">%s</nav>' % "".join(parts)


def brand(root):
    return ('<div class="ph-brand"><img class="ph-brand-logo" src="%sassets/brand/logo.jpg" alt="Sina Language Academy logo">'
            '<span class="ph-brand-text"><span class="ph-brand-name">Sina Language Academy</span>'
            '<span class="ph-brand-line">English courses &amp; assessments for all levels. Modern teaching, interactive panel</span>'
            '<span class="ph-brand-ar" lang="ar">أكاديمية سينا للغات</span></span></div>') % root


def shell(title, desc, root, attr, body, current, extra_head=""):
    return """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="stylesheet" href="%(root)s%(site)s">
<link rel="stylesheet" href="%(root)s%(theme)s">
<link rel="stylesheet" href="%(root)s%(shell)s">
<style>%(css)s</style>
</head>
<body data-stage="%(attr)s">
<div class="ph-wrap">
%(brand)s
%(nav)s
<main>
%(body)s
</main>
<footer class="ph-closing">Sina Language Academy</footer>
</div>
<script src="%(root)s%(navjs)s" defer></script>
</body>
</html>
""" % {"title": esc(title), "desc": esc(desc), "root": root, "site": SITE_CSS, "theme": THEME_CSS,
       "shell": SHELL_CSS, "css": PAGE_CSS, "attr": attr, "brand": brand(root),
       "nav": nav(root, current), "body": body, "navjs": NAV_JS}


def chip(state):
    return '<span class="hm-chip hm-chip--%s">%s</span>' % (state, STATE_TEXT[state])


def book_state(b):
    if b["built"] == 0:
        return "soon"
    if b["total"] and b["built"] < b["total"]:
        return "partial"
    return "ready"


def units_phrase(n):
    """Arabic number agreement: 1, 2, 3-10 and 11+ all take a different form."""
    if n == 0:
        return "لا توجد وحدات"
    if n == 1:
        return "وحدة واحدة"
    if n == 2:
        return "وحدتان"
    if 3 <= n <= 10:
        return "%d وحدات" % n
    return "%d وحدة" % n


def books_phrase(n):
    if n == 0:
        return "لا توجد كتب"
    if n == 1:
        return "كتاب واحد"
    if n == 2:
        return "كتابان"
    if 3 <= n <= 10:
        return "%d كتب" % n
    return "%d كتاباً" % n


def count_text(b):
    if b["total"]:
        return "%d من %d وحدة" % (b["built"], b["total"])
    if b["built"]:
        return units_phrase(b["built"]) + " جاهزة"
    return "لا توجد وحدات بعد"


def first_unit(stage_obj):
    for b in stage_obj["books"]:
        for u in b["units"]:
            if u["ok"]:
                return u
    return None


# ---------------------------------------------------------------- homepage
def build_index():
    c = site_counts()
    cards = []
    for s in STAGES:
        st = s["state"]
        books = len([b for b in s["books"] if b["built"] or b["page"]])
        meta = []
        if books:
            meta.append(books_phrase(books))
        if s["built"]:
            meta.append(units_phrase(s["built"]) + " جاهزة")
        else:
            meta.append("لا توجد وحدات بعد")
        fu = first_unit(s)
        go = '<a class="hm-card__go" href="%s/index.html">افتح %s ←</a>' % (s["slug"], s["name_ar"])
        go_unit = ""
        if fu:
            go_unit = '<a class="hm-card__go hm-card__go--unit" href="%s">أول وحدة جاهزة ←</a>' % fu["href"]
        cards.append(
            '<li><div class="hm-card%s">'
            '<div class="hm-card__top"><div><p class="hm-card__name">%s<span class="hm-card__en">%s</span></p></div>%s</div>'
            '<p class="hm-card__meta">%s</p>%s%s</div></li>'
            % (" hm-card--soon" if st == "soon" else "", s["name_ar"], s["name_en"], chip(st),
               " · ".join(meta), go, go_unit))

    todo = []
    grouped = {}
    order = []
    for s in STAGES:
        for b in s["books"]:
            st = book_state(b)
            if st == "ready":
                continue
            if not b["page"]:
                continue
            key = (b["name"], b["name_ar"])
            if key not in grouped:
                grouped[key] = {"partial": [], "empty": []}
                order.append(key)
            if b["total"] and b["built"]:
                grouped[key]["partial"].append("%s (%d من %d وحدة)" % (s["name_ar"], b["built"], b["total"]))
            else:
                grouped[key]["empty"].append(s["name_ar"])
    for key in order:
        g = grouped[key]
        bits = []
        if g["partial"]:
            bits.append("شغال: " + "، ".join(g["partial"]))
        if g["empty"]:
            bits.append("لا توجد وحدات بعد في: " + "، ".join(g["empty"]))
        todo.append('<li><b>%s</b><span>%s</span></li>' % (esc(key[0]), " · ".join(bits)))

    body = """<section class="hm-hero">
<p class="hm-kicker">منصة أكاديمية سينا للغات</p>
<h1 class="hm-h1">كل الوحدات الجاهزة، على بعد ضغطة</h1>
<p class="hm-lead">من كي جي 1 حتى تالتة إعدادي: كل وحدة فيها كلمات بالصور والصوت، وشرح للجرامر، وتدريبات. ما هو جاهز مفتوح الآن، وما زال قيد الإعداد مكتوب عليه.</p>
<div class="hm-stats">
<div class="hm-stat"><b>%(units)d</b><span>وحدة جاهزة للفتح</span></div>
<div class="hm-stat"><b>%(games)d</b><span>صفحة ألعاب على الكلمات</span></div>
<div class="hm-stat"><b>%(withpic)d</b><span>كلمة بصورة</span></div>
<div class="hm-stat"><b>%(stages)d</b><span>مرحلة دراسية</span></div>
</div>
<div class="hm-cta"><a class="hm-btn" href="#stages">اختر المرحلة</a><a class="hm-btn hm-btn--ghost" href="placement/index.html">اختبار تحديد المستوى</a></div>
</section>

<section class="hm-sec" id="stages">
<h2 class="hm-h2">المراحل</h2>
<p class="hm-sub">كل مرحلة مكتوب بجانبها ما فيها فعلاً: عدد الوحدات الجاهزة، والكتب التي ما زالت قيد الإعداد.</p>
<ul class="hm-grid">
%(cards)s
</ul>
</section>

<section class="hm-sec" id="building">
<h2 class="hm-h2">ما زال قيد الإعداد</h2>
<p class="hm-sub">لا شيء هنا يوعد بما ليس موجوداً: هذه الكتب التي لم تكتمل وحداتها، وما أُنجز منها.</p>
<ul class="hm-todo">
%(todo)s
</ul>
<p class="hm-note">تُضاف الوحدات واحدة بعد الأخرى، وهذه الصفحة تُحدَّث من الموقع نفسه.</p>
</section>

<section class="hm-sec">
<h2 class="hm-h2">أقسام أخرى على المنصة</h2>
<p class="hm-sub">كورسات المستويات والجرامر، واختبار المستوى، وألعاب عربية للفصل.</p>
<div class="hm-cta"><a class="hm-btn hm-btn--ghost" href="courses/index.html">الكورسات</a><a class="hm-btn hm-btn--ghost" href="games/Tug-of-War.html">شد الحبل</a><a class="hm-btn hm-btn--ghost" href="games/XO.html">إكس أو</a></div>
</section>""" % {"units": c["units"], "games": c["games"], "withpic": c["withpic"],
                 "stages": c["stages"], "cards": "\n".join(cards), "todo": "\n".join(todo)}

    out = shell("المنصة · أكاديمية سينا للغات",
                "منصة أكاديمية سينا للغات: كل مرحلة وكل كتاب وكل وحدة جاهزة على المنصة.",
                "", "brand", body, "index.html")
    open(full("index.html"), "w", encoding="utf-8").write(out)
    return c


# ---------------------------------------------------------------- stage page
def build_stage(s):
    root = "../"
    blocks = []
    for b in s["books"]:
        st = book_state(b)
        head = ('<div class="hm-book__head"><h3 class="hm-book__name">%s</h3>'
                '<span class="hm-book__kind">%s</span>%s'
                '<p class="hm-book__count">%s</p></div>'
                % (esc(b["name"]), b["kind"], chip(st), count_text(b)))
        link = ""
        if b["page"] and b["built"]:
            link = '<p class="hm-book__link"><a href="%s%s">صفحة الكتاب كاملة ←</a></p>' % (root, b["page"])
        if st == "soon":
            link += '<p class="hm-book__note">لا توجد وحدات لهذا الكتاب على المنصة بعد.</p>'
        pics = manifest_pics(b.get("slug"))
        if pics and pics[2]:
            full_units, some_units, total_units = pics
            if full_units == total_units:
                note = "الصور مكتملة في كل وحدات الكتاب."
            elif full_units:
                note = "الصور مكتملة في %d من %d وحدة، وبدأت في %d." % (full_units, total_units, some_units)
            elif some_units:
                note = "بدأت الصور في %d من %d وحدة، ولا توجد وحدة مكتملة بعد." % (some_units, total_units)
            else:
                note = "لا توجد صور لهذا الكتاب بعد."
            link += '<p class="hm-book__note">%s</p>' % note

        if b.get("grouped"):
            groups = []
            for lvl in (1, 2, 3, 4, 5):
                us = [u for u in b["units"] if u["level"] == lvl]
                if not us:
                    continue
                items = []
                for u in us:
                    if u["ok"]:
                        items.append('<li><a class="hm-unit" href="%s%s" aria-label="المستوى %d، %s"><b>%s</b></a></li>'
                                     % (root, u["href"], lvl, u["label"], u["label"]))
                    else:
                        items.append('<li><span class="hm-unit hm-unit--soon"><b>%s</b></span></li>' % u["label"])
                groups.append('<div class="hm-lev"><div class="hm-lev__head"><p class="hm-lev__name">المستوى %d</p>'
                              '<a class="hm-lev__link" href="%skg1/phonics-world/level-%d/index.html">صفحة المستوى ←</a></div>'
                              '<ul class="hm-units hm-letters">%s</ul></div>'
                              % (lvl, root, lvl, "".join(items)))
            units_html = "".join(groups)
        else:
            items = []
            for u in b["units"]:
                if u["ok"]:
                    t = u["title"]
                    inner = '<b>وحدة %d</b>' % u["label"] if isinstance(u["label"], int) else '<b>%s</b>' % u["label"]
                    if t:
                        inner += '<span>%s</span>' % esc(t)
                    items.append('<li><a class="hm-unit" href="%s%s">%s</a></li>' % (root, u["href"], inner))
                else:
                    items.append('<li><span class="hm-unit hm-unit--soon"><b>وحدة %d</b><span>قيد الإعداد</span></span></li>' % u["label"])
            units_html = '<ul class="hm-units">%s</ul>' % "".join(items) if items else ""

        blocks.append('<section class="hm-book%s">%s%s%s</section>'
                      % (" hm-book--soon" if st == "soon" else "", head, link, units_html))

    if not s["books"]:
        blocks.append('<section class="hm-book hm-book--soon"><div class="hm-book__head">'
                      '<h3 class="hm-book__name">%s</h3>%s</div>'
                      '<p class="hm-book__link">لا توجد كتب لهذه المرحلة على المنصة بعد. عند إضافة الكتب ستظهر وحداتها هنا.</p></section>'
                      % (s["name_en"], chip("soon")))

    counts = units_phrase(s["built"]) + " جاهزة" if s["built"] else "لا توجد وحدات بعد"
    lead = ("%s. الكتب الموجودة في هذه المرحلة بالأسفل، وكل وحدة جاهزة تُفتح من هنا مباشرة." % counts) \
        if s["built"] else "لا توجد وحدات لهذه المرحلة على المنصة بعد."
    body = """<a class="ph-back" href="../index.html">كل المراحل ←</a>
<section class="hm-hero">
<p class="hm-kicker">%(en)s</p>
<h1 class="hm-h1">%(ar)s</h1>
<p class="hm-sub" style="margin:10px 0 0">%(chip)s</p>
<p class="hm-lead">%(lead)s</p>
</section>
%(blocks)s""" % {"en": s["name_en"], "ar": s["name_ar"], "chip": chip(s["state"]),
                 "lead": lead, "blocks": "\n".join(blocks)}

    out = shell("%s · أكاديمية سينا للغات" % s["name_ar"],
                "%s على منصة أكاديمية سينا للغات: الكتب والوحدات الجاهزة." % s["name_ar"],
                root, s["attr"], body, s["slug"] + "/index.html")
    open(full(s["page"]), "w", encoding="utf-8").write(out)


def main():
    build_stages()
    c = build_index()
    for s in STAGES:
        build_stage(s)
    print("homepage: %(units)d units, %(games)d game pages, %(withpic)d words with pictures, "
          "%(ready_stages)d of %(stages)d stages fully ready" % c)
    for s in STAGES:
        print("  %-10s %-8s %3d/%-3d units" % (s["slug"], s["state"], s["built"], s["total"]))


if __name__ == "__main__":
    main()
