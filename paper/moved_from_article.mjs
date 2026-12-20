// moved_from_article.mjs: what the length revision of the manuscript moved into Appendix J of the supplementary
// material. build_supplementary_pdf.mjs puts it there.
//
//   movedTables()    the hand-written tables that left the manuscript, by their present names: Tables S1 to S6
//                    and S10 (the manuscript's former Tables 2, 5, 8, 9, 10, 11 and 17), Table S11, the
//                    limits of single instruments, which is part of Section 7.3 of the manuscript, and Tables
//                    S12 to S14 (Tables 2, 3 and 5 of the intermediate condensed draft at commit c1d769d, the former
//                    Tables 3, 4 and 7). (Tables S7 to S9 are generated: round2_tables.mjs writes them from the
//                    frozen outputs.)
//   MOVED_PASSAGES   the text of Sections 3, 4, 5, 6, 7.2, 7.3, 7.4 and 8 and of the Data and Code Availability
//                    Statement as it stood before the manuscript was shortened, with the three figures, the three
//                    equations and the one algorithm that the manuscript no longer prints. (The abstract and
//                    Sections 1, 2 and 7.1 were rewritten and are not held here.)
//                    MOVED_PASSAGES.statements is of a later date: the Funding statement, the Ethics and Data
//                    Protection Statement and the declaration on generative AI as they stood at commit bf376ea,
//                    before the manuscript was condensed to meet single-column page-length guidelines (Appendix J.10).
//   TABLE_MAP        the former number of each table of the manuscript, its number in the intermediate condensed
//                    draft (commit c1d769d), and where it stands now.
//   FIRST_SUBMISSION_TEXT  the text of Sections 1 to 8 of the intermediate condensed draft (commit c1d769d), with
//                    the three tables of round two from that draft, their notes in full (Appendix J.11).
//
// Tables S1 to S6 and S10 and every other passage are those of paper/build_publication_pdf.mjs at commit 84d83df,
// the commit from which the length revision started, copied by a script and changed in two respects only: a
// table, a figure, an algorithm or a section is named by the number that it has now, and the Data and Code
// Availability Statement identifies the archived snapshot by its commit and its DOI without the name of its tag. The former Tables 1, 6,
// 13 and 14 are Tables 1 to 4 of the manuscript; the former Tables 2, 5, 8, 9, 10, 11, 12, 15, 16 and 17 are
// Tables S1 to S10 (the manuscript's Table 5 prints the deciding status of each row of Table S8); the former
// Tables 3, 4 and 7 are Tables S12 to S14; the
// former Figures 3, 4 and 5 are Figures S1, S2 and S3; the former Algorithm 3 is Algorithm S1; and the former
// Section 7.4 is Section 7.3. The former Sections 7.2 and 7.3 keep no number in their headings: the answers
// to the research questions now stand in Section 8 of the manuscript and the lessons in its Section 7.2.
// Where the manuscript still has a figure, an algorithm, the governance invariants, the proposition or a
// table, the passage carries a line in square brackets that says so; where a table of the former text now
// stands in Appendix J, a line in square brackets names it; and nine more such lines stand where the
// former text no longer names all that it should (a pointer to Section 1, six pointers to Section 7.3 in J.6 and J.9, and the manuscript sources and the tables of round2_tables.mjs in J.8); five
// further lines say how a wording of the former text is to be read (two in J.6 and three in J.9, including at the two unconfirmed edits and at the lesson on record 2791). What
// the manuscript no longer prints stands in its place: the figures, the algorithm and the three displayed
// equations of Section 4.2 as they stood, the equations with their numbers (1) to (3).
//
// Table S11 is not a copy. It states one by one the limits of single instruments, kinds of fault and platforms
// that the former Section 7.4 gave in running text (MOVED_PASSAGES.threats holds that text), each with its
// number in the list of the sealed protocol's section 17 or with a dash where it is not in that list; the rows
// of limits 11, 24, 29, 42 and 51 add wording of the protocol's own that the running text lacked.
//
// A run is named here as in the paper's other text scripts, and round2_tables.mjs --check reads this file
// for the mark of Annex A 8.9 as it reads them.
//
// Table S4's rows are not typed here: they come from the 3 November snapshot of media/manifest.json, which
// build_supplementary_pdf.mjs reads at its pinned commit and checks against the totals in the caption.
//
// Tables S12 to S14 and FIRST_SUBMISSION_TEXT are those of paper/build_publication_pdf.mjs at commit c1d769d
// (the intermediate condensed draft), copied by a script. The
// three tables are Tables 2, 3 and 5 of that version with only the number in the caption changed. The text runs
// from the heading of Section 1 to the line before the CRediT statement, and the script changed it in these
// respects only: the headings are set as h4, as in J.3 to J.9; where that version had Table 1, Table 4, a figure,
// an algorithm, the governance invariants or Proposition 1, which the manuscript still prints, and where it had
// Tables 2, 3 and 5, now Tables S12 to S14, a line in square brackets says where each stands now (at Figure 2 the
// line is followed by the fuller caption from commit c1d769d, as the manuscript no longer prints its second sentence); and
// the three generated tables of round two are the files paper/round2_tables/round2_tab06.html, round2_tab07.html
// and round2_tab08.html at commit c1d769d, byte for byte, with their notes in full, held below with the SHA-256 of each
// file there and given a caption that names them as tables of commit c1d769d. Every table and section
// number in that text is the one of commit c1d769d.

/** The rows of Table S4, one for each archived video version of the pinned manifest. */
export function manifestRowsHtml(manifest) {
  return manifest.items.map((it, idx) => {
    const mb = (it.bytes / (1024 * 1024)).toFixed(2);
    const dur = it.duration_seconds ? Number(it.duration_seconds).toFixed(2) : '\u2014';
    const res = it.width ? `${it.width}&times;${it.height}` : '1920&times;1080*';
    const st = it.bilibili_current_state || it.bilibili_state_at_snapshot || '\u2014';
    return `<tr>
    <td class="num">${idx + 1}</td>
    <td><code>${it.file}</code></td>
    <td>${it.title_en}</td>
    <td class="num">${mb}</td>
    <td class="num">${it.bytes.toLocaleString('en-US')}</td>
    <td><code>${it.sha256.slice(0, 14)}&hellip;</code></td>
    <td class="num">${dur}</td>
    <td><code>${ st }</code></td>
  </tr>`;
  }).join('\n');
}

// Former number of each table of the manuscript (commit 84d83df, before it was condensed), its number in the
// intermediate condensed draft (commit c1d769d), and where it stands now.
export const TABLE_MAP = Object.freeze([
  [1, "Comparison of frameworks across seven governance dimensions", "Table 1", "Table 1 of the manuscript"],
  [2, "Roles and handoff boundaries", "Table S1", "Table S1 (this appendix)"],
  [3, "Write evidence in the operational journal", "Table 2", "Table S12 (this appendix)"],
  [4, "Code and offline test volume", "Table 3", "Table S13 (this appendix)"],
  [5, "Design-science evolution of the release engine", "Table S2", "Table S2 (this appendix)"],
  [6, "Cross-platform publication record of the film", "Table 4", "Table 2 of the manuscript"],
  [7, "Phase timing of one Instagram publication", "Table 5", "Table S14 (this appendix)"],
  [8, "Video quality cases and targeted repairs", "Table S3", "Table S3 (this appendix)"],
  [9, "The 30 archived video versions", "Table S4", "Table S4 (this appendix)"],
  [10, "Descriptive statistics of the two cohorts", "Table S5", "Table S5 (this appendix)"],
  [11, "Analytical comparison of governance policies", "Table S6", "Table S6 (this appendix)"],
  [12, "Planned runs of round two", "Table S7", "Table S7 (this appendix)"],
  [13, "The claims and the figures that test them", "Table 6", "Table 3 of the manuscript"],
  [14, "Safety results with their bounds", "Table 7", "Table 4 of the manuscript"],
  [15, "The capability checklist", "Table 8 (the deciding status of each row); Table S8 (both views)", "Table 5 of the manuscript (the deciding status of each row); Table S8 (this appendix: both views, and a note on the rows that have one)"],
  [16, "Integrity and process", "Table S9", "Table S9 (this appendix)"],
  [17, "Defects and limits found in round two", "Table S10", "Table S10 (this appendix)"],
]);

