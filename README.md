# My JP Conjugation
A fork of [baileysnyder/japanese-conjugation](https://github.com/baileysnyder/japanese-conjugation), a web app for practising Japanese verb and adjective conjugations with basic spaced repetition, adapted to use my own lesson word lists.

Live site: https://gitwilderness8080.github.io/japanese-conjugation/
Original app: http://baileysnyder.com/jconj/

## What this fork changes
- **Own word lists.** Verbs (131) and adjectives (72) come from my lessons 1–25 lists (`data/*.csv`) instead of the upstream list. The upstream list is kept in `data/backup/wordData.original.js`.
- **CSV import script.** `scripts/import-csv.mjs` checks a CSV and writes it into `src/wordData.js`, so lists are edited as spreadsheets, not code.
- **Data-source labels.** Under the answer box the app shows which list is loaded for each category and when, e.g. `V: Lesson-1-25 (29/11/26), A: Lesson-1-25 (01/12/26), N: Not Loaded`.
- **Conjugation fixes for the new words.**
  - できる is only asked in present, past and て-form (its potential, passive, causative, causative-passive, volitional and imperative forms aren't natural). Per-verb skips live in `SKIPPED_CONJUGATIONS` in `src/main.js`; わかる (no potential) moved there too.
  - 良い/よい is supported as an irregular adjective and conjugates like いい.
  - する/来る/行く verbs are grouped automatically so near-identical drills don't come up back to back.
- **Own deployment.** GitHub Actions builds and publishes to GitHub Pages on every push to `master`. The home-screen app is named "My JP Conj" and opens this site, so it can sit alongside the original on a phone. Scores and settings are stored separately from the original.
- **Not yet done:** nouns. The app has no noun category yet, so `N:` shows "Not Loaded".

## Adding or updating a word list
1. **Fill in a CSV** using the columns `word,type,english,alt_spellings,notes`.
   - `word`: write furigana in brackets right after each kanji, e.g. `食[た]べる`, `勉[べん]強[きょう]する`. Kana-only words need no brackets.
   - `type`: verbs `u` (godan), `ru` (ichidan), `irv` (irregular); adjectives `i`, `na`, `ira` (irregular).
     Irregular verbs must end in する, 来る/くる, 行く/いく, ある or 問う. Irregular adjectives must be いい, 良い/よい or かっこいい.
   - `alt_spellings`: optional other accepted spellings, separated by `;` (e.g. `変える`).
   - `notes`: for yourself; the app ignores it.
2. **Save it** to the `Imports` folder next to the repo, then copy it into the repo's `data/` folder (e.g. `data/adjectives-lessons-26-50.csv`). `data/` is the master copy; don't edit `src/wordData.js` by hand.
3. **Import it**, replacing that category:
   ```bash
   node scripts/import-csv.mjs adjectives data/adjectives-lessons-26-50.csv --label "Lesson-26-50"
   ```
   The script stops and lists the bad rows if anything is wrong (unknown type, missing English, kanji without furigana). Otherwise it replaces the category in `src/wordData.js` and stamps the label name and date. `--label` defaults to the file name, and `--date YYYY-MM-DD` defaults to today.
4. **Check locally (optional):** `npm run dev`, then open http://localhost:1234.
5. **Publish:** commit and push to `master`. GitHub Pages rebuilds in about a minute. Refresh the app on your phone to pick it up.

## Build setup
```bash
# install dependencies
$ npm install

# serve with hot reload at localhost:1234
$ npm run dev

# build for production
# minifies and outputs into /dist
$ npm run build
```

## License
GPL-3.0, as the original. See `LICENSE`.
