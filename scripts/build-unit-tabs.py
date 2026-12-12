#!/usr/bin/env python3
"""Build the three-tab unit pages (Vocabulary, Grammar, Games) from a course data file.

Shape follows the Oxford Discover prototype: courses/oxford-discover/l1/unit-01/.
Pictures are OpenMoji colour SVGs (CC BY-SA 4.0), fetched once into assets/od/<book>/u<N>/.

  python3 scripts/build-unit-tabs.py --data data/power-up/level-2.json --unit 1 \
      --out primary-2/power-up/unit-1 --level-href ../index.html \
      --course "Power Up" --stage "Primary 2" --img assets/od/pu2/u1 --title-ar "يوم في المزرعة"
"""
import argparse
import json
import os
import re
import unicodedata
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OPENMOJI_JSON = "/tmp/openmoji.json"
OPENMOJI_SVG = "https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/color/svg/%s.svg"


def slug(word):
    s = unicodedata.normalize("NFKD", word).encode("ascii", "ignore").decode()
    s = re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-")
    return s.lower()


def bidi(text):
    """Keep Arabic lines from scrambling: the data already isolates English tokens
    with U+2068/U+2069; anything without them gets Latin runs wrapped in <bdi>."""
    if not text:
        return ""
    if "\u2068" in text or "\u2066" in text:
        return re.sub(r"\u2069([.,!?;:\u060c\u061b])", lambda m: m.group(1) + "\u2069", text)
    parts = re.split(r"([A-Za-z0-9][A-Za-z0-9'’\-./ ]*)", text)
    out = []
    for p in parts:
        if p and re.match(r"[A-Za-z0-9]", p):
            out.append("<bdi>%s</bdi>" % p.strip())
        else:
            out.append(p)
    return "".join(out)