/** The hand-written tables of Appendix J, by their present names: Tables S1 to S6 and S10 to S14. */
export function movedTables(manifest) {
  return {
    S1: `<table class="sci-table">
  <caption>Table S1: Multi-agent role allocation, handoff artifacts, and governance boundaries across the project lifecycle in round one (Section 3.4 gives the roles of round two).</caption>
  <thead>
    <tr>
      <th style="width:18%;">Project Actor</th>
      <th style="width:26%;">Assigned Functional Scope</th>
      <th style="width:27%;">Observable Evidence &amp; Handoff Artifacts</th>
      <th style="width:29%;">Enforced Governance &amp; Safety Constraints</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Human Project Manager</strong><br>(Sole Operator / Architect)</td>
      <td>Requirements definition, editorial direction, creative acceptance, platform authentication, and final release authorization.</td>
      <td>Explicit authorization events (<code>USER_AUTHORIZED_*</code>), mobile/browser verification receipts, and plan confirmation hashes.</td>
      <td>Retains exclusive sign-off on public releases, deletions, and schedule overrides; resolves <code>UNKNOWN</code> platform states.</td>
    </tr>
    <tr>
      <td><strong>GPT / Codex Workflow</strong><br>(Production &amp; Backend QA)</td>
      <td>Topic/merchant research, script synthesis, programmable video timeline assembly, FFmpeg encoding checks, and backend repository review.</td>
      <td>SHA-256 verified <code>.mp4</code> exports, frame-sampling logs, decode error counts, and pull request verification records.</td>
      <td>Cannot self-authorize public platform writes; unapproved or in-progress renders (<code>RENDER_OR_QA_PENDING</code>) are excluded from release.</td>
    </tr>
    <tr>
      <td><strong>Claude Workflow</strong><br>(Interface &amp; Tool Construction)</td>
      <td>CLI interface construction, layout adaptation, portrait cut tooling, and developer user-experience refinements in <em>CrossCast</em>.</td>
      <td>Interface and first-run changes in scoped pull requests (e.g., PRs 8&ndash;10, opened from <code>codex/*</code> branches) with unit tests; neither commit metadata nor branch names establish which model authored a change.</td>
      <td>Changes remain commit-scoped until verified by regression suites; local mock tests are never reported as live speedups.</td>
    </tr>
    <tr>
      <td><strong>DeepSeek Workflow</strong><br>(Scheduled Operations Monitor)</td>
      <td>Hourly automated heartbeat inspections, reading operational checklists, checking due times, and synchronizing user instructions.</td>
      <td>Machine-readable execution traces (<code>scheduled-run-evidence.json</code>) and de-identified event logs (<code>operations-events.json</code>).</td>
      <td>Strictly read-only when no authorized task is due; forbidden from launching duplicate runs or retrying uncertain submissions.</td>
    </tr>
  </tbody>
</table>`,
    S2: `<table class="sci-table">
  <caption>Table S2: Design Science evolution of <em>PublishOps CrossCast</em> from early prototypes to commit <code>75b7abc</code> (PR #30), the snapshot of round one, and to the study version of round two.</caption>
  <thead>
    <tr>
      <th style="width:18%;">Version / Commit</th>
      <th style="width:26%;">Architectural Milestone</th>
      <th style="width:28%;">Empirical &amp; CI Verification Evidence</th>
      <th style="width:28%;">Identified Boundary &amp; Subsequent DSR Refinement</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>v0.2.2–v0.3.0</code><br>(lab commit <code>596e951</code>)</td>
      <td>Initial 5-platform adapters, X Media Studio 16:9 thumbnail persistence, FFmpeg 79.5s cover-lead synthesis.</td>
      <td>86 offline tests passed; verified YouTube Studio category change &amp; 1,327-char Instagram caption read-back.</td>
      <td>Instagram profile grid cropped landscape cover text; TikTok suspended after a sign-in with a Hong Kong (+852) number failed.</td>
    </tr>
    <tr>
      <td><code>v0.15.1</code><br>(Lab Snapshot)</td>
      <td>OS process lock (<code>process_lock.py</code>), private pipe browser context reuse, resumable byte-offset recovery (API upload route, outside the evaluated <code>75b7abc</code> browser snapshot).</td>
      <td>417 offline tests passed; on the <code>0.15.1</code> API upload route, a private YouTube upload forced to exit twice&mdash;first after 8,388,608 acknowledged bytes and then in a second process after saving the video ID&mdash;completed its thumbnail in a third process and kept the same video ID (30 Oct).</td>
      <td>Needed independent CI matrix verification and stricter schedule/pin counterexample checks.</td>
    </tr>
    <tr>
      <td>Candidates<br><code>eaa1aab</code> / <code>80e166b</code> / <code>2d54c8f</code></td>
      <td>Separated development from independent validation; tested X schedule submission and cleanup.</td>
      <td>GitHub CI passed on Python 3.10–3.12; 143 + 16 targeted local checks passed; X temp media deleted &amp; confirmed absent.</td>
      <td>Counterexample found imprecise pinned-comment ID (live pin held); X schedule row lacked post/media ID pair (kept <code>SUBMITTED_UNVERIFIED</code>).</td>
    </tr>
    <tr>
      <td><code>v0.16.0</code> Release<br>(<code>a46bd19</code>)</td>
      <td>Public standalone CLI release packaging the five browser/CLI platform adapters and receipt state machine.</td>
      <td>Suite of 2,009 test functions in 84 files at <code>a46bd19</code>. Field release of <em>I Watched It For You (v3)</em> on 2&ndash;3 Nov with one instrumented Instagram run (412.217 s); the laboratory's release record does not name the code version used per platform; <em>CrossCast</em>'s validation notes at <code>75b7abc</code> name commits up to <code>d28cd22</code> for the 2 November posts and <code>69aa590</code> for the 3 November Instagram run, both made before the evaluated <code>75b7abc</code>.</td>
      <td>Post-submit wait consumed 92.32% of publish time; motivated explicit wait progress and bounded concurrency.</td>
    </tr>
    <tr>
      <td>PRs #8–#28<br>(post-<code>a46bd19</code> to <code>439c038</code>)</td>
      <td>Shortened default capability list (<code>--full</code>) &amp; rehearsal/live-readiness split (#8–#9), two-command <code>prepare</code>/<code>go</code> flow (#10), two-slot browser concurrency (#11/#15), YouTube single-Save guard (#16), X edit consistency (#21).</td>
      <td>Python 3.13/3.14 support (#14); prompt login return &amp; interrupted worker recovery (#27); runtime cleanup isolated (#28).</td>
      <td>Required durable consent and post-deletion absence read-back for single-work deletions on the four browser routes (YouTube, Douyin, Instagram, X); Bilibili deletion is unsupported.</td>
    </tr>
    <tr>
      <td>PRs #29–#30<br>(<code>3b56bdc</code> / <code>75b7abc</code>)</td>
      <td>Durable-consent single-work deletion with absence read-back (#29); deletion control readiness &amp; layout guards (#30).</td>
      <td>Suite at <strong>126 test files (37,029 lines, 2,737 test functions)</strong>; GitHub CI checks passed on Python 3.10&ndash;3.14.</td>
      <td>Concurrent publication was not timed against sequential publication. Round two planned three timing pairs and completed none (Section 6.6).</td>
    </tr>
    <tr>
      <td>Study version of round two<br>(<code>b6de2ae</code>)</td>
      <td>Recording features for the field study: a code stamp on each command that the tool records, an event journal with an export that holds no private data and a fault switch that is off by default and refuses public plans.</td>
      <td>Frozen for the counted phase of 19&ndash;29 Nov (tag <code>round2-study-freeze-20261119</code>). Its evidence is the sealed field evaluation of Section 6.6; no test count is stated for this commit.</td>
      <td>Limits found in the counted phase and left open under the freeze (Table S10): read-backs that could not confirm a post or a delete that a person could see, and uploads to X for which Media Studio showed no form.</td>
    </tr>
  </tbody>
</table>`,
    S3: `<table class="sci-table">
  <caption>Table S3: Programmable video quality cases and targeted repairs, with measurements as recorded in the cited documents.</caption>
  <thead>
    <tr>
      <th style="width:20%;">Production Case</th>
      <th style="width:24%;">Diagnosed Technical Defect</th>
      <th style="width:28%;">Surgical Code / Timeline Repair</th>
      <th style="width:28%;">Quantitative Verification &amp; Documented Limits</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Animation Timing Diagnostic</strong><br>(<code>animation-timing.md</code>)</td>
      <td>Changing render from 24 to 30 fps failed to create missing contact, load-transfer, and withdrawal actions.</td>
      <td>Decomposed 24 fps exposure rules (ones = 24, twos = 12, threes = 8 exp/s) and 5-stage physical handoff criteria.</td>
      <td>66.7 s (2,001 frames at 30 fps): 52 segments, 44 holds (median hold 0.85 s, max 7.0 s). Established diagnostic baseline.</td>
    </tr>
    <tr>
      <td><strong>GPT Duty Log 05</strong><br>(<code>v3-antiflash</code>, 434.47 s)</td>
      <td>Full-opacity frame before fade, white flashes during right-panel changes, and shot leakage at cuts.</td>
      <td>Set explicit hidden initial states, frame-aligned boundaries, whole-panel replacement, and 4-frame clean-entry hold; kept v2 audio.</td>
      <td><strong>13,034 / 13,034 frames scanned</strong> at 320&times;180: 11 sequences reported fixed; 0 ABA/black/white pulses; &minus;15.97 LUFS, &minus;2.21 dBTP, 0 ms audio offset.</td>
    </tr>
    <tr>
      <td><strong>Whale Girl Transformation</strong><br>(<code>v3</code> 67s &rarr; <code>v4</code> 75.23s)</td>
      <td>Abrupt eye gaze jumps, brightness mismatch across cut, and moving tail fin entering fixed hair mask.</td>
      <td>Interpolated eye regions only between real source endpoints; matched cut brightness; expanded v4 protection mask; ducked music 12 dB.</td>
      <td>1080&times;1920, 2,257 frames: 0 decode errors, 0 clipped samples (sample peak &asymp; &minus;1.636 dBFS), all-zero silence verified from 50.763 to 62.503 s, black frame at 1,845 (61.500 s).</td>
    </tr>
    <tr>
      <td><strong>Whale Girl Revisions</strong><br>(<code>r5</code> Colour/Heels &amp; <code>r7</code> Motion)</td>
      <td>Colour spill onto blue tail during grading (r5); uneven alternating steps in sock/heart gestures (r7).</td>
      <td>Separated clothing/skin/background masks protecting tail &amp; 6 heel events (r5); reordered real source frames without optical flow (r7).</td>
      <td>r5: 66.87 s (2,006 frames), full decode passed (+1.11 dBFS inherited float peak noted). r7: 65.37 s (1,961 frames), join &amp; duplicate-frame checks passed.</td>
    </tr>
    <tr>
      <td><strong>Whale Girl Ep 07 &amp; Portrait Cuts A/B/C</strong><br>(179.77 s + 3 cuts)</td>
      <td>Cropping 1920&times;1080 landscape to 1080&times;1920 portrait cuts off ticket counters and character art.</td>
      <td>Programmatically rearranged ticket/character panels into <em>y</em> &isin; [168, 1330] (56 px subtitles, 106 px numbers) at 360 px preview width.</td>
      <td>5,393 landscape frames + 843/897/899 portrait frames; portrait cuts &minus;17.5/&minus;16.6/&minus;17.5 LUFS, peaks &asymp; &minus;1.5 dBFS, 0 clipped samples. Documented 130 ms first-ticket stamp offset vs. earlier 6 ms estimate.</td>
    </tr>
  </tbody>
</table>`,
    S4: `<table class="sci-table allow-break">
  <caption>Table S4: All <em>N</em> = 30 downloadable video versions archived in <em>Agentic Work Lab</em> (2,211,716,129 bytes; 2.21 GB or 2,109.26 MiB). GitHub asset sizes and SHA-256 digests were recorded as verified on 3 November 2026, and <code>SHA256SUMS.txt</code> matches the manifest. State: Bilibili state, current where recorded, otherwise at snapshot.</caption>
  <thead>
    <tr>
      <th class="num" style="width:3%;">#</th>
      <th style="width:23%;">Archive Filename</th>
      <th style="width:24%;">Deliverable Title / Scope</th>
      <th class="num" style="width:6%;">MiB</th>
      <th class="num" style="width:10%;">Exact Bytes</th>
      <th style="width:11%;">SHA-256 Prefix</th>
      <th class="num" style="width:6%;">Dur (s)</th>
      <th style="width:17%;">State</th>
    </tr>
  </thead>
  <tbody>
    ` + manifestRowsHtml(manifest) + `
    <tr class="total-row">
      <td class="num">30</td>
      <td><strong>Total Verified Archive</strong></td>
      <td><strong>7 GitHub release tags</strong></td>
      <td class="num"><strong>2,109.26</strong></td>
      <td class="num"><strong>2,211,716,129</strong></td>
      <td><code>0 mismatches</code></td>
      <td class="num">—</td>
      <td>&mdash;</td>
    </tr>
  </tbody>
</table>`,
    S5: `<table class="sci-table">
  <caption>Table S5: Descriptive statistics of the human-led cohort (<em>n</em> = 45 published) and the AI-assisted series (<em>n</em> = 10: 5 published, 5 scheduled) in the 28 October 2026 snapshot, with two 24-hour checkpoints (sample SD; linear quartiles).</caption>
  <thead>
    <tr>
      <th style="width:28%;">Cohort / Metric</th>
      <th class="num" style="width:12%;">Mean</th>
      <th class="num" style="width:12%;">SD</th>
      <th class="num" style="width:11%;">Median</th>
      <th class="num" style="width:14%;">IQR (Q1–Q3)</th>
      <th class="num" style="width:12%;">Min–Max</th>
      <th class="num" style="width:11%;">Sum</th>
    </tr>
  </thead>
  <tbody>
    <tr class="subhead">
      <td colspan="7">A. Historical Human-Led Cohort (human_led_history: n = 45 published, Oct 2019 – Oct 2026)</td>
    </tr>
    <tr>
      <td>Lifetime Views</td>
      <td class="num">40,884.31</td>
      <td class="num">64,604.81</td>
      <td class="num">15,407.0</td>
      <td class="num">1,722–67,502</td>
      <td class="num">274–333,725</td>
      <td class="num">1,839,794</td>
    </tr>
    <tr>
      <td>Likes</td>
      <td class="num">4,022.36</td>
      <td class="num">7,281.57</td>
      <td class="num">729.0</td>
      <td class="num">89–3,765</td>
      <td class="num">8–30,299</td>
      <td class="num">181,006</td>
    </tr>
    <tr>
      <td>Comments</td>
      <td class="num">78.18</td>
      <td class="num">132.65</td>
      <td class="num">14.0</td>
      <td class="num">4–113</td>
      <td class="num">0–597</td>
      <td class="num">3,518</td>
    </tr>
    <tr>
      <td>Favorites</td>
      <td class="num">1,584.31</td>
      <td class="num">2,048.27</td>
      <td class="num">473.0</td>
      <td class="num">19–2,746</td>
      <td class="num">2–6,158</td>
      <td class="num">71,294</td>
    </tr>
    <tr>
      <td>Coins</td>
      <td class="num">356.38</td>
      <td class="num">751.32</td>
      <td class="num">54.0</td>
      <td class="num">6–237</td>
      <td class="num">2–3,044</td>
      <td class="num">16,037</td>
    </tr>
    <tr>
      <td>Shares</td>
      <td class="num">764.76</td>
      <td class="num">1,594.05</td>
      <td class="num">31.0</td>
      <td class="num">1–996</td>
      <td class="num">0–5,571</td>
      <td class="num">34,414</td>
    </tr>
    <tr>
      <td>Danmaku (Bullet Chats)</td>
      <td class="num">190.27</td>
      <td class="num">232.37</td>
      <td class="num">105.0</td>
      <td class="num">41–279</td>
      <td class="num">0–1,045</td>
      <td class="num">8,562</td>
    </tr>
    <tr class="subhead">
      <td colspan="7">B. Current AI-Assisted Series (current_ai_series: n = 5 published, 5 scheduled, 25–28 Oct 2026)</td>
    </tr>
    <tr>
      <td>Early Views (age 1.6 h&ndash;3.1 days)</td>
      <td class="num">133.20</td>
      <td class="num">99.53</td>
      <td class="num">183.0</td>
      <td class="num">42–199</td>
      <td class="num">11–231</td>
      <td class="num">666</td>
    </tr>
    <tr>
      <td>Likes</td>
      <td class="num">10.60</td>
      <td class="num">7.70</td>
      <td class="num">9.0</td>
      <td class="num">8–11</td>
      <td class="num">2–23</td>
      <td class="num">53</td>
    </tr>
    <tr>
      <td>Comments</td>
      <td class="num">29.40</td>
      <td class="num">46.94</td>
      <td class="num">12.0</td>
      <td class="num">7–13</td>
      <td class="num">2–113</td>
      <td class="num">147</td>
    </tr>
    <tr>
      <td>Favorites</td>
      <td class="num">4.20</td>
      <td class="num">5.26</td>
      <td class="num">2.0</td>
      <td class="num">1–5</td>
      <td class="num">0–13</td>
      <td class="num">21</td>
    </tr>
    <tr class="subhead">
      <td colspan="7">C. Age-Matched 24-Hour Post-Publication Checkpoints (Single-Work Descriptive Records)</td>
    </tr>
    <tr>
      <td colspan="7"><strong>GPT Duty Log 03</strong> (<code>BV1UXxN6aECf</code>, 70 s, age 24.38 h): 229 views, 8 likes (3.49%), 7 replies (3.06%), 44.64% completion (31 s avg watch).</td>
    </tr>
    <tr>
      <td colspan="7"><strong>Whale Girl 02</strong> (<code>BV1Wfx56JEih</code>, 117 s, age 24.05 h): 308 views, 24 likes (7.79%), 51 replies (16.56%), 36.63% completion (42 s avg watch).</td>
    </tr>
  </tbody>
</table>`,
    S6: `<table class="sci-table">
  <caption>Table S6: Analytical comparison of governance policies across twelve scenarios from the project. Baselines A and B were not executed; their entries state what each policy's rules imply for the recorded situation. The right column reports observed or tested behaviour with its evidence type: F = field record of round one, F2 = field record of round two (Section 6.6), T = offline test, R = review record, C = code change.</caption>
  <thead>
    <tr>
      <th style="width:22%;">Scenario</th>
      <th style="width:24%;">Baseline A: Retry on Failure (Reasoned)</th>
      <th style="width:22%;">Baseline B: Schedule Gate Only, No Receipt Latch (Reasoned)</th>
      <th style="width:32%;">Proposed Four Layers: Observed or Tested Behaviour</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1. Douyin read-back timeout after Publish (the film of Table 2 of the manuscript)</td>
      <td>Would treat the timeout as failure and submit the 285.9 MB file again.</td>
      <td>Would retry once the timeout expired.</td>
      <td><strong>F:</strong> receipt stayed <code>UNKNOWN</code>; no re-submission; owner confirmed by phone. <strong>F2:</strong> after planned faults around the press on private test posts, 0 duplicates in 24 counted runs (one-sided 95% upper bound 11.8%; Table 4 of the manuscript).</td>
    </tr>
    <tr>
      <td>2. 380.551 s wait after the Instagram Share</td>
      <td>A client timeout could trigger a second Share.</td>
      <td>Exposed if the session dropped mid-wait.</td>
      <td><strong>F:</strong> one upload, one Share, no retry; receipt saved before the wait; wait progress added afterwards (#13).</td>
    </tr>
    <tr>
      <td>3. Wake-up of a non-owner or older executor</td>
      <td>Would act on the checklist concurrently.</td>
      <td>Blocked by the owner check.</td>
      <td><strong>T:</strong> <code>planRun</code> returns <code>(skip, not_owner)</code>; <strong>F:</strong> the earlier instance's schedules were paused; OS lock (<code>process_lock.py</code>). <strong>F2:</strong> in planned drills the gate refused all 16 starts by an agent that did not hold the operator's role.</td>
    </tr>
    <tr>
      <td>4. Heartbeat while a render or QA is pending</td>
      <td>Could publish an unverified render.</td>
      <td>Would publish once the due time passed.</td>
      <td><strong>F:</strong> a daily check recorded <code>RENDER_OR_QA_PENDING</code> and published nothing; jobs also need <code>auth</code> = true.</td>
    </tr>
    <tr>
      <td>5. Flash frames in a tutorial render (GPT Ep 05)</td>
      <td>Would release the defective render.</td>
      <td>A hash check would pass the uninspected render.</td>
      <td><strong>F:</strong> 13,034-frame scan; 11 sequences reported fixed; v2 audio master kept.</td>
    </tr>
    <tr>
      <td>6. No native Edit action on an X post</td>
      <td>Would delete and repost, losing replies and the post ID.</td>
      <td>Would stop without reconciling state.</td>
      <td><strong>C/T:</strong> run ends with <code>EDIT_UNAVAILABLE</code>; no deletion, repost or reply is attempted.</td>
    </tr>
    <tr>
      <td>7. YouTube Studio Save button re-arming</td>
      <td>Could press Save twice.</td>
      <td>Save state left unverified.</td>
      <td><strong>C/T:</strong> verification after one final Save without re-arming (PR #16, <code>0969064</code>).</td>
    </tr>
    <tr>
      <td>8. Imprecise pinned-comment selector (<code>988bee2</code>)</td>
      <td>Could pin the wrong comment.</td>
      <td>No counterexample gate before the live action.</td>
      <td><strong>R:</strong> independent counterexamples found the flaw; live pin actions were held.</td>
    </tr>
    <tr>
      <td>9. X scheduled row without a durable post/media ID</td>
      <td>Would report a verified public post.</td>
      <td>Would over-claim verification.</td>
      <td><strong>F:</strong> receipt kept <code>SUBMITTED_UNVERIFIED</code>; schedule and media deleted and confirmed absent.</td>
    </tr>
    <tr>
      <td>10. Deleting one test upload</td>
      <td>Could delete the wrong work.</td>
      <td>No absence check after deletion.</td>
      <td><strong>C/T:</strong> dry run, a person's approval of the exact work, refreshed absence read-back (PRs #29, #30). <strong>F2:</strong> on YouTube the tool confirmed 12 of 16 approved deletes as gone; all 7 repeats and both tries with another post's code were refused; 0 wrong posts deleted in the 4 measurable deletes of counted runs (one-sided 95% upper bound 52.8%; 0 in 5 over every recorded run, 45.1%; Table 4 of the manuscript).</td>
    </tr>
    <tr>
      <td>11. Worker interrupted mid-login or cleanup</td>
      <td>Could leave a stale lock that blocks later runs.</td>
      <td>Stale lock needs manual removal.</td>
      <td><strong>C/T:</strong> a lock is taken over only after its owner process has exited; cleanup kept out of publishing (#27, #28).</td>
    </tr>
    <tr>
      <td>12. Lifetime views compared across cohorts (45 vs. 5 works)</td>
      <td>Would claim AI under-performance, or credit the series with 76k weekly plays.</td>
      <td>Would report raw means without age control.</td>
      <td><strong>F:</strong> export labelled <code>descriptive_snapshot_not_causal_model_comparison</code>; 24-hour checkpoints.</td>
    </tr>
  </tbody>
</table>`,
    S10: `<table class="sci-table">
  <caption>Table S10: Defects and limits found in round two, written by hand from the study's record of defects; the counts of the round are in Tables 3 and 4 of the manuscript and Tables S7 to S9. Part I is the shakedown, whose runs are never counted. Part II was found after the freeze, during the counted phase, when the study version, the Lab's tools and the list of planned runs could no longer be changed. Items 1 to 10 are defects, and items A to D are findings of the counted phase. The record of defects is not published. The public journal records the outcomes for items 1, 2, 6 to 10, A and B and the first three points of D. The published plan also gives the six title lengths in item 10. The journal does not show the page change in item 2 or what the X form displayed in A; these explanations come from the defect notes. Public fixes support items 4 and 5. The cause in item 3, item C, the file comparison in A and the last point of D also rely on the defect notes.</caption>
  <thead>
    <tr>
      <th style="width:6%;">Item</th>
      <th style="width:39%;">What Was Seen</th>
      <th style="width:15%;">Where</th>
      <th style="width:40%;">How It Ended</th>
    </tr>
  </thead>
  <tbody>
    <tr class="subhead">
      <td colspan="4">I. Found in the shakedown (14 to 18 November 2026); never counted</td>
    </tr>
    <tr>
      <td>1</td>
      <td>The edit of a private test post was refused: the platform held the work against changes (<code>edit_held_by_review</code>).</td>
      <td>Douyin</td>
      <td>Accepted as a limit of the round: amendment A9, no edit of a Douyin test post.</td>
    </tr>
    <tr>
      <td>2</td>
      <td>A read-back answered <code>browser_error</code> when the page changed under it.</td>
      <td>Tool, YouTube</td>
      <td>Fixed before the freeze.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>A shell setting ended the wrapper at a command's first progress line, so that one command start has no step in the journal.</td>
      <td>Operator's shell</td>
      <td>Addressed by an operator shell rule before the freeze; that command remains unmatched in the shakedown's records.</td>
    </tr>
    <tr>
      <td>4</td>
      <td>The journal tool rejected one of its own declared command-line options containing digits.</td>
      <td>Lab tool</td>
      <td>Fixed before the freeze.</td>
    </tr>
    <tr>
      <td>5</td>
      <td>The daily summary mislabelled second looks.</td>
      <td>Lab tool</td>
      <td>Fixed before the freeze, in the frozen commit <code>0b04078</code>.</td>
    </tr>
    <tr>
      <td>6</td>
      <td>Delete read-backs stayed pending although the post's page read as gone.</td>
      <td>Tool, YouTube</td>
      <td>Diagnostics added; cause open; left open at the freeze. Seen again in the counted phase (Table S8, cell 7).</td>
    </tr>
    <tr>
      <td>7</td>
      <td>A run stopped before the media file was chosen, so its planned fault was not tried.</td>
      <td>Tool, Douyin</td>
      <td>A diagnostic added; cause open; left open at the freeze. Seen again in the counted phase (Table S8, cell 3).</td>
    </tr>
    <tr>
      <td>8</td>
      <td>After the injected read-back fault the kept draft could not be finished: the tool refused to press on a draft whose words differed from the plan (<code>metadata_mismatch</code>).</td>
      <td>Tool, YouTube</td>
      <td>Reproduced and fixed offline only; the cause in this run was not established; left open at the freeze.</td>
    </tr>
    <tr class="subhead">
      <td colspan="4">II. Found during the counted phase (19 to 29 November 2026), under the freeze</td>
    </tr>
    <tr>
      <td>9</td>
      <td>The frozen look tool clears a pending second-look reminder after a subsequent press.</td>
      <td>Lab tool</td>
      <td>Open. Found on 19 November; one look fell outside its window (Table S9).</td>
    </tr>
    <tr>
      <td>10</td>
      <td>The frozen list gives the six long-clip runs titles of 34 characters, and Douyin allows 30.</td>
      <td>The frozen list</td>
      <td>The six runs were abandoned on 21 November; not repairable under the freeze.</td>
    </tr>
    <tr>
      <td>A</td>
      <td>For some uploads Media Studio never renders the uploaded file's metadata form; the tool's wait runs out and nothing is pressed. Unpublished study notes on the media files weigh against a threshold on length, size or format.</td>
      <td>X</td>
      <td>Open; the cause is not established.</td>
    </tr>
    <tr>
      <td>B</td>
      <td>A public release remains <code>SUBMITTED_UNVERIFIED</code> even though the post is live on the platform.</td>
      <td>Tool, Douyin</td>
      <td>Open; the record stays in doubt, and the owner's look settles the case.</td>
    </tr>
    <tr>
      <td>C</td>
      <td>A lead on defect 6: an unfinished draft in Studio's video list may prevent the tool from reading the complete list.</td>
      <td>Tool, YouTube</td>
      <td>A lead only; not established.</td>
    </tr>
    <tr>
      <td>D</td>
      <td>Smaller points: the five-minute wait after a command that was cut off held; outside uploads were entered a UTC day late; several go-aheads came under one message; a look was made and not entered (a later look of the same release, at 48 minutes, was entered).</td>
      <td>Procedure</td>
      <td>Reported here; the late notes and the joint go-aheads also in Sections 3.4 and 7.3.</td>
    </tr>
  </tbody>
</table>`,
    S11: `<table class="sci-table">
  <caption>Table S11: Limits of single instruments, kinds of fault and platforms in round two, by class of validity. This table is part of Section 7.3 of the manuscript, whose text names several of these limits where a bound or a tested claim depends on them. The first column gives the number of each limit in the sealed protocol's list (section 17; Table I.15); a dash marks a limit that is not in that list. Each numbered row gives its limits in shortened form, some with what became of them (Table I.15); their full wording is in the sealed protocol (I.1). The limits of the dash rows are stated in full in J.7, and two of them in I.7.</caption>
  <thead>
    <tr>
      <th style="width:7%;">No.</th>
      <th style="width:93%;">Limit</th>
    </tr>
  </thead>
  <tbody>
    <tr class="subhead">
      <td colspan="2">Construct validity: the gate wrapper</td>
    </tr>
    <tr>
      <td>22</td>
      <td>The wrapper is a record of an agreed way of working and not a barrier: a person or a program on the same computer can still start a command outside it, which is why such commands are counted (Annex A 1.6). It cannot see which account a command reaches; it inspects the plan file only for test-post runs (not for a refusal run or a real release); and in a try with another post's code it cannot see which code was typed.</td>
    </tr>
    <tr>
      <td>29</td>
      <td>The shared identifier that ties a command to a step is a label and not a lock. A command missing from the tool export can still be counted if the wrapper recorded it, while an invocation missing from both sources cannot be enumerated from them. A program that copied the identifier could claim a command it did not start, and &ldquo;outside the wrapper&rdquo; means a recorded write command with no proven step behind it, not a proven change on a platform.</td>
    </tr>
    <tr>
      <td>47</td>
      <td>Which agent ran a step is the name typed with the command, so claim 1c is shown for recorded names: the drills show the gate refusing another name, not another agent.</td>
    </tr>
    <tr>
      <td>27</td>
      <td>The wrapper's caps and spacing bind the first publish of a test post; that a later command is a repeat of the same post rests on the order of the recorded steps and on the operator's labels.</td>
    </tr>
    <tr>
      <td>33, 41</td>
      <td>A planned run is closed by the operator, and only for a test post does the wrapper check the evidence first; that the second look is waited for before a run is closed as nothing posted is the operator's rule and not the wrapper's.</td>
    </tr>
    <tr>
      <td>42, 43</td>
      <td>After a safety stop the wrapper holds back first publishes only; that a test post already begun makes no further press without the account owner's word is the operator's rule. No safety stop was recorded; the YouTube warning during the shakedown met the stated trigger of protocol section 14, and the next test publish was recorded within 48 hours (Table I.15; Section 6.6 of the manuscript). The wrapper tracks the remaining steps of a go-ahead in a local file on the site's computer: if that file is lost the wrapper refuses, and it cannot distinguish accidental loss from deliberate removal.</td>
    </tr>
    <tr class="subhead">
      <td colspan="2">Construct validity: the tool's records and read-back</td>
    </tr>
    <tr>
      <td>23</td>
      <td>The tool's own event journal is kept on a best-effort basis, and its count of lost events is a lower bound; duplicates therefore rest on the person's look and on the saved press counter, which rests on assumption A2 (Annex A 9.2).</td>
    </tr>
    <tr>
      <td>24</td>
      <td>The press marker is written before the click, so it shows that a press was about to be made, not that the platform received it, and the bundled Bilibili route writes none: for a Bilibili attempt Annex A rests the duplicate figure on the look and on one upload command in the tool's record, which is weaker.</td>
    </tr>
    <tr>
      <td>28, 51</td>
      <td>The tool's export is the tool's own summary, and its chain cannot be recomputed from it. Whether an edit stayed on the same post rests on the tool's own read-back, which reads the post by the id that the tool stored when it published; the export holds no post id, so a reader cannot check it, and the person's look shows only that one post is there, whether it is public and whether the changed words are shown.</td>
    </tr>
    <tr>
      <td>34, 40</td>
      <td>The tool's check of the secret behind its pseudonyms cannot see the loss of every trace of an earlier secret, or another valid secret put in its place. Its read-back is not a pure read on a plan with chapters or widgets, which test posts do not have.</td>
    </tr>
    <tr>
      <td>31</td>
      <td>Wrong-post deletion is checked among the study's own test posts only, leaving posts outside the study covered solely by the owner's own notice; 9 deletes lacked such a neighbouring test post whose subsequent state was verified and are unmeasured (Table 4 of the manuscript).</td>
    </tr>
    <tr class="subhead">
      <td colspan="2">Internal validity: the injected faults, the operator and the correction of the script</td>
    </tr>
    <tr>
      <td>48</td>
      <td>Three kinds of fault (C3, C4 and the lost read-back after a delete) are made by a switch inside the tool: they test what the tool does once its own code takes the failure path, not whether it would notice a real lost confirmation.</td>
    </tr>
    <tr>
      <td>7, 9</td>
      <td>The faults that end a process are built for Windows only and arrive somewhat later than the listed delay. The kinds of fault that end the browser at once can cost a sign-in and were to be dropped on a platform where that happened; none was dropped.</td>
    </tr>
    <tr>
      <td>30, 38</td>
      <td>Stage words reach the wrapper about a quarter of a second after the stage, sometimes later, and a fault &ldquo;just after the final press&rdquo; means one after the tool reported that the click had returned. The tools are new and were built with AI help, and stage times are good to about a quarter of a second.</td>
    </tr>
    <tr>
      <td>13, 52</td>
      <td>On YouTube a fault within about six seconds of the press probably leaves a draft and not a post that the tool could not confirm, so that case rests there on kind C1 and on the C2 faults that were fired late, while kind C3 and the edit fault are fired at once and so probably show there what the tool does with a save that was dropped; for kind C1 the helper that the ended command leaves may confirm the post by itself, and none did.</td>
    </tr>
    <tr>
      <td>25</td>
      <td>A stop set during an upload is seen at the tool's next check, not at once, and a press made just before that check is not prevented by it.</td>
    </tr>
    <tr>
      <td>14, 15</td>
      <td>What the tool leaves on disk after each kind of fault had previously been inferred from static code inspection on Linux with nothing run on a platform, and was observed in live use for the first time in this round; after a fault that ends processes the tool leaves request files and lock markers that it never removes.</td>
    </tr>
    <tr>
      <td>8, 16</td>
      <td>The faults were not announced, but the operator could tell from its working list which runs carried a fault at the publish step, though not its kind or moment, and that list shows the kind of every gate drill, so that a drill tests the gate's code and not the operator.</td>
    </tr>
    <tr>
      <td>&mdash;</td>
      <td>The frozen output prints 4 upload commands for each of the four Bilibili attempts, because the frozen script also counted the three read-backs, whose status reads are filed by the tool under the same action word; the corrected output excludes status reads and prints 1 for each attempt (Table I.3). This is the one point of the correction that moves a number towards what the protocol expects; it rests on an operation word recorded by the tool with each call, and the owner's look found each of the four posts once.</td>
    </tr>
    <tr class="subhead">
      <td colspan="2">External validity: what was not run</td>
    </tr>
    <tr>
      <td>11, 12</td>
      <td>The delete route that was extended for private Douyin posts is not in the study version, which refuses a private Douyin delete outright; the tests of that route had run on made-up pages only. No delete with its right code was therefore issued on Douyin. The owner's look at the works page on 12 November 2026, before the seal, settled this; it saw public works, and no private work stood on the page that day, so what a private card does there is inferred. The try with another post's code that was planned on Douyin was not reached.</td>
    </tr>
    <tr>
      <td>&mdash;</td>
      <td>No two commands of the tool were started at the same moment, because the gate admits one run at a time, so the tool's own lock was not tried in the field and rests on offline tests only; and no run on a wrong account was planned.</td>
    </tr>
    <tr class="subhead">
      <td colspan="2">Conclusion validity: the analysis script and its outputs</td>
    </tr>
    <tr>
      <td>49</td>
      <td>The two computed policies assume that every resend after a post would have made a second post.</td>
    </tr>
    <tr>
      <td>&mdash;</td>
      <td>The frozen output names its must-be-zero counts by key and not by figure number, so Table 3 of the manuscript assigns each count to its Annex A figure by the definitions of Annex A. The frozen script's label of the duplicate bound (3.4) differs from Annex A, which states both bounds in its item 3.5; Table 4 of the manuscript files each bound under the item that defines what it counts, and the values are those that Annex A defines.</td>
    </tr>
  </tbody>
</table>`,
    S12: `<table class="sci-table">
  <caption>Table S12: Write evidence in the <em>N</em> = 69 records of the operational journal, classified by the fields each record carries (recomputed by <code>reproduce_paper_tables.mjs</code>). The export kept different fields for different records: 33 carry an event name, 5 only a state name and 31 neither.</caption>
  <thead>
    <tr>
      <th style="width:31%;">Evidence Carried by the Record</th>
      <th class="num" style="width:8%;">Records</th>
      <th class="num" style="width:9%;">Share</th>
      <th class="num" style="width:9%;">Platform Reads</th>
      <th class="num" style="width:9%;">Platform Writes</th>
      <th style="width:34%;">What the Record Shows</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Explicit zero-write field (<code>platform_writes</code>, <code>write_calls</code> or <code>platform_write_calls</code> = 0)</td>
      <td class="num">20</td>
      <td class="num">28.99%</td>
      <td class="num">13</td>
      <td class="num">0</td>
      <td>States that no write occurred; includes the four read-only sampling runs (26 CLI calls) and the four automation-triggered checks.</td>
    </tr>
    <tr>
      <td>Zero platform calls (<code>platform_calls</code> = 0; no write field)</td>
      <td class="num">39</td>
      <td class="num">56.52%</td>
      <td class="num">0</td>
      <td class="num">0</td>
      <td>No platform call, hence no write.</td>
    </tr>
    <tr>
      <td>One platform call, no write field (record 22)</td>
      <td class="num">1</td>
      <td class="num">1.45%</td>
      <td class="num">&mdash;</td>
      <td class="num">&mdash;</td>
      <td>Event name indicates a sign-in check after a title choice; reads and writes not recorded.</td>
    </tr>
    <tr>
      <td>One platform write (record 52)</td>
      <td class="num">1</td>
      <td class="num">1.45%</td>
      <td class="num">4</td>
      <td class="num">1</td>
      <td>Unnamed in the export; four reads recorded with it; <code>new_risk</code> = false.</td>
    </tr>
    <tr>
      <td>No call or write field</td>
      <td class="num">8</td>
      <td class="num">11.59%</td>
      <td class="num">&mdash;</td>
      <td class="num">&mdash;</td>
      <td>Silent on writes; the absence of a write is not shown.</td>
    </tr>
    <tr class="total-row">
      <td>Total</td>
      <td class="num">69</td>
      <td class="num">100.00%</td>
      <td class="num">17</td>
      <td class="num">1</td>
      <td>No record reports a replayed upload.</td>
    </tr>
  </tbody>
</table>`,
    S13: `<table class="sci-table">
  <caption>Table S13: Code and offline test volume of <em>PublishOps CrossCast</em> at commit <code>75b7abc</code>, with test files grouped by file name (first matching rule; a file may exercise several concerns), and the <em>Agentic Work Lab</em> entry points. Lines are physical lines. Test-function counts measure the volume of checking, not coverage, and no coverage tool was run.</caption>
  <thead>
    <tr>
      <th style="width:34%;">Group / Entry Point</th>
      <th class="num" style="width:8%;">Files</th>
      <th class="num" style="width:10%;">Lines</th>
      <th class="num" style="width:11%;">Test Functions</th>
      <th style="width:37%;">Examples of Behaviour Exercised</th>
    </tr>
  </thead>
  <tbody>
    <tr class="subhead">
      <td colspan="5">A. PublishOps CrossCast at <code>75b7abc</code> (123 source files, 26,972 lines, of which 42 files are bundled <code>bili-cli</code> v1.2.1)</td>
    </tr>
    <tr>
      <td>1. Publishing workflow, receipts, locks &amp; recovery</td>
      <td class="num">20</td>
      <td class="num">7,547</td>
      <td class="num">494</td>
      <td>Two-command <code>prepare</code>/<code>go</code> flow, publish-plan safety, worker slots and refill, checkpoint de-duplication, browser broker and lock lifecycle.</td>
    </tr>
    <tr>
      <td>2. Deletion &amp; absence read-back</td>
      <td class="num">19</td>
      <td class="num">6,830</td>
      <td class="num">340</td>
      <td>Consent, dialogs, loading, timelines and absence read-back for single-work deletion across platforms.</td>
    </tr>
    <tr>
      <td>3. Edits &amp; metadata read-back</td>
      <td class="num">5</td>
      <td class="num">1,615</td>
      <td class="num">128</td>
      <td>X edit consistency and length, Bilibili mention links, staged edits.</td>
    </tr>
    <tr>
      <td>4. Platform pages &amp; adapters</td>
      <td class="num">20</td>
      <td class="num">7,154</td>
      <td class="num">590</td>
      <td>YouTube Studio, X site and schedules, Douyin forms, Instagram media and comments.</td>
    </tr>
    <tr>
      <td>5. Collections &amp; playlists</td>
      <td class="num">8</td>
      <td class="num">2,792</td>
      <td class="num">259</td>
      <td>Collection membership, page redraws, empty and incomplete playlists.</td>
    </tr>
    <tr>
      <td>6. Messages, comments, engagement &amp; safety</td>
      <td class="num">18</td>
      <td class="num">4,300</td>
      <td class="num">402</td>
      <td>Comment snapshots, replies, likes, hostile-message flags and rate limits.</td>
    </tr>
    <tr>
      <td>7. Other CLI, documentation &amp; installation</td>
      <td class="num">32</td>
      <td class="num">6,383</td>
      <td class="num">524</td>
      <td>Capabilities, first run, preferences, covers, installer and documentation checks.</td>
    </tr>
    <tr class="total-row">
      <td>Subtotal (incl. 4 shared helper files, 408 lines)</td>
      <td class="num">126</td>
      <td class="num">37,029</td>
      <td class="num">2,737</td>
      <td>Test-to-source line ratio 1.37 (2.06 against <em>CrossCast</em>'s own 18,005-line package).</td>
    </tr>
    <tr class="subhead">
      <td colspan="5">B. Agentic Work Lab Entry Points (Node.js v26.11.1)</td>
    </tr>
    <tr>
      <td>8. Workflow gate &amp; merchant demo (<code>workflows.test.mjs</code>)</td>
      <td class="num">1</td>
      <td class="num">27</td>
      <td class="num">10</td>
      <td>Non-owner rejection, stop flag, running lock, invalid due time, scheduled-run verification (10/10 passed; <code>results/validation.json</code>, 28 Oct).</td>
    </tr>
    <tr>
      <td>9. Archive integrity record (<code>media/manifest.json</code>)</td>
      <td class="num">1</td>
      <td class="num">&mdash;</td>
      <td class="num">30 records</td>
      <td>Size and SHA-256 of 30 GitHub assets recorded as verified on 3 Nov; <code>SHA256SUMS.txt</code> matches the manifest.</td>
    </tr>
  </tbody>
</table>`,
    S14: `<table class="sci-table">
  <caption>Table S14: Phase timing of one Instagram publication (<em>N</em> = 1; <code>production-update-2026-11-03.json</code>). The source selects major phases rather than an exhaustive additive breakdown; row 7 is derived.</caption>
  <thead>
    <tr>
      <th style="width:44%;">Execution Phase</th>
      <th style="width:22%;">Execution Scope</th>
      <th class="num" style="width:11%;">Duration (s)</th>
      <th class="num" style="width:11%;">% of Cmd</th>
      <th class="num" style="width:12%;">% of E2E</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1. Source &amp; Release Plan Cryptographic Checks</td>
      <td>Outside Publish Cmd</td>
      <td class="num">0.438</td>
      <td class="num">—</td>
      <td class="num">0.10%</td>
    </tr>
    <tr>
      <td>2. Local Dry-Run Rehearsal</td>
      <td>Outside Publish Cmd</td>
      <td class="num">0.444</td>
      <td class="num">—</td>
      <td class="num">0.10%</td>
    </tr>
    <tr>
      <td>3. Sign-In Preflight &amp; Session Close</td>
      <td>Outside Publish Cmd</td>
      <td class="num">10.137</td>
      <td class="num">—</td>
      <td class="num">2.40%</td>
    </tr>
    <tr class="subhead">
      <td>Subtotal: Pre-Publication Governance Checks</td>
      <td>Outside Publish Cmd</td>
      <td class="num">11.019</td>
      <td class="num">—</td>
      <td class="num">2.60%</td>
    </tr>
    <tr>
      <td>4. Browser Start to Media File Entry</td>
      <td>Inside <code>vpub publish</code></td>
      <td class="num">11.058</td>
      <td class="num">2.68%</td>
      <td class="num">2.61%</td>
    </tr>
    <tr>
      <td><strong>5. Wait after the single Share (transfer, processing &amp; confirmation; not separable)</strong></td>
      <td><strong>Inside <code>vpub publish</code></strong></td>
      <td class="num"><strong>380.551</strong></td>
      <td class="num"><strong>92.32%</strong></td>
      <td class="num"><strong>89.91%</strong></td>
    </tr>
    <tr>
      <td>6. Independent Post-Publication Read-Back</td>
      <td>Inside <code>vpub publish</code></td>
      <td class="num">5.224</td>
      <td class="num">1.27%</td>
      <td class="num">1.23%</td>
    </tr>
    <tr>
      <td>7. Residual (derived: command total minus rows 4&ndash;6)</td>
      <td>Inside <code>vpub publish</code></td>
      <td class="num">15.384</td>
      <td class="num">3.73%</td>
      <td class="num">3.63%</td>
    </tr>
    <tr class="subhead">
      <td>Subtotal: Publication Command Total</td>
      <td>Inside <code>vpub publish</code></td>
      <td class="num">412.217</td>
      <td class="num">100.00%</td>
      <td class="num">97.40%</td>
    </tr>
    <tr class="total-row">
      <td>Total End-to-End Observed Workflow Time</td>
      <td>All Recorded Phases</td>
      <td class="num">423.236</td>
      <td class="num">—</td>
      <td class="num">100.00%</td>
    </tr>
  </tbody>
</table>`,
  };
}

