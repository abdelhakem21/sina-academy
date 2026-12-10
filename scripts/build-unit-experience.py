#!/usr/bin/env python3
"""Build the kid-friendly unit experience pages from the course data.

Usage:
  python3 scripts/build-unit-experience.py                 # every Oxford Discover level
  python3 scripts/build-unit-experience.py --level 1       # one level
  python3 scripts/build-unit-experience.py --level 1 --unit 1

One page per unit at courses/oxford-discover/l<N>/unit-MM/index.html
Reads data/oxford-discover/level-<N>.json and the word pictures in
assets/vocab/oxford-discover-<N>/unit-MM/.
"""
import argparse
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COURSE = "oxford-discover"
COURSE_LABEL = "Oxford Discover"

# Arabic unit titles for Oxford Discover 1 (book titles in Arabic).
AR_TITLES_1 = {
    1: "العائلة والأصدقاء", 2: "صديق إليوت الجديد", 3: "مَن في الشجرة؟",
    4: "هيا نصنع الألوان!", 5: "بيوت الحيوانات", 6: "صديقي أناك",
    7: "الفصول الأربعة", 8: "فصول شجرة التفاح عند أرنولد", 9: "العمل مع الأعداد",
    10: "شوربة الحجر", 11: "المزارع والقبعة", 12: "ما نريده وما نحتاجه",
    13: "أين بيتك؟", 14: "فأر المدينة وفأر الريف", 15: "آلات الإيقاع",
    16: "هيا نصنع الموسيقى!", 17: "الأشياء الحية وغير الحية", 18: "رجل الزنجبيل",
}


ICONS = {
    "book": '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#b0721a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/></svg>',
    "ear": '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1f8f86" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 2.6-1.6 3.6-2.7 4.7-1 1-1.3 1.5-1.3 3.3a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 1 1 4 0c0 1.2-1 1.6-1 3"/></svg>',
    "bulb": '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2f6fa8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.8.5 1.3V17h6v-1.8c0-.5.1-1 .5-1.3A6 6 0 0 0 12 3z"/><path d="M9.5 20h5"/></svg>',
    "dice": '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#4a8b2a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="#4a8b2a" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="#4a8b2a" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="#4a8b2a" stroke="none"/></svg>',
    "pencil": '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#c2410c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 9.5-9.5a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14.5 6.5l3 3"/><path d="M4 20h6"/></svg>',
    "cup": '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#6b4fb0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v4a4 4 0 0 1-8 0z"/><path d="M8 5H5v2a3 3 0 0 0 3 3"/><path d="M16 5h3v2a3 3 0 0 1-3 3"/><path d="M12 12v4"/><path d="M9 20h6"/></svg>',
}

SUBJECT_ICONS = {
    "life": '<path d="M5 19c0-8 6-13 14-13 0 8-5 14-13 14"/><path d="M5 19c2-4.5 5.5-8 10-10"/>',
    "earth": '<circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17"/><path d="M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    "history": '<path d="M4 20h16"/><path d="M6 20V9M10 20V9M14 20V9M18 20V9"/><path d="M4 9l8-5 8 5z"/>',
    "people": '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15 13.6c2.8-.4 5.5 1.7 5.5 5.4"/>',
    "flask": '<path d="M9 3h6"/><path d="M10 3v5.5L5.5 17A2.6 2.6 0 0 0 7.8 21h8.4a2.6 2.6 0 0 0 2.3-4L14 8.5V3"/><path d="M7.5 14h9"/>',
    "palette": '<path d="M12 3a9 9 0 0 0 0 18c1.7 0 2.2-1.1 1.6-2.3-.7-1.4.3-2.7 1.8-2.7H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/>',
    "pin": '<path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    "gear": '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
    "shapes": '<circle cx="8" cy="8" r="4"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M8 13l4.5 8h-9z"/>',
    "note": '<circle cx="7" cy="17.5" r="2.8"/><circle cx="17.5" cy="15.5" r="2.8"/><path d="M9.8 17.5V7l10.5-2.5v11"/>',
    "coins": '<ellipse cx="12" cy="7" rx="7" ry="3.2"/><path d="M5 7v5c0 1.8 3.1 3.2 7 3.2s7-1.4 7-3.2V7"/><path d="M5 12v5c0 1.8 3.1 3.2 7 3.2s7-1.4 7-3.2v-5"/>',
    "planet": '<circle cx="12" cy="12" r="6.5"/><ellipse cx="12" cy="12" rx="10.5" ry="4" transform="rotate(-22 12 12)"/>',
    "book": '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/>',
}

