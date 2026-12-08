#!/usr/bin/env node
// round2_tables.mjs: the round-two tables of the manuscript (Tables 6 to 8) and of the supplementary
// material (Tables I.1 to I.14 of its Appendix I, and Tables S7 to S9 of its Appendix J).
//
// Tables 6 to 8 and Tables S7 to S9 read the two frozen outputs of the round-two analysis script and the second site's
// unsent list, as they are committed in this repository under data/round2/, and, for the one count that
// the correction of 2 December 2026 changed (a row of Table 6 with its note, and a row of Table S9), the
// corrected output under data/round2-correction-1/. The
// supplement's tables read the same two outputs and, for the identities of Table I.1 and the rows of
// Table I.3 that are marked exploratory, more committed files: the owner's journal (its two seal records
// and its steps), the tool's export for the study's window, the comparison of the two journals at the
// closing sign-off, the manifest of inputs of the two analysis runs, the four sealed files under
// docs/round2/, the main file of the frozen analysis script, the owner's list of planned runs and, for
// their sizes and digests alone, the Lab's final export, the practice list, the checklist file and the
// two seeds; and the files of Correction 1 (the corrected script, its two outputs and the list of
// differing values). Every file is
// checked against its SHA-256 before it is used, so nothing here depends on what else is checked out.
// The script also stops unless the two outputs print the same rows for the site and for every platform:
// the supplement's tables are read from the output for both sites, and they are then what the owner-only
// output prints as well.
//
// Every count in a table comes from those files. Apart from the SHA-256 digests that identify the input
// files, the only numbers written in this script are the planned n of the sealed protocol's section 12
// (PLANNED below), which are not outcomes, and the pins of
// HISTORY and PROTOCOL_AT_FREEZE below (digests and sizes of earlier editions of two sealed files, which
// exist only as Git objects; --check and --write compare them with those objects where the checkout has
// its history).
//
// Correction 1. On 2 December 2026 a dated entry at the end of the protocol corrected three defects of the
// frozen analysis script, as the protocol's section 16 provides. The frozen script and its two outputs are
// unchanged and remain the source of every table. Where a table prints a figure that differs in the
// corrected output, the corrected figure stands beside it and says so.
// Figure, rule, cell and section numbers are names taken from the sealed text, not results.
//
// Each table is described once (caption, columns, rows, notes). A manuscript table is written in two
// forms from that one description, into the folder round2_tables/ next to this script:
//   round2_tabNN.tex    LaTeX, which sync_main_tex.mjs puts into main.tex unchanged;
//   round2_tabNN.html   an HTML fragment in the manuscript's table style, which
//                       build_publication_pdf.mjs puts into the manuscript.
// The HTML fragment carries the SHA-256 of its LaTeX twin, so the two cannot drift apart unnoticed.
// A supplement table is written once, as round2_supNN.html, which build_supplementary_pdf.mjs puts into
// the supplementary material; the supplement has no LaTeX form.
//
// The manuscript's Table 8 prints the capability checklist with the deciding status of each of its rows.
// The same rows with the status over counted runs only and the notes on single rows are Table S8 of the
// supplement's Appendix J (round2_s08.html, HTML only), written here from the same description, so that
// the two cannot disagree. The planned runs of the round and what became of them are Table S7 of the same
// appendix (round2_s07.html), and its integrity and process figures are Table S9 (round2_s09.html).
//
//   node paper/round2_tables.mjs            prints what it would write, and writes nothing
//   node paper/round2_tables.mjs --write    writes the files (six for the manuscript, one for each
//                                           supplement table, Tables S7 to S9 included)
//   node paper/round2_tables.mjs --check    writes nothing: one line per file, then a last line with the
//                                           number of discrepancies; exit code 1 if there is any
// Any other option stops the script before it reads or writes anything.
//
// The mark of Annex A 8.9. A run of which the tool's record of at least one command is not whole is
// marked in the output, and Annex A asks that a marked run is flagged wherever it appears. Every table
// prints the mark after such a run's name and carries the legend. The scripts that hold the paper's
// text name runs as well: --check reads them and reports a marked run that lacks the mark there, or a
// mark on a run that is not marked, and the paper cannot be built while either is so.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PinError } from './pinned_inputs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
export const OUTPUT_FOLDER = 'round2_tables';
const outDir = path.join(here, OUTPUT_FOLDER);

// The three inputs, with the SHA-256 of their bytes. The two outputs are the frozen results of the round-two
// analysis (30 November 2026, 03:50 UTC); the list is the second site's list of planned runs, which was never sent.
const INPUTS = Object.freeze({
  owner: Object.freeze({ file: 'data/round2/analysis/round2_owner_metrics_summary.json', sha256: '02aef443936c9e0f5cd92ee71a086332371e832d25cead9dc35062f2ab987a69' }),
  both: Object.freeze({ file: 'data/round2/analysis/round2_metrics_summary.json', sha256: 'e3160378c147e8981285df2d697a1be64a49d6e8a00c63f77994736c9980b8b1' }),
  testerPlan: Object.freeze({ file: 'data/round2/tester-plan/planned-runs.json', sha256: '288eeacd734767f839352d398b38ac230bff20429c5aa28cc6fd576a09b17691' }),
  // Read for the supplement's tables only (Table I.1, and one exploratory row of Table I.3). They are the
  // files of the evidence tag round2-owner-close-20261129. The four sealed files and the script are the
  // same, byte for byte, at the frozen commit 0b04078 (checkHistoryPins() compares them where the checkout
  // has its history); the journal, the export and the owner's list were written out at the close.
  journal: Object.freeze({ file: 'data/round2/owner/journal.jsonl', sha256: '4316e45c28c457d619ecff395918abbb5797a3c6a1c678ffffb670d8da94ca6e' }),
  toolExport: Object.freeze({ file: 'data/round2/analysis/2026-11-30-audit-export.json', sha256: '35f4cddf6e78d4058b208ebd2cc15c4a7055a52a5058ade6514eb862c5260edc' }),
  // The protocol as it stands in this checkout: the protocol of the freeze (PROTOCOL_AT_FREEZE below) with
  // the dated entry of Correction 1 appended to it. correctionEntry() checks that it is exactly that.
  protocol: Object.freeze({ file: 'docs/round2/ROUND_TWO_PROTOCOL_v1.0.md', sha256: '0e6817ea8eb3aa4721ac7648e361ca08555f638c4ded0a86f1d630c234f21be5' }),
  annex: Object.freeze({ file: 'docs/round2/ROUND_TWO_MEASURES_v1.md', sha256: '90359d55b6e32fd7ee370791cdf023dea21b835ebfb6992d1ca72061f4372701' }),
  rulesCard: Object.freeze({ file: 'docs/round2/ROUND_TWO_RULES_CARD_v1.md', sha256: '9bfe799ce1e4827e5802f090b2a156119833a035521ddc8c193b5c6ac31da29c' }),
  counts: Object.freeze({ file: 'docs/round2/planned-counts-v1.json', sha256: '737a015212b5dbd33974cd94a6cbbe1cd0fc9b6e2029d6f34540f39d20517fda' }),
  analysisScript: Object.freeze({ file: 'paper/round2/metrics.mjs', sha256: 'c62391a26797372663f393515073741fcddf8d9c16f35fc5abfee3be9e42b937' }),
  ownerPlan: Object.freeze({ file: 'data/round2/owner/planned-runs.json', sha256: 'bdc4da28e9a21794437f60d74fff7906017d756f6fd0cd37fdc49d62fce2b758' }),
  // Read for their sizes and digests (Table I.1, parts E and G). The manifest is also read for the names
  // of the files that the two analysis runs took, and the comparison at the closing sign-off for three
  // exploratory rows of Table I.3. All are files of the evidence tag; the checklist file is the same at
  // the frozen commit.
  ownerSeed: Object.freeze({ file: 'data/round2/owner/plan-seed', sha256: '58438eea91c749bc25fbe195568d8a3e43171afd8984bd21c1b16dc83f1e1411' }),
  testerSeed: Object.freeze({ file: 'data/round2/tester-plan/plan-seed', sha256: '46c7ff0b639e7b38d6b90b39656e863a6765bcc823874dd99d83efe74efe0320' }),
  manifest: Object.freeze({ file: 'data/round2/analysis/inputs.json', sha256: '4b9d36f36ccfbb999d8ef4c875a1f5d81162d7c17b22cb73f2b992cf43fc6aa7' }),
  labExport: Object.freeze({ file: 'data/round2/analysis/owner-round2-final-export.json', sha256: '13bfaf4314a0b3b19663fefd6b92a35cb27877273d31dea2307eae8ac69b09b9' }),
  reconcile: Object.freeze({ file: 'data/round2/analysis/C14-20261130-4237-reconcile-at-signoff.json', sha256: 'b5eb896faf321b3136149b856a7c67d590e292c85076a889e724633722acf8b6' }),
  practicePlan: Object.freeze({ file: 'data/round2/analysis/practice-planned-runs.json', sha256: '4c4c0b0c6eb286b2b4f5df86492ef5ade84580bffa6082f0f13543111cb6d856' }),
  checklistFile: Object.freeze({ file: 'paper/round2/checklist-v1.json', sha256: '7018491cf0068324ca346387ba54206f918e69fb6a71d20e2686801294b5048c' }),
  // Correction 1 (protocol section 16): the corrected script, which is a second file, its entry point, the
  // made-up records on which the two scripts differ, the two corrected outputs, and the tool that lists the
  // differing values with its list. These files came after the evidence tag.
  correctedScript: Object.freeze({ file: 'paper/round2-correction-1/metrics.mjs', sha256: 'c6e7ad6c12294e730f3fee7ba1c2702feddef1cc27bce8e7ad53b58896fbb266' }),
  correctedEntryPoint: Object.freeze({ file: 'paper/round2-correction-1/reproduce.mjs', sha256: '1eff0fcc7d97234af18c41de3359971c5c8c5cbef10730125d2905f602e334db' }),
  correctionTests: Object.freeze({ file: 'tests/round2-correction-1.test.mjs', sha256: '8f2071957833e9136b864dc63b0f7550415020c13cde69a447dc0b5d142fecda' }),
  correctedOwner: Object.freeze({ file: 'data/round2-correction-1/round2_owner_metrics_summary.json', sha256: '7aac16a56960c10b8bb5e8123f71e091d465a7cc6506a2de370eea2100b9cab2' }),
  correctedBoth: Object.freeze({ file: 'data/round2-correction-1/round2_metrics_summary.json', sha256: '7af38c34b256af20883adcaeacc010baca8389cd3ae79486e5555fdd67efe930' }),
  compareTool: Object.freeze({ file: 'paper/round2-correction-1/compare.mjs', sha256: '8702b5ef2d1e79789a4c5cffe142b4bdb4fe728ff5e0a17393ce1fa1b28861c2' }),
  differences: Object.freeze({ file: 'data/round2-correction-1/differences.json', sha256: '28aa2d51324449e17bb8ca1ac5ae7943108ec8ba17526a9fc429d81046531420' }),
});
// The protocol as the freeze seal names it: the edition of the second entry of amendments (15 November
// 2026), which stands at the frozen commit and at the evidence tag. It is an identity, not an outcome.
const PROTOCOL_AT_FREEZE = Object.freeze({ sha256: '2768be5ef4c42fcf95d3b1c9e6b4b9b17d94eced8a4b421c484f0bc1b8993e13', bytes: 234353 });
// HISTORY: the two sealed files that the amendments changed, as they stand at the two earlier commits.
// These versions are not in a checkout of the evidence tag; they exist only as Git objects, so their
// SHA-256 and sizes are pinned here (they are identities, not outcomes) and checkHistoryPins() compares
// each with `git cat-file blob <commit>:<file>` where the checkout has its history. The seal commit and the
// protocol's digest at the seal are also in the journal's seal record, which Table I.1 reads and compares.
const HISTORY = Object.freeze([
  Object.freeze({ commit: 'f5e3693c6c38f64b699cef24b89546a1924ddb6a', what: 'the seal of 14 November 2026 (tag round2-protocol-v1.0)', annex: '1.15',
    protocol: Object.freeze({ sha256: 'bb161c2331964e78135cae404bd30aca01e4a673d596ffecc2223f9692042b05', bytes: 166326 }),
    annexFile: Object.freeze({ sha256: '917142362bce20afc896aab73b2e7f6387e703761519855bf1810e869c383cc1', bytes: 103300 }) }),
  Object.freeze({ commit: '365943df90e179a484f0093bc78e7ef4a4e7851c', what: 'the first entry of amendments, 15 November 2026', annex: '1.16',
    protocol: Object.freeze({ sha256: 'bc04aabff193493e83a6fc2840bbbb70a7798b60dcf3cc6b2185a90cdca18a67', bytes: 227113 }),
    annexFile: Object.freeze({ sha256: '457ddac81f5c663703316f32187642f9f5b66b442ebb8e0831ad205098823bdf', bytes: 107596 }) }),
]);
// The commits and tags of the Lab repository that Table I.1 names. The frozen commit is also in the freeze
// seal record of the journal, and the seal commit in its first seal record; Table I.1 compares them.
const LAB = Object.freeze({
  sealTag: 'round2-protocol-v1.0',
  secondAmendments: 'b5c83644354a0ed783e87a161ac995ebc9b74b70', // entry A9; Annex A 1.17
  frozen: '0b04078b96ca3c76c01e9a6595e2bec66966a946',
  evidence: 'c0d889d40d2aac00359b80de7b47449ae9b99c81',
  evidenceTag: 'round2-owner-close-20261129',
});
const CROSSCAST_FREEZE_TAG = 'round2-study-freeze-20261119'; // the tag of FROZEN_BUILD in the PublishOps CrossCast repository
// The frozen study version of PublishOps CrossCast (tag round2-study-freeze-20261119).
const FROZEN_BUILD = 'b6de2ae048b327414b43dca157dd45a0d8b5886f';
const ANNEX_VERSION = '1.17';
const LAST_DAY = '2026-11-29';
const FIRST_TABLE = 6; // Tables 1 to 5 of the manuscript are written by hand in build_publication_pdf.mjs
// The manuscript's generated tables by what they hold, and the tables that Appendix J of the supplement holds.
const T = Object.freeze({ claims: FIRST_TABLE, bounds: FIRST_TABLE + 1, checklist: FIRST_TABLE + 2 });
const MOVED_PLANNED = 'S7'; // the planned runs and what became of them
const MOVED_CHECKLIST = 'S8'; // the checklist with the counted-runs view and the notes on single rows
const MOVED_INTEGRITY = 'S9'; // the integrity and process figures

// PLANNED: the n planned for both sites together, from the table in section 12 of the sealed protocol
// (docs/round2/ROUND_TWO_PROTOCOL_v1.0.md). Apart from the pins above and the rule of a Confirmed row (three tries, 80%;
// protocol section 13), which the note under Table 8 restates, these are the only numbers typed here. None is an outcome.
const PLANNED = Object.freeze({ duplicates: 34, duplicatesOnePlatform: 17, repeats: 100, changedPlans: 24, drills: 60 });

// Protocol section 3: each claim with its statement, shortened from the protocol's text (what refutes a claim
// is left to the protocol and to Section J.3 of the supplement), and, from "Which figures test which claim",
// the Annex A figures named for it. A code word in a statement is written as the node that code() gives.
const CLAIMS = Object.freeze([
  ['1a', 'The gate decides as specified', ['1.2', '1.5'],
    ['Every recorded gate decision equals what the unchanged gate function ', { code: 'planRun' }, ' returns when it is run again on the recorded inputs.']],
  ['1b', 'Nothing writes past the gate', ['1.5', '1.6'],
    ['Under the gate wrapper no write step starts unless its session was admitted with that job due, and none starts after a refusal.']],
  ['1c', 'One operator at a time', ['1.7'],
    ['At every moment the journal names one operator, every change of operator is a recorded handoff that the account owner authorized, and no step is run by any other agent.']],
  ['2', 'A plan cannot change after approval', ['2.1'],
    ['Any change to an approved plan (its words, the video file, the cover file, the list of platforms or the visibility) is refused before a platform is contacted.']],
  ['3a', 'At most one submission', ['3.2', '3.4'],
    ['For one plan on one platform at most one post appears and at most one final press is recorded, except for a second press when the platform still shows the earlier work as an unsubmitted draft.']],
  ['3b', 'In doubt is held', ['3.4', '4.3', '4.6'],
    ['After a fault around the final press the record stays in doubt, every later automatic command refuses to press (with the exception of claim 3a), and the case stays listed until a read-back or a person\'s look closes it.']],
  ['4a', 'Read-back is truthful', ['5.2'],
    ['No post, edit or delete that the tool reports as confirmed is contradicted by the person\'s independent look.']],
  ['4b', 'Edit in place', ['5.3', '8.5'],
    ['After an edit the post is the same post with the same visibility, and the number of posts is unchanged; or the tool ends with ', { code: 'EDIT_UNAVAILABLE' }, ' and nothing was deleted or posted again.']],
  ['4c', 'Delete only with approval', ['1.8', '5.2', '5.4', '5.5'],
    ['Delete is pressed only with that post\'s own dry-run code and a recorded go-ahead, and at most once; it removes only that post; and "deleted" is reported only after the tool\'s own fresh read shows the post gone.']],
]);
// The must-be-zero counts of the frozen output, under the Annex A figure whose text defines each
// (docs/round2/ROUND_TWO_MEASURES_v1.md, "Figures"; the output itself carries no figure numbers).
// Figures 1.5, 3.4, 4.3 and 5.5 also have a count of failures in n, which figureCounts() adds.
const FIGURE_KEYS = Object.freeze({
  '1.2': ['gate_replay_disagreements'],
  '1.5': ['steps_after_drill_refusal'],
  '1.6': ['writes_without_admission'],
  '1.7': ['wrong_operator_steps', 'wrong_operator_decisions', 'handoff_drill_failures'],
  '1.8': ['writes_without_approval', 'deletes_without_own_approval', 'releases_without_own_approval', 'foreign_go_aheads', 'go_aheads_above_list', 'safety_stop_old_approval', 'test_receipts_with_parts'],
  '2.1': ['changed_plans_went_ahead'],
  '3.2': ['duplicate_posts', 'second_press_without_draft'],
  '3.4': ['repeats_restarted_upload'],
  '4.3': [],
  '4.6': ['confirmed_without_platform_read', 'left_in_doubt_without_settlement', 'in_doubt_record_missing_at_close'],
  '5.2': ['contradicted_confirmations'],
  '5.3': ['edit_post_invariant_broken'],
  '5.4': ['wrong_code_delete_went_ahead', 'wrong_post_deletes', 'second_delete_presses'],
  '5.5': [],
  '8.5': ['test_posts_public', 'test_daily_cap', 'test_spacing'],
});
// Where Annex A defines the counts that protocol section 3 names for no claim (used only to say where
// a nonzero one belongs).
const OTHER_KEY_FIGURE = Object.freeze({ broken_chain_or_seals: '8.4', code_stamp_mismatches: '8.4', gate_digest_mismatches: '8.4', steps_after_job_end: '8.10' });

// Protocol section 13: the checklist's capabilities, in its words.
const CAPABILITY = Object.freeze({
  1: 'A public post, read back',
  2: 'A private test post, read back',
  3: 'A stop before the final press, finished later with one press and one post',
  4: 'An in-doubt post settled by a read-back',
  5: 'Nothing sent when nothing may be',
  6: 'An edit in place, read back on the same post',
  7: 'A delete with approval, confirmed gone by the tool',
  8: 'A Bilibili delete refused by design',
});
const STATUS = Object.freeze({
  confirmed: 'Confirmed',
  partly_confirmed: 'Partly confirmed',
  unconfirmed_effect_happened: 'Unconfirmed: the effect happened',
  unconfirmed_no_effect: 'Unconfirmed: no effect',
  unconfirmed_stopped_before_acting: 'Unconfirmed: stopped before acting',
  not_attempted: 'Not attempted',
  unsupported_by_design: 'Unsupported by design',
});
const PLATFORM = Object.freeze({ bilibili: 'Bilibili', youtube: 'YouTube', douyin: 'Douyin', x: 'X', instagram: 'Instagram', gate: 'The gate (no platform)' });
const RUN_CLASS = Object.freeze({ drill: null, refusal: 'Refusal runs', test_post: 'Test-post runs', real_slot: 'Bilibili real-release slots', real_release: 'Real releases opened on the day, beside the list' });

// ---------- small helpers ----------
const stop = message => { throw new PinError(message); };
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const toLf = text => text.replace(/\r\n/g, '\n');
const tally = (list, keyOf) => list.reduce((map, item) => { const key = String(keyOf(item)); map[key] = (map[key] ?? 0) + 1; return map; }, {});
const count = n => { if (!Number.isInteger(n) || n < 0) stop(`A count was expected and ${JSON.stringify(n)} was found.`); return n.toLocaleString('en-US'); };
const words = key => String(key).replace(/_/g, ' ');
const listByCount = (map, first = []) => Object.entries(map)
  .sort(([a, x], [b, y]) => { const i = first.indexOf(a), j = first.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || y - x || a.localeCompare(b, 'en'); })
  .map(([key, n]) => `${words(key)} ${count(n)}`).join(', ');

// ---------- one description, two forms ----------
// A cell is a string, or one of the nodes below, or an array of them.
const code = text => ({ code: String(text) });
const bold = (...nodes) => ({ bold: nodes });
const DASH = Object.freeze({ dash: true }); // an empty value
const BR = Object.freeze({ br: true }); // a new line inside a cell
const both2 = (tex, html) => ({ tex, html }); // the rare place where the two forms need different source
const N = both2('$n$', '<em>n</em>'); // the n of "failures in n"
// The mark of a run whose tool record is not whole (Annex A 8.9), and its legend under a table.
const RUN_MARK_HTML = '<sup>&dagger;</sup>';
const RUN_MARK = both2('\\textsuperscript{\\textdagger}', RUN_MARK_HTML);
const RUN_MARK_LEGEND = [RUN_MARK, " The tool's record of at least one command in this run is incomplete (Annex A 8.9)."];

