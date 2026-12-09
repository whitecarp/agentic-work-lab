// Checks the submission files next to this script and records what it found in SUBMISSION_AUDIT_RECEIPT.json: every
// deliverable with its size and SHA-256, the journal's limits (length, abstract, highlights) and the parity of the
// texts that exist in more than one file.
//
//   node paper/verify_all_submission_artifacts.mjs           runs every check and writes the receipt
//   node paper/verify_all_submission_artifacts.mjs --check   runs every check, writes nothing, and fails if the
//                                                            receipt on disk does not say what the files say now
//
// Run it after the builders and before paper/reference_update/build_zips.py, which holds each member of the two
// packages against this receipt and writes SUBMISSION_PACKAGE_HASHES.json.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const paperDir = path.dirname(fileURLToPath(import.meta.url)); // checks the files next to this script

const options = process.argv.slice(2);
const checkOnly = options.includes('--check');
const unknownOptions = options.filter(option => option !== '--check');
if (unknownOptions.length) throw new Error(`Unknown option: ${unknownOptions.join(' ')}. The only option is --check.`);

// A text file is read with LF line endings, whatever the checkout made of them.
const readText = file => fs.readFileSync(path.join(paperDir, file), 'utf8').replace(/\r\n/g, '\n');

// A text deliverable is hashed with LF line endings too: its entry is then the same on a checkout that turned the
// line endings into CRLF, and it equals the hash of the member that build_zips.py stores in the packages.
const TEXT_DELIVERABLE = /\.(?:tex|bib|md|svg|json)$/;
const HASHING = 'SHA-256 of the file as stored; of a text deliverable (.tex, .bib, .md, .svg, .json), SHA-256 of the file with LF line endings. "bytes" is the length of what was hashed.';