# subject prefix -> (icon, gradient start, gradient end)
SUBJECT_STYLES = [
    ("life science", ("life", "#8ed36f", "#2f9e5f")),
    ("earth science", ("earth", "#78cdf5", "#1d7fb8")),
    ("astronomy", ("planet", "#9aa9ff", "#2f3fa8")),
    ("physical science", ("flask", "#a99bff", "#5b46c9")),
    ("social studies: history", ("history", "#ffc46b", "#df8a1c")),
    ("social studies: geography", ("pin", "#ffc46b", "#d9821a")),
    ("social studies: economics", ("coins", "#ffd27a", "#c98515")),
    ("social studies: technology", ("gear", "#ffc46b", "#b97812")),
    ("social studies", ("people", "#ffc46b", "#e08a1e")),
    ("art", ("palette", "#ffa9c9", "#d64a86")),
    ("music", ("note", "#ff9f8c", "#d94f3d")),
    ("math", ("shapes", "#c8a6ff", "#7b46c9")),
    ("science", ("flask", "#88e3d6", "#199a8e")),
]


def subject_style(subject):
    key = (subject or "").strip().lower()
    for prefix, style in SUBJECT_STYLES:
        if key.startswith(prefix):
            return style
    return ("book", "#a9bccf", "#3a5a7a")


def cover_html(subject, unit_no, title):
    """A generated cover card for units that have no word pictures."""
    icon, c1, c2 = subject_style(subject)
    gid = f"ucg{unit_no}"
    label = esc(subject or "")
    return (
        f'<div class="ucover" role="img" aria-label="{esc(title)}">'
        f'<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">'
        f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>'
        f'<rect width="400" height="300" rx="30" fill="url(#{gid})"/>'
        f'<circle cx="336" cy="54" r="96" fill="#fff" opacity=".13"/>'
        f'<circle cx="46" cy="282" r="78" fill="#fff" opacity=".10"/>'
        f'<g transform="translate(30,26) scale(3)" fill="none" stroke="#fff" stroke-width="1.7" '
        f'stroke-linecap="round" stroke-linejoin="round" opacity=".96">{SUBJECT_ICONS[icon]}</g>'
        f'<text x="374" y="290" text-anchor="end" font-family="Baloo 2, Nunito, sans-serif" '
        f'font-size="132" font-weight="800" fill="#fff" opacity=".30">{unit_no}</text>'
        f'<text x="30" y="262" font-family="Nunito,sans-serif" font-size="19" font-weight="800" '
        f'fill="#fff" opacity=".92">{label}</text>'
        f'</svg></div>'
    )


SPEAKER_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M16 8a5 5 0 0 1 0 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'


def esc(s):
    return html.escape(str(s if s is not None else ""), quote=True)


LATIN_RUN = re.compile(r"[A-Za-z][A-Za-z0-9 \-'\u2019\.\/()]*")


def bidi_ar(text):
    """Arabic sentence that may quote English words: wrap Latin runs so bidi keeps them in place."""
    t = (text or "").replace("\u2068", "").replace("\u2069", "").replace("\u200e", "").replace("\u200f", "")
    out = []
    pos = 0
    for m in LATIN_RUN.finditer(t):
        out.append(esc(t[pos:m.start()]))
        run = m.group(0).rstrip()
        out.append('<bdi dir="ltr">' + esc(run) + "</bdi>")
        out.append(esc(m.group(0)[len(run):]))
        pos = m.end()
    out.append(esc(t[pos:]))
    return "".join(out)


