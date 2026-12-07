// Builds the submission extras next to this script: highlights, graphical abstract,
// declarations with code metadata, the cover letter for Information and Software Technology (IST) and the
// letters that were written for three earlier target journals (JSS, IEEE TEM, IJPM).
// Every figure quoted here is one the manuscript reports. Those of round one are recomputed by
// paper/reproduce_paper_tables.mjs. The results of round two that the highlights, the graphical abstract and the
// IST letter quote stand in Tables 6 to 8 of the manuscript, which paper/round2_tables.mjs writes from the two
// frozen outputs of the round-two analysis. The statements are copies of the manuscript's. No figure is computed
// here. The script stops before it writes anything while a statement differs from the manuscript's, while the
// IST letter gives another number of tables, figures, algorithms or references than the manuscript's source
// holds, or while a statement or the date of the IST letter still holds a passage for the account owner to set.
// The manuscript prints no copy of the highlights, so they are checked for their number and length only.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const paperDir = path.dirname(fileURLToPath(import.meta.url));

const edgePaths = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
];
const browserExe = edgePaths.find(p => fs.existsSync(p));
if (!browserExe) throw new Error('No Chromium browser found for PDF compilation');

function htmlToPdf(htmlPath, pdfPath) {
  execFileSync(browserExe, ['--headless', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${pdfPath}`, 'file:///' + htmlPath.replace(/\\/g, '/')], { stdio: 'ignore' });
}

const title = 'Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations';
const authorLine = 'HuaiCheng Sheng (Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China | ORCID: 0009-0003-2900-6377)';

const baseCss = `
  @page { size: A4 portrait; margin: 18mm 18mm 18mm 18mm; }
  body { font-family: "Times New Roman", Georgia, serif; font-size: 10.5pt; line-height: 1.52; color: #111827; margin: 0; padding: 0; }
  h1 { font-size: 16pt; font-weight: bold; color: #0f172a; margin: 0 0 8pt 0; border-bottom: 1.5pt solid #0f172a; padding-bottom: 6pt; }
  h2 { font-size: 12.5pt; font-weight: bold; color: #1e3a8a; margin: 14pt 0 6pt 0; border-bottom: 0.5pt solid #cbd5e1; padding-bottom: 3pt; }
  p { margin: 0 0 7pt 0; text-align: justify; }
  ul, ol { margin: 0 0 8pt 0; padding-left: 18pt; }
  li { margin-bottom: 4pt; }
  table { width: 100%; border-collapse: collapse; margin: 8pt 0 12pt 0; font-size: 9.2pt; }
  th { border-top: 1.5pt solid #0f172a; border-bottom: 1pt solid #0f172a; padding: 5pt 6pt; text-align: left; background: #f8fafc; font-weight: bold; }
  td { border-bottom: 0.5pt solid #cbd5e1; padding: 4.5pt 6pt; vertical-align: top; }
  tr:last-child td { border-bottom: 1.5pt solid #0f172a; }
  code { font-family: "Consolas", "Courier New", monospace; font-size: 9pt; background: #f1f5f9; padding: 1pt 3pt; border-radius: 2pt; }
  .page-break { page-break-before: always; }
`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mdToHtml = md => md.split('\n').map(l => esc(l)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/`(.+?)`/g, '<code>$1</code>')).join('\n');

// ---------------------------------------------------------------------------
// 0. The end statements, copied from the manuscript
// ---------------------------------------------------------------------------
// Each statement is the text of the statement at the end of the manuscript (build_publication_pdf.mjs, after
// Section 8), word for word and in the manuscript's order, written as Markdown: code in backticks, titles of
// the artifacts between asterisks. A change there is made here too. A passage that the account owner still has
// to set is wrapped in [[...]], there and here, with the proposed wording inside it where there is one.
// The checks before the first file is written (below the highlights) stop the build while a statement here
// differs from the manuscript's or still holds such a passage.
const statementHeadings = {
  credit: 'CRediT Authorship Contribution Statement',
  funding: 'Funding',
  ethics: 'Ethics and Data Protection Statement',
  dataAndCode: 'Data and Code Availability Statement',
  competingInterest: 'Declaration of Competing Interest',
  generativeAi: 'Declaration of Generative AI and AI-Assisted Technologies in the Manuscript Preparation Process'
};
const statements = {
  credit: `**HuaiCheng Sheng:** Conceptualization, Methodology, Software, Validation, Formal analysis, Investigation, Resources, Data curation, Writing – original draft, Writing – review & editing, Visualization, Supervision, Project administration.`,
  funding: `This research was supported by the internal research and engineering resources of Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China. It did not receive any specific grant from funding agencies in the public, commercial or not-for-profit sectors. Google Cloud promotional credits paid for video generation only after the evidence window of round one (26 October–3 November 2026); none of the videos in that window was made with them. Some of the everyday videos that the author released through the tool during round two were generated with those credits. The test clips of the study were not: they are plain test patterns made on the author's computer. No vendor had any role in the study design, the data, the writing or the decision to submit. The author paid personally for the subscriptions to the AI services used in the study and in preparing this article.`,
  ethics: `No ethics committee reviewed this study. The author chose this route on 10 November 2026, before the protocol of round two was sealed, and the protocol sets protections in place of a review. Round one involved no participant other than the author: it analyses the author's own operational records, the author's channel analytics and public platform metadata, and its exported records exclude credentials, raw client logs, private messages and viewer personal data (\`data/production-update-2026-11-03.json\`, field \`excluded\`). Round two ran on the author's own accounts, and every write on them had the author's own go-ahead. Its published journal holds fixed words, identifiers, digests, times and version strings and nothing that a person typed; post identifiers appear only as pseudonyms made with a secret that stays on the author's computer; and the captured output of commands, the author's own words, screenshots, cookies, tokens and sign-in files are not published. Its test posts were private posts of plain test patterns, and each was removed at the end of its run, by the tool's delete or by the author's hand. The protocol also planned a second site with one consenting volunteer, under these protections: one informed adult volunteer; written consent before the first run; the volunteer's own computer and accounts; the volunteer's own go-ahead for every write; the right to refuse any action or to stop without a reason; no payment; private or unlisted test posts only; and nothing published that could identify the volunteer or the volunteer's accounts. The second site did not start, and no data from it exists. Most platforms' terms restrict automated access; the study acted on the author's own accounts only.`,
  dataAndCode: `The data and scripts are available at \`https://github.com/whitecarp/agentic-work-lab\` under the MIT licence (commit \`91251e8eec69f8f181fcb702a4ad555a6f92000a\`; archived at \`https://doi.org/10.5281/zenodo.24758398\`). The sources of this manuscript and of its supplementary material are on branch \`paper/ist-submission\` of the same repository, where the data, the sealed protocol, the frozen and the corrected analysis script and their outputs are those of the archived commit, unchanged. The four round-one inputs are identified at tag \`paper-data-snapshot-e3205d6\`, and the software evaluated in round one is \`https://github.com/whitecarp/publishops-crosscast\` at commit \`75b7abcdd97de3e6a0b11df70742ea275d2422f2\` (MIT); \`node paper/reproduce_paper_tables.mjs --check\` recomputes the figures in Tables 2 to 5 and Supplementary Tables S4 and S5 and the heartbeat timings from those fixed commits and reports any difference. The evidence of round two is at tag \`round2-owner-close-20261129\` (commit \`c0d889d\`), under \`data/round2/\`; the protocol with its amendments, Annex A, the rules card and the file of planned counts, sealed at tag \`round2-protocol-v1.0\` (commit \`f5e3693\`), are in \`docs/round2/\`; the corrected script and its two outputs are in \`paper/round2-correction-1/\` and \`data/round2-correction-1/\`; and the study version of *CrossCast* is commit \`b6de2ae\` of the repository named above (tag \`round2-study-freeze-20261119\`). Each frozen output can be verified with the commands in \`data/round2/analysis/README.md\` and each corrected output with those in \`data/round2-correction-1/README.md\`, and, on that branch, \`paper/round2_tables.mjs --check\` compares Tables 6 to 8 and Supplementary Tables S7 to S9 with a fresh build. Excluded from publication are the captured output of commands, the secrets behind the pseudonyms, the account owner's own words, screenshots, session notes and the daily working records, and nothing about the second site's volunteer is published. The supplementary material gives this statement unabridged, with the contents of each folder and a note on line endings (Section J.8).`,
  competingInterest: `The author is affiliated with Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., and is the developer and maintainer of the open-source artifacts evaluated in this study (*Agentic Work Lab* and *PublishOps CrossCast*); the author plans to sell a separate add-on to *PublishOps CrossCast* (official-API publishing, operations reports and e-mail reminders). When this article was written (November 2026) the add-on was not on sale and had produced no revenue, and nobody had been charged for *PublishOps CrossCast*. The same held when the article was revised after round two (December 2026). The add-on is not part of either evaluated version and is not needed to reproduce the study; favourable findings about the free tool could help its future sales. The author declares no other competing financial interests or personal relationships that could have appeared to influence the work reported in this paper.`,
  generativeAi: `During the preparation of this work the author used Google Antigravity with Gemini models (Google) to produce the first draft of the manuscript text, tables and build scripts from the project records, and Claude through Claude Code (Anthropic) to check the reported figures against the data and code, to restructure and rewrite sections, to check and correct the reference list, to generate the LaTeX source and to write the scripts that draw Figures 1 and 2 and Supplementary Figures S1 to S3. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article.

For the revision that added round two, the author used Claude through Claude Code (Anthropic) to write the study protocol, its measures and its reviews, to write the script that builds Tables 6 to 8, Supplementary Tables S7 to S9 and Tables I.1 to I.14 from the frozen outputs and to draft the text of the revision; Gemini (Google) to edit the prose of the revision; and Codex (OpenAI) to check every number of the revision against the frozen outputs. The same three agents were part of the study: Gemini ran the study's commands on the author's accounts, Codex built the recording tools and the analysis script and ran the daily checks and the analysis, and Claude touched no account (Section 3.4). In round one the agents of Sections 3.3 and 4.1 were part of the studied system; that role is separate from the help with writing named above. In round two Gemini, Codex and Claude were both part of the study and aids in preparing this revision. For the revision that shortened the article and regrouped its limits by class of validity, the author used Claude through Claude Code (Anthropic) to condense and restructure the text, to move detailed tables, figures and the unabridged text of Sections 3 to 6, 7.2, 7.3 and 8 into the supplementary material, and to check that no reported figure, bound or limit had changed. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article. No AI tool is listed as an author.`
};

// ---------------------------------------------------------------------------
// 1. Highlights (Elsevier: 3-5 bullets, at most 85 characters each including spaces)
// ---------------------------------------------------------------------------
// The highlights are a file of their own: the manuscript prints no copy of them. Should a Research Highlights box
// return to build_publication_pdf.mjs, the check below compares the two lists and names each bullet that differs.
// The list gives the receipt rule at the centre of the design, the gate and the binding of a release to its
// plan, and for round two the pre-registered protocol at one site with no claim refuted, the first bound over
// counted runs and the checklist with the second site that did not start. Round one's results stand in the
// abstract.
const highlights = [
  'Write-ahead receipts latch to UNKNOWN before a non-idempotent final press',
  'Deterministic admission gate; SHA-256 digests bind releases to the reviewed plan',
  'Pre-registered fault injection on real accounts, one site: none of 9 claims refuted',
  '0 duplicate posts in 24 counted fault runs (one-sided 95% upper bound 11.8%)',
  '4 of 19 checklist rows Confirmed; claims narrowed to them; second site not started'
];
if (highlights.length < 3 || highlights.length > 5) throw new Error(`Elsevier asks for 3 to 5 highlights; this list has ${highlights.length}`);
for (const h of highlights) if ([...h].length > 85) throw new Error(`Highlight over 85 characters (${[...h].length}): ${h}`);

// Two things of the IST cover letter (section 4) are set here, so that the checks below see them before the
// first file is written.
// Its date: the month in which the article is submitted, which is the account owner's to set.
// The counts in its closing paragraph: how many tables, figures, algorithms and references the manuscript has.
// They are typed here once, and the checks count them again in the manuscript's source.
const istLetterDate = 'December 2026';
const istLetterCounts = { tables: 8, figures: 2, algorithms: 2, references: 38 };
// The JSS letter describes the longer version of the manuscript that it accompanied. It is kept word for word,
// with its date and the counts of that version, and is no longer compared with the manuscript.
const jssLetterDate = 'December 2026';
const jssLetterCounts = { tables: 17, figures: 5, algorithms: 3, references: 50 };

// Checks against the manuscript, before the first file is written. build_publication_pdf.mjs is read as text and
// is not run: each statement is taken from under its heading there and the highlights from the Research
// Highlights box, and their HTML is turned into the Markdown used here. Nothing is built while a statement or a
// highlight differs from the manuscript's, while a count in the IST letter differs from the manuscript's source,
// or while a statement or the date of the IST letter still holds a passage for the account owner.
const manuscriptSource = fs.readFileSync(path.join(paperDir, 'build_publication_pdf.mjs'), 'utf8');
const between = (from, to) => {
  const start = manuscriptSource.indexOf(from);
  const end = manuscriptSource.indexOf(to, start + from.length);
  return start < 0 || end < 0 ? '' : manuscriptSource.slice(start, end);
};
const asMarkdown = html => html.trim()
  .replace(/<strong>(.*?)<\/strong>/g, '**$1**').replace(/<em>(.*?)<\/em>/g, '*$1*').replace(/<code>(.*?)<\/code>/g, '`$1`')
  .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”')
  .replace(/&lsquo;/g, '‘').replace(/&rsquo;/g, '’').replace(/&amp;/g, '&');
const firstDifference = (here, there) => {
  let i = 0;
  while (i < here.length && here[i] === there[i]) i++;
  const from = Math.max(0, i - 20);
  return `here "${here.slice(from, i + 40)}", in the manuscript "${there.slice(from, i + 40)}"`;
};
const stops = [];
for (const [key, heading] of Object.entries(statementHeadings)) {
  const section = between(`<h2>${heading}</h2>`, '<h2>');
  const theirs = [...section.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => asMarkdown(m[1])).join('\n\n');
  if (!section) stops.push(`The statement "${heading}" was not found in build_publication_pdf.mjs`);
  else if (statements[key] !== theirs) stops.push(`The statement "${heading}" is not the manuscript's, word for word: ${firstDifference(statements[key], theirs)}`);
  for (const mark of statements[key].match(/\[\[[^\]]*\]\]/g) || []) stops.push(`The account owner still has to set: ${mark.slice(0, 160)}`);
}
// A manuscript without a highlights box leaves nothing to compare.
const boxHighlights = [...between('<div class="highlights-box">', '</div>').matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => asMarkdown(m[1]));
for (let i = 0; boxHighlights.length && i < Math.max(highlights.length, boxHighlights.length); i++) {
  const here = highlights[i] ?? '', there = boxHighlights[i] ?? '';
  if (here !== there) stops.push(`Highlight ${i + 1} differs from the manuscript's Research Highlights box: here "${here}", in the manuscript "${there}"`);
}
// The IST cover letter. Its date is the account owner's to set. The counts of its closing paragraph are counted
// again in the manuscript's source: a table is a typed table caption or one of the generated tables of round two,
// a figure is a figure caption, an algorithm is an algorithm box and a reference is an entry of the reference list.
for (const mark of istLetterDate.match(/\[\[[^\]]*\]\]/g) || []) stops.push(`The account owner still has to set: ${mark.slice(0, 160)}`);
const countInManuscript = pattern => (manuscriptSource.match(pattern) || []).length;
const manuscriptCounts = {
  tables: countInManuscript(/<caption>Table \d+:/g) + countInManuscript(/\$\{round2Tables\[\d+\]\}/g),
  figures: countInManuscript(/<div class="figure-caption">/g),
  algorithms: countInManuscript(/<div class="algo-box"/g),
  references: (between('<ol class="ref-list">', '</ol>').match(/<li>/g) || []).length
};
for (const [what, count] of Object.entries(istLetterCounts)) {
  if (manuscriptCounts[what] !== count) stops.push(`The IST cover letter says ${count} ${what}; the manuscript's source (build_publication_pdf.mjs) holds ${manuscriptCounts[what]}`);
}
if (stops.length) {
  console.error(`STOPPED: ${stops.length} point(s) to settle before the extras are built. Nothing was written.`);
  stops.forEach(point => console.error('  - ' + point));
  process.exit(1);
}

const highlightsMd = `# Highlights

**Manuscript:** ${title}
**Author:** ${authorLine}

${highlights.map(h => `- ${h}`).join('\n')}

| # | Highlight | Characters (incl. spaces) |
| :--- | :--- | :---: |
${highlights.map((h, i) => `| ${i + 1} | ${h} | ${[...h].length} / 85 |`).join('\n')}
`;
fs.writeFileSync(path.join(paperDir, 'highlights.md'), highlightsMd, 'utf8');
fs.writeFileSync(path.join(paperDir, 'highlights_print.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>
<h1>Highlights</h1>
<p><strong>Manuscript:</strong> ${esc(title)}</p>
<p><strong>Author:</strong> ${esc(authorLine)}</p>
<ul>
${highlights.map(h => `<li>${esc(h)}</li>`).join('\n')}
</ul>
<table><thead><tr><th>#</th><th>Highlight</th><th>Characters (incl. spaces)</th></tr></thead><tbody>
${highlights.map((h, i) => `<tr><td>${i + 1}</td><td>${esc(h)}</td><td>${[...h].length} / 85</td></tr>`).join('\n')}
</tbody></table>
</body></html>`, 'utf8');
htmlToPdf(path.join(paperDir, 'highlights_print.html'), path.join(paperDir, 'highlights.pdf'));

// ---------------------------------------------------------------------------
// 2. Graphical abstract (SVG and a one-page landscape PDF)
// ---------------------------------------------------------------------------
// A column holds at most 14 lines, 23 px apart, and SVG text does not wrap. A line starts 18 px inside its
// 400 px box, so 382 px reach the border; the widest line now measures about 337 px in 14.2 px Arial.
const col = (x, y, w, h, head, color, lines) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#ffffff" stroke="${color}" stroke-width="2"/>
  <rect x="${x}" y="${y}" width="${w}" height="40" rx="10" fill="${color}"/>
  <rect x="${x}" y="${y + 30}" width="${w}" height="10" fill="${color}"/>
  <text x="${x + w / 2}" y="${y + 26}" font-size="17" font-weight="bold" text-anchor="middle" fill="#ffffff">${esc(head)}</text>
  ${lines.map(([t, bold], i) => `<text x="${x + 18}" y="${y + 70 + i * 23}" font-size="14.2" ${bold ? 'font-weight="bold" ' : ''}fill="#111827">${esc(t)}</text>`).join('\n  ')}`;
const graphicalAbstractSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1328 531" width="1328" height="531" font-family="Arial, Helvetica, sans-serif">
  <rect x="0" y="0" width="1328" height="531" fill="#f8fafc"/>
  <text x="664" y="34" font-size="21" font-weight="bold" text-anchor="middle" fill="#0f172a">Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery</text>
  <text x="664" y="58" font-size="14" text-anchor="middle" fill="#334155">Design Science study · HuaiCheng Sheng, Agentic Work Lab · Agentic Work Lab and PublishOps CrossCast</text>
  ${col(20, 76, 400, 400, 'Problem', '#9a3412', [
    ['Agents now act on platforms whose', true], ['actions cannot be undone', true],
    ['• A retried upload can publish twice:', false], ['  web submission offers no idempotency key', false],
    ['• An approved plan can drift from the', false], ['  file that is actually uploaded', false],
    ['• Young AI-series videos and years-old', false], ['  videos invite false claims of AI gains', false],
    ['Research questions: governance design (RQ1),', true], ['idempotent release (RQ2), evidence (RQ3),', true],
    ['sealed field evaluation (RQ4)', true]
  ])}
  ${col(464, 76, 400, 400, 'Four governance layers', '#1e3a8a', [
    ['1  Admission gate (planRun)', true], ['   owner, stop flag, running lock, authorized', false], ['   due jobs → a plan, never an action', false],
    ['2  Content binding', true], ['   --confirm must present the plan digest;', false], ['   media checked by SHA-256', false],
    ['3  At-most-once receipt', true], ['   saved as UNKNOWN before the final press;', false], ['   a further press only on an unsubmitted draft', false],
    ['4  End-to-end read-back + people', true], ['   read-back closes the gate; a person', false], ['   settles in-doubt cases', false]
  ].slice(0, 14))}
  ${col(908, 76, 400, 400, 'Evidence from two rounds', '#166534', [
    ['Round one (26 Oct–3 Nov 2026)', true],
    ['• 69-record journal: 1 platform write,', false], ['no replayed upload recorded', false],
    ['• Douyin read-back timed out: receipt kept', false], ['UNKNOWN, no re-upload, owner confirmed', false],
    ['• 2,737 offline test functions (commit 75b7abc)', false],
    ['Round two (19–29 Nov 2026), one site', true],
    ['• Sealed protocol with planned faults on real accounts', false],
    ['• No claim was refuted; 0 duplicates in 24 counted', false], ['fault runs (one-sided 95% upper bound 11.8%)', false],
    ['• Frozen script\'s verdict “observed failures”:', false], ['one rejected command left no code stamp', false],
    ['• 4 of 19 checklist rows are Confirmed;', false], ['each claim is narrowed to those rows', false]
  ])}
  <text x="442" y="282" font-size="30" text-anchor="middle" fill="#64748b">→</text>
  <text x="886" y="282" font-size="30" text-anchor="middle" fill="#64748b">→</text>
  <text x="664" y="505" font-size="14" text-anchor="middle" fill="#334155">Single-case evidence from one laboratory in two rounds · code, data, the sealed protocol and recomputation scripts are public</text>
</svg>`;
fs.writeFileSync(path.join(paperDir, 'graphical_abstract.svg'), graphicalAbstractSvg, 'utf8');
fs.writeFileSync(path.join(paperDir, 'graphical_abstract_print.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page { size: 1328px 531px; margin: 0; } html, body { margin: 0; padding: 0; } svg { display: block; }
</style></head><body>${graphicalAbstractSvg}</body></html>`, 'utf8');
htmlToPdf(path.join(paperDir, 'graphical_abstract_print.html'), path.join(paperDir, 'graphical_abstract.pdf'));

// ---------------------------------------------------------------------------
// 3. Declarations and code metadata
// ---------------------------------------------------------------------------
// Sections 2 to 7 print the statements of section 0 of this script; the HTML page is cut at the heading below.
const codeMetadataHeading = '8. Code metadata';
const declarationsMd = `# Author Declarations, CRediT Statement and Code Metadata

## 1. Manuscript and author
- **Title:** ${title}
- **Author:** HuaiCheng Sheng
- **Affiliation:** Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
- **Corresponding author e-mail:** \`ZackSheng@gmail.com\`
- **ORCID:** \`0009-0003-2900-6377\` (https://orcid.org/0009-0003-2900-6377)

## 2. CRediT author statement

${statements.credit}

## 3. Declaration of competing interest

${statements.competingInterest}

## 4. Funding

${statements.funding}

## 5. Ethics and data protection

${statements.ethics}

## 6. Data and code availability

${statements.dataAndCode}

## 7. Declaration of generative AI and AI-assisted technologies in the manuscript preparation process

${statements.generativeAi}

## ${codeMetadataHeading}
| Nr. | Code metadata description | Value |
| :--- | :--- | :--- |
| C1 | Current code version | publishops-crosscast v0.16.0 (evaluated main-branch commit \`75b7abc\`, round one); round two evaluated the study version, commit \`b6de2ae\` (tag \`round2-study-freeze-20261119\`); agentic-work-lab package 0.1.0 (round-two tools and analysis script as frozen at commit \`0b04078\`) |
| C2 | Permanent link to code/repository | https://github.com/whitecarp/publishops-crosscast and https://github.com/whitecarp/agentic-work-lab |
| C3 | Paper sources and reproduction scripts | \`paper/\` folder of agentic-work-lab (\`reproduce_paper_tables.mjs\`, \`build_publication_pdf.mjs\`, \`sync_main_tex.mjs\`; for round two \`reproduce_round2_tables.mjs\`, the frozen analysis script, and \`round2_tables.mjs\`, which writes Tables 6 to 8 of the manuscript and Supplementary Tables S7 to S9) |
| C4 | Legal code licence | publishops-crosscast: MIT (bundled bili-cli v1.2.1: MIT). agentic-work-lab: MIT (\`LICENSE\` in the repository root; no licence file at data snapshot commit \`e3205d6\`) |
| C5 | Code versioning system | Git (GitHub) |
| C6 | Languages, tools and services | Python (CrossCast at \`75b7abc\`: 123 source files, 26,972 lines, of which 42 files are the bundled bili-cli; 126 test files with 2,737 test functions); Node.js (laboratory scripts, no package dependencies). Main Python dependencies: Typer, httpx, Patchright, Pillow, curl_cffi, twitter-text-parser; bili-cli also needs bilibili-api-python (GPL-3.0-or-later), installed separately |
| C7 | Requirements and operating environments | Python 3.10–3.14 (GitHub CI checks for \`75b7abc\` passed on all five); Node.js 20 or later. Package metadata lists Windows, Linux and macOS; installation acceptance on a fresh computer and across operating systems is recorded as not yet completed |
| C8 | Documentation | README_EN.md and docs/ in both repositories (for example \`docs/research-method_EN.md\`, \`docs/model-workflow_EN.md\`, CrossCast \`docs/VALIDATION_EN.md\`); online supplementary material |
| C9 | Support e-mail | ZackSheng@gmail.com |
`;
fs.writeFileSync(path.join(paperDir, 'declarations_and_credit.md'), declarationsMd, 'utf8');
const declRows = declarationsMd.match(/\| C\d[\s\S]*?\n(?=\n|$)/g).join('').trim().split('\n').map(r => r.split('|').slice(1, -1).map(c => c.trim()));
fs.writeFileSync(path.join(paperDir, 'declarations_print.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>
<h1>Author Declarations, CRediT Statement and Code Metadata</h1>
${mdToHtml(declarationsMd.split(`## ${codeMetadataHeading}`)[0].replace(/^# .*\n/, ''))
  .replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^- (.*)$/gm, '<li>$1</li>').replace(/(<li>[\s\S]*?<\/li>)(?!\n<li>)/g, '<ul>$1</ul>')
  .split(/\n{2,}/).map(b => /^<(h2|ul)/.test(b.trim()) ? b : `<p>${b}</p>`).join('\n')}
<h2>${codeMetadataHeading}</h2>
<table><thead><tr><th>Nr.</th><th>Code metadata description</th><th>Value</th></tr></thead><tbody>
${declRows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${mdToHtml(r[2])}</td></tr>`).join('\n')}
</tbody></table>
</body></html>`, 'utf8');
htmlToPdf(path.join(paperDir, 'declarations_print.html'), path.join(paperDir, 'declarations_and_credit.pdf'));

// ---------------------------------------------------------------------------
// 4. Cover letters
// ---------------------------------------------------------------------------
// The IST letter (section 6, below) is the letter of the present manuscript and the only one that is checked
// against it. The three letters of this section were written for earlier target journals and are out of date:
// they are left word for word as they were. The JSS letter covers both rounds and describes the longer version
// of the manuscript that it accompanied; the IEEE TEM and IJPM letters and the journal-neutral letter
// (section 5) describe round one alone, with the paragraphs in `shared`, the date "November 2026" and, for the
// neutral letter, the round-one pitch below.
const shared = {
  evidence: 'This study evaluates the framework in a nine-day field deployment (26 October–3 November 2026) in one creator–engineering laboratory. A 69-record operational journal records one platform write and no replayed upload; when Douyin\'s programmatic read-back timed out after the single final submission, the receipt stayed UNKNOWN, nothing was re-submitted, and the owner confirmed the work by phone. In one instrumented Instagram publication, 92.32% of the 412.217 s publish command was the wait after Share. The evaluated release software (PublishOps CrossCast, commit 75b7abc) carries 2,737 offline test functions, and 30 video versions (2.21 GB) are archived with recorded SHA-256 digests.',
  honesty: 'The study is a single-case design science evaluation. The manuscript states the assumptions under which automated re-submission cannot occur, reports every figure descriptively, keeps human-led and AI-assisted cohorts apart rather than comparing them causally, and publishes the data, code and a script that recomputes every reported figure.',
  close: 'The manuscript (11 tables, 5 figures, 3 algorithms, 50 references; 24 pages as a single-column PDF, 32 pages in the single-column LaTeX build) is accompanied by online supplementary material. It is original, has not been published previously, and is not under consideration elsewhere.'
};
const roundOnePitch = 'LLM agents increasingly act on production systems that cannot undo or de-duplicate their actions. Consumer publishing platforms offer no idempotency key for web submission, so an agent that retries an uncertain upload can publish twice. Following Design Science Research, this study designs and evaluates a four-layer governance architecture implemented in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast: a deterministic admission gate, binding of each release command to the digest of the reviewed plan, a receipt state machine that is saved as UNKNOWN before the single final submission and never re-submits automatically, and independent read-back with escalation to a person.';
const letters = [
  { key: 'A', journal: 'Journal of Systems and Software', publisher: 'Elsevier', to: 'The Editors-in-Chief, Journal of Systems and Software',
    date: jssLetterDate,
    pitch: 'LLM agents increasingly act on production systems that cannot undo or de-duplicate their actions. Consumer publishing platforms offer no idempotency key for web submission, so an agent that retries an uncertain upload can publish twice. Following Design Science Research, this study designs and evaluates a four-layer governance architecture implemented in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast: a deterministic admission gate, binding of each release command to the digest of the reviewed plan, a receipt state machine that is saved as UNKNOWN before the final submission and presses again only if the platform still shows an unsubmitted draft, and independent read-back with escalation to a person.',
    evidence: [
      'The evaluation has two rounds, which the manuscript reports side by side. Round one rests on the records of nine days (26 October–3 November 2026) in one creator–engineering laboratory and on offline tests. A 69-record operational journal records one platform write and no replayed upload; when Douyin\'s programmatic read-back timed out after the single final submission, the receipt stayed UNKNOWN, nothing was re-submitted, and the owner confirmed the work by phone. In one instrumented Instagram publication, 92.32% of the 412.217 s publish command was the wait after Share. The release software evaluated in round one (PublishOps CrossCast, commit 75b7abc) carries 2,737 offline test functions, and 30 video versions (2.21 GB) are archived with recorded SHA-256 digests.',
      'Round two is a field study on real accounts under a protocol that was sealed before its first run, with planned faults on private test posts and the account owner\'s own look at the platform as ground truth; its counted phase covers eleven days at one site (19–29 November 2026). No claim was refuted: 0 duplicates in 24 counted fault runs (one-sided 95% upper bound 11.8%), where on Douyin 10 of the 12 runs ended with nothing posted. The frozen analysis script\'s printed verdict is nevertheless “observed failures”, because one rejected command left no code stamp. One post-close correction of the script, provided for by the protocol, changed no claim, no bound and not that verdict word. Four of the nineteen rows of the capability checklist are Confirmed; the manuscript therefore narrows each claim to the confirmed rows. A second site was planned; it did not start, and no data from it exists.'
    ],
    fit: 'For JSS readers, the contribution is a reusable engineering pattern for agentic release operations: at-most-once submission with an explicit proposition and its assumptions, mapped to concrete code and an offline test suite, together with a reproducible evidence package.',
    honesty: 'The study remains a single-case design science evaluation. The manuscript states the assumptions under which automated re-submission cannot occur; reports the figures of round one descriptively; gives each safety result of round two as the number of failures in n runs, with a one-sided 95% upper bound scoped to the executed scenarios rather than everyday operational rates; keeps human-led and AI-assisted cohorts apart rather than comparing them causally; and publishes the code, the data, the sealed protocol and the recomputation scripts.',
    close: `The manuscript (${jssLetterCounts.tables} tables, ${jssLetterCounts.figures} figures, ${jssLetterCounts.algorithms} algorithms, ${jssLetterCounts.references} references) is accompanied by online supplementary material. It is original, has not been published previously, and is not under consideration elsewhere.` },
  { key: 'B', journal: 'IEEE Transactions on Engineering Management', publisher: 'IEEE', to: 'The Editor-in-Chief, IEEE Transactions on Engineering Management',
    pitch: 'Engineering managers who delegate delivery work to AI agents must decide who may authorize an irreversible step and on what evidence. Following Design Science Research and stage-gate control theory, this study formalizes four software-enforced governance layers for human–AI collaborative delivery and implements them in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast. The study reads stage gates as commit protocols: admission control at the gate, content binding of approvals, at-most-once commitment, end-to-end verification, and human resolution of in-doubt outcomes.',
    fit: 'For IEEE TEM readers, the contribution links technology-management theory on stage gates, configuration management and human–automation authority to an operational design whose behaviour can be checked, and it shows where human work moves when automation is made safe.' },
  { key: 'C', journal: 'International Journal of Project Management', publisher: 'Elsevier', to: 'The Editors, International Journal of Project Management',
    pitch: 'Project governance research separates the framework that assigns decision rights from the management of execution. When AI agents execute project work, that separation must hold at the moment of action. Following Design Science Research, this study designs and evaluates a human-in-the-loop governance framework for multi-agent, multi-platform delivery, implemented in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast, and proposes reading stage gates as commit protocols in which approvals bind to content and irreversible steps happen at most once.',
    fit: 'For IJPM readers, the contribution extends project governance and stage-gate theory to AI-executed project work and demonstrates a reporting protocol that keeps descriptive project evidence apart from causal claims about AI.' }
];
// The paragraphs of a letter between its opening line and its signature, in order. A letter without paragraphs
// of its own for the evidence, the limits or the closing takes the shared ones.
const letterBody = l => [l.pitch, ...(l.evidence ?? [shared.evidence]), l.fit, l.honesty ?? shared.honesty, l.close ?? shared.close];
// The date line of a letter: its own where it has one, and otherwise the date of the round-one letters.
const letterDate = l => l.date ?? 'November 2026';
const letterMd = l => `## Option ${l.key}: ${l.journal} (${l.publisher})

**Date:** ${letterDate(l)}
**To:** ${l.to}
**Subject:** Submission of an original research article — "${title}"

Dear Editor,

Please consider the enclosed manuscript, "${title}", for publication in *${l.journal}*.

${letterBody(l).join('\n\n')}

Sincerely,
HuaiCheng Sheng
Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377
`;
const coverLettersMd = `# Cover Letters for Three Target Journals

${letters.map(letterMd).join('\n---\n\n')}`;
fs.writeFileSync(path.join(paperDir, 'cover_letters_3_journals.md'), coverLettersMd, 'utf8');
fs.writeFileSync(path.join(paperDir, 'cover_letters_3_print.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>
${letters.map((l, i) => `${i ? '<div class="page-break"></div>' : ''}
<h1>Cover Letter — ${esc(l.journal)}</h1>
<p><strong>Date:</strong> ${esc(letterDate(l))}<br><strong>To:</strong> ${esc(l.to)}<br><strong>Subject:</strong> Submission of an original research article — &ldquo;${esc(title)}&rdquo;</p>
<p>Dear Editor,</p>
<p>Please consider the enclosed manuscript, &ldquo;${esc(title)}&rdquo;, for publication in <em>${esc(l.journal)}</em>.</p>
${letterBody(l).map(p => `<p>${esc(p)}</p>`).join('\n')}
<p>Sincerely,<br>HuaiCheng Sheng<br>Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China<br>E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377</p>`).join('\n')}
</body></html>`, 'utf8');
htmlToPdf(path.join(paperDir, 'cover_letters_3_print.html'), path.join(paperDir, 'cover_letters_3_journals.pdf'));

const slugByKey = { A: 'JSS', B: 'IEEE_TEM', C: 'IJPM' };
for (const l of letters) {
  const slug = slugByKey[l.key];
  const singleMd = letterMd(l).replace(/^## Option [A-C]: [^\n]+\n\n/, '');
  fs.writeFileSync(path.join(paperDir, `cover_letter_${slug}.md`), singleMd, 'utf8');
  const tmpHtml = path.join(paperDir, `cover_letter_${slug}_print.html`);
  fs.writeFileSync(tmpHtml, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>
<h1>Cover Letter — ${esc(l.journal)}</h1>
<p><strong>Date:</strong> ${esc(letterDate(l))}<br><strong>To:</strong> ${esc(l.to)}<br><strong>Subject:</strong> Submission of an original research article — &ldquo;${esc(title)}&rdquo;</p>
<p>Dear Editor,</p>
<p>Please consider the enclosed manuscript, &ldquo;${esc(title)}&rdquo;, for publication in <em>${esc(l.journal)}</em>.</p>
${letterBody(l).map(p => `<p>${esc(p)}</p>`).join('\n')}
<p>Sincerely,<br>HuaiCheng Sheng<br>Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China<br>E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377</p>
</body></html>`, 'utf8');
  htmlToPdf(tmpHtml, path.join(paperDir, `cover_letter_${slug}.pdf`));
  fs.unlinkSync(tmpHtml);
}

// 5. Journal-neutral cover letter (cover_letter.md, cover_letter_template.md, cover_letter.pdf)
const generic = { key: '', journal: '[Journal name]', publisher: '', to: 'The Editor-in-Chief, [Journal name]',
  pitch: roundOnePitch,
  fit: 'The contribution is a governance design for AI-executed project work whose behaviour can be checked: deterministic gates, approvals bound to content, at-most-once submission with human reconciliation, and a reporting protocol that keeps descriptive evidence apart from causal claims.' };
const genericMd = letterMd(generic).replace('## Option : [Journal name] ()', '# Cover Letter (journal-neutral template)');
fs.writeFileSync(path.join(paperDir, 'cover_letter.md'), genericMd, 'utf8');
fs.writeFileSync(path.join(paperDir, 'cover_letter_template.md'), genericMd, 'utf8');
fs.writeFileSync(path.join(paperDir, 'cover_letter_print.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>
<h1>Cover Letter</h1>
<p><strong>Date:</strong> November 2026<br><strong>To:</strong> ${esc(generic.to)}<br><strong>Subject:</strong> Submission of an original research article &mdash; &ldquo;${esc(title)}&rdquo;</p>
<p>Dear Editor,</p>
<p>Please consider the enclosed manuscript, &ldquo;${esc(title)}&rdquo;, for publication in <em>${esc(generic.journal)}</em>.</p>
${[generic.pitch, shared.evidence, generic.fit, shared.honesty, shared.close].map(p => `<p>${esc(p)}</p>`).join('\n')}
<p>Sincerely,<br>HuaiCheng Sheng<br>Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China<br>E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377</p>
</body></html>`, 'utf8');
htmlToPdf(path.join(paperDir, 'cover_letter_print.html'), path.join(paperDir, 'cover_letter.pdf'));

// 6. Cover letter for Information and Software Technology (cover_letter_IST.md, cover_letter_IST.pdf)
// The letter of the present manuscript. It names no person. Every figure in it stands in the manuscript: the
// abstract, Sections 6.1 to 6.3 and 6.6 and Tables 6 to 8. Its closing paragraph gives no page count: the pages
// are known only after the final rebuild. The counts in that paragraph were checked against the manuscript's
// source before the first file was written.
const istLetter = { key: 'I', journal: 'Information and Software Technology', publisher: 'Elsevier', to: 'The Editors-in-Chief, Information and Software Technology',
  date: istLetterDate,
  pitch: 'Tool-using LLM agents increasingly perform release actions on external systems that can neither undo nor de-duplicate them. The web submission flows of consumer publishing platforms accept no idempotency key, so an agent that retries an unconfirmed submission can publish twice. This design science study builds and evaluates client-side controls for such non-idempotent actions, implemented in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast: a write-ahead receipt that is saved as UNKNOWN before the single final press, after which a later run presses again only if the platform still shows an unsubmitted draft; a deterministic admission gate that returns a decision and never an action; release commands bound to the SHA-256 digests of the reviewed plan and media; and read-back from the platform with escalation to a person. Proposition 1 states the assumptions under which automated re-submission cannot occur.',
  evidence: [
    'The evaluation has two rounds, which the manuscript reports side by side and never adds together. Round one rests on the records of nine days (26 October–3 November 2026) in one laboratory and on offline tests. A 69-record operational journal records one platform write and no replayed upload; when Douyin\'s programmatic read-back timed out after the single final press, the receipt stayed UNKNOWN, nothing was re-submitted, and the owner confirmed the work by phone. The release software evaluated in round one (PublishOps CrossCast, commit 75b7abc) carries 2,737 offline test functions.',
    'Round two is a field study on real accounts under a protocol that was sealed before its first run by a dated public commit, a tag and a seal record (pre-registered in that sense, not in a third-party registry), with planned faults on private test posts, an analysis script frozen before the counted runs and the account owner\'s own look at the platform as ground truth; its counted phase covers eleven days at one site (19–29 November 2026). None of the nine pre-registered claims was refuted: 0 duplicate posts followed a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%), where on Douyin 10 of the 12 runs ended with nothing posted, and 0 of 42 repeat tries pressed again (6.9%; a press on a draft that the platform still shows is the stated exception and is not counted as pressing again).',
    'The manuscript keeps two further results apart from the tested claims and reports them as plainly. The frozen analysis script prints the verdict “observed failures”. That verdict rests on one integrity count, which the protocol names as the test of no claim: one command that left no code stamp (by captured output that is not published, a rejected argument). One post-close correction of the script, provided for by the protocol, changed no claim, no bound and not that verdict word. And a capability checklist fixed beforehand confirms four of its nineteen rows; ten of the other fifteen also required a confirmed try at a second site, which was planned and did not start, so no data from it exists (two of those ten were confirmed on every try at the one site), and five fell short at that site. The manuscript narrows each claim to the confirmed rows and keeps offline tests as the only support elsewhere.'
  ],
  fit: 'For readers of Information and Software Technology, the contribution is a software and release engineering one: a client-side pattern for at-most-once actions against endpoints without idempotency keys, stated with its assumptions and mapped to code and tests; a way to evaluate agent tooling in the field with claims, refuting observations, planned faults and the analysis script fixed in advance; and an open, recomputable evidence package. Threats are reported by construct, internal, external and conclusion validity.',
  honesty: 'The study remains a single-case design science evaluation at one site. The bounds of round two describe the scenarios that were run, not a rate for everyday use; they are wide and assume independent runs. The manuscript keeps human-led and AI-assisted cohorts apart rather than comparing them causally, and the code, the data, the sealed protocol, the frozen and the corrected analysis script and their outputs are public.',
  close: `The manuscript (${istLetterCounts.tables} tables, ${istLetterCounts.figures} figures, ${istLetterCounts.algorithms} algorithms, ${istLetterCounts.references} references) has a structured abstract and is accompanied by highlights and by online supplementary material, which holds the detailed tables and the unabridged text of Sections 3 to 6, 7.2, 7.3 and 8. It is original, has not been published previously, and is not under consideration elsewhere.` };
const istMd = letterMd(istLetter).replace(/^## Option [A-Z]: [^\n]+\n\n/, '');
fs.writeFileSync(path.join(paperDir, 'cover_letter_IST.md'), istMd, 'utf8');
{
  const tmpHtml = path.join(paperDir, 'cover_letter_IST_print.html');
  fs.writeFileSync(tmpHtml, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss}</style></head><body>
<h1>Cover Letter — ${esc(istLetter.journal)}</h1>
<p><strong>Date:</strong> ${esc(letterDate(istLetter))}<br><strong>To:</strong> ${esc(istLetter.to)}<br><strong>Subject:</strong> Submission of an original research article — &ldquo;${esc(title)}&rdquo;</p>
<p>Dear Editor,</p>
<p>Please consider the enclosed manuscript, &ldquo;${esc(title)}&rdquo;, for publication in <em>${esc(istLetter.journal)}</em>.</p>
${letterBody(istLetter).map(p => `<p>${esc(p)}</p>`).join('\n')}
<p>Sincerely,<br>HuaiCheng Sheng<br>Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China<br>E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377</p>
</body></html>`, 'utf8');
  htmlToPdf(tmpHtml, path.join(paperDir, 'cover_letter_IST.pdf'));
  fs.unlinkSync(tmpHtml);
}

console.log('Generated highlights, graphical abstract, declarations, the IST cover letter and the three earlier cover letters in', paperDir);
