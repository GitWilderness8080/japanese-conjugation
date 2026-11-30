# Japanese Conjugation Practice
A web app for practicing Japanese verb and adjective conjugations with basic spaced repition. URL: http://baileysnyder.com/jconj/

## Build Setup
```bash
# install dependencies
$ npm install

# serve with hot reload at localhost:1234
$ npm run dev

# build for production
# minifies and outputs into /dist
$ npm run build
```
## Custom word lists (this fork)
Word lists are kept as CSV files in `data/` and loaded into `src/wordData.js` with:
```bash
node scripts/import-csv.mjs verbs data/verbs-lessons-1-25.csv --label "Lesson-1-25" --date 2026-11-29
```
CSV columns are `word,type,english,alt_spellings,notes`. Write furigana in brackets after each kanji, e.g. `食[た]べる`. Verb types are `u`, `ru`, `irv`; adjective types are `i`, `na`, `ira`.
Verbs that should never be asked in certain forms (e.g. できる) are listed in `SKIPPED_CONJUGATIONS` in `src/main.js`.
The original upstream word list is kept in `data/backup/wordData.original.js`.
The import also records the list's name and date in `wordSources` at the top of `src/wordData.js`, which the app shows under the answer box (e.g. `V: Lesson-1-25 (29/11/26), A: original (no change), N: Not Loaded`). `--label` and `--date` are optional; by default the name comes from the file name and the date is today.