def slug(word):
    s = str(word).lower().strip()
    s = re.sub(r"[’']", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def find_image(level, unit, word, img_dir_rel):
    d = os.path.join(ROOT, "assets", "vocab", f"{COURSE}-{level}", f"unit-{unit:02d}")
    if not os.path.isdir(d):
        return None
    cands = [slug(word), slug(word).replace("-", ""), str(word).lower().replace(" ", "")]
    for c in cands:
        p = os.path.join(d, c + ".webp")
        if os.path.isfile(p):
            return f"{img_dir_rel}{c}.webp"
    return None


def build_unit(level, unit, rel_root, img_rel_root, stage=""):
    up = f"courses/{COURSE}/l{level}/unit-{unit['unit']:02d}"
    img_dir_rel = f"{img_rel_root}assets/vocab/{COURSE}-{level}/unit-{unit['unit']:02d}/"

    words = []
    for w in unit.get("words", []):
        img = find_image(level, unit["unit"], w["word"], img_dir_rel)
        words.append({
            "word": w["word"],
            "ar": w.get("arabic", ""),
            "def": w.get("definition", ""),
            "ex": w.get("example", ""),
            "img": img,
        })
    more = [{"word": w["word"], "ar": w.get("arabic", "")} for w in unit.get("moreWords", [])]
    reading = [{"word": w["word"], "ar": w.get("arabic", "")} for w in unit.get("readingWords", [])]

    g = unit.get("grammar", {})
    bq = unit.get("bigQuestion", {}) or {}
    title = unit.get("title", "")
    title_ar = AR_TITLES_1.get(unit["unit"], "") if level == 1 else ""
    headline = bq.get("text") or title

    # grammar rule: three colour-coded cards when it is "pronoun + verb", otherwise plain rule chips
    rule = (g.get("rule") or "").strip()
    segs = [x.strip() for x in re.split(r"\u00b7|\u2022", rule) if x.strip()]
    PRONOUNS = {"i", "you", "he", "she", "it", "we", "they"}
    groups = []
    pronoun_rule = bool(segs)
    for seg in segs:
        parts = seg.rsplit(" ", 1)
        if len(parts) == 2 and len(parts[1]) <= 12:
            pron, verb = parts[0], parts[1]
        else:
            pron, verb = "", seg
        toks = [t.strip().lower() for t in re.split(r"[/,]", pron) if t.strip()]
        if not toks or not all(t in PRONOUNS for t in toks):
            pronoun_rule = False
            break
        for gr in groups:
            if gr[0] == verb:
                gr[1].append(pron)
                break
        else:
            groups.append([verb, [pron]])
    train_html = ""
    if pronoun_rule and len(groups) >= 2:
        cells = []
        for i, (verb, prons) in enumerate(groups[:3]):
            label = " / ".join([p for p in prons if p]) or "&nbsp;"
            cells.append(
                f'<div class="carriage carriage--{i+1}">'
                f'<div class="carriage__pron">{esc(label)}</div>'
                f'<div class="carriage__arrow">&#8594;</div>'
                f'<span class="carriage__verb">{esc(verb)}</span></div>'
            )
        train_html = '<div class="train">' + "".join(cells) + "</div>"
    elif segs:
        train_html = ('<div class="rulechips">' +
                      "".join(f"<span>{esc(x)}</span>" for x in segs) + "</div>")

    # example speech bubbles with a friendly face
    faces = [w["img"] for w in words if w["img"]][:3] or [None, None, None]
    bubbles = []
    for i, ex in enumerate((g.get("examples") or [])[:3]):
        face = faces[i % len(faces)]
        avatar = f'<img src="{face}" alt="">' if face else ""
        bubbles.append(
            f'<div class="bubble">{avatar}'
            f'<div class="bubble__txt" data-say="{esc(ex)}">{esc(ex)}</div></div>'
        )
    bubbles_html = '<div class="bubbles">' + "".join(bubbles) + "</div>" if bubbles else ""

    mistake = g.get("commonMistake") or {}
    watch_html = ""
    if mistake:
        watch_html = (
            '<div class="gramcard watch"><h3>Watch out!</h3>'
            '<p class="en">The mistake children make most in this unit.</p>'
            f'<p class="watch__row watch__no"><span>&#10007;</span><span data-say="{esc(mistake.get("wrong",""))}">{esc(mistake.get("wrong",""))}</span></p>'
            f'<p class="watch__row watch__ok"><span>&#10003;</span><span data-say="{esc(mistake.get("right",""))}">{esc(mistake.get("right",""))}</span></p>'
            f'<p class="en" style="margin:0"><b>Why:</b> {esc(mistake.get("why",""))}</p></div>'
        )

    has_pics = any(w["img"] for w in words)
    hero_pics = [w for w in words if w["img"]][:3]
    cover_rel = "assets/unit/od%d-u%02d-cover.png" % (level, unit["unit"])
    if os.path.exists(os.path.join(ROOT, cover_rel)):
        art = ('<figure class="hero__cover">'
               f'<img src="{rel_root}{cover_rel}" alt="{esc(title)} unit cover">'
               '</figure>')
    elif hero_pics:
        art = "".join(
            f'<div class="polaroid"><img src="{w["img"]}" alt="{esc(w["word"])}"><span>{esc(w["word"])}</span></div>'
            for w in hero_pics
        )
    else:
        art = cover_html(bq.get("subject", ""), unit["unit"], title)

    nxt = unit["unit"] + 1
    prev = unit["unit"] - 1
    nav_next = (f'<a href="../unit-{nxt:02d}/index.html">Next unit {nxt} &rarr;</a>' if nxt <= 18 else "")
    nav_prev = (f'<a href="../unit-{prev:02d}/index.html">&larr; Unit {prev}</a>' if prev >= 1 else "")

    data = {
        "course": COURSE, "level": level, "unit": unit["unit"], "title": title,
        "bigQuestion": bq, "grammar": g, "words": words,
        "moreWords": more, "readingWords": reading,
        "questions": unit.get("questions", []),
    }

    more_html = ""
    if more:
        more_html = (
            '<div class="minihead"><h3>More words in this unit</h3><span>%d</span></div>'
            '<div class="wordrow">%s</div>'
            % (len(more), "".join(
                f'<button type="button" class="wordchip" data-say="{esc(m["word"])}">'
                f'{esc(m["word"])} <span class="ar">{esc(m["ar"])}</span></button>' for m in more))
        )
    reading_html = ""
    if reading:
        reading_html = (
            '<div class="minihead"><h3>Words in the reading</h3><span>%d</span></div>'
            '<div class="wordrow">%s</div>'
            % (len(reading), "".join(
                f'<button type="button" class="wordchip" data-say="{esc(r["word"])}">'
                f'{esc(r["word"])} <span class="ar">{esc(r["ar"])}</span></button>' for r in reading))
        )

    bq_html = ""
    if bq.get("text"):
        bq_html = (
            '<div class="bq"><div class="bq__mark">?</div><div>'
            f'<p class="bq__h">Big Question {esc(bq.get("number",""))} &middot; {esc(bq.get("subject",""))}</p>'
            f'<p class="bq__q">{esc(bq["text"])}</p></div></div>'
        )

    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} &middot; Unit {unit['unit']} &middot; {COURSE_LABEL} {level} &middot; Sina Language Academy</title>
