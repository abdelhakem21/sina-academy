# Pictures and games for the course books: how it works, what is done, what is left

Written 10 December 2026. This note is enough for another agent to carry the
work on without asking anything.

## What exists

- One games page per unit for every unit of every book. 126 pages.
  - Oxford Discover 1-6: `courses/oxford-discover/games/l<N>-unit-<NN>.html`
  - Power Up 2: `primary-2/power-up/games/unit-<N>.html`
  - Cambridge Primary Path 1: `primary-1/cambridge-primary-path/games/unit-<N>.html`
- Each page has five games on the unit's words (picture match, memory, picture
  quiz, word puzzle, slide puzzle) plus a word card for every word with its
  Arabic meaning and tap-to-hear.
- A word with no picture yet shows a neutral dashed tile with the word's first
  letter, the word and its Arabic. Nothing 404s and nothing looks broken. The
  picture games switch on by themselves once at least four words of the unit
  have pictures.
- `assets/vocab/manifest.json` lists every unit and every picture that exists,
  with unit, word, file, source and licence.

## Picture layout

- Shared library: `assets/vocab/words/<word-slug>.webp`. One picture per
  distinct word, reused across units and books.
- A unit's own set: `assets/vocab/<book-slug>/unit-<NN>/<word-slug>.webp`.
  This always wins over the shared copy, which is how a word with two senses
  gets the right picture (the verb "play" for the playground unit, the theatre
  "play" for the show unit). Reuse a shared picture by copying it into the
  unit folder.
- Slug rule: lowercase, ASCII, every run of non-alphanumeric characters becomes
  one hyphen, strip the ends. Take only the first form of a slash pair:
  "amphibian / amphibians" -> `amphibian`. "T-shirt" -> `t-shirt`.
- Book slugs: `oxford-discover-1` ... `oxford-discover-6`, `power-up-2`,
  `cambridge-primary-path-1`.
- Format: 640x640 WebP, white background, about 37 KB, subject centred with a
  small margin.

## How to add a unit

1. Write the prompts. Style line, fixed, then one subject per word:

   `Children's English vocabulary flashcard illustration, simple flat cartoon style, thick clean outlines, friendly bright colours, plain white background, single centred subject, no text, no letters, square composition. Subject: <one line describing the word>`

   Keep the subject concrete: a thing, a person doing something, or a small
   scene. Abstract words (boring, dangerous, quiet) need a person showing the
   feeling. Time-of-day words need one consistent template so the set reads as a
   set (same house, same hill, only the sky and sun position change).

2. Generate all of a unit's pictures as one parallel batch:

   ```
   tools image create --aspect-ratio 1:1 --image-size 1K \
     --output-filename "od1u13-city.png" \
     --prompt "<style line>. Subject: <subject>" --json --async u13-city
   ```

   One `--async` name per word, then `tools async wait <name> ...`. Fourteen
   pictures land in about 30 seconds. Pictures arrive in `/downloads/`.

3. Look at them before converting. Build a contact sheet and read it:

   ```
   cd /downloads && montage od1u13-*.png -label '%f' -tile 5x3 \
     -geometry 300x300+6+6 -background white /tmp/u13.png
   ```

   Then read `/tmp/u13.png` as an image and check every picture matches its
   word. Regenerate any that do not.

4. Convert into the unit folder:

   ```
   cd ~/sina-academy && mkdir -p assets/vocab/oxford-discover-1/unit-13
   for w in apartment building city ...; do
     magick "/downloads/od1u13-$w.png" -fuzz 8% -trim +repage -resize 620x620 \
       -background white -gravity center -extent 640x640 -quality 88 \
       "assets/vocab/oxford-discover-1/unit-13/$w.webp"
   done
   ```

5. Rebuild the pages and the manifest:

   ```
   python3 scripts/build-vocab-pages.py
   ```

   It reads word lists, Arabic and example sentences straight from
   `data/<course>/level-<N>.json`, so no word data is typed by hand. It copies
   each new unit picture into the shared library the first time it sees it.

   Then run the homepage builder, so the homepage and the stage pages pick the
   unit up (see "The homepage and the stage pages" below):

   ```
   python3 scripts/build-home.py
   ```