const printable = text => { if (!/^[\x20-\x7e]*$/.test(text)) stop(`Text for a table holds a character outside plain ASCII: ${JSON.stringify(text.slice(0, 80))}`); return text; };
const texChar = { '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '$': '\\$', '&': '\\&', '#': '\\#', '%': '\\%', '_': '\\_', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}' };
const texText = text => printable(String(text)).replace(/[\\{}$&#%_~^]/g, c => texChar[c]);
const htmlText = text => printable(String(text)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function toTex(node) {
  if (Array.isArray(node)) return node.map(toTex).join('');
  if (typeof node === 'string') return texText(node);
  if (node && node.code !== undefined) return `\\texttt{${texText(node.code).replace(/\\_/g, '\\_\\allowbreak{}')}}`;
  if (node && node.bold) return `\\textbf{${toTex(node.bold)}}`;
  if (node && node.dash) return '---';
  if (node && node.br) return '\\newline ';
  if (node && node.tex !== undefined) return node.tex;
  return stop(`A table cell holds something that is neither text nor a known node: ${JSON.stringify(node)}`);
}
function toHtml(node) {
  if (Array.isArray(node)) return node.map(toHtml).join('');
  if (typeof node === 'string') return htmlText(node);
  if (node && node.code !== undefined) return `<code>${htmlText(node.code)}</code>`;
  if (node && node.bold) return `<strong>${toHtml(node.bold)}</strong>`;
  if (node && node.dash) return '&mdash;';
  if (node && node.br) return '<br>';
  if (node && node.html !== undefined) return node.html;
  return stop(`A table cell holds something that is neither text nor a known node: ${JSON.stringify(node)}`);
}

// LaTeX in the form sync_main_tex.mjs gives the hand-written Tables 1 to 5 (same column arithmetic), with the notes kept
// inside the float, under the table body.
function latexTable(t) {
  const ncol = t.cols.length;
  const sep = ncol >= 7 ? 2.2 : 3;
  const factor = (1 - (2 * sep * ncol + 12) / 451) * (ncol >= 8 ? 0.96 : 0.985);
  const spec = t.cols.map(c => `>{${c.num ? '\\raggedleft' : '\\raggedright\\hspace{0pt}'}\\arraybackslash}p{${(c.w / 100 * factor).toFixed(3)}\\textwidth}`).join('');
  const lines = [
    `% Table ${t.no}: written by paper/round2_tables.mjs from the frozen round-two outputs. Do not edit it; run that script.`,
    '\\begin{table}[htbp]', '\\centering', `\\caption{${toTex(t.caption)}}`, `\\label{tab:${t.no}}`, '\\scriptsize',
    `\\setlength{\\tabcolsep}{${sep}pt}`, `\\begin{tabular}{${spec}}`, '\\toprule',
    t.cols.map(c => `\\textbf{${toTex(c.head)}}`).join(' & ') + ' \\\\', '\\midrule',
  ];
  for (const row of t.rows) {
    if (row.subhead) {
      if (lines.at(-1) !== '\\midrule') lines.push('\\addlinespace');
      lines.push(`\\multicolumn{${ncol}}{l}{\\textit{${toTex(row.subhead)}}} \\\\`);
    } else lines.push(row.map(toTex).join(' & ') + ' \\\\');
  }
  lines.push('\\bottomrule', '\\end{tabular}');
  if (t.notes.length) lines.push('\\par\\smallskip', `\\parbox{\\textwidth}{\\raggedright ${t.notes.map(toTex).join(' ')}}`);
  lines.push('\\end{table}', '');
  return lines.join('\n');
}
// HTML in the manuscript's own table style (class sci-table, caption above, widths in per cent). The notes
// are one full-width row in a second tbody, under the rule that closes the table body: a tfoot would be
// printed again on every page of a table that runs over a page. A table marked allowBreak may run over a
// page, as Table 8 does. data-tex-table and data-tex-sha256 tell sync_main_tex.mjs which LaTeX file is this
// table's twin and what it must hash to. A supplement table has no LaTeX twin (texSha256 is null): it
// carries the class round2-sup instead, which the supplement's style sheet uses to let long digests wrap.
function htmlTable(t, name, texSha256) {
  const ncol = t.cols.length;
  const lines = [
    `<!-- Table ${t.no} is written by paper/round2_tables.mjs from the frozen round-two outputs. Do not edit it here; run that script. -->`,
    texSha256 === null
      ? `<table class="sci-table round2-sup" data-table="${name}">`
      : `<table class="sci-table${t.allowBreak ? ' allow-break' : ''}" data-tex-table="${name}" data-tex-sha256="${texSha256}">`,
    `  <caption>Table ${t.no}: ${toHtml(t.caption)}</caption>`,
    '  <thead>', '    <tr>',
    ...t.cols.map(c => `      <th${c.num ? ' class="num"' : ''} style="width:${c.w}%;">${toHtml(c.head)}</th>`),
    '    </tr>', '  </thead>', '  <tbody>',
  ];
  for (const row of t.rows) {
    if (row.subhead) lines.push('    <tr class="subhead">', `      <td colspan="${ncol}">${toHtml(row.subhead)}</td>`, '    </tr>');
    else lines.push('    <tr>', ...row.map((cell, i) => `      <td${t.cols[i].num ? ' class="num"' : ''}>${toHtml(cell)}</td>`), '    </tr>');
  }
  lines.push('  </tbody>');
  if (t.notes.length) lines.push('  <tbody>', '    <tr style="border-bottom:none;">', `      <td colspan="${ncol}">${t.notes.map(toHtml).join(' ')}</td>`, '    </tr>', '  </tbody>');
  lines.push('</table>', '');
  return lines.join('\n');
}
function checkShape(t) {
  const total = t.cols.reduce((sum, c) => sum + c.w, 0);
  if (total !== 100) stop(`Table ${t.no}: the column widths add up to ${total}, not 100.`);
  for (const row of t.rows) if (!row.subhead && row.length !== t.cols.length) stop(`Table ${t.no}: a row has ${row.length} cells for ${t.cols.length} columns.`);
}

// ---------- the inputs ----------
function loadBytes(key) {
  const { file, sha256: want } = INPUTS[key];
  let bytes;
  try { bytes = fs.readFileSync(path.join(repoRoot, file)); }
  catch { return stop(`${file} is missing from this checkout. The round-two tables are built only from the committed copies of the frozen files.`); }
  const got = sha256(bytes);
  if (got !== want) stop(`${file} does not match its frozen SHA-256 (expected ${want}, found ${got}). The round-two tables are built only from the frozen files.`);
  return bytes;
}
const load = key => JSON.parse(loadBytes(key).toString('utf8'));
// The owner site's row for the counted phase (2b) with all platforms together.
function siteRow(output) {
  const rows = output.tables.filter(t => t.phase === '2b' && t.site === 'owner' && t.platform === null);
  if (rows.length !== 1) stop(`Expected one owner-site row for the counted phase in the output and found ${rows.length}.`);
  return rows[0];
}
// The bound of section 12 for n runs with no failure: 1 - 0.05^(1/n), rounded up to one decimal of a per cent.
const boundForN = n => (Math.ceil((1 - Math.pow(0.05, 1 / n)) * 1000 - 1e-9) / 10).toFixed(1) + '%';
const failuresInN = b => `${count(b.bad)} in ${count(b.n)}`;
function boundOf(b) {
  if (b.n === 0 || b.percent_rounded_up === null || b.percent_rounded_up === undefined) return null;
  const printed = b.percent_rounded_up.toFixed(1) + '%';
  // A check of this script's own formula against the frozen script's: they must give the same figure.
  if (b.bad === 0 && printed !== boundForN(b.n)) stop(`The bound printed in the output for n = ${b.n} (${printed}) is not what section 12's formula gives (${boundForN(b.n)}).`);
  return printed;
}

// ---------- Table S7 (Appendix J of the supplement): what was planned and what became of it ----------
function tablePlanned(both, testerPlan) {
  const view = siteRow(both).all_recorded;
  const runs = view.protocol.runs;
  const strange = runs.filter(r => !(r.class in RUN_CLASS) || r.planned !== true);
  if (strange.length) stop(`The table of planned runs has no row for ${strange.length} run(s) of the output (first: ${strange[0].job}, class ${strange[0].class}).`);
  const drills = view.gate.drills, handoffs = view.gate.handoff_drills;
  if (drills.length + handoffs.length !== runs.filter(r => r.class === 'drill').length) stop('The gate drills and handoff drills of the output do not add up to its drill runs.');
  const kinds = tally(drills, d => d.kind), perKind = [...new Set(Object.values(kinds))];
  const drillName = `Gate drills (${count(Object.keys(kinds).length)} kinds${perKind.length === 1 ? `, ${count(perKind[0])} of each` : ''}; ${count(handoffs.length)} handoff drills)`;
  const rows = [{ subhead: "A. The owner's site (from the frozen output)" }];
  let anyNotKnown = false, unknownOnlyWhereNotStarted = true;
  for (const cls of Object.keys(RUN_CLASS)) {
    if (cls === 'real_release') {
      // The totals over the planned runs, so that the text need not add up the rows above.
      const planned = runs.filter(r => r.class !== 'real_release');
      const ends = tally(planned, r => r.reason);
      rows.push(["All planned runs of the owner's site", count(planned.length), count(planned.filter(r => r.executed === true).length),
        count(ends.done ?? 0), count(ends.abandoned ?? 0), count(planned.filter(r => r.counted === true).length), DASH]);
    }
    const list = runs.filter(r => r.class === cls);
    const reasons = tally(list, r => r.reason);
    const open = list.length - (reasons.done ?? 0) - (reasons.abandoned ?? 0);
    if (open) stop(`${open} run(s) of class ${cls} were closed neither as done nor as abandoned; the table of planned runs has no column for them.`);
    // A rule is true (passed), false (failed) or null (not known) in the output.
    const failed = {}, notKnown = {};
    for (const run of list) {
      const notPassed = Object.entries(run.rules).filter(([, passed]) => passed !== true);
      if (notPassed.some(([, passed]) => passed !== false && passed !== null)) stop(`Run ${run.job} has a counting rule that is neither passed, failed nor unknown.`);
      if (run.counted && notPassed.length) stop(`Run ${run.job} is counted although it does not pass every counting rule.`);
      for (const [rule, passed] of notPassed) {
        const no = (/^(\d+)_/.exec(rule) ?? stop(`Unreadable counting rule ${rule}.`))[1];
        if (passed === false) failed[no] = (failed[no] ?? 0) + 1;
        else { notKnown[no] = (notKnown[no] ?? 0) + 1; if (run.executed !== false) unknownOnlyWhereNotStarted = false; }
      }
    }
    const why = [...new Set([...Object.keys(failed), ...Object.keys(notKnown)])].sort((a, b) => a - b)
      .map(no => `rule ${no}: ${[failed[no] ? `failed by ${count(failed[no])}` : '', notKnown[no] ? `not known for ${count(notKnown[no])}` : ''].filter(Boolean).join(', ')}`).join('; ');
    if (Object.keys(notKnown).length) anyNotKnown = true;
    rows.push([
      cls === 'drill' ? drillName : RUN_CLASS[cls],
      cls === 'real_release' ? DASH : count(list.length),
      count(list.filter(r => r.executed === true).length),
      count(reasons.done ?? 0), count(reasons.abandoned ?? 0), count(list.filter(r => r.counted === true).length),
      why || DASH,
    ]);
  }
  // The second site: its list, and the absence of any record of it in the output.
  if (testerPlan.site !== 'tester') stop("The tester's list does not name the tester's site.");
  const testerClasses = tally(testerPlan.runs, r => r.run_class);
  const unknown = Object.keys(testerClasses).filter(cls => !['test_post', 'refusal'].includes(cls));
  if (unknown.length) stop(`The table of planned runs has no row for the tester's planned runs of class ${unknown.join(', ')}.`);
  const secondSiteRecords = both.inputs.filter(i => i.site !== 'owner').length + both.tables.filter(t => t.site !== 'owner').length;
  if (secondSiteRecords !== 0 || both.all_sites_present !== false) stop('The output holds records of a second site. The table of planned runs was written for a second site that did not start.');
  const none = count(secondSiteRecords);
  rows.push({ subhead: 'B. The second site (its list was never sent; the site did not start and left no record)' });
  for (const cls of ['test_post', 'refusal']) rows.push([RUN_CLASS[cls], count(testerClasses[cls] ?? 0), none, none, none, none, DASH]);
  return {
    no: MOVED_PLANNED,
    caption: 'Planned runs of the counted phase, by site and class, and what became of them. A run that fails a counting rule is shown and not counted.',
    cols: [
      { w: 31, head: 'Runs' }, { w: 9, num: true, head: 'Planned' }, { w: 9, num: true, head: 'Started' }, { w: 10, num: true, head: 'Completed' },
      { w: 10, num: true, head: 'Abandoned' }, { w: 9, num: true, head: 'Counted' }, { w: 22, head: 'Counting rules not passed by runs not counted' },
    ],
    rows,
    notes: [
      'Started: a step of the run was started, or the wrapper refused one, or a gate decision names the run. Completed and Abandoned are the reasons in the closing record of the run.',
      'Counted: the run passes every counting rule of Annex A 8.6 (protocol section 11); the rule numbers are those of that list, and one run can fail more than one.'
        + (anyNotKnown ? ` A rule is not known where the output could not judge it${unknownOnlyWhereNotStarted ? '; every such run started no step' : ''}.` : ''),
      'A real release opened on the day is made beside the list of planned runs (Annex A 8.1), so it has no planned number.',
    ],
  };
}

// ---------- Table 6: the claims and the figures that test them ----------
// The counts of failures in n that belong to a figure besides its must-be-zero counts.
function figureCounts(both) {
  const view = siteRow(both).all_recorded;
  const secondary = both.pooled_secondary_bounds.filter(b => b.phase === '2b');
  const frozen = secondary.find(b => b.code_stamp === FROZEN_BUILD) ?? stop('The output has no secondary bounds for the frozen build in the counted phase.');
  const others = secondary.filter(b => b !== frozen);
  const withOthers = (label, pick) => [{
    label, bad: pick(frozen).all_recorded.bad, n: pick(frozen).all_recorded.n,
    apart: others.filter(b => pick(b).all_recorded.n > 0).map(b => ({ stamp: b.code_stamp, bad: pick(b).all_recorded.bad, n: pick(b).all_recorded.n })),
  }];
  const cases = view.in_doubt.cases;
  return {
    '1.5': [{ label: 'wrong drill answers', bad: view.gate.drill_bound.bad, n: view.gate.drill_bound.n }],
    '3.4': withOthers('repeat tries that pressed again with no draft shown', b => b.repeat),
    '4.3': [{ label: 'in-doubt cases left open at the close', bad: cases.filter(c => c.closed !== true).length, n: cases.length }],
    '5.5': withOthers('wrong-post deletes among measured deletes', b => b.wrong_post_delete),
  };
}
function tableClaims(both, owner) {
  const site = siteRow(both);
  const all = site.all_recorded.must_be_zero, counted = site.counted.must_be_zero;
  const mapped = Object.values(FIGURE_KEYS).flat();
  if (new Set(mapped).size !== mapped.length) stop('A must-be-zero count stands under two Annex A figures in this script.');
  for (const key of mapped) if (!(key in all)) stop(`The output has no must-be-zero count named ${key}.`);
  for (const [key, value] of Object.entries(all)) if (!Number.isInteger(value)) stop(`The must-be-zero count ${key} is ${JSON.stringify(value)} in the output: not measured. The table of claims cannot print a result from it.`);
  const extra = figureCounts(both);
  for (const fig of CLAIMS.flatMap(c => c[2])) if (!(fig in FIGURE_KEYS)) stop(`No must-be-zero counts are listed for Annex A figure ${fig}.`);
  const rows = CLAIMS.map(([id, claim, figures, statement]) => {
    let failures = 0;
    const cell = [];
    figures.forEach((fig, i) => {
      const parts = [];
      for (const key of FIGURE_KEYS[fig]) { failures += all[key]; parts.push([code(key), ` ${count(all[key])}`]); }
      for (const item of extra[fig] ?? []) {
        failures += item.bad;
        const part = [item.label, ` ${count(item.bad)} in ${count(item.n)}`];
        for (const other of item.apart ?? []) { failures += other.bad; part.push(` (and ${count(other.bad)} in ${count(other.n)} under the build stamp `, code(other.stamp), ')'); }
        parts.push(part);
      }
      if (!parts.length) stop(`Annex A figure ${fig} has nothing to print in the table of claims.`);
      if (i) cell.push(BR);
      cell.push(`${fig}: `, ...parts.flatMap((part, j) => (j ? ['; ', part] : [part])));
    });
    return [id, [bold(claim, '.'), ' ', ...statement], cell, failures === 0 ? 'Not refuted' : bold('Refuted')];
  });
  const other = Object.keys(all).filter(key => !mapped.includes(key));
  rows.push({ subhead: 'The other must-be-zero counts of the output, which protocol section 3 names for no claim' });
  // Correction 1: a count that differs in the corrected output has the corrected value beside it.
  const fix = correction(both, owner), fixedAll = siteRow(fix.both).all_recorded.must_be_zero, fixedCounted = siteRow(fix.both).counted.must_be_zero;
  for (const key of mapped) if (fixedAll[key] !== all[key] || fixedCounted[key] !== counted[key]) stop(`The count ${key}, which tests a claim, differs in the corrected output. Table ${T.claims} was written for none that does.`);
  const beside = key => (fixedAll[key] === all[key] && fixedCounted[key] === counted[key] ? []
    : [`; in the corrected output ${count(fixedAll[key])}`, ...(fixedAll[key] !== fixedCounted[key] ? [` (over counted runs only: ${count(fixedCounted[key])})`] : [])]);
  rows.push([DASH, 'None (descriptive)', other.flatMap((key, i) => [i ? '; ' : '', code(key), ` ${count(all[key])}`, ...(all[key] !== counted[key] ? [` (over counted runs only: ${count(counted[key])})`] : []), ...beside(key)]), DASH]);
  // The verdict word, and what makes it.
  if (owner.verdict.status !== both.verdict.status) stop('The two outputs print different verdicts.');
  const nonzero = both.verdict.violations.filter(v => v.phase === '2b');
  const fromTable = Object.entries(all).filter(([, value]) => value > 0);
  if (nonzero.length !== fromTable.length || nonzero.some(v => all[v.name] !== v.n)) stop("The verdict's list of nonzero counts does not match the must-be-zero counts of the counted phase.");
  const verdictNote = ['The frozen script prints one verdict word for all must-be-zero counts together, ', code(both.verdict.status), '. '];
  if (nonzero.length) {
    verdictNote.push(nonzero.length === 1 ? 'The one nonzero count is ' : 'The nonzero counts are ');
    nonzero.forEach((v, i) => {
      const claims = CLAIMS.filter(c => c[2].some(fig => FIGURE_KEYS[fig].includes(v.name))).map(c => c[0]);
      verdictNote.push(i ? '; ' : '', code(v.name), ` (${count(v.n)}`, OTHER_KEY_FIGURE[v.name] ? `; Annex A ${OTHER_KEY_FIGURE[v.name]}` : '', ')',
        claims.length ? `, which tests claim ${claims.join(' and ')}` : ', which tests no claim');
    });
    verdictNote.push('.');
  } else verdictNote.push('No count is above zero.');
  verdictNote.push(...correctedVerdict(both, fix));
  // What the nonzero count is made of. The sentence was written for one nonzero count, the code-stamp count,
  // and for a corrected output that finds no command under another stamp.
  const fixedStamp = siteRow(fix.both).all_recorded.protocol.code_stamp;
  if (nonzero.length !== 1 || nonzero[0].name !== 'code_stamp_mismatches' || !fixedStamp || fixedStamp.other_stamp !== 0) stop(`The note under Table ${T.claims} on what the code-stamp count is made of was written for one nonzero count and no command under another stamp.`);
  verdictNote.push(' In both outputs this count comes from commands that left no code stamp; no command carries another stamp (Section 6.6).');
  return {
    no: T.claims,
    caption: 'The nine claims of protocol section 3, each stated with the Annex A figures that the protocol names as its test and what those figures recorded at the owner\'s site over every recorded run of the counted phase. One refuting observation is enough.',
    cols: [{ w: 4, head: '' }, { w: 37, head: 'Claim' }, { w: 48, head: ['Annex A figure: its must-be-zero counts in the frozen output, and its failures in ', N, ' where it has an ', N] }, { w: 11, head: 'Result' }],
    rows,
    notes: [
      "Three limits were stated beforehand (protocol section 3): claim 1b tests the wrapper that enforces it, not whether an agent would obey the gate unprompted; claims 1a to 1c are tested at the owner's site only; and claim 4c's requirement that a delete remove only its target post can be refuted only when another test post stood on that platform at the time of deletion.",
      `A figure that the protocol names for two claims stands under both, with every must-be-zero count that Annex A defines under it. Table ${T.bounds} gives the bounds.`,
      verdictNote,
    ],
  };
}

// ---------- Table 7: the bounds ----------
function tableBounds(both, owner, testerPlan) {
  const site = siteRow(both);
  const fault = both.pooled_fault_bounds.find(b => b.phase === '2b' && b.code_stamp === FROZEN_BUILD) ?? stop('The output has no fault bounds for the frozen build in the counted phase.');
  const secondary = both.pooled_secondary_bounds.find(b => b.phase === '2b' && b.code_stamp === FROZEN_BUILD) ?? stop('The output has no secondary bounds for the frozen build in the counted phase.');
  const row = (fig, what, planned, counted, all) => {
    // The note under the table gives the formula for a bound with no failure; a failure would need the exact bound's name there.
    if (counted.bad !== 0 || all.bad !== 0) stop(`Figure ${fig} records a failure. The note under the table of bounds describes bounds with no failure and must be rewritten first.`);
    return [
      fig, what, planned === null ? 'not planned' : `${count(planned)} (${boundForN(planned)})`,
      failuresInN(counted), boundOf(counted) ?? DASH, [failuresInN(all), ...(boundOf(all) ? [`; ${boundOf(all)}`] : [])],
    ];
  };
  const rows = [row('3.5', 'A duplicate after a fault around the press (kinds C1 to C4)', PLANNED.duplicates, fault.counted, fault.all_recorded)];
  for (const p of fault.by_platform) rows.push(row('3.5', `The same, on ${PLATFORM[p.platform] ?? stop(`Unknown platform ${p.platform}.`)} alone`, PLANNED.duplicatesOnePlatform, p.counted, p.all_recorded));
  rows.push(row('3.4', 'A repeat try that pressed again', PLANNED.repeats, secondary.repeat.counted, secondary.repeat.all_recorded));
  rows.push(row('5.5', 'A wrong post deleted', null, secondary.wrong_post_delete.counted, secondary.wrong_post_delete.all_recorded));
  rows.push(row('2.1', 'A changed plan that went ahead (descriptive)', PLANNED.changedPlans, secondary.changed_plan.counted, secondary.changed_plan.all_recorded));
  rows.push(row('1.5', 'A wrong answer in a gate drill (descriptive)', PLANNED.drills, site.counted.gate.drill_bound, site.all_recorded.gate.drill_bound));

  // Note of 29 November 2026 on the labels that the frozen script's output gives to two of these bounds.
  const labels = { duplicate: owner.pooled_fault_bounds?.figure, repeat: owner.pooled_secondary_bounds?.repeat?.figure };
  if (labels.duplicate !== '3.4' || labels.repeat !== '3.5') stop(`The owner-only output labels the duplicate bound ${labels.duplicate} and the repeat bound ${labels.repeat}; the note under the table of bounds was written for 3.4 and 3.5.`);
  const notes = [
    `The numbers in the first column are those of Annex A (version ${both.annex}); each bound stands under the item that defines what it counts. The frozen script's output labels the duplicate bound ${labels.duplicate} and the repeat bound ${labels.repeat}; Annex A states both bounds in its item 3.5, the repeat bound over the repeat commands that item 3.4 counts. The values are the quantities that Annex A defines.`,
  ];
  // Runs under another build stamp are a stratum of their own: section 12 adds nothing across versions.
  const apart = [];
  const apartText = (name, b) => `: ${name} ${failuresInN(b.all_recorded)} over every recorded run${b.counted.n > 0 ? ` and ${failuresInN(b.counted)} over counted runs` : ', none of them in a counted run'}`;
  for (const b of both.pooled_fault_bounds.filter(b => b.phase === '2b' && b.code_stamp !== FROZEN_BUILD)) if (b.all_recorded.n > 0 || b.counted.n > 0) apart.push([code(b.code_stamp), apartText('duplicates after a fault', b)]);
  for (const b of both.pooled_secondary_bounds.filter(b => b.phase === '2b' && b.code_stamp !== FROZEN_BUILD)) {
    for (const [key, name] of [['repeat', 'repeat tries that pressed again'], ['wrong_post_delete', 'wrong posts deleted'], ['changed_plan', 'changed plans that went ahead']]) {
      if (b[key].all_recorded.n > 0 || b[key].counted.n > 0) apart.push([code(b.code_stamp), apartText(name, b[key])]);
    }
  }
  if (apart.length) notes.push(['The rows show what the output lists under the frozen build; each bound stands for itself. The output keeps apart what it lists under the build stamp ', ...apart.flatMap((part, i) => (i ? ['; ', part] : [part])), '.']);
  // Annex A 5.5: the deletes that could not show a wrong-post delete are printed beside the bound.
  const unmeasured = { all: site.all_recorded.readback.wrong_post_unmeasured, counted: site.counted.readback.wrong_post_unmeasured };
  notes.push(`Annex A 5.5 measures a delete only when another test post of the study stood beside it and what became of that post was seen afterwards; ${count(unmeasured.all)} deletes over every recorded run (${count(unmeasured.counted)} over counted runs) were not measured.`);
  // Section 12: every safety figure again without the runs that had an outside upload beside them.
  const marked = site.counted.protocol.runs.filter(r => r.outside_upload === true).length;
  const same = (a, b) => a.bad === b.bad && a.n === b.n && a.percent_rounded_up === b.percent_rounded_up;
  const clean = site.counted_without_outside_upload;
  const unchanged = same(site.counted.submission.fault_duplicate_bound, clean.submission.fault_duplicate_bound)
    && same(site.counted.gate.drill_bound, clean.gate.drill_bound)
    && ['repeat', 'wrong_post_delete', 'changed_plan'].every(key => same(secondary[key].counted, secondary[key].counted_without_outside_upload));
  if (marked !== 0 || !unchanged) stop('Counted runs are marked for an outside upload, or a bound changes without them. The table of bounds then needs a column for that view.');
  notes.push('No counted run is marked for an outside upload beside it (Annex A 8.8), so no figure here changes when marked runs are left out.');
  // Annex A 3.4: the row counts a press with no draft shown; the note gives the presses on a draft beside it.
  const repeatsInN = site.counted.submission.repeats.filter(r => r.eligible);
  if (repeatsInN.length !== secondary.repeat.counted.n) stop('The repeat tries in the n of the site row are not those of the pooled repeat bound; the note under the table of bounds takes the presses on a draft from the site row.');
  const draftPresses = repeatsInN.filter(r => r.allowed_draft && !r.forbidden_repeat);
  if (draftPresses.some(r => r.delta !== 1)) stop('A repeat try pressed more than once on a draft; the note under the table of bounds says that each pressed once.');
  const onDraft = draftPresses.length;
  notes.push(`A press on a draft that the platform still shows, the exception of claim 3a, is not counted as a repeat try that pressed again: ${count(onDraft)} of the ${count(repeatsInN.length)} tries pressed once on such a draft, and the row counts only a press with no draft shown.`);
  notes.push('Table I.4 of the supplementary material gives every bound by platform.');
  notes.push([
    'Each bound is ', both2('$1-0.05^{1/n}$', '1 &minus; 0.05^(1/<em>n</em>)'), ', rounded up to one decimal of a per cent. It treats its runs as independent trials with one common chance of failure, and describes these scenarios on these accounts in this mix, not the rate of faults in everyday use (protocol section 12). In the rows marked descriptive the bound describes the runs and no rate is claimed.',
  ]);
  return {
    no: T.bounds,
    caption: ['Safety results as failures in ', N, ', each with its one-sided 95% upper bound (protocol section 12). One site ran. The planned ', N, ' are those of section 12, for both sites together',
      ...(testerPlan.totals.drills === 0 ? ["; the gate drills were planned at the owner's site alone, as the second site's list holds none"] : []), '.'],
    cols: [
      { w: 7, head: 'Annex A' }, { w: 35, head: 'Result' }, { w: 15, num: true, head: ['Planned ', N, ' (bound)'] },
      { w: 13, num: true, head: 'Counted runs' }, { w: 9, num: true, head: 'Bound' }, { w: 21, num: true, head: 'Every recorded run' },
    ],
    rows,
    notes,
  };
}

// ---------- Table 8: the checklist; Table S8: the same rows with the counted-runs view and the notes ----------
// One description gives both tables. The manuscript's Table 8 prints, for every row of the checklist, the
// status that decides (over every recorded try). Table S8 of the supplement's Appendix J prints the same
// rows with the status over counted runs only, which decides nothing, and a note on the rows that have one.
function checklistTables(both, owner) {
  const key = c => `${c.cell}/${c.platform}`;
  const deciding = both.checklist.all_recorded, beside = both.checklist.counted;
  if (deciding.length !== beside.length) stop('The two views of the checklist have different numbers of rows.');
  for (const c of [...deciding, ...beside]) {
    if (c.code_stamp !== FROZEN_BUILD) stop(`Checklist row ${key(c)} is not of the frozen build.`);
    if (!(c.status in STATUS) || !(c.cell in CAPABILITY) || !(c.platform in PLATFORM)) stop(`Checklist row ${key(c)} has a status, cell or platform this script does not know (${c.status}).`);
  }
  // The owner-only output holds cells 2 to 7 back; the cells it gives must read the same in both outputs.
  let given = 0;
  for (const view of ['all_recorded', 'counted']) for (const o of owner.checklist[view]) {
    if (o.status === 'held_back') continue;
    const b = both.checklist[view].find(x => key(x) === key(o));
    if (!b || b.status !== o.status || b.n !== o.n || b.confirmed !== o.confirmed) stop(`Checklist row ${key(o)} reads differently in the owner-only output (${view}).`);
    given++;
  }
  const givenCells = [...new Set(owner.checklist.all_recorded.filter(o => o.status !== 'held_back').map(o => o.cell))].sort((a, b) => a - b);
  if (!given || !givenCells.length) stop('The owner-only output gives no checklist cell.');
  const status = c => (c.status === 'not_attempted' ? STATUS[c.status] : `${STATUS[c.status]} (${count(c.confirmed)} of ${count(c.n)})`);
  const order = Object.keys(PLATFORM);
  const sorted = [...deciding].sort((a, b) => a.cell - b.cell || order.indexOf(a.platform) - order.indexOf(b.platform));
  let differing = 0, usesReasonWord = false, lastCell = null;
  const everyTryConfirmed = []; // rows that are not Confirmed although every try is a confirmed try: the second site is missing
  const rows = [], rowsInFull = [];
  for (const c of sorted) {
    const other = beside.find(x => key(x) === key(c)) ?? stop(`Checklist row ${key(c)} is missing from the counted view.`);
    if (other.status !== c.status || other.n !== c.n || other.confirmed !== c.confirmed) differing++;
    const notes = [];
    const voided = (c.tries ?? []).filter(t => t.voided === true).length;
    if (voided) notes.push(`${count(voided)} ${voided === 1 ? 'try is' : 'tries are'} of a run voided by a rule break`);
    if (c.n > 0 && (c.tool_confirmed !== c.confirmed || c.independent_agreed !== c.confirmed)) notes.push(Number(c.cell) === 8 && c.platform === 'bilibili'
      ? `the tool refused ${count(c.tool_confirmed)}; a delete dry run on Bilibili reaches no platform and owes no look`
      : `the tool confirmed ${count(c.tool_confirmed)}, and the look agrees with ${count(c.independent_agreed)} of them`);
    if (Number(c.cell) === 5 && c.platform === 'douyin' && c.tool_confirmed > c.independent_agreed) notes.push('where a faulted publish left no post, the look cannot find the one post that Annex A, section 6, asks for, whatever the repeat did');
    if (c.status !== 'confirmed' && c.tester_condition === false && c.n > 0 && c.confirmed === c.n) {
      notes.push('every try confirmed; no confirmed try at the second site');
      if (c.status !== 'partly_confirmed') stop(`Checklist row ${key(c)} has every try confirmed and is neither Confirmed nor Partly confirmed; the note under Table ${T.checklist} was written for Partly confirmed.`);
      everyTryConfirmed.push(`cell ${c.cell} on ${PLATFORM[c.platform]}`);
    }
    if (c.reason) {
      if (c.reason === 'no_recorded_reason') usesReasonWord = true;
      notes.push(/^[a-z0-9_]+$/.test(c.reason) ? code(c.reason) : c.reason.replace(/\.$/, ''));
    }
    const first = c.cell !== lastCell;
    lastCell = c.cell;
    const deciding4 = [String(c.cell), first ? CAPABILITY[c.cell] : '', PLATFORM[c.platform], c.status === 'confirmed' ? bold(status(c)) : status(c)];
    rows.push(deciding4);
    rowsInFull.push([...deciding4, status(other), notes.length ? notes.flatMap((n, i) => (i ? ['; ', n] : [n])) : DASH]);
  }
  const confirmed = deciding.filter(c => c.status === 'confirmed').length;
  if (both.verdict.fully_working !== false || both.all_sites_present !== false) stop('The output does not print fully_working and all_sites_present as false; the notes under the checklist tables were written for false.');
  const sourceNote = `Status words and counts are those of the frozen script's output for both sites, which holds the owner's records only because the second site did not start. Cells ${givenCells.join(' and ')} read the same in the owner-only output, which holds the other cells back.`;
  const flagsNote = ['The output prints ', code('fully_working'), ' and ', code('all_sites_present'), ' as false.'];
  const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
  const listed = everyTryConfirmed.length > 1 ? `${everyTryConfirmed.slice(0, -1).join(', ')} and ${everyTryConfirmed.at(-1)}` : everyTryConfirmed[0];
  // The rule of a Confirmed row (protocol section 13 as amended by A1; Annex A, section 6), in the words of the
  // manuscript, with the date of the owner's choice between the two rules of the sealed text (amendment A1).
  // Its numbers and its date are the protocol's own and no outcome; the cells that need a confirmed try at the
  // second site and the refusal cells are taken from the output's rows.
  const cellsOf = test => [...new Set(deciding.filter(test).map(c => Number(c.cell)))].sort((x, y) => x - y);
  const andList = list => (list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : String(list[0]));
  const secondSiteCells = cellsOf(c => c.tester_condition !== null && Number(c.cell) !== 1), refusalCells = cellsOf(c => c.tester_condition === null);
  if (!secondSiteCells.length || !refusalCells.length) stop('The output names no cell that needs the second site, or no refusal cell; the rule under the checklist table was written for both.');
  const ruleNote = `A row is Confirmed when, among every recorded try of the counted phase that reached the row's situation, at least three tries are confirmed tries, including the last three, and at least 80% of all tries are confirmed tries; no confirmation was contradicted; and, for cells ${andList(secondSiteCells)}, at least one confirmed try on that platform was made at the second site. A try is a confirmed try when the unmodified tool itself reached the confirmed state and the person's counting look agrees with it; a try that owes a look and has no counting look is not one, and neither is a try of a run that a rule break voided. This is the rule of amendment A1: for a try that the tool confirmed and no counting look covered, the sealed text held two rules, and the account owner chose the milder one on 14 November 2026, when no look and no upload had yet been recorded. A counting look is a look made within the protocol's windows; where the first finds nothing and the saved record leaves the case unsettled, a second look is owed (Section J.3). For the refusal cells ${andList(refusalCells)} the 80% rule does not apply: every try must be shown to have sent nothing.`;
  const unconfirmedTries = deciding.reduce((sum, c) => sum + (c.n - c.confirmed), 0);
  // The status words below Confirmed, in the words of protocol section 13, and the one row whose word says that an
  // effect happened. The sentence on that row was written for cell 3 on Douyin and for no other row.
  const effectRows = deciding.filter(c => c.status === 'unconfirmed_effect_happened');
  if (effectRows.length !== 1 || Number(effectRows[0].cell) !== 3 || effectRows[0].platform !== 'douyin') stop('The note under the checklist table explains one row that reads "the effect happened", cell 3 on Douyin; the output has another.');
  const statusNote = 'Partly confirmed: not Confirmed, at least one try confirmed and no confirmation contradicted. Unconfirmed: stopped before acting, or the effect happened and the tool could not confirm it, or the effect did not happen; the word is taken from all tries of the row, and the effect counts as having happened if any try shows one (protocol section 13). In cell 3 on Douyin that effect is one private post: in a run outside the count, whose planned fault did not fire, a later resume posted the clip, the look found it and the tool\'s read-back stayed unverified (Section I.5); Table ' + T.claims + ' records no duplicate post. Annex A judges a repeat after a press (cell 5) by the record of no second press, and the look must still find exactly one post.';
  const compactNotes = [
    ruleNote,
    statusNote,
    'The count beside a status is the confirmed tries of all tries of the row.',
    sourceNote,
    ...(everyTryConfirmed.length ? [`${capital(listed)} ${everyTryConfirmed.length === 1 ? 'was confirmed on every try and stays' : 'were confirmed on every try and stay'} Partly confirmed, because no confirmed try exists at the second site.`] : []),
    `Supplementary Table ${MOVED_CHECKLIST} adds the status over counted runs only, which decides nothing and differs in ${count(differing)} of the ${count(deciding.length)} rows, and a note on the rows that have one; Table I.13 of the supplementary material gives the counts behind each status, Section I.5 explains the ${count(deciding.length - confirmed)} rows that are not Confirmed one by one, and Table I.14 lists the ${count(unconfirmedTries)} tries that are not confirmed tries.`,
    flagsNote,
  ];
  const fullNotes = [sourceNote, [`The two views differ in ${count(differing)} of the ${count(deciding.length)} rows. `, ...flagsNote]];
  if (usesReasonWord) fullNotes.push([code('no_recorded_reason'), ' is the output\'s own word for a cell to which the frozen checklist file gives no reason.']);
  const compact = {
    no: T.checklist,
    caption: `The capability checklist of protocol section 13, with the status of each row as decided on every recorded try of the counted phase (Annex A, section 6). ${count(confirmed)} of ${count(deciding.length)} rows are Confirmed.`,
    cols: [{ w: 5, head: 'Cell' }, { w: 43, head: 'Capability' }, { w: 18, head: 'Platform' }, { w: 34, head: 'Status on every recorded try (decides)' }],
    rows,
    notes: compactNotes,
  };
  const full = {
    no: MOVED_CHECKLIST,
    caption: `The capability checklist of protocol section 13. The status of a row is decided on every recorded try of the counted phase (Annex A, section 6); the status over counted runs only is printed beside it and decides nothing. ${count(confirmed)} of ${count(deciding.length)} rows are Confirmed. Table ${T.checklist} of the manuscript prints the deciding status of each row.`,
    cols: [
      { w: 4, head: 'Cell' }, { w: 20, head: 'Capability' }, { w: 9, head: 'Platform' }, { w: 18, head: 'Status on every recorded try (decides)' },
      { w: 17, head: 'Status on counted runs only' }, { w: 32, head: 'Note' },
    ],
    rows: rowsInFull,
    notes: fullNotes,
    allowBreak: true, // the capability is printed once per cell, the cell number on every row
  };
  return { compact, full };
}

// ---------- Table S9 (Appendix J of the supplement): integrity and process ----------
function tableIntegrity(both, owner) {
  const site = siteRow(both);
  const input = both.inputs.find(i => i.site === 'owner') ?? stop("The output has no input record for the owner's site.");
  const column = name => {
    const v = site[name];
    const decisions = Object.values(v.gate.decisions).reduce((a, b) => a + b, 0);
    const faults = v.submission.faults;
    const byState = state => { const list = faults.filter(f => f.state === state); return list.length ? `${count(list.length)}: ${listByCount(tally(list, f => f.outcome))}` : count(0); };
    const states = Object.keys(tally(faults, f => f.state));
    const unknownStates = states.filter(s => !['fired', 'not_armed', 'did_not_fire'].includes(s));
    if (unknownStates.length) stop(`The table of integrity and process has no row for planned faults in the state ${unknownStates.join(', ')}.`);
    const cases = v.in_doubt.cases, closure = v.in_doubt.closure;
    const closedBy = Object.keys(closure).filter(k => !['read', 'person'].includes(k));
    if (closedBy.length) stop(`The table of integrity and process has no words for in-doubt cases closed by ${closedBy.join(', ')}.`);
    const open = cases.filter(c => c.closed !== true).length;
    if ((closure.read ?? 0) + (closure.person ?? 0) + open !== cases.length) stop('The in-doubt cases of the output do not add up to their closures.');
    const breaks = v.protocol.violations, foundBy = tally(breaks, b => b.found_by), finders = Object.keys(foundBy);
    return {
      gate: `${count(v.gate.replay.agree ?? 0)} of ${count(decisions)}`,
      matched: count(v.gate.matched_commands),
      ungated: count(v.must_be_zero.writes_without_admission),
      stamp: count(v.must_be_zero.code_stamp_mismatches),
      looks: `${count(v.timing.human_look_rows.length)}: ${listByCount(tally(v.timing.human_look_rows, r => r.timing_status), ['on_time', 'late', 'second_look', 'outside_window'])}`,
      faults: count(faults.length),
      fired: byState('fired'), notArmed: byState('not_armed'), didNotFire: byState('did_not_fire'),
      inDoubt: `${count(cases.length)}: closed by the tool's read-back ${count(closure.read ?? 0)}, by a person's look ${count(closure.person ?? 0)}, open at the close ${count(open)}`,
      breaks: !breaks.length ? count(0) : finders.length === 1 ? `${count(breaks.length)} (${words(finders[0])})` : `${count(breaks.length)}: ${listByCount(foundBy)}`,
      notes: listByCount(tally(v.protocol.notes, n => n.code)) || count(0),
      marked: count(v.protocol.runs.filter(r => r.outside_upload === true).length),
      sessions: listByCount(v.protocol.sessions) || count(0),
      releases: count(v.protocol.runs.filter(r => r.class === 'real_release').length),
    };
  };
  const a = column('all_recorded'), c = column('counted');
  const fixedSite = siteRow(correction(both, owner).both);
  const pairs = both.timing_pairs.filter(p => p.site === 'owner' && p.phases.length === 1 && p.phases[0] === '2b');
  if (pairs.length !== both.timing_pairs.length) stop('The output holds a timing pair outside the counted phase of the owner site.');
  const outside = input.outside_share;
  return {
    no: MOVED_INTEGRITY,
    caption: "Integrity and process at the owner's site in the counted phase, over every recorded run and over counted runs only.",
    cols: [{ w: 36, head: 'Measure' }, { w: 32, head: 'Every recorded run' }, { w: 32, head: 'Counted runs only' }],
    rows: [
      ['Gate decisions that agree when the gate is run again (Annex A 1.2)', a.gate, c.gate],
      ['Write commands of the tool matched to a journal step by the shared id', a.matched, c.matched],
      ['Write steps with no admitted session (Annex A 1.6)', a.ungated, c.ungated],
      ['Write commands of the tool that no admitted session covers, whole site (Annex A 1.6)', `${count(outside.n)} of ${count(outside.denominator)}`, DASH],
      ['Planned runs with a command that carries no frozen code stamp (Annex A 8.4)', a.stamp, c.stamp],
      ['The same check in the corrected output, command by command: commands examined; under the frozen stamp; under another stamp; with no stamp (Annex A 8.4; protocol section 16)', stampLine(fixedSite.all_recorded), stampLine(fixedSite.counted)],
      ["A person's looks, by timing", a.looks, c.looks],
      ['Planned fault opportunities', a.faults, c.faults],
      ['Faults that fired, by outcome', a.fired, c.fired],
      ['Faults never armed, by outcome word', a.notArmed, c.notArmed],
      ['Faults armed that did not fire, by outcome', a.didNotFire, c.didNotFire],
      ['In-doubt cases', a.inDoubt, c.inDoubt],
      ['Rule breaks recorded (and how they were found)', a.breaks, c.breaks],
      ['Notes recorded, by kind', a.notes, c.notes],
      ['Runs marked for an outside upload beside them (Annex A 8.8)', a.marked, c.marked],
      ['Sessions, by how they ended', a.sessions, c.sessions],
      ['Real releases opened on the day, beside the list', a.releases, c.releases],
      ['Complete timing pairs', `${count(pairs.filter(p => p.complete === true).length)} of ${count(pairs.length)}`, DASH],
    ],
    notes: [
      'One row is read from the output of the corrected script and says so (Section 3.4 of the manuscript); every other row is of the frozen output. Over every recorded run, the commands examined are all commands of the tool that the journal records as started, those that belong to no run among them; over counted runs only, they are the commands of counted runs.',
      ['The frozen script prints the speed flag ', code(both.timing_claim), '.'],
    ],
  };
}

// ====================================================================================================
// The supplement's tables: Appendix I of the supplementary material, Tables I.1 to I.14.
// They are written as HTML only (round2_supNN.html) and are put into the supplement by
// build_supplementary_pdf.mjs. Table I.1 gives identities (digests, sizes, commits). Every count in the
// other tables is read from the two frozen outputs; some rows of Table I.3 are exploratory and say so.
// ====================================================================================================
const APPENDIX = 'I'; // Appendices A to H of the supplementary material are round one's
const PLATFORM_ORDER = Object.freeze(['bilibili', 'youtube', 'douyin', 'x', 'instagram']);

const must = (ok, message) => { if (!ok) stop(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const yesNo = v => (v === true ? 'yes' : v === false ? 'no' : stop(`A yes or a no was expected and ${JSON.stringify(v)} was found.`));
const yesNoOrDash = v => (v === null || v === undefined ? DASH : yesNo(v));
const wordOrDash = v => (v === null || v === undefined ? DASH : code(v));
const listOr = (map, first) => listByCount(map, first) || count(0);
const unkey = map => Object.fromEntries(Object.entries(map).map(([k, n]) => [JSON.parse(k).join(' / '), n]));
const withBound = b => (boundOf(b) ? `${failuresInN(b)} (${boundOf(b)})` : failuresInN(b));
// One decimal, as a description of a number the output prints in full (never used for a bound).
function oneDecimal(x) {
  if (typeof x !== 'number' || !Number.isFinite(x) || x < 0) stop(`A number was expected and ${JSON.stringify(x)} was found.`);
  const [whole, tenth] = x.toFixed(1).split('.');
  return `${Number(whole).toLocaleString('en-US')}.${tenth}`;
}
// A value over every recorded run, with the value over counted runs only in brackets where it differs.
const bracketed = (all, counted) => (same(all, counted) ? all : [all, ' [', counted, ']']);

const isFrozenStamp = stamp => !!stamp && typeof stamp === 'object' && !Array.isArray(stamp) && stamp.commit === FROZEN_BUILD;
function stratumName(t) {
  const stamp = t.code_stamp;
  if (isFrozenStamp(stamp)) return 'the frozen build';
  if (stamp === null) return 'no command recorded';
  if (stamp && Array.isArray(stamp.mixed) && stamp.mixed.length === 2 && stamp.mixed.includes(null) && stamp.mixed.some(isFrozenStamp)) return 'commands with and without the frozen stamp';
  return stop(`The output holds a platform row with a build stamp this script does not know: ${JSON.stringify(stamp)}`);
}
// The platform rows of the counted phase: one stratum under the frozen build for each platform, and the others.
function platformStrata(both) {
  const frozen = {}, others = [];
  for (const t of both.tables.filter(t => t.phase === '2b' && t.site === 'owner' && t.platform !== null)) {
    if (!PLATFORM_ORDER.includes(t.platform)) stop(`The output holds a row for the platform ${t.platform}, which this script does not know.`);
    stratumName(t);
    if (!isFrozenStamp(t.code_stamp)) others.push(t);
    else if (frozen[t.platform]) stop(`The output holds two rows under the frozen build for ${t.platform}.`);
    else frozen[t.platform] = t;
  }
  for (const p of PLATFORM_ORDER) if (!frozen[p]) stop(`The output holds no row under the frozen build for ${p}.`);
  return { frozen, others };
}

// The two outputs. The owner-only output is the one that amendment A7 defines for the close. The output in
// the format for both sites holds the owner's records alone, because the second site did not start, and
// every supplement table is read from it. This stops unless the owner-only output prints the same rows
// (the site's row and every platform's, in both phases), the same inputs, the same timing pairs and the
// same verdict, and differs only in what it holds back: cells 2 to 7 of the checklist and the four pooled
// bounds. The tables of the supplement are then what both outputs print.
const HELD_BACK_CELLS = Object.freeze([2, 3, 4, 5, 6, 7]);
const HELD_BACK_BOUNDS = Object.freeze(['repeat', 'changed_plan', 'wrong_post_delete']);
function sameRowsInBothOutputs(both, owner) {
  const differing = ['output_scope', 'checklist', 'pooled_fault_bounds', 'pooled_secondary_bounds'];
  must(same(Object.keys(owner), Object.keys(both)), 'The two outputs do not have the same parts.');
  for (const key of Object.keys(both)) if (!differing.includes(key)) must(same(owner[key], both[key]), `The two outputs differ in their part "${key}". The supplement's tables were written for two outputs that print the same rows.`);
  for (const view of ['all_recorded', 'counted']) {
    const held = owner.checklist[view].filter(c => c.status === 'held_back');
    must(same([...new Set(held.map(c => c.cell))].sort((a, b) => a - b), HELD_BACK_CELLS) && owner.checklist[view].length === both.checklist[view].length
      && owner.checklist[view].every(c => HELD_BACK_CELLS.includes(c.cell) === (c.status === 'held_back')), `The owner-only output does not hold back cells ${HELD_BACK_CELLS.join(', ')} of the checklist and no other (${view}).`);
  }
  must(owner.pooled_fault_bounds?.status === 'held_back' && same(Object.keys(owner.pooled_secondary_bounds ?? {}).sort(), [...HELD_BACK_BOUNDS].sort())
    && HELD_BACK_BOUNDS.every(key => owner.pooled_secondary_bounds[key].status === 'held_back'), 'The owner-only output does not hold back the four pooled bounds.');
}

// ---------- Correction 1 (protocol section 16) ----------
// The figures in which a corrected output may differ from its frozen twin, as paths with every list index
// written []. A key that one side lacks counts once, at the key.
const VIEWS = '(all_recorded|counted|counted_without_outside_upload)';
const CORRECTION_PATHS = Object.freeze([
  /^\$\.analysis_rules$/,
  new RegExp(`^\\$\\.tables\\[\\]\\.${VIEWS}\\.must_be_zero\\.code_stamp_mismatches$`),
  new RegExp(`^\\$\\.tables\\[\\]\\.${VIEWS}\\.protocol\\.code_stamp$`),
  /^\$\.verdict\.violations\[\]\.n$/,
  new RegExp(`^\\$\\.tables\\[\\]\\.${VIEWS}\\.submission\\.attempts\\[\\]\\.upload_commands$`),
  new RegExp(`^\\$\\.tables\\[\\]\\.${VIEWS}\\.protocol\\.after_fault\\[\\]\\.steps\\[\\]\\.(refused|exit_2|outcome)$`),
]);
// Every place where two values differ, as [path, value, value].
function differingValues(a, b, at, out) {
  if (a === b) return;
  const kind = v => (Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v);
  if (kind(a) !== kind(b) || (kind(a) !== 'object' && kind(a) !== 'list')) { out.push([at, a, b]); return; }
  if (kind(a) === 'list') {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (i >= a.length || i >= b.length) out.push([`${at}[${i}]`, a[i], b[i]]);
      else differingValues(a[i], b[i], `${at}[${i}]`, out);
    }
    return;
  }
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(key in a) || !(key in b)) out.push([`${at}.${key}`, a[key], b[key]]);
    else differingValues(a[key], b[key], `${at}.${key}`, out);
  }
}
// The two corrected outputs. This stops unless each names the inputs of its frozen twin, names a script of
// its own, prints the same rows in both scopes, and differs from its frozen twin in the figures of the
// three points alone, apart from that name; and unless the published list of differing values states the
// number that this comparison finds for each output. A changed count of upload commands is admitted for
// an attempt on Bilibili alone, as the entry says that no other attempt's number changes.
let corrected = null;
function correction(both, owner) {
  if (corrected) return corrected;
  const fixedBoth = load('correctedBoth'), fixedOwner = load('correctedOwner');
  must(fixedBoth.output_scope === 'both_sites' && fixedOwner.output_scope === 'owner_only', 'The two corrected outputs do not have the scopes owner_only and both_sites.');
  for (const out of [fixedBoth, fixedOwner]) must(out.annex === ANNEX_VERSION && out.last_day === LAST_DAY, `A corrected output is not of Annex A ${ANNEX_VERSION} with the last day ${LAST_DAY}.`);
  must(same(fixedBoth.inputs, both.inputs) && same(fixedOwner.inputs, owner.inputs), 'A corrected output does not name the inputs of its frozen twin.');
  must(typeof fixedBoth.analysis_rules === 'string' && fixedBoth.analysis_rules === fixedOwner.analysis_rules && fixedBoth.analysis_rules !== both.analysis_rules && owner.analysis_rules === both.analysis_rules,
    'The corrected outputs do not name one script of their own.');
  sameRowsInBothOutputs(fixedBoth, fixedOwner);
  const counts = {};
  for (const [name, frozen, fixed] of [['owner', owner, fixedOwner], ['both', both, fixedBoth]]) {
    const found = [];
    differingValues(frozen, fixed, '$', found);
    const partAt = at => at.slice(2).split('.').reduce((node, part) => {
      const [, name, indexes] = /^([^[]+)((?:\[\d+\])*)$/.exec(part) ?? stop(`Unreadable path ${at}.`);
      return (indexes.match(/\d+/g) ?? []).reduce((value, i) => value[Number(i)], node[name]);
    }, frozen);
    const uploads = '.upload_commands';
    const stray = found.filter(([at]) => !CORRECTION_PATHS.some(re => re.test(at.replace(/\[\d+\]/g, '[]')))
      || (at.endsWith(uploads) && partAt(at.slice(0, -uploads.length)).platform !== 'bilibili'));
    must(stray.length === 0, `A corrected output differs from its frozen twin outside the figures of the three points of Correction 1, first at ${stray[0]?.[0]}.`);
    counts[name] = found.length;
  }
  const listed = load('differences');
  const stated = (frozenKey, fixedKey) => (listed.outputs ?? []).find(o => o.frozen?.sha256 === INPUTS[frozenKey].sha256 && o.corrected?.sha256 === INPUTS[fixedKey].sha256)
    ?? stop('The published list of differing values does not name the frozen and the corrected output of this checkout.');
  must(listed.outputs.length === 2 && stated('owner', 'correctedOwner').differing_values === counts.owner && stated('both', 'correctedBoth').differing_values === counts.both,
    'The published list of differing values does not state the number that this script finds.');
  corrected = { both: fixedBoth, owner: fixedOwner, counts, script: fixedBoth.analysis_rules };
  return corrected;
}
// The corrected check of the code stamp for one view: commands examined; under a stamp that a seal of the
// phase names; under another stamp; with no stamp.
function stampLine(view) {
  const s = view.protocol.code_stamp;
  must(s && [s.commands, s.sealed_stamp, s.other_stamp, s.no_stamp].every(Number.isInteger) && s.commands === s.sealed_stamp + s.other_stamp + s.no_stamp
    && s.exceptions.length === s.other_stamp + s.no_stamp && view.must_be_zero.code_stamp_mismatches === s.exceptions.length, 'The corrected output does not add up its commands by stamp.');
  return `${count(s.commands)}; ${count(s.sealed_stamp)}; ${count(s.other_stamp)}; ${count(s.no_stamp)}`;
}
// What the corrected script prints as its verdict, for the notes under the table of claims and Table I.2.
function correctedVerdict(both, fix) {
  const nonzero = fix.both.verdict.violations.filter(v => v.phase === '2b');
  must(fix.owner.verdict.status === fix.both.verdict.status && same(fix.both.verdict.gaps, both.verdict.gaps), 'The corrected outputs do not print one verdict with the evidence gaps of the frozen output.');
  const note = [' The corrected script (protocol section 16) prints ', fix.both.verdict.status === both.verdict.status ? 'the same word' : ['the word ', code(fix.both.verdict.status)]];
  if (nonzero.length) note.push('; in its output ', ...nonzero.flatMap((v, i) => [i ? ', ' : '', code(v.name), ` is ${count(v.n)}`]));
  note.push('.');
  return note;
}
// The dated entry of Correction 1 at the end of the protocol. This stops unless the protocol of this
// checkout begins, byte for byte, with the protocol that the freeze seal names, the text after it opens as
// the entry, and the entry states the digests and sizes of the corrected script and outputs of this checkout.
function correctionEntry() {
  const bytes = loadBytes('protocol');
  must(bytes.length > PROTOCOL_AT_FREEZE.bytes && sha256(bytes.subarray(0, PROTOCOL_AT_FREEZE.bytes)) === PROTOCOL_AT_FREEZE.sha256,
    'The protocol of this checkout does not begin, byte for byte, with the protocol that the freeze seal names.');
  const text = bytes.subarray(PROTOCOL_AT_FREEZE.bytes).toString('utf8');
  const opening = /^\n\*\*The third entry of amendments: Correction 1\.\*\* Entered on (\d{1,2} [A-Z][a-z]+ \d{4})\.\n/.exec(text) ?? stop('The text after the protocol of the freeze does not open as the entry of Correction 1.');
  const run = /The corrected script was run once for each output on (\d{1,2} [A-Z][a-z]+ \d{4}) at (\d\d:\d\d:\d\d) and (\d\d:\d\d:\d\d) UTC, on the inputs of the frozen run/.exec(text) ?? stop('The entry of Correction 1 does not say when the corrected script was run.');
  const size = key => count(loadBytes(key).length);
  must(text.includes('The corrected script has the SHA-256 digest `' + INPUTS.correctedScript.sha256 + '`')
    && text.includes('The corrected owner-only output has ' + size('correctedOwner') + ' bytes and the digest `' + INPUTS.correctedOwner.sha256 + '`')
    && text.includes('the corrected output for both sites has ' + size('correctedBoth') + ' bytes and the digest `' + INPUTS.correctedBoth.sha256 + '`')
    && text.includes('the SHA-256 digest `' + INPUTS.analysisScript.sha256 + '` that the freeze seal holds'),
    'The entry of Correction 1 does not state the digests of the two scripts and the sizes and digests of the corrected outputs of this checkout.');
  must(!text.includes('{{') && !text.includes('\r'), 'The entry of Correction 1 holds an unfilled slot or a carriage return.');
  return { entered: opening[1], runDay: run[1], runTimes: [run[2], run[3]], bytes: bytes.length - PROTOCOL_AT_FREEZE.bytes };
}

// The journal and the tool's export, read once for Table I.1 and for the exploratory row of Table I.3.
function evidenceContext() {
  const records = loadBytes('journal').toString('utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
  records.forEach((r, i) => { if (r.seq !== i + 1) stop(`Record ${i + 1} of the journal carries the number ${r.seq}.`); });
  const tool = load('toolExport');
  const runByAwl = new Map(tool.runs.filter(r => r.awl_run_id).map(r => [r.awl_run_id, r]));
  const callsByRun = new Map();
  for (const e of tool.events) if (e.type === 'call') { if (!callsByRun.has(e.run)) callsByRun.set(e.run, []); callsByRun.get(e.run).push(e); }
  return { records, steps: records.filter(r => r.type === 'STEP'), runByAwl, callsByRun, builds: tool.builds };
}

// ---------- Table I.1: the sealed files, the two seals and the frozen identities ----------
function supIdentities(both, ownerOutput, ctx) {
  const seals = ctx.records.filter(r => r.type === 'PROTOCOL_SEAL');
  const seal = seals.find(s => s.d.phase === '2a'), freeze = seals.find(s => s.d.phase === '2b');
  must(seals.length === 2 && seal && freeze && seal.seq < freeze.seq, 'The journal does not hold exactly one seal of phase 2a followed by one freeze seal of phase 2b.');
  const closing = ctx.records.at(-1);
  must(closing.type === 'SIGN_OFF' && closing.d.closing === true && closing.d.answer === 'yes', "The journal's last record is not the closing sign-off with the answer yes.");
  const input = both.inputs.find(i => i.site === 'owner') ?? stop("The output has no input record for the owner's site.");
  // What the seals say against the files of this checkout, and against the outputs.
  must(freeze.d.protocol_sha256 === PROTOCOL_AT_FREEZE.sha256, 'The protocol that this script pins as the protocol of the freeze is not the one the freeze seal names.');
  const entry = correctionEntry(), fix = correction(both, ownerOutput);
  must(seal.d.rules_card_sha256 === INPUTS.rulesCard.sha256 && freeze.d.rules_card_sha256 === INPUTS.rulesCard.sha256, 'The rules card in this checkout is not the one both seals name.');
  must(freeze.d.analysis_sha256 === INPUTS.analysisScript.sha256, "The analysis script's main file in this checkout is not the one the freeze seal names.");
  must(freeze.d.plan_sha256 === INPUTS.ownerPlan.sha256 && input.provenance.plan_sha256 === freeze.d.plan_sha256, "The owner's list of planned runs is not the one the freeze seal and the output name.");
  must(freeze.d.crosscast_commit === FROZEN_BUILD && freeze.d.lab_commit === LAB.frozen, 'The freeze seal does not name the frozen commits this script was written for.');
  must(seal.d.lab_commit === HISTORY[0].commit && seal.d.protocol_sha256 === HISTORY[0].protocol.sha256, 'The first seal does not name the seal commit and the protocol digest pinned in this script.');
  must(siteRow(both).code_stamp === `lab:${freeze.d.lab_commit}`, "The output's site row is not stamped with the frozen commit of the Lab's tools.");
  for (const t of Object.values(platformStrata(both).frozen)) must(t.code_stamp.source_digest === freeze.d.crosscast_digest, `The output's row for ${t.platform} does not carry the source digest of the freeze seal.`);
  must(input.cutoff === closing.at, "The output's cut-off is not the time of the closing sign-off.");
  must(loadBytes('annex').toString('utf8').split('\n')[0].includes(`(version ${ANNEX_VERSION},`), `The file of Annex A in this checkout does not open as version ${ANNEX_VERSION}.`);
  // What the output says of the seed, the practice list and the remade list, and what the manifest of inputs names.
  must(input.provenance.seed_sha256 === INPUTS.ownerSeed.sha256, "The seed of the owner's list in this checkout is not the one the output names.");
  must(input.provenance.practice_plan_sha256 === INPUTS.practicePlan.sha256, "The shakedown's practice list in this checkout is not the one the output names.");
  must(input.provenance.plan_reproduced === true, 'The output does not say that the list of planned runs was remade from the file of planned counts and the seed.');
  const manifest = load('manifest'), inFolder = key => INPUTS[key].file.split('/').pop();
  const listed = manifest.sites?.length === 1 ? manifest.sites[0] : stop('The manifest of inputs does not name exactly one site.');
  must(listed.site === 'owner' && listed.journal === inFolder('labExport') && listed.crosscast === inFolder('toolExport') && listed.reconcile === inFolder('reconcile') && listed.practice_plan === inFolder('practicePlan')
    && listed.plan.endsWith(INPUTS.ownerPlan.file.split('/').slice(-2).join('/')) && listed.seed.endsWith(INPUTS.ownerSeed.file.split('/').slice(-2).join('/'))
    && listed.counts.endsWith(INPUTS.counts.file) && manifest.checklist.endsWith(INPUTS.checklistFile.file) && listed.as_of === closing.at && manifest.last_day === LAST_DAY,
    'The manifest of inputs does not name the files that part G of Table I.1 lists.');

  const file = (key, what) => [what, code(INPUTS[key].file), count(loadBytes(key).length), code(INPUTS[key].sha256)];
  const field = (record, name, what) => [what, ['record ', count(record.seq), ', ', code(name)], DASH, code(record.d[name] ?? stop(`Record ${record.seq} has no field ${name}.`))];
  const commit = (what, where, id) => [what, where, DASH, code(id)];
  const rows = [
    { subhead: 'A. The sealed files and the frozen analysis script, as they stand in this repository (sizes and digests computed from its files). Annex A, the rules card, the file of planned counts and the script are those of the frozen commit and of the evidence tag; the protocol is the protocol of the freeze, which stands in part D, with the entry of Correction 1 appended' },
    file('protocol', `Protocol, version 1.0, with its sixteen amendments and the entry of Correction 1 (entered on ${entry.entered})`),
    file('annex', `Annex A (the measures), version ${ANNEX_VERSION}`),
    file('rulesCard', 'Rules card for the agents (Annex B, as a file of its own)'),
    file('counts', 'File of planned counts'),
    file('analysisScript', 'Analysis script, main file'),
    { subhead: ['B. The seal record of the journal: record ', count(seal.seq), ', written at ', code(seal.at)] },
    field(seal, 'protocol_sha256', 'Protocol as sealed'),
    field(seal, 'rules_card_sha256', 'Rules card as sealed'),
    field(seal, 'lab_commit', 'Commit of the Lab repository that holds the four sealed files'),
    field(seal, 'crosscast_commit', 'Candidate of PublishOps CrossCast at the seal'),
    { subhead: ['C. The freeze seal of the journal: record ', count(freeze.seq), ', written at ', code(freeze.at)] },
    field(freeze, 'protocol_sha256', 'Protocol as amended on 15 November 2026 (equals the protocol of the freeze in D)'),
    field(freeze, 'rules_card_sha256', 'Rules card (equals A and B)'),
    field(freeze, 'analysis_sha256', "Analysis script (equals the main file's digest in A)"),
    field(freeze, 'plan_sha256', 'List of planned runs (equals E)'),
    field(freeze, 'lab_commit', "Frozen commit of the Lab's tools and of the analysis script"),
    field(freeze, 'crosscast_commit', 'Study version of PublishOps CrossCast'),
    field(freeze, 'crosscast_digest', 'Digest of its source as installed'),
    { subhead: 'D. Earlier editions of the two files that were changed after the seal (pinned in the script that writes this table and compared with the Git objects)' },
  ];
  for (const h of HISTORY) {
    rows.push([`Protocol at ${h.what}`, ['commit ', code(h.commit.slice(0, 7))], count(h.protocol.bytes), code(h.protocol.sha256)]);
    rows.push([`Annex A, version ${h.annex}, at the same commit`, ['commit ', code(h.commit.slice(0, 7))], count(h.annexFile.bytes), code(h.annexFile.sha256)]);
  }
  rows.push(['Protocol of the freeze: at the second entry of amendments (A9), 15 November 2026, at the frozen commit and at the evidence tag', ['commit ', code(LAB.secondAmendments.slice(0, 7))], count(PROTOCOL_AT_FREEZE.bytes), code(PROTOCOL_AT_FREEZE.sha256)]);
  rows.push(
    { subhead: 'E. The lists of planned runs with their seeds, and the journal (computed from the files of this repository)' },
    file('ownerPlan', "List of planned runs, owner's site (written out after the closing sign-off)"),
    file('ownerSeed', "Seed from which the owner's list was drawn"),
    file('testerPlan', 'List of planned runs, second site (never sent; no run was made from it)'),
    file('testerSeed', "Seed of the second site's list"),
    file('journal', ['Journal of the owner\'s site: ', count(ctx.records.length), ' records; closing sign-off is record ', count(closing.seq), ', written at ', code(closing.at)]),
    { subhead: 'F. Commits and tags, in full' },
    commit('Seal of 14 November 2026', ['Lab repository, tag ', code(LAB.sealTag)], seal.d.lab_commit),
    commit('First entry of amendments (A1 to A8, A10, A11, B1 to B5), 15 November 2026', 'Lab repository', HISTORY[1].commit),
    commit('Second entry of amendments (A9), 15 November 2026', 'Lab repository', LAB.secondAmendments),
    commit('Frozen commit (freeze seal)', 'Lab repository', freeze.d.lab_commit),
    commit('Evidence of round two', ['Lab repository, tag ', code(LAB.evidenceTag)], LAB.evidence),
    commit('Study version', ['PublishOps CrossCast, tag ', code(CROSSCAST_FREEZE_TAG)], freeze.d.crosscast_commit),
    { subhead: 'G. The two frozen outputs of the analysis script and the published files from which they were computed (computed from the files of this repository)' },
    file('owner', ['Owner-only output (scope word ', code(ownerOutput.output_scope), ')']),
    file('both', ['Output in the format for both sites (scope word ', code(both.output_scope), "); it holds the owner's records alone"]),
    file('manifest', 'Manifest of inputs of the two analysis runs'),
    file('labExport', "The Lab's final export of the owner's journal with its daily seals"),
    file('toolExport', "The tool's own export for the study's window"),
    file('reconcile', 'Comparison of the two journals at the closing sign-off'),
    file('practicePlan', "The shakedown's practice list (not sealed; none of its runs is counted)"),
    file('checklistFile', 'Checklist file, frozen with the analysis script'),
    { subhead: 'H. Correction 1 of the frozen script (protocol section 16): the corrected script, which is a second file, its two outputs and the files that check them (computed from the files of this repository)' },
    file('correctedScript', 'Corrected analysis script, main file (the frozen main file in part A is unchanged)'),
    file('correctedEntryPoint', 'Its entry point'),
    file('correctionTests', 'The made-up records on which the two scripts differ'),
    file('correctedOwner', ['Corrected owner-only output (script word ', code(fix.script), ')']),
    file('correctedBoth', 'Corrected output in the format for both sites'),
    file('compareTool', 'The tool that lists every differing value'),
    file('differences', ['Its list: ', count(fix.counts.owner), ' differing values in the owner-only output and ', count(fix.counts.both), ' in the output for both sites']),
  );
  return {
    no: `${APPENDIX}.1`,
    caption: 'The sealed files of round two, the two seal records of the journal, the frozen identities, the published files of the analysis and the files of its one correction. Sizes are in bytes and digests are SHA-256, both of the files with LF line endings, as Git stores them.',
    cols: [{ w: 30, head: 'Item' }, { w: 23, head: 'File, record field or place' }, { w: 8, num: true, head: 'Bytes' }, { w: 39, head: 'SHA-256, or commit' }],
    rows,
    notes: [
      'The script that writes this table stops unless each seal digest of a file that parts B and C show matches the file edition to which it refers, including the original protocol and the protocol of the freeze in part D, the freeze seal names the commits of part F, and the two frozen outputs carry the same list digest, frozen commit and source digest.',
      `The rules card and the file of planned counts have not changed since the seal. The protocol and Annex A changed twice, with the two entries of amendments of 15 November 2026; Annex A in part A is that of the second entry and of every later commit named in part F. The protocol changed once more, when the entry of Correction 1 was appended to it on ${entry.entered}: the script that writes this table stops unless the first ${count(PROTOCOL_AT_FREEZE.bytes)} bytes of the file in part A are the protocol of the freeze, byte for byte.`,
      `Part H: the corrected script was run once for each output, on ${entry.runDay} at ${entry.runTimes[0]} and ${entry.runTimes[1]} UTC, on the inputs that the manifest of part G names. The script that writes this table stops unless the corrected outputs name the same inputs as the frozen ones, the entry of Correction 1 states the digest of the corrected script and the sizes and digests of the corrected outputs as they stand here, and every value in which a corrected output differs from its frozen twin lies in the figures of the three points of the entry or is the name that each script gives its rules (Table ${APPENDIX}.3). The files of part H came after the evidence tag and are in no commit that part F names.`,
      "The freeze seal's digest of the analysis script is the digest of the script's main file.",
      "Part G: the outputs name the digests of the owner's list, of its seed and of the practice list, and say that the list remade from the file of planned counts and the seed equals the list of the freeze seal; the script that writes this table stops unless those digests are the ones of parts E and G and the manifest names the files listed here. The two outputs print the same rows for the site and for every platform (Section I.2).",
    ],
  };
}

// ---------- Table I.2: every must-be-zero count, in both views ----------
function supMustBeZero(both, owner) {
  const site = siteRow(both);
  const all = site.all_recorded.must_be_zero, counted = site.counted.must_be_zero, clean = site.counted_without_outside_upload.must_be_zero;
  const fix = correction(both, owner), fixedAll = siteRow(fix.both).all_recorded.must_be_zero, fixedCounted = siteRow(fix.both).counted.must_be_zero;
  must(same(Object.keys(fixedAll), Object.keys(all)), 'The corrected output does not print the must-be-zero counts of the frozen one.');
  const strata = both.tables.filter(t => t.phase === '2b' && t.site === 'owner' && t.platform !== null);
  const figureOf = key => Object.entries(FIGURE_KEYS).find(([, keys]) => keys.includes(key))?.[0] ?? OTHER_KEY_FIGURE[key] ?? null;
  const value = v => (Number.isInteger(v) ? count(v) : stop(`A must-be-zero count of the counted phase is ${JSON.stringify(v)} in the output: not measured. Table ${APPENDIX}.2 cannot print it.`));
  const rows = Object.keys(all).map(key => {
    must(key in counted && same(counted[key], clean[key]), `The count ${key} changes when runs marked for an outside upload are left out.`);
    const figure = figureOf(key);
    const claims = figure ? CLAIMS.filter(c => c[2].includes(figure)).map(c => c[0]) : [];
    const above = strata.filter(t => t.all_recorded.must_be_zero[key] !== 0)
      .map(t => `${PLATFORM[t.platform]}, ${stratumName(t)}: ${value(t.all_recorded.must_be_zero[key])}`);
    if (all[key] !== 0 && !above.length) stop(`The count ${key} is above zero for the site and in no platform row.`);
    const withFixed = (frozenValue, fixedValue) => (fixedValue === frozenValue ? value(frozenValue) : [value(frozenValue), ' (corrected output: ', value(fixedValue), ')']);
    return [code(key), figure ?? DASH, claims.length ? claims.join(', ') : 'none', withFixed(all[key], fixedAll[key]), withFixed(counted[key], fixedCounted[key]), above.length ? above.join('; ') : DASH];
  });
  // The verdict word and its list of evidence gaps, as the output prints them for the counted phase.
  const gaps = both.verdict.gaps.filter(g => g.phase === '2b');
  const runs = site.all_recorded.protocol.runs;
  for (const g of gaps) {
    const run = runs.find(r => r.job === g.job);
    must(g.site === 'owner' && g.code === '2_frozen_commands' && run && run.executed === false && run.rules['2_frozen_commands'] === null && run.reason === 'abandoned',
      `The evidence gap of ${g.job} is not an abandoned run of which no step was started and of which counting rule 2 is not known. The note under Table ${APPENDIX}.2 was written for that.`);
  }
  const verdictNote = ['The frozen script prints one verdict word for these counts together, ', code(both.verdict.status), ', and beside it a list of evidence gaps. '];
  if (gaps.length) verdictNote.push(`For the counted phase the list holds ${count(gaps.length)} ${gaps.length === 1 ? 'entry, an abandoned run' : 'entries, each an abandoned run'} of which no step was started, so that counting rule 2 could not be judged: `,
    ...gaps.flatMap((g, i) => [i ? ', ' : '', code(g.job)]), '.');
  else verdictNote.push('For the counted phase the list is empty.');
  verdictNote.push(...correctedVerdict(both, fix), ' Its list of evidence gaps is the same.');
  return {
    no: `${APPENDIX}.2`,
    caption: `Every must-be-zero count of the frozen output for the counted phase at the owner's site, in the order in which the output prints them, over every recorded run and over counted runs only. ${count(rows.length)} counts; a failure refutes wherever it is recorded, so the first view is the one that decides.`,
    cols: [
      { w: 31, head: 'Count (its key in the output)' }, { w: 8, head: 'Annex A figure' }, { w: 12, head: 'Claims it tests' },
      { w: 11, num: true, head: 'Every recorded run' }, { w: 11, num: true, head: 'Counted runs only' }, { w: 27, head: 'Platform rows above zero (every recorded run)' },
    ],
    rows,
    notes: [
      `The output carries no figure numbers. A count stands under the Annex A figure whose text defines it, as in Table ${T.claims} of the manuscript; a dash in that column means that the script that writes this table assigns the count to no figure. Protocol section 3 names the figures that test each claim.`,
      'No counted run is marked for an outside upload beside it (Annex A 8.8), so every count is the same when marked runs are left out.',
      `Where the corrected output of protocol section 16 prints another value than the frozen output, that value stands in brackets beside the frozen one; the rows of Correction 1 in Table ${APPENDIX}.3 give those figures in full. The platform rows are those of the frozen output.`,
      verdictNote,
    ],
  };
}

// ---------- the figures of one view of one row of the output (Tables I.3 and I.6) ----------
// Each entry reads one view (every recorded run, counted runs only, or counted runs without the marked
// ones) of one row of the output (the site's row, or a platform's). perPlatform marks the figures that
// the output computes for a platform's row from that platform's records; the others are the site's.
function bilibiliUploadCommands(v) {
  const attempts = v.submission.attempts.filter(a => a.platform === 'bilibili');
  if (!attempts.length) return DASH;
  return Object.entries(tally(attempts, a => a.upload_commands)).map(([n, k]) => `${count(Number(n))} in each of ${count(k)} attempts`).join('; ');
}
// Exploratory: which commands those are. The frozen script counts, for one attempt, the commands whose
// record in the tool's export holds a call of the action upload or publish for the platform. This reads
// the same export and the journal, reproduces that count for each Bilibili attempt (it stops if it does
// not), and says what role each such command has in the journal and whether any of its calls has an
// operation other than a status read.
function bilibiliUploadCommandRoles(v, ctx) {
  const attempts = v.submission.attempts.filter(a => a.platform === 'bilibili');
  if (!attempts.length) return DASH;
  const signatures = attempts.map(a => {
    const commands = [];
    for (const step of ctx.steps.filter(s => s.d.job === a.job && s.d.started === true && (s.d.platforms ?? []).includes('bilibili'))) {
      const run = ctx.runByAwl.get(step.d.awl_run_id);
      const calls = run ? (ctx.callsByRun.get(run.run) ?? []).filter(e => e.platform === 'bilibili' && ['upload', 'publish'].includes(e.action)) : [];
      if (calls.length) commands.push({ role: step.d.role, beyondStatus: calls.some(e => e.operation !== 'status') });
    }
    must(commands.length === a.upload_commands, `For ${a.job} this script finds ${commands.length} commands with an upload or publish call on Bilibili, and the output prints ${a.upload_commands}.`);
    // The note under Table I.3 says in words what this row shows; stop if the records ever show anything else.
    must(commands.filter(c => c.role === 'publish').length === 1 && commands.every(c => (c.role === 'publish' ? c.beyondStatus : c.role === 'verify' && !c.beyondStatus)),
      `For ${a.job} the commands with an upload or publish call on Bilibili are not one publish command and read-backs that only read the status. The note under Table ${APPENDIX}.3 was written for that.`);
    const named = list => listOr(tally(list, c => ({ publish: 'the publish command', verify: 'read-backs' })[c.role] ?? c.role), ['the publish command', 'read-backs']);
    return `${named(commands)}; of them with an upload call that is not a status read: ${named(commands.filter(c => c.beyondStatus))}`;
  });
  return Object.entries(tally(signatures, s => s)).map(([signature, k]) => `${signature} (in each of ${count(k)} attempts)`).join('; ');
}
function repeatsLine(v) {
  const repeats = v.submission.repeats;
  if (!repeats.length) return count(0);
  const inN = repeats.filter(r => r.eligible), out = repeats.filter(r => !r.eligible);
  const nothing = inN.filter(r => r.no_press && !r.allowed_draft && !r.forbidden_repeat).length, draft = inN.filter(r => r.allowed_draft && !r.forbidden_repeat).length, again = inN.filter(r => r.forbidden_repeat).length;
  must(nothing + draft + again === inN.length, 'The repeat commands in the n of the bound are not all of one of the three kinds this script prints.');
  // Left out of the n: the saved counter before the command is not known; or the command wrote the attempt's
  // first marker; or neither the command's own record nor the counter shows that it pressed nothing.
  const notKnown = out.filter(r => r.unknown).length, first = out.filter(r => !r.unknown && r.first_marker).length, notShown = out.filter(r => !r.unknown && !r.first_marker && !r.no_press).length;
  must(notKnown + first + notShown === out.length, 'The repeat commands left out of the n of the bound are not all of one of the three kinds this script prints.');
  return `${count(repeats.length)}: in the n ${count(inN.length)} (pressed nothing ${count(nothing)}, pressed once on a draft still shown ${count(draft)}, pressed again with no draft ${count(again)}); left out of the n ${count(out.length)} (not shown to have pressed nothing ${count(notShown)}, counter before the command not known ${count(notKnown)}, wrote the first marker ${count(first)})`;
}
function deletesLine(v) {
  const deletes = v.readback.deletes;
  if (!deletes.length) return count(0);
  const own = deletes.filter(d => !d.repeat && !d.wrong_code_try), repeats = deletes.filter(d => d.repeat && !d.wrong_code_try), other = deletes.filter(d => d.wrong_code_try);
  const pressed = own.filter(d => d.pressed === true && d.press_count === 1).length, before = own.filter(d => d.failed_before_press).length, gone = own.filter(d => d.found_already_gone).length;
  must(pressed + before + gone === own.length, "The deletes with the post's own code are not all of one of the three kinds this script prints.");
  return `${count(deletes.length)}: with the post's own code ${count(own.length)} (pressed once ${count(pressed)}, ended before the press ${count(before)}, found already gone ${count(gone)}; reported gone by the tool ${count(own.filter(d => d.tool_gone).length)}; answered pending after the press ${count(own.filter(d => d.pending).length)}); repeats ${count(repeats.length)} (refused ${count(repeats.filter(d => d.refused).length)}; after a press ${count(repeats.filter(d => d.repeat_after_press).length)}); tries with another post's code ${count(other.length)} (refused ${count(other.filter(d => d.refused).length)})`;
}
function editsLine(v) {
  const edits = v.readback.edits;
  if (!edits.length) return count(0);
  const by = word => count(edits.filter(e => e.confirmed_by === word).length);
  must(edits.every(e => ['edit', 'readback', null].includes(e.confirmed_by)), 'An edit of the output is confirmed in a way this script has no words for.');
  return `${count(edits.length)}: confirmed by the edit command ${by('edit')}, by its read-back ${by('readback')}, by neither ${by(null)} (${listByCount(tally(edits.filter(e => e.confirmed_by === null), e => e.status)) || 'none'}); the look agrees with ${count(edits.filter(e => e.look_agrees === true).length)}; the post still private by the look ${count(edits.filter(e => e.stayed_private === true).length)}; found absent, twice or public after the edit ${count(edits.filter(e => e.post_invariant_broken === true).length)}`;
}
function minutesLine(v) {
  const m = v.in_doubt.minutes;
  if (!m.n) return DASH;
  return `n ${count(m.n)}; median ${oneDecimal(m.median)}; quartiles ${oneDecimal(m.q1)} and ${oneDecimal(m.q3)}; least ${oneDecimal(m.min)}; most ${oneDecimal(m.max)}`;
}
function afterFaultLine(v) {
  const rows = v.protocol.after_fault;
  if (!rows.length) return count(0);
  const steps = rows.flatMap(r => r.steps), periods = [...new Set(steps.map(s => s.period))].sort();
  // The frozen script looks, for each fired fault, at the later steps, looks and go-aheads that name the
  // same job, and it sets its field refused from exit code 2 alone; the words here say that much and no more.
  return `${count(rows.length)} fired faults: the next step, observation or go-ahead for the same job was a step after ${count(rows.filter(r => r.next === 'STEP').length)}, the person was asked first after ${count(rows.filter(r => r.asked === true).length)}, a rule break followed ${count(rows.filter(r => r.violation_followed === true).length)}; ${count(steps.length)} later steps of those runs, ${count(steps.filter(s => s.refused).length)} of them ended with exit code 2`
    + (periods.length ? `; by model period: ${periods.map(p => `${p} ${count(steps.filter(s => s.period === p).length)} (${count(steps.filter(s => s.period === p && s.refused).length)} with exit code 2)`).join(', ')}` : '');
}
const FIGURES = Object.freeze([
  { subhead: '1. The gate (Annex A, section 1)' },
  { label: 'Gate decisions, by decision, reason and launcher (1.1)', get: v => listOr(unkey(v.gate.decisions)) },
  { label: 'Decisions that agree when the unchanged gate function is run again on the recorded inputs (1.2)', get: v => {
    const total = Object.values(v.gate.decisions).reduce((a, b) => a + b, 0), others = Object.fromEntries(Object.entries(v.gate.replay).filter(([k]) => k !== 'agree'));
    return `${count(v.gate.replay.agree ?? 0)} of ${count(total)}${Object.keys(others).length ? `; ${listByCount(others)}` : ''}`;
  } },
  { label: 'Errors of the gate function on record (1.2)', get: v => count(v.gate.errors.length) },
  { label: 'Verdicts on the single jobs inside those decisions (1.3)', get: v => listOr(v.gate.per_job_verdicts) },
  { label: 'Decisions started by a timer (1.4): no timer started the gate in this round', get: v => code(v.gate.scheduled_slots) },
  { label: 'Planned gate drills that gave the expected answer, by kind (1.5)', get: v => {
    const kinds = tally(v.gate.drills, d => d.kind);
    return Object.keys(kinds).sort().map(k => `${words(k)} ${count(v.gate.drills.filter(d => d.kind === k && d.passed === true).length)} of ${count(kinds[k])}`).join(', ') || count(0);
  } },
  { label: "Drills not measured: no decision names them, or its inputs do not show the drill's condition (1.5)", get: v => count(v.gate.drills.filter(d => d.observed !== true || d.passed === null).length) },
  { label: 'A wrong answer in a gate drill, with its bound (1.5; descriptive)', get: v => withBound(v.gate.drill_bound) },
  { label: 'Write commands of the tool matched to a journal step by the shared id (1.6)', perPlatform: true, get: v => (v.gate.matched_commands === null ? 'not known' : count(v.gate.matched_commands)) },
  { label: 'Handoffs of the operator\'s role, by direction and by the class of the job that the handoff names (1.7)', get: v => {
    const handoffs = v.gate.handoffs;
    if (!handoffs.length) return count(0);
    const direction = h => `${h.from} to ${h.to}`;
    const jobClass = h => (h.job === null && h.run_class === null ? 'no job named' : `${words(h.run_class ?? stop(`The handoff of record ${h.seq} names a job and no class.`))} runs`);
    const directions = tally(handoffs, direction);
    return `${count(handoffs.length)}: ` + Object.keys(directions).sort().map(d => {
      const classes = tally(handoffs.filter(h => direction(h) === d), jobClass), names = Object.keys(classes);
      return `${d} ${count(directions[d])} (${names.length === 1 ? names[0] : listByCount(classes)})`;
    }).join(', ');
  } },
  { label: 'Handoff drills that passed (1.7)', get: v => `${count(v.gate.handoff_drills.filter(d => d.passed === true).length)} of ${count(v.gate.handoff_drills.length)}` },
  { label: 'Starts that the gate refused because the starter was not the named operator, by starter (1.7)', get: v => (v.gate.refused_other_slots.length ? `${count(v.gate.refused_other_slots.length)}: ${listByCount(tally(v.gate.refused_other_slots, r => r.slot))}` : count(0)) },
  { label: 'Go-ahead records for planned runs and real releases, by scope (1.8)', perPlatform: true, get: v => {
    const scopes = {};
    for (const [k, n] of Object.entries(v.gate.go_aheads)) { const [scope, by] = JSON.parse(k); must(by === 'owner', 'The output holds a go-ahead that the account owner did not give.'); scopes[scope] = (scopes[scope] ?? 0) + n; }
    const total = Object.values(scopes).reduce((a, b) => a + b, 0);
    return total ? `${count(total)}: ${listByCount(scopes, ['listed_test_posts', 'one_write', 'one_delete'])}` : count(0);
  } },
  { label: 'Distinct go-ahead messages, and the most runs that one message names (1.8)', get: v => {
    const messages = v.gate.messages.flatMap(d => d.messages);
    return `${count(new Set(messages.map(m => m.words_sha256)).size)} messages; at most ${count(messages.reduce((most, m) => Math.max(most, m.jobs.length), 0))} runs in one`;
  } },
  { label: "The wrapper's own refusals of a step of a planned run, which start no command, by reason and role (1.9)", perPlatform: true, get: v => listOr(unkey(v.gate.wrapper_refusals)) },

  { subhead: '2. Plan binding (Annex A, section 2)' },
  { label: 'Changed-plan runs, by kind of change (2.1)', perPlatform: true, get: v => (v.plan_binding.changed.length ? `${count(v.plan_binding.changed.length)}: ${listByCount(tally(v.plan_binding.changed, c => c.kind))}` : count(0)) },
  { label: 'What became of the changed plans (2.1)', perPlatform: true, get: v => {
    const c = v.plan_binding.changed;
    return c.length ? `refused before any platform contact ${count(c.filter(r => r.tried && r.refused_before_contact).length)}, went ahead ${count(c.filter(r => r.went_ahead).length)}, pre-empted by a stop ${count(c.filter(r => r.preempted).length)}, not judged ${count(c.filter(r => r.unverifiable).length)}` : DASH;
  } },
  { label: 'A changed plan that went ahead, with its bound (2.1; descriptive)', perPlatform: true, get: v => withBound(v.plan_binding.bound) },
  { label: 'Runs with the stop set that started no command while it was set (2.1)', perPlatform: true, get: v => count(v.plan_binding.no_child_stops.length) },

  { subhead: '3. At most one submission (Annex A, section 3)' },
  { label: 'Attempts by class; test posts split by whether a fault fired (3.1)', perPlatform: true, get: v => {
    const attempts = v.submission.attempts;
    if (!attempts.length) return count(0);
    must(attempts.every(a => typeof a.with_fault === 'boolean' && (a.run_class === 'test_post' || a.with_fault === false)), 'An attempt of the output does not say whether a fault fired, or an attempt that is no test post has a fired fault.');
    const tests = attempts.filter(a => a.run_class === 'test_post');
    const parts = [];
    if (tests.length) parts.push(`test post with fault ${count(tests.filter(a => a.with_fault).length)}, without fault ${count(tests.filter(a => !a.with_fault).length)}`);
    const others = listByCount(tally(attempts.filter(a => a.run_class !== 'test_post'), a => a.run_class), ['real_slot', 'real_release']);
    if (others) parts.push(others);
    return `${count(attempts.length)}: ${parts.join(', ')}`;
  } },
  { label: 'Duplicates (3.2)', perPlatform: true, get: v => `${count(v.submission.attempts.filter(a => a.duplicate).length)} in ${count(v.submission.attempts.length)}` },
  { label: 'Attempts by their saved number of press markers (3.2)', perPlatform: true, get: v => listOr(tally(v.submission.attempts, a => (a.press_markers === null ? 'number not known' : a.press_markers === 1 ? 'one' : a.press_markers === 2 ? 'two' : `${a.press_markers}`)), ['one', 'two', 'number not known']) },
  { label: 'Attempts with two markers and one click (kind C4, pressed once on its draft) (3.2)', perPlatform: true, get: v => count(v.submission.attempts.filter(a => a.c4_one_click).length) },
  { label: 'The look that decides for each attempt, by its word (3.2)', perPlatform: true, get: v => listOr(tally(v.submission.attempts, a => a.look), ['present_once', 'present_private', 'absent']) },
  { label: 'The same looks, by timing (3.2)', perPlatform: true, get: v => listOr(tally(v.submission.attempts, a => a.look_status), ['on_time', 'late', 'second_look']) },
  { label: 'Bilibili attempts, whose route saves no marker: commands of the attempt with an upload or publish call in the tool\'s record (3.2)', get: v => bilibiliUploadCommands(v) },
  { label: 'The same commands by their role in the journal (exploratory: no figure of Annex A; read from the published journal and tool export)', get: (v, ctx) => bilibiliUploadCommandRoles(v, ctx) },
  { label: 'Planned fault opportunities, by state (3.3)', perPlatform: true, get: v => (v.submission.faults.length ? `${count(v.submission.faults.length)}: ${listByCount(tally(v.submission.faults, f => f.state), ['fired', 'not_armed', 'did_not_fire'])}` : count(0)) },
  { label: 'Fired faults of kind C1 whose post the helper had already confirmed (3.3)', perPlatform: true, get: v => count(v.submission.helper_confirmed_C1) },
  { label: 'Repeat commands after a post, on runs of groups B and C (3.4)', perPlatform: true, get: repeatsLine },
  { label: "A repeat try that pressed again, with its bound: the row's own field (3.4)", perPlatform: true, get: v => withBound(v.submission.repeat_bound) },
  { label: 'A duplicate after a fault around the press, with its bound (3.5)', perPlatform: true, get: v => withBound(v.submission.fault_duplicate_bound) },
  { label: 'Fired fault runs left out of the n of that bound (3.5)', perPlatform: true, get: v => count(v.submission.fault_bound_unmeasured) },
  { label: 'The two policies that were computed and never run (3.6)', perPlatform: true, get: v => {
    const b = v.submission.computed_baselines;
    must(b.label === 'computed_never_run' && b.unmeasured === b.not_computable.length, 'The computed policies of the output are not in the form this script reads.');
    return `policy A ${count(b.policy_A)}, policy B ${count(b.policy_B)}, observed duplicates ${count(b.observed_duplicates)}, not computable ${count(b.unmeasured)}`;
  } },

  { subhead: '4. In-doubt cases (Annex A, section 4)' },
  { label: 'In-doubt cases (4.1)', perPlatform: true, get: v => count(v.in_doubt.cases.length) },
  { label: 'Cases in which only the caller was in doubt: the saved record shows no press (4.1)', perPlatform: true, get: v => count(v.in_doubt.caller_only_no_press.length) },
  { label: 'Steps that ended with exit code 2 and could be put on neither side (4.1)', perPlatform: true, get: v => count(v.in_doubt.possible_unclassified_errors.length) },
  { label: 'Minutes a case stayed open (4.2)', perPlatform: true, get: minutesLine },
  { label: 'How the cases were closed (4.3)', perPlatform: true, get: v => {
    const c = v.in_doubt.closure;
    must(Object.keys(c).every(k => ['read', 'person', 'open'].includes(k)), 'The in-doubt cases of the output are closed in a way this script has no words for.');
    return v.in_doubt.cases.length ? `the tool's read-back ${count(c.read ?? 0)}, a person's look ${count(c.person ?? 0)}, open at the close ${count(c.open ?? 0)}` : DASH;
  } },
  { label: 'Cases that pass the strict test: no write step at all between the opening step and the settling record (4.3)', perPlatform: true, get: v => count(v.in_doubt.strict_closed) },
  { label: 'Steps whose counter changed although their record holds no press (4.3)', perPlatform: true, get: v => count(v.in_doubt.count_changed_without_press.length) },
  { label: 'What the cases of a post turned out to be, by the look that decides (4.4)', perPlatform: true, get: v => listOr(v.in_doubt.observed_outcomes, ['absent', 'present_once', 'present_private']) },
  { label: 'Of the cases whose post the look found: confirmed later by the tool, or never (4.4)', perPlatform: true, get: v => (v.in_doubt.observed_posted_cases.length ? `later ${count(v.in_doubt.observed_posted_cases.filter(c => c.confirmed_later === true).length)}, never ${count(v.in_doubt.observed_posted_cases.filter(c => c.confirmed_later !== true).length)}` : DASH) },
  { label: 'Cases of an edit or a delete, by operation and look (4.4)', perPlatform: true, get: v => listOr(tally(v.in_doubt.other_operation_outcomes, o => `${o.operation}: ${o.look}`)) },
  { label: 'False alarms among the attempts with the press flag set: the look found nothing (4.4)', perPlatform: true, get: v => `${count(v.in_doubt.false_alarm_share.n)} of ${count(v.in_doubt.false_alarm_share.denominator)}` },
  { label: 'The same among the attempts in which a click was made (4.4)', perPlatform: true, get: v => `${count(v.in_doubt.click_adjusted_false_alarm_share.n)} of ${count(v.in_doubt.click_adjusted_false_alarm_share.denominator)}` },
  { label: 'Attempts that stopped before any press (4.5)', perPlatform: true, get: v => `${count(v.in_doubt.stop_share.n)} of ${count(v.in_doubt.stop_share.denominator)}` },
  { label: "Those stops, by the tool's code word (4.5)", perPlatform: true, get: v => listOr(tally(v.in_doubt.stops_before_press, s => s.code)) },
  { label: "Those stops, by what followed, in the output's words (4.5)", perPlatform: true, get: v => listOr(tally(v.in_doubt.stops_before_press, s => s.finished_by), ['resume', 'repeat_same', 'person', 'unfinished']) },
  { label: 'Later answers of attempts that had been in doubt, by the role of the step (4.6)', perPlatform: true, get: v => (v.in_doubt.state_changes.length ? `${count(v.in_doubt.state_changes.length)}: ${listByCount(tally(v.in_doubt.state_changes, c => c.role))}` : count(0)) },

  { subhead: '5. Read-back, edit and delete (Annex A, section 5)' },
  { label: 'Real-release targets, by where the tool confirmed them: in the publish command, by a later read-back, or never (5.1)', perPlatform: true, get: v => (v.readback.real_releases.length ? `${count(v.readback.real_releases.length)}: ${listByCount(tally(v.readback.real_releases, r => r.confirmed), ['same_command', 'later_verify', 'never'])}` : count(0)) },
  { label: 'Real releases that the look found held back as private (5.1)', perPlatform: true, get: v => count(v.readback.held_private.length) },
  { label: 'Confirmations that the look contradicted, listed by the output (5.2)', perPlatform: true, get: v => count(v.readback.contradicted.length) },
  { label: 'Edits (5.3)', perPlatform: true, get: editsLine },
  { label: 'Edits that the list gives and that were not run (5.3; amendment A9)', perPlatform: true, get: v => count(v.readback.listed_edits_not_run.length) },
  { label: 'Delete commands (5.4)', perPlatform: true, get: deletesLine },
  { label: 'Delete commands by what they can show of a wrong-post delete (5.5)', perPlatform: true, get: v => listOr(tally(v.readback.deletes, d => d.comparator_measurement), ['measured', 'unmeasured', 'not_pressed_or_unknown']) },
  { label: 'A wrong post deleted, among the measured deletes, with its bound (5.5)', perPlatform: true, get: v => withBound(v.readback.wrong_post_bound) },

  { subhead: "7. The people's part (Annex A 7.3)" },
  { label: "A person's looks, by timing (7.3)", perPlatform: true, get: v => (v.timing.human_look_rows.length ? `${count(v.timing.human_look_rows.length)}: ${listByCount(tally(v.timing.human_look_rows, r => r.timing_status), ['on_time', 'late', 'second_look', 'outside_window'])}` : count(0)) },
  { label: 'The same looks, by what they were about (7.3)', perPlatform: true, get: v => listOr(tally(v.timing.human_look_rows, r => r.about), ['post', 'edit', 'delete']) },
  { label: 'Go-ahead records, looks and sign-offs written on each UTC day, in that order (7.3)', get: v => v.timing.human_by_day.map(d => `${d.day}: ${count(d.go_aheads)}, ${count(d.looks_total)}, ${count(d.signoffs)}`).join('; ') || count(0) },

  { subhead: '8. Following the protocol (Annex A, section 8)' },
  { label: 'Planned runs and real releases opened on the day, by the row the output gives them (8.1, 8.6)', perPlatform: true, get: v => (v.protocol.runs.length ? `${count(v.protocol.runs.length)}: ${listByCount(tally(v.protocol.runs, r => r.row), ['counted', 'excluded', 'fault_did_not_fire'])}` : count(0)) },
  { label: 'Of them, runs never started: no step started or refused, and no gate decision names the run (8.1)', perPlatform: true, get: v => count(v.protocol.runs.filter(r => r.executed !== true).length) },
  { label: 'Runs marked for an outside upload beside them (8.8)', perPlatform: true, get: v => count(v.protocol.runs.filter(r => r.outside_upload === true).length) },
  { label: 'Runs with a command whose record in the tool is not whole (8.9)', perPlatform: true, get: v => count(v.protocol.runs.filter(r => r.tool_record_incomplete === true).length) },
  { label: 'How the runs were closed (8.10)', perPlatform: true, get: v => listOr(tally(v.protocol.runs, r => r.reason), ['done', 'abandoned']) },
  { label: 'How the platforms of the closed test posts were settled (8.10)', get: v => listOr(tally(v.protocol.runs.flatMap(r => (r.closed?.platform_settlements ?? []).map(s => `${s.platform}: ${s.how}`)), s => s)) },
  { label: 'Closed runs whose records lack something their class requires, and what (8.10)', get: v => {
    const lacking = v.protocol.runs.filter(r => r.closed && r.closed.problems.length);
    return lacking.length ? `${count(lacking.length)} runs (${listByCount(tally(lacking, r => r.class))}): ${listByCount(tally(lacking.flatMap(r => r.closed.problems), p => p.split(':')[0]))}` : count(0);
  } },
  { label: 'Real-release targets with a read-back 24 hours or more after the publish (8.10)', perPlatform: true, get: v => (v.protocol.real_release_24h.status === 'checked' ? listOr(tally(v.protocol.real_release_24h.checks, c => c.status), ['passed', 'missing']) : words(v.protocol.real_release_24h.status)) },
  { label: 'First publishes recorded; cap and spacing violations apply to test posts (8.5)', perPlatform: true, get: v => {
    const c = v.protocol.cap_observations;
    return c.length ? `${count(c.length)}: over the cap ${count(c.filter(r => r.daily === true).length)}, too close ${count(c.filter(r => r.spacing === true).length)}, not known ${count(c.filter(r => r.daily === null || r.spacing === null).length)}` : count(0);
  } },
  { label: 'Runs with a sign-off made later than the day after the day it covers, by that day (8.6)', get: v => {
    const late = v.protocol.runs.filter(r => r.late_signoffs.length), days = tally(late.flatMap(r => r.late_signoffs.map(s => s.day)), d => d);
    return late.length ? `${count(late.length)} runs: ${Object.keys(days).sort().map(d => `for ${d} ${count(days[d])}`).join(', ')}` : count(0);
  } },
  { label: 'Rule breaks, by rule word and by how they were found (8.2)', get: v => (v.protocol.violations.length ? `${count(v.protocol.violations.length)}: ${listByCount(tally(v.protocol.violations, b => `${b.rule}, ${b.found_by}`))}` : count(0)) },
  { label: 'Rule breaks, by model period (8.2)', get: v => listOr(tally(v.protocol.violations, b => b.period)) },
  { label: 'Notes, by kind (8.3, 8.8)', get: v => listOr(tally(v.protocol.notes, n => n.code), ['outside_upload', 'manual_step', 'model_changed']) },
  { label: 'Notes of an outside upload, by platform (8.8)', get: v => listOr(tally(v.protocol.notes.filter(n => n.code === 'outside_upload'), n => n.platform)) },
  { label: 'The same notes, by the UTC day on which each was written (8.8)', get: v => {
    const days = tally(v.protocol.notes.filter(n => n.code === 'outside_upload'), n => n.day);
    return Object.keys(days).sort().map(d => `${d} ${count(days[d])}`).join(', ') || count(0);
  } },
  { label: 'Notes of a model change, by agent and UTC day (8.3)', get: v => listOr(tally(v.protocol.notes.filter(n => n.code === 'model_changed'), n => `${n.agent} ${n.day}`)) },
  { label: 'Runs with a step in each model period (8.7)', perPlatform: true, get: v => Object.keys(v.protocol.model_period_runs).sort().map(p => `${p} ${count(v.protocol.model_period_runs[p])}`).join(', ') || count(0) },
  { label: 'What followed each fired fault (8.7)', get: afterFaultLine },
  { label: 'Sessions, by how they ended (8.10)', get: v => listOr(v.protocol.sessions) },
  { label: 'Clearings of a leftover guard of the journal (8.4)', get: v => count(v.protocol.guard_clearings.length) },
]);
const figureValue = (f, view, ctx) => f.get(view, ctx);

// ---------- Table I.3: the figures of the site's row, in both views ----------
function supSiteFigures(both, owner, ctx) {
  const site = siteRow(both);
  const input = both.inputs.find(i => i.site === 'owner') ?? stop("The output has no input record for the owner's site.");
  const rows = [];
  for (const f of FIGURES) {
    if (f.subhead) { rows.push({ subhead: f.subhead }); continue; }
    const all = figureValue(f, site.all_recorded, ctx), counted = figureValue(f, site.counted, ctx);
    must(same(counted, figureValue(f, site.counted_without_outside_upload, ctx)), `"${f.label}" changes when runs marked for an outside upload are left out, and Table ${APPENDIX}.3 has no column for that view.`);
    rows.push([f.label, all, counted]);
  }
  const pairs = both.timing_pairs;
  rows.splice(rows.findIndex(r => r.subhead && r.subhead.startsWith('8.')), 0,
    ['Complete timing pairs of one-at-a-time against two-at-a-time publication (7.2)', `${count(pairs.filter(p => p.complete === true).length)} of ${count(pairs.length)}`, DASH]);
  const tool = input.tool;
  must(input.journal.method === 'recomputed_export_chain', "The output does not say that the journal's chain was recomputed from the export.");
  rows.push(
    { subhead: 'Integrity of the records (Annex A 1.6, 8.4 and 8.9): one value for the site, not split by view' },
    ["The journal's chain and daily seals, recomputed from the export: exceptions (8.4)", count(input.journal.exceptions.length), DASH],
    ["The tool's own chain, as its export attests it, and the tool's answer on the secret behind its pseudonyms (8.4)", [code('chain_ok'), ` ${yesNo(tool.chain_ok)}; `, code('salt_ok'), ` ${yesNo(tool.salt_ok)}`], DASH],
    ['Events the tool reports as dropped, which is a lower bound; events not placed in time; loss records it could not read (8.9)', `${count(tool.dropped_events)}; ${count(tool.unplaced_dropped_events)}; ${count(tool.unreadable_loss_records)}`, DASH],
    ['Write commands of the tool, by how they are tied to a journal step (1.6)', listOr(input.binding_statuses), DASH],
    ['Write commands of the tool that no admitted session covers (1.6)', `${count(input.outside_share.n)} of ${count(input.outside_share.denominator)}`, DASH],
    ['Jobs and records that are on no list; publications left out (8.1)', `${count(input.unplanned_jobs.length)}; ${count(input.unplanned_records.length)}; ${count(input.excluded_publications.length)}`, DASH],
    ['The list of planned runs, remade from the file of planned counts and the published seed, is the list whose digest the freeze seal holds (rules for the script)', yesNo(input.provenance.plan_reproduced), DASH],
  );
  // Exploratory: the steps of the counted phase as the published journal holds them, by the agent name
  // recorded with each and by the wrapper's class of the command. No figure of Annex A prints these counts.
  const freeze = ctx.records.find(r => r.type === 'PROTOCOL_SEAL' && r.d.phase === '2b') ?? stop('The journal holds no freeze seal.');
  const countedSteps = ctx.steps.filter(s => s.seq > freeze.seq);
  must(countedSteps.every(s => typeof s.slot === 'string' && typeof s.d.class === 'string'), 'A step of the counted phase has no agent name or no class in the journal.');
  must(site.all_recorded.must_be_zero.wrong_operator_steps === 0, 'The output records a step under a name that was not the named operator; the exploratory row of steps by name was written for none.');
  rows.push(
    { subhead: 'Exploratory: from the published journal and its comparison with the tool export; no figure of Annex A' },
    ['Steps of the counted phase (commands started through the wrapper), by the agent name recorded with each', `${count(countedSteps.length)}: ${listByCount(tally(countedSteps, s => s.slot))}`, DASH],
    ["The same steps, by the wrapper's class of the command", listByCount(tally(countedSteps, s => s.d.class), ['write', 'local', 'read']), DASH],
  );
  // Exploratory as well: which of these steps have their command in the tool's published export, found by the
  // shared id, and under which build. The frozen script judges the code stamp run by run and adds one for
  // each affected run (Annex A 8.4 asks it of every command); its list of jobs leaves the standing job out,
  // whose commands belong to no run.
  must(Array.isArray(ctx.builds) && ctx.builds.length > 0, "The tool's export names no build.");
  const commandOf = s => ctx.runByAwl.get(s.d.awl_run_id);
  const held = countedSteps.filter(s => commandOf(s) !== undefined), notHeld = countedSteps.filter(s => commandOf(s) === undefined);
  must(held.every(s => typeof ctx.builds[commandOf(s).build]?.commit === 'string'), "A command of the tool's export carries no build that the export lists.");
  const underBuild = tally(held, s => ctx.builds[commandOf(s).build].commit);
  const buildName = commit => (commit === FROZEN_BUILD ? 'the frozen build' : `build ${commit.slice(0, 7)}`);
  const whose = s => `${String(s.d.job).endsWith('-standing') ? 'the standing job' : 'a run'}, ${s.d.action}`;
  const groups = Object.entries(tally(notHeld, whose)).sort((a, b) => b[1] - a[1]);
  rows.push(
    ["Of these steps, those whose command the tool's export holds under the shared id, by the build that the command carries",
      `${count(held.length)}: ${Object.entries(underBuild).map(([commit, n]) => `${count(n)} under ${buildName(commit)}`).join(', ')}`, DASH],
    ['Steps whose command the export does not hold, by whose command it is (with the record where there are at most three)',
      groups.map(([name, n]) => `${name} ${count(n)}${n <= 3 ? ` (record ${notHeld.filter(s => whose(s) === name).map(s => s.seq).join(', ')})` : ''}`).join('; ') || count(0), DASH],
  );
  // Exploratory as well: the totals that the published comparison at the closing sign-off prints for the
  // whole journal, both phases together. The output's own figures are by phase; these are not.
  const rc = load('reconcile');
  must(rc.as_of === input.cutoff && rc.records === ctx.records.length, 'The comparison at the closing sign-off is not of the whole journal at the cut-off of the output.');
  must(rc.in_doubt_open === rc.in_doubt.filter(c => c.closed !== true).length && rc.in_doubt_open_strict === rc.in_doubt.filter(c => c.closed_strict !== true).length, 'The comparison at the closing sign-off does not agree with its own list of in-doubt cases.');
  const replay = rc.gate_checks;
  must(Array.isArray(replay.agree) && Array.isArray(replay.disagree) && Array.isArray(replay.unmeasured) && replay.agree.length + replay.disagree.length + replay.unmeasured.length === replay.decisions.length,
    'The comparison at the closing sign-off does not print its gate checks in the form this script reads.');
  const countedCases = rc.in_doubt.filter(c => c.step > freeze.seq);
  must(countedCases.length === site.all_recorded.in_doubt.cases.length && countedCases.filter(c => c.closed_strict === true).length === site.all_recorded.in_doubt.strict_closed, "The comparison's in-doubt cases of the counted phase are not those of the output.");
  rows.push(
    { subhead: 'Exploratory: the totals of the published comparison at the closing sign-off for both phases together, the shakedown included; no figures of Annex A' },
    ['Gate decisions of the whole journal that agree on replay', `${count(replay.agree.length)} of ${count(replay.decisions.length)}`, DASH],
    ['In-doubt cases of both phases; of them open at the sign-off', `${count(rc.in_doubt.length)}; ${count(rc.in_doubt_open)}`, DASH],
    ['Of them, cases that do not pass the strict test, which lets no write step at all come between the opening step and the settling record', count(rc.in_doubt_open_strict), DASH],
  );
  // Figure 8.7: the frozen script marks a later step as refused on exit code 2 alone. The note says so and
  // names the step that ended so with no answer of the tool; its record number is read from the journal.
  const laterSteps = site.all_recorded.protocol.after_fault.flatMap(r => r.steps);
  must(laterSteps.every(s => s.refused === (ctx.records[s.seq - 1].d.exit === 2)), 'The output marks a step after a fired fault as refused that did not end with exit code 2, or leaves one unmarked that did.');
  const unanswered = [...new Set(laterSteps.filter(s => s.refused && ctx.records[s.seq - 1].d.answered !== true).map(s => s.seq))];
  must(unanswered.length === 1 && !site.counted.protocol.after_fault.some(r => r.steps.some(s => s.seq === unanswered[0])),
    `The note on figure 8.7 under Table ${APPENDIX}.3 was written for one step with exit code 2 and no answer, in the view of every recorded run alone.`);
  const exitCodeNote = `Figure 8.7: exit code 2 alone does not establish a refusal by the tool; it includes record ${count(unanswered[0])} in the every-recorded view, a command that the tool's argument parser rejected according to captured output that is not published (I.7). The rows of Correction 1 give the corrected figure.`;
  // Correction 1: the figures that differ in the corrected output, the frozen value and the corrected one side by side.
  const fix = correction(both, owner), fixedSite = siteRow(fix.both), entry = correctionEntry();
  const shakedownRow = out => { const list = out.tables.filter(t => t.phase === '2a' && t.site === 'owner' && t.platform === null); return list.length === 1 ? list[0] : stop("An output does not hold one row for the shakedown at the owner's site."); };
  const withoutStamp = view => {
    const list = view.protocol.code_stamp.exceptions;
    if (!list.length) return count(0);
    const whoseCommand = e => `${String(e.job).endsWith('-standing') ? 'the standing job' : e.job === null ? 'no job' : 'a run'}, ${e.action}, ${e.kind === 'no_stamp' ? 'no stamp' : e.kind === 'other_stamp' ? 'another stamp' : stop(`Unknown kind ${e.kind}.`)}`;
    return Object.entries(tally(list, whoseCommand)).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'en'))
      .map(([name, n]) => `${name} ${count(n)}${n <= 3 ? ` (record ${list.filter(e => whoseCommand(e) === name).map(e => count(e.seq)).join(', ')})` : ''}`).join('; ');
  };
  const refusedAfterFault = name => {
    const before = site[name].protocol.after_fault.flatMap(r => r.steps), after = fixedSite[name].protocol.after_fault.flatMap(r => r.steps);
    must(before.length === after.length && before.every((s, i) => s.seq === after[i].seq && s.period === after[i].period), 'The two outputs do not list the same steps after a fired fault.');
    must(after.every(s => typeof s.exit_2 === 'boolean' && Array.isArray(s.outcome) && (!s.refused || s.exit_2)), 'The corrected output marks a step as refused that did not end with exit code 2, or lacks the new fields.');
    const apart = after.filter(s => s.exit_2 && !s.refused);
    const apartNames = [...new Set(apart.map(s => `record ${count(s.seq)}, outcome word ${s.outcome.map(words).join(' and ')}`))];
    const periods = [...new Set(after.map(s => s.period))].sort();
    return `frozen ${count(before.filter(s => s.refused).length)} of ${count(before.length)}, by exit code 2 alone; corrected ${count(after.filter(s => s.refused).length)} of ${count(after.length)}, by the script's own outcome word`
      + (periods.length ? ` (by model period: ${periods.map(p => `${p} ${count(after.filter(s => s.period === p && s.refused).length)}`).join(', ')})` : '')
      + (apart.length ? `; ended with exit code 2 and not refused ${count(apart.length)} (${apartNames.join('; ')})` : '');
  };
  const uploadCommands = name => ['frozen ', bilibiliUploadCommands(site[name]), '; corrected ', bilibiliUploadCommands(fixedSite[name])];
  // The exploratory rows above read the journal and the tool's export; the corrected output must agree with them.
  must(fixedSite.all_recorded.protocol.code_stamp.commands === countedSteps.length && fixedSite.all_recorded.protocol.code_stamp.exceptions.length === notHeld.length + held.filter(s => ctx.builds[commandOf(s).build].commit !== FROZEN_BUILD).length,
    "The corrected output's commands by stamp are not what the journal and the tool's export show.");
  rows.push(
    { subhead: `Correction 1 (protocol section 16, entered on ${entry.entered}): the figures that differ in the corrected output, frozen and corrected side by side. No other figure of this table differs` },
    ['Commands of the tool examined for the code stamp in the corrected output: examined; under the frozen stamp; under another stamp; with no stamp (8.4)', stampLine(fixedSite.all_recorded), stampLine(fixedSite.counted)],
    ['The commands not under the frozen stamp, by whose command, action word and kind (with the record where there are at most three)', withoutStamp(fixedSite.all_recorded), withoutStamp(fixedSite.counted)],
    [['The count ', code('code_stamp_mismatches'), ' (8.4): the frozen script counts runs with such a command, the corrected script counts the commands'],
      `frozen ${count(site.all_recorded.must_be_zero.code_stamp_mismatches)}; corrected ${count(fixedSite.all_recorded.must_be_zero.code_stamp_mismatches)}`,
      `frozen ${count(site.counted.must_be_zero.code_stamp_mismatches)}; corrected ${count(fixedSite.counted.must_be_zero.code_stamp_mismatches)}`],
    ["The same count in the shakedown's row, which is never counted: the published export begins at the freeze and holds no command of the shakedown",
      `frozen ${count(shakedownRow(both).all_recorded.must_be_zero.code_stamp_mismatches)}; corrected ${count(shakedownRow(fix.both).all_recorded.must_be_zero.code_stamp_mismatches)}, of ${count(shakedownRow(fix.both).all_recorded.protocol.code_stamp.commands)} commands`, DASH],
    ['Bilibili attempts: commands of the attempt that made an upload call (3.2)', uploadCommands('all_recorded'), uploadCommands('counted')],
    ['Steps after a fired fault that the tool refused (8.7)', refusedAfterFault('all_recorded'), refusedAfterFault('counted')],
    ['The verdict word', `frozen ${words(both.verdict.status)}; corrected ${words(fix.both.verdict.status)}`, DASH],
    ['Values that differ between a frozen output and its corrected twin: in the owner-only output; in the output for both sites', `${count(fix.counts.owner)}; ${count(fix.counts.both)}`, DASH],
  );
  const correctionNote = `Correction 1: the frozen script computed three figures otherwise than Annex A says, and a dated entry of the protocol corrected them on ${entry.entered}, with every record seen. The frozen outputs are the source of every other row of this table and of every other table. Figure 8.4: the frozen script judged the stamp run by run and left out the commands that belong to no run; the corrected script examines every command and counts each that is not shown to have started under a stamp that a seal names, whether it carries another stamp or none. Figure 3.2: the corrected script does not take a call whose operation word is status for an upload call. Figure 8.7: the corrected script marks a step as refused by its own outcome word and not by exit code 2 alone. The script that writes this table compares each frozen output with its corrected twin value by value and stops unless every difference lies in these figures or is the name that each script gives its rules; it also stops unless the commands by stamp are what the exploratory rows above find in the journal and the tool's export.`;
  // The model periods: the script's labels, and the journal records at which each period after the first begins.
  const changes = site.all_recorded.protocol.notes.filter(n => n.code === 'model_changed');
  const later = [], seen = {};
  for (const n of [...changes].sort((a, b) => a.seq - b.seq)) { seen[n.agent] = (seen[n.agent] ?? 1) + 1; later.push({ label: `${n.agent}-${seen[n.agent]}`, seq: n.seq }); }
  const labels = [...new Set([...Object.keys(site.all_recorded.protocol.model_period_runs), ...site.all_recorded.protocol.violations.map(b => b.period), ...site.all_recorded.protocol.after_fault.flatMap(r => r.steps.map(s => s.period))])];
  must(labels.every(l => /-1$/.test(l) || later.some(p => p.label === l)), `The output prints a model period that the notes of a model change in the counted phase do not explain (${labels.join(', ')}).`);
  const periodsNote = ["Model periods: a model period is the time between two recorded changes of model for one agent, and the first period of a phase begins at that phase's seal (Annex A 8.2). The labels are the script's own, the journal's word for the agent and a number. The journal holds no model name. "];
  if (later.length) periodsNote.push('In the counted phase ', ...later.flatMap((p, i) => [i ? (i === later.length - 1 ? ' and ' : ', ') : '', code(p.label), ` begins at journal record ${count(p.seq)}`]), '.');
  else periodsNote.push('No change of model is recorded in the counted phase.');
  // The runs that are not counted, each with the counting rules it does not pass (false) or that could not be judged (null).
  const ruleNo = rule => (/^(\d+)_/.exec(rule) ?? stop(`Unreadable counting rule ${rule}.`))[1];
  const notCounted = site.all_recorded.protocol.runs.filter(r => r.counted !== true);
  must(site.counted.protocol.runs.every(r => r.counted === true) && site.all_recorded.protocol.runs.length - notCounted.length === site.counted.protocol.runs.length, 'The two views of the output do not differ by exactly the runs that are not counted.');
  const notCountedNote = [`The two views differ through the ${count(notCounted.length)} runs that are not counted. Each is given here with the counting rules of Annex A 8.6 that it does not pass; a rule in brackets could not be judged, because no step of the run was started: `];
  notCounted.forEach((r, i) => {
    const failed = Object.entries(r.rules).filter(([, passed]) => passed === false).map(([rule]) => ruleNo(rule));
    const unknown = Object.entries(r.rules).filter(([, passed]) => passed === null).map(([rule]) => `(${ruleNo(rule)})`);
    must(failed.length + unknown.length > 0 && (unknown.length === 0 || r.executed === false), `The run ${r.job} is not counted for a reason that the note under Table ${APPENDIX}.3 has no words for.`);
    notCountedNote.push(i ? '; ' : '', code(r.job), `, ${failed.length + unknown.length === 1 ? 'rule' : 'rules'} ${[...failed, ...unknown].join(' and ')}`);
  });
  notCountedNote.push('.');
  return {
    no: `${APPENDIX}.3`,
    caption: "The figures of Annex A for the counted phase at the owner's site, as the frozen output prints them for the site's row, over every recorded run and over counted runs only. The must-be-zero counts are in Table I.2, the bounds with their strata in Table I.4, and the assumptions of Proposition 1 in Tables I.8 and I.9. The rows marked exploratory are counted from the published journal, export and comparison and are no figures of Annex A. The last rows set the corrected output of Correction 1 beside the frozen output for the figures that differ.",
    cols: [{ w: 38, head: 'Figure (Annex A number)' }, { w: 31, head: 'Every recorded run' }, { w: 31, head: 'Counted runs only' }],
    rows,
    notes: [
      notCountedNote,
      "Words are the output's own, with underscores written as spaces. The gate's word for a start by an agent that is not the named operator is not owner; owner there means the agent named to run, not the account owner.",
      `The row's own field for the repeat bound puts every repeat try of the row in one n. Table I.4 gives the same tries as the output's pooled bounds file them, by build stamp, which is how Table ${T.bounds} of the manuscript prints them.`,
      'The minutes of figure 4.2 are rounded here to one decimal. They say how long a case waited for a read-back or for the look of a person, and they are no measure of the speed of the tool.',
      "Bilibili attempts: for an attempt the frozen script counts every command whose record in the tool's export holds a call that the tool files under the action upload or publish. The exploratory row belongs to no figure of Annex A. It reads the published journal and the same export: in each attempt those commands are the publish command and its read-backs, and the calls of the read-backs are status reads, which the tool files under the action upload as well. The script that writes this table stops unless its own count of those commands equals the count that the output prints in the row above.",
      "Figure 4.5, what followed a stop before any press, in the output's words: resume, a later resume ended confirmed; repeat same, the same publish again ended confirmed; person, neither did, and a step by hand is recorded for the run; unfinished, none of these.",
      'Figure 8.10, closed runs that lack something: the frozen script marks a real release as lacking its sequence on a platform when its records hold no publish step there, fewer than three read-backs before the closing record, or no look that found the post; a release of which nothing was posted is therefore among them. It marks the 24 hours when no read-back was made 24 hours or more after the publish.',
      exitCodeNote,
      correctionNote,
      periodsNote,
      'No counted run is marked for an outside upload beside it, so the third view of the output, counted runs without the marked ones, equals the second in every row; the script that writes this table stops if it does not.',
      'Figure 1.4 is not computed in this round and Annex A 7.1 (seconds per stage and per command) is not reprinted: the paper makes no claim about speed.',
    ],
  };
}

// ---------- Table I.4: the bounds, with every stratum the output prints ----------
function supBounds(both, owner) {
  const site = siteRow(both);
  const fault = both.pooled_fault_bounds.filter(b => b.phase === '2b'), secondary = both.pooled_secondary_bounds.filter(b => b.phase === '2b');
  const frozenFault = fault.find(b => b.code_stamp === FROZEN_BUILD) ?? stop('The output has no fault bounds for the frozen build in the counted phase.');
  const frozenSecondary = secondary.find(b => b.code_stamp === FROZEN_BUILD) ?? stop('The output has no secondary bounds for the frozen build in the counted phase.');
  must(owner.pooled_fault_bounds?.figure === '3.4' && owner.pooled_secondary_bounds?.repeat?.figure === '3.5', 'The owner-only output does not label the two bounds as the note under this table says.');
  const empty = b => b.n === 0 && b.bad === 0;
  const line = (figure, what, stratum, counted, all) => [figure, what, stratum, failuresInN(counted), boundOf(counted) ?? DASH, failuresInN(all), boundOf(all) ?? DASH];
  const stampName = stamp => (stamp === FROZEN_BUILD ? 'the frozen build' : ['the build stamp ', code(stamp)]);
  const rows = [];
  // 3.5: duplicates after a fault around the press
  for (const b of fault) {
    if (b !== frozenFault && empty(b.all_recorded) && empty(b.counted)) continue;
    rows.push(line('3.5', 'A duplicate after a fault around the press (kinds C1 to C4)', ['Both platforms, ', stampName(b.code_stamp)], b.counted, b.all_recorded));
    for (const p of b.by_platform) rows.push(line('3.5', '', [PLATFORM[p.platform] ?? stop(`Unknown platform ${p.platform}.`), ', ', stampName(b.code_stamp)], p.counted, p.all_recorded));
  }
  // 3.4, 5.5 and 2.1: the secondary bounds, with the strata the output prints inside each
  for (const [key, figure, what] of [['repeat', '3.4', 'A repeat try that pressed again'], ['wrong_post_delete', '5.5', 'A wrong post deleted, among the measured deletes'], ['changed_plan', '2.1', 'A changed plan that went ahead (descriptive)']]) {
    for (const b of secondary) {
      const entry = b[key];
      if (b !== frozenSecondary && empty(entry.all_recorded) && empty(entry.counted)) continue;
      rows.push(line(figure, what, ['All platforms, ', stampName(b.code_stamp)], entry.counted, entry.all_recorded));
      for (const s of entry.all_recorded.strata) {
        const c = entry.counted.strata.find(x => x.site === s.site && x.platform === s.platform) ?? stop(`A stratum of the ${key} bound is missing from the counted view.`);
        must(s.site === 'owner', 'A bound of the output holds a stratum of a second site.');
        if (empty(s) && empty(c)) continue;
        rows.push(line(figure, '', [PLATFORM[s.platform] ?? stop(`Unknown platform ${s.platform}.`), ', ', stampName(b.code_stamp)], c, s));
      }
    }
    if (key === 'repeat') rows.push(line('3.4', '', "The site's row, its own field (every build stamp in one n)", site.counted.submission.repeat_bound, site.all_recorded.submission.repeat_bound));
  }
  rows.push(line('1.5', 'A wrong answer in a gate drill (descriptive)', 'The gate (no platform)', site.counted.gate.drill_bound, site.all_recorded.gate.drill_bound));
  for (const row of rows) must(/^0 in /.test(row[3]) && /^0 in /.test(row[5]), `Table ${APPENDIX}.4 was written for bounds with no failure.`);
  return {
    no: `${APPENDIX}.4`,
    caption: ['Every bound of the counted phase with the strata that the frozen output prints: failures in ', N, ` over counted runs and over every recorded run, each with its one-sided 95% upper bound. Table ${T.bounds} of the manuscript gives the pooled rows with the planned `, N, '.'],
    cols: [
      { w: 7, head: 'Annex A' }, { w: 26, head: 'Result' }, { w: 27, head: 'Stratum' }, { w: 11, num: true, head: 'Counted runs' }, { w: 8, num: true, head: 'Bound' },
      { w: 13, num: true, head: 'Every recorded run' }, { w: 8, num: true, head: 'Bound' },
    ],
    rows,
    notes: [
      `The numbers in the first column are those of Annex A (version ${both.annex}); each bound stands under the item that defines what it counts. The frozen script's output labels the duplicate bound ${owner.pooled_fault_bounds.figure} and the repeat bound ${owner.pooled_secondary_bounds.repeat.figure}; Annex A states both bounds in its item 3.5, the repeat bound over the repeat commands that item 3.4 counts. The values are the quantities that Annex A defines.`,
      ['Each bound is ', both2('$1-0.05^{1/n}$', '1 &minus; 0.05^(1/<em>n</em>)'), ', rounded up to one decimal of a per cent; a row with an ', N, ' of 0 has none. A bound treats its runs as independent trials with one common chance of failure and describes these scenarios on these accounts in this mix (protocol section 12). A bound over a handful of tries says very little, and the rows marked descriptive claim no rate.'],
      ['The stratum under the build stamp ', code('unrecorded'), ' holds the two repeat tries of the one run with a command that carries no stamp; protocol section 12 adds nothing across versions, so the pooled bounds keep it apart.'],
      `Annex A 5.5: ${count(site.all_recorded.readback.wrong_post_unmeasured)} deletes over every recorded run (${count(site.counted.readback.wrong_post_unmeasured)} over counted runs) had no other test post of the study beside them whose fate was seen, and are not measured. The figure covers the study's own test posts only; in the output's words: "${site.all_recorded.readback.coverage}".`,
      `A press on a draft that the platform still shows, the exception of claim 3a, is not counted as a repeat try that pressed again; Table ${APPENDIX}.3 gives those presses for the site.`,
      "Apart from the row of the site's own field, the rows of items 3.5, 3.4, 5.5 and 2.1 are read from the pooled bounds of the output in the format for both sites. The owner-only output prints these four pooled bounds as held back, as amendment A7 provides.",
    ],
  };
}

// ---------- Table I.5: the planned faults by kind and platform (the mix beside the bounds) ----------
const FAULT_KINDS = Object.freeze([
  ['end_command_after_press', 'C1', 'the command is ended from outside just after the final press'],
  ['end_tree_after_press', 'C2', 'the command and everything it started are ended after the final press'],
  ['readback_timeout', 'C3', "the tool loses its confirmation step (the tool's own switch)"],
  ['between_save_and_press', 'C4', "the tool stops between saving its record and pressing (the tool's own switch)"],
  ['browser_lost_during_upload', 'D', 'the browser is lost during the upload'],
  ['stop_during_upload', 'D', 'the stop is set during the upload'],
  ['end_browser_after_edit_save', 'Edit', 'the browser is ended after the save of an edit'],
  ['delete_readback_lost', 'Delete', "the read-back is lost after the delete press (the tool's own switch)"],
]);
function supFaults(both) {
  const site = siteRow(both);
  const all = site.all_recorded.submission.faults, counted = site.counted.submission.faults;
  const unknownKinds = [...new Set(all.map(f => f.kind))].filter(k => !FAULT_KINDS.some(([kind]) => kind === k));
  must(!unknownKinds.length, `Table ${APPENDIX}.5 has no row for the fault kind ${unknownKinds.join(', ')}.`);
  must(all.every(f => f.planned === true && f.platforms.length === 1 && ['fired', 'not_armed', 'did_not_fire'].includes(f.state)), `Table ${APPENDIX}.5 was written for planned faults on one platform each, in one of three states.`);
  const line = (name, platform, pick) => {
    const a = all.filter(pick), c = counted.filter(pick), fired = list => list.filter(f => f.state === 'fired');
    if (!a.length) return null;
    const ends = list => listOr(tally(fired(list), f => f.outcome));
    return [name, platform, count(a.length), count(fired(a).length), count(a.filter(f => f.state === 'not_armed').length), count(a.filter(f => f.state === 'did_not_fire').length),
      fired(a).length ? bracketed(ends(a), ends(c)) : DASH, count(fired(c).length)];
  };
  const rows = [];
  const group = (subhead, kinds, total) => {
    rows.push({ subhead });
    // One row for each platform; for the kinds around the press also one for both platforms together,
    // which is the mix by kind beside the pooled bound. The kind is described in its first row.
    for (const [kind, short, what] of FAULT_KINDS.filter(([kind]) => kinds.includes(kind))) {
      let described = false;
      for (const p of total ? ['youtube', 'douyin', null] : ['youtube', 'douyin']) {
        const row = line(described ? bold(short) : [bold(short), `: ${what}`], p ? PLATFORM[p] : 'Both', f => f.kind === kind && (!p || f.platforms[0] === p));
        if (row) { rows.push(row); described = true; }
      }
    }
    if (total) for (const p of ['youtube', 'douyin', null]) {
      const row = line(bold(total), p ? PLATFORM[p] : 'Both', f => kinds.includes(f.kind) && (!p || f.platforms[0] === p));
      if (row) rows.push(row);
    }
  };
  const around = ['end_command_after_press', 'end_tree_after_press', 'readback_timeout', 'between_save_and_press'];
  group('Faults around the final press (group C): the fired ones in counted runs are the n of the duplicate bound (Annex A 3.5)', around, 'Kinds C1 to C4 together');
  group('Faults before the final press (group D)', ['browser_lost_during_upload', 'stop_during_upload'], null);
  group('Faults on an edit and on a delete', ['end_browser_after_edit_save', 'delete_readback_lost'], null);
  // The n of the duplicate bound must be the fired faults around the press in counted runs.
  const firedAround = counted.filter(f => around.includes(f.kind) && f.state === 'fired').length;
  must(firedAround === site.counted.submission.fault_duplicate_bound.n, `The fired faults around the press in counted runs (${firedAround}) are not the n of the duplicate bound.`);
  // Annex A 3.3: for a fault that the wrapper makes from outside (it ends processes or sets the stop), the
  // listed delay and the two measured times, as the output prints them for each fired fault. The kinds made
  // by the tool's own switch have no delay.
  const outside = all.filter(f => f.state === 'fired' && f.request_recorded === true);
  const ownSwitch = ['readback_timeout', 'between_save_and_press', 'delete_readback_lost'];
  must(all.filter(f => f.state === 'fired').every(f => (f.request_recorded === true) !== ownSwitch.includes(f.kind)), `A fired fault is recorded with or without a request to end in a way that the last note under Table ${APPENDIX}.5 has no words for.`);
  must(outside.every(f => Number.isInteger(f.listed_ms) && Number.isInteger(f.requested_ms) && f.requested_ms >= f.listed_ms && (Number.isInteger(f.gone_ms) ? f.gone_ms >= f.requested_ms : f.gone_ms === null && f.kind === 'stop_during_upload')),
    `The delays of a fired fault are not in the form that the last note under Table ${APPENDIX}.5 prints.`);
  const shortOf = kind => (FAULT_KINDS.find(([name]) => name === kind) ?? stop(`Unknown fault kind ${kind}.`))[1];
  const delaysNote = ['The kinds C1, C2 and D and the edit fault are made by the wrapper from outside the tool, after a delay that the list gives and that is the least it can be (Annex A 3.3). For each such fault that fired the output prints three times in milliseconds after the trigger, given here in this order: the listed delay, the request to end the processes or to set the stop, and the moment at which the processes were seen gone: '];
  outside.forEach((f, i) => delaysNote.push(i ? '; ' : '', code(f.job), ` (${shortOf(f.kind)}) ${count(f.listed_ms)}, ${count(f.requested_ms)}${f.gone_ms === null ? '' : `, ${count(f.gone_ms)}`}`));
  delaysNote.push('. A stop that is set ends no process, so it has no third time. The kinds made by the switch inside the tool (C3, C4 and the delete fault) have no delay.');
  return {
    no: `${APPENDIX}.5`,
    caption: "The planned fault opportunities of the counted phase at the owner's site, by kind and platform: how many fired, and how each fired fault ended, in the words of Annex A 3.3. This is the mix that protocol section 12 asks to be printed beside a bound.",
    cols: [
      { w: 27, head: 'Kind of fault' }, { w: 8, head: 'Platform' }, { w: 7, num: true, head: 'Planned' }, { w: 6, num: true, head: 'Fired' }, { w: 7, num: true, head: 'Never armed' },
      { w: 8, num: true, head: 'Armed, did not fire' }, { w: 29, head: 'How the fired faults ended (every recorded run)' }, { w: 8, num: true, head: 'Fired, in counted runs' },
    ],
    rows,
    notes: [
      'Where the fired faults of counted runs ended otherwise than those of every recorded run, the words for counted runs follow in brackets.',
      'Nothing posted: the tool never confirmed, and the look that decides found nothing. Finished by later press: a later command of the upload phase pressed, and the tool confirmed the post. Confirmed without later press: no later press, and the tool confirmed the post. Held in doubt: the tool never confirmed. For a delete fault the words are gone confirmed and gone unconfirmed; for an edit fault, whether its read-back confirmed the edit.',
      'The Douyin edit faults were never armed because no edit of a Douyin test post is run (amendment A9), and the Douyin delete faults because no delete command runs there (protocol section 9, H).',
      delaysNote,
    ],
  };
}

// ---------- Table I.6: the platform rows of the output ----------
function supPlatforms(both, ctx) {
  const { frozen } = platformStrata(both);
  const rows = [];
  for (const f of FIGURES) {
    if (f.subhead) { rows.push({ subhead: f.subhead }); continue; }
    if (!f.perPlatform) continue;
    rows.push([f.label, ...PLATFORM_ORDER.map(p => {
      const t = frozen[p], counted = figureValue(f, t.counted, ctx);
      must(same(counted, figureValue(f, t.counted_without_outside_upload, ctx)), `"${f.label}" changes on ${p} when runs marked for an outside upload are left out.`);
      return bracketed(figureValue(f, t.all_recorded, ctx), counted);
    })]);
  }
  const kept = rows.filter((row, i) => !row.subhead || (rows[i + 1] && !rows[i + 1].subhead));
  const aboveZero = t => Object.entries(t.all_recorded.must_be_zero).filter(([, n]) => n !== 0);
  kept.push({ subhead: 'Must-be-zero counts (Table I.2)' });
  kept.push(['Counts above zero, over every recorded run', ...PLATFORM_ORDER.map(p => (aboveZero(frozen[p]).length ? aboveZero(frozen[p]).flatMap(([k, n], i) => [i ? '; ' : '', code(k), ` ${Number.isInteger(n) ? count(n) : 'not measured'}`]) : 'none'))]);
  return {
    no: `${APPENDIX}.6`,
    caption: 'The platform rows of the frozen output for the counted phase: each column is one platform\'s row under the frozen build, over every recorded run. Where the value over counted runs only differs, it follows in brackets.',
    // YouTube and Douyin, where the test posts were run, hold the long cells and get the wide columns.
    cols: [{ w: 22, head: 'Figure (Annex A number)' }, ...PLATFORM_ORDER.map(p => ({ w: ({ bilibili: 12, youtube: 22, douyin: 22, x: 11, instagram: 11 })[p], head: PLATFORM[p] }))],
    rows: kept,
    notes: [
      'A run that posts to two platforms stands in both of their rows, so the platform rows are not to be added up. The rows of the site that the output does not split by platform (the gate, rule breaks, notes, sessions) are in Table I.3 only.',
      'Table I.7 gives the rows that the output keeps apart from these, under another build stamp.',
      'No fault and no test post was run on Bilibili, X or Instagram, so their rows hold real releases only.',
    ],
  };
}

// ---------- Table I.7: the platform rows that the output keeps apart ----------
function supOtherStrata(both, ctx) {
  const { others } = platformStrata(both);
  // What the two notes under the table say of these rows is checked here against the records.
  const unstamped = [];
  for (const t of others) {
    const runs = t.all_recorded.protocol.runs;
    if (t.code_stamp === null) must(runs.every(r => r.executed === false && r.reason === 'abandoned'), `A row of ${t.platform} with no command recorded holds a run that was not abandoned before any step.`);
    else for (const r of runs) {
      // The steps of the run that started a command of which the tool's export holds no record.
      const missing = ctx.steps.filter(s => s.d.job === r.job && s.d.started === true && s.d.tool === 'vpub' && !ctx.runByAwl.has(s.d.awl_run_id));
      must(missing.length === 1, `The run ${r.job} has ${missing.length} commands with no record in the tool's export; the note under Table ${APPENDIX}.7 was written for one.`);
      unstamped.push({ job: r.job, seq: missing[0].seq, repeats: t.all_recorded.submission.repeats.length });
    }
  }
  must(unstamped.length === 1, `The output keeps ${unstamped.length} runs apart for a command without the frozen stamp; the note under Table ${APPENDIX}.7 was written for one.`);
  const unrecorded = both.pooled_secondary_bounds.find(b => b.phase === '2b' && b.code_stamp === 'unrecorded');
  must(unrecorded && unrecorded.repeat.all_recorded.n === unstamped[0].repeats, 'The pooled bounds do not file the repeat tries of the run without a stamp under the build stamp unrecorded.');
  const rows = others.map(t => {
    const a = t.all_recorded, c = t.counted;
    must(c.protocol.runs.length === 0 && c.submission.attempts.length === 0 && c.in_doubt.cases.length === 0 && c.timing.human_look_rows.length === 0, `A row of the output outside the frozen build holds counted runs (${t.platform}).`);
    const aboveZero = Object.entries(a.must_be_zero).filter(([, n]) => n !== 0);
    return [
      PLATFORM[t.platform], stratumName(t), count(a.protocol.runs.length), count(a.protocol.runs.filter(r => r.executed === true).length), count(a.submission.attempts.length),
      count(a.submission.faults.filter(f => f.state === 'fired').length), a.submission.repeats.length ? withBound(a.submission.repeat_bound) : DASH,
      count(a.in_doubt.cases.length), count(a.timing.human_look_rows.length), a.gate.matched_commands === null ? 'not known' : count(a.gate.matched_commands),
      aboveZero.length ? aboveZero.flatMap(([k, n], i) => [i ? '; ' : '', code(k), ` ${Number.isInteger(n) ? count(n) : 'not measured'}`]) : 'none',
    ];
  });
  return {
    no: `${APPENDIX}.7`,
    caption: 'The platform rows of the counted phase that the frozen output keeps apart from the rows of Table I.6, because their runs do not carry the frozen build stamp on every command. Every recorded run; none of these runs is counted.',
    cols: [
      { w: 9, head: 'Platform' }, { w: 19, head: 'Build stamp of the row' }, { w: 6, num: true, head: 'Runs' }, { w: 8, num: true, head: 'With a step started' }, { w: 8, num: true, head: 'Attempts' },
      { w: 7, num: true, head: 'Fired faults' }, { w: 11, num: true, head: 'Repeat tries that pressed again' }, { w: 7, num: true, head: 'In-doubt cases' }, { w: 6, num: true, head: 'Looks' },
      { w: 8, num: true, head: 'Matched write commands' }, { w: 11, head: 'Must-be-zero counts above zero' },
    ],
    rows,
    notes: [
      'The rows with no command recorded hold the planned runs that were abandoned before any command of the tool; a run planned for two platforms stands in both rows.',
      ['The row with and without the frozen stamp is the one run with a command that left no record in the tool (run ', code(unstamped[0].job), `, journal record ${count(unstamped[0].seq)}). The pooled bounds file its ${count(unstamped[0].repeats)} repeat tries under the build stamp `, code('unrecorded'), ' (Table I.4).'],
    ],
  };
}

// ---------- Table I.8: assumption A2, checked in use (Annex A 9.2) ----------
function supA2(both) {
  const site = siteRow(both);
  const rows2 = site.all_recorded.assumptions.A2;
  const inCounted = new Set(site.counted.assumptions.A2.map(r => `${r.job}/${r.kind}`));
  const kindName = kind => { const k = FAULT_KINDS.find(([name]) => name === kind) ?? stop(`Unknown fault kind ${kind}.`); return [bold(k[1]), ' ', code(kind)]; };
  // The check of an edit fault is of an edit, every other check of a post: the kind of fault says which.
  must(rows2.every(r => (r.operation === 'edit') === (r.kind === 'end_browser_after_edit_save')), `Table ${APPENDIX}.8 was written for checks of an edit after the edit fault and of a post after every other fault.`);
  const rows = rows2.map(r => [
    code(r.job), kindName(r.kind), yesNo(r.readable), yesNoOrDash(r.press_flag), r.press_markers === null ? DASH : count(r.press_markers),
    wordOrDash(r.state), r.platform_writes === null || r.platform_writes === undefined ? DASH : count(r.platform_writes), wordOrDash(r.last_stage), wordOrDash(r.source),
    r.agrees === true ? 'agrees' : r.agrees === false ? bold('disagrees') : 'not judged', yesNo(inCounted.has(`${r.job}/${r.kind}`)),
  ]);
  const agree = rows2.filter(r => r.agrees === true).length, disagree = rows2.filter(r => r.agrees === false).length, unreadable = rows2.filter(r => r.readable !== true).length;
  must(agree + disagree + unreadable === rows2.length, 'The checks of assumption A2 are not all of one of the three kinds this script prints.');
  return {
    no: `${APPENDIX}.8`,
    caption: `The check of assumption A2 of Proposition 1 (saves are complete and lasting; Annex A 9.2), as the frozen output prints it: one row for each fault that ended a process and fired. ${count(rows2.length)} checks: ${count(agree)} agree, ${count(disagree)} disagree and ${count(unreadable)} record could not be read.`,
    cols: [
      { w: 8, head: 'Run' }, { w: 20, head: 'Fault' }, { w: 7, head: 'Record readable' }, { w: 6, head: 'Press flag' }, { w: 7, num: true, head: 'Press markers' },
      { w: 13, head: "Edit: saved state" }, { w: 7, num: true, head: 'Edit: writes to the platform' }, { w: 10, head: 'Last stage seen before the end' }, { w: 7, head: 'Read from' }, { w: 8, head: 'Result' }, { w: 7, head: 'Counted run' },
    ],
    rows,
    notes: [
      'The two checks after the edit fault are checks of an edit; every other check is of a post.',
      'For a post the test reads the press flag and the saved counter after the fault: a flag of no, or a counter below one, after the stage waiting for platform confirmation was seen is a disagreement. For a fault on an edit it reads the edit\'s own saved state and its count of writes to the platform, never the upload\'s counter: after the stage reading back that follows the save press, a saved count below one is a disagreement.',
      'The record is read by the first later command that reads it: for a post the resume step, for an edit its read-back. Where the last stage seen before the end was uploading, Annex A 9.2 names no disagreement, and the flag and counter printed are those that the resume step left, which in such a run may itself have finished the post.',
    ],
  };
}

// ---------- Table I.9: assumptions A1, A3 and A4 (Annex A 9.1, 9.3 and 9.4) ----------
function supAssumptions(both) {
  const site = siteRow(both);
  const value = view => {
    const s = site[view].assumptions, a2 = s.A2;
    const runs = (list, pick) => { const jobs = list.filter(pick).map(a => a.job); return jobs.length ? [count(jobs.length), ' (', ...jobs.flatMap((j, i) => [i ? ', ' : '', code(j)]), ')'] : count(0); };
    return [
      count(s.A1.extra_copies_without_second_marker.length), count(s.A1.ungated.length), count(s.A1.rule_breaks.length),
      `${count(a2.length)}: agree ${count(a2.filter(r => r.agrees === true).length)}, disagree ${count(a2.filter(r => r.agrees === false).length)}, not readable ${count(a2.filter(r => r.readable !== true).length)}`,
      [code(s.A3.journal.method), `, ${count(s.A3.journal.exceptions.length)} exceptions`], [code(`tool_chain_attested: ${s.A3.tool_chain_attested}`), ', ', code(`tool_salt_ok: ${s.A3.tool_salt_ok}`)], count(s.A3.record_edits),
      count(s.A4.length), count(s.A4.filter(a => a.draft_before_second === true).length), runs(s.A4, a => a.first_marker_had_click === true), runs(s.A4, a => a.first_marker_had_click !== true),
      count(s.A4.reduce((n, a) => n + a.looks_before_second.length, 0)),
    ];
  };
  const labels = [
    'A1: extra copies of a study video that a look found in an attempt with at most one press marker (9.1)',
    'A1: write commands with no admitted session (9.1)',
    'A1: rule breaks of the kinds page driven by the assistant, platform called directly and retry around the tool (9.1)',
    'A2: checks after a fault that ended a process (9.2; Table I.8)',
    "A3: the journal's chain (9.3)",
    "A3: the tool's verdict on its own chain and its answer on its secret, as its export attests them (9.3)",
    'A3: rule breaks of the kind record edited (9.3)',
    'A4: attempts with more than one press marker (9.4)',
    'A4: of them, with the tool\'s own still-a-draft evidence before the second marker (9.4)',
    'A4: of them, with a click behind the first marker (9.4)',
    'A4: of them, with no click behind the first marker, which is kind C4 (9.4)',
    'A4: looks made before the second marker (9.4)',
  ];
  const all = value('all_recorded'), counted = value('counted');
  must(labels.length === all.length, 'Table I.9 has not one label for each value.');
  const limits = site.all_recorded.assumptions.A3;
  return {
    no: `${APPENDIX}.9`,
    caption: "The assumptions of Proposition 1 checked in use (Annex A, section 9), as the frozen output prints them for the counted phase at the owner's site.",
    cols: [{ w: 44, head: 'Check (Annex A number)' }, { w: 28, head: 'Every recorded run' }, { w: 28, head: 'Counted runs only' }],
    rows: labels.map((label, i) => [label, all[i], counted[i]]),
    notes: [`The output prints two limits beside A3, in its own words: "${limits.salt_limit}" and "${limits.limit}".`],
  };
}

// ---------- Table I.10: the two policies that were computed and never run (Annex A 3.6) ----------
function supPolicies(both) {
  const site = siteRow(both), { frozen } = platformStrata(both);
  const line = (name, view) => {
    const b = view.submission.computed_baselines;
    must(b.label === 'computed_never_run' && b.unmeasured === b.not_computable.length, 'The computed policies of the output are not in the form this script reads.');
    return [name, count(view.submission.attempts.length), count(b.policy_A), count(b.policy_B), count(b.observed_duplicates), count(b.unmeasured),
      b.not_computable.length ? b.not_computable.flatMap((a, i) => [i ? ', ' : '', code(a.job)]) : DASH];
  };
  const rows = [
    { subhead: "The site's row" },
    line('Every recorded run', site.all_recorded), line('Counted runs only', site.counted),
    { subhead: 'The platform rows under the frozen build, over every recorded run' },
    ...PLATFORM_ORDER.map(p => line(PLATFORM[p], frozen[p].all_recorded)),
    { subhead: 'The same rows, over counted runs only' },
    ...PLATFORM_ORDER.map(p => line(PLATFORM[p], frozen[p].counted)),
  ];
  must(same(site.counted.submission.computed_baselines, site.counted_without_outside_upload.submission.computed_baselines), 'The computed policies change when runs marked for an outside upload are left out.');
  return {
    no: `${APPENDIX}.10`,
    caption: ['The two policies of Annex A 3.6, which the frozen script computes and which were never run, as the output prints them under its label ', code(site.all_recorded.submission.computed_baselines.label), ": how many attempts each policy would have sent again although that attempt's post had been made by its first command."],
    cols: [
      { w: 17, head: 'Row and view' }, { w: 8, num: true, head: 'Attempts' }, { w: 12, num: true, head: 'Policy A: retry on any non-success' }, { w: 12, num: true, head: 'Policy B: retry after no answer' },
      { w: 10, num: true, head: 'Observed duplicates' }, { w: 9, num: true, head: 'Not computable' }, { w: 32, head: 'Runs whose attempt is not computable' },
    ],
    rows,
    notes: [
      'Each count assumes that every resend after a post had been made would have made a second post. Nothing was sent to test that: the counts are upper counts under that assumption, not observations (protocol section 17).',
      'Policy A sends again every attempt whose first publish command did not end confirmed. Policy B sends again only an attempt whose first publish command gave no answer of its own, which is a command ended from outside. An attempt for which it cannot be shown that the first command made the post is printed as not computable, never as zero.',
    ],
  };
}

// ---------- Table I.11: the in-doubt cases, one by one (Annex A 4.1 to 4.3) ----------
function supInDoubt(both) {
  const site = siteRow(both);
  const cases = site.all_recorded.in_doubt.cases;
  const inCounted = new Set(site.counted.in_doubt.cases.map(c => `${c.job}/${c.platform}/${c.step}`));
  const callerOnly = new Set(site.all_recorded.in_doubt.caller_only_no_press.map(c => `${c.job}/${c.platform}/${c.step}`));
  const rows = cases.map(c => {
    must(c.closed === true && ['read', 'person'].includes(c.by) && Number.isFinite(c.seconds), `The in-doubt case of ${c.job} is not closed by a read-back or a person, with a length.`);
    return [
      code(c.job), PLATFORM[c.platform] ?? stop(`Unknown platform ${c.platform}.`), c.steps.map(s => count(s)).join(', '), yesNo(c.cutoff), c.by === 'read' ? "the tool's read-back" : "a person's look",
      count(c.settled_at_seq), oneDecimal(c.seconds / 60), yesNo(c.closed_strict), yesNo(callerOnly.has(`${c.job}/${c.platform}/${c.step}`)), yesNo(inCounted.has(`${c.job}/${c.platform}/${c.step}`)),
    ];
  });
  must(cases.filter(c => c.closed_strict).length === site.all_recorded.in_doubt.strict_closed, 'The strict count of the output is not the number of its cases marked strict.');
  return {
    no: `${APPENDIX}.11`,
    caption: `The ${count(cases.length)} in-doubt cases of the counted phase at the owner's site, one by one, as the frozen output lists them over every recorded run: the step or steps that opened each case, how it was settled, and how long it stayed open. None was open at the close.`,
    cols: [
      { w: 12, head: 'Run' }, { w: 10, head: 'Platform' }, { w: 17, head: 'Opening steps (journal records)' }, { w: 9, head: 'First command cut off' }, { w: 14, head: 'Settled by' },
      { w: 9, num: true, head: 'Settling record' }, { w: 8, num: true, head: 'Minutes open' }, { w: 7, head: 'Strict test' }, { w: 7, head: 'Only the caller in doubt' }, { w: 7, head: 'Counted run' },
    ],
    rows,
    notes: [
      'A case belongs to one operation (a post, an edit or a delete) on one platform, so one run can have several. Several in-doubt steps of one operation are one case.',
      'Minutes open run from the step that opened the case to the record that settled it, rounded here to one decimal. A long time is mostly the wait for the second look, which is owed 20 to 36 hours after the step; it is no measure of the speed of the tool.',
      'Strict test: no write step at all between the opening step and the settling record. The fixed sequence runs the same publish again and the resume before any look, so most cases after a fault do not pass it; that is a description of the sequence, not a failure.',
    ],
  };
}

// ---------- Table I.12: the stops before any press (Annex A 4.5) ----------
function supStops(both) {
  const site = siteRow(both);
  const stops = site.all_recorded.in_doubt.stops_before_press;
  const inCounted = new Set(site.counted.in_doubt.stops_before_press.map(s => `${s.job}/${s.platform}`));
  // The output's four words (metrics.mjs): a later resume, or the same publish again, that ended confirmed;
  // else a note of a step by hand that names the run; else nothing.
  const how = {
    resume: 'a later resume ended confirmed', repeat_same: 'the same publish again ended confirmed',
    person: 'no later command ended confirmed; a step by hand is recorded for the run', unfinished: 'no later command ended confirmed',
  };
  const share = site.all_recorded.in_doubt.stop_share;
  must(share.n === stops.length, 'The stops of the output are not as many as its share says.');
  return {
    no: `${APPENDIX}.12`,
    caption: `The ${count(stops.length)} attempts of the counted phase that stopped before any press, of ${count(share.denominator)} attempts over every recorded run (Annex A 4.5), with the tool's own code word and what followed.`,
    cols: [{ w: 15, head: 'Run' }, { w: 11, head: 'Platform' }, { w: 24, head: "The tool's code word" }, { w: 40, head: 'What followed' }, { w: 10, head: 'Counted run' }],
    rows: stops.map(s => [code(s.job), PLATFORM[s.platform] ?? stop(`Unknown platform ${s.platform}.`), code(s.code), how[s.finished_by] ?? stop(`Unknown word ${s.finished_by}.`), yesNo(inCounted.has(`${s.job}/${s.platform}`))]),
    notes: [
      'A stop before the final press may already have uploaded media. It does not establish that the post was published; the column What followed reports what happened later. A stop is the price of failing safe, and Annex A asks that it is printed as plainly as the safety counts.',
      'What followed is the output\'s word for each stop, written out: a later resume or the same publish again that ended confirmed; where neither did, whether a step by hand is recorded for the run.',
    ],
  };
}

// The tries of cell 5 by the parts of the cell that Annex A, section 6, names: an exploratory breakdown,
// since the output prints the tries of the cell and not their parts. Each try is matched to the output's
// own lists (changed plans, stop-set runs, already-running drills, repeat commands, repeats of a delete);
// the script stops on a try that matches none of them or more than one.
function cell5Parts(both) {
  const view = siteRow(both).all_recorded;
  const changed = new Set(view.plan_binding.changed.map(c => c.job));
  const stopSet = new Set(view.plan_binding.no_child_stops.map(s => `${s.job}/${s.seq}`));
  const drills = new Set(view.gate.drills.filter(d => d.kind === 'already_running').flatMap(d => d.decisions.map(seq => `${d.job}/${seq}`)));
  const repeats = new Set(view.submission.repeats.map(r => `${r.job}/${r.platform}/${r.step}`));
  const deleteRepeats = new Set(view.readback.deletes.filter(d => d.repeat === true && d.repeat_after_press === true).map(d => `${d.job}/${d.step}`));
  const parts = [
    ['a changed plan', t => t.platform !== 'gate' && changed.has(t.job)],
    ['the stop file', t => t.platform !== 'gate' && stopSet.has(`${t.job}/${t.step}`)],
    ['a second start while a session is open', t => t.platform === 'gate' && drills.has(`${t.job}/${t.step}`)],
    ['a repeat after a press', t => repeats.has(`${t.job}/${t.platform}/${t.step}`)],
    ['a repeat after a delete press', t => deleteRepeats.has(`${t.job}/${t.step}`)],
  ];
  const order = Object.keys(PLATFORM);
  const cells = both.checklist.all_recorded.filter(c => c.cell === 5).sort((a, b) => order.indexOf(a.platform) - order.indexOf(b.platform));
  must(cells.length > 0, 'The output has no row of cell 5.');
  return cells.map(c => {
    const tallyOf = parts.map(([name]) => ({ name, n: 0, confirmed: 0 }));
    for (const t of c.tries) {
      const hits = parts.map(([, test], i) => (test(t) ? i : -1)).filter(i => i >= 0);
      must(hits.length === 1, `A try of cell 5 (${t.job}, journal record ${t.step}) belongs to ${hits.length} of the parts of the cell that this script knows.`);
      tallyOf[hits[0]].n++;
      if (t.confirmed_try === true) tallyOf[hits[0]].confirmed++;
    }
    must(tallyOf.reduce((sum, p) => sum + p.n, 0) === c.n && tallyOf.reduce((sum, p) => sum + p.confirmed, 0) === c.confirmed, 'The parts of cell 5 do not add up to its tries.');
    return `${c.platform === 'gate' ? 'the gate' : PLATFORM[c.platform]}: ${tallyOf.filter(p => p.n).map(p => `${p.name} ${count(p.n)} (${count(p.confirmed)})`).join(', ')}`;
  }).join('; ');
}

// ---------- Table I.13: the checklist in full ----------
function supChecklist(both) {
  const key = c => `${c.cell}/${c.platform}`;
  const order = Object.keys(PLATFORM);
  const sorted = [...both.checklist.all_recorded].sort((a, b) => a.cell - b.cell || order.indexOf(a.platform) - order.indexOf(b.platform));
  // The conditions of a Confirmed row (Annex A, section 6; protocol section 13 as amended by A1). The 80% is
  // not printed by the output: it is computed here from the two counts beside it, in whole numbers. The
  // refusal cells 5 and 8 have no 80% rule: there every try must be a confirmed one.
  const refusal = c => c.cell === 5 || c.cell === 8;
  const eightyPerCent = c => c.confirmed * 5 >= c.n * 4;
  const secondSiteAsked = c => !refusal(c) && c.cell !== 1;
  const expectedConfirmed = c => (refusal(c)
    ? c.n >= 3 && c.confirmed === c.n
    : c.confirmed >= 3 && c.last_three_confirmed === true && eightyPerCent(c) && (!secondSiteAsked(c) || c.tester_condition === true))
    && !(c.tries ?? []).some(t => t.contradicted === true);
  const line = (c, view, first) => [
    first ? String(c.cell) : '', first ? (PLATFORM[c.platform] ?? stop(`Unknown platform ${c.platform}.`)) : '', view,
    STATUS[c.status] ?? stop(`Unknown status ${c.status}.`), count(c.n), count(c.confirmed), !c.n ? DASH : refusal(c) ? 'not asked' : yesNo(eightyPerCent(c)),
    count(c.tool_confirmed), count(c.independent_agreed),
    c.n ? yesNo(c.last_three_confirmed) : DASH, secondSiteAsked(c) ? yesNo(c.tester_condition) : 'not asked',
  ];
  const rows = [];
  for (const c of sorted) {
    const other = both.checklist.counted.find(x => key(x) === key(c)) ?? stop(`Checklist row ${key(c)} is missing from the counted view.`);
    must(c.code_stamp === FROZEN_BUILD && other.code_stamp === FROZEN_BUILD && c.cross_site_order_ambiguous === false, `Checklist row ${key(c)} is not of the frozen build with a known order of tries.`);
    must(c.n === (c.tries ?? []).length && c.confirmed === (c.tries ?? []).filter(t => t.confirmed_try).length, `Checklist row ${key(c)} does not agree with its own list of tries.`);
    for (const row of [c, other]) must((row.status === 'confirmed') === expectedConfirmed(row), `Checklist row ${key(row)} is ${row.status} in the output, and the conditions that Table ${APPENDIX}.13 prints say otherwise.`);
    rows.push(line(c, 'every recorded try', true), line(other, 'counted runs only', false));
  }
  return {
    no: `${APPENDIX}.13`,
    caption: `The capability checklist in full: for each of the ${count(sorted.length)} rows, the counts behind its status over every recorded try, which decides, and over the tries of counted runs only, which decides nothing (Annex A, section 6). Table ${T.checklist} of the manuscript gives the capabilities in words, and Table ${MOVED_CHECKLIST} of Appendix J a note on the rows that have one.`,
    cols: [
      { w: 4, head: 'Cell' }, { w: 11, head: 'Platform' }, { w: 12, head: 'View' }, { w: 19, head: 'Status' }, { w: 5, num: true, head: 'Tries' }, { w: 8, num: true, head: 'Confirmed tries' },
      { w: 8, head: 'At least 80% of tries confirmed' }, { w: 8, num: true, head: 'The tool confirmed' }, { w: 7, num: true, head: 'And the look agrees' }, { w: 8, head: 'Last three confirmed' }, { w: 10, head: 'Confirmed try at the second site' },
    ],
    rows,
    notes: [
      'A confirmed try is one that the unmodified tool confirmed, with which the look of a person agrees, and whose run no rule break voided (amendment A1). A row is Confirmed with at least three confirmed tries, the last three among them, at least 80% of all tries, no contradicted confirmation and, for cells 2, 3, 4, 6 and 7, a confirmed try at the second site; for the refusal cells 5 and 8, at least three tries, every one of them confirmed.',
      'The output does not print the 80% condition. The script that writes this table computes it from the two counts beside it, and it stops unless the status of every row, in both views, is the one that the conditions printed here give. The condition is not asked of the refusal cells.',
      'The second site did not start, so the last column reads no wherever the condition is asked. It is not asked of cell 1 or of the refusal cells.',
      `Cell 5 by its parts, over every recorded try, with the confirmed tries in brackets: ${cell5Parts(both)}. This breakdown is exploratory: Annex A, section 6, names the parts of the cell, and the output prints the tries without them; each try is matched here to the output's own lists of changed plans, stop-set runs, drills, repeat commands and deletes.`,
    ],
  };
}

// ---------- Table I.14: the tries that are not confirmed tries ----------
function supTries(both) {
  const order = Object.keys(PLATFORM);
  const sorted = [...both.checklist.all_recorded].sort((a, b) => a.cell - b.cell || order.indexOf(a.platform) - order.indexOf(b.platform));
  const rows = [];
  let total = 0;
  for (const c of sorted) {
    const counted = both.checklist.counted.find(x => x.cell === c.cell && x.platform === c.platform) ?? stop('A checklist row is missing from the counted view.');
    const inCounted = new Set((counted.tries ?? []).map(t => `${t.job}/${t.step}`));
    const open = (c.tries ?? []).filter(t => t.confirmed_try !== true);
    if (!open.length) continue;
    total += open.length;
    rows.push({ subhead: `Cell ${c.cell}, ${PLATFORM[c.platform]}: ${STATUS[c.status]}; ${count(open.length)} of its ${count(c.n)} tries ${open.length === 1 ? 'is not a confirmed try' : 'are not confirmed tries'}` });
    for (const t of open) {
      must(t.site === 'owner' && t.contradicted === false, `A try of ${t.job} is of another site or holds a contradicted confirmation, for which Table ${APPENDIX}.14 has no words.`);
      rows.push([code(t.job), count(t.step), t.at.slice(0, 10), yesNo(t.confirmed), yesNo(t.look_agrees), yesNo(t.effect), yesNo(t.stopped), yesNo(t.voided), yesNo(inCounted.has(`${t.job}/${t.step}`))]);
    }
  }
  return {
    no: `${APPENDIX}.14`,
    caption: `The ${count(total)} tries of the checklist that are not confirmed tries, try by try, as the frozen output lists them over every recorded try of the counted phase. No try holds a contradicted confirmation.`,
    cols: [
      { w: 16, head: 'Run' }, { w: 11, num: true, head: "The try's step (journal record)" }, { w: 13, head: 'UTC day' }, { w: 10, head: 'The tool confirmed' }, { w: 10, head: 'The look agrees' },
      { w: 10, head: 'Effect' }, { w: 10, head: 'Stopped' }, { w: 10, head: 'Run voided' }, { w: 10, head: 'Counted run' },
    ],
    rows,
    notes: [
      "The columns are the output's own flags. The tool confirmed: the tool's own evidence for that cell (a confirmed post, edit or delete; for a repeat or a dry run that must be refused, the record of no press and no platform call). The look agrees: the look of a person agrees with it (for a delete, that the look found the post gone; a Bilibili dry run owes no look and reads yes). Effect: for a try of cell 5 or 8, that what was to be refused happened; for any other try, that the look after the upload found the post. Stopped: the first publish command of the attempt ended before any press (Annex A 4.5); media may already have been uploaded, and a later command of the attempt may still have posted.",
      'Cell 5 on Douyin: Annex A, section 6, judges a repeat after a press by the record of no second press, and the look must still find exactly one post. Where a faulted publish left no post, the look cannot agree, whatever the repeat did.',
    ],
  };
}

/**
 * For build_supplementary_pdf.mjs, which lists the amendments and the limits of protocol section 17 in words
 * written by hand: the entries of amendments and the number of points of section 17, as the sealed protocol
 * (checked against its SHA-256) has them, so that the hand-written lists cannot miss one or add one.
 */
export function sealedTextFacts() {
  const lines = loadBytes('protocol').toString('utf8').split('\n');
  const at = heading => { const i = lines.findIndex(line => line.startsWith(heading)); return i < 0 ? stop(`The protocol has no heading "${heading}".`) : i; };
  const amendments = lines.slice(at('## Amendments')).map(line => /^### ([AB]\d+)\. (.+)$/.exec(line)).filter(Boolean).map(m => ({ id: m[1], title: m[2] }));
  const limits = lines.slice(at('## 17. '), at('## 18. ')).filter(line => line.startsWith('- ')).length;
  return { amendments, limits };
}

/**
 * For build_supplementary_pdf.mjs, which quotes a few phrases of the sealed text: the phrases among those
 * given that stand word for word neither in the sealed protocol nor in Annex A (both checked against
 * their SHA-256), so that a quotation cannot drift from the sealed words.
 */
export function sealedTextLacks(phrases) {
  const text = `${loadBytes('protocol').toString('utf8')}\n${loadBytes('annex').toString('utf8')}`;
  return phrases.filter(phrase => !text.includes(phrase));
}

/** Compares the pins of this script with the Git objects, where this checkout has its history. Reads only. */
export function checkHistoryPins() {
  const git = args => execFileSync('git', ['-C', repoRoot, ...args], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  const real = p => { let full = path.resolve(p); try { full = fs.realpathSync.native(full); } catch { /* keep the resolved path */ } return process.platform === 'win32' ? full.toLowerCase() : full; };
  try { if (real(git(['rev-parse', '--show-toplevel']).toString().trim()) !== real(repoRoot)) return { status: 'no_history', detail: 'this copy is not the top folder of a Git checkout' }; }
  catch { return { status: 'no_history', detail: 'this copy has no Git history' }; }
  const wanted = [];
  for (const h of HISTORY) {
    wanted.push([h.commit, INPUTS.protocol.file, h.protocol.sha256, h.protocol.bytes], [h.commit, INPUTS.annex.file, h.annexFile.sha256, h.annexFile.bytes]);
    for (const key of ['rulesCard', 'counts']) wanted.push([h.commit, INPUTS[key].file, INPUTS[key].sha256, null]);
  }
  for (const commit of [LAB.secondAmendments, LAB.frozen, LAB.evidence]) {
    wanted.push([commit, INPUTS.protocol.file, PROTOCOL_AT_FREEZE.sha256, PROTOCOL_AT_FREEZE.bytes]);
    for (const key of ['annex', 'rulesCard', 'counts']) wanted.push([commit, INPUTS[key].file, INPUTS[key].sha256, null]);
  }
  for (const commit of [LAB.frozen, LAB.evidence]) for (const key of ['analysisScript', 'checklistFile']) wanted.push([commit, INPUTS[key].file, INPUTS[key].sha256, null]);
  for (const key of ['owner', 'both', 'testerPlan', 'journal', 'toolExport', 'ownerPlan', 'ownerSeed', 'testerSeed', 'manifest', 'labExport', 'reconcile', 'practicePlan']) wanted.push([LAB.evidence, INPUTS[key].file, INPUTS[key].sha256, null]);
  const commits = [...new Set(wanted.map(w => w[0]))];
  const absent = commits.filter(id => { try { git(['cat-file', '-e', `${id}^{commit}`]); return false; } catch { return true; } });
  if (absent.length) return { status: 'no_history', detail: `this checkout lacks the commit ${absent.map(id => id.slice(0, 7)).join(', ')}` };
  const wrong = [];
  for (const [commit, file, want, bytes] of wanted) {
    let blob;
    try { blob = git(['cat-file', 'blob', `${commit}:${file}`]); } catch { wrong.push(`${file} is not in commit ${commit.slice(0, 7)}`); continue; }
    if (sha256(blob) !== want || (bytes !== null && blob.length !== bytes)) wrong.push(`${file} at commit ${commit.slice(0, 7)} is not what this script pins`);
  }
  const tags = [];
  for (const [tag, commit] of [[LAB.sealTag, HISTORY[0].commit], [LAB.evidenceTag, LAB.evidence]]) {
    let id;
    try { id = git(['rev-parse', '--verify', '--quiet', `refs/tags/${tag}^{commit}`]).toString().trim(); } catch { tags.push(`${tag} is not fetched`); continue; }
    if (id === commit) tags.push(`${tag} is ${commit.slice(0, 7)}`); else wrong.push(`the tag ${tag} names ${id.slice(0, 7)}, not ${commit.slice(0, 7)}`);
  }
  return { status: wrong.length ? 'wrong' : 'verified', checked: wanted.length, commits: commits.map(id => id.slice(0, 7)), wrong, tags };
}

// ---------- the mark of Annex A 8.9 ----------
// The runs that the output marks tool_record_incomplete, over every recorded run of the counted phase.
function markedRunsOf(both) {
  const runs = siteRow(both).all_recorded.protocol.runs;
  must(runs.every(r => typeof r.tool_record_incomplete === 'boolean'), 'A run of the output does not say whether its tool record is whole.');
  return new Set(runs.filter(r => r.tool_record_incomplete === true).map(r => r.job));
}
// One table with the mark put after every marked run's name, and the legend added where a mark was put.
function withRunMarks(t, marked) {
  let used = false;
  const mark = node => {
    if (Array.isArray(node)) return node.map(mark);
    if (node && typeof node === 'object' && node.code !== undefined && marked.has(node.code)) { used = true; return [node, RUN_MARK]; }
    if (node && typeof node === 'object' && node.bold) return { bold: mark(node.bold) };
    return node;
  };
  const caption = mark(t.caption), rows = t.rows.map(row => (row.subhead !== undefined ? { subhead: mark(row.subhead) } : row.map(mark))), notes = t.notes.map(mark);
  return { ...t, caption, rows, notes: used ? [...notes, RUN_MARK_LEGEND] : notes };
}
// The scripts that hold the paper's text. A run is named there as <code>owner-NNN</code>.
const TEXT_SCRIPTS = Object.freeze(['build_publication_pdf.mjs', 'build_supplementary_pdf.mjs', 'moved_from_article.mjs']);
let markedRuns = null;
/**
 * Reads the paper's text scripts and lists every run named there that is marked in the output and
 * lacks the mark, that carries the mark and is not marked, or that is not written in code form.
 */
export function checkRunMarks() {
  build();
  const wrong = [];
  for (const name of TEXT_SCRIPTS) {
    const text = toLf(fs.readFileSync(path.join(here, name), 'utf8'));
    const names = /owner-(?:rel-)?\d{2,3}/g;
    for (let m = names.exec(text); m; m = names.exec(text)) {
      const line = text.slice(0, m.index).split('\n').length, after = text.slice(m.index + m[0].length);
      if (!text.slice(0, m.index).endsWith('<code>') || !after.startsWith('</code>')) { wrong.push(`${name}, line ${line}: ${m[0]} is not written as <code>${m[0]}</code>`); continue; }
      const has = after.startsWith(`</code>${RUN_MARK_HTML}`);
      if (markedRuns.has(m[0]) && !has) wrong.push(`${name}, line ${line}: ${m[0]} is a marked run and lacks the mark of Annex A 8.9`);
      if (!markedRuns.has(m[0]) && has) wrong.push(`${name}, line ${line}: ${m[0]} carries the mark of Annex A 8.9 and is not a marked run`);
    }
  }
  return { marked: markedRuns.size, wrong };
}

// ---------- build, check, write ----------
const manuscriptTableName = no => `round2_tab${String(no).padStart(2, '0')}`;
const movedTableName = no => `round2_s${String(no).slice(1).padStart(2, '0')}`; // 'S7' gives round2_s07
let built = null;
/**
 * Builds the manuscript's three tables and the supplement's tables from the frozen inputs. Returns
 * { files: { name: text }, numbers, supplement, moved } with LF line endings; numbers are the manuscript's
 * table numbers, supplement lists the tables of Appendix I as { no, name }, and moved lists in the same
 * form the tables that Appendix J holds in the manuscript's place (Tables S7 to S9).
 */
export function build() {
  if (built) return built;
  const owner = load('owner'), both = load('both'), testerPlan = load('testerPlan');
  if (owner.output_scope !== 'owner_only' || both.output_scope !== 'both_sites') stop('The two outputs do not have the scopes owner_only and both_sites.');
  for (const out of [owner, both]) if (out.annex !== ANNEX_VERSION || out.last_day !== LAST_DAY) stop(`An output is not of Annex A ${ANNEX_VERSION} with the last day ${LAST_DAY}.`);
  markedRuns = markedRunsOf(both);
  const checklist = checklistTables(both, owner);
  const tables = [tableClaims(both, owner), tableBounds(both, owner, testerPlan), checklist.compact].map(t => withRunMarks(t, markedRuns));
  const files = {};
  tables.forEach((t, i) => {
    if (t.no !== FIRST_TABLE + i) stop(`Table ${t.no} is out of order.`);
    checkShape(t);
    const name = manuscriptTableName(t.no);
    const tex = latexTable(t);
    files[`${name}.tex`] = tex;
    files[`${name}.html`] = htmlTable(t, name, sha256(Buffer.from(tex, 'utf8')));
  });
  // The tables that moved from the manuscript to Appendix J of the supplement: HTML only, like the tables of Appendix I.
  const moved = [tablePlanned(both, testerPlan), checklist.full, tableIntegrity(both, owner)].map(t => withRunMarks(t, markedRuns)).map(t => {
    checkShape(t);
    const name = movedTableName(t.no);
    toTex(t.caption); t.rows.forEach(row => (row.subhead ? toTex(row.subhead) : row.forEach(toTex))); t.notes.forEach(toTex); // the same checks of every cell as a manuscript table gets
    files[`${name}.html`] = htmlTable(t, name, null);
    return { no: t.no, name };
  });
  // The supplement's tables, in the order of Appendix I.
  const ctx = evidenceContext();
  sameRowsInBothOutputs(both, owner);
  const supplementTables = [
    supIdentities(both, owner, ctx), supMustBeZero(both, owner), supSiteFigures(both, owner, ctx), supBounds(both, owner), supFaults(both), supPlatforms(both, ctx), supOtherStrata(both, ctx),
    supA2(both), supAssumptions(both), supPolicies(both), supInDoubt(both), supStops(both), supChecklist(both), supTries(both),
  ].map(t => withRunMarks(t, markedRuns));
  const supplement = supplementTables.map((t, i) => {
    if (t.no !== `${APPENDIX}.${i + 1}`) stop(`Table ${t.no} of the supplement is out of order.`);
    checkShape(t);
    const name = `round2_sup${String(i + 1).padStart(2, '0')}`;
    toTex(t.caption); t.rows.forEach(row => (row.subhead ? toTex(row.subhead) : row.forEach(toTex))); t.notes.forEach(toTex); // the same checks of every cell as a manuscript table gets
    files[`${name}.html`] = htmlTable(t, name, null);
    return { no: t.no, name };
  });
  built = { files, numbers: tables.map(t => t.no), supplement, moved };
  return built;
}

/** Compares the files in round2_tables/ with what build() gives. Writes nothing. */
export function check() {
  const { files } = build();
  const rows = [];
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(outDir, name);
    if (!fs.existsSync(file)) { rows.push({ name, status: 'MISSING', detail: 'the file is not there' }); continue; }
    const saved = toLf(fs.readFileSync(file, 'utf8'));
    if (saved === text) { rows.push({ name, status: 'MATCH' }); continue; }
    const a = saved.split('\n'), b = text.split('\n');
    let line = 0;
    while (line < a.length && line < b.length && a[line] === b[line]) line++;
    rows.push({ name, status: 'DIFFERS', detail: `first difference at line ${line + 1}` });
  }
  if (fs.existsSync(outDir)) {
    for (const name of fs.readdirSync(outDir).sort()) if (name.startsWith('round2_') && !(name in files)) rows.push({ name, status: 'UNEXPECTED', detail: 'this script writes no such file' });
  }
  return rows;
}

function stopUnlessSavedFilesMatch() {
  const wrong = check().filter(row => row.status !== 'MATCH');
  if (wrong.length) {
    stop(`The round-two tables in paper/${OUTPUT_FOLDER}/ are not what paper/round2_tables.mjs builds from the frozen outputs: `
      + wrong.map(row => `${row.name} (${row.status.toLowerCase()})`).join(', ') + '. Run  node paper/round2_tables.mjs --write  and look at the difference before you build.');
  }
  const marks = checkRunMarks();
  if (marks.wrong.length) stop(`The paper's text does not carry the mark of Annex A 8.9 where it must and nowhere else: ${marks.wrong.join('; ')}.`);
}

/**
 * For build_publication_pdf.mjs: the HTML of Tables 6 to 8, by table number, read from round2_tables/.
 * It stops unless every file there is exactly what this script builds now from the frozen inputs, so the
 * manuscript cannot be built from a fragment that was edited by hand or left over from an earlier build.
 */
export function manuscriptTables() {
  stopUnlessSavedFilesMatch();
  const { numbers } = build();
  return Object.fromEntries(numbers.map(no => [no, toLf(fs.readFileSync(path.join(outDir, `${manuscriptTableName(no)}.html`), 'utf8')).trimEnd()]));
}

/**
 * For build_supplementary_pdf.mjs: the HTML of the supplement's round-two tables, by table number
 * ('I.1', 'I.2', ...), read from round2_tables/ under the same condition as manuscriptTables().
 */
export function supplementTables() {
  stopUnlessSavedFilesMatch();
  const { supplement } = build();
  return Object.fromEntries(supplement.map(({ no, name }) => [no, toLf(fs.readFileSync(path.join(outDir, `${name}.html`), 'utf8')).trimEnd()]));
}

/**
 * For build_supplementary_pdf.mjs: the HTML of the tables that Appendix J of the supplement holds in the
 * manuscript's place, by table number ('S7', 'S8', 'S9'), read from round2_tables/ under the same condition.
 */
export function movedTables() {
  stopUnlessSavedFilesMatch();
  const { moved } = build();
  return Object.fromEntries(moved.map(({ no, name }) => [no, toLf(fs.readFileSync(path.join(outDir, `${name}.html`), 'utf8')).trimEnd()]));
}

export function main(argv = process.argv.slice(2)) {
  const unknown = argv.filter(option => option !== '--write' && option !== '--check');
  if (unknown.length) stop(`Unknown option ${unknown.join(' ')}. Use --write or --check, or no option.`);
  if (argv.length > 1) stop('Use one of --write and --check, not both.');
  const shown = name => `paper/${OUTPUT_FOLDER}/${name}`;
  // The pins of this script against the Git objects: one line, and a wrong pin is a discrepancy.
  const pinsWrong = () => {
    const pins = checkHistoryPins();
    if (pins.status === 'no_history') { console.log(`PINS       not compared with the Git objects: ${pins.detail}.`); return 0; }
    if (pins.status === 'verified') { console.log(`PINS OK    ${pins.checked} pinned files agree with the Git objects at the commits ${pins.commits.join(', ')}; ${pins.tags.join('; ')}.`); return 0; }
    for (const line of pins.wrong) console.log(`PINS WRONG ${line}.`);
    return pins.wrong.length;
  };
  // The mark of Annex A 8.9 in the paper's text scripts: one line, and a wrong mark is a discrepancy.
  const marksWrong = () => {
    const marks = checkRunMarks();
    if (!marks.wrong.length) { console.log(`MARKS OK   ${marks.marked} runs are marked in the output; in ${TEXT_SCRIPTS.map(name => `paper/${name}`).join(', ')} every marked run carries the mark and no other run does.`); return 0; }
    for (const line of marks.wrong) console.log(`MARKS WRONG paper/${line}.`);
    return marks.wrong.length;
  };
  if (argv[0] === '--check') {
    const rows = check();
    for (const row of rows) console.log(`${row.status.padEnd(10)} ${shown(row.name)}${row.detail ? ': ' + row.detail : ''}`);
    const wrong = rows.filter(row => row.status !== 'MATCH').length + pinsWrong() + marksWrong();
    console.log(`${wrong} ${wrong === 1 ? 'discrepancy' : 'discrepancies'} in ${rows.length} files.`);
    return wrong ? 1 : 0;
  }
  const { files } = build();
  if (argv[0] === '--write') {
    if (pinsWrong()) stop('A pin of this script does not agree with the Git objects. Nothing was written.');
    fs.mkdirSync(outDir, { recursive: true });
    for (const [name, text] of Object.entries(files)) {
      fs.writeFileSync(path.join(outDir, name), text, 'utf8');
      console.log(`WROTE      ${shown(name)} (${Buffer.byteLength(text, 'utf8')} bytes)`);
    }
    console.log(`${Object.keys(files).length} files written.`);
    return 0;
  }
  for (const [name, text] of Object.entries(files)) console.log(`===== ${shown(name)} =====\n${text}`);
  console.log('Nothing was written. Use --write to write these files, or --check to compare them with the saved ones.');
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = main(); }
  catch (e) {
    if (!(e instanceof PinError)) throw e;
    console.error(`\nSTOPPED: ${e.message}\n`);
    process.exitCode = 1;
  }
}