function sha256File(filePath) {
  let data = fs.readFileSync(filePath);
  if (TEXT_DELIVERABLE.test(filePath)) data = Buffer.from(data.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');
  return {
    sha256: crypto.createHash('sha256').update(data).digest('hex'),
    bytes: data.length
  };
}

const requiredDeliverables = [
  { file: 'manuscript.pdf', role: 'Main manuscript (single-column A4 print of the HTML page), built by build_publication_pdf.mjs; the page count for the journal is that of the LaTeX build of main.tex' },
  { file: 'supplementary_material.pdf', role: 'Online supplementary material (Appendices A–J; Appendix J holds Supplementary Tables S1–S14, Supplementary Figures S1–S3, Supplementary Algorithm S1, the unabridged text of Sections 3 to 6, 7.2, 7.3 and 8 and of four end statements, and the text of Sections 1 to 8 and the notes of the three round-two tables as first submitted)' },
  { file: 'graphical_abstract.pdf', role: 'Graphical Abstract PDF (1 Page Landscape Vector Diagram)' },
  { file: 'graphical_abstract.svg', role: 'Graphical Abstract Vector Source (1328x531 SVG)' },
  { file: 'highlights.pdf', role: 'Highlights (five bullets, each at most 85 characters)' },
  { file: 'highlights.md', role: 'Elsevier Research Highlights Markdown Source' },
  { file: 'highlights.docx', role: 'Editable Word Highlights for Elsevier Editorial Manager (five bullets, each at most 85 characters)' },
  { file: 'declarations_and_credit.pdf', role: 'CRediT Author Statement, Competing Interest, Funding & Code Metadata Table (C1–C9)' },
  { file: 'declarations_and_credit.md', role: 'Declarations & CRediT Source' },
  { file: 'cover_letter_IST.pdf', role: 'Cover letter for Information and Software Technology' },
  { file: 'cover_letter_IST.md', role: 'Cover letter for Information and Software Technology, Markdown source' },
  { file: 'cover_letter.pdf', role: 'Journal-neutral cover letter (round one only; out of date, kept unchanged)' },
  { file: 'cover_letters_3_journals.pdf', role: 'Cover letters for JSS, IEEE TEM and IJPM (out of date, kept unchanged)' },
  { file: 'reviewer_defense_playbook.pdf', role: 'Reviewer defense playbook (15 questions, rewritten to match the 4 Nov revision); round one only, former table, figure and section numbers; out of date, kept unchanged' },
  { file: 'manuscript_CN_companion.pdf', role: 'Chinese academic companion (rewritten to match the 4 Nov revision & all 11 tables); round one only, former table, figure and section numbers; out of date, kept unchanged' },
  { file: 'main.tex', role: 'LaTeX source generated from the same HTML as manuscript.pdf (sync_main_tex.mjs)' },
  { file: 'references.bib', role: 'BibTeX references (38 entries, all cited; DOIs checked against Crossref)' },
  { file: 'figures/fig1.pdf', role: 'Figure 1 for main.tex (exported from the manuscript SVG)' },
  { file: 'figures/fig2.pdf', role: 'Figure 2 for main.tex' },
  { file: 'paper_metrics_summary.json', role: 'Round-one figures (Table 2, Supplementary Tables S4, S5 and S12 to S14, heartbeat; keys keep the table numbers of an earlier version), recomputed by reproduce_paper_tables.mjs' }
];

const auditEntries = [];
for (const item of requiredDeliverables) {
  const fullPath = path.join(paperDir, item.file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required deliverable: ${fullPath}`);
  }
  const info = sha256File(fullPath);
  auditEntries.push({
    file: item.file,
    role: item.role,
    bytes: info.bytes,
    sha256: info.sha256
  });
}

// ---------------------------------------------------------------------------------------------------------------
// The journal's limits (Information and Software Technology, Guide for Authors, as the author read it on
// 7 December 2026), checked on the files as built.
//
// Length. The guide allows a research paper 15,000 words; the references and the appendices of the submission
// count, and each table and each figure counts as 200 words. Three counts are made, and the receipt says of each
// what it takes in.
//
// The first is the count that this script holds to 14,300, so that a counter which reads a word differently still
// stays under the journal's limit:
//
//   (running text + text of the algorithms + reference list) + 200 x (tables + figures) <= 14,300
//
// Running text is main.tex from \begin{document} to the bibliography, counted as texcount counts "Words in text":
// the abstract, the keywords, the end statements and the text of the two algorithms are in; the title and the
// author block, headings, captions, labels, citation commands, mathematics and everything inside a table or a
// figure environment are out (a table or a figure is counted at the flat rate, with its caption and its notes).
// A word is a run of letters and digits that may hold single hyphens, apostrophes and full stops: "at-most-once"
// is one word and "2,737" is two. The reference list is every entry of references.bib that main.tex cites, worded
// as the apalike style prints it and counted by the same rule. Compared with texcount 3.1.1 on main.tex and on
// the built reference list (texcount -merge -incbib): the reference list comes out equal, and the running text
// higher by the nine words in the titles of the two invariants and the proposition, which texcount skips.
//
// The second is the manuscript as printed: every word of manuscript_print.html, the page that manuscript.pdf is
// printed from, outside its tables and its figures, which again count 200 each. It takes in what the first count
// leaves out (the title and the author block, the section headings with their numbers, the citations in the text
// and the mathematics as they are printed, the captions of the algorithms), and it counts the reference list as
// that page prints it. The LaTeX build of main.tex prints a longer reference list (the apalike style names every
// author), so the same total is also given with that list in place of the page's. The total of the page is held to
// the journal's own 15,000. The other is reported, with a warning if it is higher: the LaTeX build prints a little
// more again ("and" for "&" in a citation, the numbers of the algorithms' lines, a typographic apostrophe that a
// counter may read as a break), which only a count of the built PDF shows.
//
// The third, strict count exists because the editor's count of 9 December 2026 took in the words of the tables and
// figures as well and added 200 for each, which the first two counts do not do. It takes every word of
// manuscript_print.html that a reader of the printed manuscript sees, inside and outside its tables and figures: the
// title and the author block, the abstract with the keywords, the headings, the text, every table with its caption,
// cells and notes, the figures with their captions and the text inside them, the two algorithms, the boxes and the
// end statements, with the reference list counted as the LaTeX build prints it or as the page prints it, whichever
// is longer. Nothing is subtracted. To that it adds 200 for each table and each figure of the page, and it holds the
// sum to 14,000. Beside it the receipt gives, with no limit of their own, the same count with the reference list of
// the page, the count with each algorithm charged 200 words as well, and the number of whitespace-separated tokens
// in the body of the page (tags read as spaces). The IST cover letter states the strict count and its full count of
// words, and it must state the numbers computed here and keep to 300 to 400 words.
const IST_WORD_LIMIT = 15000;
const IST_WORDS_PER_TABLE_OR_FIGURE = 200;
const WORD_GATE = 14300;
const STRICT_WORD_GATE = 14000;
const COVER_LETTER_WORDS = { min: 300, max: 400 };
const WORD = /(?:[\p{L}\p{N}]+\.)+[\p{L}\p{N}]+\.?|[\p{L}\p{N}]+(?:[-'.]?[\p{L}\p{N}]+)*/gu;
const countWords = text => (text.match(WORD) || []).length;

// The index after the brace that closes the group opened at s[i].
function endOfGroup(s, i) {
  let depth = 0;
  for (let k = i; k < s.length; k += 1) {
    if (s[k] === '\\') { k += 1; continue; }
    if (s[k] === '{') depth += 1;
    else if (s[k] === '}') { depth -= 1; if (depth === 0) return k + 1; }
  }
  throw new Error(`main.tex: a brace group is not closed: ${s.slice(i, i + 60)}`);
}

// Takes out a command with its star, its options in square brackets and its one argument in braces.
function dropCommand(s, name) {
  const re = new RegExp(`\\\\(?:${name})\\*?(?![a-zA-Z])`, 'g');
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    let i = m.index + m[0].length;
    while (/\s/.test(s[i])) i += 1;
    while (s[i] === '[') { i = s.indexOf(']', i) + 1; while (/\s/.test(s[i])) i += 1; }
    if (s[i] !== '{') throw new Error(`main.tex: ${m[0]} has no argument in braces: ${s.slice(m.index, m.index + 60)}`);
    i = endOfGroup(s, i);
    out += `${s.slice(last, m.index)} `;
    last = i;
    re.lastIndex = i;
  }
  return out + s.slice(last);
}

const NOT_RUNNING_TEXT = ['caption', 'section', 'subsection', 'subsubsection', 'paragraph', 'label', 'ref', 'eqref', 'pageref', 'cite[a-zA-Z]*', 'vspace', 'hspace'];
const TITLED_BLOCKS = new Set(['invariant', 'proposition', 'proof']); // their option in square brackets is printed as a title

function runningText(tex) {
  const from = tex.indexOf('\\begin{document}');
  if (from < 0) throw new Error('main.tex: \\begin{document} not found');
  let s = tex.slice(from + '\\begin{document}'.length);
  const to = s.search(/\\bibliographystyle(?![a-zA-Z])|\\bibliography\{|\\end\{document\}/);
  if (to < 0) throw new Error('main.tex: the end of the text (\\bibliography or \\end{document}) not found');
  s = s.slice(0, to).replace(/(?<!\\)%.*$/gm, '');
  const floats = { table: 0, figure: 0 };
  s = s.replace(/\\begin\{(table|figure)\*?\}[\s\S]*?\\end\{\1\*?\}/g, (whole, kind) => { floats[kind] += 1; return ' '; });
  const algorithms = (s.match(/\\begin\{algorithm\}/g) || []).length;
  for (const name of NOT_RUNNING_TEXT) s = dropCommand(s, name);
  s = s.replace(/(?<!\\)\$(?:\\[\s\S]|[^$\\])*\$/g, ' ');
  s = s.replace(/\\begin\{([^}]*)\}(\[[^\]\n]*\])?/g, (whole, block, option) => (option && TITLED_BLOCKS.has(block) ? ` ${option.slice(1, -1)} ` : ' '));
  s = s.replace(/\\end\{[^}]*\}/g, ' ').replace(/\\[a-zA-Z]+\*?/g, ' ').replace(/\\[^a-zA-Z]/g, ' ');
  return { words: countWords(s), tables: floats.table, figures: floats.figure, algorithms };
}

// The entries of references.bib: { key: { type, fields } }. Every field value is one group in braces.
function parseBib(bib) {
  const entries = {};
  const head = /@([a-zA-Z]+)\s*\{\s*([^,\s]+)\s*,/g;
  let m;
  while ((m = head.exec(bib))) {
    const fields = {};
    let i = head.lastIndex;
    for (;;) {
      const field = /\s*([a-zA-Z]+)\s*=\s*\{/y;
      field.lastIndex = i;
      const found = field.exec(bib);
      if (!found) break;
      let depth = 1;
      let k = field.lastIndex;
      for (; depth > 0; k += 1) {
        if (k >= bib.length) throw new Error(`references.bib: the field ${found[1]} of ${m[2]} is not closed`);
        if (bib[k] === '{') depth += 1;
        else if (bib[k] === '}') depth -= 1;
      }
      fields[found[1].toLowerCase()] = bib.slice(field.lastIndex, k - 1).replace(/\s+/g, ' ').trim();
      const comma = /\s*,?/y;
      comma.lastIndex = k;
      comma.exec(bib);
      i = comma.lastIndex;
    }
    entries[m[2]] = { type: m[1].toLowerCase(), fields };
  }
  return entries;
}

// One entry as the apalike style words it: the names as "Last, F. M.", the year, the title, the source.
function renderReference(key, { type, fields }) {
  for (const need of ['author', 'year', 'title']) if (!fields[need]) throw new Error(`references.bib: ${key} has no ${need}`);
  const names = fields.author.split(/\s+and\s+/).map(name => {
    if (name === 'others') return 'et al.';
    const [last, first = ''] = name.includes(',') ? name.split(/\s*,\s*/) : [name.split(' ').at(-1), name.split(' ').slice(0, -1).join(' ')];
    const initials = first.split(/[\s~]+/).filter(Boolean).map(part => part.split('-').map(p => `${p.replace(/[{}]/g, '')[0]}.`).join('-')).join(' ');
    return initials ? `${last}, ${initials}` : last;
  });
  const authors = names.length > 2 ? `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}` : names.join(' and ');
  const parts = [`${authors} (${fields.year}).`, `${fields.title}.`];
  if (type === 'article') parts.push(`${fields.journal || ''}, ${fields.volume || ''}${fields.number ? `(${fields.number})` : ''}${fields.pages ? `:${fields.pages}` : ''}.`);
  else if (type === 'inproceedings') parts.push(`In ${fields.booktitle || ''}${fields.volume ? `, volume ${fields.volume}` : ''}${fields.pages ? `, pages ${fields.pages}` : ''}.${fields.publisher ? ` ${fields.publisher}.` : ''}`);
  else if (type === 'book') parts.push(`${fields.publisher || ''}.`);
  else throw new Error(`references.bib: ${key} is an @${type} entry; add to renderReference how the reference list prints that type`);
  if (fields.note) parts.push(`${fields.note}.`);
  return parts.join(' ').replace(/[{}]/g, '');
}

function referenceList(tex, bib) {
  const entries = parseBib(bib);
  const cited = [...new Set([...tex.matchAll(/\\cite[a-zA-Z]*\*?(?:\[[^\]]*\])*\{([^}]*)\}/g)].flatMap(m => m[1].split(',').map(key => key.trim())))];
  let words = 0;
  for (const key of cited) {
    if (!entries[key]) throw new Error(`main.tex cites ${key}, which references.bib does not hold`);
    words += countWords(renderReference(key, entries[key]));
  }
  return { words, references: cited.length };
}

const mainTex = readText('main.tex');
const text = runningText(mainTex);
const references = referenceList(mainTex, readText('references.bib'));
const istTotal = text.words + references.words + IST_WORDS_PER_TABLE_OR_FIGURE * (text.tables + text.figures);
const istSum = `${text.words} (running text and algorithms) + ${references.words} (reference list, ${references.references} entries) + ${IST_WORDS_PER_TABLE_OR_FIGURE} x (${text.tables} tables + ${text.figures} figures) = ${istTotal}`;
if (istTotal > WORD_GATE) {
  throw new Error(`Word count over the limit of ${WORD_GATE} that this script sets (the journal allows ${IST_WORD_LIMIT}): ${istSum}`);
}

// The manuscript as printed.
//
// The named character references that the pages use. One that is missing here stops the script, so that no text
// is counted or compared wrongly.
const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’',
  ldquo: '“', rdquo: '”', hellip: '…', minus: '−', times: '×', le: '≤', ge: '≥', ne: '≠',
  larr: '←', rarr: '→', and: '∧', or: '∨', not: '¬', isin: '∈', cup: '∪', empty: '∅',
  dagger: '†', sigma: 'σ', tau: 'τ', ouml: 'ö'
};

// The text of a piece of HTML: comments and tags out, character references read. A tag that marks words inside a
// sentence leaves no space behind, so that a word which is partly in italics stays one word.
function htmlText(html, file) {
  const plain = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<\/?(?:em|strong|code|sub|sup|span|a|i|b)(?:\s[^>]*)?>/g, '').replace(/<[^>]*>/g, ' ');
  return plain.replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]*);/g, (whole, name) => {
    if (name[0] === '#') return String.fromCodePoint(/^#[xX]/.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10));
    if (!Object.prototype.hasOwnProperty.call(ENTITIES, name)) throw new Error(`${file}: the character reference ${whole} is not in the table ENTITIES of this script; add it there`);
    return ENTITIES[name];
  });
}

// Takes every element with the given tag and class out of the page, with all that it holds.
function cutElements(page, tag, className, file) {
  const open = new RegExp(`<${tag}(?=[\\s>])[^>]*\\sclass="(?:[^"]*\\s)?${className}(?:\\s[^"]*)?"[^>]*>`, 'g');
  const edge = new RegExp(`<${tag}(?=[\\s>])|</${tag}>`, 'g');
  const pieces = [];
  let rest = '';
  let last = 0;
  let m;
  while ((m = open.exec(page))) {
    edge.lastIndex = m.index;
    let depth = 0;
    let end = -1;
    let e;
    while ((e = edge.exec(page))) {
      depth += e[0][1] === '/' ? -1 : 1;
      if (depth === 0) { end = edge.lastIndex; break; }
    }
    if (end < 0) throw new Error(`${file}: a <${tag} class="${className}"> is not closed`);
    pieces.push(page.slice(m.index, end));
    rest += `${page.slice(last, m.index)} `;
    last = end;
    open.lastIndex = end;
  }
  return { rest: rest + page.slice(last), pieces };
}

function printedManuscript(html, file) {
  const from = html.search(/<body[\s>]/);
  const to = html.lastIndexOf('</body>');
  if (from < 0 || to < from) throw new Error(`${file}: <body> not found`);
  let page = html.slice(from, to).replace(/<!--[\s\S]*?-->/g, ' ');
  const take = (tag, className) => { const cut = cutElements(page, tag, className, file); page = cut.rest; return cut.pieces; };
  const words = pieces => pieces.reduce((sum, piece) => sum + countWords(htmlText(piece, file)), 0);
  const tables = take('table', 'sci-table');
  const figures = take('div', 'figure-box');
  if (/<(?:table|svg|img)[\s>]/.test(page)) throw new Error(`${file}: a table or a picture stands outside the elements that this script counts as tables (table.sci-table) and figures (div.figure-box)`);
  const title = [...take('h1', 'paper-title'), ...take('div', 'author-block')];
  const abstract = take('div', 'abstract-box');
  const algorithms = take('div', 'algo-box');
  const list = take('ol', 'ref-list');
  if (title.length !== 2 || abstract.length !== 1 || list.length !== 1) throw new Error(`${file}: the title (h1.paper-title), the author block (div.author-block), the abstract (div.abstract-box) or the reference list (ol.ref-list) was not found once each`);
  const headings = [];
  page = page.replace(/<(h[1-6])(?=[\s>])[^>]*>[\s\S]*?<\/\1>/g, whole => { headings.push(whole); return ' '; });
  const parts = {
    titleAndAuthorBlockWords: words(title),
    abstractAndKeywordWords: words(abstract),
    headingWords: words(headings),
    textWords: words([page]),
    algorithmWords: words(algorithms),
    referenceListWords: words(list)
  };
  return {
    parts,
    wordsOutsideTablesAndFigures: Object.values(parts).reduce((sum, n) => sum + n, 0),
    wordsInsideTablesAndFigures: words(tables) + words(figures),
    tables: tables.length,
    figures: figures.length,
    algorithms: algorithms.length,
    references: (list[0].match(/<li[\s>]/g) || []).length
  };
}

const printed = printedManuscript(readText('manuscript_print.html'), 'manuscript_print.html');
for (const [what, inPage, inTex] of [['tables', printed.tables, text.tables], ['figures', printed.figures, text.figures], ['algorithms', printed.algorithms, text.algorithms], ['references', printed.references, references.references]]) {
  if (inPage !== inTex) throw new Error(`manuscript_print.html has ${inPage} ${what} and main.tex has ${inTex}; rebuild both (build_publication_pdf.mjs, then sync_main_tex.mjs)`);
}
const printedTotal = printed.wordsOutsideTablesAndFigures + IST_WORDS_PER_TABLE_OR_FIGURE * (printed.tables + printed.figures);
const printedTotalLatexList = printedTotal - printed.parts.referenceListWords + references.words;
const printedSum = `${printed.wordsOutsideTablesAndFigures} (every printed word outside the tables and figures) + ${IST_WORDS_PER_TABLE_OR_FIGURE} x (${printed.tables} tables + ${printed.figures} figures) = ${printedTotal}; with the reference list of the LaTeX build (${references.words} words in place of ${printed.parts.referenceListWords}) ${printedTotalLatexList}`;
if (printedTotal > IST_WORD_LIMIT) {
  throw new Error(`The manuscript as printed is over the journal's limit of ${IST_WORD_LIMIT} words: ${printedSum}`);
}
if (printedTotalLatexList > IST_WORD_LIMIT) {
  console.warn(`Warning: with the reference list of the LaTeX build the manuscript as printed has ${printedTotalLatexList} words; the journal allows ${IST_WORD_LIMIT}.`);
}

// The strict count: every printed word, the tables and the figures included, with the longer of the two reference
// lists, plus 200 for each table and figure. Held to STRICT_WORD_GATE with and without --check.
const strictReferenceListWords = Math.max(references.words, printed.parts.referenceListWords);
const wordsOutsideTablesAndFiguresWithoutTheList = printed.wordsOutsideTablesAndFigures - printed.parts.referenceListWords;
const rawFullManuscriptWords = wordsOutsideTablesAndFiguresWithoutTheList + printed.wordsInsideTablesAndFigures + strictReferenceListWords;
const strictWordCount = rawFullManuscriptWords + IST_WORDS_PER_TABLE_OR_FIGURE * (printed.tables + printed.figures);
const rawWithThePrintedList = wordsOutsideTablesAndFiguresWithoutTheList + printed.wordsInsideTablesAndFigures + printed.parts.referenceListWords;
const strictWithThePrintedList = rawWithThePrintedList + IST_WORDS_PER_TABLE_OR_FIGURE * (printed.tables + printed.figures);
const strictWithAlgorithms = strictWordCount + IST_WORDS_PER_TABLE_OR_FIGURE * printed.algorithms;
const printedHtml = readText('manuscript_print.html');
const printedBody = printedHtml.slice(printedHtml.search(/<body[\s>]/), printedHtml.lastIndexOf('</body>'));
const whitespaceTokensOfThePrintedBody = printedBody.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
const strictSum = `${wordsOutsideTablesAndFiguresWithoutTheList} (every printed word outside the tables and figures, without the reference list) + ${printed.wordsInsideTablesAndFigures} (inside the tables and figures) + ${strictReferenceListWords} (reference list, the longer of ${references.words} in the LaTeX build and ${printed.parts.referenceListWords} on the page) = ${rawFullManuscriptWords}; + ${IST_WORDS_PER_TABLE_OR_FIGURE} x (${printed.tables} tables + ${printed.figures} figures) = ${strictWordCount}`;
if (strictWordCount > STRICT_WORD_GATE) {
  throw new Error(`The strict word count is over the limit of ${STRICT_WORD_GATE} that this script sets (the journal allows ${IST_WORD_LIMIT}): ${strictSum}`);
}

// The IST cover letter states the full count and the total by the journal's rule; both must be the strict count's,
// and the whole file must keep to COVER_LETTER_WORDS.
const coverLetter = readText('cover_letter_IST.md');
const statedIn = pattern => [...coverLetter.matchAll(pattern)].map(m => Number(m[1].replace(/,/g, '')));
const statedTotal = statedIn(/revised manuscript has ([\d,]+) words/g);
const statedFull = statedIn(/That is ([\d,]+) words in full/g);
if (statedTotal.length !== 1 || statedFull.length !== 1 || statedTotal[0] !== strictWordCount || statedFull[0] !== rawFullManuscriptWords) {
  throw new Error(`cover_letter_IST.md must state the strict count once each: ${rawFullManuscriptWords} words in full and ${strictWordCount} by the journal's rule; it states ${statedFull.join(', ') || 'no full count'} and ${statedTotal.join(', ') || 'no total'}. Type the two numbers into build_extra_sci_deliverables.mjs (istLetterWords) and run it again.`);
}
const coverLetterWords = countWords(coverLetter);
const coverLetterTokens = coverLetter.split(/\s+/).filter(Boolean).length;
for (const [how, n] of [['words', coverLetterWords], ['whitespace-separated tokens', coverLetterTokens]]) {
  if (n < COVER_LETTER_WORDS.min || n > COVER_LETTER_WORDS.max) throw new Error(`cover_letter_IST.md has ${n} ${how}; it must have ${COVER_LETTER_WORDS.min} to ${COVER_LETTER_WORDS.max}`);
}

// Abstract. The guide asks for a structured abstract with exactly these five headings, in this order; the limit
// applied to its length is 300 words. The headings are read in the three files that carry the abstract, and the
// three must hold the same words in the same order.
const ABSTRACT_HEADINGS = ['Context', 'Objectives', 'Methods', 'Results', 'Conclusion'];
const ABSTRACT_WORD_LIMIT = 300;
const abstractSources = [
  { file: 'main.tex', from: '\\begin{abstract}', to: '\\textbf{Keywords:}', heading: /\\textbf\{([A-Za-z ]+):\}/g,
    plain: tex => NOT_RUNNING_TEXT.reduce((s, name) => dropCommand(s, name), tex.replace(/(?<!\\)%.*$/gm, '')).replace(/\\[a-zA-Z]+\*?/g, ' ').replace(/\\[^a-zA-Z]/g, ' ').replace(/[{}$]/g, '').replace(/~/g, ' ') },
  { file: 'manuscript_print.html', from: '<div class="abstract-title">Abstract</div>', to: '<strong>Keywords:</strong>', heading: /<strong>([A-Za-z ]+):<\/strong>/g,
    plain: html => htmlText(html, 'manuscript_print.html') },
  { file: 'manuscript_full_EN.md', from: '\n   Abstract\n', to: '**Keywords:**', heading: /\*\*([A-Za-z ]+):\*\*/g,
    plain: md => md.replace(/[*`]/g, '') }
];
const abstractOf = source => {
  const whole = readText(source.file);
  const start = whole.indexOf(source.from);
  const end = start < 0 ? -1 : whole.indexOf(source.to, start + source.from.length);
  if (end < 0) throw new Error(`${source.file}: the abstract was not found`);
  return whole.slice(start + source.from.length, end);
};
for (const source of abstractSources) {
  const found = [...abstractOf(source).matchAll(source.heading)].map(m => m[1]);
  if (found.join(' / ') !== ABSTRACT_HEADINGS.join(' / ')) {
    throw new Error(`${source.file}: the abstract's headings are ${found.join(' / ')}; the journal asks for ${ABSTRACT_HEADINGS.join(' / ')}`);
  }
}
const abstractWords = runningText(`\\begin{document}${abstractOf(abstractSources[0])}\\end{document}`).words;
if (abstractWords > ABSTRACT_WORD_LIMIT) {
  throw new Error(`main.tex: the abstract has ${abstractWords} words; the limit is ${ABSTRACT_WORD_LIMIT}`);
}
// The words of the abstract in each file, the marks of the file's format taken out and a typographic apostrophe
// read as a plain one.
const abstractWordList = source => source.plain(abstractOf(source)).replace(/[‘’]/g, '\'').match(WORD) || [];
const abstractInTex = abstractWordList(abstractSources[0]);
for (const source of abstractSources.slice(1)) {
  const here = abstractWordList(source);
  const at = abstractInTex.findIndex((word, i) => word !== here[i]);
  const differsAt = at >= 0 ? at : (here.length > abstractInTex.length ? abstractInTex.length : -1);
  if (differsAt >= 0) {
    const around = words => `"${words.slice(Math.max(0, differsAt - 6), differsAt).join(' ')} [${words[differsAt] ?? 'the abstract ends'}] ${words.slice(differsAt + 1, differsAt + 5).join(' ')}"`;
    throw new Error(`The abstract of ${source.file} differs from that of main.tex at word ${differsAt + 1}: ${around(here)} against ${around(abstractInTex)}. Rebuild the files from build_publication_pdf.mjs (sync_main_tex.mjs, build_defense_and_cn_companion.mjs).`);
  }
}

// Highlights. Elsevier asks for three to five, each at most 85 characters with the spaces. The same bullets must
// stand in the Markdown source, in the page that highlights.pdf is printed from and in the editable Word file, and
// the table of the Markdown source must give each bullet with its true length.
const HIGHLIGHT_LIMIT = 85;
const squeeze = s => s.replace(/\s+/g, ' ').trim();

// One member of a ZIP archive (a .docx is one), read through the directory at the end of the file.
function zipMember(filePath, name) {
  const file = path.basename(filePath);
  const buf = fs.readFileSync(filePath);
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) throw new Error(`${file}: not a ZIP archive`);
  let at = buf.readUInt32LE(end + 16);
  for (let n = buf.readUInt16LE(end + 10); n > 0; n -= 1) {
    if (buf.readUInt32LE(at) !== 0x02014b50) throw new Error(`${file}: the directory of the archive is damaged`);
    const method = buf.readUInt16LE(at + 10);
    const packed = buf.readUInt32LE(at + 20);
    const nameLength = buf.readUInt16LE(at + 28);
    const local = buf.readUInt32LE(at + 42);
    if (buf.toString('utf8', at + 46, at + 46 + nameLength) === name) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + packed);
      if (method === 0) return data;
      if (method === 8) return zlib.inflateRawSync(data);
      throw new Error(`${file}: ${name} is packed by method ${method}, which this script does not read`);
    }
    at += 46 + nameLength + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
  }
  throw new Error(`${file}: ${name} not found in the archive`);
}

