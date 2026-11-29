// Replace one word category in src/wordData.js with the rows of a CSV file.
// Usage: node scripts/import-csv.mjs <verbs|adjectives> <file.csv>
// CSV columns: word,type,english,alt_spellings,notes
//   word:  kanji with furigana in brackets after each kanji, e.g. 食[た]べる
//   type:  verbs u | ru | irv, adjectives i | na | ira
//   alt_spellings: optional, separated by ; or |
//   notes: ignored by the app
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const VALID_TYPES = { verbs: ["u", "ru", "irv"], adjectives: ["i", "na", "ira"] };
const [category, csvPath] = process.argv.slice(2);
if (!VALID_TYPES[category] || !csvPath) {
	console.error("Usage: node scripts/import-csv.mjs <verbs|adjectives> <file.csv>");
	process.exit(1);
}

function parseCsv(text) {
	const rows = [];
	let row = [], field = "", quoted = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quoted) {
			if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
			else if (c === '"') quoted = false;
			else field += c;
		} else if (c === '"') quoted = true;
		else if (c === ",") { row.push(field); field = ""; }
		else if (c === "\n" || c === "\r") {
			if (c === "\r" && text[i + 1] === "\n") i++;
			row.push(field); rows.push(row); row = []; field = "";
		} else field += c;
	}
	if (field || row.length) { row.push(field); rows.push(row); }
	return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

const KANJI = /[\u4e00-\u9fff々]/;
const toRuby = (w) => w.replace(/(.)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
const stripBrackets = (w) => w.replace(/\[[^\]]+\]/g, "");

function groupFor(type, word) {
	if (type !== "irv") return undefined;
	const plain = stripBrackets(word);
	if (/する$/.test(plain)) return "suru";
	if (/(来|く)る$/.test(plain)) return "kuru";
	if (/(行|い)く$/.test(plain)) return "iku";
	return undefined;
}

const rows = parseCsv(fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, ""));
const header = rows.shift().map((h) => h.trim().toLowerCase());
const col = (name) => header.indexOf(name);
const errors = [];
const entries = rows.map((r, i) => {
	const line = i + 2;
	const word = (r[col("word")] ?? "").trim();
	const type = (r[col("type")] ?? "").trim();
	const eng = (r[col("english")] ?? "").trim();
	const alt = (r[col("alt_spellings")] ?? "").trim();
	if (!word) errors.push(`row ${line}: missing word`);
	if (!VALID_TYPES[category].includes(type)) errors.push(`row ${line} ${word}: type "${type}" must be one of ${VALID_TYPES[category].join(", ")}`);
	if (!eng) errors.push(`row ${line} ${word}: missing english`);
	const rest = word.replace(/(.)\[[^\]]+\]/g, (m, k) => {
		if (!KANJI.test(k)) errors.push(`row ${line} ${word}: furigana after non-kanji "${k}"`);
		return "";
	});
	if (KANJI.test(rest)) errors.push(`row ${line} ${word}: a kanji has no furigana`);
	const entry = { kanji: toRuby(word), type, eng };
	if (alt) entry.altOkurigana = alt.split(/[;|]/).map((s) => stripBrackets(s).trim()).filter(Boolean);
	const group = groupFor(type, word);
	if (group) entry.group = group;
	return entry;
});
if (errors.length) {
	console.error("Not imported, fix these rows first:\n" + errors.join("\n"));
	process.exit(1);
}

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dataPath = path.join(root, "src", "wordData.js");
const { wordData } = await import(pathToFileURL(dataPath).href + "?" + Date.now());
wordData[category] = entries;

const nl = "\r\n";
const fmt = (e) => "        " + JSON.stringify(e).replace(/\//g, "\\/");
const body = Object.entries(wordData)
	.map(([key, list]) => `    "${key}": [${nl}${list.map(fmt).join("," + nl)}${nl}    ]`)
	.join("," + nl);
fs.writeFileSync(dataPath, `export const wordData = {${nl}${body}${nl}}${nl}`);
console.log(`Replaced ${category} with ${entries.length} words from ${csvPath}`);
