#!/usr/bin/env python3
"""Copy the shell stylesheet into each page family's stylesheet. Idempotent.

The shell lives in one file, assets/site/shell.css. Four stylesheets are loaded
by pages that never load each other, and one of them (assets/site.css) is also
used by the single-file offline copy, which cannot follow an @import. So the
shell is copied to the end of each of them instead of imported, and this script
is the only way it gets there.

    scripts/build-shell.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "site", "shell.css")
TARGETS = [
    "assets/site.css",        # stage, course, game, support, teacher, about pages
    "assets/unit/unit.css",   # the Oxford Discover unit experience
    "assets/od/od.css",       # the Ellevate and Power Up unit pages
    "exam/exam.css",          # the placement test and the sample exam
]

START = ("/* ===== shell: generated from assets/site/shell.css by "
         "scripts/build-shell.py. Edit the source, then run the script. ===== */")
END = "/* ===== end shell ===== */"


def block():
    return START + "\n" + open(SRC, encoding="utf-8").read().rstrip() + "\n" + END + "\n"


def main():
    text = block()
    for rel in TARGETS:
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            print("skip", rel)
            continue
        s = open(path, encoding="utf-8").read()
        if START in s and END in s:
            head = s.split(START)[0].rstrip() + "\n"
            s2 = head + text
        else:
            s2 = s.rstrip() + "\n\n" + text
        if s2 != s:
            open(path, "w", encoding="utf-8").write(s2)
            print("updated", rel)
        else:
            print("unchanged", rel)


if __name__ == "__main__":
    main()