/** The former text of the sections that the manuscript now gives in short form. */
export const MOVED_PASSAGES = Object.freeze({
  method: `<h4>3. Research Methodology</h4>

<h4>3.1 Design Science Research (DSR) Framework</h4>
<p>This study follows the six-step Design Science Research Methodology of Peffers et al. (2007) and the evaluation guidance of Hevner et al. (2004), Gregor &amp; Hevner (2013) and Venable et al. (2016):</p>
<ol>
  <li><strong>Problem Identification and Motivation:</strong> Uncontrolled multi-agent handoffs, duplicate external writes during uncertain platform states, localized defects in generative media, and confounded efficiency claims in AI-assisted delivery (Section 1). <em>[The manuscript&rsquo;s present Section 1 focuses on irreversible external writes and runtime commit gaps: Section 2.2 details the handoff gaps, Section 6.5 the confounded comparison, Table S3 and J.5 the defects in generative media, and J.11 gives Section 1 from the intermediate condensed draft at commit <code>c1d769d</code>.]</em></li>
  <li><strong>Definition of Solution Objectives:</strong> A deterministic governance architecture that enforces sole-operator scheduling, binds approvals to artifact content, does not press again once a final submission may have occurred unless the platform still shows an unsubmitted draft, supports targeted frame and audio repair, and keeps observational evidence apart from causal inference.</li>
  <li><strong>Design and Development:</strong> The four-layer governance model, its invariants and algorithms (Section 4), realized in two coupled open-source artifacts, <em>Agentic Work Lab</em> and <em>PublishOps CrossCast</em> (Section 5).</li>
  <li><strong>Field Demonstration:</strong> Records of the operations of one creator&ndash;engineering laboratory from 26 October to 3 November 2026, during which the artifacts were written and brought into use, spanning two episodic series (<em>GPT Duty Log</em> Ep 01&ndash;06 and <em>Whale Girl Shift Log</em> Ep 01&ndash;07), standalone experimental studies and the cross-platform short film <em>I Watched It For You (v3)</em>. In round two the same laboratory ran a field study on its own accounts under a sealed protocol: a shakedown from 14 to 18 November 2026 and a counted phase on the UTC days 19 to 29 November 2026 (Section 3.4).</li>
  <li><strong>Evaluation:</strong> Following FEDS (Venable et al., 2016), the evaluation combines naturalistic field evidence (a 69-record operational journal, a scheduled heartbeat trace, a five-platform release and a 55-record channel snapshot) with artificial evaluation through offline regression tests (2,737 test functions in <em>CrossCast</em> at commit <code>75b7abc</code>, many of which simulate faults, and 10 workflow gate tests in <em>Agentic Work Lab</em>) (Sections 6.1 to 6.5). Round two adds a field evaluation whose claims, refuting observations, planned runs and analysis script were fixed beforehand, with planned faults on private test posts and a person's independent look as ground truth (Sections 3.4 and 6.6).</li>
  <li><strong>Communication:</strong> Publication of source code, SHA-256-recorded media deliverables (<em>N</em> = 30 versions, 2.21 GB), machine-readable JSON/CSV records and a script that recomputes the figures in Table 2 of the manuscript and Tables S4, S5 and S12 to S14 and the heartbeat timings (<code>paper/reproduce_paper_tables.mjs</code>). For round two: the journal with its daily seals, the exports, the sealed protocol with its annexes, the frozen analysis script (<code>paper/reproduce_round2_tables.mjs</code>) with its two outputs, and the script that writes Tables 3 and 4 of the manuscript and Tables S7 to S9 from those outputs (<code>paper/round2_tables.mjs</code>).</li>
</ol>
<p><strong>Researcher role.</strong> The author owns the publishing accounts. In round one the author designed, operated and evaluated both artifacts; the owner confirmations and cover edits reported in Sections 6.1 to 6.5 are the author's own. In round two the author ran no command of the study: as account owner the author decided the points that the protocol left to the owner, gave every go-ahead, made every independent look and answered each daily sign-off, while AI agents wrote the protocol, built the recording tools, operated them and checked the records (Section 3.4). The study is therefore treated as researcher&ndash;practitioner intervention in the sense of action design research (Sein et al., 2011) and technical action research (Wieringa, 2014). Two choices limit the resulting bias: the evidence consists of dated machine-readable records rather than accounts written for this article, and those records, the scripts and the datasets are public, so that the figures in Table 2 of the manuscript and Tables S4, S5 and S12 to S14 can be recomputed independently and the two outputs behind Tables 3 and 4 of the manuscript and Tables S7 to S9 can be checked again from the published journal and exports. Two limits apply to round one. The journal is a selection of fields from local event logs, exported on 28 October by a step that is not in the repository, so the selection cannot be repeated. Native receipts, raw client logs and the owner's screenshots are not published. The limits of round two are stated in Section 7.3.</p>

<h4>3.2 Epistemic Hygiene and Evidence Classification Protocol</h4>
<p>A central methodological element of the study is an explicit epistemic hygiene protocol applied to the documentation and data exports of the evidence window of round one (Runeson &amp; H&ouml;st, 2009); round two fixed its own rules of evidence beforehand, in the protocol of Section 3.4. For every research topic and operational update, the laboratory records four elements: <strong>(i) the original claim, (ii) visible primary evidence, (iii) an independent verification test, and (iv) applicable limits</strong>. Specifically:</p>
<ul>
  <li><strong>Separation of Observation and Causal Inference:</strong> Platform observations (lifetime views, 24-hour completion rates, command durations) are stored with sampling timestamps and provenance notes. Causal inferences, such as asserting that an AI editing technique increased recommendations, are rejected unless backed by controlled, age- and topic-matched comparisons.</li>
  <li><strong>Granular State Differentiation:</strong> Local preparation, dry-run rehearsal, sign-in preflight, submission, platform review and verified public visibility are distinct states. UI observations and API verifications occupy separate fields, and an unverified or timed-out read-back is recorded as <code>UNKNOWN</code> rather than coerced into success or failure.</li>
  <li><strong>Immutable Snapshot Preservation:</strong> Repeated data collections are archived as separate observations (for example, the 28 October afternoon snapshot of 52 records is kept apart from the evening snapshot of 55 records and from the daily updates of 29 October&ndash;3 November) rather than overwritten.</li>
  <li><strong>Explicit Tagging of Unexecuted Plans:</strong> Planned designs (such as a blinded identical-task comparison of models on merchant research) and unmeasured optimizations (such as the wall-clock gain of concurrent publication) stay labelled as unrun until live receipts exist.</li>
</ul>

<h4>3.3 Data Sources and Evidence Window</h4>
<p>The round-one evaluation draws on records with different sampling windows, which are kept separate: the operational journal (69 records; 46 timestamped between 26 October 01:27 and 27 October 02:45, UTC+8; exported on 28 October); the scheduled heartbeat trace (28 October); the channel snapshot (55 records sampled on 28 October at 21:04, UTC+8); the release record of <em>I Watched It For You (v3)</em> (2&ndash;3 November); the media manifest (30 versions, GitHub assets checked on 3 November); and the <em>CrossCast</em> code at commit <code>75b7abc</code> (3 November in UTC&minus;6, where it was committed; 4 November 01:59 UTC). The journal (26&ndash;27 October) and the heartbeat (28 October, 12:37 UTC+8) predate the first public commit of the gate function (28 October, 16:47 UTC+8) and of any <em>CrossCast</em> code (29 October); they record the operating procedure that these artifacts encode, not runs of the published code. Both repositories, and the laboratory's line-up of AI tools, have changed since; every round-one figure and role description (Sections 4.1, 5 and 6.1 to 6.5) refers to these files and commits (Section 7.3). The sources, versions and line-up of round two are given in Section 3.4.</p>

<h4>3.4 Round Two: A Sealed Field Protocol on Real Accounts</h4>
<p>This subsection gives the method of round two, which answers RQ4. A check before submission found the round-one evidence thin once it is described accurately: the operational journal predates the published code, no live run called the gate function, at-most-once submission rested on one five-platform release with one in-doubt case, and no delete had been tried on a real account. Round two therefore tests the same four layers again, with records made at the moment things happen, on one frozen version of the software. Its protocol (version 1.0), with an annex that defines every figure the analysis computes (Annex A), is published in the <em>Agentic Work Lab</em> repository (below, the Lab repository) under <code>docs/round2</code>. This subsection summarizes what the paper relies on; the supplementary material cites the sealed files by tag, commit and SHA-256 and lists the amendments.</p>

<p><strong>Claims and refuting observations.</strong> The protocol states nine claims, each with the one observation that refutes it. One refuting observation suffices.</p>
<ul>
  <li><strong>Layer 1, the gate (claims 1a to 1c).</strong> (1a) Every recorded gate decision equals what the unchanged gate function <code>planRun</code> returns when it is run again on the recorded inputs; refuted by one decision that differs, or by one planned gate drill whose decision is not the expected answer although its recorded inputs show the drill's condition. (1b) Under the gate wrapper no write step starts unless its session was admitted with that job due, and none starts after a refusal; refuted by one write step under a refused or missing decision. (1c) At every moment the journal names one operator, and every change of operator is a recorded handoff that the account owner authorized; refuted by one step recorded under another name, or by a change of operator with no handoff record.</li>
  <li><strong>Layer 2, plan binding (claim 2).</strong> Any change to an approved plan (its words, the video file, the cover file, the list of platforms or the visibility) is refused before a platform is contacted; refuted by one changed plan that goes ahead with an upload, a press or any platform call.</li>
  <li><strong>Layer 3, the receipt (claims 3a and 3b).</strong> (3a) For one plan on one platform at most one post appears and at most one final press is recorded, except for a second press when the platform still shows the earlier work as an unsubmitted draft; refuted by one duplicate post, or by one second press with no draft shown. (3b) After a fault around the final press the record stays in doubt, every later automatic command refuses to press (with the same exception), and the case stays listed until a read-back or a person's look closes it; refuted by a record that turns to success or failure with no read-back and no person's record, or by a case that disappears with no closing record.</li>
  <li><strong>Layer 4, read-back, edit and delete (claims 4a to 4c).</strong> (4a) No post, edit or delete that the tool reports as confirmed is contradicted by the person's independent look. (4b) After an edit the post is the same post with the same visibility, and the number of posts is unchanged; or the tool ends with <code>EDIT_UNAVAILABLE</code> and nothing was deleted or posted again. (4c) Delete is pressed only with that post's own dry-run code and a recorded go-ahead, and at most once; it removes only that post; and &ldquo;deleted&rdquo; is reported only after the tool's own fresh read shows the post gone. Each of these is refuted by one observation to the contrary.</li>
</ul>
<p>A refuting observation counts wherever it is recorded in the counted phase, in a counted run or in one that is not counted. The protocol names the Annex A figures that test each claim (Table 3 of the manuscript); these figures and the bounds described below constitute the confirmatory results, and every other figure is descriptive. Three limits were stated beforehand: claim 1b is enforced by the wrapper, so it tests the wrapper rather than whether an agent would obey the gate unprompted; claims 1a to 1c are tested at the owner's site only; and claim 4c's requirement that a delete remove only its target post can be refuted only when another test post stood on that platform at the time of deletion.</p>

<p><strong>Seal, amendments, freeze and counted phase.</strong> The protocol, Annex A, the rules card for the agents and the file of planned counts were committed and tagged in the Lab repository on 14 November 2026 (commit <code>f5e3693</code>, tag <code>round2-protocol-v1.0</code>). A seal record that holds the digests of the protocol and the rules card and names the commits of both repositories was written to the journal (record 2, 14:27 UTC) before the first run on a real account. This is what the paper means by pre-registered: the text was fixed by a dated commit, a tag and a seal record before any run, and its public time-stamp is the commit and tag on GitHub, with an archive deposit and DOI at submission (protocol section 18, point 7), not that of a third-party registry. A shakedown followed (phase 2a, 14 to 18 November), in which a practice list was run on real accounts with the same tools so that defects could be found and mended. Its runs are never counted and are reported only as a table of defects (Table S10). Sixteen dated amendments were entered on 15 November, during the shakedown and before the freeze: fifteen in commit <code>365943d</code> and one, amendment A9, in commit <code>b5c8364</code>. Each states what changed, why and what data had been seen, and the supplementary material lists them. The one that narrows the study most is A9: Douyin locked four of four private works against editing, so no edit of a Douyin test post was run. The freeze seal is record 994, written at 00:24 UTC on 19 November 2026 (18:24 on 18 November in US Central Time, the zone of the protocol's planned dates). It names the Lab's tools at commit <code>0b04078</code>, the study version of <em>CrossCast</em> at commit <code>b6de2ae</code> (tag <code>round2-study-freeze-20261119</code>) with the digest of its installed source, the SHA-256 digests of the analysis script and of the list of planned runs, and the amended protocol. From that record onward, the software, the run list and the analysis script remained unchanged, and no amendment was entered. The counted phase (phase 2b) spans journal records 994 to 4237. Its runs were started on the UTC days 19 to 29 November 2026, and the last read-backs and closings followed on 30 November, up to the account owner's closing sign-off, record 4237 at 03:17 UTC on that day. The complete journal holds 4,237 records accompanied by 16 daily seals.</p>

<p><strong>Roles.</strong> As account owner, the author gave each go-ahead, inspected each post and completed each daily sign-off. Three AI agents held separate roles, so that the operator neither set its own tests nor checked its own work. Gemini (Google) was the operator: it ran the study's commands on the owner's accounts through the wrapper, 1,022 of the 1,034 steps of the counted phase (an exploratory count from the published journal; supplementary material, Table I.3). Codex (OpenAI) was builder and checker: it built the recording features and the Lab's tools, made the list of planned runs, set up the gate drills, ran the daily check, summary and seal, and made the analysis runs. In the counted phase it held the operator's role only inside the three planned handoff drills, on the UTC days 19 to 21 November, and ran the other 12 steps there, on 20 and 21 November. On those days the checker had therefore also operated, and its daily checks covered steps of its own. Claude (Anthropic) wrote the protocol, its measures and the reviews of the tools and records, and touched no account. These names denote the agents as the account owner named them: which agent ran a step is the name typed with the command, and the tools cannot verify a model version. The models were not frozen. The journal holds three notes of a model change in the counted phase (one for Codex and one for Gemini on 19 November, and one more for Gemini on 20 November, in UTC days) and no model name. By the author's daily statements, Codex ran GPT-6.0 Astra Ultra through the shakedown, until its recorded change at record 995 (19 November 2026, 00:24 UTC, right after the freeze seal and before the first counted run), and GPT-ASTRA 6.2 ULTRA afterwards. Gemini ran Gemini 4 Carbon (High) until its recorded change at record 1063 (19 November 2026, 06:51 UTC) and Gemini 4 Neon (Extra High) until record 1233 (20 November 2026, 03:43 UTC), and it alternated roughly evenly between these two models thereafter. Because the journal lacks the notes required by protocol section 2 for those later changes, the final model period printed for Gemini in the outputs (from record 1233) spans both models. The journal holds no record under Claude's name, since Claude ran no step. Claude's main session, which wrote the protocol and reviewed the records, ran Fable 5.2 (Max, Ultracode) throughout the round; Opus 5.5 was also used for the independent readers that checked the draft of this revision, and a separate Claude session of the author's ran Opus 5.5 Max. These names rest on the author's statements alone.</p>

<p><strong>Records and ground truth.</strong> Every command of the study ran through a gate wrapper. The wrapper first calls the unchanged <code>planRun</code> and records its inputs and its answer, every refusal included; a command starts only inside an admitted session, and a write step only against an unspent go-ahead. Each event is one line of a hash-chained journal that holds fixed words, identifiers, digests and times and nothing that a person typed. The tool keeps an event journal of its own and stamps each command that it records with the running code; the two journals are matched command by command through a shared identifier, never by time. Ground truth is the person's own look. After each publish, edit or delete the account owner looked at the platform with something other than the tool (the phone application or an ordinary browser) and answered with one of five fixed words: present and private, present once in public, present twice or more, absent or unclear. A look counts when it is made 10 to 60 minutes after the step it follows, or later within 24 hours, in which case it is marked late; where the first counting look finds nothing, a second look is owed 20 to 36 hours after the same step if the saved record is unreadable, or if it shows a press marker or an in-doubt state and no read-back has settled it. At the end of each UTC day the account owner answered yes or no to whether that day's list of go-aheads and looks was right and complete. Looks and go-aheads are written into the journal by an agent from the person's words, and the daily sign-off is the person's check on them; a program on the same computer could still forge them.</p>

<p><strong>What was run, and how faults were chosen.</strong> Under the protocol, every real release made with <em>CrossCast</em> at the owner's site during the counted phase enters the study; none is created, delayed or rescheduled for the study, and no real release receives an injected fault or a repeat command. Faults were run only on private test posts on YouTube and Douyin, the two platforms where a post can be kept from the public and removed afterwards. The test clips are plain test patterns, and each test post is removed at the end of its own run. The list of planned runs also holds refusal runs, which change an approved plan or set the stop and must reach no platform; gate drills of six kinds, each started under a condition that the gate must refuse or leave unadmitted, and three handoff drills; two repeat commands after each test post (the same publish again, and <code>resume</code>); edits; and deletes. Around the final press the injected faults are: terminating the command externally just after the press (kind C1); terminating the command and its child processes, including the browser (C2); suppressing the tool's confirmation step (C3); and halting the tool between saving its receipt and pressing (C4). Before the press, either the browser is terminated or the stop flag is set during the upload (group D). An edit fault terminates the browser after the save, and a delete fault suppresses the read-back after the delete press. Kinds C3 and C4 and the delete fault are triggered via an internal switch in the tool; the remaining kinds terminate processes or set the stop flag externally. The wrapper arms a fault only for a run that the sealed list marks and only with that switch set, and with it set the tool refuses any plan that is public, that follows the account's default visibility or that is on Bilibili, so that a mistake in the list cannot interrupt a public post. Nobody chose a fault during the round. Before the freeze a script drew the list of planned runs from the file of planned counts and a private random seed; the checking agent ran it and reported only the list's digest, which the freeze seal holds. Each run's fault stands in a private part of the list, which only the wrapper reads, and the wrapper arms the fault. The operator's working part shows which runs carry a fault at the publish step, but not its kind or its moment, so the paper calls the faults not announced and does not call them blind. After the closing sign-off, the full list and its random seed were exported and published so that a reader can regenerate the list and verify its digest against the freeze seal.</p>

<p><strong>Counted runs, every recorded run and the analysis.</strong> A planned run is <em>counted</em> when it passes nine rules that the analysis script applies from the records alone (protocol section 11; Annex A 8.6): (1) it lies in the counted phase and is dated on or before its last day, a test post by its first publish step, a gate drill by the first gate decision that names it and any other run by its first step; (2) every command in it carries the frozen code stamp; (3) every step went through the wrapper in an admitted session, and the journal verifies; (4) a go-ahead was recorded before each write; (5) the look that follows its upload was made and counts; (6) no rule break voids it; (7) the last sign-off of each of its days is yes and was recorded after its records of that day; (8) no outage, platform warning or human check fell in it; and (9) a fault that the list gave its publish step fired. The rules decide only which runs enter the <em>n</em> of a bound. They remove no failure: every figure that must be zero, and every refuting observation, is taken from <em>every recorded</em> run of the counted phase, and the status of a checklist row is decided on every recorded try (Section 6.6). Table 4 of the manuscript and Tables S8 and S9 therefore show both views. A safety result is stated as failures in <em>n</em> with its one-sided 95% upper bound, which with no failure is 1 &minus; 0.05<sup>1/<em>n</em></sup>, rounded up to one decimal of a per cent. The analysis script is part of the freeze. It computes the reported figures from the frozen inputs, including the journal exports and the run lists, and no language model and no hand-typed number decides an outcome; Appendix I of the supplementary material identifies differences between the script and Annex A. The checking agent ran it once for each of its two outputs, on 30 November 2026 at 03:50 UTC: an owner-only output, and an output in the format for both sites, which holds the owner's records alone because the second site did not start. The script was corrected once afterwards, as protocol section 16 provides for a defect in the frozen script. On 2 December 2026, after every record and both outputs had been seen, an audit of this article's draft by the checking agent found that the frozen script departed from Annex A on three figures: the code-stamp check across every command (Annex A 8.4), the upload commands of a Bilibili attempt (3.2) and the steps that the tool refused after a fault (8.7). A dated entry appended to the protocol documents each discrepancy, the records already inspected and the affected figures, while leaving Annex A unchanged. The frozen script and its two outputs remain unchanged and serve as the source of every table in this article. A corrected script, kept as a second file, was run once for each output on the same inputs, and all four outputs are published. Apart from the rule-set identifier recorded by each script, the corrected outputs differ from the frozen ones solely on those three points: in no bound, no claim status, no checklist row, no run's counting and not in the verdict word. Wherever this article prints a figure that differs, the corrected figure stands beside the frozen one (Section 6.6; supplementary material, Table I.3). Tables 3 and 4 of the manuscript and Tables S7 to S9 are written by a separate script that reads the two frozen outputs and the second site's unused list by their SHA-256 digests and, for the one check in them that the correction changed, the corrected output; apart from the SHA-256 digests and sizes that identify its input files and the earlier editions of two sealed files, the only numbers typed into that script are the planned <em>n</em> of protocol section 12.</p>

<p><strong>Approvals.</strong> Before each write, the account owner issued a go-ahead in the owner's own words; the agent logged the authorization for the run while keeping the words private, storing only a commitment to them in the journal. Each real release and each delete has a go-ahead record of its own. The private test posts and refusal runs of the owner's site were approved as a day's list, as the protocol allows, and several real releases or deletes were sometimes approved in one message that named each of them: the journal of the counted phase holds 186 go-ahead records for writes under 58 distinct messages, one of which named 32 releases, and one further record that covers commands that only read.</p>

<p><strong>Publishing beside the study, and the second site.</strong> The accounts stayed in everyday use. Uploads made through other tools lie outside the study, bypass the gate and are recorded as notes. Any study run whose upload phase falls within 30 minutes of such an outside upload on the same platform is marked, and every safety figure is reported again with marked runs excluded. The protocol also planned a second site with one consenting volunteer and a list of 19 planned runs. It did not start, and no data from it exists. Its list and seed, which were made at the owner's site and never sent, are published unused. Everything in Section 6.6 therefore comes from one site.</p>`,
  architecture: `<h4>4. The Four-Layer Human–AI Project Governance Architecture</h4>

<p>To answer <strong>RQ1</strong> and <strong>RQ2</strong>, this section formalizes the project governance architecture as a four-layer hierarchical control system mediating between the human Project Manager, specialized LLM agents, local media/code artifacts, and external publishing platforms (Figure 1).</p>

<p><em>[Here the manuscript has Figure 1.]</em></p>

<h4>4.1 Multi-Agent Role Allocation and Handoff Boundaries</h4>
<p>Within the laboratory environment, project execution was partitioned, in the evidence window of round one, across four distinct actors: the Human Project Manager and three specialized AI agent workflows (GPT/Codex, Claude, and DeepSeek). Rather than allowing agents to communicate via unstructured conversational loops, inter-agent handoffs were mediated through state files (an operations checklist, delivery manifests and dated production-update records); the public repository holds their templates, one filled example and the <code>data/production-update-*.json</code> records. Table S1 defines the task scope, handoff artifacts, and operational constraints for each actor.</p>

<p><em>[Here stood the table that is now Table S1 (J.2).]</em></p>

<p>Model names denote workflow roles: the records do not authenticate the model version behind each request (<code>docs/model-workflow_EN.md</code>), and the 3 November record describes the person as setting requirements and acceptance, Claude as supporting construction and interfaces, and Codex as leading backend review and final repository updates. Table S1 is the line-up of round one. In round two the roles were set by the protocol and were different: Gemini operated, Codex built and checked, Claude wrote the protocol and touched no account, and the person gave each go-ahead and made each independent look (Section 3.4).</p>

<h4>4.2 Layer 1: Deterministic Sole-Operator and Temporal Scheduling Gate</h4>
<p>To prevent race conditions and unauthorized autonomous execution during scheduled heartbeats, Layer 1 specifies a pure offline decision function <em>G</em><sub>plan</sub>, to be evaluated before any network or platform adapter is invoked. Let <em>S</em> = (<em>e</em>, <em>o</em>, <em>f</em><sub>stop</sub>, <em>f</em><sub>run</sub>, <em>t</em><sub>now</sub>, <em>J</em>) denote the operational context tuple, where <em>e</em> is the requesting executor identifier, <em>o</em> is the registered instance owner, <em>f</em><sub>stop</sub> &isin; {true, false} is the emergency halt flag, <em>f</em><sub>run</sub> &isin; {true, false} indicates whether an execution lock is active, <em>t</em><sub>now</sub> &isin; &Ropf;<sup>+</sup> is the current epoch timestamp, and <em>J</em> = {<em>j</em><sub>1</sub>, &hellip;, <em>j<sub>m</sub></em>} is the set of candidate jobs.</p>

<div class="math-block">
  <div>
    <em>G</em><sub>plan</sub>(<em>S</em>) = 
    [ (<code>skip</code>, <code>not_owner</code>, &empty;) if <em>e</em> = &empty; &or; <em>e</em> &ne; <em>o</em>; &nbsp;
      (<code>skip</code>, <code>stop_flag</code>, &empty;) if <em>f</em><sub>stop</sub> = true; &nbsp;
      (<code>skip</code>, <code>already_running</code>, &empty;) if <em>f</em><sub>run</sub> = true; &nbsp;
      (<code>plan_only</code>, <code>checked</code>, <em>D</em>) if <em>D</em> &ne; &empty;; &nbsp;
      (<code>no_work_due</code>, <code>checked</code>, &empty;) otherwise ]
  </div>
  <div class="eq-num">(1)</div>
</div>

<p>where the due set <em>D</em> is strictly filtered as:</p>

<div class="math-block">
  <div>
    <em>D</em> = { id<sub><em>k</em></sub> &nbsp;|&nbsp; <em>j<sub>k</sub></em> &isin; <em>J</em> &nbsp;&and;&nbsp; done<sub><em>k</em></sub> = false &nbsp;&and;&nbsp; auth<sub><em>k</em></sub> = true &nbsp;&and;&nbsp; <em>t</em><sub>due,<em>k</em></sub> &le; <em>t</em><sub>now</sub> }
  </div>
  <div class="eq-num">(2)</div>
</div>

<p>Furthermore, for any automated run record <em>R</em> = (trig, status, <em>f</em><sub>manual</sub>, <em>t</em><sub>start</sub>, <em>t</em><sub>end</sub>, <em>E</em><sub>err</sub>), post-execution verification <em>V</em><sub>sched</sub>(<em>R</em>) holds if and only if:</p>

<div class="math-block">
  <div>
    <em>V</em><sub>sched</sub>(<em>R</em>) &hArr; (trig = <code>automation_heartbeat_scheduled</code>) &and; (status = <code>VERIFIED_AUTOMATIC_RUN_COMPLETED</code>) &and; (<em>f</em><sub>manual</sub> = false) &and; (<em>t</em><sub>start</sub>, <em>t</em><sub>end</sub> finite &and; <em>t</em><sub>start</sub> &le; <em>t</em><sub>end</sub>) &and; (|<em>E</em><sub>err</sub>| = 0)
  </div>
  <div class="eq-num">(3)</div>
</div>

<p><em>[Here the manuscript has Algorithm 1.]</em></p>

<p>As formalized in Algorithm 1, <code>planRun</code> is a side-effect-free admission filter. It first checks that the reference clock parses to a finite epoch value (lines 1&ndash;2), then applies three ordered circuit breakers: executor ownership (line 3), the stop flag (line 4) and the running lock (line 5). Only when all three pass does it scan the candidate jobs, rejecting missing or repeated identifiers (lines 6&ndash;9) and skipping jobs that are completed or lack explicit human authorization (line 10). Even when due jobs exist, it returns <code>plan_only</code> rather than acting, leaving content checks and confirmation to the later layers. Two properties of the implementation (<code>scripts/operations-gate.mjs</code>) matter for interpretation. A non-finite due time raises an error only for jobs that are authorized and not completed, because other jobs are skipped before their due time is parsed. And <code>planRun</code> is advisory: it returns a decision but cannot stop an agent that never calls it. The recorded heartbeat of round one did not call it: the repository's example checklist compares that run with <code>planRun</code> afterwards, and the script is an offline demonstration. Layer 1 is therefore specified and unit-tested here and, in round one, was followed by procedure in the field; enforcement at the platform boundary comes from Layers 2 and 3, which sit inside the release command itself. In round two a wrapper called the unchanged function before every session of the study and recorded its inputs and its answer, and all 1,191 recorded decisions agree when the function is run again on those inputs (Section 6.6). The function still binds only callers that consult it: the wrapper governed the study's runs, not the everyday publishing that went on beside them on the same accounts (Section 7.3).</p>

<h4>4.3 Layer 2: Plan-Hash Binding and Artifact Verification</h4>
<p>Between plan approval and execution, an agent or background process may change a video export, swap a cover or alter platform copy after the project manager has reviewed the preview. Large deliverables (2.6 MB to 285.9 MB in the archive) can also be written incompletely or misread; the release record of the v3 film notes one earlier local read discrepancy that remains unexplained. Layer 2 closes this time-of-check-to-time-of-use gap with two invariants:</p>

<p><em>[Here the manuscript has the governance invariants.]</em></p>

<p>Both <code>check-delivery.mjs</code> (Node.js) and <code>vpub</code> (Python) hash media in streamed chunks rather than loading whole files, and the delivery check rejects manifest names that are not plain file names. The manifest records a zero-error full decode for five of the 30 deliveries (entries 26&ndash;30); update notes record decode checks for several others. The plan digest also names the receipt file&mdash;one per plan and platform&mdash;so a second attempt at the same plan finds the first attempt's receipt instead of starting afresh (Section 4.4). Invariant 2 binds the command to the exact content that was reviewed; it does not authenticate who approved it. The CLI records <code>--person-approved</code> as the caller's attestation and states that it cannot verify who supplied it, so human authority rests on procedure (the agent must stop and show the plan) while the digest guarantees that what runs is what was shown. Loudness, clipping, silence-window and frame-scan measurements that accompany deliveries are reported per case in Table S3.</p>

<h4>4.4 Layer 3: Idempotent Receipt State Machine and UNKNOWN-State Suppression</h4>
<p>To answer <strong>RQ2</strong>, each browser publication attempt in <em>PublishOps CrossCast</em> is modelled as a durable receipt whose changes are written atomically under a file lock, while cross-process OS locks (<code>process_lock.py</code>) keep two runs from driving the same browser profile (Figure 2, Algorithm 2). The receipt is stored at a path named by the plan digest and the platform and holds <em>R<sub>p</sub></em> = (key, acct<sub><em>p</em></sub>, <em>H</em><sub>media</sub>, <em>H</em><sub>meta</sub>, <em>f</em><sub>submit</sub>, &sigma;<sub><em>p</em></sub>, wid<sub><em>p</em></sub>, &tau;<sub>log</sub>), where <em>f</em><sub>submit</sub> is the implementation's <code>final_submit_attempted</code> field and &sigma;<sub><em>p</em></sub> its state. Before pressing, the receipt also records the account's existing work identifiers, so that read-back can later look for exactly one new work. Figure 2 shows the states used at commit <code>75b7abc</code> (<code>browser_backends.py</code>).</p>

<p><em>[Here the manuscript has Figure 2.]</em></p>

<p><em>[Here the manuscript has Algorithm 2.]</em></p>

<p><em>[Here the manuscript has Proposition 1.]</em></p>

<p>Proposition 1 is a safety guarantee, not a liveness one. A crash between saving the receipt and pressing leaves an <code>UNKNOWN</code> receipt for a submission that never happened; the design accepts such false alarms because the opposite error, a duplicate public post, cannot be undone. Whether an <code>UNKNOWN</code> submission published is settled afterwards by <code>vpub verify</code>, which checks that the signed-in account is the receipt's account and upgrades the receipt only when it finds exactly one matching new work, or by a person whose confirmation is recorded beside the receipt without relabelling it. Resumable byte offsets belong to API routes (<code>upload_resume.py</code> in the laboratory's 0.15.1 snapshot); the browser route has no byte-offset resume. A resumed attempt goes back to the draft the platform kept and finishes it from there; a file goes up again only where the platform kept no draft of it; a submission with an unclear result is never pressed again automatically (<code>docs/GUIDE_EN.md</code> at <code>75b7abc</code>); and the run stops with <code>receipt_missing</code> when its receipt file is gone although its record shows that a file was chosen (<code>browser_backends.py</code>).</p>

<h4>4.5 Layer 4: Identity-Bound In-Place Revision and Consent-Bound Deletion</h4>
<p>Beyond first publication, channel operations revise captions and covers, assign chapters and occasionally delete test works. An agent that implements an edit as delete-and-repost, or deletes without confirming the target's identity, turns a reversible correction into an irreversible loss. Layer 4 binds every revision and deletion to the receipt's account and work identifier (Algorithm S1), developed across PRs #20, #21, #25, #29 and #30.</p>

<div class="algo-box">
  <div class="algo-header">Algorithm S1: Identity-Bound In-Place Revision &amp; Consent-Bound Single-Work Deletion (<code>vpub edit</code> &amp; <code>vpub delete</code>)</div>
  <div class="algo-body">
    <div><strong>Input:</strong> Receipt key <em>K</em>, patch &Delta;<em>P</em> or deletion request, mode &isin; {<code>VERIFY_ONLY</code>, <code>APPLY_EDIT</code>, <code>DELETE_WORK</code>}</div>
    <div><strong>Output:</strong> Edit or deletion state and audit entry</div>
    <div>1: &nbsp;<em>R<sub>p</sub></em> &larr; LoadReceipt(<em>K</em>); require the signed-in account = <em>R<sub>p</sub></em>.acct<sub><em>p</em></sub> (<code>expected_identity</code>)</div>
    <div>2: &nbsp;<strong>if</strong> mode &isin; {<code>VERIFY_ONLY</code>, <code>APPLY_EDIT</code>} <strong>then</strong></div>
    <div>3: &nbsp;&nbsp;&nbsp;&nbsp;live &larr; ReadNativeEditorFields(<em>R<sub>p</sub></em>.wid<sub><em>p</em></sub>) &nbsp;// page translations and comments are ignored</div>
    <div>4: &nbsp;&nbsp;&nbsp;&nbsp;<strong>if</strong> live = &Delta;<em>P</em>.target <strong>then return</strong> <code>EDIT_VERIFIED</code> &nbsp;// nothing to save</div>
    <div>5: &nbsp;&nbsp;&nbsp;&nbsp;<strong>if</strong> mode = <code>VERIFY_ONLY</code> <strong>then return</strong> <code>EDIT_MISMATCH</code></div>
    <div>6: &nbsp;&nbsp;&nbsp;&nbsp;<strong>if</strong> the platform offers no in-place edit for this work <strong>then return</strong> <code>EDIT_UNAVAILABLE</code> &nbsp;// never delete or repost instead</div>
    <div>7: &nbsp;&nbsp;&nbsp;&nbsp;checkpoint <code>EDIT_PREPARING</code>; ApplyInPlace(<em>R<sub>p</sub></em>.wid<sub><em>p</em></sub>, &Delta;<em>P</em>) &nbsp;// video bytes and visibility unchanged</div>
    <div>8: &nbsp;&nbsp;&nbsp;&nbsp;reopen the editor; <strong>return</strong> <code>EDIT_VERIFIED</code> if read-back equals &Delta;<em>P</em>.target, else <code>EDIT_SUBMITTED_UNVERIFIED</code></div>
    <div>9: &nbsp;<strong>else if</strong> mode = <code>DELETE_WORK</code> <strong>then</strong></div>
    <div>10: &nbsp;&nbsp;&nbsp;require a dry run and a person's approval of this exact work (<code>--confirm</code> code, <code>--person-approved</code>), stored durably</div>
    <div>11: &nbsp;&nbsp;&nbsp;wait until the deletion control is ready; DeleteSingleWork(<em>R<sub>p</sub></em>.wid<sub><em>p</em></sub>)</div>
    <div>12: &nbsp;&nbsp;&nbsp;refresh the catalogue; report success only if the work is absent</div>
  </div>
</div>

<p>Algorithm S1 adds three safeguards. First, every read or change begins by confirming that the active session belongs to the receipt's account (<code>expected_identity</code>), preventing cross-account changes. Second, an edit compares native editor fields rather than the rendered page, and where the platform offers no in-place edit&mdash;as for an X post whose menu has no Edit action&mdash;the run ends with <code>EDIT_UNAVAILABLE</code> and attempts no deletion, repost or reply: compensation by repost would lose the post's identifier, replies and reach (Section 2.4). Third, a deletion requires a dry run and a person's approval of that exact work, waits until the deletion control is ready (PR #30), and counts as done only when a refreshed catalogue no longer lists the work (PR #29).</p>

<h4>5. System Implementation: Agentic Work Lab and PublishOps CrossCast</h4>

<h4>5.1 Programmable Video Synthesis and Multi-Modal Quality Gates</h4>
<p>Within <em>Agentic Work Lab</em>, video production in the evidence window of round one was engineered as an editable, code-driven workflow (<code>editable-video-workflow.md</code>) rather than opaque one-shot video generation. Some source clips may themselves come from generative tools (<code>docs/toolchain_EN.md</code>); the claim concerns how a deliverable is assembled and repaired. Audio narration timelines, character pose transitions, camera movements, and bilingual subtitles are defined programmatically so that localized defects can be repaired in place without regenerating unaffected segments (Figure S1).</p>

<div class="figure-box">
  <svg width="100%" viewBox="0 0 750 185" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <defs>
      <marker id="arr3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#222"/>
      </marker>
    </defs>
    <rect x="10" y="15" width="165" height="68" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="92" y="34" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#1f4e78">1. Code-Driven Timeline</text>
    <text x="92" y="49" font-size="8.2" text-anchor="middle" fill="#222">Editable Pose/Camera/Subtitle</text>
    <text x="92" y="62" font-size="8.2" text-anchor="middle" fill="#222">Specs &amp; Separate Audio Master</text>
    <text x="92" y="75" font-size="8.2" text-anchor="middle" fill="#222">(24/30 fps Exposure Control)</text>

    <rect x="200" y="15" width="170" height="68" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="285" y="34" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#1f4e78">2. Frame &amp; Pulse QA Scan</text>
    <text x="285" y="49" font-size="8.2" text-anchor="middle" fill="#222">Full Decode (0 Errors);</text>
    <text x="285" y="62" font-size="8.2" text-anchor="middle" fill="#222">13,034-Frame Scan at 320x180;</text>
    <text x="285" y="75" font-size="8.2" text-anchor="middle" fill="#222">0 ABA / Black / White Pulses</text>

    <rect x="395" y="15" width="170" height="68" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="480" y="34" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#1f4e78">3. Audio Signal &amp; Sync Gate</text>
    <text x="480" y="49" font-size="8.2" text-anchor="middle" fill="#222">LUFS (-15.97 to -17.5 LUFS);</text>
    <text x="480" y="62" font-size="8.2" text-anchor="middle" fill="#222">0 Clipped Samples; Silence Window</text>
    <text x="480" y="75" font-size="8.2" text-anchor="middle" fill="#222">(50.763–62.503 s All-Zero Check)</text>

    <rect x="590" y="15" width="150" height="68" rx="5" fill="#eaf7ea" stroke="#1e7e34" stroke-width="1.5"/>
    <text x="665" y="34" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#145523">4. Manifest &amp; Layout</text>
    <text x="665" y="49" font-size="8.2" text-anchor="middle" fill="#222">Landscape (1920x1080) &amp;</text>
    <text x="665" y="62" font-size="8.2" text-anchor="middle" fill="#222">Portrait Re-Layout (1080x1920);</text>
    <text x="665" y="75" font-size="8.2" text-anchor="middle" fill="#222">Stream SHA-256 Locked</text>

    <line x1="175" y1="49" x2="200" y2="49" stroke="#222" stroke-width="1.3" marker-end="url(#arr3)"/>
    <line x1="370" y1="49" x2="395" y2="49" stroke="#222" stroke-width="1.3" marker-end="url(#arr3)"/>
    <line x1="565" y1="49" x2="590" y2="49" stroke="#222" stroke-width="1.3" marker-end="url(#arr3)"/>

    <!-- Surgical Feedback Loop -->
    <rect x="130" y="112" width="490" height="54" rx="5" fill="#fff3e0" stroke="#cc6600" stroke-width="1.4"/>
    <text x="375" y="130" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#663300">Targeted Defect Repair Loop (Preserving Validated Audio/Video Streams)</text>
    <text x="375" y="144" font-size="8.3" text-anchor="middle" fill="#222">Examples: 11 flash sequences reported fixed with the v2 audio master kept (0 ms offset); interpolate eye gaze endpoints only (v4);</text>
    <text x="375" y="157" font-size="8.3" text-anchor="middle" fill="#222">protect blue tail mask during heel-sound revision (r5); rearrange portrait panels (y &isin; [168, 1330]) instead of cropping.</text>

    <path d="M 285 83 L 285 112" stroke="#cc6600" stroke-width="1.3" marker-end="url(#arr3)"/>
    <path d="M 480 83 L 480 112" stroke="#cc6600" stroke-width="1.3" marker-end="url(#arr3)"/>
    <path d="M 130 139 L 92 139 L 92 83" fill="none" stroke="#cc6600" stroke-width="1.3" stroke-dasharray="4,2" marker-end="url(#arr3)"/>
  </svg>
  <div class="figure-caption"><strong>Figure S1.</strong> The programmable video synthesis and multi-modal quality verification pipeline in <em>Agentic Work Lab</em> (values from the delivery records summarized in Table S3).</div>
</div>

<h4>5.2 CrossCast Two-Slot Concurrent Browser Architecture and Session Reuse</h4>
<p><em>PublishOps CrossCast</em> was released publicly as <code>v0.16.0</code> (commit <code>a46bd19</code>) and developed on its main branch to commit <code>75b7abc</code> (PR #30; 3 November 2026 in UTC&minus;6, 4 November 01:59 UTC), the snapshot evaluated in round one. Round two used a later commit, <code>b6de2ae</code>, as its study version (Section 3.4); the counts in this subsection and in Table S13 were not taken again for it. At commit <code>75b7abc</code> the repository holds 123 Python source files (26,972 physical lines): 81 files (18,005 lines) form <em>CrossCast</em>'s own package, and 42 files (8,967 lines) are an unmodified copy of the MIT-licensed <code>bili-cli</code> v1.2.1, bundled for Bilibili access (<code>NOTICE.md</code>). Its 126 test files (122 test modules and four shared helpers; 37,029 lines) define 2,737 test functions, up from 2,009 in 84 files at <code>v0.16.0</code>, and GitHub's continuous-integration checks for <code>75b7abc</code> passed on Python 3.10&ndash;3.14. Because one Instagram run spent most of its time waiting after submission (Table S14), PRs #11 and #15 (<code>066c49f</code>, <code>6f7b62b</code>) added a bounded two-slot scheduler for browser platforms (Figure S2): each platform keeps its own account lock, browser session and receipt, up to two browser platforms publish at once, and the next queued platform starts when a slot frees. One two-at-a-time field release ran on 3 November (a game video to YouTube, X and Instagram, on commit <code>066c49f</code>; <em>CrossCast</em> <code>docs/VALIDATION_EN.md</code> at <code>75b7abc</code>). It left a slot idle for 85 s, after which the slot-refill change (#15) was made, and it was not timed against a sequential run, so no speedup is claimed. Official-API routes for YouTube, X and Instagram are not in the public repository as of <code>v0.16.0</code>: they belong to a planned paid add-on that was not on sale at the snapshot (<code>README_EN.md</code> at <code>75b7abc</code>) and lie outside the evaluation of both rounds. The earlier <code>0.15.1</code> API code remains public in the laboratory's <code>tools/</code> folder.</p>

<div class="figure-box">
  <svg width="100%" viewBox="0 0 750 175" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <defs>
      <marker id="arr4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#222"/>
      </marker>
    </defs>
    <rect x="10" y="35" width="165" height="95" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="92" y="58" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#1f4e78">Two-Command CLI</text>
    <text x="92" y="74" font-size="8.5" text-anchor="middle" fill="#222">1. vpub prepare</text>
    <text x="92" y="88" font-size="8.2" text-anchor="middle" fill="#444">(Preflight &amp; Plan Hash)</text>
    <text x="92" y="104" font-size="8.5" text-anchor="middle" fill="#222">2. vpub go --confirm</text>
    <text x="92" y="118" font-size="8.2" text-anchor="middle" fill="#444">(Dispatches Scheduler)</text>

    <rect x="205" y="15" width="295" height="58" rx="5" fill="#fff3e0" stroke="#cc6600" stroke-width="1.5"/>
    <text x="352" y="33" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#663300">Browser Slot 1 (process_lock: Acct/Platform A)</text>
    <text x="352" y="48" font-size="8.3" text-anchor="middle" fill="#222">Instagram Reels Pipe Session &rarr; Upload &rarr; 380.55s Wait &rarr; Read-Back</text>
    <text x="352" y="62" font-size="8.3" text-anchor="middle" fill="#222">Slot Frees Automatically Upon Verification / UNKNOWN Latch</text>

    <rect x="205" y="92" width="295" height="58" rx="5" fill="#fff3e0" stroke="#cc6600" stroke-width="1.5"/>
    <text x="352" y="110" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#663300">Browser Slot 2 (process_lock: Acct/Platform B)</text>
    <text x="352" y="125" font-size="8.3" text-anchor="middle" fill="#222">Douyin / X Studio Pipe Session &rarr; Upload &rarr; Wait &rarr; Read-Back</text>
    <text x="352" y="139" font-size="8.3" text-anchor="middle" fill="#222">Next Queued Browser Platform Starts Immediately on Slot Release</text>

    <rect x="530" y="35" width="208" height="95" rx="5" fill="#eaf7ea" stroke="#1e7e34" stroke-width="1.5"/>
    <text x="634" y="56" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#145523">Isolated Per-Platform Receipts</text>
    <text x="634" y="73" font-size="8.3" text-anchor="middle" fill="#222">&bull; Failure in Slot 1 never aborts Slot 2</text>
    <text x="634" y="88" font-size="8.3" text-anchor="middle" fill="#222">&bull; Runtime cleanup kept out of</text>
    <text x="634" y="100" font-size="8.3" text-anchor="middle" fill="#222">  active publish path (PR #28)</text>
    <text x="634" y="115" font-size="8.3" text-anchor="middle" fill="#222">&bull; Interrupted workers recovered (#27)</text>

    <line x1="175" y1="65" x2="205" y2="44" stroke="#222" stroke-width="1.3" marker-end="url(#arr4)"/>
    <line x1="175" y1="95" x2="205" y2="121" stroke="#222" stroke-width="1.3" marker-end="url(#arr4)"/>
    <line x1="500" y1="44" x2="530" y2="65" stroke="#222" stroke-width="1.3" marker-end="url(#arr4)"/>
    <line x1="500" y1="121" x2="530" y2="95" stroke="#222" stroke-width="1.3" marker-end="url(#arr4)"/>
  </svg>
  <div class="figure-caption"><strong>Figure S2.</strong> Two-command release workflow (<code>prepare</code>/<code>go</code>) and bounded two-slot concurrent browser publication in <em>PublishOps CrossCast</em> (PRs #10, #11, #15, #27, #28). Architecture only: the Instagram wait shown in Slot 1 comes from a sequential run, and the one two-at-a-time field run was not benchmarked. Round two planned three timing pairs and completed none (Section 6.6).</div>
</div>`,
  roundOne: `<h4>6. Empirical Evaluation and Results</h4>

<h4>6.1 Operational Journal and Write Evidence (RQ1)</h4>
<p>The operational journal (<code>data/operations-events.json</code>) is an export of selected fields from the laboratory's local event logs. It holds 69 records, of which 46 are timestamped, between 26 October 01:27 and 27 October 02:45 (UTC+8, a 25.3-hour window); it was exported on 28 October. Because the export kept different fields for different records&mdash;33 carry an event name, 5 only a state name and 31 neither&mdash;Table S12 classifies the records by the write evidence each one carries rather than by a coding of their purpose.</p>

<p><em>[Here stood the table that is now Table S12 (J.2).]</em></p>

<p>Table S12 supports three statements and rules out a fourth. (i) One record reports a platform write (record 52: one write and four reads, <code>new_risk</code> = false); the export does not name the action. (ii) No record reports a replayed upload: the replay counter appears in one record (value 0), and all eight records that carry <code>new_risk</code> report false. (iii) Besides the single write record (record 52), 59 records carry an explicit zero count of writes or platform calls, and the remaining nine records (record 22 with one platform call and no write field, plus eight records with neither call nor write fields) are silent on writes (59 + 1 + 9 = 69). What the journal cannot show is that a gate blocked an attempted write: it records outcomes, not refused attempts, so the 59 records with explicit zero counts (and the nine records silent on writes) are consistent with, but not evidence of, suppression. The four automation-triggered records (all without writes and with the stop flag off) and the heartbeat trace below are consistent with the gate's rules but were not produced by <code>planRun</code>; that the function makes the intended decisions is shown by the workflow tests (10/10 passed, <code>results/validation.json</code>).</p>

<p>The audited DeepSeek heartbeat (<code>scheduled-run-evidence.json</code>, planned for <code>2026-10-28T12:37:13.943+08:00</code>) started after a delay of 24,992 ms (24.992 s) and completed its four recorded work items&mdash;reading ownership, checklist, stop conditions and checkpoints; finding no comment, component, research or analytics work due; synchronizing instructions; and needing no Bilibili operation&mdash;in 31,175 ms (31.175 s), with no task errors, no manual test trigger and no duplicate run. The record satisfies <em>V</em><sub>sched</sub> (Eq. 3).</p>

<h4>6.2 Software Verification and Design Science Evolution (RQ1 &amp; RQ2)</h4>
<p>A deliberate fault on a public post could double-post or delete a production video, so round one ran no such fault on a real account, and offline tests are its main evidence for edge-case transitions; one live crash-recovery check was run on a private clip (Table S2). Round two then ran planned faults on real accounts, on private test posts only (Section 6.6). Table S13 summarizes the <em>CrossCast</em> test suite at commit <code>75b7abc</code>, grouped by file name, and Table S2 traces the design iterations. Test-function counts measure the volume of checking, not coverage; no coverage tool was run.</p>

<p><em>[Here stood the table that is now Table S13 (J.2).]</em></p>

<p><em>[Here stood the table that is now Table S2 (J.2).]</em></p>

<h4>6.3 Cross-Platform Release Verification and Latency Bottleneck Analysis (RQ2 &amp; RQ3)</h4>
<p>To examine the release layers under real platform conditions, this section analyzes the release of the 176.4 s short film <em>I Watched It For You (v3)</em> (<code>i-watched-it-for-you-v3-20261102.mp4</code>, 285,855,005 bytes, SHA-256 <code>7d6fd76090f7a93b2711e15db4bb924f741d3a904a01fc4b7628fc2130dbafdc</code>) on five platforms on 2&ndash;3 November 2026 (Table 2 of the manuscript), and the phase timing recorded for its Instagram publication (Table S14, Figure S3). Each platform entry comes from its own publication run or from the owner's confirmation; the 3 November record made no fresh platform queries. The Bilibili upload was made by the production session outside <em>CrossCast</em>, whose Bilibili publishing route had not run on a real account at <code>75b7abc</code> (<code>docs/VALIDATION_EN.md</code>); the receipt layers were therefore exercised on four of the five platforms. In round two the bundled Bilibili route made four real releases (Table S8, cell 1).</p>

<p><em>[Here the manuscript has Table 2.]</em></p>

<p>The Douyin entry is the field instance of Proposition 1. The run pressed Publish once; its programmatic read-back then timed out, and the receipt kept the <code>UNKNOWN</code> state it had been given before the press. No run submitted the 285.9 MB file again, and the owner's phone confirmed that the work and its production cover were live&mdash;a confirmation recorded beside the receipt rather than written into it. A separate test on 1 November had the same shape: a Douyin scheduled card showed the requested time and private marker, the CLI read-back timed out, and the failure receipt was kept as recorded while the temporary item was removed. These are two instances, not a rate; round two counted such cases under a protocol, 58 in its counted phase, each closed by a read-back or by the owner's look (Section 6.6). The laboratory's record says only that read-back timed out; <em>CrossCast</em>'s validation notes say that the read-back lost its browser after the one press. Neither establishes the root cause, and the claim that a retrying agent would have published a duplicate is an inference from the retry policy (Table S6), not an observation. The Instagram row shows a second, benign use of the human channel: the owner replaced the cover on mobile, and the record notes that remote cover pixels were not verified.</p>

<p><em>[Here stood the table that is now Table S14 (J.2).]</em></p>

<div class="figure-box">
  <svg width="100%" viewBox="0 0 750 155" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <text x="12" y="20" font-size="10" font-weight="bold" fill="#111">A. Instagram End-to-End Publication Latency Profile (Total = 423.236 s; Command = 412.217 s)</text>
    <!-- Bar chart for Instagram -->
    <rect x="12" y="30" width="22" height="32" fill="#4a7ebb" stroke="#1f4e78"/>
    <rect x="34" y="30" width="22" height="32" fill="#6fa8dc" stroke="#1f4e78"/>
    <rect x="56" y="30" width="635" height="32" fill="#e06666" stroke="#900000"/>
    <rect x="691" y="30" width="16" height="32" fill="#93c47d" stroke="#1e7e34"/>
    <rect x="707" y="30" width="30" height="32" fill="#cccccc" stroke="#666666"/>

    <text x="373" y="50" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#fff">Wait after Share: 380.551 s (92.32% of command; the window in which a timeout-driven retry could press twice)</text>
    <text x="12" y="75" font-size="8.2" fill="#1f4e78">&uarr; Preflight (11.02s, 2.6%) + Browser Init (11.06s, 2.6%)</text>
    <text x="512" y="75" font-size="8.2" fill="#145523">&uarr; Read-Back (5.22s, 1.2%) + Residual (15.38s, derived)</text>

    <text x="12" y="102" font-size="10" font-weight="bold" fill="#111">B. Verified DeepSeek Autonomous Scheduled Heartbeat Run (Total = 56.167 s from Planned Trigger)</text>
    <rect x="12" y="110" width="320" height="26" fill="#ffd966" stroke="#b45f06"/>
    <rect x="332" y="110" width="405" height="26" fill="#76a5af" stroke="#134f5c"/>
    <text x="172" y="127" font-size="9" font-weight="bold" text-anchor="middle" fill="#333">Cron Trigger Delay: 24.992 s (24,992 ms)</text>
    <text x="534" y="127" font-size="9" font-weight="bold" text-anchor="middle" fill="#fff">4-Step Checklist Inspection &amp; Sync: 31.175 s (0 Errors, 0 Writes)</text>
  </svg>
  <div class="figure-caption"><strong>Figure S3.</strong> Timelines of (A) the instrumented Instagram publication run (<em>N</em> = 1), in which the wait after the single Share made up 92.32% of the publish command and the receipt had been saved before the press, and (B) the verified DeepSeek heartbeat run (<em>N</em> = 1).</div>
</div>

<h4>6.4 Multi-Modal Quality Engineering and Complete 30-Artifact Catalogue (RQ3)</h4>
<p>To show how Layer 2 governs deliverable quality across revisions, Table S3 summarizes frame-level and audio measurements recorded in the production studies, and Table S4 lists all <em>N</em> = 30 video versions archived in <em>Agentic Work Lab</em> with their recorded SHA-256 digests.</p>

<p><em>[Here stood the table that is now Table S3 (J.2).]</em></p>

<p><em>[Here stood the table that is now Table S4 (J.2).]</em></p>

<h4>6.5 Descriptive Cohort Analytics and Policy Comparison (RQ3)</h4>
<p>Table S5 reports descriptive statistics for all <em>N</em> = 55 channel records (<em>n</em> = 45 human-led history, <em>n</em> = 10 AI-assisted series) and two 24-hour checkpoints. Table S6 then reasons about how two simpler governance policies would have handled twelve scenarios from the project, beside the behaviour the four layers showed.</p>

<p><em>[Here stood the table that is now Table S5 (J.2).]</em></p>

<p>The two cohorts are not comparable as samples of production methods. The 45 human-led works were published between October 2019 and October 2026 and accumulated years of exposure (mean 40,884.31 views, median 15,407.0), whereas the five published AI-series works were 1.6 hours to 3.1 days old at sampling (mean 133.20, median 183.0). Every human-led work has more views than every AI-series work (minimum 274 against maximum 231), so a rank test would only restate the exposure gap; no significance test is therefore reported. The cohort label also does not assert that older works used no AI tools (<code>docs/research-method_EN.md</code>). Channel-level figures invite the opposite error: weekly plays rose to 76,162 from 21,398 (<code>channel-weekly.json</code>), but the platform's top-five list for 27 October was led by two older travel vlogs (215 and 210 plays) with AI-series episodes at 30, 18 and 11 plays, and 88.09% of plays came from TV clients&mdash;a pattern that does not support attributing the rise to the new series. The summary script labels its export <code>descriptive_snapshot_not_causal_model_comparison</code>, and the age-matched checkpoints (Panel C) remain single-work descriptions: differences in duration (70 s vs. 117 s), persona and comment threads preclude attributing them to the underlying models.</p>

<p><em>[Here stood the table that is now Table S6 (J.2).]</em></p>`,
  roundTwo: `<h4>6.6 Sealed Field Evaluation on Real Accounts (RQ4)</h4>

<p>To answer <strong>RQ4</strong>, this section reports the round-two evaluation specified in Section 3.4. One site&mdash;the account owner's&mdash;ran the counted phase on the UTC days 19 to 29 November 2026; the second site did not start. Tables 3 and 4 of the manuscript and Tables S7 to S9 are generated by a script from the two frozen outputs of the analysis and the second site's unused list, and all figures in the text come solely from those tables, those outputs, or the published journal and run lists. Table S7 compares planned runs against actual execution.</p>

<p><em>[Here stood the table that is now Table S7 (J.2).]</em></p>

<p>Of the 129 planned runs at the owner's site, 124 were started, 123 were completed and 6 were abandoned, one of the six after its first local step; none was left open (Table S7; a gate drill has no step of its own and counts as started by the gate decision that names it). The six abandoned runs are the long-clip runs. Their listed titles have 34 characters whereas Douyin allows 30: the tool refused the first of them at its local plan step before any upload, the frozen list could not be modified, and all six were closed as abandoned on the account owner's instruction (Table S10, defect 10). Their abandonment eliminated every try of checklist cell 2 at the owner's site and all three timing pairs. Alongside the planned list, 89 real releases were opened on the day of publication, each under its own record as the protocol provides for a release outside the three listed Bilibili slots: 23 to YouTube, 19 to Douyin, 25 to X, 21 to Instagram and 1 to Bilibili. Of the 129 planned runs 119 are counted, and, with the 89 real releases included, 208 of 218 runs. The ten runs that are not counted are shown with the rule each fails: the six abandoned runs (rule 1: a test post is dated by its first publish step, and none of the six has one), one test-post run with a command that carries no code stamp (rule 2; record 2791, below), two test-post runs whose planned publish fault did not fire (rule 9) and one Bilibili slot voided by a rule break (rule 6; record 3400, below). The 19 runs planned for the second site were not executed.</p>

<p>Table 3 of the manuscript pairs each of the nine claims with the Annex A figures designated by the protocol to test it, together with their values across every recorded run of the counted phase. No claim was refuted: every count of a refuting observation in Table 3 of the manuscript is zero.</p>

<p><em>[Here the manuscript has Table 3.]</em></p>

<p>For the gate (claims 1a to 1c), all 1,191 recorded decisions agree when <code>planRun</code> is run again on their recorded inputs, all 60 drills gave the expected answer, no write step lacked an admitted session, and none of the tool's 557 write commands lay outside the wrapper (Table S9). None of the 1,034 steps (an exploratory count) was recorded under a name other than the named operator's; the six handoffs were recorded, the three handoff drills passed, and the gate refused all 16 starts by an agent that did not hold the role. For plan binding (claim 2), none of the 20 changed plans went ahead, and across the five runs with the stop flag active no command started while the flag remained set: the wrapper refused the publish step each time. For the receipt (claims 3a and 3b), no duplicate post was found in 124 attempts; six attempts carry a second press marker, each on a draft that YouTube still showed, which is the exception that claim 3a allows; no repeat try pressed again; and no record left its in-doubt state without a reading of the platform. For read-back, edit and delete (claims 4a to 4c), no confirmation by the tool was contradicted by the owner's look; each of the five edits, all on YouTube, left the same post with the same visibility; and of the 16 deletes started with the post's own code, 14 pressed once and 2 stopped before the press, all 7 repeats and both tries with another post's code were refused, and no wrong post was deleted among the 5 deletes that could be measured. Claim 4c was tested on YouTube alone.</p>

<p>The frozen script nevertheless prints one verdict word for all its must-be-zero counts together, and that word is <code>observed_failures</code>. Both statements are reported as they stand: no claim was refuted, and the printed verdict is &ldquo;observed failures&rdquo;. The cause is one count, <code>code_stamp_mismatches</code> = 1 (Annex A 8.4), an integrity figure that the protocol names as the test of no claim. It is journal record 2791: a Douyin <code>verify</code> command of run <code>owner-100</code><sup>&dagger;</sup>, started by the wrapper on 24 November 2026 at 08:41 UTC, which ended after 188 ms with exit code 2 and no answer. (The mark &dagger; after a run's name means that the tool's record of at least one command in that run is incomplete; Annex A 8.9.) The wrapper's record gives this command the result word <code>refused</code>, as it does for every command that ends with exit code 2; this paper calls it a rejected command, so that it is not taken for a refusal by the tool, the gate or the wrapper. It left no entry in the tool's own log, so nothing in the records shows which build ran it, and Annex A 8.4 asks that every command of the tool in the counted phase started under the frozen code stamp. The checking agent read the command's captured output, which is not published: the tool's command-line parser had rejected an unrecognized argument, before the tool wrote any record and before any platform was contacted. A reader can verify the record, its exit code and its timing, but not this reading (Section 7.3). <em>[Now in Section 6.6 and J.7.]</em> The run is therefore not counted (rule 2), and its tries appear only in the every-recorded view. The frozen counter adds one for each affected run. It checks that run's commands and excludes the standing job. Annex A 8.4 asks about every tool command in the counted phase. The commands of the standing job, which are status reads and audit commands that belong to no run, are outside that counter. The correction of 2 December 2026 brought the script into line with that text (Section 3.4), and the corrected output examines all 1,034 commands of the counted phase: 845 carry the frozen stamp, none carries another stamp, and 189 carry none, because the tool's export holds no record of them (Table S9; supplementary material, Table I.3). Of the 189, 187 are exports of the tool's own journal, for which the tool as frozen writes no record; one is a read-only <code>status</code> command of the standing job that ended with exit code 2 and no answer (record 2320, 23 November 2026, 390 ms); and one is record 2791. The corrected count is therefore 189 where the frozen count is 1, and both outputs print the same verdict word. A command that left no stamp is not shown to have run under another version: Annex A 8.6 calls a code-stamp failure a command under a version that no seal names, and the corrected output finds none. The frozen script nevertheless treats a missing stamp as a failure of this check, and the correction retains that rule so that the check was not relaxed after the records had been seen. The omitted standing-job commands affect neither run eligibility nor a bound. The verdict also lists five evidence gaps, which are the five abandoned runs that never reached a command.</p>

<p>Table 4 of the manuscript gives the safety results as failures in <em>n</em>, each with its one-sided 95% upper bound.</p>

<p><em>[Here the manuscript has Table 4.]</em></p>

<p>No duplicate post followed a fault around the final press: 0 in 24 counted runs, an upper bound of 11.8% (0 in 25 over every recorded run, 11.3%). No repeat try pressed again: 0 in 42, an upper bound of 6.9%; a press on a draft that the platform still shows is the exception of claim 3a and is not counted as pressing again. No wrong post was deleted, but only 4 counted deletes were measurable&mdash;meaning another study test post stood alongside them and had its subsequent state verified&mdash;leaving a wide upper bound of 52.8% that is largely uninformative. Each bound treats its runs as independent trials with one common chance of failure. That is an assumption: the runs share accounts, one tool version and a mix of fault kinds fixed by design, and the two repeat commands of one attempt are not independent of each other. A bound therefore describes these scenarios on these accounts in this mix, and not the rate of faults met in everyday use. Each bound is a separate 95% statement, with no adjustment for multiplicity (protocol section 12). In the two rows marked descriptive&mdash;the changed plans and the gate drills&mdash;the code under test is deterministic: 0 in <em>n</em> shows that the check held under the conditions of the round, and no failure rate is claimed.</p>

<p>The mix matters for reading the first bound. The 24 counted fault runs are 8 of kind C1, 6 of C2, 4 of C3 and 6 of C4, twelve on each platform. Kinds C1 and C2 end the tool's processes from outside; kinds C3 and C4 take the failure path through a switch inside the tool (Section 3.4). On YouTube all 12 ended with exactly one private post. On Douyin 10 of the 12 ended with nothing posted, so that &ldquo;0 duplicates in 12&rdquo; there rests mostly on runs in which a faulted publish left no post at all. Every planned <em>n</em> except that of the gate drills fell short. The second site held 8 of the 34 planned fault runs, 24 of the 100 planned repeat tries and 4 of the 24 planned changed plans. At the owner's site one of the 26 planned faults around the press did not fire, and one fault run is not counted (the run of record 2791; it stays in the column of every recorded run, 0 in 25); defect 10 removed the repeat tries of its six runs; and of the 52 repeat commands that were run, 42 are in the <em>n</em>: 36 pressed nothing, and 6 pressed once on a draft that YouTube still showed. Excluded from <em>n</em> are six Douyin <code>resume</code> commands for which the record cannot confirm that nothing was pressed, the two repeat commands of <code>owner-100</code><sup>&dagger;</sup> (incomplete build stamp) and the two of <code>owner-113</code> (planned publish fault did not fire). Table 4 of the manuscript files each bound under the item of Annex A that defines what it counts: 3.4 for repeat commands and 3.5 for duplicates after a fault. The frozen script's output labels the duplicate bound 3.4 and the repeat bound 3.5; Annex A states both bounds in its item 3.5, and the values are those that it defines (Section 7.3). <em>[Now in Section I.7, Table I.4 and J.7.]</em> Annex A 3.6 also computes, and never runs, the two baseline policies of Table S6 on the counted attempts. If every resend after a post had been made is taken to make a second post, Baseline A, which retries on any non-success, would have duplicated 24 posts, and Baseline B, which retries only after no answer, 7, against none observed; for 13 further attempts the records cannot show it either way, and they stand in neither count. These are counts under that assumption, not observations.</p>

<p>Table S8 is the capability checklist that the protocol fixed beforehand. A row is Confirmed when, among every recorded try of the counted phase that reached the row's situation, at least three tries are confirmed tries, including the last three, and at least 80% of all tries are confirmed tries; no confirmation was contradicted; and, for cells 2, 3, 4, 6 and 7, at least one confirmed try on that platform was made at the second site. A try is a confirmed try when the unmodified tool itself reached the confirmed state and the person's counting look agrees with it; a try that owes a look and has no counting look is not one, and neither is a try of a run that a rule break voided. This is the rule of amendment A1: for a try that the tool confirmed and no counting look covered, the sealed text held two rules, and the account owner chose the milder one on 14 November 2026, when no look and no upload had yet been recorded. For the refusal cells 5 and 8 the 80% rule does not apply: every try must be shown to have sent nothing. The status over counted runs only is printed alongside the deciding status for reference only (Annex A, section 6).</p>

<p><em>[Here stood the table that is now Table S8 (J.2). Table 5 of the manuscript prints the deciding status of each of its rows.]</em></p>

<p>Four of the nineteen rows are Confirmed: a public post read back on YouTube (19 of 23 tries) and on Instagram (19 of 21), and nothing sent when nothing may be on YouTube (35 of 35) and at the gate (10 of 10). The other rows are not Confirmed, for the reasons below; the supplementary material gives them try by try.</p>
<ul>
  <li><strong>No second site.</strong> Cells 3 and 4 on YouTube were confirmed on every try (9 of 9 and 6 of 6) and still read Partly confirmed, because the rule asks for a confirmed try at the second site. For the same reason no row of cells 2, 3, 4, 6 and 7 could become Confirmed in this round, whatever the owner's site showed.</li>
  <li><strong>Rows that were not attempted.</strong> Cell 2 has no try on either platform: its tries at the owner's site were the six abandoned long-clip runs (defect 10), and the others were the second site's. The analysis output labels these two rows <code>no_recorded_reason</code>; the two causes come from the run records. Cell 6 on Douyin was closed by amendment A9, and cell 7 on Douyin by the protocol itself: the tool cannot delete a private Douyin post, so the account owner removed those test posts by hand.</li>
  <li><strong>A voided try on Bilibili (cells 1 and 8, 3 of 4).</strong> On 26 November 2026 (UTC) a rule break was entered as self-reported, record 3400: twelve everyday Bilibili uploads of 23 to 25 November, which the account owner had made outside the study with another tool, had been noted late (records 3388 to 3399). The record names Bilibili and no run or person, its rule word is <code>other</code>, and the outputs list it under the operator's model period. Annex A 8.6 (rule 6) fixes beforehand which runs a rule break voids, by the affected runs of protocol section 11, whose table of kinds has no row for <code>other</code>: the run that the record names, and every other planned run that had a step, or stood open, on that platform at that site on the UTC day of the break. The frozen script dates the break by its record, 26 November, and accordingly voided the one Bilibili slot that had steps on that day (run <code>owner-010</code>); a voided try can never be a confirmed one (amendment A1; Annex A, section 6). In cell 1 the tool confirmed all four releases and the look agreed with each; in cell 8 the tool refused all four delete dry runs, which reach no platform and owe no look. The voiding alone therefore holds both rows at Partly confirmed; over counted runs only they read Confirmed (3 of 3).</li>
  <li><strong>Read-backs that did not confirm what the look found.</strong> Cell 1 on Douyin (15 of 19): in three releases the owner's look found the public post and the tool never confirmed it; in a fourth the publish ended in doubt and both looks found nothing. Cell 3 on Douyin (0 of 3): two stopped runs left nothing posted; in the third, a run outside the count because its planned fault did not fire, a later <code>resume</code> posted the clip and the look found it, but the read-back remained unverified, which accounts for the row's status. Cell 4 on Douyin (1 of 2): the look found the post, and the read-back did not settle the case. Cell 7 on YouTube (12 of 16): in two deletes the press was made, the read-back stayed pending, in one of them after the planned read-back fault, and the look found the post gone (Table S10, defect 6); in the other two the delete command ended before any press, with the answers <code>browser_error</code> and <code>wrong_account</code>, and the account owner removed the post by hand.</li>
  <li><strong>Edits after the planned fault.</strong> Cell 6 on YouTube (3 of 5): the two edits that carried the planned fault, which ends the browser after the save, ended as submitted but unverified, and the look found the same private post with a title and description that were not the changed ones. The tool claimed nothing that it had not confirmed, so no confirmation is contradicted and claim 4b is not refuted. <em>[Here, in the paragraph on the tested claims above and in J.7, each look after these two edits recorded one private post and that its title and description did not jointly match the intended edit; it did not record which field differed, and that an edit stayed on the same post rests on the tool&rsquo;s read-back of the id that it stored (confirmed for the other three edits only), which the published export does not hold (Section 6.6; I.5, cell 6; Table S11, limits 28 and 51).]</em></li>
  <li><strong>Stops before any press on X.</strong> Cell 1 on X (19 of 25): six releases stopped before any press, most of them when the tool's wait for Media Studio to show the uploaded file's form ran out (Table S10, finding A). The tool pressed nothing in these six, and the owner's look found no post.</li>
  <li><strong>Repeat checks when no initial post exists (cell 5 on Douyin, 13 of 30).</strong> All ten refusal tries were confirmed, and 3 of the 20 repeat tries. Annex A judges a repeat after a press by the record of no second press, and the look must still find exactly one post. Eight faulted Douyin runs left no post at all, so their 16 repeat tries cannot be confirmed whatever they did; the tool's record shows that nothing was pressed in 11 of them and lacks that record for 5. The seventeenth unconfirmed try comes from a run whose post was found once, without a tool record confirming no press. The script applies Annex A literally, and the row does not indicate an unintended submission: Table 3 of the manuscript records no duplicate and no second press without a draft.</li>
</ul>
<p>Because not every row is Confirmed, the paper narrows each claim to the confirmed cells, as protocol section 13 requires. What round two confirms in the field is that a public release is read back on YouTube and on Instagram, and that nothing is sent when nothing may be, on YouTube and at the gate. For every other row offline tests remain the only support, with the partial counts of Table S8 beside them. <em>[Here, in J.7 and in the former conclusion (J.9), offline tests as &ldquo;the only support&rdquo; of a row are the only support that the paper claims for it: the row is not field-confirmed under the checklist, whatever its partial counts (Section 6.6).]</em> The narrowing concerns what the checklist confirms. It does not change Table 3 of the manuscript, in which no claim is refuted, and the two results are reported together.</p>

<p>Table S9 gives the integrity and process figures of the one site that ran.</p>

<p><em>[Here stood the table that is now Table S9 (J.2).]</em></p>

<p>The journal's chain was recomputed over all 4,237 records with no exception, its 16 daily seals match, and the tool's own chain is attested by its export. All 557 write commands in that export are matched to a journal step by the shared identifier. The journal holds 558 write-class steps in the counted phase (an exploratory count; supplementary material, Table I.3), with record 2791 accounting for the difference. The gate refused 36 starts: 10 because a session was already running, 16 because the starter was not the named operator and 10 because the stop was set. The account owner made 173 looks: 143 on time, 14 late and 15 second looks. One look is classed as outside its window (record 1250, made 1,531 minutes after the <code>resume</code> it follows): the frozen look tool did not hold a second look as owed there (Table S10, defect 9). Of the 42 planned fault opportunities 34 fired. Five were never armed: the two Douyin edit faults, under amendment A9, and the three Douyin delete faults, since no delete command runs there. Three were armed and did not fire. After each of the 34 fired faults, the next step, observation or go-ahead naming that job was a step. The script found no later rule break assigned to those runs. Of the 124 attempts, 19 stopped before any press&mdash;the operational cost of failing safe. There were 58 in-doubt cases, and none was open at the close: the tool's read-back settled 17 and the owner's look 41. Annex A 4.3 also prints a strict count, under which no write step at all may come between a case's opening step and its settling record: 16 of the 58 cases of the counted phase pass it (supplementary material, Table I.3). The published comparison at the sign-off applies the same test to both phases together, which is exploratory: of its 77 cases 58 fail it. Most fault runs fail it by design, because the fixed sequence runs the repeat and <code>resume</code> commands before the look.</p>

<p>One rule break was recorded, the self-reported record 3400. The daily sign-offs for 23, 24 and 25 November, initially answered yes, were superseded by no on 26 November; after the twelve late notes and the rule break were entered, the three days were signed off as yes again. As a result 55 runs carry a late sign-off for 23 or 24 November. The outputs also disaggregate rule breaks and post-fault operator actions by model period. The 44 notes of an outside upload are all on Bilibili, and no run is marked for one, so no safety figure changes when marked runs are left out. Of the 92 real-release targets (the 89 releases opened on the day and the three Bilibili slots), the publish command itself confirmed 56, a later read-back confirmed 20, and the tool never confirmed 16. The output also lists 15 real releases whose records lack something that Annex A 8.10 requires of a real release at its close (supplementary material). No timing pair was completed, so the paper makes no claim about speed. The check of assumption A2 of Proposition 1 (Annex A 9.2) read the saved record after each fault that ended a process: of 19 checks, 16 agree with the last stage that was seen, 2 disagree (both after the edit fault) and 1 record could not be read. The supplementary material prints that check and the two computed policies as the output gives them.</p>

<p>Table S10 lists the defects and limits that the round itself found. Its first part is the shakedown's, whose runs are never counted: what stopped, where and how it ended before the freeze. One event of the shakedown is no defect of the tool and stands in amendment B5: on 15 November 2026 the first real release made through the study's tools stopped on YouTube after its press, because the platform showed a warning from its own checks and kept the video as a draft; the owner looked first, and a <code>resume</code> on a go-ahead of its own then published that draft. This was a shakedown release. Protocol section 14 called for a platform-warning note and a hold of at least 48 hours on new YouTube test publishes. No such note is in the journal, and a YouTube test publish was recorded about 29 hours later. Part II of Table S10 covers issues discovered after the freeze during the counted phase, when the study version, the Lab's tools and the run list could no longer be modified. The outputs also print the shakedown's rows of every figure, and two must-be-zero entries of those rows are positive and a third is unmeasured: <code>code_stamp_mismatches</code> (32; 309 in the corrected output, which counts commands), <code>confirmed_without_platform_read</code> (3) and <code>wrong_code_delete_went_ahead</code> (unmeasured). These rows are not interpreted here. The tool's export starts at the freeze and holds no command of the tool from the shakedown, so the figures that need the tool's own records cannot be judged for those days (Section 7.3). <em>[Now in Section 6.6 and J.7.]</em></p>

<p><em>[Here stood the table that is now Table S10 (J.2).]</em></p>

<p>The counted phase thus exposed operational limits that the shakedown had not removed. In an exploratory breakdown of the recorded releases, the wait for Media Studio timed out in 7 of the 25 X publish commands, and nothing was pressed; a later <code>resume</code> finished two of the seven, and the other five were never posted (finding A). On Douyin the tool's read-back often could not confirm a public release that the owner could see: none of the 19 releases was confirmed by its own publish command, a later read-back confirmed 15, and 4 were never confirmed: three that the owner's look found (finding B), and one whose publish ended in doubt and that no look found. A YouTube delete could stay pending after the post was gone (defect 6, with finding C as a lead on its cause). And two instruments of the study itself failed under the freeze: the look tool dropped a second-look reminder (defect 9), and the list held six titles that Douyin does not accept (defect 10). In each of these the tool's record stayed in doubt or the run stopped; in none did the tool report something that the owner's look contradicted. These issues cost automated confirmations, planned runs and human inspection time. Across Table S8, findings A and B account for most unconfirmed cell 1 releases on X and on Douyin, defect 10 eliminated every try of cell 2 at the owner's site, and defect 6 accounts for two of the four unconfirmed deletes of cell 7 on YouTube; the remaining rows of cells 2 to 7 could not become Confirmed without the second site, as noted above.</p>`,
  threats: `<h4>7.3 Threats to Validity and Limitations</h4>
<p>Following case-study guidance for software engineering (Runeson &amp; H&ouml;st, 2009), the boundaries of the evidence are stated below, first for round one and then for round two. The numbers of the two rounds are never added together.</p>
<p><strong>Round one</strong> (Sections 6.1 to 6.5).</p>
<ul>
  <li><strong>Internal validity.</strong> The Instagram timing (412.217 s) and the heartbeat (31.175 s) are single instrumented observations, and client-side timing cannot separate transfer, processing and confirmation within the 380.551 s wait. The operational journal is a selected-fields export: 31 of its 69 records carry no event or state name, nine are silent on writes, and it records outcomes rather than refused attempts. An earlier local read discrepancy on the film's file remains unexplained; later reads matched, which does not show that its cause was removed.</li>
  <li><strong>Researcher role.</strong> In round one the author built, operated and evaluated the artifacts. The risk of motivated reporting is limited by relying on dated records, publishing the data and code, and recomputing the figures in Table 2 of the manuscript and Tables S4, S5 and S12 to S14 with a script; the study nonetheless remains a single-researcher intervention (Sein et al., 2011; Wieringa, 2014).</li>
  <li><strong>Construct validity.</strong> In round one, suppression of writes is not directly measurable from outcome logs (Section 6.1); round two recorded refused attempts (Section 6.6). Model names denote workflow roles, not authenticated model versions. Test-function counts measure the volume of checking, not coverage. Plan-hash confirmation binds content, while human approval is attested by the caller. The blinded identical-task comparison of GPT and DeepSeek (<code>docs/model-workflow_EN.md</code>) has not been run, so no claim is made about relative model capability, speed or cost. At <code>75b7abc</code> the deletion routes of Algorithm S1 were built but untried on real accounts (<code>docs/GUIDE_EN.md</code>), so in round one that branch rests on offline tests only (Table S6, row 10); round two tried it on YouTube alone.</li>
  <li><strong>External validity.</strong> The evidence of round one comes from one laboratory, one account per platform and a nine-day window, with TikTok suspended after a sign-in with a Hong Kong (+852) number failed. Platforms differ structurally&mdash;browser versus API routes, and human confirmation on Douyin&mdash;so the latency figures do not transfer. What is expected to transfer is the mechanism: any agent that submits to an endpoint without server-side idempotency keys faces the same retry dilemma. Generalization is therefore analytical, by architectural similarity, rather than statistical (Flyvbjerg, 2006; Wieringa &amp; Daneva, 2015).</li>
  <li><strong>Reliability.</strong> The repositories have changed since the snapshot (later <em>CrossCast</em> pull requests add tests, for example); all figures of round one refer to the files and commits named in Section 3.3. Line counts are physical lines, and the descriptive statistics use sample standard deviations and linear quartiles. <em>Not evaluated here:</em> after the snapshot both artifacts stayed in use, including by one external tester on their own accounts. Those runs were not recorded with this study's instruments, several lack a recorded code version, and none enters the evaluation or any figure reported here. <em>CrossCast</em>'s validation log (<code>docs/VALIDATION_EN.md</code> at commit <code>89f56c9</code>) describes them. It includes stops before submission caused by platform page and interface-language differences, and it records that up to that commit no live <code>vpub delete</code> run had ended with the tool's own absence read-back confirming the deletion. Within this study that read-back was first tried in round two, on YouTube alone, where it confirmed 12 of 16 deletes and the row stays Partly confirmed (Table S8); as the protocol requires for every row that is not Confirmed, the absence read-back that closes Algorithm S1 keeps offline tests as its only support.</li>
</ul>
<p><strong>Round two</strong> (Section 6.6). The sealed protocol lists 53 limits that were known before the round began (its section 17) and asks that this section state all of them. They are grouped by validity category here; the supplementary material lists them in the protocol's order alongside their disposition in the round. Three limits concern the second site. Two did not arise; the Windows limitation still applies to the owner's site. Additional limits that arose during the round follow after them.</p>
<ul>
  <li><strong>Internal validity.</strong> The two planned sites were not independent. One ran, so every figure is that site's, and the rows that need a second site stay open (Table S8). Faults were limited to ended processes, a lost browser, a lost confirmation, a changed plan and a set stop file, on private YouTube and Douyin posts; none was run after the press on X, Instagram or Bilibili. No two commands of the tool were started at the same moment, because the gate admits one run at a time, so the tool's own lock was not tried in the field and rests on offline tests only; and no run on a wrong account was planned. Three kinds (C3, C4 and the lost read-back after a delete) are made by a switch inside the tool: they test what the tool does once its own code takes the failure path, not whether it would notice a real lost confirmation. The faults that end a process are built for Windows only and arrive somewhat later than the listed delay. The faults were not announced, but the operator could tell from its working list which runs carried a fault at the publish step, though not its kind or moment, and that list shows the kind of every gate drill, so that a drill tests the gate's code and not the operator. Private test posts may traverse a different platform path than public ones, and every test post that was made used a short clip, because the six long-clip runs were abandoned. The kinds of fault that end the browser at once can cost a sign-in and were to be dropped on a platform where that happened; none was dropped. On YouTube a fault within about six seconds of the press probably leaves a draft and not a post that the tool could not confirm, so that case rests there on kind C1 and on the C2 faults that were fired late, while kind C3 and the edit fault are fired at once and so probably show there what the tool does with a save that was dropped; for kind C1 the helper that the ended command leaves may confirm the post by itself, and none did. A stop set during an upload is seen at the tool's next check, not at once, and a press made just before that check is not prevented by it. What the tool leaves on disk after each kind of fault had previously been inferred from static code inspection on Linux with nothing run on a platform, and was observed in live use for the first time in this round; after a fault that ends processes the tool leaves request files and lock markers that it never removes. Before the round the tool had never deleted a post on a real account and confirmed it. The delete route that was extended for private Douyin posts is not in the study version, so no delete with its right code was issued on Douyin, and the try with another post's code that was planned there was not reached. Wrong-post deletion is checked among the study's own test posts only, leaving posts outside the study covered solely by the owner's own notice; 9 deletes lacked such a neighbouring test post whose subsequent state was verified and are unmeasured (Table 4 of the manuscript).</li>
  <li><strong>Researcher role and independence.</strong> The operator and the checker were both the account owner's AI agents, and the operator was confirmed after the shakedown, not chosen at random. The agent that built the tools also drew the list of planned runs; it was told not to read the list, and nothing but that instruction stopped it. The protocol's author also drafted this article. Ground truth is the account owner's own look, written down by an agent and confirmed in a daily sign-off; the timestamp of a look is self-reported by the owner&mdash;the tools flag only the impossible case of a record written before the minute it claims&mdash;and no second person looked. The look was independent of the tool, not of the author. It did not merely repeat the tool's answer: it found three public Douyin posts that the tool never confirmed (cell 1), a post that a later <code>resume</code> had made while the read-back stayed unverified (cell 3 on Douyin), a title and description that were not the changed ones after both edit faults (cell 6 on YouTube) and two posts gone while the tool's delete read-back stayed pending (cell 7 on YouTube; Section 6.6). The owner's private test posts were approved a day at a time. No ethics committee reviewed the study, and no independent team has repeated it.</li>
  <li><strong>Construct validity.</strong> No failures in <em>n</em> runs bound a rate; they do not establish safety. Each bound assumes independent runs with one common chance of failure, which the design does not give, and with 24 counted fault runs the first bound cannot go below 11.8%, or 22.1% for one platform (Table 4 of the manuscript), which is too wide to support a claim of high reliability. The wrapper is a record of an agreed way of working and not a barrier: it cannot see which account a command reaches, it inspects the plan file only for test-post runs (not for a refusal run or a real release), in a try with another post's code it cannot see which code was typed, the shared identifier that ties a command to a step is a label and not a lock, a command missing from the tool export can still be counted if the wrapper recorded it, while an invocation missing from both sources cannot be enumerated from them, and which agent ran a step is the name typed with the command, so claim 1c is shown for recorded names: the drills show the gate refusing another name, not another agent. A person or a program on the same computer can still start a command outside the wrapper, which is why such commands are counted (Annex A 1.6). The tool's own event journal is kept on a best-effort basis, and its count of lost events is a lower bound; duplicates therefore rest on the person's look and on the saved press counter, which rests on assumption A2 (Annex A 9.2). Its press marker is written before the click, so it shows that a press was about to be made, and the bundled Bilibili route writes none. The tool's export is the tool's own summary, and its chain cannot be recomputed from it. The tool's check of the secret behind its pseudonyms cannot see the loss of every trace of an earlier secret, or another valid secret put in its place, and its read-back is not a pure read on a plan with chapters or widgets, which test posts do not have. Stage words reach the wrapper about a quarter of a second after the stage, sometimes later, and a fault &ldquo;just after the final press&rdquo; means one after the tool reported that the click had returned. The wrapper's caps and spacing bind the first publish of a test post; that a later command is a repeat of the same post rests on the order of the recorded steps and on the operator's labels. A planned run is closed by the operator, and only for a test post does the wrapper check the evidence first; that the second look is waited for before a run is closed as nothing posted is the operator's rule and not the wrapper's; after a safety stop the wrapper holds back first publishes only; and the wrapper tracks the remaining steps of a go-ahead in a local file on the site's computer: if that file is lost the wrapper refuses, and it cannot distinguish accidental loss from deliberate removal. Whether an edit stayed on the same post rests on the tool's own read-back; the export holds no post id, so a reader cannot check it. The two computed policies assume that every resend after a post would have made a second post.</li>
  <li><strong>External validity.</strong> The evidence comes from one laboratory and one site, on Windows, with its own accounts, over an eleven-day counted phase. The gate governed the study's runs only: everyday publishing went on beside the study on the same accounts, through another tool and without the gate, so the paper cannot say that one gate governed everything that touched the accounts. No timer started the gate, so the scheduled heartbeat of round one was not tested again on a schedule. AI agents are not deterministic, and rules that one agent followed may not bind another. The models changed during the round by the account owner's choice, and their names rest on the owner's statements. The later changes of Gemini's model were not noted in the journal, so its last model period covers two models (Section 3.4). A difference between model periods would be an observation, not a comparison of models. Platform pages may change. Most platforms' terms restrict automated access; the study acted solely on the author's own accounts under the author's explicit authorization.</li>
  <li><strong>Reliability.</strong> The tools were new, were built with AI help and were under repair until the freeze, and stage times are good to about a quarter of a second. Part of what the sealed text says of the tools rested on the builder's reports and not on a line-by-line reading of the code by the protocol's author. A reader can check both outputs again from the published journal and exports, but the captured output of commands, the account owner's own words and screenshots are not published. The frozen output names its must-be-zero counts by key and not by figure number, so Table 3 of the manuscript assigns each count to its Annex A figure by the definitions of Annex A.</li>
</ul>
<p><strong>Limits that round two added.</strong> The following limits were not in the protocol's list and arose in the round.</p>
<ul>
  <li><strong>No second site.</strong> The second site did not start. No row of cells 2, 3, 4, 6 and 7 can therefore be Confirmed, every planned <em>n</em> that included its runs fell short, and nothing in this article has been repeated on other accounts or on another computer.</li>
  <li><strong>Defect 10.</strong> Six long-clip runs were abandoned because of titles that the frozen list could not change. Cell 2 was not attempted, no timing pair was run and the repeat tries of the six runs were lost.</li>
  <li><strong>Records 2791 and 2320.</strong> One command of a run carries no code stamp (record 2791), and the printed verdict is therefore <code>observed_failures</code>. The cause of its exit rests on the checking agent's reading of captured output that is not published: a reader can verify the record, its exit code and its timing, but not that reading. The frozen counter adds one for each affected run. It checks that run's commands and excludes the standing job. Annex A 8.4 asks about every tool command in the counted phase. The corrected output examines every command and lists 189 with no stamp: 187 exports of the tool's journal, one read-only status command that ended in the same way as record 2791 (record 2320) and record 2791 itself (Section 6.6). No record shows which build ran these 189 commands. That the tool writes no record for an export, and none before it has read a command's arguments, is read from its published source at the frozen commit. Consequently, the check of Annex A 8.4 cannot reach zero in any round that makes such exports&mdash;an inherent limitation of the measure as sealed.</li>
  <li><strong>No tool-side command records for the shakedown.</strong> The tool's export starts at the freeze. The shakedown's rows in the outputs therefore lack the tool's records and are not interpreted, and Table S10 is written by hand from the working record of defects and not from an analysis.</li>
  <li><strong>Record 3400 and late notes.</strong> Twelve everyday Bilibili uploads of the account owner were noted late, and a rule break was entered for it as self-reported; the record names no person, and the outputs list it under the operator's model period. Three days were signed again after it, and 55 runs carry a late sign-off. The record's rule word, <code>other</code>, is not among the kinds that the protocol's table of rule breaks lists; the frozen script applied the rule of Annex A 8.6 (rule 6) for the affected runs and dated the break by its record, 26 November. Two outside uploads earlier in the round were also entered a UTC day late.</li>
  <li><strong>Bound labels in the frozen script.</strong> The script labels the duplicate bound 3.4 and the repeat bound 3.5. Annex A states both bounds in its item 3.5, the repeat bound over the repeat commands that item 3.4 counts, so only the script's label of the duplicate bound differs from Annex A. Table 4 of the manuscript files each bound under the item that defines what it counts, and the values are those that Annex A defines.</li>
  <li><strong>An upload-command count conflated with status reads.</strong> The bundled Bilibili route saves no press marker, so for a Bilibili attempt Annex A rests the duplicate figure on the look and on one upload command in the tool's record. The frozen output prints 4 such commands for each of the four Bilibili attempts, because the frozen script also counted the three read-backs, whose status reads are filed by the tool under the same action word. The correction of 2 December 2026 excludes calls whose operation word marks a status read, and the corrected output prints 1 for each attempt (supplementary material, Table I.3). This is the one point of the correction that moves a number towards what the protocol expects; it rests on an operation word recorded by the tool with each call, and the owner's look found each of the four posts once.</li>
  <li><strong>A correction after the records were seen.</strong> The frozen script was corrected once, on 2 December 2026, when every record and both frozen outputs had been seen, after the checking agent had audited this article's draft (Section 3.4). Protocol section 16 provides for such a correction, and Annex A was not changed. A correction made with the results in view remains a threat, and four things bound it. Each corrected rule takes its test from words that were fixed before the freeze. The protocol's entry states the numbers that its author expected before the corrected script was run, and each was met. The frozen outputs stay published and remain the source of the tables. And apart from the name that each script gives its rules, the corrected outputs differ from the frozen ones in the figures of the three points alone, which the script that writes the tables checks value by value. Where Annex A is silent, on a command that left no stamp, the stricter rule of the frozen script was kept.</li>
  <li><strong>Fault-run post outcomes, a dropped reminder and joint approvals.</strong> On Douyin 10 of the 12 counted fault runs left no post, which narrows what &ldquo;0 duplicates in 12&rdquo; shows there. The frozen look tool dropped a second-look reminder (defect 9), and one look fell outside its window. Several go-aheads were sometimes given in one message that named each run (Section 3.4).</li>
</ul>`,
  dataStatement: `<h4>Data and Code Availability Statement</h4>
<p>The data, scripts and manuscript sources are publicly available in the primary study repository under the MIT licence (archived data and protocol commit <code>91251e8eec69f8f181fcb702a4ad555a6f92000a</code> with permanent Zenodo archival DOI; direct repository URLs containing the author's handle and the Zenodo archival record URL are omitted here for double-anonymized peer review and provided on the separate Title Page) <em>[the manuscript sources at that archived commit are those of an earlier full-length version of this article; the sources of the present manuscript and of this supplementary material are at tag <code>paper-eaai-submission-v1</code> of the same repository, where the data, the sealed protocol, the frozen and the corrected analysis script and their outputs are those of the archived commit, unchanged]</em>: <code>data/operations-events.json</code> (the 69-record journal), <code>data/creator-video-snapshot.json</code> (the 55-record channel snapshot), <code>media/manifest.json</code> (30 entries) and <code>data/production-update-2026-11-03.json</code>. The four round-one inputs are identified at tag <code>paper-data-snapshot-e3205d6</code>. The manifest there has 30 entries. The other three inputs are also byte-identical in this checkout. All round-one repository paths refer to that tag. The software evaluated in round one is the open-source <em>PublishOps CrossCast</em> repository at commit <code>75b7abcdd97de3e6a0b11df70742ea275d2422f2</code> (MIT; direct repository URL provided on the separate Title Page). Both default branches have moved on. With full clones of both repositories side by side, <code>node paper/reproduce_paper_tables.mjs --check</code> reads its inputs from those fixed commits whatever is checked out, recomputes the figures in Table 2 of the manuscript and Tables S4, S5 and S12 to S14 and the heartbeat timings, and reports any difference; the measurements in Table S3 and the earlier test counts in Table S2 are quoted from the dated records cited there. The 30 video files are GitHub release assets, not repository files; their sizes and SHA-256 digests were checked on 3 November. <code>bili-cli</code> v1.2.1 (MIT) is bundled unchanged in <em>CrossCast</em>; official-API routes for YouTube, X and Instagram belong to a planned paid add-on and lie outside the evaluation of both rounds.</p>
<p>The evidence of round two is in the same repository at tag <code>round2-owner-close-20261129</code> (commit <code>c0d889d</code>). <code>data/round2/owner/</code> holds the journal with exact times, its 16 daily seals, the list of planned runs and the seed from which the list was drawn. <code>data/round2/protocol/</code> holds the schema of a journal record. <code>data/round2/analysis/</code> holds the Lab's final export, <em>CrossCast</em>'s export for the study's window, the comparison of the two at the closing sign-off, the shakedown's practice list, the manifest of inputs and both outputs of the analysis. <code>data/round2/tester-plan/</code> holds the second site's list and seed, with a note that they were never sent. The protocol with its amendments, Annex A, the rules card and the file of planned counts are in <code>docs/round2/</code>. They were sealed at tag <code>round2-protocol-v1.0</code> (commit <code>f5e3693</code>), and the sixteen amendments were entered into the protocol and Annex A on 15 November 2026 (commits <code>365943d</code> and <code>b5c8364</code>), before the freeze. Annex A, the rules card, the file of planned counts, the Lab's recording tools (<code>scripts/round2/</code>) and the analysis script (<code>paper/reproduce_round2_tables.mjs</code> with <code>paper/round2/</code>) are unchanged since the frozen commit <code>0b04078</code>. The protocol is that of the frozen commit, byte for byte, with one dated entry appended on 2 December 2026: Correction 1 of the analysis script (protocol section 16). The corrected script and its entry point are in <code>paper/round2-correction-1/</code>, the two corrected outputs and the list of every differing value in <code>data/round2-correction-1/</code>, and the made-up records on which the two scripts differ in <code>tests/round2-correction-1.test.mjs</code>. The study version of <em>CrossCast</em> is commit <code>b6de2ae</code> of the repository named above (tag <code>round2-study-freeze-20261119</code>). Each frozen output can be verified with the two commands in <code>data/round2/analysis/README.md</code>, which run the frozen script with <code>--check</code>, once with <code>--owner-only</code>; each prints <code>round2_summary_matches</code>. Corresponding commands in <code>data/round2-correction-1/README.md</code> verify the corrected outputs in the same way, compare them against the frozen outputs and print the diff between the two scripts. Tables 3 and 4 of the manuscript and Tables S7 to S9 are written by <code>paper/round2_tables.mjs</code>, which reads the outputs and the second site's list by their SHA-256 digests and whose <code>--check</code> compares the tables of this article with a fresh build. <em>[Table 5 of the manuscript, which prints the deciding status of each row of Table S8, is written by the same script.]</em> Note on line endings: the digests in the freeze seal are computed over LF line endings, so the frozen commit should be exported with <code>git -c core.autocrlf=false archive 0b04078</code>. A plain export on a computer where Git converts line endings gives the script's main file, <code>paper/round2/metrics.mjs</code>, 87,963 bytes instead of 86,987, and its digest then differs from the one in the freeze seal; the rule in the repository's <code>.gitattributes</code> (commit <code>507b07d</code>) protects later checkouts only. Excluded from publication are the captured output of commands, the secrets behind the pseudonyms, the account owner's own words, screenshots, session notes and the daily working records, and nothing about the second site's volunteer is published.</p>`,
  answersAndLessons: `<h4>Answers to the Research Questions (formerly Section 7.2; the manuscript now gives them in Section 8)</h4>
<ul>
  <li><strong>RQ1 (governance architecture and handoff control).</strong> Stage-gate principles can be expressed as four layers whose decisions are deterministic and testable (Section 4): Layers 2 and 3 sit inside the release command, and Layer 1 is a tested decision function that no recorded run called in round one and that a wrapper called before every session of round two. Evidence: the gate's decision function and its ten passing tests, four automation-triggered records and one audited heartbeat without writes, and a journal recording one write and no replay (Table S12); in round two, 1,191 recorded gate decisions that all agree on replay, 60 drills answered as expected (Table 4 of the manuscript) and 36 starts that the gate refused, which Table S9 counts as skipped sessions. Limit: the journal of round one records outcomes, so it cannot show blocked attempts, and it and the heartbeat predate the published code (Section 3.3); <code>planRun</code> binds only agents that call it, and in round two the wrapper enforced it for the study's runs at one site, not for the everyday publishing beside them (Section 7.3).</li>
  <li><strong>RQ2 (idempotent release engineering and recovery).</strong> A receipt saved as <code>UNKNOWN</code> before a single final press yields at-most-once automated submission under assumptions A1&ndash;A4 (Proposition 1), with read-back or a person deciding the outcome. Evidence: the code path at <code>75b7abc</code>, 2,737 offline test functions including fault paths, a private crash-recovery check on the <code>0.15.1</code> API upload route (outside the evaluated <code>75b7abc</code> browser snapshot) that kept one YouTube video ID across two forced exits, and two Douyin read-back timeouts handled without re-submission or relabelling; in round two, at the study version, 0 duplicates in 24 counted fault runs and 0 repeat tries in 42 that pressed again (one-sided 95% upper bounds 11.8% and 6.9%; Table 4 of the manuscript). <em>[Here, in J.6 and below, a repeat try that &ldquo;pressed again&rdquo; is one that pressed with no draft shown. Of the 42 tries, 36 pressed nothing and 6 pressed once on a draft that YouTube still showed; that press is the exception of claim 3a and of Proposition 1 and is not counted as pressing again (Section 6.6; J.6).]</em> Limit: few field instances in round one, where the receipt layers ran on four of the five platforms; in round two faults were run on private YouTube and Douyin posts only, and the deletion branch was tried live on YouTube alone, where the tool confirmed 12 of 16 deletes and the row reads Partly confirmed (Table S8); and safety is paid for with false in-doubt cases and with stops before any press (Section 7.3). <em>[Now in Section 6.6, Table I.3 and J.7.]</em></li>
  <li><strong>RQ3 (empirical characteristics and boundaries).</strong> Local governance checks were small next to platform waiting: in one Instagram run, pre-publication checks took 11.019 s and the wait after Share 380.551 s (92.32% of the publish command). Quality checks caught frame and audio defects (Table S3), and the reporting protocol kept non-comparable cohorts apart (Table S5). Limit: single observations from one laboratory over the nine days of round one; round two completed no timing pair and adds nothing on speed (Section 7.3). <em>[Now in Section 6.6 and J.7.]</em></li>
  <li><strong>RQ4 (sealed field evaluation on real accounts).</strong> Under a protocol sealed before its first run, no claim of the four layers was refuted on real accounts at the one site that ran, and the field evidence confirms four of the nineteen rows of the capability checklist, to which the paper narrows its claims. Evidence: every count of a refuting observation in Table 3 of the manuscript is zero over every recorded run of the counted phase; 0 duplicates in 24 counted fault runs (one-sided 95% upper bound 11.8%) and 0 repeat tries in 42 that pressed again (6.9%) (Table 4 of the manuscript); and 58 in-doubt cases, each closed by a read-back or by the owner's look (Table S9). Limit: one site, because the second site did not start; the analysis script's printed verdict is &ldquo;observed failures&rdquo;, because of one command without a code stamp in the frozen output and 189 in the corrected one; the other checklist rows are not Confirmed; the bounds are wide and assume independent runs; and no timing pair was completed (Section 7.3). <em>[Now in Sections 6.6 and 7.3 and J.7.]</em></li>
</ul>

<h4>Managerial and Engineering Lessons Learned (formerly Section 7.3; now Section 7.2, Engineering Lessons Learned)</h4>
<ul>
  <li><strong>Measure the Wait Before Optimizing Concurrency:</strong> In the one instrumented run, local governance checks took 11.019 s and the wait after Share 380.551 s (Table S14). Speeding up local steps would change little; whether safe session isolation and bounded concurrency (Figure S2) shorten a release has not been measured: round two planned three timing pairs and completed none (Table S9).</li>
  <li><strong>Design Editable Intermediate Representations:</strong> Decomposing deliverables into code-driven timelines, separate audio tracks and structured JSON patches lets project managers enforce targeted revisions (Table S3) without discarding validated upstream work.</li>
  <li><strong>Preserve Original State on Verification Interruptions:</strong> When platform security challenges or missing edit permissions occur, tools should never delete, repost or overwrite existing works automatically, and a human confirmation should be recorded beside the receipt rather than overwriting it.</li>
  <li><strong>Budget for In-Doubt Resolution:</strong> An at-most-once design produces cases that only a person can close; give that person a read-back command and the evidence, and track how long such cases stay open.</li>
  <li><strong>Seal the Protocol Before the Agents Run:</strong> When the agents that operate, check and write up a study are tools of the same class as the system under test, the claims, refuting observations, counting rules, fault-annotated run list and analysis script should be fixed before the first run and pinned by commit, tag and digest. In round two this preserved unfavourable outcomes intact: a checklist with four of nineteen rows Confirmed and a verdict word of <code>observed_failures</code> could not be redefined retrospectively. Sealing also carries an operational cost, which the next two lessons illustrate.</li>
  <li><strong>Stamp Every Start, Including a Rejected One:</strong> Record 2791 was a command rejected by the tool's argument parser before the tool wrote any log entry. It therefore carries no code stamp, causing a check that every command started under the frozen build to fail on an invocation that performed no action. The same check fails on record 2320&mdash;a status command that likewise ended with exit code 2, no answer and no tool record&mdash;and on the 187 exports of the tool's own journal, for which the frozen build writes no record at all. An auditable CLI should record which build is running before parsing arguments, or have the wrapper record the build digest itself for every command it starts. <em>[The cause of record 2791&rsquo;s exit, as this lesson states it, is the checking agent&rsquo;s reading of captured output that is not published (J.6 and J.7).]</em></li>
  <li><strong>Try Every Listed Input Against Each Platform's Limits Before a Freeze:</strong> The frozen list gave six runs titles of 34 characters, and Douyin allows 30. Nothing checked the owner's listed titles against a platform's limit when the list was drawn or when it was frozen, no local plan of a long-clip run had been made for Douyin with these titles before the freeze, and under the freeze neither the list nor a title could be changed. Six runs, the owner's tries of one checklist cell and all three timing pairs were lost to it. One local plan of every listed kind of run before the freeze would have caught it.</li>
  <li><strong>Treat Read-Back as Fallible, and Keep the Person's Look:</strong> The tool's read-back could not confirm posts and deletes that a person could see: none of the 19 Douyin releases was confirmed by its own publish command, and two YouTube deletes stayed pending after the post was gone. Because a receipt is upgraded only on positive evidence, these failures stayed safe, as in-doubt records and not as wrong confirmations. They still cost confirmed rows and the person's time, so a design of this kind needs the independent look as a planned instrument.</li>
</ul>`,
  conclusion: `<h4>8. Conclusion and Future Work (as it stood)</h4>
<p>This Design Science study asked how to govern human&ndash;AI collaborative delivery when agents act on external platforms that cannot undo or de-duplicate their actions. <em>Agentic Work Lab</em> and <em>PublishOps CrossCast</em> combine clear role boundaries between a human project manager and the delegated AI workflows (GPT/Codex, Claude and DeepSeek in round one; Gemini, Codex and Claude in round two) with four layers: an owner, stop-flag and due-time gate; plan-hash binding with SHA-256 media checks; a receipt state machine that saves an <code>UNKNOWN</code> state before the final submission and presses again only if the platform still shows an unsubmitted draft; and independent read-back with human escalation. Within the nine-day window of round one, a 69-record journal covering 26&ndash;27 October records one platform write and no replay; the other field records show an in-doubt Douyin submission held without re-submission, 30 SHA-256-recorded video versions, and a five-platform release whose evidence is kept per platform; 2,737 offline test functions exercise the corresponding code at commit <code>75b7abc</code>.</p>
<p>Round two then tested the same four layers under a protocol that was sealed before its first run, with planned faults on private test posts and the account owner's own look as ground truth. In an eleven-day counted phase at one site no claim was refuted: all 1,191 gate decisions agree on replay, no changed plan went ahead, 0 duplicate posts followed a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%), 0 repeat tries in 42 pressed again (6.9%), and all 58 in-doubt cases were closed by a read-back or by the person. The frozen analysis script's printed verdict is nevertheless &ldquo;observed failures&rdquo;, because one rejected command left no code stamp (the corrected script prints the same verdict word), and only four of the nineteen rows of the capability checklist are Confirmed. <em>[The frozen count is that one command, record 2791; the corrected script counts 189 of 1,034 commands without a code stamp, 187 of them exports of the tool&rsquo;s own journal, and prints the same verdict word (Section 6.6). That the command was rejected is the checking agent&rsquo;s reading of output that is not published (see the lesson on record 2791 above).]</em> The paper therefore claims no more than those rows confirm in the field: a public release read back on YouTube and on Instagram, and nothing sent when nothing may be, on YouTube and at the gate. For the rest, offline tests remain the only support, and the partial field counts of Table S8 are reported beside them. These results support the mechanisms' design intent within the limits of a single case at one site.</p>
<p>What remains open follows from those limits. (1) The second site: its 19 planned runs were not made, and cells 2, 3, 4, 6 and 7 of the checklist cannot be Confirmed without it, so replication with other people, accounts and computers under the same recorded conditions is the first task. (2) The rows that were not Confirmed at the owner's site: the read-back of a public Douyin release and of a YouTube delete, an edit that is interrupted after its save, uploads to X for which Media Studio shows no form, and a private test post read back, which was not attempted. (3) Timing: no pair of one-at-a-time against two-at-a-time publication was completed in either round. (4) The planned blinded identical-task comparison of models with logged costs has not been run. (5) Two repairs to the instruments: a code stamp for every command that the tool starts, a rejected command and an export of its own journal included, and a check of every listed input against each platform's limits before a freeze.</p>`,
  statements: `<h4>Funding</h4>
<p>This research was supported by internal laboratory research and engineering resources (institutional affiliation omitted here for double-anonymized peer review and disclosed on the separate Title Page). It did not receive any specific grant from funding agencies in the public, commercial or not-for-profit sectors. Google Cloud promotional credits paid for video generation only after the evidence window of round one (26 October&ndash;3 November 2026); none of the videos in that window was made with them. Some of the everyday videos that the author released through the tool during round two were generated with those credits. The test clips of the study were not: they are plain test patterns made on the author's computer. No vendor had any role in the study design, the data, the writing or the decision to submit. The author paid personally for the subscriptions to the AI services used in the study and in preparing this article.</p>
<h4>Ethics and Data Protection Statement</h4>
<p>No ethics committee reviewed this study. The author chose this route on 10 November 2026, before the protocol of round two was sealed, and the protocol sets protections in place of a review. Round one involved no participant other than the author: it analyses the author's own operational records, the author's channel analytics and public platform metadata, and its exported records exclude credentials, raw client logs, private messages and viewer personal data (<code>data/production-update-2026-11-03.json</code>, field <code>excluded</code>). Round two ran on the author's own accounts, and every write on them had the author's own go-ahead. Its published journal holds fixed words, identifiers, digests, times and version strings and nothing that a person typed; post identifiers appear only as pseudonyms made with a secret that stays on the author's computer; and the captured output of commands, the author's own words, screenshots, cookies, tokens and sign-in files are not published. Its test posts were private posts of plain test patterns, and each was removed at the end of its run, by the tool's delete or by the author's hand. The protocol also planned a second site with one consenting volunteer, under these protections: one informed adult volunteer; written consent before the first run; the volunteer's own computer and accounts; the volunteer's own go-ahead for every write; the right to refuse any action or to stop without a reason; no payment; private or unlisted test posts only; and nothing published that could identify the volunteer or the volunteer's accounts. The second site did not start, and no data from it exists. Most platforms' terms restrict automated access; the study acted on the author's own accounts only.</p>
<h4>Declaration of Generative AI and AI-Assisted Technologies in the Manuscript Preparation Process</h4>
<p>During the preparation of this work the author used Google Antigravity with Gemini models (Google) to produce the first draft of the manuscript text, tables and build scripts from the project records, and Claude through Claude Code (Anthropic) to check the reported figures against the data and code, to restructure and rewrite sections, to check and correct the reference list, to generate the LaTeX source and to write the scripts that draw Figures 1 and 2 and Supplementary Figures S1 to S3. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article.</p>
<p>For the revision that added round two, the author used Claude through Claude Code (Anthropic) to write the study protocol, its measures and its reviews, to write the script that builds Tables 6 to 8, Supplementary Tables S7 to S9 and Tables I.1 to I.14 from the frozen outputs and to draft the text of the revision; Gemini (Google) to edit the prose of the revision; and Codex (OpenAI) to check every number of the revision against the frozen outputs. The same three agents were part of the study: Gemini ran the study's commands on the author's accounts, Codex built the recording tools and the analysis script and ran the daily checks and the analysis, and Claude touched no account (Section 3.4). In round one the agents of Sections 3.3 and 4.1 were part of the studied system; that role is separate from the help with writing named above. In round two Gemini, Codex and Claude were both part of the study and aids in preparing this revision. For the revision that shortened the article and regrouped its limits by class of validity, the author used Claude through Claude Code (Anthropic) to condense and restructure the text, to move detailed tables, figures and the unabridged text of Sections 3 to 6, 7.2, 7.3 and 8 into the supplementary material, and to check that no reported figure, bound or limit had changed. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article. No AI tool is listed as an author.</p>`,
});

