#!/usr/bin/env python3
"""Add the listen-button script to Ministry unit pages (idempotent).

Usage: python3 scripts/add-moe-say.py prep-2/hello/unit-1.html [more files...]
"""
import os, re, sys

TAG_RE = re.compile(r'<script src="([^"]*assets/nav\.js[^"]*)"')
SAY_RE = re.compile(r'<script src="[^"]*assets/moe/say\.js[^"]*"[^>]*></script>\s*')

def patch(path):
    s = open(path, encoding='utf-8').read()
    if 'assets/moe/say.js' in s:
        return 'already'
    m = TAG_RE.search(s)
    if not m:
        return 'no-nav-script'
    rel = os.path.relpath('assets/moe/say.js', os.path.dirname(path)).replace(os.sep, '/')
    tag = '<script src="%s?v=1" defer></script>' % rel
    s = s[:m.start()] + tag + s[m.start():]
    open(path, 'w', encoding='utf-8').write(s)
    return 'added'

if __name__ == '__main__':
    files = sys.argv[1:]
    if not files:
        files = [os.path.join(d, f) for d, _, fs in os.walk('.')
                 for f in fs if f.endswith('.html')]
    counts = {}
    for f in files:
        r = patch(f)
        counts[r] = counts.get(r, 0) + 1
    print(counts)
