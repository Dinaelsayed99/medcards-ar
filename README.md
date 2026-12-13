# MedCards-AR / بطاقات طب

Free, open-source, Arabic-first flashcards with spaced repetition for medical students.
Runs in the browser. No account, no server, no tracking. Progress stays on your device.

**Live app: https://dinaelsayed99.github.io/medcards-ar/**

**Content is written by students, as pull requests.** Each deck is one small JSON file in `decks/`. The app lists every file in that folder automatically.
Adding a deck or fixing a card is a normal PR, so you do not need to know how to code.

## Want to help? Start here

- **Add a deck (no coding):** follow [ADD_CARDS.md](ADD_CARDS.md). It is in Arabic, phone-friendly, and takes about 5 minutes.
- **Fix a card:** open an issue naming the deck and the card, or send a PR with the correction and a source.
- **Code:** the [good first issues](https://github.com/Dinaelsayed99/medcards-ar/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) are small and self-contained: tag filter, dark mode, offline mode, per-deck progress, UI language toggle.
- **Review a deck:** pick a deck you have studied and check the cards against a source. Accuracy reports are real contributions.

Every pull request gets a reply, and a first-time contributor gets help with the mechanics instead of a closed PR.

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