6. Commit and push in batches of two or three units:

   ```
   git add -A && git commit -m "Oxford Discover 1 units 13-14: pictures"
   git pull --rebase origin main
   GIT_SSH_COMMAND="ssh -i $HOME/.ssh/sina_deploy -o StrictHostKeyChecking=no" \
     git push git@github.com:abdelhakem21/sina-academy.git HEAD:main
   ```

   The deploy key is `~/.ssh/sina_deploy` (workspace box), added to GitHub as
   "instinct-vocab-games (Dec 2026)" with write access. `.nojekyll` is in the
   repo on purpose: without it Pages rebuilds 400 pages through Jekyll and the
   deploy stalls. Do not push more than a few times an hour; GitHub Pages
   throttles at about 10 builds an hour and silently keeps serving the old site
   until the next successful build. After a push, wait 40-90 seconds and check
   the page returns 200 with `curl -s -o /dev/null -w '%{http_code}'`.

## The homepage and the stage pages

`index.html` and the eleven stage pages (`kg1/`, `kg2/`, `primary-1..6/`,
`prep-1..3/index.html`) are written by `scripts/build-home.py`. Do not hand-edit
them: the script finds the unit pages that exist, counts them, and writes the
state of every stage and every book (ready, partly ready, coming) from what is
there. Add units, run the script, and the pages follow. It reads unit totals
from `data/<course>/level-<N>.json` and picture progress from
`assets/vocab/manifest.json`, so it cannot claim a unit that is not there.

The unit links it writes are checked by loading them: run it, then load a stage
page and click through. It never touches a unit page, a book page or a redirect
stub, so every old address keeps working.

## Page shell

Games pages must sit inside the same shell as the unit page they belong to. The
unit pages load `assets/site.css`, `assets/courses.css` and `assets/oxford.css`
(there is no `od.css`); the games pages load the same three plus
`assets/vocab.css`, which only styles the game and word-card classes and has no
global element rules. Keep the header identical: same brand block, same pill
nav, breadcrumb ending in "/ Games", kicker reading "<Book> · Big Question <N>"
(the number comes from the data file, so paired units show the same one), same
`h1`, same `ph-ox-sub`, and a `ph-ox-unitnav` with "← Unit N-1", "The unit page"
and "Unit N+1 →". Do not restyle the shell; only the inside of the cards is
ours.

Stylesheet version: `assets/vocab.css?v=4` (the builder writes it). v4 raised the
picture-match tile picture from 86px to 130px because the new navy-header site
layout made them look tiny. If you change vocab.css, bump the `?v=` in
`scripts/build-vocab-pages.py` so browsers pick it up.

## The hard limit

`tools image create` allows **210 pictures per day**, then fails with "daily
image limit reached (210 per day); resets at the user's local midnight". The
user is in Cairo, so the quota resets at 00:00 EET. Plan each day around 210
pictures: fifteen units of 14, or twenty-six units of 8.

## Counts, as of 10 December 2026

Word slots, computed from the data files on 10 December 2026 ("Words" are the
target vocabulary, "More words" the extra set at the end of each unit):

| Book | Units | Words | More words | Total |
| --- | --- | --- | --- | --- |
| Oxford Discover 1 | 18 | 144 | 108 | 252 |
| Oxford Discover 2 | 18 | 163 | 108 | 271 |
| Oxford Discover 3 | 18 | 180 | 72 | 252 |
| Oxford Discover 4 | 18 | 197 | 72 | 269 |
| Oxford Discover 5 | 18 | 216 | 107 | 323 |
| Oxford Discover 6 | 18 | 234 | 108 | 342 |
| Power Up 2 | 9 | 87 | 64 | 151 |
| Cambridge Primary Path 1 | 9 | 189 | 0 | 189 |
| **Total** | **126** | **1,410** | **639** | **2,049** |

The number of target words per unit is not fixed: 8 in Oxford Discover 1, 9 in
Oxford Discover 2, 10 in 3, 11 in 4, 12 in 5, 13 in 6, about 10 in Power Up 2,
and 21 in every Cambridge Primary Path 1 unit (that book has no separate extra
words). Quote the per-book figures, not "8 per unit".

2,049 slots, 1,890 distinct words after normalising case and plurals. Only 141
words repeat anywhere, so the shared library saves about 8%. Do not expect
de-duplication to change the size of the job.

At 210 pictures a day: the 1,410 target words are 6.7 days of generation, the
639 extra words 3 more. Finish targets everywhere before spending a picture on
an extra word, as the user asked.

## Status

Updated 11 December 2026, 00:30.