def esc(text):
    return (text or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def load_emoji():
    if not os.path.exists(OPENMOJI_JSON):
        urllib.request.urlretrieve(
            "https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/data/openmoji.json",
            OPENMOJI_JSON)
    return json.load(open(OPENMOJI_JSON, encoding="utf-8"))


MANUAL = {
    "mountain": "26F0", "lake": "1F30A", "forest": "1F333", "river": "1F309", "ground": "1F7EB",
    "grass": "1F33F", "leaf": "1F342", "leaves": "1F343", "field": "1F33E", "tractor": "1F69C",
    "rock": "1FAA8", "towel": "1F9FB", "toothbrush": "1FAA5", "house": "1F3E0", "tent": "26FA",
    "sleep": "1F634", "bedtime": "1F319", "evening": "1F307", "family": "1F46A",
    "leaves": "1F343", "wake up": "23F0", "get up": "1F6CF", "have a shower": "1F6BF",
    "get dressed": "1F455", "toothpaste": "1FAA5", "have breakfast": "1F373",
    "parents": "1F46A", "backyard": "1F3E1", "apartment": "1F3E2", "grandparents": "1F474",
    "chore": "1F9F9", "uncle": "1F468", "cousin": "1F9D1", "pajamas": "1F6CC",
    "aunt": "1F469", "son": "1F466", "daughter": "1F467", "brother": "1F466", "sister": "1F467",
}


def pick_emoji(word, emoji):
    w = word.lower().strip()
    base = re.split(r"[ ,/]", w)[0]
    best, score = None, 0
    for e in emoji:
        ann = e["annotation"].lower()
        tags = (e.get("tags") or "").lower()
        s = 0
        if ann == w:
            s = 6
        elif ann == base:
            s = 5
        elif w in ann.split():
            s = 4
        elif base and base in ann.split():
            s = 3
        elif w and w in tags:
            s = 2
        elif base and base in tags:
            s = 1
        if s > score:
            best, score = e, s
    return best if score >= 2 else None


def ensure_images(words, imgdir, emoji, book_slug="", unit=1):
    """An OpenMoji file is a fallback only: a word that already has its academy
    picture in assets/vocab/<book>/unit-NN gets nothing fetched for it."""
    outdir = os.path.join(ROOT, imgdir)
    os.makedirs(outdir, exist_ok=True)
    made, missing = 0, []
    for w in words:
        if book_slug and os.path.exists(os.path.join(
                ROOT, "assets/vocab/%s/unit-%02d/%s.webp" % (book_slug, unit, slug(w)))):
            continue
        target = os.path.join(outdir, slug(w) + ".svg")
        if os.path.exists(target):
            continue
        e = pick_emoji(w, emoji)
        code = MANUAL.get(w.lower()) or (e["hexcode"] if e else None)
        if not code:
            missing.append(w)
            continue
        url = OPENMOJI_SVG % code
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                data = r.read()
            open(target, "wb").write(data)
            made += 1
        except Exception:
            missing.append(w)
    return made, missing


def picture(word, imgdir, book_slug, unit):
    """The unit's own set wins: assets/vocab/<book-slug>/unit-NN/<word-slug>.webp, then
    the shared library assets/vocab/words/<word-slug>.webp, which is how one drawing
    serves every unit and book that needs the same word. Falls back to an OpenMoji
    file already in the repo, never fetches anything."""
    if book_slug:
        rel = "assets/vocab/%s/unit-%02d/%s.webp" % (book_slug, unit, slug(word))
        if os.path.exists(os.path.join(ROOT, rel)):
            return rel
        rel = "assets/vocab/words/%s.webp" % slug(word)
        if os.path.exists(os.path.join(ROOT, rel)):
            return rel
    rel = "%s/%s.svg" % (imgdir, slug(word))
    if os.path.exists(os.path.join(ROOT, rel)):
        return rel
    return None


OPENMOJI_CREDIT = '<a href="https://openmoji.org/" target="_blank" rel="noopener">OpenMoji</a> (CC BY-SA 4.0)'


def picture_sources(entries, imgdir, book_slug, unit):
    """Which picture sets this page actually shows: the academy's own
    illustrations, the OpenMoji fallback, or both."""
    seen = set()
    for w in entries:
        rel = picture(w, imgdir, book_slug, unit)
        if rel:
            seen.add("academy" if rel.startswith("assets/vocab/") else "openmoji")
    return seen


def credit(seen):
    """A credit line for the sources the page really uses, never a blanket one."""
    if seen == {"academy"}:
        return "Pictures: the academy&rsquo;s own illustrations. "
    if seen == {"openmoji"}:
        return "Pictures: %s. " % OPENMOJI_CREDIT
    if seen == {"academy", "openmoji"}:
        return ("Pictures: the academy&rsquo;s own illustrations, and %s for the words the set does not cover. "
                % OPENMOJI_CREDIT)
    return ""


def load_alt(book_slug, unit):
    """The illustration agent writes a description per picture into the unit's
    alt-text.txt (word-slug | description). A picture that has one gets it as its
    alt; otherwise the word itself is the alt."""
    path = os.path.join(ROOT, "assets", "vocab", book_slug, "unit-%02d" % unit, "alt-text.txt")
    out = {}
    if os.path.exists(path):
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                if "|" in line:
                    k, v = line.split("|", 1)
                    if k.strip() and v.strip():
                        out[k.strip()] = v.strip()
    return out


SCENES_PATH = os.path.join(ROOT, "data", "grammar-scenes.json")


def load_scenes(book_slug, unit):
    """The 'Look and say' sentence belongs to the word it sits under: the word
    appears in the sentence. Written by hand in data/grammar-scenes.json, because
    a course data example sentence is about the grammar point, not about the
    picture beside it."""
    key = "%s:%d" % (book_slug, unit)
    try:
        with open(SCENES_PATH, encoding="utf-8") as fh:
            data = json.load(fh)
    except FileNotFoundError:
        raise SystemExit("data/grammar-scenes.json is missing")
    if key not in data:
        raise SystemExit("no grammar scenes for %s: add three to data/grammar-scenes.json, "
                         "one sentence per picture word" % key)
    for sc in data[key]:
        if sc["word"].lower() not in sc["sentence"].lower():
            raise SystemExit("%s: the sentence %r does not contain its word %r"
                             % (key, sc["sentence"], sc["word"]))
    return data[key]


def img_name(word):
    """games.js builds the file name from the word: spaces become hyphens."""
    return word.replace(" ", "-") + ".svg"


def hero(course, stage, unit, title, title_ar, words_n, gram_pill, unit_q=""):
    return """<div class="od-top">
  <img class="od-logo" src="%(root)sassets/brand/logo.jpg" alt="Sina Language Academy">
  <div class="od-school">Sina Language Academy<span>%(course)s &middot; %(stage)s</span></div>
</div>
<nav class="od-nav" aria-label="Main navigation"><a href="%(root)sindex.html">Stages</a><a href="%(root)skg1/index.html">KG1</a><a href="%(root)scourses/index.html">Courses</a><a href="%(root)splacement/index.html">Placement test</a><a href="%(root)sabout.html">About the teacher</a><a href="%(root)steacher/index.html">Teacher</a><a href="%(root)ssupport.html">Support</a></nav>
<header class="od-hero">
  <p class="od-kicker">%(course)s &middot; Unit %(unit)d</p>
  <h1 class="od-h1">%(title)s</h1>
%(unit_q)s  <p class="od-sub-ar od-ar">%(title_ar)s</p>
  <div class="od-metarow"><span class="od-pill">%(words_n)d words</span><span class="od-pill">%(gram)s</span><span class="od-pill">Unit %(unit)d</span></div>
</header>
""" % dict(root="../../../", course=esc(course), stage=esc(stage), unit=unit, title=esc(title),
           title_ar=title_ar, words_n=words_n, gram=esc(gram_pill),
           unit_q=('  <p class="od-unitq">%s</p>\n' % esc(unit_q)) if unit_q else "")


def tabs(active, words_n, gram_short, games_href="games.html"):
    def t(key, href, label, num):
        cls = "od-tab od-tab--%s%s" % (key, " is-on" if key == active else "")
        return '<a class="%s" href="%s"><span class="od-dot"></span>%s<span class="od-tab__n">%s</span></a>' % (
            cls, href, label, num)
    return """<nav class="od-tabs" aria-label="Unit sections">
  %s
  %s
  %s
</nav>
""" % (t("vocab", "vocabulary.html", "Vocabulary", "%d" % words_n),
       t("gram", "grammar.html", "Grammar", gram_short),
       t("games", games_href, "Games", "five games"))


def card(w, imgdir, small=False, book_slug="", unit=1, alt=None):
    ar = bidi(w.get("arabic", ""))
    rel = picture(w["word"], imgdir, book_slug, unit)
    alt_text = (alt or {}).get(slug(w["word"])) or w["word"]
    pic = ('<div class="od-card__pic"><img src="../../../%s" alt="%s" loading="lazy"></div>'
           % (rel, esc(alt_text))) if rel else ""
    cls = "od-card od-card--sm" if small else "od-card"
    definition = "" if small else '<p class="od-card__ex">%s</p>' % esc(w.get("definition", ""))
    return """<article class="%s">
  <button class="od-say" type="button" data-say="%s" aria-label="Hear %s">&#9834;</button>
  %s
  <p class="od-card__word">%s</p>
  <p class="od-card__ar od-ar">%s</p>
  %s
</article>""" % (cls, esc(w["word"]), esc(w["word"]), pic, esc(w["word"]), ar, definition)


def quiz_block(heading, lead, questions):
    data = [{"q": esc(q["prompt"]), "c": [esc(o) for o in q["options"]], "a": q["answer"],
             "why": esc(q.get("reason", ""))} for q in questions]
    return """<section class="od-quiz" id="od-quiz">
  <h2 class="od-h2">%s</h2>
  <p class="od-lead">%s</p>
  <div id="od-quizbody">
    <div class="od-qbar"><span id="od-qcount">Question 1 of %d</span><span>%d questions</span></div>
    <div class="od-prog"><div class="od-prog__fill" id="od-progfill"></div></div>
    <p class="od-qtext" id="od-qtext"></p>
    <div class="od-answers" id="od-answers"></div>
    <div class="od-fb" id="od-fb"></div>
  </div>
  <div id="od-quizend" hidden><div class="od-score">
      <div class="od-stars" id="od-stars">☆☆☆</div>
      <p class="od-score__big" id="od-scorebig"></p>
      <p class="od-score__msg" id="od-scoremsg"></p>
      <button class="od-btn" id="od-again" type="button">Try again</button>
  </div></div>
  <script type="application/json" id="od-quiz-data">%s</script>
</section>""" % (heading, lead, len(data), len(data),
                 json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))