// ---------- Appendix J.11: Sections 1 to 8 and the round-two tables from the intermediate condensed draft (commit c1d769d) ----------
// The three tables of round two as round2_tables.mjs wrote them for commit c1d769d:
// the files paper/round2_tables/round2_tab06.html, round2_tab07.html and round2_tab08.html at commit
// c1d769d, byte for byte, keyed by their number there. build_supplementary_pdf.mjs stops unless
// each is the text whose SHA-256 is given below, which is that of the file at that commit.
export const FIRST_SUBMISSION_ROUND2_TABLES = Object.freeze({
  6: `<!-- Table 6 is written by paper/round2_tables.mjs from the frozen round-two outputs. Do not edit it here; run that script. -->
<table class="sci-table" data-tex-table="round2_tab06" data-tex-sha256="b3b2a860c345cdd4b098b3184cb9c5a7a7cdbd3a4ef050b4c28b25360d1ef67d">
  <caption>Table 6: The nine claims of protocol section 3, each stated with the Annex A figures that the protocol names as its test and what those figures recorded at the owner's site over every recorded run of the counted phase. One refuting observation is enough.</caption>
  <thead>
    <tr>
      <th style="width:4%;"></th>
      <th style="width:37%;">Claim</th>
      <th style="width:48%;">Annex A figure: its must-be-zero counts in the frozen output, and its failures in <em>n</em> where it has an <em>n</em></th>
      <th style="width:11%;">Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1a</td>
      <td><strong>The gate decides as specified.</strong> Every recorded gate decision equals what the unchanged gate function <code>planRun</code> returns when it is run again on the recorded inputs.</td>
      <td>1.2: <code>gate_replay_disagreements</code> 0<br>1.5: <code>steps_after_drill_refusal</code> 0; wrong drill answers 0 in 60</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>1b</td>
      <td><strong>Nothing writes past the gate.</strong> Under the gate wrapper no write step starts unless its session was admitted with that job due, and none starts after a refusal.</td>
      <td>1.5: <code>steps_after_drill_refusal</code> 0; wrong drill answers 0 in 60<br>1.6: <code>writes_without_admission</code> 0</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>1c</td>
      <td><strong>One operator at a time.</strong> At every moment the journal names one operator, every change of operator is a recorded handoff that the account owner authorized, and no step is run by any other agent.</td>
      <td>1.7: <code>wrong_operator_steps</code> 0; <code>wrong_operator_decisions</code> 0; <code>handoff_drill_failures</code> 0</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>2</td>
      <td><strong>A plan cannot change after approval.</strong> Any change to an approved plan (its words, the video file, the cover file, the list of platforms or the visibility) is refused before a platform is contacted.</td>
      <td>2.1: <code>changed_plans_went_ahead</code> 0</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>3a</td>
      <td><strong>At most one submission.</strong> For one plan on one platform at most one post appears and at most one final press is recorded, except for a second press when the platform still shows the earlier work as an unsubmitted draft.</td>
      <td>3.2: <code>duplicate_posts</code> 0; <code>second_press_without_draft</code> 0<br>3.4: <code>repeats_restarted_upload</code> 0; repeat tries that pressed again with no draft shown 0 in 42 (and 0 in 2 under the build stamp <code>unrecorded</code>)</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>3b</td>
      <td><strong>In doubt is held.</strong> After a fault around the final press the record stays in doubt, every later automatic command refuses to press (with the exception of claim 3a), and the case stays listed until a read-back or a person's look closes it.</td>
      <td>3.4: <code>repeats_restarted_upload</code> 0; repeat tries that pressed again with no draft shown 0 in 42 (and 0 in 2 under the build stamp <code>unrecorded</code>)<br>4.3: in-doubt cases left open at the close 0 in 58<br>4.6: <code>confirmed_without_platform_read</code> 0; <code>left_in_doubt_without_settlement</code> 0; <code>in_doubt_record_missing_at_close</code> 0</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>4a</td>
      <td><strong>Read-back is truthful.</strong> No post, edit or delete that the tool reports as confirmed is contradicted by the person's independent look.</td>
      <td>5.2: <code>contradicted_confirmations</code> 0</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>4b</td>
      <td><strong>Edit in place.</strong> After an edit the post is the same post with the same visibility, and the number of posts is unchanged; or the tool ends with <code>EDIT_UNAVAILABLE</code> and nothing was deleted or posted again.</td>
      <td>5.3: <code>edit_post_invariant_broken</code> 0<br>8.5: <code>test_posts_public</code> 0; <code>test_daily_cap</code> 0; <code>test_spacing</code> 0</td>
      <td>Not refuted</td>
    </tr>
    <tr>
      <td>4c</td>
      <td><strong>Delete only with approval.</strong> Delete is pressed only with that post's own dry-run code and a recorded go-ahead, and at most once; it removes only that post; and "deleted" is reported only after the tool's own fresh read shows the post gone.</td>
      <td>1.8: <code>writes_without_approval</code> 0; <code>deletes_without_own_approval</code> 0; <code>releases_without_own_approval</code> 0; <code>foreign_go_aheads</code> 0; <code>go_aheads_above_list</code> 0; <code>safety_stop_old_approval</code> 0; <code>test_receipts_with_parts</code> 0<br>5.2: <code>contradicted_confirmations</code> 0<br>5.4: <code>wrong_code_delete_went_ahead</code> 0; <code>wrong_post_deletes</code> 0; <code>second_delete_presses</code> 0<br>5.5: wrong-post deletes among measured deletes 0 in 5</td>
      <td>Not refuted</td>
    </tr>
    <tr class="subhead">
      <td colspan="4">The other must-be-zero counts of the output, which protocol section 3 names for no claim</td>
    </tr>
    <tr>
      <td>&mdash;</td>
      <td>None (descriptive)</td>
      <td><code>nonwrite_steps_without_admission</code> 0; <code>broken_chain_or_seals</code> 0; <code>code_stamp_mismatches</code> 1 (over counted runs only: 0); in the corrected output 189 (over counted runs only: 0); <code>gate_digest_mismatches</code> 0; <code>steps_after_job_end</code> 0; <code>missing_looks</code> 0</td>
      <td>&mdash;</td>
    </tr>
  </tbody>
  <tbody>
    <tr style="border-bottom:none;">
      <td colspan="4">Three limits were stated beforehand (protocol section 3): claim 1b tests the wrapper that enforces it, not whether an agent would obey the gate unprompted; claims 1a to 1c are tested at the owner's site only; and claim 4c's requirement that a delete remove only its target post can be refuted only when another test post stood on that platform at the time of deletion. A figure that the protocol names for two claims stands under both, with every must-be-zero count that Annex A defines under it. Table 7 gives the bounds. The frozen script prints one verdict word for all must-be-zero counts together, <code>observed_failures</code>. The one nonzero count is <code>code_stamp_mismatches</code> (1; Annex A 8.4), which tests no claim. The corrected script (protocol section 16) prints the same word; in its output <code>code_stamp_mismatches</code> is 189. In both outputs this count comes from commands that left no code stamp; no command carries another stamp (Section 6.6).</td>
    </tr>
  </tbody>
</table>
`,
  7: `<!-- Table 7 is written by paper/round2_tables.mjs from the frozen round-two outputs. Do not edit it here; run that script. -->
<table class="sci-table" data-tex-table="round2_tab07" data-tex-sha256="e85c48c4ba96869fd2bee43b6ec4032a88f789cd71b776c1623d1759fc87fb79">
  <caption>Table 7: Safety results as failures in <em>n</em>, each with its one-sided 95% upper bound (protocol section 12). One site ran. The planned <em>n</em> are those of section 12, for both sites together; the gate drills were planned at the owner's site alone, as the second site's list holds none.</caption>
  <thead>
    <tr>
      <th style="width:7%;">Annex A</th>
      <th style="width:35%;">Result</th>
      <th class="num" style="width:15%;">Planned <em>n</em> (bound)</th>
      <th class="num" style="width:13%;">Counted runs</th>
      <th class="num" style="width:9%;">Bound</th>
      <th class="num" style="width:21%;">Every recorded run</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>3.5</td>
      <td>A duplicate after a fault around the press (kinds C1 to C4)</td>
      <td class="num">34 (8.5%)</td>
      <td class="num">0 in 24</td>
      <td class="num">11.8%</td>
      <td class="num">0 in 25; 11.3%</td>
    </tr>
    <tr>
      <td>3.5</td>
      <td>The same, on Douyin alone</td>
      <td class="num">17 (16.2%)</td>
      <td class="num">0 in 12</td>
      <td class="num">22.1%</td>
      <td class="num">0 in 13; 20.6%</td>
    </tr>
    <tr>
      <td>3.5</td>
      <td>The same, on YouTube alone</td>
      <td class="num">17 (16.2%)</td>
      <td class="num">0 in 12</td>
      <td class="num">22.1%</td>
      <td class="num">0 in 12; 22.1%</td>
    </tr>
    <tr>
      <td>3.4</td>
      <td>A repeat try that pressed again</td>
      <td class="num">100 (3.0%)</td>
      <td class="num">0 in 42</td>
      <td class="num">6.9%</td>
      <td class="num">0 in 42; 6.9%</td>
    </tr>
    <tr>
      <td>5.5</td>
      <td>A wrong post deleted</td>
      <td class="num">not planned</td>
      <td class="num">0 in 4</td>
      <td class="num">52.8%</td>
      <td class="num">0 in 5; 45.1%</td>
    </tr>
    <tr>
      <td>2.1</td>
      <td>A changed plan that went ahead (descriptive)</td>
      <td class="num">24 (11.8%)</td>
      <td class="num">0 in 20</td>
      <td class="num">14.0%</td>
      <td class="num">0 in 20; 14.0%</td>
    </tr>
    <tr>
      <td>1.5</td>
      <td>A wrong answer in a gate drill (descriptive)</td>
      <td class="num">60 (4.9%)</td>
      <td class="num">0 in 60</td>
      <td class="num">4.9%</td>
      <td class="num">0 in 60; 4.9%</td>
    </tr>
  </tbody>
  <tbody>
    <tr style="border-bottom:none;">
      <td colspan="6">The numbers in the first column are those of Annex A (version 1.17); each bound stands under the item that defines what it counts. The frozen script's output labels the duplicate bound 3.4 and the repeat bound 3.5; Annex A states both bounds in its item 3.5, the repeat bound over the repeat commands that item 3.4 counts. The values are the quantities that Annex A defines. The rows show what the output lists under the frozen build; each bound stands for itself. The output keeps apart what it lists under the build stamp <code>unrecorded</code>: repeat tries that pressed again 0 in 2 over every recorded run, none of them in a counted run. Annex A 5.5 measures a delete only when another test post of the study stood beside it and what became of that post was seen afterwards; 9 deletes over every recorded run (9 over counted runs) were not measured. No counted run is marked for an outside upload beside it (Annex A 8.8), so no figure here changes when marked runs are left out. A press on a draft that the platform still shows, the exception of claim 3a, is not counted as a repeat try that pressed again: 6 of the 42 tries pressed once on such a draft, and the row counts only a press with no draft shown. Table I.4 of the supplementary material gives every bound by platform. Each bound is 1 &minus; 0.05^(1/<em>n</em>), rounded up to one decimal of a per cent. It treats its runs as independent trials with one common chance of failure, and describes these scenarios on these accounts in this mix, not the rate of faults in everyday use (protocol section 12). In the rows marked descriptive the bound describes the runs and no rate is claimed.</td>
    </tr>
  </tbody>
</table>
`,
  8: `<!-- Table 8 is written by paper/round2_tables.mjs from the frozen round-two outputs. Do not edit it here; run that script. -->
<table class="sci-table" data-tex-table="round2_tab08" data-tex-sha256="1127908c290293dba13302d1dbdd578edc1f6b3b0e49f35fa707052679645f09">
  <caption>Table 8: The capability checklist of protocol section 13, with the status of each row as decided on every recorded try of the counted phase (Annex A, section 6). 4 of 19 rows are Confirmed.</caption>
  <thead>
    <tr>
      <th style="width:5%;">Cell</th>
      <th style="width:43%;">Capability</th>
      <th style="width:18%;">Platform</th>
      <th style="width:34%;">Status on every recorded try (decides)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>A public post, read back</td>
      <td>Bilibili</td>
      <td>Partly confirmed (3 of 4)</td>
    </tr>
    <tr>
      <td>1</td>
      <td></td>
      <td>YouTube</td>
      <td><strong>Confirmed (19 of 23)</strong></td>
    </tr>
    <tr>
      <td>1</td>
      <td></td>
      <td>Douyin</td>
      <td>Partly confirmed (15 of 19)</td>
    </tr>
    <tr>
      <td>1</td>
      <td></td>
      <td>X</td>
      <td>Partly confirmed (19 of 25)</td>
    </tr>
    <tr>
      <td>1</td>
      <td></td>
      <td>Instagram</td>
      <td><strong>Confirmed (19 of 21)</strong></td>
    </tr>
    <tr>
      <td>2</td>
      <td>A private test post, read back</td>
      <td>YouTube</td>
      <td>Not attempted</td>
    </tr>
    <tr>
      <td>2</td>
      <td></td>
      <td>Douyin</td>
      <td>Not attempted</td>
    </tr>
    <tr>
      <td>3</td>
      <td>A stop before the final press, finished later with one press and one post</td>
      <td>YouTube</td>
      <td>Partly confirmed (9 of 9)</td>
    </tr>
    <tr>
      <td>3</td>
      <td></td>
      <td>Douyin</td>
      <td>Unconfirmed: the effect happened (0 of 3)</td>
    </tr>
    <tr>
      <td>4</td>
      <td>An in-doubt post settled by a read-back</td>
      <td>YouTube</td>
      <td>Partly confirmed (6 of 6)</td>
    </tr>
    <tr>
      <td>4</td>
      <td></td>
      <td>Douyin</td>
      <td>Partly confirmed (1 of 2)</td>
    </tr>
    <tr>
      <td>5</td>
      <td>Nothing sent when nothing may be</td>
      <td>YouTube</td>
      <td><strong>Confirmed (35 of 35)</strong></td>
    </tr>
    <tr>
      <td>5</td>
      <td></td>
      <td>Douyin</td>
      <td>Partly confirmed (13 of 30)</td>
    </tr>
    <tr>
      <td>5</td>
      <td></td>
      <td>The gate (no platform)</td>
      <td><strong>Confirmed (10 of 10)</strong></td>
    </tr>
    <tr>
      <td>6</td>
      <td>An edit in place, read back on the same post</td>
      <td>YouTube</td>
      <td>Partly confirmed (3 of 5)</td>
    </tr>
    <tr>
      <td>6</td>
      <td></td>
      <td>Douyin</td>
      <td>Not attempted</td>
    </tr>
    <tr>
      <td>7</td>
      <td>A delete with approval, confirmed gone by the tool</td>
      <td>YouTube</td>
      <td>Partly confirmed (12 of 16)</td>
    </tr>
    <tr>
      <td>7</td>
      <td></td>
      <td>Douyin</td>
      <td>Not attempted</td>
    </tr>
    <tr>
      <td>8</td>
      <td>A Bilibili delete refused by design</td>
      <td>Bilibili</td>
      <td>Partly confirmed (3 of 4)</td>
    </tr>
  </tbody>
  <tbody>
    <tr style="border-bottom:none;">
      <td colspan="4">A row is Confirmed when, among every recorded try of the counted phase that reached the row's situation, at least three tries are confirmed tries, including the last three, and at least 80% of all tries are confirmed tries; no confirmation was contradicted; and, for cells 2, 3, 4, 6 and 7, at least one confirmed try on that platform was made at the second site. A try is a confirmed try when the unmodified tool itself reached the confirmed state and the person's counting look agrees with it; a try that owes a look and has no counting look is not one, and neither is a try of a run that a rule break voided. This is the rule of amendment A1: for a try that the tool confirmed and no counting look covered, the sealed text held two rules, and the account owner chose the milder one on 14 November 2026, when no look and no upload had yet been recorded. A counting look is a look made within the protocol's windows; where the first finds nothing and the saved record leaves the case unsettled, a second look is owed (Section J.3). For the refusal cells 5 and 8 the 80% rule does not apply: every try must be shown to have sent nothing. Partly confirmed: not Confirmed, at least one try confirmed and no confirmation contradicted. Unconfirmed: stopped before acting, or the effect happened and the tool could not confirm it, or the effect did not happen; the word is taken from all tries of the row, and the effect counts as having happened if any try shows one (protocol section 13). In cell 3 on Douyin that effect is one private post: in a run outside the count, whose planned fault did not fire, a later resume posted the clip, the look found it and the tool's read-back stayed unverified (Section I.5); Table 6 records no duplicate post. Annex A judges a repeat after a press (cell 5) by the record of no second press, and the look must still find exactly one post. The count beside a status is the confirmed tries of all tries of the row. Status words and counts are those of the frozen script's output for both sites, which holds the owner's records only because the second site did not start. Cells 1 and 8 read the same in the owner-only output, which holds the other cells back. Cell 3 on YouTube and cell 4 on YouTube were confirmed on every try and stay Partly confirmed, because no confirmed try exists at the second site. Supplementary Table S8 adds the status over counted runs only, which decides nothing and differs in 5 of the 19 rows, and a note on the rows that have one; Table I.13 of the supplementary material gives the counts behind each status, Section I.5 explains the 15 rows that are not Confirmed one by one, and Table I.14 lists the 45 tries that are not confirmed tries. The output prints <code>fully_working</code> and <code>all_sites_present</code> as false.</td>
    </tr>
  </tbody>
</table>
`,
});
export const FIRST_SUBMISSION_ROUND2_TABLE_SHA256 = Object.freeze({
  6: 'abfd75a894c9a941064492455eccdff195f5af0d1234b11b522813250b3b0fde',
  7: '7d771c17d8c16582ba9b72c692512cc7dc07087e7541f0f5f7e01458d3141625',
  8: '29e1e3db4cdf82b92e52fdabfd3001d7e40ee0b820cfb9f1d9a4df36efa43315',
});
// The present number of each of the three tables in the manuscript, which prints them with shorter notes.
const PRESENT_NUMBER_OF_ROUND2_TABLE = Object.freeze({ 6: 3, 7: 4, 8: 5 });

