#!/usr/bin/env python3
"""Place a Hello artwork batch into its unit page (idempotent).

Usage:
  python3 scripts/place-hello-art.py --manifest /downloads/manifest-XXXX.json --src /downloads

The manifest names the page, the destination path of every file, the word each
picture belongs to and its alt text. Files arrive in --src with a hash suffix
(name-<8 hex>.svg); they are matched on the part before the hash.
"""
import argparse, glob, json, os, re, shutil, sys


def stem(path):
    return re.sub(r'-[0-9a-f]{8}\.svg$', '', os.path.basename(path))


def slug(word):
    return re.sub(r'[^a-z0-9]+', '-', word.lower()).strip('-')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--manifest', required=True)
    ap.add_argument('--src', default='/downloads')
    ap.add_argument('--page', default=None, help='override the page from the manifest')
    ap.add_argument('--hero-src', default=None, help='explicit hero file when the batch reuses a name')
    a = ap.parse_args()

    m = json.load(open(a.manifest, encoding='utf-8'))
    page = a.page or m['page']
    src = {}
    for p in glob.glob(os.path.join(a.src, '*.svg')):
        src.setdefault(stem(p), []).append(p)

    picked = {}
    for f in m['files']:
        key = os.path.basename(f['file'])[:-4]
        if key == 'hero' and a.hero_src:
            picked[key] = a.hero_src
            continue
        cand = src.get(key, [])
        if len(cand) != 1:
            sys.exit('cannot resolve %s: %r' % (key, cand))
        picked[key] = cand[0]

    dest_dir = os.path.dirname(m['files'][0]['path'])
    os.makedirs(dest_dir, exist_ok=True)
    for key, p in picked.items():
        shutil.copy(p, os.path.join(dest_dir, key + '.svg'))
    print('copied %d files to %s' % (len(picked), dest_dir))

    s = open(page, encoding='utf-8').read()
    rel_dir = os.path.relpath(dest_dir, os.path.dirname(page)).replace(os.sep, '/')
    css_rel = os.path.relpath('assets/hello/hello-art.css', os.path.dirname(page)).replace(os.sep, '/')

    added = 0
    for f in m['files']:
        if f['kind'] != 'word':
            continue
        word = f['word']
        vb = f.get('viewBox', '0 0 200 200').split()
        w, h = (vb[2], vb[3]) if len(vb) == 4 else ('200', '200')
        img = ('<img class="moe-word-art" src="%s/%s.svg" alt="%s" width="%s" height="%s" '
               'loading="lazy" decoding="async">' % (rel_dir, slug(word), f['alt'], w, h))
        # the manifest writes "self discovery"; the page writes "self-discovery"
        loose = r'[\s\-]*'.join(re.escape(part) for part in re.split(r'[^A-Za-z0-9]+', word) if part)
        pat = re.compile(r'(<tr><td>)(<strong>' + loose + r'</strong>)', re.I)
        s2, n = pat.subn(lambda mo: mo.group(1) + img + mo.group(2), s, count=1)
        if n != 1:
            sys.exit('vocabulary row not found for %r in %s' % (word, page))
        s = s2
        added += 1
    print('word images inserted:', added)

    hero = next(f for f in m['files'] if f['kind'] == 'hero')
    vb = hero.get('viewBox', '0 0 640 360').split()
    w, h = (vb[2], vb[3]) if len(vb) == 4 else ('640', '360')
    if 'class="hello-hero-art"' not in s:
        img = ('<img class="hello-hero-art" src="%s/hero.svg" alt="%s" width="%s" height="%s" '
               'loading="lazy" decoding="async">' % (rel_dir, hero['alt'], w, h))
        anchor = '<section class="ph-u-sec" id="reading">'
        if anchor not in s:
            sys.exit('no reading section to hang the hero above in %s' % page)
        s = s.replace(anchor, img + anchor, 1)
        print('hero inserted above the reading')

    if 'hello-art.css' not in s:
        link = '<link rel="stylesheet" href="%s?v=1">' % css_rel
        i = s.find('<link rel="stylesheet" href="')
        s = s[:i] + link + s[i:]
        print('artwork stylesheet linked')

    open(page, 'w', encoding='utf-8').write(s)


if __name__ == '__main__':
    main()
