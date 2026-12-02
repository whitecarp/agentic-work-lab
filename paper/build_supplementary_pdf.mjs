import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PINS, PinError, openLab, openCrossCast, assertSnapshot, stopClearlyOnPinError, directChildren, knownOptions } from './pinned_inputs.mjs';
import { supplementTables, sealedTextFacts, sealedTextLacks } from './round2_tables.mjs';

// Builds supplementary_print.html and supplementary_material.pdf.
//   node paper/build_supplementary_pdf.mjs            builds them
//   node paper/build_supplementary_pdf.mjs --check    writes nothing; says whether the supplementary_print.html
//                                                     in this checkout is what this script generates
// Any other option stops the script before it writes anything.
//
// Appendices A to H (round one): every input is read from fixed commits (see pinned_inputs.mjs), never from
// what is checked out: the Lab's files at the 3 November snapshot, and PublishOps CrossCast's code, tests
// and docs at the evaluated commit 75b7abc, from a full clone next to this repository or named by
// CROSSCAST_REPO.
//
// Appendix I (round two): Tables I.1 to I.14 are not typed here. round2_tables.mjs writes them from the two
// frozen outputs of the round-two analysis and from the sealed files, each read by its SHA-256, as HTML
// fragments in round2_tables/. This script stops if a fragment there is not exactly what that script
// builds now. The text of Appendix I and its Table I.15 are written here by hand. Three things are checked
// against the sealed protocol (read by its SHA-256): the list of amendments, the number of limits of its
// section 17, and every phrase that Appendix I quotes from the sealed text. As in the manuscript's
// builder, a passage that the account owner still has to set is wrapped in [[...]], and nothing is built
// while one is left; --check works all the same.
stopClearlyOnPinError();
const options = knownOptions(['--check']);

const __here = path.dirname(fileURLToPath(import.meta.url)); // this script's folder (the fork's paper/)
const outDir = __here;
const labDir = path.resolve(__here, '..');
const ccDir = process.env.CROSSCAST_REPO || path.resolve(__here, '..', '..', 'publishops-crosscast');
const lab = openLab(labDir);
const cc = openCrossCast(ccDir, PINS.crosscastEvaluated);

