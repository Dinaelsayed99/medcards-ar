# MedCards-AR / بطاقات طب

Free, open-source, Arabic-first flashcards with spaced repetition for medical students.
Runs in the browser. No account, no server, no tracking. Progress stays on your device.

**Content is written by students, as pull requests.** Each deck is one small JSON file in `decks/`. The app lists every file in that folder automatically.
Adding a deck or fixing a card is a normal PR, so you do not need to know how to code.

## Run it

```
python3 -m http.server 8000
# open http://localhost:8000/app/
```

Or open `app/index.html` through any static host (GitHub Pages works).

## Check decks

```
node scripts/validate.mjs
```

CI runs the same check on every PR.

## Rules for content (important)

- Write your own cards. Do **not** paste or photograph faculty exam papers, past exams, lecture slides, or textbook text.
- Short facts and your own mnemonics are fine. Cite a source in `source` (guideline, open textbook, or "own notes").
- Medical content must be accurate. A reviewer may ask for a source before merging.
- This is a study aid. It is not medical advice.

**New here? Follow the short Arabic guide: [ADD_CARDS.md](ADD_CARDS.md).** (Phone-friendly, 5 minutes.)

See also [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code: MIT, see [LICENSE](LICENSE). Contributed decks are released under the same MIT license by submitting a PR.