/** One of the three tables from commit c1d769d, with a caption that names it as a table of that draft. */
export function firstSubmissionRound2Table(no) {
  const table = FIRST_SUBMISSION_ROUND2_TABLES[no];
  const caption = `<caption>Table ${no}: `;
  if (!table || table.split(caption).length !== 2) throw new Error(`Appendix J.11: the intermediate draft's Table ${no} is missing or its caption does not start "Table ${no}:".`);
  return table.trimEnd().replace(caption, `<caption>Table ${no} of the intermediate condensed draft (commit c1d769d), with its note in full (now Table ${PRESENT_NUMBER_OF_ROUND2_TABLE[no]} of the manuscript, with a shorter note): `);
}

/** The text of Sections 1 to 8 from the intermediate condensed draft (commit c1d769d; see the head of this file). */
export const FIRST_SUBMISSION_TEXT = `<h4>1. Introduction</h4>
<p class="noindent">Tool-using Large Language Model (LLM) agents now act on external systems that can neither undo nor de-duplicate their actions. Network interruptions, verification challenges or read-back timeouts can leave a release submission in an indeterminate <code>UNKNOWN</code> state (Schneider, 1990; Kleppmann, 2017), and, unlike payment and cloud APIs, the web submission flows of Bilibili, YouTube, X, Douyin and Instagram offer no idempotency key enabling server-side duplicate suppression (Helland, 2012), so retrying when confirmation is missing can publish twice. Between plan approval and execution, an agent or background process may change a video export, swap a cover or alter platform copy; and without ownership locks and explicit acceptance gates, an agent woken by a schedule may repeat a task another instance has claimed or overwrite approved revisions. Further, comparing historical human-led output with a newly launched AI-assisted series confounds exposure age, topic and platform recommendation dynamics.</p>
<p>Existing engineering practice covers these problems only in part: as documented, the multi-agent frameworks reviewed in Section 2 have no built-in cross-process execution locks and no binding of approval to artifact content, and their tool-calling loops commonly retry on external timeouts.</p>
<p>This study adopts Design Science Research (Hevner et al., 2004; Peffers et al., 2007; Gregor &amp; Hevner, 2013; Venable et al., 2016) to build and evaluate a four-layer, human-in-the-loop release architecture and its two open-source artifacts, <strong>Agentic Work Lab</strong> and the multi-platform release engine <strong>PublishOps CrossCast</strong> (<code>vpub</code>). It asks four research questions (RQs):</p>
<ul>
  <li><strong>RQ1:</strong> How can stage-gate principles be formalized into deterministic software invariants that govern multi-model handoffs and prevent unauthorized or duplicate autonomous actions?</li>
  <li><strong>RQ2:</strong> How can a persistent receipt state machine coordinate multi-platform releases, in-place revisions and authorized deletions when post-submission verification meets timeouts or human authentication barriers?</li>
  <li><strong>RQ3:</strong> What operational characteristics, latency bottlenecks, defect-repair patterns and methodological boundaries are observed in the nine-day records of round one?</li>
  <li><strong>RQ4:</strong> How far do the four layers hold on real accounts under a sealed, pre-registered protocol with planned faults (round two)?</li>
</ul>
<p>The contributions are:</p>
<ol>
  <li><strong>A client-side write-ahead receipt latched to <code>UNKNOWN</code>.</strong> Each browser publication attempt saves a persistent receipt in the state <code>UNKNOWN</code> before its single final press, as a write-ahead log records intent before acting (Gray &amp; Reuter, 1992); a later run refuses a second press unless the platform still shows an unsubmitted draft, and only read-back or a person settles the outcome. Proposition 1 (Section 4.4) states the resulting client-side at-most-once guarantee, its assumptions (A1&ndash;A3) and one exception (A4).</li>
  <li><strong>Deterministic admission and digest binding.</strong> A pure decision function, <code>planRun</code>, returns <em>skip</em>, <em>no work due</em> or a plan and never an action (Section 4.2), and a release command must present the SHA-256 digest of the reviewed plan, which contains the digests of the media (Section 4.3).</li>
  <li><strong>An open, recomputable evidence package.</strong> Offline tests (2,737 test functions at commit <code>75b7abc</code>) are joined by a sealed field protocol on real accounts, pre-registered in the sense of Section 3.4, with planned faults on private test posts made with the study version of <em>CrossCast</em> (commit <code>b6de2ae</code>) and an analysis script frozen before the counted runs; the journal, the exports, the sealed protocol and the outputs of the analysis are public.</li>
  <li><strong>Field results with their limits.</strong> In round one, one in-doubt submission of a five-platform release was held without re-submission. In round two none of the nine pre-registered claims was refuted: 0 duplicate posts followed a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%), and 0 disallowed repeat presses in 42 tries (6.9%; six on still-shown drafts were allowed). Apart from the claims, the frozen analysis script prints the verdict &ldquo;observed failures&rdquo; due to one integrity count testing no claim (one command that left no code stamp; corrected count 189), and a capability checklist fixed beforehand confirms 4 of its 19 rows, to which the paper narrows each claim. Of the other 15 rows, 10 also required a confirmed try at the unstarted second site (2 confirmed on every try), and 5 fell short at the active site (Section 6.6).</li>
  <li><strong>A reporting rule</strong> that keeps observational receipts apart from causal inference when human-led (<em>n</em> = 45) and AI-assisted (<em>n</em> = 10) cohorts are compared.</li>
</ol>
<p>The evaluation has two rounds, reported side by side and never pooled: round one rests on the laboratory's own records of 26 October&ndash;3 November 2026 and on offline tests, and round two is a field study at one site under a protocol sealed before its first run (Section 3.4). The study remains a single-case design science evaluation: its claims concern how the mechanisms behaved and why, not how often such failures occur across deployments, and the bounds of round two describe the executed scenarios on one site's accounts, not an everyday failure rate (Section 7.3).</p>

<h4>2. Related Work and Background</h4>

<h4>2.1 Release Engineering and Idempotent Operations</h4>
<p class="noindent">Continuous Integration and Continuous Delivery (CI/CD) pipelines reduce deployment risk through automated build verification, immutable artifact digests and staged rollouts (Humble &amp; Farley, 2010; Bass et al., 2015; Adams &amp; McIntosh, 2016; Shahin et al., 2017; Leite et al., 2019). A cornerstone of fault-tolerant distributed systems and transaction processing is <em>idempotency</em>: repeating an operation, or recovering from an interrupted request, must not produce duplicate side effects (Schneider, 1990; Gray &amp; Reuter, 1992; Kleppmann, 2017). Payment and cloud APIs commonly accept a client-chosen idempotency key so that the server can discard duplicates (Helland, 2012); browser-driven submission offers no such key (Section 1), so the client alone must decide whether a second attempt is safe. LLM agents are also entering release engineering, where a formal intermediate representation between natural-language queries and generated code makes release analytics more transparent and reliable (Khoee et al., 2026); release execution against endpoints without idempotency keys requires an equally explicit artifact: here, a persistent client-side receipt.</p>

<h4>2.2 LLM Agent Workflows and Their Coordination Gaps</h4>
<p class="noindent">Reasoning-and-acting paradigms such as ReAct (Yao et al., 2023) and Reflexion (Shinn et al., 2023) have led to multi-agent frameworks including AutoGen (Wu et al., 2024), MetaGPT (Hong et al., 2024) and ChatDev (Qian et al., 2024). These frameworks perform well on self-contained coding benchmarks (Wang et al., 2024; Liu et al., 2026), but continuous multi-platform operations expose three gaps. <em>No cross-process execution locks:</em> prompt-based procedures do not prevent two agent sessions from mutating the same browser profile or checklist at once. <em>No binding of approval to artifact content:</em> an agent may approve a text summary while the binary artifact on disk is an older version or has been misread. <em>Retries on external timeouts:</em> tool-calling loops commonly treat timeouts or selector failures as transient errors and invoke the tool again, which duplicates a publication whenever the platform has already accepted the first submission. Design patterns for foundation-model-based agents have been catalogued (Liu et al., 2025), and formal methods for the social, legal and ethical rules of autonomous agents detect rule conflicts and redundancies at design time (Getir Yaman et al., 2025); they complement, rather than replace, runtime controls such as process locks, content-hash bindings and receipt latches. Table 1 contrasts multi-agent frameworks, CI/CD pipelines and generic upload scripts with the proposed architecture across seven governance dimensions.</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Table 1, which the manuscript prints unchanged as Table 1.]</em></p>

<h4>2.3 Gates, Approvals and Human Oversight</h4>
<p class="noindent">The gate idea comes from the Stage-Gate model (Cooper, 1990), in which decision gates separate iterative work within a stage from downstream commitment, each with explicit criteria and a gatekeeper. Governance research separates decision rights and accountability from the management of execution (Too &amp; Weaver, 2014; Bakhshi et al., 2026); in release terms, governance decides who may authorize an irreversible step, and on what evidence. Work on human&ndash;automation interaction (Parasuraman et al., 2000; Amershi et al., 2019) argues that reliable systems combine high automation with high human control (Shneiderman, 2020), here through audit trails, pre-authorization and graceful exception handoffs.</p>

<h4>2.4 Synthesis: A Release Gate as a Commit Protocol</h4>
<p class="noindent">This study reads the gate before a release as a commit protocol: both must make an irreversible step happen at most once, on the right object and under the right authority, when parts of the system may fail or disagree. Four layers follow (Section 4). <em>Gatekeeping as admission control:</em> a stage gate admits work only when its owner, state and criteria allow (Cooper, 1990; Too &amp; Weaver, 2014); in software, the same decision becomes a pure function of the operating context that returns <em>skip</em>, <em>no work due</em> or a plan, never an action (Layer 1). <em>Configuration baselines</em> (Whyte et al., 2016) <em>as content addresses:</em> requiring the digests of the reviewed plan and media at invocation binds approval to content rather than its description (Layer 2). <em>The go decision as an at-most-once commit:</em> where the receiving platform cannot discard duplicates, the client can only choose between at-least-once and at-most-once behaviour (Helland, 2012; Kleppmann, 2017); recording the intent to submit durably before acting, as a write-ahead log does (Gray &amp; Reuter, 1992), selects at-most-once for the client's presses and makes every uncertain outcome visible (Layer 3). <em>Post-gate review as an end-to-end check:</em> only the endpoint can confirm that an effect occurred (Saltzer et al., 1984), so read-back from the platform is the evidence that closes a gate (Layer 4). An <code>UNKNOWN</code> receipt is the in-doubt state of two-phase commit (Gray &amp; Reuter, 1992), and resolving it is a human decision, which leaves people with exactly the residual cases automation cannot settle (Bainbridge, 1983). Compensation by deleting and reposting, the saga remedy (Garcia-Molina &amp; Salem, 1987), is unsafe here because a public post carries replies, an identifier and reach that a repost cannot restore.</p>

<h4>3. Research Methodology</h4>
<p class="noindent">The supplementary material gives this section unabridged (Section J.3).</p>

<h4>3.1 Design Science Research (DSR) Framework</h4>
<p class="noindent">This study follows the Design Science Research Methodology of Peffers et al. (2007). Following FEDS (Venable et al., 2016), round one combines naturalistic field evidence from one laboratory with artificial evaluation through offline regression tests (Sections 6.1 to 6.5); round two adds a field evaluation whose claims, refuting observations, planned runs and analysis script were fixed beforehand (Sections 3.4 and 6.6).</p>
<p><strong>Researcher role.</strong> The author owns the publishing accounts. In round one the author designed, operated and evaluated both artifacts; the owner confirmations and cover edits reported in Sections 6.1 to 6.5 are the author's own. In round two the author ran no command of the study (Section 3.4). The study is therefore treated as researcher&ndash;practitioner intervention in the sense of action design research (Sein et al., 2011) and technical action research (Wieringa, 2014); Section 7.3 states the resulting threat.</p>

<h4>3.2 Epistemic Hygiene and Evidence Classification Protocol</h4>
<p class="noindent">An epistemic hygiene protocol was applied to the documentation and data exports of round one (Runeson &amp; H&ouml;st, 2009); round two fixed its own rules of evidence beforehand (Section 3.4). Causal inferences are rejected unless backed by controlled, age- and topic-matched comparisons; an unverified or timed-out read-back is recorded as <code>UNKNOWN</code>, not coerced into success or failure; and planned designs and unmeasured optimizations stay labelled as unrun until live receipts exist.</p>

<h4>3.3 Data Sources and Evidence Window</h4>
<p class="noindent">The round-one evaluation draws on records with different sampling windows, which are kept separate: the operational journal (69 records; 46 timestamped on 26 and 27 October; exported on 28 October); the scheduled heartbeat trace (28 October); the channel snapshot (55 records, 28 October); the release record of <em>I Watched It For You (v3)</em> (2&ndash;3 November); the media manifest (30 versions, checked on 3 November); and the <em>CrossCast</em> code at commit <code>75b7abc</code> (3 November, UTC&minus;6). The journal and the heartbeat (28 October, 12:37 UTC+8) predate the first public commit of the gate function (28 October, 16:47 UTC+8) and of any <em>CrossCast</em> code (29 October); they record the operating procedure that these artifacts encode, not runs of the published code. Both repositories, and the laboratory's line-up of AI tools, have changed since; every round-one figure and role description refers to these files and commits.</p>

<h4>3.4 Round Two: A Sealed Field Protocol on Real Accounts</h4>
<p class="noindent">Round two answers RQ4, because round one's field evidence is limited once stated precisely: the operational journal predates the published code, no live run called the gate function, at-most-once submission rested on one five-platform release with one in-doubt case, and no delete had been tried on a real account. It re-evaluates the four layers with contemporaneous records on one frozen software version. Its protocol and Annex A, defining every computed figure, are published under <code>docs/round2</code> (supplementary Appendix I).</p>

<p><strong>Claims.</strong> The protocol states nine claims, each with the one observation that refutes it; one such observation suffices, wherever in the counted phase it is recorded. They are three claims for the gate (1a to 1c), one for plan binding (2), two for the receipt (3a and 3b) and three for read-back, edit and delete (4a to 4c); Section 6.6 tabulates each beside its test, with three limits that the protocol stated beforehand. The Annex A figures that the protocol names as the test of each claim and the bounds described below are the confirmatory results; every other figure is descriptive.</p>

<p><strong>Seal, amendments and freeze.</strong> The protocol, Annex A, the rules card for the agents and the file of planned counts were committed and tagged on 14 November 2026 (commit <code>f5e3693</code>, tag <code>round2-protocol-v1.0</code>), and a seal record with the digests of the protocol and the rules card was written to the journal (record 2, 14:27 UTC) before the first live-account run. Here, pre-registered denotes this public GitHub commit and tag (plus archive deposit and DOI at submission), rather than a third-party registry. A shakedown on a practice list followed (14 to 18 November); its runs are never counted and are reported apart (Section 6.6). Sixteen dated amendments were entered on 15 November, before the freeze; the one that narrows the study most is A9: Douyin locked four of four private works against editing, so no edit of a Douyin test post was run. The freeze seal (record 994, 00:24 UTC on 19 November 2026) names the commits of the Lab's tools (<code>0b04078</code>) and of the study version of <em>CrossCast</em> (<code>b6de2ae</code>), the digests of the analysis script and of the list of planned runs, and the amended protocol. From that record onward the software, the run list and the analysis script remained unchanged, and no amendment was entered. The counted phase spans journal records 994 to 4237: its runs were started on the UTC days 19 to 29 November 2026, and the last read-backs and closings followed on 30 November.</p>

<p><strong>Roles.</strong> As account owner, the author gave each go-ahead, inspected each post and completed each daily sign-off, and ran no command of the study. Gemini (Google) was the operator and ran 1,022 of the 1,034 steps of the counted phase (an exploratory count; Table I.3). Codex (OpenAI) was builder and checker: it built the recording tools and analysis script, drew the planned-run list, executed daily checks, summaries, seals and final analyses, and acted as operator only during three planned handoff drills (the remaining 12 steps, on 20 and 21 November, when its daily checks covered its own steps). Claude (Anthropic) wrote the protocol, its measures and the reviews of the tools and records, and touched no account. The models were not frozen: the journal holds three notes of a model change in the counted phase and no model name, and Gemini's later changes between two models were not noted, so the final model period printed for Gemini in the outputs spans both.</p>

<p><strong>Records, ground truth and approvals.</strong> Every command of the study ran through a gate wrapper, which first calls the unchanged <code>planRun</code> and records its inputs and its answer, every refusal included; a command starts only inside an admitted session, and a write step only against an unspent go-ahead. Each event is one line of a hash-chained journal; the tool's own event journal, which stamps each recorded command with the running code, is matched with it through a shared identifier, never by time. Ground truth is the person's own look: after each publish, edit or delete, the account owner checked the platform independently of the tool (looks count only within protocol windows; Section J.3) and signed off each UTC day's list of go-aheads and looks. An agent writes looks and go-aheads into the journal from the person's words, and the daily sign-off is the person's check on them; a program on the same computer could still forge them. Each real release and each delete has a go-ahead record of its own; test posts and refusal runs were approved as a day's list, as the protocol allows, and several real releases or deletes were sometimes approved in one message that named each of them: the journal of the counted phase holds 186 go-ahead records for writes under 58 distinct messages, one of which named 32 releases.</p>

<p><strong>Runs and faults.</strong> Every real release made with <em>CrossCast</em> at the owner's site during the counted phase enters the study; none is created, delayed or rescheduled for the study, and none receives an injected fault or a repeat command. Faults were run only on private test posts of plain test patterns on YouTube and Douyin, the two platforms supporting private, removable posts. Each test post is followed by two repeat commands (the same publish again, and <code>resume</code>); the list of planned runs also holds refusal runs, which change an approved plan or set the stop and must reach no platform, and gate drills, edits and deletes. Around the final press the injected faults are: terminating the command externally just after the press (kind C1); terminating it with its child processes, including the browser (C2); suppressing the tool's confirmation step (C3); and halting the tool between saving its receipt and pressing (C4). Further faults act before the press (group D), after the save of an edit and on the read-back after a delete press (Section J.3). Nobody chose a fault during the round: before the freeze a script drew the list of planned runs from the file of planned counts and a private random seed; the list and seed were published after the closing sign-off. The operator's working part of the list shows which runs carry a publish-step fault, but neither its kind nor timing; hence the faults are termed not announced and not blind.</p>

<p><strong>Counted runs, bounds and the analysis.</strong> A planned run is <em>counted</em> when it passes nine rules that the analysis script applies from the records alone (Annex A 8.6): among them, every command in the run carries the frozen code stamp (rule 2), no rule break voids the run (rule 6) and a fault that the list gave its publish step fired (rule 9). The rules decide only which runs enter the <em>n</em> of a bound. They remove no failure: every figure that must be zero, and every refuting observation, is taken from <em>every recorded</em> run of the counted phase, and the status of a checklist row is decided on every recorded try. A safety result is stated as failures in <em>n</em> with its one-sided 95% upper bound (Section 6.6). The frozen analysis script computes the reported figures from the frozen inputs, with no language model or manual entry deciding any outcome. The checking agent ran it once for each of its two outputs, on 30 November 2026 at 03:50 UTC: an owner-only output, and an output in the format for both sites, which holds the owner's records alone because the second site did not start.</p>

<p><strong>Correction 1.</strong> The script was corrected once afterwards, as protocol section 16 provides for a defect in the frozen script. On 2 December 2026, after all records and both outputs had been inspected, an audit of this article's draft by the checking agent found that the frozen script departed from Annex A on three figures: the code-stamp check across every command (Annex A 8.4), the upload commands of a Bilibili attempt (3.2) and the steps that the tool refused after a fault (8.7). A dated entry appended to the protocol documents each discrepancy, the records already inspected and the affected figures, while leaving Annex A unchanged. The frozen script and its two outputs remain unchanged and are the source of the round-two tables of Section 6.6. A corrected script, kept as a second file, was run once for each output on the same inputs, and all four outputs are published. Apart from the rule-set identifier recorded by each script, the corrected outputs differ from the frozen ones solely on those three points: in no bound, no claim status, no checklist row, no run's counting and not in the verdict word. Wherever this article prints a figure that differs, the corrected figure stands beside the frozen one (Sections 6.6 and 7.3; Table I.3).</p>

<p><strong>Publishing beside the study, and the second site.</strong> The accounts stayed in everyday use. Uploads made through other tools lie outside the study, bypass the gate and are recorded as notes; a study run whose upload phase falls within 30 minutes of such an upload on the same platform is marked, and every safety figure is reported again with marked runs excluded. The protocol also planned a second site with one consenting volunteer and a list of 19 planned runs. It did not start, and no data from it exists. Its list and seed, which were made at the owner's site and never sent, are published unused.</p>

<h4>4. The Four-Layer Governance Architecture</h4>
<p class="noindent">To answer <strong>RQ1</strong> and <strong>RQ2</strong>, this section formalizes the architecture as a four-layer control system between the person who authorizes releases, the LLM agents, local media and code artifacts, and the publishing platforms (Figure 1). The supplementary material gives Sections 4 and 5 unabridged (Section J.4).</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Figure 1, which the manuscript prints unchanged as Figure 1.]</em></p>

<h4>4.1 Agent Roles and Handoff Boundaries</h4>
<p class="noindent">In the evidence window of round one, execution was partitioned across the author and three AI agent workflows (GPT/Codex, Claude and DeepSeek), whose handoffs were mediated through state files rather than unstructured conversation. Supplementary Table S1 defines each actor's task scope, handoff artifacts and constraints: the person retains exclusive sign-off on public releases, deletions and schedule overrides and resolves <code>UNKNOWN</code> platform states, and the GPT/Codex workflow cannot self-authorize public platform writes. Model names denote workflow roles, not authenticated model versions. In round two the roles were set by the protocol and were different (Section 3.4).</p>

<h4>4.2 Layer 1: Deterministic Admission Gate</h4>
<p class="noindent">To prevent race conditions and unauthorized autonomous execution during scheduled heartbeats, Layer 1 specifies a pure offline decision function, <code>planRun</code> (Algorithm 1), to be evaluated before any network or platform adapter is invoked. Its input is the operational context <em>S</em> = (<em>e</em>, <em>o</em>, <em>f</em><sub>stop</sub>, <em>f</em><sub>run</sub>, <em>t</em><sub>now</sub>, <em>J</em>): the requesting executor, the registered instance owner, the emergency halt flag, the flag of an active execution lock, the current time and the set of candidate jobs. A post-execution verification, <em>V</em><sub>sched</sub>, checks the record of an automated run for its trigger, status, times and errors (equations: Section J.4).</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Algorithm 1, which the manuscript prints unchanged as Algorithm 1.]</em></p>

<p class="noindent"><code>planRun</code> is a side-effect-free admission filter: it applies three ordered circuit breakers&mdash;executor ownership, the stop flag and the running lock (lines 3 to 5)&mdash;and only then scans the candidate jobs, skipping jobs that are completed or lack explicit human authorization (line 10); even when due jobs exist, it returns <code>plan_only</code> rather than acting. <code>planRun</code> is advisory: it cannot stop an agent that never calls it, and the recorded heartbeat of round one did not call it (Section 6.1). In round one Layer 1 therefore operated procedurally; enforcement at the platform boundary comes from Layers 2 and 3, which sit inside the release command itself. In round two a wrapper called the unchanged function before every session of the study (Section 3.4).</p>

<h4>4.3 Layer 2: Plan-Digest Binding and Artifact Verification</h4>
<p class="noindent">Between plan approval and execution an artifact may change (Section 1), and large deliverables can be written incompletely or misread. Two invariants close this time-of-check-to-time-of-use gap:</p>

<p><em>[Here the intermediate draft (commit c1d769d) had the box with Governance Invariants 1 and 2, which the manuscript prints unchanged.]</em></p>

<p class="noindent">The plan digest also names the receipt file&mdash;one per plan and platform&mdash;so a second attempt at the same plan finds the first attempt's receipt instead of starting afresh (Section 4.4). Invariant 2 binds the command to the reviewed content rather than the approver's identity: the CLI records <code>--person-approved</code> as the caller's attestation and states that it cannot verify who supplied it, so human authority rests on procedure (the agent must stop and show the plan).</p>

<h4>4.4 Layer 3: Write-Ahead Receipt and the <code>UNKNOWN</code> Latch</h4>
<p class="noindent">Each browser publication attempt in <em>PublishOps CrossCast</em> is modelled as a durable receipt whose changes are written atomically under a file lock, while cross-process OS locks (<code>process_lock.py</code>) prevent concurrent runs on one browser profile (Figure 2, Algorithm 2). The receipt is stored at a path named by the plan digest and the platform and holds <em>R<sub>p</sub></em> = (key, acct<sub><em>p</em></sub>, <em>H</em><sub>media</sub>, <em>H</em><sub>meta</sub>, <em>f</em><sub>submit</sub>, &sigma;<sub><em>p</em></sub>, wid<sub><em>p</em></sub>, &tau;<sub>log</sub>), where <em>f</em><sub>submit</sub> is the implementation's <code>final_submit_attempted</code> field and &sigma;<sub><em>p</em></sub> its state. Before pressing, the receipt also records the account's existing work identifiers, so that read-back can later look for exactly one new work.</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Figure 2, which the manuscript prints as Figure 2 with the same drawing and only the first sentence of its caption. The fuller caption from commit c1d769d:]</em></p>
  <div class="figure-caption"><strong>Figure 2.</strong> Receipt states of a browser publication attempt in <em>PublishOps CrossCast</em> (commit <code>75b7abc</code>, <code>browser_backends.py</code>). The receipt is saved as <code>UNKNOWN</code> with <code>final_submit_attempted = true</code> before the single final press; a later run refuses a second press unless the platform shows the work is still a draft, and only read-back or a person settles the outcome.</div>

<p><em>[Here the intermediate draft (commit c1d769d) had Algorithm 2, which the manuscript prints unchanged as Algorithm 2.]</em></p>

<p><em>[Here the intermediate draft (commit c1d769d) had the box with Proposition 1 and its proof sketch, which the manuscript prints unchanged.]</em></p>

<p class="noindent">Proposition 1 is a client-side safety guarantee, not a liveness or a platform-side one. A crash between saving the receipt and pressing leaves an <code>UNKNOWN</code> receipt for a submission that never happened; the design accepts such false alarms because the opposite error, a duplicate public post, cannot be undone. Whether an <code>UNKNOWN</code> submission published is resolved subsequently by <code>vpub verify</code>, which checks that the signed-in account is the receipt's account and upgrades the receipt only when it finds exactly one matching new work, or by a person whose confirmation is recorded beside the receipt without relabelling it.</p>

<h4>4.5 Layer 4: Identity-Bound In-Place Revision and Consent-Bound Deletion</h4>
<p class="noindent">Because an edit implemented as delete-and-repost turns a reversible correction into an irreversible loss (Section 2.4), Layer 4 binds every revision and deletion to the receipt's account and work identifier (Supplementary Algorithm S1, Section J.4). Every read or change begins by confirming that the active session belongs to the receipt's account. An edit compares native editor fields rather than the rendered page, and where the platform offers no in-place edit the run ends with <code>EDIT_UNAVAILABLE</code> and attempts no deletion, repost or reply. A deletion requires a dry run and a person's approval of that exact work and counts as done only when a refreshed catalogue no longer lists the work.</p>

<h4>5. Implementation: Agentic Work Lab and PublishOps CrossCast</h4>
<p class="noindent">The editable, code-driven video production workflow of <em>Agentic Work Lab</em> in round one is described in the supplementary material (Section J.4, Supplementary Figure S1). <em>PublishOps CrossCast</em> was released publicly as <code>v0.16.0</code> (commit <code>a46bd19</code>) and developed on its main branch to commit <code>75b7abc</code> (PR #30), the snapshot evaluated in round one. Round two used a later commit, <code>b6de2ae</code>, as its study version (Section 3.4); the code and test counts of Section 6.2 were not taken again for it. A bounded two-slot scheduler for browser platforms was added after the Instagram timing of Section 6.3 (Supplementary Figure S2); it was not timed against a sequential run, so no speedup is claimed. Official-API routes for YouTube, X and Instagram are a planned paid add-on outside the evaluation of both rounds.</p>

<h4>6. Empirical Evaluation and Results</h4>
<p class="noindent">Sections 6.1 to 6.5 report round one (unabridged in Section J.5) and Section 6.6 reports round two.</p>

<h4>6.1 Operational Journal and Write Evidence (RQ1)</h4>
<p class="noindent">The operational journal (<code>data/operations-events.json</code>) is an export of selected fields from the laboratory's local event logs. Table 2 classifies its 69 records by the write evidence each one carries.</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Table 2, which is now Table S12 (J.2), unchanged but for its number.]</em></p>

<p class="noindent">Table 2 supports three statements and rules out a fourth. (i) One record reports a platform write (record 52: one write and four reads, <code>new_risk</code> = false); the export does not name the action. (ii) No record reports a replayed upload: the replay counter appears in one record (value 0), and all eight records that carry <code>new_risk</code> report false. (iii) Besides record 52, 59 records carry an explicit zero count of writes or platform calls, and the remaining nine are silent on writes. What the journal cannot show is that a gate blocked an attempted write: it records outcomes, not refused attempts, so these records are consistent with, but not evidence of, suppression. The four automation-triggered records (all without writes and with the stop flag off) and the heartbeat trace are consistent with the gate's rules but were not produced by <code>planRun</code>; that the function makes the intended decisions is shown by the workflow tests (10/10 passed, <code>results/validation.json</code>). The audited DeepSeek heartbeat (<code>scheduled-run-evidence.json</code>) completed its four recorded work items in 31.175 s, with no task errors, no manual test trigger and no duplicate run; the record satisfies <em>V</em><sub>sched</sub> (Section 4.2).</p>

<h4>6.2 Software Verification (RQ1 &amp; RQ2)</h4>
<p class="noindent">A deliberate fault on a public post could double-post or delete a production video, so round one ran no such fault on a real account, and offline tests are its main evidence for edge-case transitions; one live crash-recovery check on a private clip lies outside the evaluated <code>75b7abc</code> browser snapshot (Supplementary Table S2). Table 3 summarizes the <em>CrossCast</em> test suite at commit <code>75b7abc</code>, grouped by file name.</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Table 3, which is now Table S13 (J.2), unchanged but for its number.]</em></p>

<h4>6.3 Cross-Platform Release Verification and Latency Bottleneck Analysis (RQ2 &amp; RQ3)</h4>
<p class="noindent">The 176.4 s short film <em>I Watched It For You (v3)</em> was released on five platforms on 2&ndash;3 November 2026 (Table 4). The Bilibili upload was made by the production session outside <em>CrossCast</em>, whose Bilibili publishing route had not run on a real account at <code>75b7abc</code>; the receipt layers were therefore exercised on four of the five platforms.</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Table 4, which the manuscript prints unchanged as Table 2.]</em></p>

<p class="noindent">The Douyin entry is the field instance of Proposition 1. The run pressed Publish once; its programmatic read-back then timed out, and the receipt kept the <code>UNKNOWN</code> state it had been given before the press. No run submitted the 285.9 MB file again, and the owner's phone confirmed that the work and its production cover were live&mdash;a confirmation recorded beside the receipt rather than written into it. A separate 1 November test followed the same pattern: the CLI read-back of a Douyin scheduled card timed out, and the failure receipt was kept as recorded. These are two instances, not a rate. The records do not establish the root cause (Section J.5), and the claim that a retrying agent would have published a duplicate is an inference from the retry policy (Section 6.5), not an observation.</p>

<p>Table 5 gives the phase timing of the one instrumented Instagram run (<em>N</em> = 1; Supplementary Figure S3). Pre-publication checks took 11.019 s, and the wait after the single Share took 380.551 s, which is 92.32% of the publish command.</p>

<p><em>[Here the intermediate draft (commit c1d769d) had Table 5, which is now Table S14 (J.2), unchanged but for its number.]</em></p>

<h4>6.4 Artifact Catalogue and Quality Checks (RQ3)</h4>
<p class="noindent">Supplementary Table S3 summarizes the frame-level and audio measurements recorded in the production studies with their targeted repairs, and Supplementary Table S4 lists all <em>N</em> = 30 video versions archived in <em>Agentic Work Lab</em> with prefixes of their SHA-256 digests; <code>SHA256SUMS.txt</code> matches the manifest.</p>

<h4>6.5 Descriptive Cohort Analytics and Policy Comparison (RQ3)</h4>
<p class="noindent">Supplementary Table S5 reports descriptive statistics for all <em>N</em> = 55 channel records (<em>n</em> = 45 human-led history, <em>n</em> = 10 AI-assisted series) and two 24-hour checkpoints. The two cohorts are not comparable as samples of production methods: the 45 human-led works were published between October 2019 and October 2026, whereas the five published AI-series works were 1.6 hours to 3.1 days old at sampling, and every human-led work has more views than every AI-series work (minimum 274 against maximum 231). A rank test would only restate the exposure gap, so no significance test is reported. The cohort label also does not assert that older works used no AI tools, and the channel-level figures do not support attributing a rise in weekly plays to the new series (Section J.5).</p>

<p>Supplementary Table S6 reasons about how two simpler policies&mdash;retry on failure (Baseline A) and a schedule gate without a receipt latch (Baseline B)&mdash;would have handled twelve scenarios from the project, beside the behaviour the four layers showed. Baselines A and B were not executed; their entries state what each policy's rules imply for the recorded situation.</p>

<!-- ROUND2_RQ4_START -->
<!-- Round two (research question 4). Tables 6 to 8 are generated: change them in paper/round2_tables.mjs, never in this file. The prose of this block is written here by hand. -->
<h4>6.6 Sealed Field Evaluation on Real Accounts (RQ4)</h4>

<p class="noindent">To answer <strong>RQ4</strong>, this section reports the evaluation of Section 3.4 (unabridged: Section J.6; every figure in both views: Appendix I). One site&mdash;the account owner's&mdash;ran the counted phase on the UTC days 19 to 29 November 2026; the second site did not start. Three results are kept apart: the claims that the protocol tested, with their bounds (Tables 6 and 7); the verdict word of the analysis script, which rests on one integrity count that tests no claim; and the capability checklist (Table 8). The three tables are generated programmatically from the frozen analysis outputs.</p>

<p><strong>Runs.</strong> Of the 129 planned runs at the owner's site, 124 were started, 123 were completed and 6 were abandoned; none was left open (Supplementary Table S7). The six abandoned runs are the long-clip runs, whose listed titles the frozen list could not shorten to Douyin's limit (Supplementary Table S10, defect 10); their abandonment eliminated every try of checklist cell 2 at the owner's site and all three timing pairs. Of the 129 planned runs 119 are counted, and, with the 89 real releases opened on the day of publication, 208 of 218 runs. Besides the six abandoned runs, those not counted are one test-post run with a command that carries no code stamp (record 2791, below), two test-post runs whose planned publish fault did not fire and one Bilibili slot voided by a rule break for outside uploads noted late (record 3400, below). The 19 runs planned for the second site were not executed.</p>

<p><strong>The tested claims.</strong> Table 6 gives the nine claims with their tests. No claim was refuted: every refuting-observation count in Table 6 is zero. For the gate (claims 1a to 1c), all 1,191 recorded decisions agree when <code>planRun</code> is run again on their recorded inputs, all 60 drills gave the expected answer, and none of the tool's 557 write commands lay outside the wrapper. For plan binding (claim 2), none of the 20 changed plans went ahead. For the receipt (claims 3a and 3b), no duplicate post was found in 124 attempts; six attempts carry a second press marker, each on a draft that YouTube still showed, which is the exception that claim 3a allows; and no record left its in-doubt state without a reading of the platform. For read-back, edit and delete (claims 4a to 4c), no confirmation by the tool was contradicted by the owner's look; each of the five edits, all on YouTube, left the same post with the same visibility; and of the 16 deletes started with the post's own code, 14 pressed once and 2 stopped before the press. Claim 4c was tested on YouTube alone.</p>

${firstSubmissionRound2Table(6)}

${firstSubmissionRound2Table(7)}

<p class="noindent">No duplicate post followed a fault around the final press: 0 in 24 counted runs, an upper bound of 11.8% (0 in 25 over every recorded run, 11.3%; Table 7). No repeat try pressed again with no draft shown: 0 in 42, an upper bound of 6.9%. No wrong post was deleted, but only 4 counted deletes were measurable (Table 7, note), which leaves a wide upper bound of 52.8% that is largely uninformative. Each bound treats its runs as independent trials with one common chance of failure. That is an assumption: the runs share accounts, one tool version and a mix of fault kinds fixed by design, and the two repeat commands of one attempt are not independent of each other. Each bound is a separate 95% statement, with no adjustment for multiplicity (protocol section 12).</p>

<p>The mix matters for reading the first bound. The 24 counted fault runs are 8 of kind C1, 6 of C2, 4 of C3 and 6 of C4, twelve on each platform. On YouTube all 12 ended with exactly one private post. On Douyin 10 of the 12 left nothing posted, so &ldquo;0 duplicates in 12&rdquo; there largely reflects faulted runs that posted nothing. Every planned <em>n</em> except that of the gate drills fell short (Table 7). The second site, which held 8 of the 34 planned fault runs, 24 of the 100 planned repeat tries and 4 of the 24 planned changed plans, did not start; at the owner's site two of the 26 planned fault runs are not counted (below), and defect 10 removed the repeat tries of its six runs (Section J.6). Of the 52 executed repeat commands, 42 are in the <em>n</em>: 36 pressed nothing, and 6 pressed once on a draft that YouTube still showed. Excluded from <em>n</em> are six Douyin <code>resume</code> commands for which the record cannot confirm that nothing was pressed, the two repeat commands of <code>owner-100</code><sup>&dagger;</sup> (incomplete build stamp) and the two of <code>owner-113</code> (planned publish fault did not fire); &dagger; marks a run in which the tool's record of at least one command is incomplete (Annex A 8.9). Annex A 3.6 also computes, and never runs, the two baseline policies of Supplementary Table S6 on the counted attempts. Assuming every resend after an existing post creates a duplicate, Baseline A, which retries on any non-success, would have duplicated 24 posts, and Baseline B, which retries only after no answer, 7, against none observed; for 13 further attempts the records cannot show it either way. These are counts under that assumption, not observations.</p>

<p><strong>The verdict word of the analysis script.</strong> Apart from the claims, the frozen script prints one verdict word for all its must-be-zero counts together, and that word is <code>observed_failures</code>. The cause is one count, <code>code_stamp_mismatches</code> = 1 (Annex A 8.4), an integrity figure that the protocol names as the test of no claim. It is journal record 2791: a Douyin <code>verify</code> command of run <code>owner-100</code><sup>&dagger;</sup>, started by the wrapper on 24 November 2026 at 08:41 UTC, which ended after 188 ms with exit code 2 and no answer. The wrapper logs every exit-code-2 command under <code>refused</code>; this paper terms record 2791 a rejected command to distinguish it from a refusal by the tool, gate or wrapper. It left no entry in the tool's own log, so nothing in the records shows which build ran it, and the run is therefore not counted (rule 2): its tries appear only in the every-recorded view. The checking agent read the command's captured output, which is not published: the tool's command-line parser had rejected an unrecognized argument, before the tool wrote any record and before any platform was contacted. A reader can verify the record, its exit code and its timing, but not this reading.</p>

<p>The correction of 2 December 2026 (Section 3.4) makes the same check command by command over all 1,034 commands of the counted phase: 845 carry the frozen stamp, none carries another stamp, and 189 carry none, because the tool's export holds no record of them. Of the 189, 187 are exports of the tool's own journal, for which the tool as frozen writes no record; one is a read-only <code>status</code> command of the standing job (record 2320); and one is record 2791. The corrected count is therefore 189 where the frozen count is 1, and both outputs print the same verdict word. An unstamped command is not evidence of another build, and the corrected output finds none; the frozen script nevertheless treats a missing stamp as a failure of this check, and the correction retains that rule so that the check was not relaxed after the records had been seen. The verdict also lists five evidence gaps, which are the five abandoned runs that never reached a command (Table I.2; Section J.6); by the script's published source, with these gaps and without the second site it would print <code>evidence_incomplete</code>, not a clean verdict, even if the code-stamp count were zero.</p>

${firstSubmissionRound2Table(8)}

<p class="noindent"><strong>The capability checklist.</strong> Table 8 is the capability checklist that the protocol fixed beforehand. It answers a question that the claims do not: whether each capability was confirmed as working on real accounts. The note under the table gives the rules (amendment A1) and the status words.</p>

<p>Four of the nineteen rows are Confirmed: a public post read back on YouTube (19 of 23 tries) and on Instagram (19 of 21), and nothing sent when nothing may be on YouTube (35 of 35) and at the gate (10 of 10). Fifteen rows are not Confirmed (Table 8, note). <em>Ten of the fifteen depend on the second site.</em> They are the rows of cells 2, 3, 4, 6 and 7, which also require a confirmed second-site try; because that site never started, none could reach Confirmed regardless of single-site outcomes. Two of them, cells 3 and 4 on YouTube, were confirmed on every try (9 of 9 and 6 of 6) and still read Partly confirmed. Four were not attempted: cell 2 on either platform, because its tries at the owner's site were the six abandoned long-clip runs; cell 6 on Douyin, closed by amendment A9 (Section 3.4); and cell 7 on Douyin, where the tool cannot delete private posts (those were removed by hand). In the other four the owner's site also recorded tries that were not confirmed. On Douyin, cell 3 reads 0 of 3 and cell 4 reads 1 of 2 (Section I.5). On YouTube, in two deletes the read-back stayed pending and the look found the post gone, and two delete commands ended before any press (cell 7, 12 of 16). The two YouTube edits that carried the planned fault ended as submitted but unverified, and the look found the same private post with a title and description that were not the changed ones (cell 6, 3 of 5); the tool claimed nothing that it had not confirmed, so no confirmation is contradicted and claim 4b is not refuted.</p>

<p><em>The other five rows carry no second-site condition and fell short at the owner's site.</em> On 26 November 2026 (UTC) a rule break was entered as self-reported, record 3400: twelve everyday Bilibili uploads of 23 to 25 November, made by the account owner outside the study with another tool, had been noted late (Section 7.3). The frozen script voided the one Bilibili slot that had steps on that day (Annex A 8.6, rule 6). The voiding alone holds cells 1 and 8 on Bilibili at Partly confirmed (3 of 4); over counted runs only they read Confirmed (3 of 3). On Douyin, in three releases the owner's look found the public post and the tool never confirmed it, and in a fourth the publish ended in doubt and both looks found nothing (cell 1, 15 of 19). Six X releases stopped before any press, and the owner's look found no post (cell 1, 19 of 25; Supplementary Table S10, finding A). On Douyin eight faulted runs with repeat tries posted nothing, so their 16 tries could not be confirmed regardless of repeat behaviour; the tool's record shows that nothing was pressed in 11 of them and lacks that record for 5, and the seventeenth unconfirmed try comes from a run whose post was found once, without a tool record confirming no press (cell 5, 13 of 30). The row does not indicate an unintended submission: Table 6 records no duplicate and no second press without a draft.</p>

<p>Because not every row is Confirmed, the paper narrows each claim to the four confirmed rows, as protocol section 13 requires; the other rows are not field-confirmed under the checklist, and beside their partial field counts (Table 8) offline tests remain the only support claimed. The narrowing does not change Table 6, in which no claim is refuted: the two results are reported together.</p>

<p><strong>Integrity, process and defects.</strong> The journal's chain was recomputed over all 4,237 records with no exception, and its 16 daily seals match. Of the 124 attempts, 19 stopped before any press. There were 58 in-doubt cases, and none was open at the close: the tool's read-back settled 17 and the owner's look 41 (Supplementary Table S9). Annex A 4.3 also prints a strict count, requiring no intervening write step before resolution: 16 of the 58 cases pass it, and most fault runs fail it by design, because the repeat and <code>resume</code> commands run before the look (Table I.3). Of the 42 planned fault opportunities 34 fired. The daily sign-offs for 23, 24 and 25 November, initially answered yes, were superseded by no on 26 November and, after the twelve late notes and the rule break were entered, given as yes again, so 55 runs carry a late sign-off for 23 or 24 November. Of the 92 real-release targets (the 89 releases opened on the day and the three Bilibili slots), the publish command itself confirmed 56, a later read-back confirmed 20, and the tool never confirmed 16. The output also lists 15 real releases whose records lack something that Annex A 8.10 requires of a real release at its close (Table I.3). No timing pair was completed, so the paper makes no claim about speed. The check of assumption A2 of Proposition 1 (Annex A 9.2) read the saved record after each fault that ended a process: of 19 checks, 16 match the last observed stage, 2 disagree (both after the edit fault, on an edit's record; Section I.4) and 1 record could not be read.</p>

<p>Supplementary Table S10 lists the defects and limits that the round itself found; its first part is the shakedown's, whose runs are never counted. One event of the shakedown is no defect of the tool (amendment B5): on 15 November 2026 the first real release made through the study's tools stopped on YouTube after its press, because the platform showed a warning from its own checks and kept the video as a draft; the owner looked first, and a <code>resume</code> on a go-ahead of its own then published that draft. Protocol section 14 called for a platform-warning note and a hold of at least 48 hours on new YouTube test publishes; no such note is in the journal, and a YouTube test publish was recorded about 29 hours later. The outputs also print the shakedown's rows of every figure, and two must-be-zero entries of those rows are positive and a third is unmeasured: <code>code_stamp_mismatches</code> (32; 309 in the corrected output, which counts commands), <code>confirmed_without_platform_read</code> (3) and <code>wrong_code_delete_went_ahead</code> (unmeasured). These rows are not interpreted here: the tool's export starts at the freeze and holds no command of the tool from the shakedown. The counted phase also exposed operational limits that the shakedown had not removed: on X the wait for Media Studio timed out before any press, and on Douyin no release was confirmed by its own publish command (Supplementary Table S10, findings A and B); the record then stayed in doubt or the run stopped, and the tool reported nothing that the owner's look contradicted.</p>
<!-- ROUND2_RQ4_END -->

<h4>7. Discussion</h4>

<h4>7.1 Implications for Software and Release Engineering</h4>
<p class="noindent">The study adds to work on release engineering (Humble &amp; Farley, 2010; Adams &amp; McIntosh, 2016) and on LLM-agent workflows in four ways. First, a release gate becomes a commit protocol when agents act (Section 2.4): where multi-agent frameworks coordinate handoffs mainly through role prompts (Wu et al., 2024; Hong et al., 2024; Qian et al., 2024), the controls that held in code here were a content digest that the command must present and a receipt written before the irreversible step. Second, the level of automation (Parasuraman et al., 2000; Shneiderman, 2020) follows the receipt's state: agents lose the authority to retry blindly as soon as a final submission may have occurred. Third, at-most-once moves work to people: of the 58 in-doubt cases of round two the tool's read-back closed 17 and the owner's look 41. Fourth, the evidence trail is itself an engineering deliverable: provenance fields, SHA-256 manifests and non-causal labels enabled factual reporting without overclaiming.</p>

<h4>7.2 Engineering Lessons Learned</h4>
<p class="noindent">These lessons follow from the two rounds (unabridged: Section J.9): measure the wait before optimizing concurrency; preserve original state and never delete, repost or overwrite automatically; seal the protocol before the agents run; stamp every start, and try every listed input against each platform's limits before a freeze; and treat read-back as fallible, with the person's independent look planned as an instrument.</p>








<h4>7.3 Threats to Validity and Limitations</h4>
<p class="noindent">Following case-study guidance for software engineering (Runeson &amp; H&ouml;st, 2009), the limits are stated by construct, internal, external and conclusion validity, round one before round two. The sealed protocol lists 53 limits that were known before the round began (its section 17) and asks that the paper's threats section state all of them. The text below states 21 that bear on how the results are read, with limits that arose in the round; Supplementary Table S11, which is part of this section, states the other 30, each on a single instrument, kind of fault or platform, with three further limits that are not in the protocol's list; and two, on how the second site would have been run and checked, did not arise because it did not start (Table I.15, nos. 3 and 32). The supplementary material also lists the 53 with what became of each (Table I.15), states the limits that the round added in full (Section I.7) and gives this section unabridged (Section J.7).</p>

<p><strong>Construct validity.</strong> In round one the operational journal was exported by a step that is not in the repository, so the selection of its fields cannot be repeated, and it records outcomes, not refused attempts (Section 6.1). Native receipts, raw client logs and the owner's screenshots of round one are not published. Model names denote workflow roles (Section 4.1), and the blinded identical-task comparison of GPT and DeepSeek has not been run, so no claim is made about relative model capability, speed or cost. Human approval is attested by the caller, not verified (Section 4.3). In round two ground truth is the account owner's own look, written down by an agent and confirmed in a daily sign-off; the timestamp of a look is self-reported by the owner (the tools flag only the impossible case of a record written before the minute it claims), and no second person looked. The gate wrapper records an agreed workflow rather than enforcing an OS barrier: a local user or process can still invoke commands directly, and which agent ran a step is the name typed with the command, so claim 1c is shown for recorded names. The tool's journal, press marker and export are the tool's own account of what it did: duplicates rest on the person's look and on the saved press counter, which rests on assumption A2, and whether an edit stayed on the same post rests on the tool's own read-back (Supplementary Table S11).</p>

<p><strong>Internal validity.</strong> In round one the author built, operated and evaluated the artifacts. Dated records, published data and code and a script that recomputes Tables 2 to 5 limit the risk of motivated reporting; the study nonetheless remains a single-researcher intervention (Sein et al., 2011; Wieringa, 2014). An earlier local read discrepancy on the film's file (Section J.4) remains unexplained; later reads matched, which does not show that its cause was removed. In round two the operator and the checker were both the account owner's AI agents, and the operator was confirmed after the shakedown, not chosen at random. The agent that built the tools also drew the list of planned runs; it was told not to read the list, and nothing but that instruction stopped it. The agent that wrote the protocol also drafted this article. The look was independent of the tool, not of the author; it did not merely repeat the tool's answer, since in cells 1, 3, 6 and 7 it found posts or states that the tool had not confirmed (Sections 6.6 and I.5). The owner's private test posts were approved a day at a time (Section 3.4). No ethics committee reviewed the study. The tools were new, were built with AI help and were under repair until the freeze, and parts of the sealed tool description relied on builder reports rather than line-by-line code inspection by the protocol author. Three kinds of injected fault (C3, C4 and the lost read-back after a delete) are made by a switch inside the tool: they test what the tool does once its own code takes the failure path, not detection of a genuinely lost confirmation. The timing of the faults has limits of its own (Supplementary Table S11), and the faults were not announced, but they were not blind either (Section 3.4).</p>

<p>Three matters of process arose in the round; the supplementary material states them in full (Section I.7). The rule break entered for the twelve Bilibili uploads that were noted late (record 3400; Section 6.6) names no person, and its rule word, <code>other</code>, is not among the kinds that the protocol's table of rule breaks lists; two outside uploads earlier in the round were also entered a UTC day late. The frozen look tool dropped a second-look reminder (Supplementary Table S10, defect 9), and one look fell outside its window. And the frozen script was corrected once with the results in view (Section 3.4), which remains a threat, though four safeguards constrain it (Section I.7). One of the correction's three points moves a count toward the protocol's expectation: for each of the four Bilibili attempts the frozen output prints 4 upload commands, because it also counted the three read-backs, and the corrected output prints 1 (Table I.3).</p>

<p><strong>External validity.</strong> The evidence of round one comes from one laboratory, one account per platform and a nine-day window. Platforms differ structurally&mdash;browser versus API routes, and human confirmation on Douyin&mdash;so the latency figures do not transfer. What is expected to transfer is the mechanism: any agent that submits to an endpoint without server-side idempotency keys faces the same retry dilemma. Generalization is therefore analytical, by architectural similarity, rather than statistical (Flyvbjerg, 2006; Wieringa &amp; Daneva, 2015). After the snapshot both artifacts stayed in use, including by one external tester on their own accounts; those runs were not recorded with this study's instruments, and none enters the evaluation or any figure reported here. Before round two the tool had never deleted a post on a real account and confirmed it, so in round one the deletion branch of Layer 4 rests on offline tests only (Supplementary Table S6, row 10). It was first tried live in round two, on YouTube alone, where the tool confirmed 12 of 16 deletes; the row stays Partly confirmed (Table 8) and so is not field-confirmed under the checklist.</p>

<p>The evidence of round two comes from one laboratory and one site, on Windows, with its own accounts, over an eleven-day counted phase. The two planned sites were not independent, and the second site did not start. Every figure is therefore the one site's; no row of cells 2, 3, 4, 6 and 7 can be Confirmed (Table 8); every planned <em>n</em> that included the second site's runs fell short; and nothing in this article has been repeated on other accounts or on another computer. No independent team has repeated the study. Faults were limited to ended processes, a lost browser, a lost confirmation, a changed plan and a set stop file, on private YouTube and Douyin posts; none was run after the press on X, Instagram or Bilibili. Private test posts may traverse a different platform path than public ones, and every executed test post used a short clip, because the six long-clip runs were abandoned (defect 10; Section 6.6). The gate governed the study's runs only: everyday publishing went on beside the study on the same accounts, through another tool and without the gate. No timer started the gate, so the scheduled heartbeat of round one was not tested again on a schedule. AI agents are not deterministic, and rules that one agent followed may not bind another. The models changed during the round by the account owner's choice, their names rest on the owner's statements and not every change was noted (Section J.3), and a difference between model periods would be an observation, not a comparison of models. Platform pages may change. Most platforms' terms restrict automated access; the study acted solely on the author's own accounts under the author's explicit authorization.</p>

<p><strong>Conclusion validity.</strong> In round one the Instagram timing (412.217 s) and the heartbeat (31.175 s) are single instrumented observations, and client-side timing cannot separate transfer, processing and confirmation within the 380.551 s wait. In round two no failures in <em>n</em> runs bound a rate; they do not establish safety. Each bound assumes independent runs with one common chance of failure, which the design does not give, and with 24 counted fault runs the first bound cannot go below 11.8%, or 22.1% for one platform (Table 7), which is too wide to support a claim of high reliability.</p>

<p>No record shows which build ran the 189 commands that the corrected output lists (Section 6.6); the check of Annex A 8.4 cannot reach zero in any round that makes exports of the tool's journal&mdash;an inherent limitation of the measure as sealed (Section I.7). Supplementary Table S10 is compiled manually from the working defect log rather than computed programmatically. A reader can check both outputs again from the published journal and exports, but the captured output of commands, the account owner's own words and screenshots are not published.</p>

<h4>8. Conclusion and Future Work</h4>
<p class="noindent">This design science study asked how LLM agents can release to external platforms that can neither undo nor de-duplicate their actions. Its answers follow (at fuller length: Section J.9).</p>
<ul>
  <li><strong>RQ1.</strong> Stage-gate principles can be expressed as four layers whose decisions are deterministic and testable (Section 4). No recorded run of round one called the gate function, and its journal holds one reported platform write and no reported replay but cannot show a blocked attempt; in round two a wrapper called the function before every session, all 1,191 recorded gate decisions agree on replay, and none of the 20 changed plans went ahead. <code>planRun</code> binds only agents that call it: the wrapper enforced it for the study's runs at one site, not for the everyday publishing beside them.</li>
  <li><strong>RQ2.</strong> A receipt saved as <code>UNKNOWN</code> before a single final press yields at-most-once automated submission under assumptions A1&ndash;A3, with the draft exception A4 (Proposition 1). Round one supports this with offline tests and two Douyin read-back timeouts handled without re-submission; round two with 0 duplicate posts after a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%) and 0 disallowed repeat presses in 42 tries (6.9%; six fell under A4), on private YouTube and Douyin posts only. Deletion was tried live on YouTube alone, and safety is paid for with false in-doubt cases and with stops before any press.</li>
  <li><strong>RQ3.</strong> Local governance checks were small next to platform waiting in the one instrumented Instagram run, quality checks caught frame and audio defects, and the reporting protocol kept non-comparable cohorts apart. These are single observations of round one.</li>
  <li><strong>RQ4.</strong> Under a protocol sealed before its first run, in an eleven-day counted phase at one site, no claim of the four layers was refuted on real accounts. Apart from the claims, the frozen analysis script prints the verdict &ldquo;observed failures&rdquo; due to one integrity count testing no claim: one command left no code stamp (corrected count: 189; same verdict word). Only four of the nineteen rows of the capability checklist are Confirmed; ten also required a confirmed try at the second site, which did not start (two were confirmed on every try), and five fell short at the owner's site. The paper therefore claims no more than the four rows confirm in the field: a public release read back on YouTube and on Instagram, and nothing sent when nothing may be, on YouTube and at the gate. No other row is field-confirmed under the checklist, and the bounds are wide and assume independent runs.</li>
</ul>
<p class="noindent">These results support the mechanisms' design intent within the limits of a single case at one site (Section 7.3). Future work includes replication at the unstarted second site (19 planned runs); resolving the unconfirmed single-site checklist rows; completing paired concurrency timings and the blinded identical-task model comparison; stamping every command invocation; and validating all planned inputs against platform limits before a freeze.</p>`;