<meta name="description" content="{esc(title)} - {COURSE_LABEL} {level} Unit {unit['unit']}. Words with pictures, a listening game, grammar, a pairs game and a quiz.">
<meta name="theme-color" content="#012351">
<link rel="stylesheet" href="{rel_root}assets/unit/unit.css?v=3">
</head>
<body class="unit">
<a class="skip" href="#words">Skip to the lesson</a>
<header class="top">
  <div class="top__in">
    <a class="brand" href="{rel_root}index.html">
      <img src="{rel_root}assets/brand/logo.jpg" alt="Sina Language Academy">
      <span><b>Sina Language Academy</b><em>{COURSE_LABEL} {level} &middot; {esc(stage)}</em></span>
    </a>
    <nav class="topnav" aria-label="Site">
      <a href="{rel_root}index.html">Stages</a>
      <a href="{rel_root}courses/index.html">Courses</a>
      <a href="{rel_root}placement/index.html">Placement test</a>
      <a href="{rel_root}about.html">About the teacher</a>
      <a href="{rel_root}teacher/index.html">Teacher</a>
      <a href="{rel_root}support.html">Support</a>
    </nav>
    <div class="u-acc" style="display:flex;gap:6px;margin-left:10px">
      <button type="button" data-acc="US" class="u-btn u-btn--ghost u-btn--sm" style="padding:6px 12px;font-size:.8rem">US voice</button>
      <button type="button" data-acc="UK" class="u-btn u-btn--ghost u-btn--sm" style="padding:6px 12px;font-size:.8rem">UK voice</button>
    </div>
  </div>
</header>

<section class="hero">
  <div class="hero__in">
    <div>
      <p class="eyebrow">Unit {unit['unit']} &middot; {esc(g.get('point',''))}</p>
      <h1>{esc(headline)}</h1>
      <p class="hero__unit">{esc(title)}</p>
      {f'<p class="hero__ar ar">{esc(title_ar)}</p>' if title_ar else ''}
      <p class="mission"><span>Your mission</span> Play 6 stops and collect all 6 stickers.</p>
      <div class="hero__cta">
        <a class="u-btn u-btn--gold u-btn--big" href="#words">Let&rsquo;s play!</a>
      </div>
    </div>
    <div class="hero__art">{art}</div>
  </div>
</section>