// The paragraphs of a Word file that hold text, each as the text of its runs.
function docxParagraphs(filePath) {
  const xml = zipMember(filePath, 'word/document.xml').toString('utf8');
  const xmlText = s => s.replace(/&(amp|lt|gt|quot|apos|#[xX][0-9a-fA-F]+|#[0-9]+);/g, (whole, name) => (name[0] === '#'
    ? String.fromCodePoint(/^#[xX]/.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10))
    : ENTITIES[name]));
  const paragraphs = [];
  let runs = '';
  for (const m of xml.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<\/w:p>/g)) {
    if (m[0] === '</w:p>') { paragraphs.push(squeeze(xmlText(runs))); runs = ''; } else runs += m[1];
  }
  return paragraphs.filter(Boolean);
}

const highlightsMd = readText('highlights.md');
const highlightsPage = readText('highlights_print.html');
const highlightsList = /<ul[\s>][\s\S]*?<\/ul>/.exec(highlightsPage);
if (!highlightsList) throw new Error('highlights_print.html: the list of the highlights (<ul>) was not found');
const highlightSources = [
  { file: 'highlights.md', bullets: [...highlightsMd.matchAll(/^- (.+)$/gm)].map(m => squeeze(m[1])) },
  { file: 'highlights_print.html', bullets: [...highlightsList[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => squeeze(htmlText(m[1], 'highlights_print.html'))) },
  { file: 'highlights.docx', bullets: docxParagraphs(path.join(paperDir, 'highlights.docx')) }
];
const highlights = highlightSources[0].bullets;
if (highlights.length < 3 || highlights.length > 5) throw new Error(`highlights.md: Elsevier asks for 3 to 5 highlights; the file has ${highlights.length}`);
for (const bullet of highlights) {
  if ([...bullet].length > HIGHLIGHT_LIMIT) throw new Error(`highlights.md: a highlight has ${[...bullet].length} characters; the limit is ${HIGHLIGHT_LIMIT}: ${bullet}`);
}
for (const source of highlightSources.slice(1)) {
  for (let i = 0; i < Math.max(highlights.length, source.bullets.length); i += 1) {
    if (highlights[i] !== source.bullets[i]) {
      throw new Error(`Highlight ${i + 1} of ${source.file} differs from that of highlights.md: "${source.bullets[i] ?? '(none)'}" against "${highlights[i] ?? '(none)'}". Run build_extra_sci_deliverables.mjs, then reference_update/build_highlights_docx.py.`);
    }
  }
}
const highlightRows = [...highlightsMd.matchAll(/^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(\d+)\s*\/\s*(\d+)\s*\|\s*$/gm)];
if (highlightRows.length && highlightRows.length !== highlights.length) throw new Error(`highlights.md: the table has ${highlightRows.length} rows for ${highlights.length} highlights`);
highlightRows.forEach((row, i) => {
  if (squeeze(row[2]) !== highlights[i] || Number(row[3]) !== [...highlights[i]].length || Number(row[4]) !== HIGHLIGHT_LIMIT) {
    throw new Error(`highlights.md: row ${i + 1} of the table (${squeeze(row[2])} | ${row[3]} / ${row[4]}) does not give highlight ${i + 1} with its length (${[...highlights[i]].length} / ${HIGHLIGHT_LIMIT})`);
  }
});
const longestHighlight = Math.max(...highlights.map(bullet => [...bullet].length));

const receipt = {
  generatedAt: new Date().toISOString(),
  author: 'HuaiCheng Sheng',
  affiliation: 'Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China',
  orcid: '0009-0003-2900-6377',
  email: 'ZackSheng@gmail.com',
  totalDeliverablesVerified: auditEntries.length,
  hashing: HASHING,
  journalLimits: {
    journal: 'Information and Software Technology',
    wordCount: {
      formula: '(running text + text of the algorithms + reference list) + 200 x (tables + figures)',
      counted: 'main.tex from \\begin{document} to the bibliography as texcount counts "Words in text" (the abstract, the keywords, the text, the end statements, the text of the two algorithms), the titles of the two invariants and the proposition, and the reference list worded as the apalike style prints it',
      notCounted: 'the title and the author block, the section headings, the captions (those of the algorithms too), labels, the citations in the text and the mathematics; a table or a figure counts 200 words whatever it holds. The count "asPrinted" takes all of these in',
      runningTextAndAlgorithmWords: text.words,
      referenceListWords: references.words,
      references: references.references,
      tables: text.tables,
      figures: text.figures,
      algorithms: text.algorithms,
      wordsPerTableOrFigure: IST_WORDS_PER_TABLE_OR_FIGURE,
      total: istTotal,
      limitSetHere: WORD_GATE,
      journalLimit: IST_WORD_LIMIT,
      asPrinted: {
        source: 'manuscript_print.html, the page that manuscript.pdf is printed from',
        counted: 'every printed word outside the tables and the figures: the title and the author block, the abstract with its headings and the keywords, the section headings with their numbers, the text with its citations and its mathematics as printed, the two algorithms with their captions, the end statements and the reference list as the page prints it; each table and each figure at 200 words, whatever its caption, its body and its notes hold',
        ...printed.parts,
        wordsOutsideTablesAndFigures: printed.wordsOutsideTablesAndFigures,
        tables: printed.tables,
        figures: printed.figures,
        wordsPerTableOrFigure: IST_WORDS_PER_TABLE_OR_FIGURE,
        total: printedTotal,
        referenceListWordsOfTheLatexBuild: references.words,
        totalWithTheReferenceListOfTheLatexBuild: printedTotalLatexList,
        journalLimit: IST_WORD_LIMIT,
        wordsInsideTablesAndFigures: printed.wordsInsideTablesAndFigures
      },
      strict: {
        source: 'manuscript_print.html, the page that manuscript.pdf is printed from',
        counted: 'every printed word, inside and outside the tables and the figures: the title and the author block, the abstract with its headings and the keywords, the section headings, the text, every table with its caption, cells and notes, the figures with their captions and the text inside them, the two algorithms, the boxes and the end statements, with the reference list as the LaTeX build prints it or as the page prints it, whichever is longer; nothing is subtracted, and each table and each figure adds 200 words. The editor\'s count of 9 December 2026 took in the words of the tables and figures and added 200 for each',
        wordsOutsideTablesAndFiguresWithoutTheReferenceList: wordsOutsideTablesAndFiguresWithoutTheList,
        wordsInsideTablesAndFigures: printed.wordsInsideTablesAndFigures,
        referenceListWords: strictReferenceListWords,
        rawFullManuscriptWords,
        tables: printed.tables,
        figures: printed.figures,
        wordsPerTableOrFigure: IST_WORDS_PER_TABLE_OR_FIGURE,
        strictWordCount,
        limitSetHere: STRICT_WORD_GATE,
        journalLimit: IST_WORD_LIMIT,
        withTheReferenceListOfThePage: { referenceListWords: printed.parts.referenceListWords, rawFullManuscriptWords: rawWithThePrintedList, total: strictWithThePrintedList },
        withEachAlgorithmAt200Words: { algorithms: printed.algorithms, total: strictWithAlgorithms },
        whitespaceTokensOfThePrintedBody
      }
    },
    istCoverLetter: { file: 'cover_letter_IST.md', words: coverLetterWords, whitespaceTokens: coverLetterTokens, limits: COVER_LETTER_WORDS, statesFullCount: statedFull[0], statesTotal: statedTotal[0] },
    abstract: { headings: ABSTRACT_HEADINGS, words: abstractWords, limit: ABSTRACT_WORD_LIMIT, sameWordsIn: abstractSources.map(source => source.file) },
    highlights: { count: highlights.length, longest: longestHighlight, limit: HIGHLIGHT_LIMIT, sameTextIn: highlightSources.map(source => source.file) }
  },
  deliverables: auditEntries
};

// Every value of the receipt under a name that says where it stands, a deliverable under its file name.
function flatten(value, name, out) {
  if (Array.isArray(value)) value.forEach((item, i) => flatten(item, `${name}[${item && typeof item.file === 'string' ? item.file : i}]`, out));
  else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) flatten(item, name ? `${name}.${key}` : key, out);
  else out.set(name, JSON.stringify(value));
  return out;
}

