#!/usr/bin/env python3
"""Add the saved-stars progress line to the Oxford Discover level pages.

Idempotent: running it again leaves the pages unchanged.
"""
import glob
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

STYLE = (
    '<style>'
    '.ph-ox-stars{margin-left:auto;font-size:1rem;letter-spacing:1px;color:#d99b1a;white-space:nowrap}'
    '.ph-ox-unit.is-done{border-color:#8bc34a;box-shadow:inset 0 0 0 3px #f1fbe9}'
    '.ph-ox-progress{margin:8px 0 0;font-weight:800;color:#2f8f4e}'
    '.ph-ox-progress:empty{display:none}'
    '</style>'
)
SCRIPT = '<script src="../../assets/unit/progress.js?v=2" defer></script>'
SUMMARY = '<p class="ph-ox-progress" data-progress-summary></p>'


def patch(path):
    with open(path, encoding="utf-8") as fh:
        src = fh.read()
    out = src
    if "ph-ox-stars" not in out:
        out = out.replace("</head>", STYLE + "\n</head>", 1)
    if "data-progress-summary" not in out:
        out = re.sub(r'(<div class="ph-head">.*?</div>)', lambda m: m.group(1) + SUMMARY, out, count=1, flags=re.S)
    out = re.sub(r'<script src="\.\./\.\./assets/unit/progress\.js\?v=\d+" defer></script>', SCRIPT, out)
    if "unit/progress.js" not in out:
        out = out.replace("</body>", SCRIPT + "\n</body>", 1)
    out = re.sub(r'<span class="ph-ox-unitlink ph-ox-unitlink--todo">.*?</span>', '', out)
    out = re.sub(r'<span class="ph-ox-slot">[^<]*to add[^<]*</span>', '', out)
    out = re.sub(r'<div class="ph-ox-slots">\s*</div>', '', out)
    if out != src:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(out)
        return True
    return False


def main():
    changed = 0
    for path in sorted(glob.glob(os.path.join(ROOT, "courses", "oxford-discover", "level-*.html"))):
        if patch(path):
            changed += 1
            print("patched", os.path.relpath(path, ROOT))
    print("pages changed:", changed)


if __name__ == "__main__":
    main()
