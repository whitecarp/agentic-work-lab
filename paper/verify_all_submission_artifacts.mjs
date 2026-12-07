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
  { file: 'supplementary_material.pdf', role: 'Online supplementary material (Appendices A–J; Appendix J holds Supplementary Tables S1–S11, Supplementary Figures S1–S3, Supplementary Algorithm S1 and the unabridged text of Sections 3 to 6, 7.2, 7.3 and 8)' },
  { file: 'graphical_abstract.pdf', role: 'Graphical Abstract PDF (1 Page Landscape Vector Diagram)' },
  { file: 'graphical_abstract.svg', role: 'Graphical Abstract Vector Source (1328x531 SVG)' },
  { file: 'highlights.pdf', role: 'Highlights (five bullets, each at most 85 characters)' },
  { file: 'highlights.md', role: 'Elsevier Research Highlights Markdown Source' },
  { file: 'declarations_and_credit.pdf', role: 'CRediT Author Statement, Competing Interest, Funding & Code Metadata Table (C1–C9)' },
  { file: 'declarations_and_credit.md', role: 'Declarations & CRediT Source' },
  { file: 'cover_letter_IST.pdf', role: 'Cover letter for Information and Software Technology' },
  { file: 'cover_letter_IST.md', role: 'Cover letter for Information and Software Technology, Markdown source' },
  { file: 'cover_letter.pdf', role: 'Journal-neutral cover letter (round one only; out of date, kept unchanged)' },
  { file: 'cover_letters_3_journals.pdf', role: 'Cover letters written for three earlier target journals (out of date, kept unchanged)' },
  { file: 'reviewer_defense_playbook.pdf', role: 'Reviewer defense playbook (15 questions, rewritten to match the 4 Nov revision)' },
  { file: 'manuscript_CN_companion.pdf', role: 'Chinese academic companion (rewritten to match the 4 Nov revision & all 11 tables)' },
  { file: 'main.tex', role: 'LaTeX source generated from the same HTML as manuscript.pdf (sync_main_tex.mjs)' },
  { file: 'references.bib', role: 'BibTeX references (38 entries, all cited; DOIs checked against Crossref)' },
  { file: 'figures/fig1.pdf', role: 'Figure 1 for main.tex (exported from the manuscript SVG)' },
  { file: 'figures/fig2.pdf', role: 'Figure 2 for main.tex' },
  { file: 'paper_metrics_summary.json', role: 'Every reported figure, recomputed by reproduce_paper_tables.mjs' }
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

const receipt = {
  generatedAt: new Date().toISOString(),
  author: 'HuaiCheng Sheng',
  affiliation: 'Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China',
  orcid: '0009-0003-2900-6377',
  email: 'ZackSheng@gmail.com',
  totalDeliverablesVerified: auditEntries.length,
  deliverables: auditEntries
};

fs.writeFileSync(path.join(paperDir, 'SUBMISSION_AUDIT_RECEIPT.json'), JSON.stringify(receipt, null, 2), 'utf8');
console.log(`Verified ${auditEntries.length} deliverables and wrote SUBMISSION_AUDIT_RECEIPT.json.`);