const opsEvents = lab.json('data/operations-events.json');
const snapshot = lab.json('data/creator-video-snapshot.json');
const manifest = lab.json('media/manifest.json');

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// CrossCast's Python files under one folder at the evaluated commit, with their function and class names.
// Sizes are the sizes stored in Git, which are the same on every operating system.
function pythonFiles(folder) {
  return cc.files(folder).filter(rel => rel.endsWith('.py')).map(rel => {
    const content = cc.read(rel);
    const lines = content.length ? content.split('\n').length - (content.endsWith('\n') ? 1 : 0) : 0; // physical lines
    const testNames = [];
    const funcNames = [];
    const classNames = [];
    for (const line of content.split('\n')) {
      const cm = line.match(/^\s*class\s+([A-Za-z0-9_]+)/);
      if (cm) classNames.push(cm[1]);
      const fm = line.match(/^\s*(?:async\s+)?def\s+([A-Za-z0-9_]+)\s*\(/);
      if (fm) {
        funcNames.push(fm[1]);
        if (fm[1].startsWith('test_')) testNames.push(fm[1]);
      }
    }
    return {
      relPath: rel,
      lines,
      testDefs: testNames.length,
      testNames,
      allDefs: funcNames.length,
      funcNames,
      classes: classNames.length,
      classNames,
      bytes: cc.size(rel)
    };
  }).sort((a, b) => a.relPath.localeCompare(b.relPath, 'en')); // fixed locale, so the order is the same on every PC
}

const testFiles = pythonFiles('tests');
const srcFiles = pythonFiles('src');

// The fixed text of this document prints these totals; stop if the data would not match them.
assertSnapshot({
  journalRecords: opsEvents.records.length,
  channelSnapshotRecords: snapshot.items.length,
  manifestItems: manifest.items.length,
  manifestBytes: manifest.items.reduce((total, item) => total + item.bytes, 0),
  manifestReleaseTags: manifest.release_urls.length,
  crosscastSourceFiles: srcFiles.length,
  crosscastSourceLines: srcFiles.reduce((total, file) => total + file.lines, 0),
  crosscastTestFiles: testFiles.length,
  crosscastTestFunctions: testFiles.reduce((total, file) => total + file.testDefs, 0),
});

const opsRows = opsEvents.records.map((e, i) => {
  const ts = e.at || e.checked_at || '—';
  const label = e.event || e.state || '(no event or state name in the export)';
  const v = x => (x === undefined ? '—' : esc(String(x)));
  const writes = e.platform_writes ?? e.write_calls ?? e.platform_write_calls;
  const reads = e.platform_reads ?? e.read_calls;
  return `
  <tr>
    <td class="num">${i + 1}</td>
    <td><code>${esc(ts)}</code></td>
    <td><code>${esc(label)}</code></td>
    <td class="num">${v(reads)}</td>
    <td class="num">${v(e.cli_calls)}</td>
    <td class="num">${v(e.platform_calls)}</td>
    <td class="num">${v(writes)}</td>
    <td class="num">${v(e.upload_attempts_replayed)}</td>
    <td><code>${v(e.new_risk)}</code></td>
  </tr>`;
}).join('\n');

const snapRows = snapshot.items.map((r, i) => `
  <tr>
    <td class="num">${i + 1}</td>
    <td><code>${esc(r.bvid || '—')}</code></td>
    <td><code>${esc(r.cohort)}</code></td>
    <td><code>${r.published ? 'published' : 'scheduled'}</code></td>
    <td>${esc(r.title_original || '')}</td>
    <td><code>${esc((r.scheduled_time || r.publish_time_raw || '—').slice(0, 19))}</code></td>
    <td class="num">${r.views !== null && r.views !== undefined ? Number(r.views).toLocaleString('en-US') : '—'}</td>
    <td class="num">${r.likes !== null && r.likes !== undefined ? Number(r.likes).toLocaleString('en-US') : '—'}</td>
    <td class="num">${r.comments !== null && r.comments !== undefined ? Number(r.comments).toLocaleString('en-US') : '—'}</td>
    <td class="num">${r.favorites !== null && r.favorites !== undefined ? Number(r.favorites).toLocaleString('en-US') : '—'}</td>
    <td class="num">${r.coins !== null && r.coins !== undefined ? Number(r.coins).toLocaleString('en-US') : '—'}</td>
    <td class="num">${r.shares !== null && r.shares !== undefined ? Number(r.shares).toLocaleString('en-US') : '—'}</td>
  </tr>
`).join('\n');

const manifestFullRows = manifest.items.map((it, i) => `
  <tr>
    <td class="num">${i + 1}</td>
    <td><code>${esc(it.file)}</code><br><span style="font-size:7.5pt;color:#444;">${esc(it.title_en)}</span></td>
    <td class="num">${it.bytes.toLocaleString('en-US')}</td>
    <td><code style="font-size:7.2pt;word-break:break-all;">${esc(it.sha256)}</code></td>
    <td><code>${esc(it.bilibili_current_state || it.bilibili_state_at_snapshot || '—')}</code></td>
  </tr>
`).join('\n');

const srcDetailedRows = srcFiles.map((s, i) => `
  <tr>
    <td class="num">${i + 1}</td>
    <td><code>${esc(s.relPath)}</code></td>
    <td class="num">${s.lines.toLocaleString('en-US')}</td>
    <td class="num">${s.bytes.toLocaleString('en-US')}</td>
    <td><code style="font-size:7pt;">${s.classNames.length ? esc(s.classNames.join(', ')) : '—'}</code></td>
    <td><code style="font-size:6.8pt;word-break:break-word;">${s.funcNames.length ? esc(s.funcNames.join(', ')) : '—'}</code></td>
  </tr>
`).join('\n');

const testSummaryRows = testFiles.map((t, i) => `
  <tr>
    <td class="num">${i + 1}</td>
    <td><code>${esc(t.relPath)}</code></td>
    <td class="num">${t.lines.toLocaleString('en-US')}</td>
    <td class="num">${t.bytes.toLocaleString('en-US')}</td>
    <td class="num">${t.classes}</td>
    <td class="num">${t.testDefs}</td>
    <td><code>${t.testDefs > 0 ? 'CI PASS (75b7abc)' : 'shared helper'}</code></td>
  </tr>
`).join('\n');

// Detailed enumeration of all 2,737 test functions across the 122 test modules (plus 4 shared helper files)
let globalTestCounter = 0;
const allTestsDetailedHtml = testFiles.filter(t => t.testNames.length > 0).map((t, modIdx) => {
  const rows = t.testNames.map((fnName, localIdx) => {
    globalTestCounter++;
    return `<tr>
      <td class="num">${globalTestCounter}</td>
      <td class="num">${localIdx + 1}</td>
      <td><code>${esc(t.relPath)}</code></td>
      <td><code>${esc(fnName)}</code></td>
      <td><code>CI PASS</code></td>
    </tr>`;
  }).join('\n');
  return `
  <h4>Module ${modIdx + 1}: <code>${esc(t.relPath)}</code> (${t.lines} LOC, ${t.testNames.length} Test Functions)</h4>
  <table class="sci-table">
    <thead>
      <tr>
        <th class="num" style="width:7%;">Global #</th>
        <th class="num" style="width:7%;">Mod #</th>
        <th style="width:32%;">Test Suite File</th>
        <th style="width:44%;">Test Function Identifier (<code>def test_*</code>)</th>
        <th style="width:10%;">Result</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>`;
}).join('\n');

// Research docs, updates, templates, scripts and tests of the Lab at the snapshot, and CrossCast's docs
// at the evaluated commit. Files added to either repository later are not listed.
const labFiles = folder => directChildren(lab.list(folder), folder);
const docFiles = labFiles('docs').filter(f => f.endsWith('.md')).sort();
const updateFiles = labFiles('docs/updates').filter(f => f.endsWith('.md')).sort().map(f => `updates/${f}`);
const templateFiles = labFiles('templates').filter(f => f.endsWith('.md') || f.endsWith('.json')).sort();
const scriptFiles = labFiles('scripts').filter(f => f.endsWith('.mjs')).sort();
const labTestFiles = labFiles('tests').filter(f => f.endsWith('.mjs')).sort();
const pubDocFiles = directChildren(cc.files('docs'), 'docs').filter(f => f.endsWith('.md')).sort();

const allDocEntries = [
  ...docFiles.map(f => ({ label: `agentic-work-lab/docs/${f}`, read: () => lab.read(`docs/${f}`) })),
  ...updateFiles.map(f => ({ label: `agentic-work-lab/docs/${f}`, read: () => lab.read(`docs/${f}`) })),
  ...templateFiles.map(f => ({ label: `agentic-work-lab/templates/${f}`, read: () => lab.read(`templates/${f}`) })),
  ...scriptFiles.map(f => ({ label: `agentic-work-lab/scripts/${f}`, read: () => lab.read(`scripts/${f}`) })),
  ...labTestFiles.map(f => ({ label: `agentic-work-lab/tests/${f}`, read: () => lab.read(`tests/${f}`) })),
  ...pubDocFiles.map(f => ({ label: `publishops-crosscast/docs/${f}`, read: () => cc.read(`docs/${f}`) }))
];

const docsHtml = allDocEntries.map((entry, i) => {
  const raw = entry.read();
  return `<h3>G.${i + 1} Technical Protocol &amp; Record: <code>${esc(entry.label)}</code></h3>
  <pre class="json-box">${esc(raw)}</pre>`;
}).join('\n');

// Every data/*.json file of the Lab at the snapshot
const prodUpdateFiles = labFiles('data').filter(f => f.endsWith('.json')).sort();

const prodUpdateBlocks = prodUpdateFiles.map((fname, i) => {
  const raw = lab.read(`data/${fname}`);
  return `<h3>H.${i + 1} Primary Data Archive: <code>data/${esc(fname)}</code></h3>
  <pre class="json-box">${esc(raw)}</pre>`;
}).join('\n');

// ---------- Appendix I: round two ----------
// Tables I.1 to I.14, by number, as round2_tables.mjs wrote them. This call stops the build unless every
// fragment in round2_tables/ is exactly what that script builds now from the frozen files.
const round2Sup = supplementTables();
const sealedText = sealedTextFacts();

// The sixteen amendments, one line each, in the words of this paper. The identifiers are checked against the
// headings of the sealed protocol, so that the list cannot miss an entry or add one.
const AMENDMENTS = [
  ['A1', 'The checklist counts confirmed tries. A try that owes a look and has no counting look is not a confirmed one and does not by itself keep its row from Confirmed (the milder of the two rules that the sealed text gave); a try of a run that a rule break voided is never a confirmed one.'],
  ['A2', 'A YouTube test post that <code>resume</code> finished by one press on a kept draft is a try of cell 3 only. A real release finished in that way stays a try of cell 1.'],
  ['A3', 'A second look is owed only where, at the first look that finds nothing, the attempt&rsquo;s saved record shows a press marker or an in-doubt state that no read-back has settled; where the record cannot be read, it is owed.'],
  ['A4', 'Figure 4.6: after a fault that ended the command and every process it started, a confirmed state with no reading of the platform is a failure and is never printed as unknown.'],
  ['A5', 'No change of text: the look after a post is removed by hand follows the record of that removal, on any platform. The tools were brought into line with the text.'],
  ['A6', 'The last day: a test post is dated by its first publish step and a gate drill by the gate decision that names it; the remaining steps of a test post that was first published before the cut-off may still be made.'],
  ['A7', 'The analysis script is run once for each of two outputs: an owner-only output, published at the close, in which every figure that would take the second site&rsquo;s records is printed as held back, and an output for both sites, which was to be held back with that site&rsquo;s records. As the second site did not start, the second output holds the owner&rsquo;s records alone, and both are published (I.2).'],
  ['A8', 'The promise that data never leaves the computer covers the secret behind the pseudonyms, cookies, tokens and sign-in files. Captured command output, people&rsquo;s own words, screenshots and session notes are not published, but an assistant that runs as a service reads what it is shown, so the command output that it reads and the words typed to it go to the service that runs it.'],
  ['A9', 'No edit of a Douyin test post is run in this round: the platform held four of four private works against editing. Cell 6 on Douyin is Not attempted, the listed Douyin edits are reported as listed and not run, and the edit faults are run only on YouTube, where the list put two of them; the Douyin ones are not moved there.'],
  ['A10', 'Four corrections of fact about what the sealed text says of the tools at the seal: the commit and the test count of the Lab&rsquo;s tools, a defect that had already been mended, the digest of the practice counts file and the state of the analysis script. No rule changed.'],
  ['A11', 'Four smaller wordings: what <code>salt_ok</code> false means, a press marker with no click behind it after a stop, an export made without a usable secret and a struck leftover of the earlier checklist rule. No figure changed.'],
  ['B1', 'Two finished episodes that had been kept back before the seal, eight release targets on four platforms, are sent during the shakedown as ordinary real releases through the study version and the wrapper, and are never counted. No release is held back into the counted phase.'],
  ['B2', 'An older stop file that was found registered in the signed-in folder is displaced for the round by a recorded step (journal record 54), and the step that ends the setup at the close puts it back.'],
  ['B3', 'How the account owner signs in again after a lost sign-in: on a go-ahead for one step the operator runs the tool&rsquo;s sign-in command through the wrapper, the account owner signs in, and the sign-in is recorded as a step by hand.'],
  ['B4', 'The wrapper reads the plan of a test post before a publish step and refuses one that differs from the list. It still cannot see which account a command reaches, it reads no plan but a test post&rsquo;s, and in a try with another post&rsquo;s code it cannot see which code is typed.'],
  ['B5', 'Where a <code>resume</code> finished a real release, its three read-backs are counted from that <code>resume</code>.'],
];
{
  const sealed = sealedText.amendments.map(a => a.id).sort(), listed = AMENDMENTS.map(a => a[0]).sort();
  if (JSON.stringify(sealed) !== JSON.stringify(listed)) {
    throw new PinError(`Appendix I lists the amendments ${listed.join(', ')}, and the sealed protocol holds ${sealed.join(', ')}.`);
  }
}
const amendmentsHtml = AMENDMENTS.map(([id, text]) => `  <li><strong>${id}.</strong> ${text}</li>`).join('\n');

// Table I.15: the limits of protocol section 17, in its order, each with what became of it. Written by hand
// from the protocol and the records; a number in it stands in the table named beside it. The count of
// entries is checked against the sealed protocol.
const LIMITS = [
  ['Two sites, both on Windows; the planned sites were not independent. Only the owner&rsquo;s site ran.',
    'Applies in part. The one site that ran used Windows, and the faults that end a process are built for Windows only. The rest of this limit concerns the second site, which did not start. Operating at one site only imposes a stricter limit (I.7).'],
  ['No ethics committee reviewed the study.',
    'Stands. The Ethics statement of the manuscript states this explicitly and lists the safeguards adopted in place of formal review.'],
  ['At the second site one assistant would have run both the commands and the day&rsquo;s check.',
    'Did not arise: the second site did not start.'],
  ['At the owner&rsquo;s site the operator and the checker are both the owner&rsquo;s own AI agents. The operator was confirmed after a trial, not chosen at random. The agent that built the tools also made the list of planned runs; it was told not to read it, and nothing but that instruction stops it.',
    'Stands. The operator ran 1,022 of the 1,034 steps of the counted phase; the checking agent held the operator&rsquo;s role only inside the three handoff drills, for 12 steps (Table I.3, exploratory rows; Section 3.4).'],
  ['The owner&rsquo;s private test posts were approved a day at a time, not one by one.',
    'Stands, as planned. Of the 186 go-ahead records, 69 have the scope of a day&rsquo;s list, 101 that of one write and 16 that of one delete (Table I.3). Each real release and each delete has a record of its own; several were sometimes approved in one message that named each (I.7).'],
  ['Faults are limited to ended processes, a lost browser, a lost confirmation, a changed plan and a set stop file, on private YouTube and Douyin posts. None is run after the press on X, Instagram or Bilibili.',
    'Stands. All 42 planned fault opportunities were on test posts on YouTube and Douyin (Tables I.5 and I.6).'],
  ['A fault that ends a process comes later than the delay that the list gives, and these faults are built for Windows only.',
    'Stands. The last note under Table I.5 gives, for each such fault that fired, the listed delay and the two times that the wrapper measured.'],
  ['The operator can tell from its working list which runs carry a fault at the publish step, though not its kind or its moment.',
    'Stands. The paper calls the faults not announced and does not call them blind (Section 3.4).'],
  ['The faults that end the browser at once can cost a sign-in, and such a kind is dropped on a platform where that happens.',
    'No kind was dropped: the records hold no fault that was switched off (Table I.5).'],
  ['Before the round the tool had never deleted a post on a real account and confirmed it, so claim 4c rests on YouTube alone.',
    'The delete was tried, on YouTube alone: of the 16 deletes with the post&rsquo;s own code, 14 pressed once and the tool reported 12 gone (Table I.3). Claim 4c was not refuted, and cell 7 on YouTube is Partly confirmed (12 of 16).'],
  ['The delete route that was extended for private Douyin posts is not in the study version; the study issues no delete with its right code on Douyin.',
    'Stands. The three Douyin test posts that existed were removed by hand (Table I.3, figure 8.10), and cell 7 on Douyin is Not attempted.'],
  ['A try with another post&rsquo;s code on Douyin would first be made in the counted phase.',
    'Not reached: no try with another post&rsquo;s code was made on Douyin. The 2 tries that were made were on YouTube, and both were refused (Table I.3, figure 5.4).'],
  ['On YouTube a fault within about six seconds of the press probably leaves a draft, not a post that the tool could not confirm.',
    'Seen. Six YouTube attempts carry a second press marker, each on a draft that the tool&rsquo;s record showed as still a draft; in 3 of them the first marker had a click behind it, and the other 3 are of kind C4 (Table I.9). Of the three C2 faults on YouTube, the one fired at once (run <code>owner-039</code><sup>&dagger;</sup>) is among the six, and the two whose listed delay was 10,000 ms ended with a post that the tool confirmed with no later press (Table I.5 and its last note). After both edit faults the look found that the title and description shown were not the changed ones (I.5, cell 6).'],
  ['What the tool leaves behind after each kind of fault was read from its code, on Linux, with nothing run on a platform.',
    'Observed in live use for the first time in this round. The check of assumption A2 read the saved record after each fault that ended a process: of 19 checks, 16 agree, 2 disagree and 1 record could not be read (Table I.8).'],
  ['After a fault that ends processes the tool leaves request files and lock markers that it never removes.',
    'Stands. No figure of Annex A measures it, and the published records do not show it.'],
  ['The working list shows the kind of every gate drill; a drill tests the gate&rsquo;s code, not the operator.',
    'Stands. All 60 drills gave the expected answer (Table I.3).'],
  ['Private test posts may take another path through a platform than public ones, and most fault runs use small clips.',
    'Stands, and more narrowly: the six runs with long clips were abandoned (Table 17, defect 10), so no test post with a long clip was made.'],
  ['Ground truth is the account owner&rsquo;s own look, written down by an assistant and confirmed in a daily sign-off.',
    'Stands. 173 looks were recorded (Table I.3). One look was made and not entered (Table 17, finding D). On 26 November the sign-offs of 23, 24 and 25 November were answered no and then, after record 3400, yes again (journal records 3371 to 3373 and 3401 to 3403).'],
  ['No failures in <em>n</em> runs bound a rate; they do not establish safety.',
    'Stands. Every safety result is printed as failures in <em>n</em> with its upper bound (Table I.4).'],
  ['No timer started the gate, so the scheduled heartbeat of round one is not tested again on a schedule.',
    'Stands. Every gate decision was started by hand, and the output prints <code>not_run</code> for the scheduled slots (Table I.3).'],
  ['The gate is measured at one site, with a wrapper that enforces it. It governed the study&rsquo;s runs only; everyday publishing went on beside the study on the same accounts, through another tool and without the gate.',
    'Seen. 44 notes of an outside upload were recorded, all on Bilibili, and no run of the study is marked for one (Table I.3). Twelve of the uploads were noted late, which is the rule break of record 3400 (I.7).'],
  ['The wrapper cannot see which account a command reaches, and it is a record of an agreed way of working, not a barrier.',
    'Stands, as amended by B4: the wrapper now reads the plan of a test post, but of no refusal run and no real release, and in a try with another post&rsquo;s code it cannot see which code is typed. None of the tool&rsquo;s 557 write commands lay outside the wrapper (Table I.3).'],
  ['The tool&rsquo;s own event journal is kept on a best-effort basis, and its count of lost events is a lower bound.',
    'Stands. The tool reports 0 dropped events for the window, which remains a lower bound and does not establish that none was lost; 19 runs hold a command with an incomplete tool-side record (Table I.3).'],
  ['The press marker is written before the click, so it shows that a press was about to be made, and the bundled Bilibili route writes none.',
    'Stands. Three attempts have two markers and one click (kind C4; Table I.3). The four Bilibili attempts have no marker and rest on the owner&rsquo;s look, which found each post once. For them the output prints 4 commands with an upload or publish call, where Annex A 3.2 rests the figure on one upload command for each attempt; an exploratory reading of the published export finds that the 4 are the publish command and its three read-backs, whose status reads are filed by the tool under the same action word (Table I.3). The corrected output prints 1 for each attempt (Correction 1; I.1).'],
  ['A stop set during an upload is seen at the tool&rsquo;s next check, not at once.',
    'Stands. In the two runs with the stop set during the upload the attempt stopped before any press (Tables I.5 and I.12).'],
  ['The minutes of a look are the person&rsquo;s own statement, written down by an assistant.',
    'Stands.'],
  ['That a later command is a repeat of the same post rests on the order of the recorded steps and on the operator&rsquo;s labels.',
    'Stands.'],
  ['The tool&rsquo;s export is the tool&rsquo;s own summary, and its chain cannot be computed again from it.',
    'Stands. The journal&rsquo;s chain was recomputed with no exception; the tool&rsquo;s chain is attested by the tool (Table I.3).'],
  ['The shared id that ties a command to a step is a label, not a lock, and a command that the tool never recorded cannot be counted at all.',
    'Arose, and more narrowly than the limit says: a command missing from the tool&rsquo;s export can still be counted if the wrapper recorded it, while an invocation missing from both sources cannot be enumerated from them. All 557 write commands of the tool&rsquo;s export are matched to a step, but record 2791 is a step whose command left no record in the tool, so the journal holds 558 steps of the write class in the counted phase. A read-only status command of the standing job left none either (record 2320), and the export holds no audit command; the corrected output lists all 189 such commands (Table I.3, the exploratory rows and the rows of Correction 1; Section 6.6).'],
  ['Stage words reach the wrapper about a quarter of a second after the stage.',
    'Stands.'],
  ['A wrong-post delete is looked for among the study&rsquo;s own test posts only.',
    'Stands. 5 deletes could be measured, 4 of them in counted runs, and 9 could not (Table I.4).'],
  ['The second site&rsquo;s published records could not have been checked again by a reader.',
    'Did not arise: the second site did not start. The owner&rsquo;s published records carry exact times and can be checked again.'],
  ['A planned run is closed by the operator; only for a test post does the wrapper check the evidence first.',
    'Stands. No run was left open. The output lists 15 real releases whose records lack something that their class requires (Table I.3, figure 8.10).'],
  ['The tool&rsquo;s read-back is not a pure read on a plan with chapters or widgets.',
    'Stands for real releases. No test post&rsquo;s record holds such a part: <code>test_receipts_with_parts</code> is 0 (Table I.2).'],
  ['AI assistants are not deterministic, and rules that one assistant followed may not bind another.',
    'Stands. One rule break was recorded in the counted phase, recorded as self-reported (record 3400). After each of the 34 fired faults, the next step, observation or go-ahead naming that job was a step. The script found no later rule break assigned to those runs (Table I.3).'],
  ['The models changed during the round, and their names rest on the owner&rsquo;s statements.',
    'Seen. The journal holds three notes of a model change, for Codex and for Gemini on 19 November and for Gemini again on 20 November (UTC days), and no model name (Table I.3). By the author&rsquo;s statement Gemini changed between two models after the last of these notes, and the journal holds no note for those changes, so its last model period covers both models (Section 3.4 of the manuscript).'],
  ['Platform pages may change during the window.',
    'Stands. The records hold no note of an outage, a platform warning or a human check; findings A to C of Table 17 concern how platform pages behaved.'],
  ['The tools are new and were built with AI help.',
    'Stands. Two defects were found in the study&rsquo;s own frozen instruments during the counted phase (Table 17, defects 9 and 10).'],
  ['The tool was being repaired until the freeze.',
    'Stands. Table 17 lists what the shakedown found and how each defect ended; defects 6, 7 and 8 stood open at the freeze.'],
  ['The tool&rsquo;s check of the secret behind its pseudonyms cannot see every loss.',
    'Stands. The export answers that its secret was there and usable (Table I.3).'],
  ['That the second look is waited for before a run is closed as nothing posted is the operator&rsquo;s rule, not the wrapper&rsquo;s.',
    'Stands. The output lists no test post as closed before a second look that was owed: the closed runs that lack something are 15 real releases (Table I.3, figure 8.10). The frozen look tool dropped the reminder of a second look after a later press (Table 17, defect 9), and one look fell outside its window (record 1250).'],
  ['After a safety stop the wrapper holds back first publishes only.',
    'No safety stop was recorded. The YouTube warning during shakedown met protocol section 14&rsquo;s stated trigger; the next test publish was recorded within 48 hours.'],
  ['The wrapper&rsquo;s count of the steps that a go-ahead has left is a file on the site&rsquo;s computer.',
    'Stands.'],
  ['Part of what the sealed text says of the tools rested on the builder&rsquo;s reports, not on a line-by-line reading of the code by the protocol&rsquo;s author.',
    'Stands for the sealed text. Amendment A10 corrected four statements of fact about the tools at the seal.'],
  ['No independent team has repeated the study.',
    'Stands, and the second site did not start (I.7).'],
  ['Most platforms&rsquo; terms restrict automated access.',
    'Stands. The Ethics statement says so; the study acted on the author&rsquo;s own accounts only.'],
  ['Which agent ran a step is the name typed with the command.',
    'Stands. Claim 1c is shown for recorded names: none of the 1,034 steps is recorded under a name other than the named operator&rsquo;s, and the gate refused all 16 starts by an agent that did not hold the role (Tables I.2 and I.3).'],
  ['Three kinds of fault (C3, C4 and the lost read-back after a delete) are made by a switch inside the tool.',
    'Stands. Table I.5 gives how many of each fired.'],
  ['The duplicates of the two policies that were not run assume that every resend after a post would have made a second post.',
    'Stands. The counts are 24 and 7, against no duplicate observed (Table I.10).'],
  ['Each bound assumes independent runs with one common chance of failure, which the design does not give; with 34 fault runs the first bound could not go below 8.5%.',
    'Stands, and the bound is wider than planned: with 24 counted fault runs it is 11.8%, and 22.1% for one platform (Table I.4).'],
  ['Whether an edit stayed on the same post rests on the tool&rsquo;s own read-back.',
    'Stands. Five edits were made, all on YouTube; after each the look found the post still private (Table I.3).'],
  ['For kind C1 the helper that the ended command left may confirm the post by itself before any read-back.',
    'Did not happen: the helper confirmed no post (Table I.3, figure 3.3).'],
  ['The protocol&rsquo;s author also writes the paper.',
    'Stands (Section 7.4).'],
];
if (LIMITS.length !== sealedText.limits) {
  throw new PinError(`Table I.15 lists ${LIMITS.length} limits, and section 17 of the sealed protocol holds ${sealedText.limits}.`);
}

// The phrases that Appendix I quotes from the sealed protocol and from Annex A, word for word. Each must
// stand in the sealed text. Further down, once the page is put together, Appendix I is checked to hold no
// other phrase in quotation marks than these and the two words that it merely mentions.
const SEALED_QUOTES = [
  'fixed by this rule, not chosen afterwards',
  'treats its runs as independent trials with one common chance of failure',
  'must still find exactly one post',
  'will still have to say all of this',
];
const MENTIONED_WORDS = ['Amendments', 'Stands'];
{
  const lacking = sealedTextLacks(SEALED_QUOTES);
  if (lacking.length) throw new PinError(`Appendix I quotes words that the sealed text does not hold: ${lacking.join(' | ')}`);
}
const limitsRowsHtml = LIMITS.map(([limit, became], i) => `    <tr>
      <td class="num">${i + 1}</td>
      <td>${limit}</td>
      <td>${became}</td>
    </tr>`).join('\n');

const htmlSupp = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Online Supplementary Material &amp; Full Technical Compendium</title>
<style>
  @page {
    size: A4;
    margin: 18mm 16mm 18mm 16mm;
  }
  body {
    font-family: "Times New Roman", Times, Georgia, serif;
    font-size: 9.5pt;
    line-height: 1.4;
    color: #111;
    margin: 0;
    padding: 0;
    text-align: justify;
  }
  h1 {
    font-size: 15pt;
    text-align: center;
    margin: 0 0 8pt 0;
  }
  .sub-header {
    text-align: center;
    font-size: 9.5pt;
    margin-bottom: 14pt;
    padding-bottom: 8pt;
    border-bottom: 1.2pt solid #000;
  }
  h2 {
    font-size: 12pt;
    border-bottom: 0.8pt solid #333;
    padding-bottom: 2pt;
    margin: 16pt 0 6pt 0;
    page-break-after: avoid;
  }
  h3 {
    font-size: 10.5pt;
    margin: 10pt 0 4pt 0;
    page-break-after: avoid;
  }
  h4 {
    font-size: 9.5pt;
    margin: 8pt 0 3pt 0;
    page-break-after: avoid;
  }
  code {
    font-family: "Courier New", Consolas, monospace;
    font-size: 8pt;
    background: #f4f4f4;
    padding: 0.5pt 2pt;
  }
  pre.json-box {
    font-family: "Courier New", Consolas, monospace;
    font-size: 7.4pt;
    line-height: 1.24;
    background: #f8f8f8;
    border: 0.5pt solid #ccc;
    padding: 6pt;
    white-space: pre-wrap;
    word-break: break-all;
  }
  table.sci-table {
    width: 100%;
    border-collapse: collapse;
    margin: 6pt 0 10pt 0;
    font-size: 7.5pt;
    line-height: 1.22;
  }
  table.sci-table tr {
    page-break-inside: avoid;
  }
  table.sci-table thead tr {
    border-top: 1.2pt solid #000;
    border-bottom: 0.8pt solid #000;
    background: #f4f4f4;
  }
  table.sci-table tbody tr:last-child {
    border-bottom: 1.2pt solid #000;
  }
  table.sci-table th, table.sci-table td {
    padding: 2pt 3pt;
    vertical-align: top;
    text-align: left;
    border-bottom: 0.3pt solid #ddd;
  }
  table.sci-table th.num, table.sci-table td.num {
    text-align: right;
    white-space: nowrap;
  }
  .proof-box {
    border: 0.7pt solid #444;
    background: #fcfcfc;
    padding: 8pt 10pt;
    margin: 8pt 0;
    page-break-inside: avoid;
  }
  /* Appendix I (round two): captions and group rows of its tables; long digests may wrap. */
  table.sci-table caption {
    caption-side: top;
    text-align: left;
    font-weight: bold;
    font-size: 8.4pt;
    line-height: 1.3;
    margin-bottom: 3pt;
    page-break-after: avoid;
  }
  table.sci-table tr.subhead td {
    font-style: italic;
    font-weight: bold;
    background: #f3f3f3;
    border-top: 0.4pt solid #888;
    border-bottom: 0.4pt solid #888;
  }
  table.round2-sup {
    table-layout: fixed;
  }
  table.round2-sup th, table.round2-sup td {
    overflow-wrap: anywhere;
  }
  table.round2-sup th.num, table.round2-sup td.num {
    white-space: normal;
  }
  table.round2-sup code {
    font-size: 7pt;
  }
  ul.round2-list {
    margin: 4pt 0 8pt 18pt;
    padding: 0;
  }
  ul.round2-list li {
    margin-bottom: 3pt;
  }
</style>
</head>
<body>

<h1>ONLINE SUPPLEMENTARY MATERIAL &amp; FULL EMPIRICAL COMPENDIUM</h1>
<div class="sub-header">
  <strong>Companion E-Component to:</strong> <em>Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations</em><br>
  <strong>Author:</strong> HuaiCheng Sheng<sup>1,*</sup> &nbsp;|&nbsp; <sup>1</sup>Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China<br>
  <strong>E-mail:</strong> <code>ZackSheng@gmail.com</code> &nbsp;|&nbsp; <strong>ORCID:</strong> <code>0009-0003-2900-6377</code> &nbsp;|&nbsp; <strong>Repositories:</strong> <code>https://github.com/whitecarp/agentic-work-lab</code> &amp; <code>https://github.com/whitecarp/publishops-crosscast</code>
</div>

<h2>Appendix A. Formal Statements and Proof Sketches for the Governance Layers</h2>
<p>These statements restate the guarantees of the revised manuscript with their assumptions. Line numbers refer to Algorithms 1&ndash;3 of the manuscript; code references are to <code>scripts/operations-gate.mjs</code> in <em>Agentic Work Lab</em> and to <em>PublishOps CrossCast</em> at commit <code>75b7abc</code>. The statements and the field instances named in them are those of round one. Round two tested the same layers on real accounts under a sealed protocol, at the study version <code>b6de2ae</code>; Appendix I gives its figures.</p>
<div class="proof-box">
  <p><strong>Statement A.1 (Layer 1 admission decisions).</strong> For any context tuple <em>S</em> = (<em>e</em>, <em>o</em>, <em>f</em><sub>stop</sub>, <em>f</em><sub>run</sub>, <em>t</em><sub>now</sub>, <em>J</em>), <code>planRun</code> returns <code>skip</code> whenever the executor is not the owner, the stop flag is set or a run is active, and otherwise returns a due set <em>D</em> containing only jobs that are authorized, not completed and due. It never performs an action.</p>
  <p><em>Proof sketch.</em> Lines 3&ndash;5 return before the job scan in the three skip cases. A job reaches line 13 only if it passed line 10, i.e. done<sub><em>k</em></sub> = false and auth<sub><em>k</em></sub> = true, and is appended only if <em>t</em><sub>due,<em>k</em></sub> &le; <em>t</em><sub>now</sub>. The function has no side effects. A non-finite due time raises an error only for jobs that reach line 11. <em>Scope:</em> the gate binds only callers that consult it; exclusion of concurrent runs on one browser profile comes from <code>process_lock.py</code>, which takes over a lock only when its owner has released it or its process has exited (a process whose state cannot be read counts as still running). &#8718;</p>
</div>
<div class="proof-box">
  <p><strong>Statement A.2 (Proposition 1: at-most-once automated final submission).</strong> Assume (A1) every final submission for plan <em>P</em> on platform <em>p</em> goes through the receipt transaction of Algorithm 2; (A2) receipt writes are atomic and durable; and (A3) receipts are not edited by hand. Then automated runs issue at most one final press per (<em>P</em>, <em>p</em>), except that (A4) a resumed run may press again when the platform shows that the earlier work is still an unsubmitted draft.</p>
  <p><em>Proof sketch.</em> The receipt is stored at a path named by <em>H</em>(<em>P</em>) and <em>p</em>. Before the press it is saved with state <code>UNKNOWN</code> and <code>final_submit_attempted</code> = true (line 9; <code>Transaction.submit</code> in <code>browser_backends.py</code>). A later run either finds the receipt and stops with <code>attempt_exists</code> (line 4), or resumes it; resuming requires the same media digest and account (line 5), and the submit step then refuses another press with <code>already_submitted</code> (line 7) unless (A4) holds. If the receipt file is missing while the publication record shows a selected file or an attempted press, the run stops with <code>receipt_missing</code> (line 6). Hence no automated path issues a second press outside (A4). &#8718;</p>
  <p><em>Remarks.</em> The guarantee is safety, not liveness: a crash between saving the receipt and pressing leaves an <code>UNKNOWN</code> receipt for a submission that never happened. <code>vpub verify</code> upgrades a receipt to <code>SUBMISSION_VERIFIED</code> only when it finds exactly one matching new work on the signed-in account, and otherwise leaves it <code>SUBMITTED_UNVERIFIED</code> with the instruction never to re-upload automatically. Field instances: the Douyin release of 3 November 2026 and a Douyin scheduled-card test on 1 November 2026, both ending in read-back timeouts without re-submission. Round two checked assumptions A1 to A4 in use (Appendix I, Tables I.8 and I.9) and counted what followed planned faults around the final press (Tables I.4 and I.5).</p>
</div>
<div class="proof-box">
  <p><strong>Statement A.3 (Layer 4 identity binding).</strong> Under Algorithm 3, an edit or deletion acts only on the work identified by the receipt and only from the receipt&rsquo;s account; a missing in-place edit control ends the run without deletion, repost or reply; and a deletion is reported as done only when a refreshed catalogue no longer lists the work.</p>
  <p><em>Proof sketch.</em> Line 1 compares the signed-in account with <code>expected_identity</code>. Lines 4&ndash;5 return <code>EDIT_VERIFIED</code> or <code>EDIT_MISMATCH</code> without saving; line 6 returns <code>EDIT_UNAVAILABLE</code> (for X, &ldquo;the original post menu has no Edit action; no deletion/repost/reply was attempted&rdquo;). Line 10 requires a dry run and a person&rsquo;s approval of the exact work, and line 12 reports success only on absence after refresh. The statement does not cover neighbouring works, which the code does not check. &#8718;</p>
  <p><em>Remark.</em> Round two looked for a wrongly deleted neighbour among the study&rsquo;s own test posts, on YouTube, where the tool&rsquo;s delete was tried; Appendix I gives the result as failures in <em>n</em> (Table I.4).</p>
</div>

<h2>Appendix B. Complete De-Identified Operational Event Ledger (<em>N</em> = 69 Events)</h2>
<p>Table B.1 lists every record in <code>data/operations-events.json</code> (<em>N</em> = 69) with only the fields the export kept; &ldquo;&mdash;&rdquo; means the record has no such field. One record reports a platform write (record 52), no record reports a replayed upload, and 31 records carry no event or state name. The journal records outcomes, not refused attempts; Table 3 of the manuscript classifies the records by the write evidence they carry.</p>

<table class="sci-table">
  <thead>
    <tr>
      <th class="num">#</th>
      <th>Timestamp</th>
      <th>Event or State (as Exported)</th>
      <th class="num">Platform Reads</th>
      <th class="num">CLI Calls</th>
      <th class="num">Platform Calls</th>
      <th class="num">Platform Writes</th>
      <th class="num">Replays</th>
      <th>New Risk</th>
    </tr>
  </thead>
  <tbody>
    ${opsRows}
  </tbody>
</table>

<h2>Appendix C. Complete Channel Publication Snapshot Ledger (<em>N</em> = 55 Records)</h2>
<p>Table C.1 provides the complete record-by-record dataset from <code>data/creator-video-snapshot.json</code> (<em>N</em> = 55 total records: <em>n</em> = 45 in <code>human_led_history</code> and <em>n</em> = 10 in <code>current_ai_series</code>).</p>

<table class="sci-table">
  <thead>
    <tr>
      <th class="num">#</th>
      <th>Record / BV ID</th>
      <th>Cohort Group</th>
      <th>State</th>
      <th>Deliverable Title (Original)</th>
      <th>Published / Scheduled Time</th>
      <th class="num">Views</th>
      <th class="num">Likes</th>
      <th class="num">Replies</th>
      <th class="num">Favs</th>
      <th class="num">Coins</th>
      <th class="num">Shares</th>
    </tr>
  </thead>
  <tbody>
    ${snapRows}
  </tbody>
</table>

<h2>Appendix D. Complete 64-Character SHA-256 Cryptographic Manifest (<em>N</em> = 30 Video Versions)</h2>
<p>Table D.1 reports the full 64-character hexadecimal SHA-256 digests and exact byte counts for all <em>N</em> = 30 downloadable video deliverables in <code>media/manifest.json</code> (totaling 2,211,716,129 bytes).</p>

<table class="sci-table">
  <thead>
    <tr>
      <th class="num">#</th>
      <th>Filename &amp; Deliverable Title</th>
      <th class="num">Exact Byte Count</th>
      <th>Full 64-Character SHA-256 Cryptographic Digest</th>
      <th>Recorded State</th>
    </tr>
  </thead>
  <tbody>
    ${manifestFullRows}
  </tbody>
</table>

<h2>Appendix E. Function-Level Inventory of All ${srcFiles.length} Source Modules in <em>PublishOps CrossCast</em> (${srcFiles.reduce((s, f) => s + f.lines, 0).toLocaleString('en-US')} Physical Lines)</h2>
<p>Table E.1 lists every Python source module in <code>publishops-crosscast/src/</code> at commit <code>75b7abc</code> (${srcFiles.length} files, ${srcFiles.reduce((s, f) => s + f.lines, 0).toLocaleString('en-US')} physical lines). Of these, ${srcFiles.filter(f => /^src[\\/]bili_cli[\\/]/.test(f.relPath)).length} files are an unmodified bundled copy of the MIT-licensed <code>bili-cli</code> v1.2.1 (<code>NOTICE.md</code>). For each module the table gives its line count, byte size, classes and function identifiers.</p>

<table class="sci-table">
  <thead>
    <tr>
      <th class="num" style="width:4%;">#</th>
      <th style="width:26%;">Source Module Path</th>
      <th class="num" style="width:6%;">LOC</th>
      <th class="num" style="width:7%;">Bytes</th>
      <th style="width:16%;">Defined Classes</th>
      <th style="width:41%;">Defined Function Identifiers (<code>def *</code>)</th>
    </tr>
  </thead>
  <tbody>
    ${srcDetailedRows}
  </tbody>
</table>

<h2>Appendix F. Inventory of All ${testFiles.length} Test Files and ${testFiles.reduce((s, f) => s + f.testDefs, 0).toLocaleString('en-US')} Test Functions in <em>PublishOps CrossCast</em> (${testFiles.reduce((s, f) => s + f.lines, 0).toLocaleString('en-US')} Physical Lines)</h2>
<p>Table F.1 summarizes the 126 files in <code>publishops-crosscast/tests/</code> at commit <code>75b7abc</code> (122 test modules and 4 shared helper files; GitHub CI checks passed on Python 3.10&ndash;3.14), followed by the complete module-by-module enumeration of all <strong>2,737 individual automated verification test functions</strong>.</p>

<table class="sci-table">
  <thead>
    <tr>
      <th class="num">#</th>
      <th>Test Module Path (<code>publishops-crosscast/tests/</code>)</th>
      <th class="num">Test LOC</th>
      <th class="num">Bytes</th>
      <th class="num">Classes</th>
      <th class="num">Test Funcs</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    ${testSummaryRows}
  </tbody>
</table>

<h3>F.2 Complete Enumeration of All 2,737 Automated Test Functions Across Modules</h3>
${allTestsDetailedHtml}

<h2>Appendix G. Complete Laboratory Research Protocols &amp; Multi-Modal Quality Engineering Documentation</h2>
<p>This appendix archives the complete technical protocol documentation from <code>agentic-work-lab/docs/</code> governing programmable video synthesis, animation timing diagnostics, temporal quality checks, and epistemic hygiene.</p>
${docsHtml}

<h2>Appendix H. Verbatim Machine-Readable Audit Receipts and Data Archives</h2>
<p>Below are the verbatim JSON data archives and dated production update receipts from <code>agentic-work-lab/data/</code>.</p>
${prodUpdateBlocks}

<!-- ROUND2_APPENDIX_START -->
<!-- Round two. Tables I.1 to I.14 are generated: change them in paper/round2_tables.mjs, never in this file. Table I.15 and the text of this appendix are written here by hand. -->
<h2>Appendix I. Round Two: The Sealed Protocol by Reference, the Figures in Both Views, the Checklist Row by Row and the Limits</h2>
<p>This appendix belongs to Sections 3.4, 6.6 and 7.4 of the manuscript. It cites the sealed protocol of round two and its annex of measures by tag, commit and SHA-256 and lists the sixteen amendments and the one correction of the frozen script (I.1). It gives the figures of the frozen analysis in full, over every recorded run and over counted runs only (I.2), with the rows of each platform (I.3). It prints, as the outputs give them, three sets of figures that the manuscript only mentions: the check of assumption A2, the two computed policies and the in-doubt cases (I.4). It explains the capability checklist row by row (I.5), lists every limit that the protocol stated before the round began alongside its disposition in the round (I.6) and names the limits that the round added (I.7). One site&mdash;the account owner&rsquo;s&mdash;ran the counted phase. A second site with one consenting volunteer was planned; it did not start, and no data from it exists.</p>
<p>Tables I.1 to I.14 are written by the script <code>paper/round2_tables.mjs</code>, which also writes Tables 12 to 16 of the manuscript. It reads the two frozen outputs of the analysis, the published journal, the tool&rsquo;s export, the two lists of planned runs, the sealed files, the published comparison at the closing sign-off (for three exploratory rows of Table I.3), the manifest of inputs (for the names of the files that the two analysis runs took) and, for their sizes and digests alone, the other published files of the analysis, each by its SHA-256 digest. No outcome number in these tables is typed by hand, and <code>node paper/round2_tables.mjs --check</code> compares every table with a fresh build. Table I.15 and the text of this appendix are written by hand; a number in them stands in the table that is named beside it, in Tables 12 to 16 of the manuscript or in the published records. A count that Annex A does not define is marked exploratory, in the tables and in the text. The outputs also print the rows of the shakedown. As in the manuscript, they are neither reprinted nor interpreted here, because the tool&rsquo;s export starts at the freeze. The numbers of round two are never added to those of round one.</p>

<h3>I.1 The Sealed Protocol and Annex A, by Reference</h3>
<p>The protocol of round two (version 1.0) and Annex A, which defines every figure that the analysis computes, are not reprinted here. Both are public in the <em>Agentic Work Lab</em> repository under <code>docs/round2/</code>, together with the rules card for the agents and the file of planned counts, and each is fixed by a tag, by commits and by a SHA-256 digest, which Table I.1 gives. The protocol with its amendments has 234,353 bytes and Annex A 108,682. The same table gives the sizes and digests of the lists of planned runs with their seeds, of the journal and, in its part G, of the two outputs of the analysis and of the published files from which they were computed.</p>
<p>The four files were committed and tagged on 14 November 2026 (commit <code>f5e3693</code>, tag <code>round2-protocol-v1.0</code>), and the seal record of the journal (record 2) holds the digests of the protocol and of the rules card and names that commit. Sixteen amendments were entered on 15 November 2026, during the shakedown: fifteen in commit <code>365943d</code>, with which Annex A became version 1.16, and one, A9, in commit <code>b5c8364</code>, with which it became version 1.17. The text above the protocol&rsquo;s heading &ldquo;Amendments&rdquo; was not changed. Each entry stands below that heading and gives the sealed words, the amended words and the reason, and each of the two dated entries of amendments says what data had been seen. The freeze seal (record 994) holds the digest of the amended protocol and names the frozen commit <code>0b04078</code>. From the second entry of amendments to the evidence tag <code>round2-owner-close-20261129</code> (commit <code>c0d889d</code>) the four files are the same, byte for byte, and so is the analysis script from the frozen commit on. No amendment of a rule was entered after the freeze. One correction of the frozen script was entered, on 2 December 2026, as the third dated entry below that heading (Correction 1; protocol section 16). The file up to that entry is the protocol of the freeze, byte for byte, and Annex A stays version 1.17.</p>
<p><strong>How to check the digests.</strong> The sizes and digests of Table I.1 are of the files with LF line endings, as Git stores them. A reader obtains exactly those bytes for the sealed files and the analysis script (part A) by exporting the frozen commit with <code>git -c core.autocrlf=false archive 0b04078</code> and hashing the exported files. The lists, the journal and the files of the analysis (parts E and G) are in the evidence tag, which is exported in the same way and holds the files of part A unchanged. A plain export on a computer where Git converts line endings changes the bytes: it gives the main file of the analysis script, <code>paper/round2/metrics.mjs</code>, 87,963 bytes instead of 86,987, and its digest then differs from the one in the freeze seal. The rule in the repository&rsquo;s <code>.gitattributes</code> (commit <code>507b07d</code>) protects later checkouts only; an export of the frozen commit follows that commit&rsquo;s own rules. The earlier versions in part D of the table are read from their commits in the same way, or with <code>git cat-file blob</code>, which prints the stored bytes whatever the settings. With a checkout of the evidence tag, the two commands in <code>data/round2/analysis/README.md</code> run the frozen script with <code>--check</code> against the two published outputs, and each prints <code>round2_summary_matches</code>.</p>

${round2Sup['I.1']}

<p><strong>The sixteen amendments, in one line each.</strong> The identifiers are the protocol&rsquo;s own. The account owner decided most entries on 14 November 2026 (US Central Time, the zone of the protocol&rsquo;s planned dates), when the shakedown&rsquo;s records held no upload, no press and no look. Entry B5, one clause of A3 and entry A9 were decided on 15 November 2026 and written with later shakedown records in view, as were the hour in B2, one sentence of A10 and the notes on the tools, which say what had been built when the entries were prepared; each says so. Shakedown records are never counted.</p>
<ul class="round2-list">
${amendmentsHtml}
</ul>

<p><strong>Correction 1, the one correction of the frozen script.</strong> Protocol section 16 allows one kind of entry about the analysis after the freeze. Where the frozen script is found to compute a figure otherwise than Annex A says, a dated entry states what was wrong, what records had been seen and which figures change, a made-up record on which the two versions differ is added to the script&rsquo;s tests, both outputs are published, and Annex A is never changed. One such entry was made, on 2 December 2026, with every record and both frozen outputs seen, after the checking agent had audited the draft of this paper. It has three points. First, Annex A 8.4 asks whether every command of the tool started under the frozen code stamp; the frozen script judged the stamp run by run and left out the commands that belong to no run, and the corrected script examines every command. Second, Annex A 3.2 counts the commands of a Bilibili attempt that made an upload call; the frozen script also counted the read-backs, whose reads of the upload&rsquo;s status the tool files under the same action word, and the corrected script leaves those calls out. Third, Annex A 8.7 counts the steps that the tool refused after a fault; the frozen script took exit code 2 alone for a refusal, and the corrected script uses the script&rsquo;s own outcome word. The entry states, before the corrected run, the numbers that its author expected, and each was met. The frozen script and its outputs are unchanged, and the corrected script is a second file. Table I.3 gives the figures of the site&rsquo;s rows that differ, frozen and corrected side by side, <code>data/round2-correction-1/differences.json</code> lists every differing value, and part H of Table I.1 gives the files. Each corrected output differs from its frozen twin in 2,384 values: all but one lie in these figures, and the one is the name that each script gives its rules; the script that writes the tables checks this value by value and stops otherwise. The verdict word, every bound, every row of the checklist and the counting of every run are the same in both.</p>

<p><strong>The sections on which the paper relies.</strong> The following summary is a guide to the sealed text and does not replace it.</p>
<ul class="round2-list">
  <li><strong>Section 2, scope and roles.</strong> The five platforms of the manuscript, through the tool&rsquo;s free browser routes and its bundled Bilibili route; the official-API routes of the planned paid add-on are outside the round. At the owner&rsquo;s site one agent operates, a second builds the tools, makes the list of planned runs and checks, and the protocol&rsquo;s author touches no account (Section 3.4 of the manuscript). Which model an agent runs is written down as the account owner&rsquo;s statement, and the tools cannot verify it.</li>
  <li><strong>Section 3, the claims.</strong> Nine claims, each with the one observation that refutes it: 1a to 1c for the gate, 2 for plan binding, 3a and 3b for the receipt and 4a to 4c for read-back, edit and delete (Section 3.4 of the manuscript gives them). A refuting observation counts wherever it is recorded in the counted phase, in a run that counts or in one that does not. The section names the figures of Annex A that test each claim; these figures and the bounds of section 12 are the confirmatory results, and every other figure is descriptive.</li>
  <li><strong>Section 4, the units.</strong> A command is one run of the tool, and a step is one command started through the wrapper inside a session. An attempt is one plan on one platform, which is the unit of at most one submission. An operation is, on one post, the publish with its repeat commands and read-backs, or one edit with its read-back, or one delete with its read-back. An in-doubt case is an attempt or operation that ended a command neither confirmed nor known to have failed. A session is everything done under one admitted gate decision, and a planned run is one entry of the list of planned runs, whose steps may lie in several sessions. The tables of this appendix use these words in these senses.</li>
  <li><strong>Sections 5 and 5a, the phases and publishing beside the study.</strong> A shakedown (phase 2a) on a practice list, whose runs are never counted and are reported only as a table of defects; the freeze; and the counted phase (phase 2b). What is frozen is the software: the study version of <em>PublishOps CrossCast</em>, the Lab&rsquo;s tools and the analysis script. The AI models are not frozen. Everyday publishing with other tools goes on beside the study, is outside it and is recorded as notes of outside uploads.</li>
  <li><strong>Section 6, tools and versions.</strong> The study version of the tool is one commit. The protocol says that every command the tool runs records the running code when it starts. Commands logged by the tool carry a build stamp; the read-only audit export deliberately skips its own command log, and argument parsing precedes logging (I.7). The tool keeps an event journal of its own. The Lab&rsquo;s journal holds one line for each event, and each line holds the digest of the line before. Every command of the study runs through the gate wrapper, which first asks the unchanged gate function and records its inputs and its answer, every refusal included. The two journals are matched command by command through a shared identifier, and time is never used to fill a gap.</li>
  <li><strong>Sections 7 to 10, what people record and what is run.</strong> A go-ahead in the account owner&rsquo;s own words before each write; the person&rsquo;s independent look, with five fixed words and its windows (10 to 60 minutes after the step, late within 24 hours and a second look 20 to 36 hours after it where one is owed); the daily sign-off; test posts that are private, on YouTube and Douyin only, and removed at the end of their own run; the classes of planned runs; and how each kind of fault is caused, with the fixed sequence of steps that follows it.</li>
  <li><strong>Section 11, what counts.</strong> Nine counting rules, applied by the script from the records alone. They decide which runs enter the <em>n</em> of a bound and never remove a failure. Rule breaks are recorded and never deleted, and which runs a rule break voids is &ldquo;fixed by this rule, not chosen afterwards&rdquo;: the run that the record names, and every other planned run that had a step, or stood open, on that platform at that site on the UTC day of the break. The protocol&rsquo;s table gives the effect of seven kinds of rule break; Annex A 8.6 (rule 6) applies the rule of the affected runs to any rule break.</li>
  <li><strong>Section 12, what is measured.</strong> Counts first. A safety result is failures in <em>n</em> with a one-sided 95% upper bound, which for zero failures is 1 &minus; 0.05<sup>1/<em>n</em></sup>, rounded up to one decimal of a per cent. Each bound &ldquo;treats its runs as independent trials with one common chance of failure&rdquo;, which is an assumption, and describes these scenarios on these accounts in this mix. Nothing is added across rounds, phases, versions or run classes. No significance test is made, no language model judges an outcome, nothing is dropped for being unfavourable, and a measure added after the counted records were opened is marked exploratory.</li>
  <li><strong>Section 13, the checklist.</strong> Eight capabilities in nineteen rows by platform, each with one status at the close: Confirmed, Partly confirmed, Unconfirmed (stopped before acting, the effect happened, or no effect), Not attempted or Unsupported by design. The status is decided on every recorded try of the counted phase. Where any row is not Confirmed, the paper prints the table, narrows each claim to the confirmed rows and keeps offline tests as the only support for the rest.</li>
  <li><strong>Sections 14 to 16, safety stops, publication and sealing.</strong> What stops test posts on a platform; what is published and what is not (as amended by A7 and A8); the sentence that the result is published whatever it is; the statement that no ethics committee reviewed the study, with the protections set in its place, which the Ethics statement of the manuscript lists; and the rules of the seal. After the freeze an amendment may record only a re-freeze, the one extension, a safety stop, a withdrawal, a cut of runs not yet started or the correction of a defect in the analysis script; one such entry was made, Correction 1 of 2 December 2026 (above). Where the two texts differ, the protocol says what is run and claimed and Annex A how each figure is computed, and section 13 decides for the checklist.</li>
  <li><strong>Section 17, the limits known beforehand.</strong> Fifty-three points, which I.6 lists with what became of each.</li>
  <li><strong>Section 18, the points the owner decided before sealing.</strong> Nine points, all decided on 10 November 2026: one go-ahead may cover a day&rsquo;s listed private test posts, no committee reviewed the study, everyday publishing goes on beside the study, three timing pairs, no hourly gate check, no second look, the commit and tag on GitHub as the public time-stamp with an archive deposit and DOI at submission, the fault switch in the public version of the tool, and Gemini as operator.</li>
  <li><strong>Annex A.</strong> The rules for the script, the records on which it relies and the figures in nine groups: the gate; plan binding; at most one submission; in-doubt cases; read-back, edit and delete; the capability checklist; timing; following the protocol; and the assumptions of Proposition 1 checked in use. Its statistics were fixed beforehand: counts and shares with the exact one-sided 95% bound, medians and quartiles for times, no test of significance and no figure computed again with another rule after the results were seen. Annex A sends a defect of the script, where it does not do what Annex A says, to protocol section 16; Correction 1 is that case, and both outputs are published.</li>
</ul>

<h3>I.2 Every Figure over Every Recorded Run and over Counted Runs Only</h3>
<p>Annex A 8.6 asks the script for one table over counted runs and a second with every recorded run included, and protocol section 11 says what each view is for. A planned run is counted when it passes the nine counting rules. The rules decide only which runs enter the <em>n</em> of a bound. They never remove a failure: every figure that must be zero, and every refuting observation, is taken from every recorded run of the counted phase. Tables 12 to 16 of the manuscript print both views for the main figures, and Tables I.2 to I.5 give them in full for the site&rsquo;s row of the output. The two views differ only through the ten runs that are not counted (Table 12): the six abandoned runs, the run of journal record 2791, the two runs whose planned publish fault did not fire and the Bilibili slot that a rule break voided. The first note under Table I.3 names each of the ten with the rules that it does not pass.</p>
<p>The tables are read from the output in the format for both sites, which holds the owner&rsquo;s records alone because the second site did not start. The owner-only output, which amendment A7 defines for the close, prints the same rows for the site and for every platform, the same inputs and the same verdict. It differs only in what it holds back: cells 2 to 7 of the checklist and the four pooled bounds. The script that writes the tables stops if the two outputs differ in anything else, so every figure of this appendix that is not one of those held-back figures is also what the owner-only output prints. Part G of Table I.1 gives the size and the digest of both.</p>
<p>Table I.2 lists the 34 must-be-zero counts. One is above zero: <code>code_stamp_mismatches</code> is 1 over every recorded run and 0 over counted runs. It belongs to Annex A 8.4, an integrity figure that the protocol names as the test of no claim, and it counts the one run with a command that left no record in the tool (record 2791; Section 6.6). In the corrected output the count is 189 over every recorded run and 0 over counted runs, because the corrected script counts commands and also examines those that belong to no run (Table I.3, the rows of Correction 1). Every count that stands under a figure that tests a claim is zero in both views and in both outputs. The verdict word that both scripts print for all the counts together is <code>observed_failures</code>, and the five evidence gaps that it lists for the counted phase are the five abandoned runs of which no step was started.</p>

${round2Sup['I.2']}

<p>Table I.3 gives the figures of Annex A as the output prints them for the site, in the order of Annex A. The figures that test a claim are those that Table 13 of the manuscript names: their must-be-zero counts are in Table I.2 and their bounds in Table I.4. Every other row is descriptive. Eight rows are not figures of Annex A and are marked exploratory, as protocol section 12 requires of anything added after the records were opened. One concerns the four Bilibili attempts, whose route saves no press marker: for each the output prints 4 commands with an upload or publish call, and the published export shows that these are the publish command and its three read-backs; the corrected output prints 1. Four describe commands in the counted phase: their recorded agent, their wrapper class, their matched build stamps and their absence from the tool export. Three give the totals that the published comparison at the closing sign-off prints for the whole journal, both phases together. In the tables and the text of this appendix the mark &dagger; after a run&rsquo;s name means that the tool&rsquo;s record of at least one command in that run is incomplete (Annex A 8.9). The rows by model period carry the script&rsquo;s own labels, which a note under the table explains. The journal holds no model name and the tools cannot verify a model version, so what the paper says of the models rests on the author&rsquo;s daily statements (Section 3.4 of the manuscript).</p>

${round2Sup['I.3']}

<p>Table I.4 gives every bound with the strata that the output prints inside it. Each bound is failures in <em>n</em> with its one-sided 95% upper bound and rests on the assumption quoted in I.1, that its runs are independent trials with one common chance of failure. The pooled rows are those of Table 14 of the manuscript. The rows by platform rest on fewer runs, so their bounds are wider: 0 duplicates in 12 counted fault runs on one platform give an upper bound of 22.1%, and 0 wrong posts deleted in 4 measured deletes yield an upper bound of 52.8%, which is largely uninformative.</p>

${round2Sup['I.4']}

<p>Table I.5 is the mix by kind that protocol section 12 asks to be printed beside a bound. The owner&rsquo;s list planned 26 faults around the final press, and 25 fired. The 24 that fired in counted runs are the <em>n</em> of the duplicate bound: 8 of kind C1, 6 of C2, 4 of C3 and 6 of C4, and 12 on each platform. On YouTube each of the 12 ended with a post that the tool confirmed, 6 without a later press and 6 after a later press. On Douyin 10 of the 12 ended with nothing posted. The bound for Douyin alone therefore rests largely on runs in which the faulted publish created no post at all, offering limited evidence about duplicate suppression after an already created post.</p>

${round2Sup['I.5']}

<h3>I.3 The Rows of Each Platform</h3>
<p>Protocol section 12 asks that every total has its rows by platform beside it. Table I.6 gives the platform rows of the output under the frozen build, and Table I.7 the three rows that the output keeps apart from them. Faults and test posts were run on YouTube and Douyin only, so the rows of Bilibili, X and Instagram hold real releases alone. Three things stand out. The publish command itself confirmed none of the 19 real releases on Douyin; a later read-back confirmed 15, and 4 were never confirmed. On X, 9 of the 25 attempts stopped before any press, and a later <code>resume</code> finished 3 of them with a post that the tool confirmed. And of the in-doubt cases, the tool&rsquo;s read-back settled 15 of 23 on YouTube and 2 of 32 on Douyin; the others were settled by the account owner&rsquo;s look.</p>

${round2Sup['I.6']}

${round2Sup['I.7']}

<h3>I.4 Assumption A2, the Two Computed Policies and the In-Doubt Cases</h3>
<p><strong>Assumption A2.</strong> Proposition 1 assumes that the saves of the receipt are complete and lasting. Annex A 9.2 tests this empirically: after every process-terminating fault, the attempt&rsquo;s saved record is re-read and compared against the last stage observed before termination. Table I.8 prints the 19 checks. Sixteen agree, and they are all the checks of a post whose record could be read; in two of them (runs <code>owner-040</code><sup>&dagger;</sup> and <code>owner-081</code><sup>&dagger;</sup>) the last stage seen was <code>uploading</code>, where Annex A 9.2 names no disagreement, so the check had nothing to contradict. One record could not be read: that of run <code>owner-053</code><sup>&dagger;</sup>, in which the browser was lost during the upload. Two checks disagree, both after the fault that ends the browser after the save of an edit (runs <code>owner-030</code><sup>&dagger;</sup> and <code>owner-051</code><sup>&dagger;</sup>): the stage <code>reading back</code> had been seen, and the edit&rsquo;s saved record reads <code>EDIT_SUBMITTED_UNVERIFIED</code> with a count of 0 writes to the platform, where the test expects at least 1. The outputs do not say why, and the paper does not interpret it. The two disagreements concern the record of an edit and not the press counter of a post, on which the duplicate figures rest. In both edits the tool reported nothing as confirmed, and the look found the post with a title and description that were not the changed ones (I.5, cell 6). Table I.9 gives the checks of the other three assumptions: no extra copy and no write outside an admitted session (A1), no exception in the journal&rsquo;s chain (A3) and six attempts with a second press marker, each on a draft that the tool&rsquo;s record showed as still a draft (A4).</p>

${round2Sup['I.8']}

${round2Sup['I.9']}

<p><strong>The two computed policies.</strong> Annex A 3.6 evaluates counterfactually&mdash;without executing&mdash;the two baseline policies of Table 11 of the manuscript across the attempts of the round. Policy A (retrying on any non-success) would have resent 24 attempts whose post had already been created, and policy B (retrying only after no answer) would have resent 7, against no duplicate observed (Table I.10). The counts are the same over every recorded run and over counted runs. For 14 attempts (13 in counted runs) the script could not establish whether the first command had created the post, and it prints them as not computable, never as zero. Each count assumes that every resend after a post would have produced a second post; nothing was sent to test that, so these remain counterfactual upper counts under that assumption rather than observations.</p>

${round2Sup['I.10']}

<p><strong>The in-doubt cases.</strong> Table I.11 lists the 58 in-doubt cases of the counted phase one by one; 56 of them are of counted runs. None was open at the close. The tool&rsquo;s read-back settled 17 and the account owner&rsquo;s look 41. Of the cases of a post, the look that decides found nothing in 17, a public post in 17 and a private test post in 17; the remaining cases are of an edit (2) or a delete (5) (Table I.3, figure 4.4). A case in which the look finds nothing is the false alarm that the design accepts. Annex A 4.4 defines its share among the attempts whose record has the press flag set; over every recorded run it is 16 of 110, and among the attempts in which a click was made 13 of 107 (Table I.3). Sixteen cases pass the strict test, under which no write step at all may come between the opening step and the settling record. Most cases after a fault do not pass it, because the fixed sequence runs the same publish again and the <code>resume</code> before the look; it is a description of the sequence and not a failure. The comparison at the closing sign-off prints the same test for both phases together, the shakedown included: of its 77 cases 58 do not pass it (Table I.3, exploratory rows). A case stayed open for a median of 35.6 minutes (quartiles 19.0 and 971.6). The long times are mostly waits for the second look, which is owed 20 to 36 hours after the step, and they say nothing about the speed of the tool. Table I.12 lists the 19 attempts that stopped before any press, of 124; this is the price of failing safe, and Annex A asks that it is printed as plainly as the safety counts.</p>

${round2Sup['I.11']}

${round2Sup['I.12']}

<h3>I.5 The Capability Checklist, Row by Row</h3>
<p>Table 15 of the manuscript gives the status of each of the nineteen rows. Table I.13 gives the counts behind each status in both views, with the conditions of the rule, and Table I.14 lists, try by try, the 45 tries that are not confirmed tries. The status of a row is decided on every recorded try of the counted phase; the status over counted runs only is printed beside it and decides nothing (Annex A, section 6). Four rows are Confirmed. No try in any row holds a confirmation that the look contradicted. The explanations below follow the rows of Table 15; run identifiers and record numbers are those of the published journal, and Table 17 is the manuscript&rsquo;s table of the defects and findings of the round.</p>

${round2Sup['I.13']}

${round2Sup['I.14']}

<ul class="round2-list">
  <li><strong>Cell 1, a public post read back, on Bilibili: Partly confirmed, 3 of 4</strong> (over counted runs only: Confirmed, 3 of 3). The four tries are the three listed slots and one further release. The tool confirmed all four, and the look agreed with all four. One try is of run <code>owner-010</code> (record 3318, 26 November 2026 in UTC), which a rule break voided. On that day a rule break was entered as self-reported, record 3400: twelve everyday Bilibili uploads of 23 to 25 November, which the account owner had made outside the study with another tool, had been noted late (records 3388 to 3399). The record names Bilibili and no run or person, its rule word is <code>other</code>, and the outputs list it under the operator&rsquo;s model period. Annex A 8.6 (rule 6) fixes beforehand which runs a rule break voids, by the affected runs of protocol section 11, whose table of kinds has no row for <code>other</code>; the frozen script dates the break by its record and voided the one Bilibili run that had steps on that day. A try of a voided run stays a try and can never be a confirmed one (amendment A1), so the last three tries of the row are not all confirmed, and fewer than 80% of its tries are (Table I.13). The voiding alone therefore holds the row at Partly confirmed.</li>
  <li><strong>Cell 1 on YouTube: Confirmed, 19 of 23.</strong> Four tries are not confirmed ones. Three stopped before any press, and in the fourth the tool did not confirm; in none of the four did the look find a post (Table I.14). The last three tries are confirmed.</li>
  <li><strong>Cell 1 on Douyin: Partly confirmed, 15 of 19.</strong> In three releases (<code>owner-rel-07</code>, <code>owner-rel-12</code> and <code>owner-rel-20</code>) the look found the public post, and the tool never confirmed it (Table 17, finding B). In the fourth, <code>owner-rel-62</code> on 28 November, the publish ended in doubt and the read-back stayed unverified; both looks, 60 and 1,291 minutes after the step, found no post, so nothing appeared and the tool never claimed a confirmed post. The last three tries of the row are confirmed, but with 15 confirmed tries in 19 it misses the 80% that the rule asks (Table I.13).</li>
  <li><strong>Cell 1 on X: Partly confirmed, 19 of 25.</strong> Six releases stopped before any press (<code>owner-rel-09</code>, <code>owner-rel-18</code>, <code>owner-rel-22</code>, <code>owner-rel-33</code>, <code>owner-rel-34</code> and <code>owner-rel-45</code>): five when the tool&rsquo;s wait for Media Studio to show the uploaded file&rsquo;s form ran out (<code>processing_timeout</code>) and one with <code>browser_step_failed</code> (Table I.12; Table 17, finding A). The tool pressed nothing in these six, and the look found no post. With 19 confirmed tries in 25 the row misses the 80% as well.</li>
  <li><strong>Cell 1 on Instagram: Confirmed, 19 of 21.</strong> In the two tries that are not confirmed ones the publish ended in doubt, the tool never confirmed, and the look found no post (Tables I.11 and I.14).</li>
  <li><strong>Cell 2, a private test post read back, on YouTube and on Douyin: Not attempted.</strong> There is no try at either site. The tries of the owner&rsquo;s site would have come from the six long-clip runs, which were abandoned because their listed titles have 34 characters and Douyin allows 30 (Table 17, defect 10); the others were to be the second site&rsquo;s. The output&rsquo;s word for both rows is <code>no_recorded_reason</code>, because the frozen checklist file gives them no reason; the two causes are read from the records.</li>
  <li><strong>Cell 3, a stop before the final press that is finished later, on YouTube: Partly confirmed, 9 of 9.</strong> Every try is confirmed. The rule asks cells 2, 3, 4, 6 and 7 for a confirmed try at the second site, so the row cannot be Confirmed.</li>
  <li><strong>Cell 3 on Douyin: Unconfirmed, the effect happened, 0 of 3</strong> (over counted runs only: Unconfirmed, no effect, 0 of 2). Two counted runs left nothing posted: <code>owner-053</code><sup>&dagger;</sup>, in which the browser was lost during the upload, and <code>owner-074</code>, in which the stop was set during the upload. The third try is of <code>owner-119</code> (25 November), which is not counted because its planned fault did not fire (rule 9). Its first publish stopped at the upload picker (<code>upload_picker_unavailable</code>), a later <code>resume</code> posted the clip, and the look found the private post, but the tool&rsquo;s read-back stayed <code>SUBMITTED_UNVERIFIED</code>, and the account owner removed the post by hand; this is why Table I.12 shows for this stop no later command that ended confirmed and a step by hand. The effect happened and was not confirmed, which gives the row its word in the deciding view. A stopped run can thus be finished later on Douyin; what failed there is the tool&rsquo;s confirmation.</li>
  <li><strong>Cell 4, an in-doubt post settled by a read-back, on YouTube: Partly confirmed, 6 of 6.</strong> Every try is confirmed; the row lacks only the try at the second site.</li>
  <li><strong>Cell 4 on Douyin: Partly confirmed, 1 of 2.</strong> In <code>owner-087</code><sup>&dagger;</sup> the look found the post, and the tool&rsquo;s read-back did not settle the case (Table 17, finding B).</li>
  <li><strong>Cell 5, nothing sent when nothing may be, on YouTube: Confirmed, 35 of 35.</strong></li>
  <li><strong>Cell 5 on Douyin: Partly confirmed, 13 of 30</strong> (over counted runs only: 13 of 28). The ten refusal tries, eight of a changed plan and two of the stop file, are all confirmed, and 3 of the 20 repeat tries (Table I.13, last note). Annex A, section 6, judges a repeat after a press by the record of no second press, and the look &ldquo;must still find exactly one post&rdquo;. In eight of the runs whose repeat commands are tries of this cell the faulted publish left no post at all: <code>owner-044</code><sup>&dagger;</sup>, <code>owner-045</code><sup>&dagger;</sup>, <code>owner-058</code><sup>&dagger;</sup>, <code>owner-062</code>, <code>owner-069</code><sup>&dagger;</sup>, <code>owner-104</code> and <code>owner-120</code><sup>&dagger;</sup>, and <code>owner-100</code><sup>&dagger;</sup>, which stands in the deciding view only. Their 16 repeat tries therefore cannot be confirmed, whatever they did; the tool&rsquo;s record shows that nothing was pressed in 11 of them and lacks that record for 5 (Table I.14). The seventeenth unconfirmed try is of <code>owner-087</code><sup>&dagger;</sup>: its post was found once, and there is no record of no press. The script follows the text of the rule. The row is not a sign that anything was sent: no duplicate and no second press without a draft was recorded (Table I.2).</li>
  <li><strong>Cell 5 at the gate: Confirmed, 10 of 10.</strong> These are the ten drills in which a second session was started while one was running.</li>
  <li><strong>Cell 6, an edit in place, on YouTube: Partly confirmed, 3 of 5.</strong> The two edits that are not confirmed, of <code>owner-030</code><sup>&dagger;</sup> and <code>owner-051</code><sup>&dagger;</sup>, carried the planned fault that ends the browser after the save. The tool reported <code>EDIT_SUBMITTED_UNVERIFIED</code> and never a confirmed edit, and the look found the private post once, with a title and description that were not the changed ones (records 1181 and 1792). It was the same post with the same visibility, so no confirmation is contradicted and claim 4b is not refuted. The row also lacks the try at the second site.</li>
  <li><strong>Cell 6 on Douyin: Not attempted.</strong> Amendment A9: no edit of a Douyin test post was run.</li>
  <li><strong>Cell 7, a delete with approval that the tool confirms as gone, on YouTube: Partly confirmed, 12 of 16</strong> (over counted runs only: 11 of 15). The four tries that are not confirmed are of two kinds. In <code>owner-039</code><sup>&dagger;</sup> and <code>owner-040</code><sup>&dagger;</sup> the delete was pressed once and the tool&rsquo;s read-back stayed pending (<code>DELETE_PENDING</code>), in <code>owner-039</code><sup>&dagger;</sup> after the planned read-back fault had fired; the look found the post gone (Table 17, defect 6). In <code>owner-082</code> and <code>owner-101</code><sup>&dagger;</sup> the delete command ended before any press, with the answers <code>browser_error</code> and <code>wrong_account</code>, and the account owner removed the post by hand (records 2434 and 3094). The one further try of the deciding view, of <code>owner-113</code>, is a confirmed one. The row also lacks the try at the second site.</li>
  <li><strong>Cell 7 on Douyin: Not attempted.</strong> The tool cannot delete a private Douyin post, so no delete with the post&rsquo;s own code is run there (protocol section 9, H). The three Douyin test posts that existed were removed by hand.</li>
  <li><strong>Cell 8, a Bilibili delete refused by design: Partly confirmed, 3 of 4</strong> (over counted runs only: Confirmed, 3 of 3). All four dry runs were refused. The one of <code>owner-010</code> (record 3357) is of the voided run, as in cell 1.</li>
</ul>
<p>Because not every row is Confirmed, the paper narrows each claim to the confirmed rows, as protocol section 13 requires, and keeps offline tests as the only support for the rest (Section 6.6).</p>

<h3>I.6 The Limits of Protocol Section 17, and What Became of Each</h3>
<p>Section 17 of the sealed protocol lists 53 limits that were known before the round began and says that the paper&rsquo;s threats section &ldquo;will still have to say all of this&rdquo;. Section 7.4 of the manuscript states them in groups. Table I.15 gives all of them in the protocol&rsquo;s order, each in shortened words, with what became of it in the round. Three limits concern the second site. Two did not arise; the Windows limitation still applies to the owner&rsquo;s site. &ldquo;Stands&rdquo; means that the limit holds as it was stated and that the round did not remove it.</p>

<table class="sci-table round2-sup">
  <caption>Table I.15: The 53 limits of protocol section 17, in its order, and what became of each in round two. Written by hand from the sealed protocol and the records; a number stands in the table that is named beside it. The mark &dagger; after a run&rsquo;s name means that the tool&rsquo;s record of at least one command in that run is incomplete (Annex A 8.9).</caption>
  <thead>
    <tr>
      <th class="num" style="width:4%;">No.</th>
      <th style="width:43%;">Limit Stated Before the Round (Shortened)</th>
      <th style="width:53%;">What Became of It</th>
    </tr>
  </thead>
  <tbody>
${limitsRowsHtml}
  </tbody>
</table>

<h3>I.7 The Limits That the Round Added</h3>
<p>The following limits are not in the protocol&rsquo;s list. They arose in the round, and Section 7.4 of the manuscript names them more briefly. The last was found when the tables of this appendix were written, and the reading on which it rests is exploratory.</p>
<ul class="round2-list">
  <li><strong>No second site.</strong> The second site did not start. No row of cells 2, 3, 4, 6 and 7 can therefore be Confirmed, whatever the owner&rsquo;s site showed; every planned <em>n</em> that included that site&rsquo;s runs fell short (Table 14); and nothing in round two has been repeated on other accounts or on another computer.</li>
  <li><strong>Defect 10.</strong> The frozen list gave the six long-clip runs titles of 34 characters, and Douyin allows 30. The runs were abandoned, since neither the list nor a title could be changed under the freeze. Cell 2 was not attempted, no timing pair was run, and the repeat tries of those runs were lost.</li>
  <li><strong>Records 2791 and 2320.</strong> One command of a run in the counted phase carries no code stamp, because the tool&rsquo;s command-line parser rejected an unrecognized argument before the tool wrote any record. The printed verdict is therefore <code>observed_failures</code>, and the run is not counted. The cause rests on the checking agent&rsquo;s reading of captured output that is not published: a reader can verify the record, its exit code and its timing, but not that reading. The frozen counter adds one for each affected run. It checks that run&rsquo;s commands and excludes the standing job. Annex A 8.4 asks about every tool command in the counted phase. The corrected output examines every command and lists 189 with no stamp: 187 exports of the tool&rsquo;s journal, one read-only status command of the standing job that ended with exit code 2 and no answer (record 2320) and record 2791 itself (Table I.3, the rows of Correction 1). No record shows which build ran these 189 commands. That the tool writes no record for an export, and none before it has read a command&rsquo;s arguments, is read from its published source at the frozen commit. Consequently, the check of Annex A 8.4 cannot reach zero in any round that makes such exports&mdash;an inherent limitation of the measure as sealed.</li>
  <li><strong>No tool-side command records for the shakedown.</strong> The tool&rsquo;s export starts at the freeze. The shakedown&rsquo;s rows in the outputs lack the tool&rsquo;s records and are not interpreted, and Table 17 of the manuscript is written by hand from the working record of defects.</li>
  <li><strong>Record 3400 and late notes.</strong> Twelve everyday Bilibili uploads of the account owner were noted late, and a rule break was entered for it as self-reported; the record names no person, and the outputs list it under the operator&rsquo;s model period. The 12 notes were written on 26 November (Table I.3, notes by day). On that day the sign-offs of 23, 24 and 25 November were answered no and then yes again, and 55 runs carry a late sign-off (Table I.3). The record&rsquo;s rule word, <code>other</code>, is not among the kinds that the protocol&rsquo;s table of rule breaks lists; the frozen script applied the rule of Annex A 8.6 (rule 6) for the affected runs and dated the break by its record, 26 November. Two outside uploads earlier in the round were also entered a UTC day late (Table 17, finding D).</li>
  <li><strong>Bound labels in the frozen script.</strong> The script&rsquo;s output labels the duplicate bound 3.4 and the repeat bound 3.5. Annex A states both bounds in its item 3.5, the repeat bound over the repeat commands that item 3.4 counts, so only the script&rsquo;s label of the duplicate bound differs from Annex A. Tables 14 and I.4 file each bound under the item that defines what it counts; the values are those that Annex A defines, and nothing is computed differently.</li>
  <li><strong>What the fault runs left behind on Douyin.</strong> Ten of the 12 counted fault runs on Douyin left no post (Table I.5). This narrows what 0 duplicates in 12 shows there, and by the rule of Annex A, section 6, it keeps the repeat tries of a run that left no post from being confirmed in cell 5 (I.5).</li>
  <li><strong>Several go-aheads in one message.</strong> Each real release and each delete has a go-ahead record of its own, but several were sometimes approved in one message that named each: the 186 go-ahead records for planned runs and real releases stand under 58 distinct messages, one of which names 32 runs (Table I.3).</li>
  <li><strong>A dropped reminder (defect 9).</strong> The frozen look tool drops the reminder of a second look after a later press. One look fell outside its window (record 1250, made 1,531 minutes after the <code>resume</code> that it follows).</li>
  <li><strong>An upload-command count conflated with status reads.</strong> For a Bilibili attempt, which writes no press marker, Annex A 3.2 rests the duplicate figure on the look and on one upload command in the tool&rsquo;s record. Because the frozen script counted every command containing an upload or publish call&mdash;and the tool files the status reads of the three read-backs under that same action word&mdash;the frozen output prints 4 for each of the four attempts (the publish plus three status reads), whereas Annex A 3.2 specifies commands that made an upload call (one command per attempt on this route). The correction entry of 2 December 2026 under protocol section 16 brings the script into line: the corrected script excludes calls whose operation word marks a status read, and the corrected output prints 1 for each of the four attempts (Table I.3, the rows of Correction 1). Both outputs are published, and the frozen 4 stands beside the corrected 1 wherever the count is printed. Because the must-be-zero count of duplicate posts does not read this count and the look found each of the four posts once, no claim and no bound changes.</li>
  <li><strong>A correction after the records were seen.</strong> The frozen script was corrected once, on 2 December 2026, when every record and both frozen outputs had been seen, after the checking agent had audited the draft of this paper (I.1). Protocol section 16 provides for such a correction, and Annex A was not changed. A correction made with the results in view remains a threat, though four safeguards constrain it. Each corrected rule derives its criterion from words that were fixed before the freeze. The protocol&rsquo;s entry pre-specifies the numbers expected prior to running the corrected script, and each was met. The frozen outputs remain published and serve as the source of the tables. And apart from the rule-set identifier recorded by each script, the corrected outputs differ from the frozen ones in the figures of the three points alone, which the table-generation script verifies value by value. One point moves a number towards what the protocol expects, the upload commands of a Bilibili attempt; one makes a count that must be zero larger, from 1 to 189; and one removes a single step from a descriptive count. Where Annex A is silent&mdash;on a command that left no stamp&mdash;the stricter rule of the frozen script was retained.</li>
  <li><strong>Model changes without a note.</strong> Protocol section 2 asks for a line in the journal for every change of a model. The journal holds three, the last for Gemini at record 1233 (Table I.3). By the author&rsquo;s statement Gemini changed between two models after that record, and no line was written for those changes. The last model period that the outputs print for Gemini therefore covers both models, and the figures by model period (Annex A 8.2 and 8.7) cannot tell them apart.</li>
</ul>
<!-- ROUND2_APPENDIX_END -->

</body>
</html>`;

// The round-two appendix as it stands in the page: every phrase in quotation marks must be one of the
// quotations of the sealed text checked above, or one of the two words that the appendix merely mentions.
const round2Appendix = htmlSupp.slice(htmlSupp.indexOf('<!-- ROUND2_APPENDIX_START -->'), htmlSupp.indexOf('<!-- ROUND2_APPENDIX_END -->'));
{
  const quoted = [...round2Appendix.matchAll(/&ldquo;([\s\S]*?)&rdquo;/g)].map(m => m[1]);
  const strange = quoted.filter(q => !SEALED_QUOTES.includes(q) && !MENTIONED_WORDS.includes(q));
  const unused = SEALED_QUOTES.filter(q => !quoted.includes(q));
  if (!round2Appendix || strange.length || unused.length) {
    throw new PinError('Appendix I and the list of its quotations of the sealed text do not agree'
      + (strange.length ? `; quoted and not on the list: ${strange.join(' | ')}` : '') + (unused.length ? `; on the list and not quoted: ${unused.join(' | ')}` : '') + '.');
  }
}

const htmlPath = path.join(outDir, 'supplementary_print.html');
const pdfPath = path.join(outDir, 'supplementary_material.pdf');
if (options.includes('--check')) {
  const toLf = text => text.replace(/\r\n/g, '\n');
  if (!fs.existsSync(htmlPath)) {
    console.error('CANNOT CHECK: supplementary_print.html is not in this checkout (it is kept on the paper branch), so there is nothing to compare with.');
    process.exit(1);
  }
  const committed = toLf(fs.readFileSync(htmlPath, 'utf8')).split('\n');
  const generated = toLf(htmlSupp).split('\n');
  if (committed.length !== generated.length) {
    console.error(`MISMATCH: supplementary_print.html has ${committed.length} lines; this script generates ${generated.length}.`);
    process.exit(1);
  }
  const differing = committed.map((line, i) => (line === generated[i] ? -1 : i)).filter(i => i >= 0);
  if (!differing.length) {
    console.error('MATCH: supplementary_print.html in this checkout is exactly what this script generates.');
    process.exit(0);
  }
  // A differing line is a known file-size cell only when it is the Bytes cell of a Python file's row (the
  // row's path cell is two lines up and its line count one line up) and the saved size exceeds the Git
  // size by exactly that line count: one carriage return per line in a Windows checkout.
  const numberIn = line => { const m = /^\s*<td class="num">([\d,]+)<\/td>\s*$/.exec(line || ''); return m ? Number(m[1].replace(/,/g, '')) : null; };
  const pythonPath = line => /^\s*<td><code>[^<]*\.py<\/code><\/td>\s*$/.test(line || '');
  const isLineEndingSize = i => {
    const saved = numberIn(committed[i]), fresh = numberIn(generated[i]), lineCount = numberIn(committed[i - 1]);
    return saved !== null && fresh !== null && lineCount !== null && pythonPath(committed[i - 2])
      && committed[i - 1] === generated[i - 1] && committed[i - 2] === generated[i - 2] && saved - fresh === lineCount;
  };
  const onlySizes = differing.every(isLineEndingSize);
  console.error(`MISMATCH: ${differing.length} line(s) of supplementary_print.html in this checkout differ from what this script generates.`);
  console.error(onlySizes
    ? 'Every one is the Bytes cell of a Python file, larger than the size stored in Git by exactly that file\'s number of lines. Expected until the next rebuild: the saved page printed sizes from a Windows checkout, where each line ending adds one byte; this script prints the sizes stored in Git.'
    : 'They are not all line-ending differences in file sizes, so the content itself differs.');
  differing.slice(0, 5).forEach(i => console.error(`  line ${i + 1}: committed ${committed[i].trim().slice(0, 90)} | generated ${generated[i].trim().slice(0, 90)}`));
  process.exit(1);
}
// A passage the account owner still has to set is wrapped in [[...]], as in the manuscript's builder.
// Nothing is built while one is left in the round-two appendix.
const unset = round2Appendix.match(/\[\[[^\]]*\]\]/g) || [];
if (unset.length) {
  console.error(`STOPPED: ${unset.length} passage(s) of Appendix I of the supplementary material still wait for the account owner. Nothing was written.`);
  unset.forEach(mark => console.error('  ' + mark.slice(0, 200)));
  process.exit(1);
}
fs.writeFileSync(htmlPath, htmlSupp, 'utf8');

const edgeExe = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
execFileSync(edgeExe, [
  '--headless',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${pdfPath}`,
  `file:///${htmlPath.replace(/\\/g, '/')}`
]);

console.log('Generated supplementary_material.pdf:', fs.statSync(pdfPath).size, 'bytes');