const receiptPath = path.join(paperDir, 'SUBMISSION_AUDIT_RECEIPT.json');
const summary = [
  `Word count for the journal: ${istSum}, limit set here ${WORD_GATE}, journal's limit ${IST_WORD_LIMIT}.`,
  `As printed (manuscript_print.html): ${printedSum}; journal's limit ${IST_WORD_LIMIT}.`,
  `Strict count (manuscript_print.html, tables and figures included): ${strictSum}, limit set here ${STRICT_WORD_GATE}, journal's limit ${IST_WORD_LIMIT}.`,
  `Strict count with the reference list of the page: ${rawWithThePrintedList} + ${IST_WORDS_PER_TABLE_OR_FIGURE} x (${printed.tables} + ${printed.figures}) = ${strictWithThePrintedList}; with each of the ${printed.algorithms} algorithms at ${IST_WORDS_PER_TABLE_OR_FIGURE} words too: ${strictWithAlgorithms}; whitespace-separated tokens in the body of the page: ${whitespaceTokensOfThePrintedBody}.`,
  `IST cover letter: ${coverLetterWords} words (${coverLetterTokens} whitespace-separated tokens), limits ${COVER_LETTER_WORDS.min} to ${COVER_LETTER_WORDS.max}; it states ${rawFullManuscriptWords} words in full and ${strictWordCount} by the journal's rule, as computed here.`,
  `Abstract: ${abstractWords} words, headings ${ABSTRACT_HEADINGS.join(' / ')}, the same words in ${abstractSources.map(source => source.file).join(', ')}.`,
  `Highlights: ${highlights.length}, the longest ${longestHighlight} of ${HIGHLIGHT_LIMIT} characters, the same text in ${highlightSources.map(source => source.file).join(', ')}.`
];