Done and live:
- Oxford Discover 1: all 18 units, 252 pictures, 14 of 14 on every unit. Level 1 is complete end to end.
- Oxford Discover 2: units 1-7 target words drawn (9 each, 63 pictures).
- Every games page of all three tracks exists and renders; pages without pictures show placeholder tiles.

Left, in the agreed order: Oxford Discover 2 units 8-18 target words, then Oxford
Discover 3, 4, 5, 6, Power Up 2, Cambridge Primary Path 1 target words, then the
"More words" pass over every book.

## Quota behaviour worth knowing

The 210-a-day cap is on the account, not on this agent, and other agents draw
from the same pot. On the night of 10-11 December the cap was hit after only
about 121 of my own pictures, so expect to run out earlier than 210 if another
agent is generating artwork that day. When it trips, `tools image create` fails
with "daily image limit reached (210 per day); resets at the user's local
midnight" and it resets at 00:00 Cairo. Do not queue work assuming a full 210.

## Order of work agreed with the user

1. Oxford Discover 1 units 13-18, all 14 words each. Level 1 complete end to
   end first.
2. Then the 8 "Words" of every unit of Oxford Discover 2, 3, 4, 5, 6, then
   Power Up 2, then Cambridge Primary Path 1. Every unit page should look
   finished before any extra word is drawn.
3. Then the 6 "More words" of every unit, in the same order.

Do not spend a picture on a "More words" entry while any unit in any book is
still missing one of its 8 target words.

## Not a bug: two units share one big question

Oxford Discover pairs its 18 units into nine big questions, so every two units
carry the same one. In level 1, units 9 "Working with Numbers" and 10 "Stone
Soup" are both Big Question 5, "How do numbers help us?", and the same holds for
1-2, 3-4, 5-6, 7-8, 11-12, 13-14, 15-16 and 17-18. The data was checked against
the scope and sequence and the pairing is correct. Do not "fix" a repeated big
question: it is the book's structure, and changing it breaks the pairing.

## Publishing a completed Power Up 2 / Cambridge Primary Path 1 unit

A unit goes live when every word it shows has a picture. The pages are built by
`scripts/build-unit-tabs.py`; `scripts/build-units-powerup-cambridge.sh` holds
the Arabic unit titles and wraps it for a unit range.

```
cd ~/sina
git fetch origin && git checkout -B publish-main origin/main
bash scripts/build-units-powerup-cambridge.sh <N> <N>      # rebuilds both books for that unit
git status --short                                          # only the unit you rebuilt should change
```

If a rebuilt page shows up as changed when nothing about its words changed, the
builder has drifted from the live shell. Check the head of a live unit page: the
nav carries all seven site links with `aria-label="Main navigation"`, the
stylesheet is `assets/od/od.css?v=7` and the script is `assets/od/od.js?v=5`.
The builder is kept in step with those; do not publish pages that carry an older
nav or an older `?v=`, they undo the site's current look.

Push, then wait and check the pages return 200:

```
git add -A && git commit -m "Power Up 2 unit N: pictures complete"
GIT_SSH_COMMAND="ssh -i $HOME/.ssh/sina_deploy -o StrictHostKeyChecking=no" \
  git push git@github.com:abdelhakem21/sina-academy.git HEAD:main
sleep 60 && curl -s -o /dev/null -w '%{http_code}\n' \
  https://abdelhakem21.github.io/sina-academy/primary-2/power-up/unit-N/vocabulary.html
```

The old `unit-N.html` addresses are redirect stubs the builder writes; never
hand-write or delete them. Pictures are picked up at render time from
`assets/vocab/<book>/unit-NN/<word>.webp`, so a unit must be rebuilt after its
last picture lands, not before.

## Grammar example sentences belong to their picture

`scripts/build-unit-tabs.py` pairs each "Look and say" picture with a sentence
from `data/grammar-scenes.json`, keyed `<book-slug>:<unit>`, three entries of
`{"word", "sentence"}`. The sentence must contain its word: the builder refuses
to build a unit whose scenes are missing, or whose sentence does not contain its
word, so a picture can never sit above a sentence about something else. The
course data's `grammar.examples` are about the grammar point, not about a
picture, so they are no longer used for this row.

When a unit is added, write its three sentences: one per picture word, in the
same register as the unit (short sentences, the book's level of English), and
still showing the unit's grammar point. All 18 units of Power Up 2 and Cambridge
Primary Path 1 have theirs.

The games pages credit pictures from the same facts: how many of a unit's words
have one of our drawings and how many still show a first-letter tile.
