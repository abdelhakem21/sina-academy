#!/usr/bin/env python3
"""Copy the shell and the typefaces into each page family's stylesheet. Idempotent.

Two sources, both under assets/site/:

    shell.css   the shell: topbar, canvas, cards, fields, buttons, registers
    type.css    the @font-face rules for IBM Plex Sans, IBM Plex Sans Arabic
                and Baloo 2, which live as woff2 files in assets/fonts/

Four stylesheets are loaded by pages that never load each other, and one of them
(assets/site.css) is also used by the single-file offline copy, which cannot
follow an @import. So both blocks are copied into each stylesheet instead of
imported, and this script is the only way they get there.

Each target gets its own relative path to assets/fonts, because the targets do
not all sit at the same depth: exam/exam.css is one level down inside exam/.
That prefix is the FONTS value in TARGETS, and the @FONTS@ placeholder in
type.css is what it replaces.

    scripts/build-shell.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "site", "shell.css")
TYPE = os.path.join(ROOT, "assets", "site", "type.css")

# (stylesheet, prefix that turns the bare filename into that file's own path)
TARGETS = [
    ("assets/site.css", "fonts"),              # stage, course, game, support, teacher, about
    ("assets/unit/unit.css", "../fonts"),      # the Oxford Discover unit experience
    ("assets/od/od.css", "../fonts"),          # the Ellevate and Power Up unit pages
    ("exam/exam.css", "../assets/fonts"),      # exam.css sits under exam/, so two levels up
]

# stylesheets that get the typefaces but not the shell: the student login keeps
# its own layout, it only takes the site's faces.
FONTS_ONLY = [
    ("students/styles.css", "../assets/fonts"),
]

START = ("/* ===== shell: generated from assets/site/shell.css by "
         "scripts/build-shell.py. Edit the source, then run the script. ===== */")
END = "/* ===== end shell ===== */"
FONTS_START = ("/* ===== fonts: generated from assets/site/type.css by "
               "scripts/build-shell.py. Edit the source, then run the script. ===== */")
FONTS_END = "/* ===== end fonts ===== */"


def block():
    return START + "\n" + open(SRC, encoding="utf-8").read().rstrip() + "\n" + END + "\n"


def fonts_block(prefix):
    body = open(TYPE, encoding="utf-8").read().rstrip().replace("@FONTS@", prefix)
    return FONTS_START + "\n" + body + "\n" + FONTS_END + "\n"


def main():
    for rel, prefix in FONTS_ONLY:
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            print("skip", rel)
            continue
        s = open(path, encoding="utf-8").read()
        head = s.split(FONTS_START)[0].rstrip() + "\n"
        s2 = head + "\n" + fonts_block(prefix)
        if s2 != s:
            open(path, "w", encoding="utf-8").write(s2)
            print("updated", rel)
        else:
            print("unchanged", rel)
    for rel, prefix in TARGETS:
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            print("skip", rel)
            continue
        s = open(path, encoding="utf-8").read()
        head = s
        if START in head:
            head = head.split(START)[0]
        if FONTS_START in head:
            head = head.split(FONTS_START)[0]
        head = head.rstrip() + "\n"
        if rel == "assets/unit/unit.css":
            # the old duplicated font files are replaced by assets/site/type.css
            head = head.replace('@import url("../od/fonts.css");\n', "")
        s2 = head + "\n" + fonts_block(prefix) + "\n" + block()
        if s2 != s:
            open(path, "w", encoding="utf-8").write(s2)
            print("updated", rel)
        else:
            print("unchanged", rel)


if __name__ == "__main__":
    main()