if (checkOnly) {
  if (!fs.existsSync(receiptPath)) throw new Error('SUBMISSION_AUDIT_RECEIPT.json not found; run this script without --check to write it');
  const onDisk = flatten(JSON.parse(fs.readFileSync(receiptPath, 'utf8')), '', new Map());
  const fromFiles = flatten(receipt, '', new Map());
  const differing = [...new Set([...onDisk.keys(), ...fromFiles.keys()])].filter(name => name !== 'generatedAt' && onDisk.get(name) !== fromFiles.get(name));
  if (differing.length) {
    console.error(`SUBMISSION_AUDIT_RECEIPT.json does not say what the files say now; ${differing.length} of its values differ:`);
    for (const name of differing.slice(0, 40)) console.error(`  ${name}: the receipt has ${onDisk.get(name) ?? 'no such value'}, the files give ${fromFiles.get(name) ?? 'no such value'}`);
    if (differing.length > 40) console.error(`  and ${differing.length - 40} more`);
    console.error('Nothing was written. Run this script without --check to write the receipt, then reference_update/build_zips.py.');
    process.exit(1);
  }
  console.log(`Checked ${auditEntries.length} deliverables: SUBMISSION_AUDIT_RECEIPT.json says what the files say now. Nothing was written.`);
} else {
  fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2), 'utf8');
  console.log(`Verified ${auditEntries.length} deliverables and wrote SUBMISSION_AUDIT_RECEIPT.json.`);
}
for (const line of summary) console.log(line);