<nav class="path" aria-label="Unit path">
  <p class="path__say ar">وصلت لفين في المغامرة؟</p>
  <div class="path__in">
    <a class="stop" data-stop="words" href="#words"><span class="stop__n">{ICONS['book']}</span><span class="stop__t">Words</span></a>
    <span class="path__line"></span>
    <a class="stop" data-stop="listen" href="#listen"><span class="stop__n">{ICONS['ear']}</span><span class="stop__t">Listen</span></a>
    <span class="path__line"></span>
    <a class="stop" data-stop="grammar" href="#grammar"><span class="stop__n">{ICONS['bulb']}</span><span class="stop__t">Grammar</span></a>
    <span class="path__line"></span>
    <a class="stop" data-stop="pairs" href="#pairs"><span class="stop__n">{ICONS['dice']}</span><span class="stop__t">Pairs</span></a>
    <span class="path__line"></span>
    <a class="stop" data-stop="spell" href="#spell"><span class="stop__n">{ICONS['pencil']}</span><span class="stop__t">Spell</span></a>
    <span class="path__line"></span>
    <a class="stop" data-stop="quiz" href="#quiz"><span class="stop__n">{ICONS['cup']}</span><span class="stop__t">Quiz</span></a>
    <span class="stars-mini"><b id="starCount">0/6</b></span>
  </div>
</nav>

