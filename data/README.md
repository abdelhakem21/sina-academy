# Course data

Structured learning content for the book courses on the site, so page builders can read a level
and render unit pages without scraping HTML. One JSON file per level, one object per unit.

| Track | File | Units | Words | Questions |
| --- | --- | --- | --- | --- |
| Oxford Discover 1-6 | `oxford-discover/level-N.json` | 18 per level | 144 / 163 / 180 / 197 / 216 / 234 | 162 per level |
| Power Up Level 2 | `power-up/level-2.json` | 9 | 87 target + 64 more words | 81 |
| Cambridge Primary Path Level 1 | `cambridge-primary-path/level-1.json` | 9 | 189 | 81 |

`oxford-discover/README.md` has the longer field-by-field description; the shape below covers all
three tracks.

## Shared schema

```json
{
  "schemaVersion": 1,
  "course": "power-up",
  "book": "Power Up",
  "level": 2,
  "stage": "Primary 2",
  "targetLanguage": "en",
  "supportLanguage": "ar",
  "unitCount": 9,
  "units": [
    {
      "unit": 1,
      "title": "A day on the farm",
      "strand": "Countryside and daily routines",
      "mission": "Make a daily routine chart",
      "grammar": {
        "point": "Present continuous: what is happening now",
        "rule": "am / is / are + verb-ing, and short answers repeat the verb",
        "explanation": "short explanation in simple English",
        "explanationAr": "شرح مختصر بالعربي",
        "examples": ["Are you reading a book? - No, I'm not."],
        "commonMistake": { "wrong": "Is she play tennis?", "right": "Is she playing tennis?", "why": "After is we need the -ing form." },
        "secondary": { "point": "Present simple for routines and telling the time", "rule": "...", "examples": ["..."] }
      },
      "words": [
        { "word": "mountain", "arabic": "جبل", "definition": "a very high hill made of rock", "example": "We climbed the mountain." }
      ],
      "moreWords": [ { "word": "wake up", "arabic": "يستيقظ" } ],
      "questions": [
        { "id": "PU2U1Q1", "skill": "vocabulary", "prompt": "...", "options": ["...", "...", "..."], "answer": 0, "reason": "..." }
      ]
    }
  ]
}
```

## Field notes

- `title`: the unit title as the course page prints it. On Cambridge Primary Path the title is the
  unit's Big Question, so those units also carry `bigQuestion: {number, text}`.
- `strand`: the topic line from the course page (`Primary 2 · Power Up Level 2 · <strand>`).
- `mission` (Power Up): the unit's mission. `reading` (Cambridge Primary Path): the unit's reading texts.
- `grammar.point`: the grammar label exactly as the course page prints it. `rule` is a one-line
  formula, `explanation` is simple English for a child, `explanationAr` is a one-line Arabic summary,
  `examples` are the model sentences from the course page, and `commonMistake` gives the wrong form,
  the right form and why.
- `grammar.secondary`: present when the unit page carries a second grammar point (for example
  "Present simple for routines" or "Prepositions of place"). Same idea, shorter.
- `words`: every word the unit teaches. Each has the English word, its Arabic meaning in modern
  standard Arabic with Egyptian-friendly phrasing, a definition a seven-year-old understands, and
  one example sentence.
- `readingWords` (Oxford Discover): words from the unit's reading text, each with its Arabic meaning,
  in the same `{word, arabic}` shape as `moreWords`.
- `moreWords`: the unit's second word list, with Arabic meanings only. Power Up lists these as
  "Vocabulary 2"; Cambridge Primary Path key words all appear in `words` with full entries.
- `questions`: nine per unit, five vocabulary and four grammar. Three options each, `answer` is the
  index of the correct option, `reason` is one line shown to the child. Ids are
  `L<level>U<unit>Q<n>` on Oxford Discover, `PU2U<unit>Q<n>` on Power Up and `CPP1U<unit>Q<n>` on
  Cambridge Primary Path.

## Where the facts come from

Unit titles, word lists, grammar labels, model sentences, missions, Big Questions and readings are
taken from the course pages in this repo (`courses/oxford-discover/`, `primary-2/power-up/`,
`primary-1/cambridge-primary-path/`). The Arabic, definitions, explanations and practice questions
are written for Sina Academy. No page images, audio or tests from the books are reproduced.

## Arabic strings and bidi

English tokens inside an Arabic sentence are wrapped in Unicode isolate characters
(U+2068 ... U+2069) so mixed strings render right to left with the English words in place. The
characters are invisible; strip them only if your renderer does its own bidi handling.

## These files are the source of truth

The JSON here is what the page builders read, and it is hand-corrected after it was generated:
sense fixes, modern-standard Arabic wording, consistent glosses and the فصحى grammar summaries in
`explanationAr` were applied by hand. Do not regenerate these files from an older copy of the
content scripts: a regeneration has to reapply those corrections and then be diffed against the
current files before it replaces them.
