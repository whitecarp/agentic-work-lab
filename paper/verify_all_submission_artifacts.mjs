import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const paperDir = path.dirname(fileURLToPath(import.meta.url)); // hashes the files next to this script

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const data = fs.readFileSync(filePath);
  hash.update(data);
  return {
    sha256: hash.digest('hex'),
    bytes: data.length
  };
}

const requiredDeliverables = [
  { file: 'manuscript.pdf', role: 'Main manuscript (single-column A4 print of the HTML page), built by build_publication_pdf.mjs; the page count for the journal is that of the LaTeX build of main.tex' },
  { file: 'supplementary_material.pdf', role: 'Online supplementary material (Appendices A–J; Appendix J holds Supplementary Tables S1–S11, Supplementary Figures S1–S3, Supplementary Algorithm S1 and the unabridged text of Sections 3 to 6, 7.2, 7.3 and 8 and of four end statements)' },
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
  { file: 'paper_metrics_summary.json', role: 'Round-one figures (Tables 2 to 5, Supplementary Tables S4 and S5, heartbeat; keys keep the former table numbers, see the script\'s header), recomputed by reproduce_paper_tables.mjs' }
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
// count, and each table and each figure counts as 200 words. This script holds the manuscript to 14,300, so that a
// counter which reads a word differently still stays under the journal's limit:
//
//   (running text + text of the algorithms + reference list) + 200 x (tables + figures) <= 14,300
//
// Running text is main.tex from \begin{document} to the bibliography, counted as texcount counts "Words in text":
// the abstract, the keywords, the end statements and the text of the two algorithms are in; headings, captions,
// labels, citation commands, mathematics and everything inside a table or a figure environment are out (a table or
// a figure is counted at the flat rate, with its caption and its notes). A word is a run of letters and digits
// that may hold single hyphens, apostrophes and full stops: "at-most-once" is one word and "2,737" is two.
// The reference list is every entry of references.bib that main.tex cites, worded as the apalike style prints it
// and counted by the same rule. Compared with texcount 3.1.1 on main.tex and on the built reference list
// (texcount -merge -incbib): the reference list comes out equal, and the running text higher by the nine words in
// the titles of the two invariants and the proposition, which texcount skips.
const IST_WORD_LIMIT = 15000;
const IST_WORDS_PER_TABLE_OR_FIGURE = 200;
const WORD_GATE = 14300;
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

const mainTex = fs.readFileSync(path.join(paperDir, 'main.tex'), 'utf8');
const text = runningText(mainTex);
const references = referenceList(mainTex, fs.readFileSync(path.join(paperDir, 'references.bib'), 'utf8'));
const istTotal = text.words + references.words + IST_WORDS_PER_TABLE_OR_FIGURE * (text.tables + text.figures);
const istSum = `${text.words} (running text and algorithms) + ${references.words} (reference list, ${references.references} entries) + ${IST_WORDS_PER_TABLE_OR_FIGURE} x (${text.tables} tables + ${text.figures} figures) = ${istTotal}`;
if (istTotal > WORD_GATE) {
  throw new Error(`Word count over the limit of ${WORD_GATE} that this script sets (the journal allows ${IST_WORD_LIMIT}): ${istSum}`);
}

// Abstract. The guide asks for a structured abstract with exactly these five headings, in this order; the limit
// applied to its length is 300 words. The headings are read in the three files that carry the abstract.
const ABSTRACT_HEADINGS = ['Context', 'Objectives', 'Methods', 'Results', 'Conclusion'];
const ABSTRACT_WORD_LIMIT = 300;
const abstractSources = [
  { file: 'main.tex', from: '\\begin{abstract}', to: '\\textbf{Keywords:}', heading: /\\textbf\{([A-Za-z ]+):\}/g },
  { file: 'manuscript_print.html', from: '<div class="abstract-title">Abstract</div>', to: '<strong>Keywords:</strong>', heading: /<strong>([A-Za-z ]+):<\/strong>/g },
  { file: 'manuscript_full_EN.md', from: '\n   Abstract\n', to: '**Keywords:**', heading: /\*\*([A-Za-z ]+):\*\*/g }
];
const abstractOf = source => {
  const whole = fs.readFileSync(path.join(paperDir, source.file), 'utf8');
  const start = whole.indexOf(source.from);
  const end = start < 0 ? -1 : whole.indexOf(source.to, start + source.from.length);
  if (end < 0) throw new Error(`${source.file}: the abstract was not found`);
  return whole.slice(start, end);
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

const receipt = {
  generatedAt: new Date().toISOString(),
  author: 'HuaiCheng Sheng',
  affiliation: 'Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China',
  orcid: '0009-0003-2900-6377',
  email: 'ZackSheng@gmail.com',
  totalDeliverablesVerified: auditEntries.length,
  journalLimits: {
    journal: 'Information and Software Technology',
    wordCount: {
      formula: '(running text + text of the algorithms + reference list) + 200 x (tables + figures)',
      runningTextAndAlgorithmWords: text.words,
      referenceListWords: references.words,
      references: references.references,
      tables: text.tables,
      figures: text.figures,
      algorithms: text.algorithms,
      wordsPerTableOrFigure: IST_WORDS_PER_TABLE_OR_FIGURE,
      total: istTotal,
      limitSetHere: WORD_GATE,
      journalLimit: IST_WORD_LIMIT
    },
    abstract: { headings: ABSTRACT_HEADINGS, words: abstractWords, limit: ABSTRACT_WORD_LIMIT }
  },
  deliverables: auditEntries
};

fs.writeFileSync(path.join(paperDir, 'SUBMISSION_AUDIT_RECEIPT.json'), JSON.stringify(receipt, null, 2), 'utf8');
console.log(`Verified ${auditEntries.length} deliverables and wrote SUBMISSION_AUDIT_RECEIPT.json.`);
console.log(`Word count for the journal: ${istSum}, limit set here ${WORD_GATE}, journal's limit ${IST_WORD_LIMIT}. Abstract: ${abstractWords} words, headings ${ABSTRACT_HEADINGS.join(' / ')}.`);