<main class="wrap">
  {bq_html}

  <section class="sec sec--words" id="words">
    <div class="sec__head">
      <div class="sec__ico">{ICONS["book"]}</div>
      <div>
        <p class="sec__label">Stop 1</p>
        <h2 class="sec__title">Meet the words</h2>
        <p class="sec__sub">Tap a card to hear it, tap again to see what it means.</p>
      </div>
    </div>
    <div class="wgrid" id="wgrid"></div>
    {more_html}
    {reading_html}
  </section>

  <section class="sec sec--listen" id="listen">
    <div class="sec__head">
      <div class="sec__ico">{ICONS["ear"]}</div>
      <div>
        <p class="sec__label">Stop 2</p>
        <h2 class="sec__title">Listen and find</h2>
        <p class="sec__sub">Listen to the word, then tap it.</p>
      </div>
    </div>
    <div class="game">
      <div class="game__bar">
        <span class="pill" id="lcount">0 right</span>
        <div class="prog"><i id="lprog"></i></div>
      </div>
      <div class="listen__prompt">
        <button class="listen__play" id="lplay" type="button" aria-label="Play the word">{SPEAKER_SVG}</button>
        <p class="listen__q" id="lq">Tap the picture you hear</p>
      </div>
      <div class="pickgrid" id="pickgrid"></div>
      <p class="fb" id="lfb" aria-live="polite"></p>
    </div>
  </section>

  <section class="sec sec--gram" id="grammar">
    <div class="sec__head">
      <div class="sec__ico">{ICONS["bulb"]}</div>
      <div>
        <p class="sec__label">Stop 3</p>
        <h2 class="sec__title">{esc(g.get('point','Grammar'))}</h2>
        <p class="sec__sub">Look, listen, then try it yourself.</p>
      </div>
    </div>
    <div class="gramcard">
      <p class="en" data-say="{esc(g.get('explanation',''))}">{esc(g.get('explanation',''))}</p>
      {f'<p class="arline ar">{bidi_ar(g.get("explanationAr",""))}</p>' if g.get('explanationAr') else ''}
      {train_html}
    </div>
    {f'<div class="gramcard"><h3>Say it with the picture</h3>{bubbles_html}</div>' if bubbles_html else ''}
    {watch_html}
    <div class="gapq" id="gapq">
      <h3 style="margin:0 0 2px;color:#012351">Fill the gap</h3>
      <p style="margin:0 0 6px;color:#5c6b7d;font-size:.95rem">Choose the word that fits the sentence.</p>
      <div class="game__bar"><span class="pill" id="gapcount">1 of 4</span></div>
      <p class="gapq__sent" id="gapsent"></p>
      <div class="gapq__opts" id="gapopts"></div>
      <p class="fb" id="gapfb" aria-live="polite"></p>
    </div>
  </section>

  <section class="sec sec--pairs" id="pairs">
    <div class="sec__head">
      <div class="sec__ico">{ICONS["dice"]}</div>
      <div>
        <p class="sec__label">Stop 4</p>
        <h2 class="sec__title">{'Picture pairs' if has_pics else 'Word pairs'}</h2>
        <p class="sec__sub">{'Turn two cards. Match each picture with its word.' if has_pics else 'Turn two cards. Match each word with its Arabic meaning.'}</p>
      </div>
    </div>
    <div class="game">
      <div class="game__bar">
        <span class="pill">Moves <b id="pmoves">0</b></span>
        <span class="pill">Pairs <b id="pfound">0 / 8</b></span>
      </div>
      <div class="pairs" id="pairgrid"></div>
      <div class="qend" id="pwin" hidden style="display:none"><p class="qend__big" id="pwinmsg"></p>
        <button class="u-btn u-btn--gold u-btn--sm" id="pairs-again" type="button">Play again</button></div>
    </div>
  </section>

  <section class="sec sec--spell" id="spell">
    <div class="sec__head">
      <div class="sec__ico">{ICONS["pencil"]}</div>
      <div>
        <p class="sec__label">Stop 5</p>
        <h2 class="sec__title">Build the word</h2>
        <p class="sec__sub">Listen to the word, then tap its letters in the right order.</p>
      </div>
    </div>
    <div class="game">
      <div class="game__bar">
        <span class="pill" id="spcount">1 of 4</span>
        <div class="prog"><i id="spprog"></i></div>
      </div>
      <div class="listen__prompt">
        <button class="listen__play" id="spplay" type="button" aria-label="Play the word">{SPEAKER_SVG}</button>
        <p class="listen__q" id="spq">Tap the letters you hear</p>
      </div>
      <div class="spell__slots" id="spslots" aria-live="polite"></div>
      <div class="spell__tiles" id="sptiles"></div>
      <p class="fb" id="spfb" aria-live="polite"></p>
    </div>
  </section>

  <section class="sec sec--quiz" id="quiz">
    <div class="sec__head">
      <div class="sec__ico">{ICONS["cup"]}</div>
      <div>
        <p class="sec__label">Stop 6</p>
        <h2 class="sec__title">Show what you know</h2>
        <p class="sec__sub">{len(unit.get('questions', []))} questions on this unit. You see the answer straight away.</p>
      </div>
    </div>
    <div class="quiz">
      <div id="quizbody">
        <div class="qhead"><span class="qnum" id="qnum">Question 1</span><div class="prog"><i id="qprog"></i></div></div>
        <p class="qtext" id="qtext"></p>
        <div class="qopts" id="qopts"></div>
        <p class="qwhy" id="qwhy"></p>
        <div class="qnext" id="qnext"><button class="u-btn u-btn--gold u-btn--sm" type="button">Next question</button></div>
      </div>
      <div class="qend" id="qend">
        <div class="qend__stars" id="qendstars"></div>
        <p class="qend__big" id="qendbig"></p>
        <p class="qend__msg" id="qendmsg"></p>
        <button class="u-btn u-btn--gold u-btn--sm" id="qagain" type="button">Play again</button>
      </div>
    </div>
  </section>

  <div class="finish">
    <div>
      <h2>You finished Unit {unit['unit']}</h2>
      <p id="finishMsg">Tap through the six stops to fill your stars.</p>
    </div>
    <div class="album" id="album" aria-label="Sticker album"></div>
  </div>
  <p class="badge" id="finishBadge" hidden>English Explorer badge unlocked</p>

  <nav class="nextunit">{nav_prev}{nav_next}</nav>

  <p class="foot">Pictures and words from the academy's {COURSE_LABEL} {level} course data.<br>
    <a href="../../level-{level}.html">&larr; {COURSE_LABEL} {level} &middot; all units</a></p>
</main>

<script type="application/json" id="unit-data">{json.dumps(data, ensure_ascii=False)}</script>
<script src="{rel_root}assets/unit/unit.js?v=3" defer></script>
</body>
</html>
"""
    out_dir = os.path.join(ROOT, up)
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(page)
    return up


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--level", type=int, action="append")
    ap.add_argument("--unit", type=int)
    args = ap.parse_args()
    levels = args.level or [1, 2, 3, 4, 5, 6]
    total = 0
    for L in levels:
        path = os.path.join(ROOT, "data", COURSE, f"level-{L}.json")
        if not os.path.isfile(path):
            print(f"skip level {L}: no data file")
            continue
        with open(path, encoding="utf-8") as fh:
            book = json.load(fh)
        for u in book["units"]:
            if args.unit and u["unit"] != args.unit:
                continue
            out = build_unit(L, u, "../../../../", "../../../../", book.get("stage",""))
            total += 1
            print("wrote", out)
    print("units written:", total)


if __name__ == "__main__":
    main()
