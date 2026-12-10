# Oxford Discover course data

Structured learning content for the Oxford Discover 2nd edition tracks on the site.
One JSON file per level: `level-1.json` ... `level-6.json`. Each file holds one object
per unit, so a page builder can read a level and render unit pages without scraping HTML.

## What is in it

For every unit:

- `title`, `bigQuestion` (number, question text, subject strand) - as the book prints them.
- `grammar`: the book's grammar point for the unit, a one-line rule, a short explanation in
  simple English, a one-line Arabic summary, three model sentences from the book, and the
  common mistake children make with the wrong form, the right form and why.
- `words`: the unit's target vocabulary (the book's reading text words). Each entry has the
  English word, its Arabic meaning, a definition a seven-year-old understands, and one
  example sentence.
- `moreWords`: the book's listening text words for the unit, with Arabic meanings.
- `readingWords`: words that appear in the unit's reading text, each with its Arabic meaning:
  `[{ "word": "big", "arabic": "كبير" }]`.
- `questions`: nine practice questions, five on vocabulary and four on grammar. Each has the
  prompt, three options, the index of the correct option (`answer`) and a one-line reason
  shown to the child after they answer.

## Schema

```json
{
  "schemaVersion": 1,
  "course": "oxford-discover",
  "book": "Oxford Discover",
  "edition": "2nd edition",
  "level": 1,
  "stage": "Primary 1",
  "targetLanguage": "en",
  "supportLanguage": "ar",
  "unitCount": 18,
  "units": [
    {
      "unit": 1,
      "title": "Families and Friends",
      "bigQuestion": { "number": 1, "text": "Who are your family and friends?", "subject": "Social Studies: Community" },
      "grammar": {
        "point": "Verb Be",
        "rule": "I am · You are · He / She / It is · We / They are",
        "explanation": "short explanation in simple English",
        "explanationAr": "شرح مختصر بالعربي",
        "examples": ["I am Ali.", "He's eight years old.", "They are my parents."],
        "commonMistake": { "wrong": "He are my brother.", "right": "He is my brother.", "why": "With he, she and it we use is, not are." }
      },
      "words": [
        { "word": "brother", "arabic": "أخ", "definition": "a boy who has the same parents as you", "example": "My brother is ten years old." }
      ],
      "moreWords": [ { "word": "uncle", "arabic": "عم / خال" } ],
      "readingWords": [ { "word": "big", "arabic": "كبير" }, { "word": "live with", "arabic": "يعيش مع" } ],
      "questions": [
        { "id": "L1U1Q1", "skill": "vocabulary", "prompt": "My father's mother is my ___.", "options": ["grandmother", "sister", "friend"], "answer": 0, "reason": "Your father's mother is your grandmother." }
      ]
    }
  ]
}
```

`skill` is `vocabulary` or `grammar`. `answer` is a zero-based index into `options`.
Question ids are stable: `L<level>U<unit>Q<n>`.

## Where the content comes from

Unit titles, Big Questions, grammar points, target words and listening words are the book's
own, taken from the level's Scope and Sequence and the unit pages. The Arabic meanings,
definitions, explanations and practice questions are written for this site, not copied from
the book. No Oxford page images, audio, video or tests are stored here.

## Arabic strings and bidi

Arabic fields are stored plain, except that English tokens inside an Arabic sentence are wrapped in
Unicode isolate characters (U+2068 first-strong isolate ... U+2069 pop directional isolate) so the
sentence renders right to left with the English words in the right place. The characters are
invisible; strip them only if your renderer handles bidi itself.