def page(title, desc, body, extra_js=""):
    return """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<link rel="stylesheet" href="../../../assets/od/od.css?v=7">
<script src="../../../assets/od/od.js?v=5" defer></script>
</head>
<body class="od">
<div class="od-wrap">
%s</div>
%s</body>
</html>
""" % (title, desc, body, extra_js)


STUB = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unit %(unit)d &middot; %(course)s &middot; Sina Language Academy</title>
<link rel="canonical" href="unit-%(unit)d/vocabulary.html">
<meta http-equiv="refresh" content="0; url=unit-%(unit)d/vocabulary.html">
<meta name="robots" content="noindex">
<style>body{font-family:system-ui,Segoe UI,Tahoma,sans-serif;background:#f5f8fc;color:#012351;margin:0;display:grid;place-items:center;min-height:100vh}a{color:#012351}</style>
</head>
<body>
<p>Unit %(unit)d has moved to its three pages. <a href="unit-%(unit)d/vocabulary.html">Open Unit %(unit)d</a>.</p>
<script>location.replace('unit-%(unit)d/vocabulary.html');</script>
</body>
</html>
"""


def write_stub(a):
    """Every old unit-N.html address keeps resolving: it redirects to the new tabs."""
    old = os.path.join(os.path.dirname(os.path.join(ROOT, a.out)), "unit-%d.html" % a.unit)
    open(old, "w", encoding="utf-8").write(STUB % {"unit": a.unit, "course": esc(a.course)})
    return os.path.relpath(old, ROOT)


def build(a):
    data = json.load(open(os.path.join(ROOT, a.data), encoding="utf-8"))
    unit = next(u for u in data["units"] if u["unit"] == a.unit)
    words = unit["words"]
    more = unit.get("moreWords") or []
    alt = load_alt(a.book_slug, a.unit)
    emoji = load_emoji()
    made, missing = ensure_images([w["word"] for w in words] + [w["word"] for w in more], a.img, emoji, a.book_slug, a.unit)
    gram = unit["grammar"]
    outdir = os.path.join(ROOT, a.out)
    os.makedirs(outdir, exist_ok=True)

    head = hero(a.course, a.stage, a.unit, unit["title"], bidi(a.title_ar), len(words), gram["point"],
                unit.get("unitQuestion") or "")
    head = head.replace('src="../../../assets', 'src="../../../assets')

    vocab_q = [q for q in unit["questions"] if q.get("skill") == "vocabulary"]
    gram_q = [q for q in unit["questions"] if q.get("skill") == "grammar"]
    while len(vocab_q) < 5 and len(unit["questions"]) > len(vocab_q):
        break

    # --- vocabulary
    b = [head, tabs("vocab", len(words), esc(gram["point"].split(":")[0]), a.games_href or "games.html")]
    b.append('<div class="od-sec"><span class="od-sec__label">Vocabulary</span><h2 class="od-sec__title">The words</h2>'
             '<span class="od-sec__count">%d words &middot; tap &#9834; to hear one</span></div>' % len(words))
    b.append('<section class="od-grid">%s</section>' % "".join(card(w, a.img, False, a.book_slug, a.unit, alt) for w in words))
    if more:
        b.append('<div class="od-sec" style="margin-top:40px"><span class="od-sec__label">Vocabulary</span>'
                 '<h2 class="od-sec__title">More words in the unit</h2>'
                 '<span class="od-sec__count">%d words</span></div>' % len(more))
        b.append('<section class="od-grid">%s</section>' % "".join(card(w, a.img, True, a.book_slug, a.unit, alt) for w in more))
    b.append('<div style="margin-top:36px">%s</div>' % quiz_block(
        "Check the words", "Five questions on this unit's words. You see the answer straight away.", vocab_q[:5]))
    b.append('<a class="od-next" href="grammar.html">Next: Grammar &rarr;</a>')
    b.append('<p class="od-foot">%sWords, sentences and questions from the academy&rsquo;s %s course data.<br>'
             '<a href="%s">&larr; %s &middot; all units</a></p>'
             % (credit(picture_sources([w["word"] for w in words] + [w["word"] for w in more],
                                       a.img, a.book_slug, a.unit)),
                esc(a.course), a.level_href, esc(a.course)))
    open(os.path.join(outdir, "vocabulary.html"), "w", encoding="utf-8").write(page(
        "Vocabulary &middot; Unit %d &middot; %s" % (a.unit, esc(a.course)),
        "%s Unit %d vocabulary with pictures, Arabic meanings and simple definitions." % (esc(a.course), a.unit),
        "".join(b)))

    # --- grammar
    unit_scenes = load_scenes(a.book_slug, a.unit)
    scenes = []
    pics = [{"word": sc["word"]} for sc in unit_scenes]
    for sc in unit_scenes:
        rel = picture(sc["word"], a.img, a.book_slug, a.unit)
        art = '<div class="od-scene__art"><img src="../../../%s" alt=""></div>' % rel if rel else ""
        scenes.append('<div class="od-scene">%s<div class="od-bubble">%s</div></div>' % (art, esc(sc["sentence"])))
    mistake = gram.get("commonMistake") or {}
    g = [head, tabs("gram", len(words), esc(gram["point"].split(":")[0]), a.games_href or "games.html")]
    g.append('<div class="od-sec od-sec--gram"><span class="od-sec__label">Grammar</span>'
             '<h2 class="od-sec__title">%s</h2><span class="od-sec__count">%s</span></div>'
             % (esc(gram["point"]), esc(gram.get("rule", ""))))
    g.append('<section class="od-panel"><p class="od-lead">%s</p>'
             '<p class="od-arline od-ar">%s</p></section>' % (esc(gram.get("explanation", "")),
                                                              bidi(gram.get("explanationAr", ""))))
    if scenes:
        g.append('<div class="od-sec od-sec--gram" style="margin-top:32px"><span class="od-sec__label">Grammar</span>'
                 '<h2 class="od-sec__title">Look and say</h2><span class="od-sec__count">read the sentence with the picture</span></div>')
        g.append('<section class="od-scenes">%s</section>' % "".join(scenes))
    if mistake:
        g.append('<section class="od-panel od-mistake"><h2 class="od-h2">Watch out</h2>'
                 '<p class="od-lead">The mistake children make most in this unit.</p>'
                 '<p class="od-wrong"><span>&#10007;</span> %s</p>'
                 '<p class="od-right"><span>&#10003;</span> %s</p>'
                 '<p class="od-lead" style="margin:0">%s</p></section>'
                 % (esc(mistake.get("wrong", "")), esc(mistake.get("right", "")), esc(mistake.get("why", ""))))
    sec = gram.get("secondary")
    if sec:
        g.append('<section class="od-panel" style="margin-top:24px"><h2 class="od-h2">%s</h2>'
                 '<p class="od-lead">%s</p></section>' % (esc(sec.get("point", "")), esc(sec.get("rule", ""))))
    g.append('<div style="margin-top:32px">%s</div>' % quiz_block(
        "Practice", "Four grammar questions on this unit. You see the answer straight away.", gram_q[:4]))
    g.append('<a class="od-next" href="vocabulary.html">&larr; Back to the words</a>')
    g.append('<p class="od-foot">%sWords, sentences and questions from the academy&rsquo;s %s course data.<br>'
             '<a href="%s">&larr; %s &middot; all units</a></p>'
             % (credit(picture_sources([p["word"] for p in pics], a.img, a.book_slug, a.unit)),
                esc(a.course), a.level_href, esc(a.course)))
    open(os.path.join(outdir, "grammar.html"), "w", encoding="utf-8").write(page(
        "Grammar &middot; Unit %d &middot; %s" % (a.unit, esc(a.course)),
        "%s Unit %d grammar: %s, explained in English and Arabic with practice." % (esc(a.course), a.unit, esc(gram["point"])),
        "".join(g)))

    # --- games: the games agent owns this tab; only build a pairs page when no games page was given
    if a.games_href:
        print("%s unit %d: games tab links to %s, no pairs page built, stub %s"
              % (a.out, a.unit, a.games_href, write_stub(a)))
        return
    pairs = words[:8]
    pairs_data = [{"w": w["word"], "ar": w.get("arabic", "")} for w in pairs]
    gm = [head, tabs("games", len(words), esc(gram["point"].split(":")[0]))]
    gm.append('<div class="od-sec od-sec--games"><span class="od-sec__label">Games</span>'
              '<h2 class="od-sec__title">Picture pairs</h2>'
              '<span class="od-sec__count">%d cards &middot; match the picture to the word</span></div>' % (len(pairs) * 2))
    gm.append('<section class="od-game"><p class="od-lead">Turn two cards over. If the picture and the word match, '
              'they stay open. Find all %d pairs.</p>'
              '<div class="od-gamebar"><span>Moves <b id="od-moves">0</b></span>'
              '<span>Pairs <b id="od-found">0 / %d</b></span></div>'
              '<div class="od-pairs" id="od-pairs" data-img="../../../%s/"></div>'
              '<div class="od-win" id="od-win" hidden><p id="od-winmsg"></p>'
              '<button class="od-btn" id="od-pairs-again" type="button">Play again</button></div>'
              '<script type="application/json" id="od-pairs-data">%s</script></section>'
              % (len(pairs), len(pairs), a.img, json.dumps(pairs_data, ensure_ascii=False).replace("</", "<\\/")))
    gm.append('<a class="od-next" href="vocabulary.html">&larr; Back to the words</a>')
    gm.append('<p class="od-foot">Pictures: <a href="https://openmoji.org/" target="_blank" rel="noopener">OpenMoji</a> '
              '(CC BY-SA 4.0). Words from the academy&rsquo;s %s course data.<br>'
              '<a href="%s">&larr; %s &middot; all units</a></p>' % (esc(a.course), a.level_href, esc(a.course)))
    open(os.path.join(outdir, "games.html"), "w", encoding="utf-8").write(page(
        "Games &middot; Unit %d &middot; %s" % (a.unit, esc(a.course)),
        "%s Unit %d games: a picture and word pairs game." % (esc(a.course), a.unit),
        "".join(gm), '<script src="../../../assets/od/games.js" defer></script>\n'))

    print("%s unit %d: %d words, %d more, %d images new, missing %s, stub %s"
          % (a.out, a.unit, len(words), len(more), made, missing, write_stub(a)))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--data", required=True)
    p.add_argument("--unit", type=int, required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--level-href", required=True)
    p.add_argument("--course", required=True)
    p.add_argument("--stage", required=True)
    p.add_argument("--img", required=True)
    p.add_argument("--title-ar", default="")
    p.add_argument("--book-slug", default="")
    p.add_argument("--games-href", default="")
    build(p.parse_args())
