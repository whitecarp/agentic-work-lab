import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { failClearly, knownOptions } from './pinned_inputs.mjs';
import { manuscriptTables } from './round2_tables.mjs';

// Builds manuscript_print.html, manuscript.pdf and figures/figN.pdf.
//   node paper/build_publication_pdf.mjs            builds them
//   node paper/build_publication_pdf.mjs --check    writes nothing; says whether the manuscript_print.html
//                                                   in this checkout is what this script generates
// Any other option stops the script before it writes anything.
const __here = path.dirname(fileURLToPath(import.meta.url)); // this script's folder (the fork's paper/)
const outDir = __here;
const labDir = path.resolve(__here, '..');

const options = failClearly(() => knownOptions(['--check']));

// Tables 3 to 5 (round two) are not typed here. round2_tables.mjs writes them from the two frozen outputs
// of the round-two analysis, as HTML fragments in round2_tables/ and as their LaTeX twins for main.tex. The
// build stops if a fragment there is not exactly what that script builds now from the frozen files.
const round2Tables = failClearly(() => manuscriptTables());

const htmlManuscript = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations</title>
<style>
  @page {
    size: A4;
    margin: 20mm 18mm 20mm 18mm;
  }
  body {
    font-family: "Times New Roman", Times, Georgia, serif;
    font-size: 10.5pt;
    line-height: 1.5;
    color: #111;
    margin: 0;
    padding: 0;
    text-align: justify;
  }
  h1.paper-title {
    font-size: 16pt;
    line-height: 1.28;
    text-align: center;
    font-weight: bold;
    margin: 0 0 10pt 0;
  }
  .author-block {
    text-align: center;
    font-size: 10.2pt;
    margin-bottom: 12pt;
  }
  .author-name {
    font-weight: bold;
    font-size: 11.5pt;
  }
  .affiliation {
    font-size: 9.5pt;
    color: #222;
    margin-top: 3pt;
  }
  .abstract-box {
    border-top: 1.2pt solid #000;
    border-bottom: 1.2pt solid #000;
    padding: 8pt 8pt;
    margin: 10pt 0;
    font-size: 9.5pt;
    line-height: 1.42;
    background-color: #fcfcfc;
    page-break-inside: avoid;
  }
  .abstract-title {
    font-weight: bold;
    font-size: 10.2pt;
    margin-bottom: 4pt;
    text-transform: uppercase;
    letter-spacing: 0.5pt;
  }
  .keywords {
    margin-top: 6pt;
    font-size: 9.3pt;
  }
  .highlights-box {
    border: 0.8pt solid #444;
    padding: 7pt 12pt;
    margin: 10pt 0 14pt 0;
    font-size: 9.5pt;
    background: #fafafa;
    page-break-inside: avoid;
  }
  .highlights-box ul {
    margin: 4pt 0 2pt 16pt;
    padding: 0;
  }
  h2 {
    font-size: 12.2pt;
    font-weight: bold;
    margin: 16pt 0 6pt 0;
    border-bottom: 0.6pt solid #bbb;
    padding-bottom: 2pt;
    page-break-after: avoid;
  }
  h3 {
    font-size: 10.8pt;
    font-weight: bold;
    font-style: italic;
    margin: 12pt 0 4pt 0;
    page-break-after: avoid;
  }
  h4 {
    font-size: 10.2pt;
    font-weight: bold;
    margin: 9pt 0 3pt 0;
    page-break-after: avoid;
  }
  p {
    margin: 0 0 7pt 0;
    text-indent: 1.5em;
  }
  p.noindent {
    text-indent: 0;
  }
  ul, ol {
    margin: 4pt 0 8pt 20pt;
    padding: 0;
  }
  li {
    margin-bottom: 3.5pt;
  }
  code, .mono {
    font-family: "Courier New", Consolas, monospace;
    font-size: 9.1pt;
    background: #f4f4f4;
    padding: 0.5pt 2.5pt;
    border-radius: 2pt;
  }
  .math-block {
    margin: 8pt 0;
    padding: 6pt 10pt;
    background: #fbfbfb;
    border-left: 2.2pt solid #1f4e78;
    font-family: "Cambria Math", "Times New Roman", serif;
    font-size: 10pt;
    display: flex;
    justify-content: space-between;
    align-items: center;
    page-break-inside: avoid;
  }
  .eq-num {
    font-weight: normal;
    color: #333;
    margin-left: 12pt;
  }
  .theorem-box {
    margin: 8pt 0;
    padding: 7pt 10pt;
    border: 0.8pt solid #555;
    background: #fcfcfc;
    font-size: 9.7pt;
    page-break-inside: avoid;
  }
  .algo-box {
    margin: 10pt 0;
    border-top: 1.4pt solid #000;
    border-bottom: 1.4pt solid #000;
    background: #fdfdfd;
    font-size: 9pt;
    line-height: 1.38;
    page-break-inside: avoid;
  }
  .algo-header {
    font-weight: bold;
    font-size: 9.5pt;
    padding: 4pt 6pt;
    border-bottom: 0.7pt solid #333;
    background: #f4f4f4;
  }
  .algo-body {
    padding: 6pt 10pt;
    font-family: "Courier New", Consolas, monospace;
    font-size: 8.7pt;
  }
  .algo-body div {
    margin-bottom: 2pt;
  }
  table.sci-table {
    width: 100%;
    border-collapse: collapse;
    margin: 10pt 0 12pt 0;
    font-size: 8.4pt;
    line-height: 1.3;
    page-break-inside: avoid;
  }
  table.sci-table.allow-break {
    page-break-inside: auto;
  }
  table.sci-table.allow-break tr {
    page-break-inside: avoid;
    page-break-after: auto;
  }
  table.sci-table caption {
    text-align: left;
    font-weight: bold;
    font-size: 9.3pt;
    margin-bottom: 4pt;
  }
  table.sci-table thead tr {
    border-top: 1.4pt solid #000;
    border-bottom: 0.9pt solid #000;
  }
  table.sci-table tbody tr:last-child {
    border-bottom: 1.4pt solid #000;
  }
  table.sci-table th, table.sci-table td {
    padding: 3.5pt 4.5pt;
    vertical-align: top;
    text-align: left;
  }
  table.sci-table th.num, table.sci-table td.num {
    text-align: right;
    white-space: nowrap;
  }
  table.sci-table tr.subhead td {
    font-style: italic;
    font-weight: bold;
    background: #f3f3f3;
    border-top: 0.5pt solid #888;
    border-bottom: 0.5pt solid #888;
  }
  table.sci-table tr.total-row td {
    font-weight: bold;
    border-top: 0.8pt solid #000;
    background: #f8f8f8;
  }
  .figure-box {
    margin: 11pt 0;
    padding: 8pt;
    border: 0.6pt solid #bbb;
    background: #fff;
    text-align: center;
    page-break-inside: avoid;
  }
  .figure-caption {
    font-size: 9.1pt;
    text-align: left;
    margin-top: 6pt;
    line-height: 1.34;
  }
  .ref-list {
    font-size: 8.9pt;
    line-height: 1.35;
    list-style: none;
    margin-left: 0;
    padding-left: 0;
  }
  .ref-list li {
    margin-bottom: 4pt;
    padding-left: 18pt;
    text-indent: -18pt;
    text-align: left;
  }
</style>
</head>
<body>


<h1 class="paper-title">Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations</h1>

<div class="author-block">
  <div class="author-name">HuaiCheng Sheng<sup>1,*</sup></div>
  <div class="affiliation"><sup>1</sup>Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China</div>
  <div class="affiliation"><sup>*</sup>Corresponding author. E-mail: <code>ZackSheng@gmail.com</code> &nbsp;|&nbsp; ORCID: <code>0009-0003-2900-6377</code> &nbsp;|&nbsp; GitHub: <code>https://github.com/whitecarp</code></div>
</div>

<div class="abstract-box">
  <div class="abstract-title">Abstract</div>
  <p class="noindent">Tool-using large language model (LLM) agents increasingly invoke external web platforms that offer neither undo nor server-side idempotency keys, so retrying an unconfirmed submission can publish twice. Framing release governance as a client-side commit protocol, this design science study introduces and evaluates a four-layer architecture across two open-source artifacts (<em>Agentic Work Lab</em> and <em>PublishOps CrossCast</em>): a deterministic admission gate (<code>planRun</code>), SHA-256 plan-and-media digest binding, a write-ahead receipt latched to <code>UNKNOWN</code> before the final press (allowing a repeat press only on a still-shown draft), and read-back with human escalation. Round one examines nine days of operational records and 2,737 offline test functions, where an in-doubt Douyin release was held without re-submission. Round two executes a pre-registered, sealed fault-injection protocol on real accounts over eleven counted days at one site (a second site did not start). None of nine claims was refuted: 0 duplicate posts in 24 counted fault runs (one-sided 95% upper bound 11.8%; ten Douyin runs posted nothing) and 0 disallowed repeat presses in 42 tries (nominal bound 6.9%, assuming independence; six draft presses were allowed). Separately, the frozen analysis script prints &ldquo;observed failures&rdquo; from one integrity check testing no claim: commands lacking a code stamp (1 frozen, record 2791; 189 of 1,034 corrected, 187 journal exports; same verdict). A pre-specified checklist confirms 4 of 19 rows (10 required a second-site try; 5 fell short); claims are narrowed accordingly. Code, data and protocol are public.</p>
  <div class="keywords"><strong>Keywords:</strong> LLM Agents; Release Engineering; Idempotency; Write-Ahead Receipt; Fault Injection; Pre-Registered Field Evaluation</div>
</div>

<h2>1. Introduction</h2>
<p class="noindent">Tool-using Large Language Model (LLM) agents increasingly execute irreversible, side-effecting operations against external web systems that can neither undo nor de-duplicate their actions. Network interruptions, verification challenges or read-back timeouts can leave a release submission in an indeterminate <code>UNKNOWN</code> state (Schneider, 1990; Kleppmann, 2017). Unlike payment and cloud APIs, external web workflows&mdash;exemplified by the multi-platform publishing interfaces of Bilibili, YouTube, X, Douyin and Instagram&mdash;offer no server-side idempotency key (Helland, 2012), so prompt-driven retry loops commonly used in multi-agent frameworks can duplicate a publication whenever the first submission has already been accepted.</p>
<p>Existing agent design catalogues and design-time specification checks complement, but do not substitute for, runtime commit controls at an uncooperative external boundary. This study adopts Design Science Research (Hevner et al., 2004; Peffers et al., 2007; Gregor &amp; Hevner, 2013; Venable et al., 2016) to reframe human&ndash;AI release governance as a client-side commit protocol, pairing a formal at-most-once safety proposition (Proposition 1) with a pre-registered, sealed live fault-injection evaluation methodology in which LLM agents both operate and audit the system under test. The resulting four-layer, human-in-the-loop release architecture is realized in two open-source artifacts, <strong>Agentic Work Lab</strong> and the multi-platform release engine <strong>PublishOps CrossCast</strong> (<code>vpub</code>). It asks four research questions (RQs):</p>
<ul>
  <li><strong>RQ1:</strong> How can stage-gate principles be formalized into deterministic software invariants that govern multi-model handoffs and prevent unauthorized or duplicate autonomous actions?</li>
  <li><strong>RQ2:</strong> How can a persistent receipt state machine coordinate multi-platform releases, in-place revisions and authorized deletions when post-submission verification meets timeouts or human authentication barriers?</li>
  <li><strong>RQ3:</strong> What operational characteristics, latency bottlenecks, defect-repair patterns and methodological boundaries are observed in the nine-day records of round one?</li>
  <li><strong>RQ4:</strong> How far do the four layers hold on real accounts under a sealed, pre-registered protocol with planned faults (round two)?</li>
</ul>
<p>The contributions are:</p>
<ol>
  <li><strong>A client-side write-ahead receipt latched to <code>UNKNOWN</code>.</strong> Each browser publication attempt saves a persistent receipt as <code>UNKNOWN</code> before its single final press, and only read-back or a person settles the outcome. Proposition 1 (Section 4.4) states the resulting client-side at-most-once guarantee, its assumptions (A1&ndash;A3) and one exception (A4).</li>
  <li><strong>Deterministic admission and digest binding.</strong> A pure decision function, <code>planRun</code>, returns <em>skip</em>, <em>no work due</em> or a plan and never an action (Section 4.2), and a release command must present the SHA-256 digest of the reviewed plan (Section 4.3).</li>
  <li><strong>An open, recomputable evidence package.</strong> Offline tests (2,737 test functions at commit <code>75b7abc</code>) are joined by a sealed field protocol on real accounts with planned faults on private test posts and an analysis script frozen before the counted runs; the journal, exports, sealed protocol and analysis outputs are public.</li>
  <li><strong>Field results with their limits.</strong> In round two none of the nine pre-registered claims was refuted: 0 duplicate posts followed a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%), and 0 disallowed repeat presses in 42 tries (6.9%; six on still-shown drafts were allowed). The frozen analysis script prints the verdict &ldquo;observed failures&rdquo; due to one integrity count testing no claim (one command that left no code stamp; corrected count 189), and a capability checklist fixed beforehand confirms 4 of its 19 rows, to which the paper narrows each claim. Of the other 15 rows, 10 also required a confirmed try at the unstarted second site, and 5 fell short at the active site (Section 6.6).</li>
  <li><strong>A reporting rule</strong> that keeps observational receipts apart from causal inference when human-led (<em>n</em> = 45) and AI-assisted (<em>n</em> = 10) cohorts are compared.</li>
</ol>
<p>The evaluation has two rounds, reported side by side and never pooled: round one rests on the laboratory's own records of 26 October&ndash;3 November 2026 and on offline tests, and round two is a field study at one site under a protocol sealed before its first run (Section 3.4). The study remains a single-case design science evaluation: its claims concern how the mechanisms behaved, not how often such failures occur, and the bounds of round two are not an everyday failure rate (Section 7.3).</p>

<h2>2. Related Work and Background</h2>

<h3>2.1 Release Engineering and Idempotent Operations</h3>
<p class="noindent">Continuous Integration and Continuous Delivery (CI/CD) pipelines reduce deployment risk through automated build verification, immutable artifact digests and staged rollouts (Humble &amp; Farley, 2010; Bass et al., 2015; Adams &amp; McIntosh, 2016; Shahin et al., 2017; Leite et al., 2019). Fault-tolerant distributed systems and transaction processing rest on <em>idempotency</em>: repeating an operation must not produce duplicate side effects (Schneider, 1990; Gray &amp; Reuter, 1992; Kleppmann, 2017). LLM agents are entering release engineering (Khoee et al., 2026).</p>

<h3>2.2 LLM Agent Workflows and Their Coordination Gaps</h3>
<p class="noindent">Reasoning-and-acting paradigms such as ReAct (Yao et al., 2023) and Reflexion (Shinn et al., 2023) have led to multi-agent frameworks including AutoGen (Wu et al., 2024), MetaGPT (Hong et al., 2024) and ChatDev (Qian et al., 2024). These frameworks perform well on self-contained coding benchmarks (Wang et al., 2024; Liu et al., 2026), but continuous multi-platform operations expose three gaps (Table 1). <em>No cross-process execution locks:</em> prompt-based procedures do not prevent two agent sessions from mutating the same browser profile or checklist at once. <em>No binding of approval to artifact content:</em> an agent may approve a text summary while the artifact on disk is older or misread. <em>Retries on external timeouts:</em> tool-calling loops commonly treat timeouts or selector failures as transient errors and invoke the tool again, which can duplicate a publication when the platform has already accepted the first submission. Design patterns for foundation-model-based agents (Liu et al., 2025) and design-time formal methods for agent rules (Getir Yaman et al., 2025) complement, rather than replace, runtime controls.</p>

<table class="sci-table">
  <caption>Table 1: Comparative analysis of multi-agent frameworks, release pipelines and the proposed governance architecture across seven governance dimensions. Entries describe built-in mechanisms as documented; &ldquo;No&rdquo; means not provided as a built-in mechanism, not that it cannot be built on top. Upload helpers are characterized generically.</caption>
  <thead>
    <tr>
      <th style="width:19%;">Framework / System</th>
      <th style="width:11%;">Multi-Model Handoffs</th>
      <th style="width:11%;">Temporal &amp; Owner Gate</th>
      <th style="width:11%;">Crypto Plan &amp; SHA-256 Lock</th>
      <th style="width:11%;">Hybrid API + Pipe Browser</th>
      <th style="width:12%;"><code>UNKNOWN</code> Latch (No Blind Retry)</th>
      <th style="width:12%;">Identity-Bound Edit/Delete</th>
      <th style="width:13%;">Epistemic &amp; Non-Causal Audit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>AutoGen</strong> (Wu et al., 2024)</td>
      <td>Conversational chat loops</td>
      <td>No native lock</td>
      <td>No</td>
      <td>External tools only</td>
      <td>No (standard retry)</td>
      <td>No</td>
      <td>No</td>
    </tr>
    <tr>
      <td><strong>MetaGPT</strong> (Hong et al., 2024)</td>
      <td>Prompt-level SOP roles</td>
      <td>Sequential memory</td>
      <td>No</td>
      <td>No</td>
      <td>No</td>
      <td>No</td>
      <td>No</td>
    </tr>
    <tr>
      <td><strong>ChatDev</strong> (Qian et al., 2024)</td>
      <td>Dual-agent chat chain</td>
      <td>Phase-level only</td>
      <td>Git commit only</td>
      <td>No</td>
      <td>No</td>
      <td>No</td>
      <td>No</td>
    </tr>
    <tr>
      <td><strong>Standard CI/CD</strong> (Humble &amp; Farley, 2010)</td>
      <td>Static pipeline stages</td>
      <td>Runner queue locks</td>
      <td>Artifact SHA-256</td>
      <td>REST APIs only</td>
      <td>API-dependent</td>
      <td>Rollback scripts</td>
      <td>Build logs only</td>
    </tr>
    <tr>
      <td><strong>Open-Source Upload Helpers</strong> (generic)</td>
      <td>Single-script execution</td>
      <td>Cron timer only</td>
      <td>No plan-hash lock</td>
      <td>Browser form fill</td>
      <td>No (risks double post)</td>
      <td>No read-back verification</td>
      <td>No</td>
    </tr>
    <tr class="total-row">
      <td>Agentic Work Lab &amp; CrossCast (This Study)</td>
      <td>File-mediated state handoffs (GPT, Claude, DS)</td>
      <td>Deterministic <code>planRun</code> + OS lock</td>
      <td><code>--confirm</code> Plan Hash + Stream SHA-256</td>
      <td>Browser sessions + <code>bili-cli</code>; API routes in a planned paid add-on</td>
      <td>Receipt saved as <code>UNKNOWN</code> before the final press; a further press only on a draft still shown</td>
      <td><code>--verify-only</code> + Absence Read-Back</td>
      <td>Enforced machine-readable limits</td>
    </tr>
  </tbody>
</table>

<h3>2.3 Gates, Approvals and Human Oversight</h3>
<p class="noindent">The gate idea comes from the Stage-Gate model (Cooper, 1990), in which decision gates with explicit criteria and a gatekeeper separate work within a stage from downstream commitment. Governance research separates decision rights and accountability from the management of execution (Too &amp; Weaver, 2014; Bakhshi et al., 2026). Work on human&ndash;automation interaction (Parasuraman et al., 2000; Amershi et al., 2019) argues that reliable systems combine high automation with high human control (Shneiderman, 2020).</p>

<h3>2.4 Synthesis: A Release Gate as a Commit Protocol</h3>
<p class="noindent">This study reads the gate before a release as a commit protocol: both must make an irreversible step happen at most once, on the right object and under the right authority. <em>Gatekeeping as admission control:</em> a stage gate admits work only when its owner, state and criteria allow (Cooper, 1990; Too &amp; Weaver, 2014); in software, the decision becomes a pure function of the operating context (Layer 1). <em>Configuration baselines</em> (Whyte et al., 2016) <em>as content addresses:</em> requiring the digests of the reviewed plan and media at invocation binds approval to content rather than its description (Layer 2). <em>The go decision as an at-most-once commit:</em> where the platform cannot discard duplicates, the client can only choose between at-least-once and at-most-once behaviour (Helland, 2012; Kleppmann, 2017); recording the intent to submit durably before acting, as a write-ahead log does (Gray &amp; Reuter, 1992), selects at-most-once for the client's presses and makes every uncertain outcome visible (Layer 3). <em>Post-gate review as an end-to-end check:</em> only the endpoint can confirm that an effect occurred (Saltzer et al., 1984), so read-back from the platform is the evidence that closes a gate (Layer 4). An <code>UNKNOWN</code> receipt is the in-doubt state of two-phase commit (Gray &amp; Reuter, 1992), and resolving it is a human decision, which leaves people with exactly the residual cases automation cannot settle (Bainbridge, 1983). Compensation by deleting and reposting, the saga remedy (Garcia-Molina &amp; Salem, 1987), is unsafe here because a public post carries replies, an identifier and reach that a repost cannot restore.</p>

<h2>3. Research Methodology</h2>
<p class="noindent">The supplementary material gives this section unabridged (Section J.3).</p>

<h3>3.1 Design Science Research (DSR) Framework</h3>
<p class="noindent">This study follows the Design Science Research Methodology of Peffers et al. (2007). Following FEDS (Venable et al., 2016), round one combines naturalistic field evidence from one laboratory with artificial evaluation through offline regression tests (Sections 6.1 to 6.5); round two adds a field evaluation whose claims, refuting observations, planned runs and analysis script were fixed beforehand.</p>
<p><strong>Researcher role.</strong> The author owns the publishing accounts, designed, operated and evaluated both artifacts in round one, and ran no command of round two; the owner confirmations and cover edits of Sections 6.1 to 6.5 are the author's own.</p>

<h3>3.2 Epistemic Hygiene and Evidence Classification Protocol</h3>
<p class="noindent">Round one's documentation and data exports followed an epistemic hygiene protocol (Runeson &amp; H&ouml;st, 2009). Causal inferences are rejected unless backed by controlled, age- and topic-matched comparisons; an unverified or timed-out read-back is recorded as <code>UNKNOWN</code>, not coerced into success or failure.</p>

<h3>3.3 Data Sources and Evidence Window</h3>
<p class="noindent">The round-one records, from the operational journal (69 records, exported on 28 October) to the <em>CrossCast</em> code at commit <code>75b7abc</code> (3 November), have different sampling windows and are kept separate. The journal and the scheduled heartbeat trace predate the first public commit of the gate function (28 October, 16:47 UTC+8) and of any <em>CrossCast</em> code (29 October): they record the operating procedure that these artifacts encode, not runs of the published code. Both repositories and the laboratory's AI tools have changed since; every round-one figure and role description refers to these files and commits.</p>

<h3>3.4 Round Two: A Sealed Field Protocol on Real Accounts</h3>
<p class="noindent">Round two answers RQ4, because round one's field evidence is limited: no live run called the gate function, at-most-once submission rested on one five-platform release with one in-doubt case, and no delete had been tried on a real account. The protocol and Annex A are published (supplementary Appendix I).</p>

<p><strong>Claims.</strong> The protocol states nine claims (1a to 4c; Section 6.6), each with the one observation that refutes it. The figures that the protocol names as their tests, and the bounds below, are confirmatory; every other figure is descriptive.</p>

<p><strong>Seal, amendments and freeze.</strong> The protocol, Annex A, the rules card and the planned counts were committed and tagged on 14 November 2026 (commit <code>f5e3693</code>, tag <code>round2-protocol-v1.0</code>), and the digests of the protocol and rules card were sealed in the journal before the first live-account run (record 2, 14:27 UTC); pre-registered here denotes this public GitHub commit and tag, not a third-party registry. Shakedown runs (14 to 18 November) are never counted. Of sixteen amendments dated 15 November, A9 narrows the study most: Douyin locked four of four private works against editing, so no edit of a Douyin test post was run. The freeze seal (record 994, 00:24 UTC on 19 November 2026) names the commits of the Lab's tools (<code>0b04078</code>) and of the study version of <em>CrossCast</em> (<code>b6de2ae</code>) and the digests of the analysis script and run list; none changed afterwards, and no amendment was entered.</p>

<p><strong>Roles.</strong> The author, as account owner, gave each go-ahead, inspected each post and signed off each day. Gemini (Google) was the operator (Table I.3). Codex (OpenAI), builder and checker, built the tools and analysis script, drew the run list and executed checks, seals and analyses, operating only in three handoff drills that its own daily checks covered. Claude (Anthropic) wrote the protocol, its measures and the reviews of the tools and records, and touched no account. The models were not frozen (Section 7.3).</p>

<p><strong>Records, ground truth and approvals.</strong> Every command of the study ran through a gate wrapper that first calls the unchanged <code>planRun</code>, records its inputs and answer, every refusal included, and admits a write step only against an unspent go-ahead. Events form a hash-chained journal, linked by identifier to the tool's own journal, which stamps each recorded command with the running code. Ground truth is the account owner's own look at the platform after each publish, edit or delete, independent of the tool (looks count only within protocol windows; Section J.3), with a daily sign-off of go-aheads and looks; an agent writes these from the person's words, and a program on the same computer could still forge them. Each real release and each delete has its own go-ahead record, though several were sometimes approved in one message naming each; test posts, and refusal runs (which change an approved plan or set the stop and must reach no platform), were approved as a day's list. The counted phase holds 186 go-ahead records for writes under 58 distinct messages, one naming 32 runs.</p>

<p><strong>Runs and faults.</strong> Every real release made with <em>CrossCast</em> at the owner's site in the counted phase enters the study, and none is created, delayed, rescheduled, faulted or repeated for it. Faults ran only on private test posts on YouTube and Douyin, each followed by two repeat commands. Around the final press, C1 terminates the command externally just after the press, C2 terminates it with its child processes, including the browser, C3 suppresses the tool's confirmation step and C4 halts the tool between saving its receipt and pressing; Section J.3 lists the further faults. A script drew the run list before the freeze from the planned counts and a private random seed; the list and seed were published after the closing sign-off. The operator's list showed which runs carry a publish-step fault, not its kind or timing: the faults were not announced and not blind.</p>

<p><strong>Counted runs, bounds and the analysis.</strong> A planned run is <em>counted</em> when it passes nine rules applied from the records alone (Annex A 8.6). The rules decide only the <em>n</em> of a bound: must-be-zero figures, refuting observations and checklist statuses are taken from <em>every recorded</em> run or try of the counted phase. A safety result is stated as failures in <em>n</em> with its one-sided 95% upper bound. The frozen analysis script, with no language model or manual entry deciding any outcome, was run once for each of two outputs (an owner-only output and one in the format for both sites, which holds the owner's records alone) on 30 November 2026 at 03:50 UTC.</p>

<p><strong>Correction 1.</strong> As protocol section 16 provides for a defect, the script was corrected once. On 2 December 2026, after all records and both outputs had been inspected, an audit of this article's draft by the checking agent found that the frozen script departed from Annex A on three figures: the code-stamp check across every command (Annex A 8.4), the upload commands of a Bilibili attempt (3.2) and the steps that the tool refused after a fault (8.7). A dated protocol entry documents each discrepancy; Annex A is unchanged. The frozen script and its outputs remain unchanged and the source of the round-two tables; a corrected script, kept as a second file, was run once per output on the same inputs, and all four outputs are published. Apart from the rule-set identifier, the corrected outputs differ solely on those three points, in no bound, claim status, checklist row, run's counting or verdict word; where a figure differs, the corrected one stands beside the frozen one (Table I.3).</p>

<p><strong>Publishing beside the study, and the second site.</strong> The accounts stayed in everyday use; uploads through other tools lie outside the study, bypass the gate and are recorded as notes. Study runs uploading within 30 minutes of such an upload on the same platform are marked; none of the counted runs is, so no safety figure changes without them (Table I.3). A second site with one consenting volunteer and 19 planned runs did not start.</p>

<h2>4. The Four-Layer Governance Architecture</h2>
<p class="noindent">To answer <strong>RQ1</strong> and <strong>RQ2</strong>, the architecture is formalized as a four-layer control system (Figure 1). The supplementary material gives Sections 4 and 5 unabridged (Section J.4).</p>

<div class="figure-box">
  <svg width="100%" viewBox="0 0 760 390" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#222"/>
      </marker>
    </defs>
    <rect x="10" y="10" width="175" height="58" rx="5" fill="#e8f4f4" stroke="#006666" stroke-width="1.5"/>
    <text x="97" y="28" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#003333">Human Project Manager</text>
    <text x="97" y="43" font-size="9" text-anchor="middle" fill="#222">Requirements, Editorial Direction</text>
    <text x="97" y="56" font-size="9" text-anchor="middle" fill="#222">&amp; Exclusive Auth Gates</text>

    <rect x="198" y="10" width="175" height="58" rx="5" fill="#e8f4f4" stroke="#006666" stroke-width="1.5"/>
    <text x="285" y="28" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#003333">GPT / Codex Workflow</text>
    <text x="285" y="43" font-size="9" text-anchor="middle" fill="#222">Scripts, Code-Driven Video</text>
    <text x="285" y="56" font-size="9" text-anchor="middle" fill="#222">Synthesis &amp; Backend QA</text>

    <rect x="386" y="10" width="175" height="58" rx="5" fill="#e8f4f4" stroke="#006666" stroke-width="1.5"/>
    <text x="473" y="28" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#003333">Claude Workflow</text>
    <text x="473" y="43" font-size="9" text-anchor="middle" fill="#222">CLI Interface Construction</text>
    <text x="473" y="56" font-size="9" text-anchor="middle" fill="#222">&amp; Layout Adaptation</text>

    <rect x="574" y="10" width="175" height="58" rx="5" fill="#e8f4f4" stroke="#006666" stroke-width="1.5"/>
    <text x="661" y="28" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#003333">DeepSeek Workflow</text>
    <text x="661" y="43" font-size="9" text-anchor="middle" fill="#222">Scheduled Heartbeat</text>
    <text x="661" y="56" font-size="9" text-anchor="middle" fill="#222">&amp; Checklist Monitoring</text>

    <rect x="10" y="92" width="739" height="40" rx="5" fill="#fff3e0" stroke="#cc6600" stroke-width="1.6"/>
    <text x="380" y="110" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#663300">Layer 1: Sole-Operator &amp; Temporal Scheduling Gate (planRun)</text>
    <text x="380" y="124" font-size="9" text-anchor="middle" fill="#333">Enforces Executor == Owner, Stop Flag == False, Running Lock == False, and Due &amp; Authorized Job Filtering</text>

    <rect x="10" y="156" width="360" height="54" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="190" y="174" font-size="10" font-weight="bold" text-anchor="middle" fill="#1f4e78">Layer 2a: Artifact Integrity Gate (check-delivery)</text>
    <text x="190" y="188" font-size="9" text-anchor="middle" fill="#222">Streaming SHA-256 Digest, Exact Byte Length,</text>
    <text x="190" y="201" font-size="9" text-anchor="middle" fill="#222">Decode &amp; Frame Checks Recorded in Production Receipts</text>

    <rect x="389" y="156" width="360" height="54" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="569" y="174" font-size="10" font-weight="bold" text-anchor="middle" fill="#1f4e78">Layer 2b: Cryptographic Release Plan (vpub plan)</text>
    <text x="569" y="188" font-size="9" text-anchor="middle" fill="#222">Binds Platform Copy, Aspect Ratio &amp; Cover Hash;</text>
    <text x="569" y="201" font-size="9" text-anchor="middle" fill="#222">Requires --confirm CURRENT_PLAN_HASH</text>

    <rect x="10" y="234" width="739" height="40" rx="5" fill="#fff3e0" stroke="#cc6600" stroke-width="1.6"/>
    <text x="380" y="252" font-size="10.5" font-weight="bold" text-anchor="middle" fill="#663300">Layer 3: Idempotent Receipt State Machine (PublishOps CrossCast, commit 75b7abc)</text>
    <text x="380" y="266" font-size="9" text-anchor="middle" fill="#333">OS Process Lock (process_lock.py), Receipt Saved as UNKNOWN Before the One Final Press, No Automatic Re-Press</text>

    <rect x="10" y="296" width="360" height="46" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="190" y="314" font-size="10" font-weight="bold" text-anchor="middle" fill="#1f4e78">Layer 4a: Independent Read-Back (vpub verify)</text>
    <text x="190" y="329" font-size="9" text-anchor="middle" fill="#222">Native Receipt Capture, Caption/Visibility Read-Back &amp; Timing Audit</text>

    <rect x="389" y="296" width="360" height="46" rx="5" fill="#fceef2" stroke="#800040" stroke-width="1.5"/>
    <text x="569" y="314" font-size="10" font-weight="bold" text-anchor="middle" fill="#800040">Layer 4b: HITL Exception &amp; Auth Handoff</text>
    <text x="569" y="329" font-size="9" text-anchor="middle" fill="#222">Preserves Draft on Challenge; User Mobile/Browser Verification</text>

    <rect x="10" y="358" width="135" height="26" rx="4" fill="#f3eef8" stroke="#5c2d91" stroke-width="1.2"/>
    <text x="77" y="375" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#3b1d5e">Bilibili (bili-cli)</text>

    <rect x="161" y="358" width="135" height="26" rx="4" fill="#f3eef8" stroke="#5c2d91" stroke-width="1.2"/>
    <text x="228" y="375" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#3b1d5e">YouTube (API/Studio)</text>

    <rect x="312" y="358" width="135" height="26" rx="4" fill="#f3eef8" stroke="#5c2d91" stroke-width="1.2"/>
    <text x="379" y="375" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#3b1d5e">X / Twitter (Studio)</text>

    <rect x="463" y="358" width="135" height="26" rx="4" fill="#f3eef8" stroke="#5c2d91" stroke-width="1.2"/>
    <text x="530" y="375" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#3b1d5e">Douyin (Browser+HITL)</text>

    <rect x="614" y="358" width="135" height="26" rx="4" fill="#f3eef8" stroke="#5c2d91" stroke-width="1.2"/>
    <text x="681" y="375" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#3b1d5e">Instagram (Reels CLI)</text>

    <line x1="97" y1="68" x2="97" y2="92" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>
    <line x1="285" y1="68" x2="285" y2="92" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>
    <line x1="473" y1="68" x2="473" y2="92" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>
    <line x1="661" y1="68" x2="661" y2="92" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>

    <line x1="190" y1="132" x2="190" y2="156" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>
    <line x1="569" y1="132" x2="569" y2="156" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>

    <line x1="190" y1="210" x2="190" y2="234" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>
    <line x1="569" y1="210" x2="569" y2="234" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>

    <line x1="190" y1="274" x2="190" y2="296" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>
    <line x1="569" y1="274" x2="569" y2="296" stroke="#222" stroke-width="1.3" marker-end="url(#arrow)"/>

    <line x1="120" y1="342" x2="77" y2="358" stroke="#222" stroke-width="1.2" marker-end="url(#arrow)"/>
    <line x1="190" y1="342" x2="228" y2="358" stroke="#222" stroke-width="1.2" marker-end="url(#arrow)"/>
    <line x1="280" y1="342" x2="379" y2="358" stroke="#222" stroke-width="1.2" marker-end="url(#arrow)"/>
    <line x1="520" y1="342" x2="530" y2="358" stroke="#222" stroke-width="1.2" marker-end="url(#arrow)"/>
    <line x1="630" y1="342" x2="681" y2="358" stroke="#222" stroke-width="1.2" marker-end="url(#arrow)"/>
  </svg>
  <div class="figure-caption"><strong>Figure 1.</strong> The four-layer governance and multi-platform release architecture implemented in <em>Agentic Work Lab</em> and <em>PublishOps CrossCast</em>. The agent line-up in the top row and the commit named in Layer 3 are those of round one; Section 3.4 gives the line-up and the study version of round two.</div>
</div>

<h3>4.1 Agent Roles and Handoff Boundaries</h3>
<p class="noindent">In the evidence window of round one, execution was partitioned across the author and three AI agent workflows (GPT/Codex, Claude and DeepSeek), whose handoffs were mediated through state files (Supplementary Table S1). The person retains exclusive sign-off on public releases, deletions and schedule overrides and resolves <code>UNKNOWN</code> platform states, and the GPT/Codex workflow cannot self-authorize public platform writes. Model names denote workflow roles, not authenticated model versions. In round two the roles were set by the protocol and were different (Section 3.4).</p>

<h3>4.2 Layer 1: Deterministic Admission Gate</h3>
<p class="noindent">To prevent race conditions and unauthorized autonomous execution during scheduled heartbeats, Layer 1 specifies a pure offline decision function, <code>planRun</code> (Algorithm 1), to be evaluated before any network or platform adapter is invoked. Its input is the requesting executor <em>e</em>, the registered instance owner <em>o</em>, the emergency halt flag <em>f</em><sub>stop</sub>, the flag of an active execution lock <em>f</em><sub>run</sub>, the current time <em>t</em><sub>now</sub> and the candidate jobs <em>J</em> (each with id, due time, authorization and done flag). A post-execution verification, <em>V</em><sub>sched</sub>, checks the record of an automated run (equations: Section J.4).</p>

<div class="algo-box" data-tex="alg1">
  <div class="algo-header">Algorithm 1: Deterministic Sole-Operator &amp; Temporal Scheduling Gate (<code>planRun</code>)</div>
  <div class="algo-body">
    <div><strong>Input:</strong> Context tuple <em>S</em> = (<em>e</em>, <em>o</em>, <em>f</em><sub>stop</sub>, <em>f</em><sub>run</sub>, <em>t</em><sub>now</sub>, <em>J</em>)</div>
    <div><strong>Output:</strong> Gate decision tuple (decision, reason, <em>D</em>)</div>
    <div>1: &nbsp;<em>t</em><sub>cur</sub> &larr; ParseEpoch(<em>t</em><sub>now</sub>)</div>
    <div>2: &nbsp;<strong>if</strong> &not;IsFinite(<em>t</em><sub>cur</sub>) <strong>then throw</strong> <code>Error("Invalid current time")</code></div>
    <div>3: &nbsp;<strong>if</strong> <em>e</em> = &empty; &or; <em>e</em> &ne; <em>o</em> <strong>then return</strong> (<code>"skip"</code>, <code>"not_owner"</code>, &empty;)</div>
    <div>4: &nbsp;<strong>if</strong> <em>f</em><sub>stop</sub> = true <strong>then return</strong> (<code>"skip"</code>, <code>"stop_flag"</code>, &empty;)</div>
    <div>5: &nbsp;<strong>if</strong> <em>f</em><sub>run</sub> = true <strong>then return</strong> (<code>"skip"</code>, <code>"already_running"</code>, &empty;)</div>
    <div>6: &nbsp;<em>I</em><sub>seen</sub> &larr; &empty;; &nbsp;<em>D</em> &larr; []</div>
    <div>7: &nbsp;<strong>for each</strong> job <em>j<sub>k</sub></em> = (id<sub><em>k</em></sub>, <em>t</em><sub>due,<em>k</em></sub>, auth<sub><em>k</em></sub>, done<sub><em>k</em></sub>) &isin; <em>J</em> <strong>do</strong></div>
    <div>8: &nbsp;&nbsp;&nbsp;&nbsp;<strong>if</strong> id<sub><em>k</em></sub> = &empty; &or; id<sub><em>k</em></sub> &isin; <em>I</em><sub>seen</sub> <strong>then throw</strong> <code>Error("Missing or duplicate job id")</code></div>
    <div>9: &nbsp;&nbsp;&nbsp;&nbsp;<em>I</em><sub>seen</sub> &larr; <em>I</em><sub>seen</sub> &cup; {id<sub><em>k</em></sub>}</div>
    <div>10: &nbsp;&nbsp;&nbsp;<strong>if</strong> done<sub><em>k</em></sub> = true &or; auth<sub><em>k</em></sub> &ne; true <strong>then continue</strong></div>
    <div>11: &nbsp;&nbsp;&nbsp;<em>t</em><sub>at</sub> &larr; ParseEpoch(<em>t</em><sub>due,<em>k</em></sub>)</div>
    <div>12: &nbsp;&nbsp;&nbsp;<strong>if</strong> &not;IsFinite(<em>t</em><sub>at</sub>) <strong>then throw</strong> <code>Error("Invalid due time for " + id_k)</code></div>
    <div>13: &nbsp;&nbsp;&nbsp;<strong>if</strong> <em>t</em><sub>at</sub> &le; <em>t</em><sub>cur</sub> <strong>then</strong> Append(<em>D</em>, id<sub><em>k</em></sub>)</div>
    <div>14: decision &larr; (|<em>D</em>| &gt; 0) ? <code>"plan_only"</code> : <code>"no_work_due"</code></div>
    <div>15: <strong>return</strong> (decision, <code>"checked"</code>, <em>D</em>)</div>
  </div>
</div>

<p class="noindent"><code>planRun</code> is advisory: it cannot stop an agent that never calls it, and the recorded heartbeat of round one did not call it (Section 6.1). In round one Layer 1 therefore operated procedurally; enforcement at the platform boundary comes from Layers 2 and 3, which sit inside the release command. In round two a wrapper called the unchanged function before every study session (Section 3.4).</p>

<h3>4.3 Layer 2: Plan-Digest Binding and Artifact Verification</h3>
<p class="noindent">Between plan approval and execution an artifact may change, and large deliverables can be written incompletely or misread. Two invariants close this time-of-check-to-time-of-use gap:</p>

<div class="theorem-box" data-tex="invariants">
  <strong>Governance Invariant 1 (Media Integrity):</strong> Let <em>M</em> = {<em>m</em><sub>1</sub>, &hellip;, <em>m<sub>K</sub></em>} be the release manifest, where each entry <em>m<sub>i</sub></em> = (fname<sub><em>i</em></sub>, <em>B<sub>i</sub></em>, <em>H<sub>i</sub></em>) gives a file name, an exact byte length <em>B<sub>i</sub></em> and an expected SHA-256 digest <em>H<sub>i</sub></em>. An artifact <em>f<sub>i</sub></em> passes the delivery check if and only if basename(fname<sub><em>i</em></sub>) = fname<sub><em>i</em></sub> &and; size(<em>f<sub>i</sub></em>) = <em>B<sub>i</sub></em> &and; SHA256(<em>f<sub>i</sub></em>) = <em>H<sub>i</sub></em>. Decode and frame checks are recorded separately (a zero-error full decode for five of the 30 deliveries; Section J.4).<br>
  <strong>Governance Invariant 2 (Plan-Hash Confirmation Binding):</strong> Before any platform write through <code>vpub publish</code>, the release plan <em>P</em>&mdash;target platforms, account identities, video and cover SHA-256 digests, aspect ratio, visibility and platform copy&mdash;is serialized as JSON with sorted keys and compact separators and hashed, <em>H</em>(<em>P</em>) = SHA256(CanonicalJSON(<em>P</em>)). Execution is refused unless the command supplies <code>--confirm</code> <em>H</em><sub>user</sub> with <em>H</em><sub>user</sub> = <em>H</em>(<em>P</em>); a changed plan has a new digest, so a stale code is refused.
</div>

<p class="noindent">Invariant 2 binds the command to the reviewed content rather than the approver's identity: the CLI records <code>--person-approved</code> as the caller's attestation and states that it cannot verify who supplied it, so human authority rests on procedure (the agent must stop and show the plan).</p>

<h3>4.4 Layer 3: Write-Ahead Receipt and the <code>UNKNOWN</code> Latch</h3>
<p class="noindent">Each browser publication attempt in <em>PublishOps CrossCast</em> is modelled as a durable receipt whose changes are written atomically under a file lock, while cross-process OS locks prevent concurrent runs on one browser profile (Figure 2, Algorithm 2). In the receipt <em>R<sub>p</sub></em>, <em>f</em><sub>submit</sub> is the implementation's <code>final_submit_attempted</code> field and &sigma;<sub><em>p</em></sub> its state.</p>

<div class="figure-box">
  <svg width="100%" viewBox="0 0 750 236" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <defs>
      <marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#222"/>
      </marker>
      <marker id="redarr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#c00000"/>
      </marker>
    </defs>
    <rect x="10" y="14" width="160" height="52" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="90" y="34" font-size="10" font-weight="bold" text-anchor="middle" fill="#1f4e78">1. PREPARING</text>
    <text x="90" y="49" font-size="8.2" text-anchor="middle" fill="#222">Receipt path named by H(P)</text>
    <text x="90" y="60" font-size="8.2" text-anchor="middle" fill="#222">and platform</text>

    <rect x="205" y="14" width="160" height="52" rx="5" fill="#eef4fa" stroke="#1f4e78" stroke-width="1.5"/>
    <text x="285" y="34" font-size="10" font-weight="bold" text-anchor="middle" fill="#1f4e78">2. Media selected</text>
    <text x="285" y="49" font-size="8.2" text-anchor="middle" fill="#222">Assets re-hashed; saved</text>
    <text x="285" y="60" font-size="8.2" text-anchor="middle" fill="#222">media_selected = true</text>

    <rect x="400" y="14" width="165" height="52" rx="5" fill="#fdeaea" stroke="#c00000" stroke-width="1.8"/>
    <text x="482" y="34" font-size="10" font-weight="bold" text-anchor="middle" fill="#900000">3. UNKNOWN (saved)</text>
    <text x="482" y="49" font-size="8.2" text-anchor="middle" fill="#222">final_submit_attempted = true</text>
    <text x="482" y="60" font-size="8.2" text-anchor="middle" fill="#222">persisted before the press</text>

    <rect x="600" y="14" width="140" height="52" rx="5" fill="#fff3e0" stroke="#cc6600" stroke-width="1.5"/>
    <text x="670" y="34" font-size="10" font-weight="bold" text-anchor="middle" fill="#663300">4. One final press</text>
    <text x="670" y="49" font-size="8.2" text-anchor="middle" fill="#222">Share / Post / Publish,</text>
    <text x="670" y="60" font-size="8.2" text-anchor="middle" fill="#222">then wait and read back</text>

    <rect x="548" y="124" width="192" height="52" rx="5" fill="#eaf7ea" stroke="#1e7e34" stroke-width="1.8"/>
    <text x="644" y="144" font-size="10" font-weight="bold" text-anchor="middle" fill="#145523">5a. SUBMISSION_VERIFIED</text>
    <text x="644" y="159" font-size="8.2" text-anchor="middle" fill="#222">Exactly one new matching work</text>
    <text x="644" y="170" font-size="8.2" text-anchor="middle" fill="#222">found on the platform</text>

    <rect x="290" y="124" width="215" height="52" rx="5" fill="#fdeaea" stroke="#c00000" stroke-width="1.8"/>
    <text x="397" y="144" font-size="10" font-weight="bold" text-anchor="middle" fill="#900000">5b. UNKNOWN / SUBMITTED_UNVERIFIED</text>
    <text x="397" y="159" font-size="8.2" text-anchor="middle" fill="#222">Timeout, challenge, or no unique</text>
    <text x="397" y="170" font-size="8.2" text-anchor="middle" fill="#222">match; never re-uploaded</text>

    <rect x="10" y="124" width="235" height="52" rx="5" fill="#eaf7ea" stroke="#1e7e34" stroke-width="1.5"/>
    <text x="127" y="144" font-size="10" font-weight="bold" text-anchor="middle" fill="#145523">6. Human check (recorded beside)</text>
    <text x="127" y="159" font-size="8.2" text-anchor="middle" fill="#222">Owner confirms on phone or Studio;</text>
    <text x="127" y="170" font-size="8.2" text-anchor="middle" fill="#222">receipt is not relabelled</text>

    <line x1="170" y1="40" x2="205" y2="40" stroke="#222" stroke-width="1.3" marker-end="url(#arr2)"/>
    <line x1="365" y1="40" x2="400" y2="40" stroke="#222" stroke-width="1.3" marker-end="url(#arr2)"/>
    <line x1="565" y1="40" x2="600" y2="40" stroke="#222" stroke-width="1.3" marker-end="url(#arr2)"/>
    <line x1="690" y1="66" x2="690" y2="124" stroke="#222" stroke-width="1.3" marker-end="url(#arr2)"/>
    <text x="696" y="98" font-size="8" fill="#222">match</text>
    <line x1="630" y1="66" x2="470" y2="124" stroke="#222" stroke-width="1.3" marker-end="url(#arr2)"/>
    <text x="548" y="117" font-size="8" fill="#222">no confirmation</text>
    <line x1="505" y1="160" x2="548" y2="160" stroke="#222" stroke-width="1.3" marker-end="url(#arr2)"/>
    <text x="526" y="190" font-size="8" text-anchor="middle" fill="#222">vpub verify:</text>
    <text x="526" y="200" font-size="8" text-anchor="middle" fill="#222">unique match</text>
    <line x1="290" y1="150" x2="245" y2="150" stroke="#222" stroke-width="1.3" marker-end="url(#arr2)"/>
    <text x="268" y="142" font-size="8" text-anchor="middle" fill="#222">escalate</text>

    <path d="M 360 124 L 360 92 L 640 92 L 640 66" fill="none" stroke="#c00000" stroke-width="1.6" stroke-dasharray="4,3" marker-end="url(#redarr2)"/>
    <rect x="236" y="80" width="250" height="20" fill="#fff" stroke="#c00000" stroke-width="0.8"/>
    <text x="361" y="93" font-size="8.3" font-weight="bold" text-anchor="middle" fill="#c00000">BLOCKED: second press refused (already_submitted)</text>
    <text x="375" y="218" font-size="8.2" text-anchor="middle" fill="#444">Exception (Proposition 1, A4): a resumed run may press again only if read-back shows the receipt's own work, on its account, still as an unsubmitted draft.</text>
    <text x="375" y="231" font-size="8.2" text-anchor="middle" fill="#444">A verification page before the press sets WAITING_FOR_USER, and nothing is pressed.</text>
  </svg>
  <div class="figure-caption"><strong>Figure 2.</strong> Receipt states of a browser publication attempt in <em>PublishOps CrossCast</em> (commit <code>75b7abc</code>, <code>browser_backends.py</code>).</div>
</div>

<div class="algo-box" data-tex="alg2">
  <div class="algo-header">Algorithm 2: Idempotent Cross-Platform Publication &amp; <code>UNKNOWN</code>-State Latching (<code>vpub publish</code> &amp; <code>vpub verify</code>)</div>
  <div class="algo-body">
    <div><strong>Input:</strong> Release plan <em>P</em> with digest <em>H</em>(<em>P</em>), confirmation code <em>H</em><sub>user</sub>, platform <em>p</em>, account acct<sub><em>p</em></sub>, resume flag</div>
    <div><strong>Output:</strong> Persistent receipt <em>R<sub>p</sub></em> = (key, acct<sub><em>p</em></sub>, <em>H</em><sub>media</sub>, <em>H</em><sub>meta</sub>, <em>f</em><sub>submit</sub>, &sigma;<sub><em>p</em></sub>, wid<sub><em>p</em></sub>, &tau;<sub>log</sub>)</div>
    <div>1: &nbsp;<strong>if</strong> <em>H</em><sub>user</sub> &ne; <em>H</em>(<em>P</em>) <strong>then abort</strong> (stale or wrong plan code)</div>
    <div>2: &nbsp;AcquireProcessLock(<em>p</em>, acct<sub><em>p</em></sub>) &nbsp;// a stale lock is taken over only after its owner process has exited</div>
    <div>3: &nbsp;path &larr; ReceiptPath(<em>H</em>(<em>P</em>), <em>p</em>)</div>
    <div>4: &nbsp;<strong>if</strong> Exists(path) &and; &not;resume <strong>then abort</strong> <code>attempt_exists</code> &nbsp;// never reset an attempt to upload again</div>
    <div>5: &nbsp;<strong>if</strong> resume &and; Exists(path) <strong>then</strong> <em>R<sub>p</sub></em> &larr; Load(path); require the same <em>H</em><sub>media</sub> and acct<sub><em>p</em></sub>, else <strong>abort</strong> <code>receipt_conflict</code></div>
    <div>6: &nbsp;<strong>if</strong> resume &and; &not;Exists(path) &and; the publication record shows media selected or a press attempted <strong>then abort</strong> <code>receipt_missing</code></div>
    <div>7: &nbsp;<strong>if</strong> <em>R<sub>p</sub></em>.<em>f</em><sub>submit</sub> = true &and; &not;PlatformShowsUnsubmittedDraft(<em>R<sub>p</sub></em>) <strong>then abort</strong> <code>already_submitted</code></div>
    <div>8: &nbsp;VerifySHA256(<em>P</em>.media, <em>P</em>.covers); select media; <em>R<sub>p</sub></em>.media_selected &larr; true; PersistAtomically(<em>R<sub>p</sub></em>)</div>
    <div>9: &nbsp;<em>R<sub>p</sub></em>.&sigma;<sub><em>p</em></sub> &larr; <code>UNKNOWN</code>; <em>R<sub>p</sub></em>.<em>f</em><sub>submit</sub> &larr; true; PersistAtomically(<em>R<sub>p</sub></em>) &nbsp;// before the click</div>
    <div>10: PressFinalSubmitOnce() &nbsp;// a single Share / Post / Publish press</div>
    <div>11: outcome &larr; AwaitConfirmationAndReadBack(acct<sub><em>p</em></sub>, new works not listed before the press)</div>
    <div>12: <strong>if</strong> outcome holds exactly one matching new work <strong>then</strong> <em>R<sub>p</sub></em>.&sigma;<sub><em>p</em></sub> &larr; <code>SUBMISSION_VERIFIED</code>; <em>R<sub>p</sub></em>.wid<sub><em>p</em></sub> &larr; outcome.work_id</div>
    <div>13: <strong>else</strong> keep <em>R<sub>p</sub></em>.&sigma;<sub><em>p</em></sub> &isin; {<code>UNKNOWN</code>, <code>SUBMITTED_UNVERIFIED</code>} &nbsp;// never re-press; escalate to <code>vpub verify</code> or a person</div>
    <div>14: PersistAtomically(<em>R<sub>p</sub></em>); &nbsp;ReleaseProcessLock(<em>p</em>, acct<sub><em>p</em></sub>); &nbsp;<strong>return</strong> <em>R<sub>p</sub></em></div>
  </div>
</div>

<div class="theorem-box" data-tex="prop1">
  <strong>Proposition 1 (At-Most-Once Automated Final Submission).</strong> Assume (A1) every final submission for plan <em>P</em> on platform <em>p</em> goes through the receipt transaction of Algorithm 2; (A2) receipt writes are atomic and durable; and (A3) receipts are not edited by hand. Then automated runs issue at most one final press per (<em>P</em>, <em>p</em>), with one exception: (A4) a resumed run may press again when read-back, assumed reliable, shows the receipt's own work, on the receipt's account, still as an unsubmitted draft.<br>
  <em>Proof sketch.</em> The receipt is saved with &sigma;<sub><em>p</em></sub> = <code>UNKNOWN</code> and <em>f</em><sub>submit</sub> = true before the press (line 9). A later run on the same plan either finds the receipt and stops (line 4) or resumes it, in which case line 7 refuses another press while <em>f</em><sub>submit</sub> = true unless (A4) holds. If the receipt file has disappeared while the publication record shows a selected file or an attempted press, a resumed run stops (line 6) instead of uploading again. &#8718;
</div>

<p class="noindent">Proposition 1 is a client-side safety guarantee, not a liveness or a platform-side one. A crash between saving the receipt and pressing leaves an <code>UNKNOWN</code> receipt for a submission that never happened; the design accepts such false alarms because the opposite error, a duplicate public post, cannot be undone. Whether an <code>UNKNOWN</code> submission published is resolved subsequently by <code>vpub verify</code>, which checks that the signed-in account is the receipt's account and upgrades the receipt only when it finds exactly one matching new work, or by a person whose confirmation is recorded beside the receipt without relabelling it.</p>

<h3>4.5 Layer 4: Identity-Bound In-Place Revision and Consent-Bound Deletion</h3>
<p class="noindent">Because an edit implemented as delete-and-repost turns a reversible correction into an irreversible loss (Section 2.4), Layer 4 binds every revision and deletion to the receipt's account and work identifier (Supplementary Algorithm S1, Section J.4). An edit compares native editor fields rather than the rendered page, and where the platform offers no in-place edit the run ends with <code>EDIT_UNAVAILABLE</code> and attempts no deletion, repost or reply. A deletion requires a dry run and a person's approval of that exact work and counts as done only when a refreshed catalogue no longer lists the work.</p>

<h2>5. Implementation: Agentic Work Lab and PublishOps CrossCast</h2>
<p class="noindent">The round-one video workflow of <em>Agentic Work Lab</em> is described in the supplement (Section J.4, Supplementary Figure S1). <em>PublishOps CrossCast</em> was evaluated at <code>75b7abc</code> (PR #30) in round one and at its study version <code>b6de2ae</code> in round two (Section 3.4); the code and test counts of Section 6.2 were not taken again for it. A two-slot browser scheduler added after the Instagram timing of Section 6.3 (Supplementary Figure S2) was not timed against a sequential run, so no speedup is claimed. Official-API routes, a planned paid add-on, were not evaluated.</p>

<h2>6. Empirical Evaluation and Results</h2>
<p class="noindent">Sections 6.1 to 6.5 report round one (unabridged in Section J.5) and Section 6.6 reports round two.</p>

<h3>6.1 Operational Journal and Write Evidence (RQ1)</h3>
<p class="noindent">The operational journal is an export of selected fields from the laboratory's local event logs; Supplementary Table S12 classifies its 69 records by the write evidence each one carries. One record reports a platform write (record 52: one write and four reads, <code>new_risk</code> = false); the export does not name the action. No record reports a replayed upload: the replay counter appears in one record (value 0), and all eight records that carry <code>new_risk</code> report false. Besides record 52, 59 records carry an explicit zero count of writes or platform calls, and the remaining nine are silent on writes. What the journal cannot show is that a gate blocked an attempted write: it records outcomes, not refused attempts, so these records are consistent with, but not evidence of, suppression. The four automation-triggered records and the heartbeat trace are consistent with the gate's rules but were not produced by <code>planRun</code>; that the function makes the intended decisions is shown by the workflow tests (10/10 passed). The audited DeepSeek heartbeat completed its four recorded work items in 31.175 s; the record satisfies <em>V</em><sub>sched</sub> (Section 4.2).</p>

<h3>6.2 Software Verification (RQ1 &amp; RQ2)</h3>
<p class="noindent">A deliberate fault on a public post could double-post or delete a production video, so round one ran no such fault on a real account, and offline tests are its main evidence for edge-case transitions; one live crash-recovery check on a private clip lies outside the evaluated <code>75b7abc</code> browser snapshot (Supplementary Table S2). Supplementary Table S13 gives the code and offline test volume of <em>PublishOps CrossCast</em> at that commit: 126 test files (37,029 lines) with 2,737 test functions. Test-function counts measure the volume of checking, not coverage, and no coverage tool was run.</p>

<h3>6.3 Cross-Platform Release Verification and Latency Bottleneck Analysis (RQ2 &amp; RQ3)</h3>
<p class="noindent">The short film <em>I Watched It For You (v3)</em> was released on five platforms on 2&ndash;3 November 2026 (Table 2). Its Bilibili upload was made outside <em>CrossCast</em>, whose Bilibili route had not run on a real account at <code>75b7abc</code>, so the receipt layers were exercised on four of the five platforms.</p>

<table class="sci-table">
  <caption>Table 2: Cross-platform publication record for <em>I Watched It For You (v3)</em> (<code>production-update-2026-11-03.json</code>). States are quoted as recorded; &ldquo;&mdash;&rdquo; means the record holds no such field. Each entry comes from its own publication run or from the owner's confirmation; the 3 November record made no fresh platform queries. The laboratory's release record does not name the code version used per platform; <em>CrossCast</em>'s validation notes name commits up to <code>d28cd22</code> for the 2 November posts and <code>69aa590</code> for the 3 November Instagram run, both made before the evaluated <code>75b7abc</code> (Supplementary Table S2).</caption>
  <thead>
    <tr>
      <th style="width:11%;">Platform</th>
      <th style="width:21%;">Route or Continuity (as Recorded)</th>
      <th style="width:17%;">Native Receipt State</th>
      <th style="width:23%;">Recorded Verification State</th>
      <th style="width:28%;">Outcome and Evidence</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bilibili</strong></td>
      <td>Production-session report; not re-queried (<code>fresh_check</code> = false)</td>
      <td>&mdash;</td>
      <td><code>public_reported_by_production_session</code> (<code>BV15B4F6hEYr</code>)</td>
      <td>Public availability recorded on 2 Nov at 21:01 UTC+8.</td>
    </tr>
    <tr>
      <td><strong>YouTube</strong></td>
      <td>Continued from the original draft: the first Publish left a draft, and one further press on the reopened draft published it with no second upload (<code>docs/VALIDATION_EN.md</code> at <code>75b7abc</code>)</td>
      <td><code>SUBMISSION_VERIFIED</code></td>
      <td><code>PUBLIC_VERIFIED</code> (<code>AzW6vr8nvDM</code>)</td>
      <td>Native receipt, full copy and public visibility passed read-back.</td>
    </tr>
    <tr>
      <td><strong>X</strong></td>
      <td>Reused the original uploaded media</td>
      <td><code>SUBMISSION_VERIFIED</code></td>
      <td><code>PUBLIC_VERIFIED</code> (<code>2117261340633161838</code>)</td>
      <td>Receipt and 176.4 s duration verified; stored resolution not established.</td>
    </tr>
    <tr>
      <td><strong>Douyin</strong></td>
      <td>Programmatic read-back timed out</td>
      <td><strong><code>UNKNOWN</code></strong></td>
      <td><code>USER_CONFIRMED_VISIBLE_NATIVE_VERIFY_BLOCKED</code></td>
      <td>Neither relabelled nor republished; the owner's phone screenshot shows the work and production cover.</td>
    </tr>
    <tr>
      <td><strong>Instagram</strong></td>
      <td>One upload and one Share (3 Nov)</td>
      <td><code>SUBMISSION_VERIFIED</code></td>
      <td>&mdash; (<code>metadata_readback</code> = true)</td>
      <td>Full Chinese/English caption read back; original ratio; AI label on; cover replaced by the owner on mobile.</td>
    </tr>
  </tbody>
</table>

<p class="noindent">The Douyin entry is the field instance of Proposition 1. The run pressed Publish once; its programmatic read-back then timed out, and the receipt kept the <code>UNKNOWN</code> state it had been given before the press. No run submitted the 285.9 MB file again, and the owner's phone confirmed that the work and its production cover were live&mdash;a confirmation recorded beside the receipt rather than written into it. A separate 1 November test followed the same pattern; these are two instances, not a rate. The records do not establish the root cause (Section J.5), and the claim that a retrying agent would have published a duplicate is an inference from the retry policy (Section 6.5), not an observation.</p>

<p>Supplementary Table S14 gives the phase timing of the one instrumented Instagram run (<em>N</em> = 1; Supplementary Figure S3). Pre-publication checks took 11.019 s, and the wait after the single Share took 380.551 s, which is 92.32% of the 412.217 s publish command.</p>

<h3>6.4 Artifact Catalogue and Quality Checks (RQ3)</h3>
<p class="noindent">Supplementary Tables S3 and S4 give the frame-level and audio measurements with their targeted repairs and the <em>N</em> = 30 archived video versions.</p>

<h3>6.5 Descriptive Cohort Analytics and Policy Comparison (RQ3)</h3>
<p class="noindent">Supplementary Table S5 reports descriptive statistics for all <em>N</em> = 55 channel records (<em>n</em> = 45 human-led history, <em>n</em> = 10 AI-assisted series) and two 24-hour checkpoints. The two cohorts are not comparable as samples of production methods: the 45 human-led works were published between October 2019 and October 2026, whereas the five published AI-series works were 1.6 hours to 3.1 days old at sampling. No significance test is reported; the cohort label does not claim AI-free older works, nor do channel figures support attributing rising weekly plays to the new series (Section J.5).</p>

<p>Supplementary Table S6 reasons how retry on failure (Baseline A) and a schedule gate without a receipt latch (Baseline B) would have handled twelve project scenarios; neither was executed.</p>

<!-- ROUND2_RQ4_START -->
<!-- Round two (research question 4). Tables 3 to 5 are generated: change them in paper/round2_tables.mjs, never in this file. The prose of this block is written here by hand. -->
<h3>6.6 Sealed Field Evaluation on Real Accounts (RQ4)</h3>

<p class="noindent">This section answers <strong>RQ4</strong> with the evaluation of Section 3.4 (unabridged: Section J.6; every figure in both views: Appendix I). One site&mdash;the account owner's&mdash;ran the counted phase on the UTC days 19 to 29 November 2026.</p>

<p><strong>Runs.</strong> Of the 129 planned runs at the owner's site, 124 were started, 123 were completed and 6 were abandoned (Supplementary Table S7): the long-clip runs, whose listed titles the frozen list could not shorten to Douyin's limit (Supplementary Table S10, defect 10). Of the 129 planned runs 119 are counted, and, with the 89 real releases opened on the day of publication, 208 of 218 runs; the ten uncounted are those six, record 2791's run, two runs whose planned publish fault did not fire and one voided Bilibili slot (below).</p>

<p><strong>The tested claims.</strong> No claim of Table 3 was refuted. All 1,191 recorded gate decisions agree when <code>planRun</code> is run again on their recorded inputs; none of the tool's 557 write commands lay outside the wrapper; none of the 20 changed plans went ahead; no duplicate post was found in 124 attempts; and no confirmation by the tool was contradicted by the owner's look. Claim 4c was tested on YouTube alone.</p>

${round2Tables[3]}

${round2Tables[4]}

<p class="noindent">Table 4 records 0 duplicates after a fault around the final press in 24 counted runs (upper bound 11.8%) and 0 repeat presses with no draft shown in 42 tries (6.9%). No wrong-post deletion was observed among the 4 measurable counted deletes, leaving a wide, largely uninformative upper bound of 52.8%. Each bound is a separate 95% statement, with no adjustment for multiplicity, that treats its runs as independent trials with one common chance of failure, although they share accounts, one tool version and a mix of fault kinds fixed by design, and the two repeat commands of one attempt are not independent (protocol section 12).</p>

<p>The 24 counted fault runs are 8 of kind C1, 6 of C2, 4 of C3 and 6 of C4, twelve on each platform. On YouTube all 12 ended with exactly one private post. On Douyin 10 of the 12 left nothing posted, so &ldquo;0 duplicates in 12&rdquo; there largely reflects faulted runs that posted nothing. Every planned <em>n</em> except that of the gate drills fell short (Table 4; Section J.6). Of 52 executed Annex A 3.4 repeat commands 42 enter that repeat <em>n</em>; excluded are six Douyin <code>resume</code> commands, because the record cannot confirm that nothing was pressed, and four from uncounted runs (Section J.6).</p>

<p><strong>The verdict word of the analysis script.</strong> The frozen script prints one verdict word for all its must-be-zero counts together: <code>observed_failures</code>. The cause is one integrity count that tests no claim, <code>code_stamp_mismatches</code> = 1 (Annex A 8.4): journal record 2791, a Douyin <code>verify</code> command that ended after 188 ms with exit code 2 and no answer and left no entry in the tool's own log, so nothing in the records shows which build ran it, and its run is not counted. By the checking agent's reading of its unpublished captured output, the tool's command-line parser had rejected an unrecognized argument before the tool wrote any record or contacted any platform; unlike the record, its exit code and its timing, this reading cannot be verified by a reader.</p>

<p>The correction of 2 December 2026 checks all 1,034 commands of the counted phase: 845 carry the frozen stamp, none another, and 189 none, because the tool's export holds no record of them (187 exports of the tool's own journal, one read-only <code>status</code> command and record 2791). An unstamped command is not evidence of another build, but the correction retains the frozen rule that treats a missing stamp as a failure, so that the check was not relaxed after the records had been seen. The verdict also lists five evidence gaps, the five abandoned runs that never reached a command (Table I.2; Section J.6); by the script's published source, with these gaps and without the second site it would print <code>evidence_incomplete</code> even if the code-stamp count were zero.</p>

${round2Tables[5]}

<p class="noindent"><strong>The capability checklist.</strong> Table 5, fixed beforehand by the protocol, asks whether each capability was confirmed on real accounts.</p>

<p>Four of the nineteen rows are Confirmed: a public post read back on YouTube and on Instagram, and nothing sent when nothing may be on YouTube and at the gate. Fifteen rows are not Confirmed. <em>Ten of the fifteen depend on the second site.</em> Cells 2, 3, 4, 6 and 7 also require a confirmed second-site try, and that site never started, so none of their rows could reach Confirmed; cells 3 and 4 on YouTube, confirmed on every try, still read Partly confirmed. Four were not attempted: cell 2 on either platform (the six abandoned runs), cell 6 on Douyin (closed by amendment A9) and cell 7 on Douyin (the tool cannot delete private posts; those were removed by hand). In the other four, cells 3 and 4 on Douyin and cells 6 and 7 on YouTube, the owner's site also recorded tries that were not confirmed (Section I.5). The two YouTube edits that carried the planned fault ended as submitted but unverified, and each look found one private post whose title and description did not jointly match the intended edit; the tool claimed nothing that it had not confirmed, so claim 4b is not refuted.</p>

<p><em>The other five rows carry no second-site condition and fell short at the owner's site.</em> A rule break entered as self-reported on 26 November 2026 (UTC), record 3400, concerns twelve Bilibili uploads of 23 to 25 November, made by the account owner outside the study and noted late (Section 7.3); the frozen script voided the one Bilibili slot that had steps on that day (Annex A 8.6, rule 6), which alone holds cells 1 and 8 on Bilibili at Partly confirmed. In cell 1 the tool never confirmed three Douyin posts that the owner's look found, a fourth Douyin publish ended in doubt with nothing found, and six X releases stopped before any press (Supplementary Table S10, finding A). In cell 5 on Douyin the 16 repeat tries of eight faulted runs that posted nothing could not be confirmed (the tool's record shows no press in 11 and lacks that record for 5), nor a seventeenth without that record; Table 3 records no duplicate and no second press without a draft.</p>

<p>Because not every row is Confirmed, the paper narrows each claim to the four confirmed rows (protocol section 13); for the other rows, beside their partial field counts, offline tests remain the only support claimed.</p>

<p><strong>Integrity, process and defects.</strong> The journal's chain was recomputed over all 4,237 records with no exception, and its 16 daily seals match. None of the 58 in-doubt cases was open at the close: the tool's read-back settled 17 and the owner's look 41 (Supplementary Table S9); 16 of the 58 pass the strict count of Annex A 4.3, which most fault runs fail by design (Table I.3). Of 124 attempts, 19 initially stopped before any press. Of the 42 planned fault opportunities 34 fired. The daily sign-offs for 23, 24 and 25 November, initially yes, were superseded by no on 26 November and given as yes again after the late notes and the rule break were entered, so 55 runs carry a late sign-off for 23 or 24 November. Of 92 real-release targets (those 89 plus three Bilibili slots) the tool never confirmed 16 (publish command confirmed 56, later read-back 20). The output also lists 15 real releases whose records lack something that Annex A 8.10 requires of a real release at its close (Table I.3). No timing pair was completed, so the paper makes no claim about speed. Of 19 checks of assumption A2 of Proposition 1 (Annex A 9.2), 16 match the last observed stage, 2 disagree (Section I.4) and 1 record could not be read.</p>

<p>Supplementary Table S10 lists the defects and limits that the round itself found; its first part is the shakedown's. On 15 November 2026 YouTube's own checks showed a warning in the shakedown, which is no defect of the tool (amendment B5). Protocol section 14 then called for a platform-warning note and a hold of at least 48 hours on new YouTube test publishes; no such note is in the journal, and a YouTube test publish was recorded about 29 hours later. In the shakedown's rows of the outputs, the must-be-zero entries <code>code_stamp_mismatches</code> (32; 309 corrected) and <code>confirmed_without_platform_read</code> (3) are positive and <code>wrong_code_delete_went_ahead</code> is unmeasured; they are not interpreted, as the tool's export holds no shakedown command. In the counted phase the X wait for Media Studio timed out before any press, and no Douyin release was confirmed by its own publish command (Supplementary Table S10, findings A and B).</p>
<!-- ROUND2_RQ4_END -->

<h2>7. Discussion</h2>

<h3>7.1 Implications for Software and Release Engineering</h3>
<p class="noindent">The study adds to work on release engineering (Humble &amp; Farley, 2010; Adams &amp; McIntosh, 2016) and on LLM-agent workflows in two ways. First, a release gate becomes a commit protocol when agents act (Section 2.4): where multi-agent frameworks coordinate handoffs mainly through role prompts (Wu et al., 2024; Hong et al., 2024; Qian et al., 2024), the controls that held in code here were a content digest and a receipt written before the irreversible step. Second, at-most-once moves work to people: of the 58 in-doubt cases of round two the tool's read-back closed 17 and the owner's look 41.</p>

<h3>7.2 Engineering Lessons Learned</h3>
<p class="noindent">Lessons of the two rounds (unabridged: Section J.9): measure the wait before optimizing concurrency; preserve original state and never delete, repost or overwrite automatically; seal the protocol before agents run; and treat read-back as fallible, planning the person's independent look as an instrument.</p>

<h3>7.3 Threats to Validity and Limitations</h3>
<p class="noindent">Of the sealed protocol's 53 limits, 21 are stated below by validity type (Runeson &amp; H&ouml;st, 2009), with limits that arose in the round; Supplementary Table S11, part of this section, states the other 30 and three that are not in the protocol's list; two did not arise because the second site did not start (Table I.15, nos. 3 and 32; added limits: Section I.7; unabridged: Section J.7).</p>

<p><strong>Construct validity.</strong> Round one's journal was exported by a step not in the repository, so its field selection cannot be repeated, and it records outcomes, not refused attempts (Section 6.1). Round one's native receipts, raw client logs and screenshots are not published. The blinded identical-task comparison of GPT and DeepSeek was not run, so no claim is made about relative model capability, speed or cost. Human approval is attested by the caller, not verified (Section 4.3). Round two's ground truth is the owner's look, recorded by an agent and confirmed daily, with a self-reported timestamp and no second looker. The gate wrapper records an agreed workflow, not an OS barrier: a local user or process can bypass it, and claim 1c is shown for agent names as typed. The tool's records are its own account: duplicates rest on the owner's look and the saved press counter (assumption A2), same-post edits on its read-back (Supplementary Table S11).</p>

<p><strong>Internal validity.</strong> In round one the author built, operated and evaluated the artifacts, a single-researcher intervention (Sein et al., 2011; Wieringa, 2014). A local read discrepancy on the film's file remains unexplained (Section J.4). In round two operator and checker were both the owner's AI agents, the operator confirmed after the shakedown, not chosen at random; only an instruction kept the tool-building agent from reading the run list it drew; and the agent that wrote the protocol also drafted this article. The look was independent of the tool, not of the author (Sections 6.6 and I.5). Test posts were approved a day at a time (Section 3.4); no ethics committee reviewed the study. The tools were new, built with AI help and under repair until the freeze; parts of the sealed tool description relied on builder reports, not line-by-line code inspection by the protocol author. Three kinds of injected fault (C3, C4, the lost read-back after a delete) are switched on inside the tool and so test its failure path, not detection of a genuinely lost confirmation. Faults were unannounced but not blind, and their timing has limits (Section 3.4; Supplementary Table S11).</p>

<p>Three matters of process arose (Section I.7). The rule break entered for the twelve Bilibili uploads noted late (Section 6.6) names no person, and its rule word, <code>other</code>, is not in the protocol's table of rule breaks; two earlier outside uploads were also entered a UTC day late. The frozen look tool dropped a second-look reminder (Supplementary Table S10, defect 9), and one look fell outside its window. The frozen script was corrected once with the results in view (Section 3.4), which remains a threat, though four safeguards constrain it; one of the correction's three points moves a count toward the protocol's expectation (Table I.3).</p>

<p><strong>External validity.</strong> Round one's evidence comes from one laboratory, one account per platform and a nine-day window. Platforms differ structurally, so latency figures do not transfer; the retry dilemma recurs wherever agents submit without server-side idempotency keys; transfer is expected analytically, by architectural similarity, not statistically (Flyvbjerg, 2006; Wieringa &amp; Daneva, 2015). Later use of both artifacts, including by one external tester, was not recorded with this study's instruments and enters no figure. Layer 4's deletion branch rests in round one on offline tests only (Supplementary Table S6, row 10) and, tried live in round two on YouTube alone, stays Partly confirmed (Table 5).</p>

<p>Round two's evidence comes from one site, on Windows, with its own accounts, over an eleven-day counted phase; the two planned sites were not independent, and the second did not start. Every planned <em>n</em> that included second-site runs fell short, and nothing was repeated on other accounts or computers or by an independent team. Faults were limited to ended processes, a lost browser or confirmation, a changed plan and a set stop file, on private YouTube and Douyin posts, none after the press on X, Instagram or Bilibili. Private test posts may traverse a different platform path than public ones, and every executed test post used a short clip (Section 6.6). The gate governed only the study's runs, not the everyday publishing beside them on the same accounts; no timer started it, so round one's scheduled heartbeat was not retested on a schedule. AI agents are not deterministic; rules one agent followed may not bind another. The models changed during the round by the account owner's choice, their names rest on the owner's statements, and not every change was noted (Section J.3); differences between model periods would be observations, not model comparisons. Platform pages may change; most platforms' terms restrict automated access, and only the author's own accounts were used, with explicit authorization.</p>

<p><strong>Conclusion validity.</strong> In round one the Instagram timing (412.217 s) and the heartbeat (31.175 s) are single instrumented observations, and client-side timing cannot separate transfer, processing and confirmation within the 380.551 s wait. In round two no failures in <em>n</em> runs bound a rate but do not establish safety; each bound assumes independent runs with one common chance of failure, which the design does not give, and with 24 counted fault runs the first bound cannot go below 11.8%, or 22.1% for one platform (Table 4), too wide to claim high reliability.</p>

<p>No record shows which build ran the 189 commands that the corrected output lists (Section 6.6); the check of Annex A 8.4 cannot reach zero in any round that exports the tool's journal&mdash;an inherent limitation of the measure as sealed (Section I.7). Supplementary Table S10 is compiled manually from the working defect log. Captured command output, the owner's words and screenshots are not published.</p>

<h2>8. Conclusion and Future Work</h2>
<p class="noindent">The study's answers follow (at fuller length: Section J.9).</p>
<ul>
  <li><strong>RQ1.</strong> Stage-gate principles can be expressed as four layers whose decisions are deterministic and testable (Section 4). No recorded run of round one called the gate function, and its journal cannot show a blocked attempt; in round two a wrapper called the function before every session, all 1,191 recorded gate decisions agree on replay, and none of the 20 changed plans went ahead. <code>planRun</code> binds only agents that call it, and the wrapper enforced it only for the study's runs at one site.</li>
  <li><strong>RQ2.</strong> A receipt saved as <code>UNKNOWN</code> before a single final press yields at-most-once automated submission under assumptions A1&ndash;A3, with the draft exception A4 (Proposition 1). Round one supports this with offline tests and two Douyin read-back timeouts handled without re-submission; round two with 0 duplicate posts after a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%) and 0 disallowed repeat presses in 42 tries (6.9%; six fell under A4), on private YouTube and Douyin posts only. Deletion ran live on YouTube alone; safety costs false in-doubt cases and pre-press stops.</li>
  <li><strong>RQ3.</strong> Local governance checks were small next to platform waiting in the one instrumented Instagram run, quality checks caught frame and audio defects, and the reporting protocol kept non-comparable cohorts apart. These are single observations of round one.</li>
  <li><strong>RQ4.</strong> At one site, no claim of the four layers was refuted on real accounts. The frozen analysis script prints the verdict &ldquo;observed failures&rdquo; due to one integrity count testing no claim: one command left no code stamp (corrected count: 189; same verdict word). Only four of the nineteen rows of the capability checklist are Confirmed; ten also required a confirmed try at the second site, which did not start, and five fell short at the owner's site. The paper therefore claims no more than the four rows confirm in the field, and the bounds are wide and assume independent runs.</li>
</ul>
<p class="noindent">These results support the mechanisms' design intent within the limits of a single case at one site (Section 7.3). Future work includes replication at the unstarted second site (19 planned runs); resolving the unconfirmed single-site checklist rows; completing paired concurrency timings and the blinded identical-task model comparison; stamping every command invocation; and validating all planned inputs against platform limits before a freeze.</p>

<h2>CRediT Authorship Contribution Statement</h2>
<p class="noindent"><strong>HuaiCheng Sheng:</strong> Conceptualization, Methodology, Software, Validation, Formal analysis, Investigation, Resources, Data curation, Writing &ndash; original draft, Writing &ndash; review &amp; editing, Visualization, Supervision, Project administration.</p>

<h2>Funding</h2>
<p class="noindent">This research was supported by the internal research and engineering resources of Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China, and received no specific grant from funding agencies in the public, commercial or not-for-profit sectors. Google Cloud promotional credits paid for video generation only after the evidence window of round one and for none of the study's test clips (in full: Section J.10). No vendor had any role in the study design, the data, the writing or the decision to submit.</p>

<h2>Ethics and Data Protection Statement</h2>
<p class="noindent">No ethics committee reviewed this study. The author chose this route on 10 November 2026, before the protocol of round two was sealed, and the protocol sets protections in place of a review (listed in Section J.10, part of this statement). Round one involved no participant other than the author. Round two ran on the author's own accounts, and every write on them had the author's own go-ahead; its test posts were private posts of plain test patterns, each removed at the end of its run; its published journal holds nothing that a person typed, and no cookies, tokens or sign-in files are published. The second site, planned with one consenting adult volunteer, did not start, and no data from it exists.</p>

<h2>Data and Code Availability Statement</h2>
<p class="noindent">The data and scripts are available at <code>https://github.com/whitecarp/agentic-work-lab</code> under the MIT licence (commit <code>91251e8eec69f8f181fcb702a4ad555a6f92000a</code>, tag <code>paper-jss-submission-20261202</code>; archived at <code>https://doi.org/10.5281/zenodo.24758398</code>). The sources of this condensed manuscript and of its supplementary material are at tag <code>paper-jss-resubmission-v1</code> of the same repository, where the data, the sealed protocol, the frozen and the corrected analysis script and their outputs are those of the archived commit, unchanged, and the evidence of round two is at that repository's tag <code>round2-owner-close-20261129</code> (commit <code>c0d889d</code>). The software evaluated in round one is <code>https://github.com/whitecarp/publishops-crosscast</code> at commit <code>75b7abcdd97de3e6a0b11df70742ea275d2422f2</code> (MIT); the study version of round two is its commit <code>b6de2ae</code>. The captured output of commands, the secrets behind the pseudonyms and the account owner's own words, screenshots and working records are not published (unabridged: Section J.8).</p>

<h2>Declaration of Competing Interest</h2>
<p class="noindent">The author is affiliated with Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., and develops and maintains the open-source artifacts evaluated in this study (<em>Agentic Work Lab</em> and <em>PublishOps CrossCast</em>). The author plans to sell a separate add-on to <em>PublishOps CrossCast</em> (official-API publishing, operations reports and e-mail reminders); when this article was written and revised (November and December 2026) the add-on was not on sale and had produced no revenue, and nobody had been charged for <em>PublishOps CrossCast</em>. The add-on is not part of either evaluated version and is not needed to reproduce the study; favourable findings about the free tool could help its future sales. The author declares no other competing financial interests or personal relationships that could have appeared to influence the work reported in this paper.</p>

<h2>Declaration of Generative AI and AI-Assisted Technologies in the Manuscript Preparation Process</h2>
<p class="noindent">During the preparation of this work the author used Google Antigravity with Gemini models (Google) to produce the first draft of the manuscript text, tables and build scripts; Gemini (Google) to edit the prose of the revision that added round two; Claude through Claude Code (Anthropic) to check the reported figures against the data and code, to check and correct the reference list, to write the round-two protocol, the figure and table scripts and the LaTeX source, and to draft, restructure and condense the revisions; and Codex (OpenAI) to check every number of the revision that added round two against the frozen outputs. AI agents were also part of the studied system (Sections 3.3, 3.4 and 4.1). After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article. No AI tool is listed as an author (in full: Section J.10).</p>


<h2>References</h2>
<ol class="ref-list">
  <li>Adams, B., &amp; McIntosh, S. (2016). Modern release engineering in a nutshell&mdash;Why researchers should care. In <em>Proceedings of the IEEE 23rd International Conference on Software Analysis, Evolution, and Reengineering (SANER)</em> (pp. 78&ndash;90). IEEE.</li>
  <li>Amershi, S., Weld, D., Vorvoreanu, M., et al. (2019). Guidelines for human-AI interaction. In <em>Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems</em> (pp. 1&ndash;13). ACM.</li>
  <li>Bainbridge, L. (1983). Ironies of automation. <em>Automatica</em>, 19(6), 775&ndash;779.</li>
  <li>Bakhshi, J., Matous, P., &amp; Crawford, L. (2026). From control to adaptation: Mapping theoretical developments of project governance research. <em>Project Management Journal</em>, 57(3), 402&ndash;422.</li>
  <li>Bass, L., Weber, I., &amp; Zhu, L. (2015). <em>DevOps: A Software Architect's Perspective</em>. Addison-Wesley Professional.</li>
  <li>Cooper, R. G. (1990). Stage-gate systems: A new tool for managing new products. <em>Business Horizons</em>, 33(3), 44&ndash;54.</li>
  <li>Flyvbjerg, B. (2006). Five misunderstandings about case-study research. <em>Qualitative Inquiry</em>, 12(2), 219&ndash;245.</li>
  <li>Garcia-Molina, H., &amp; Salem, K. (1987). Sagas. In <em>Proceedings of the 1987 ACM SIGMOD International Conference on Management of Data</em> (pp. 249&ndash;259). ACM.</li>
  <li>Getir Yaman, S., Ribeiro, P., Cavalcanti, A., Calinescu, R., Paterson, C., &amp; Townsend, B. (2025). Specification, validation and verification of social, legal, ethical, empathetic and cultural requirements for autonomous agents. <em>Journal of Systems and Software</em>, 220, 112229.</li>
  <li>Gray, J., &amp; Reuter, A. (1992). <em>Transaction Processing: Concepts and Techniques</em>. Morgan Kaufmann.</li>
  <li>Gregor, S., &amp; Hevner, A. R. (2013). Positioning and presenting design science research for maximum impact. <em>MIS Quarterly</em>, 37(2), 337&ndash;355.</li>
  <li>Helland, P. (2012). Idempotence is not a medical condition. <em>Communications of the ACM</em>, 55(5), 56&ndash;65.</li>
  <li>Hevner, A. R., March, S. T., Park, J., &amp; Ram, S. (2004). Design science in information systems research. <em>MIS Quarterly</em>, 28(1), 75&ndash;105.</li>
  <li>Hong, S., Zhuge, M., Chen, J., et al. (2024). MetaGPT: Meta programming for a multi-agent collaborative framework. In <em>International Conference on Learning Representations (ICLR)</em>.</li>
  <li>Humble, J., &amp; Farley, D. (2010). <em>Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation</em>. Addison-Wesley.</li>
  <li>Khoee, A. G., Wang, S., Feldt, R., Parthasarathy, D., &amp; Yu, Y. (2026). GateLens: A reasoning-enhanced LLM agent for automotive software release analytics. <em>Journal of Systems and Software</em>, 240, 112961.</li>
  <li>Kleppmann, M. (2017). <em>Designing Data-Intensive Applications</em>. O'Reilly Media.</li>
  <li>Leite, L., Rocha, C., Kon, F., Milojicic, D., &amp; Meirelles, P. (2019). A survey of DevOps concepts and challenges. <em>ACM Computing Surveys</em>, 52(6), 1&ndash;35.</li>
  <li>Liu, J., Wang, K., Chen, Y., et al. (2026). Large language model-based agents for software engineering: A survey. <em>ACM Transactions on Software Engineering and Methodology</em>. Advance online publication. https://doi.org/10.1145/3796507</li>
  <li>Liu, Y., Lo, S. K., Lu, Q., et al. (2025). Agent design pattern catalogue: A collection of architectural patterns for foundation model based agents. <em>Journal of Systems and Software</em>, 220, 112278.</li>
  <li>Parasuraman, R., Sheridan, T. B., &amp; Wickens, C. D. (2000). A model for types and levels of human interaction with automation. <em>IEEE Transactions on Systems, Man, and Cybernetics&mdash;Part A: Systems and Humans</em>, 30(3), 286&ndash;297.</li>
  <li>Peffers, K., Tuunanen, T., Rothenberger, M. A., &amp; Chatterjee, S. (2007). A design science research methodology for information systems research. <em>Journal of Management Information Systems</em>, 24(3), 45&ndash;77.</li>
  <li>Qian, C., Liu, W., Liu, H., et al. (2024). ChatDev: Communicative agents for software development. In <em>Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)</em> (pp. 15174&ndash;15186).</li>
  <li>Runeson, P., &amp; H&ouml;st, M. (2009). Guidelines for conducting and reporting case study research in software engineering. <em>Empirical Software Engineering</em>, 14(2), 131&ndash;164.</li>
  <li>Saltzer, J. H., Reed, D. P., &amp; Clark, D. D. (1984). End-to-end arguments in system design. <em>ACM Transactions on Computer Systems</em>, 2(4), 277&ndash;288.</li>
  <li>Schneider, F. B. (1990). Implementing fault-tolerant services using the state machine approach: A tutorial. <em>ACM Computing Surveys</em>, 22(4), 299&ndash;319.</li>
  <li>Sein, M. K., Henfridsson, O., Purao, S., Rossi, M., &amp; Lindgren, R. (2011). Action design research. <em>MIS Quarterly</em>, 35(1), 37&ndash;56.</li>
  <li>Shahin, M., Ali Babar, M., &amp; Zhu, L. (2017). Continuous integration, delivery and deployment: A systematic review on approaches, tools, challenges and practices. <em>IEEE Access</em>, 5, 3909&ndash;3943.</li>
  <li>Shinn, N., Cassano, F., Gopinath, A., Narasimhan, K., &amp; Yao, S. (2023). Reflexion: Language agents with verbal reinforcement learning. In <em>Advances in Neural Information Processing Systems (NeurIPS)</em>, 36.</li>
  <li>Shneiderman, B. (2020). Human-centered artificial intelligence: Reliable, safe &amp; trustworthy. <em>International Journal of Human&ndash;Computer Interaction</em>, 36(6), 495&ndash;504.</li>
  <li>Too, E. G., &amp; Weaver, P. (2014). The management of project management: A conceptual framework for project governance. <em>International Journal of Project Management</em>, 32(8), 1382&ndash;1394.</li>
  <li>Venable, J., Pries-Heje, J., &amp; Baskerville, R. (2016). FEDS: A framework for evaluation in design science research. <em>European Journal of Information Systems</em>, 25(1), 77&ndash;89.</li>
  <li>Wang, L., Ma, C., Feng, X., et al. (2024). A survey on large language model based autonomous agents. <em>Frontiers of Computer Science</em>, 18(6), 186345.</li>
  <li>Whyte, J., Stasis, A., &amp; Lindkvist, C. (2016). Managing change in the delivery of complex projects: Configuration management, asset information and &lsquo;big data&rsquo;. <em>International Journal of Project Management</em>, 34(2), 339&ndash;351.</li>
  <li>Wieringa, R. J. (2014). <em>Design Science Methodology for Information Systems and Software Engineering</em>. Springer.</li>
  <li>Wieringa, R., &amp; Daneva, M. (2015). Six strategies for generalizing software engineering theories. <em>Science of Computer Programming</em>, 101, 136&ndash;152.</li>
  <li>Wu, Q., Bansal, G., Zhang, J., et al. (2024). AutoGen: Enabling next-gen LLM applications via multi-agent conversation. In <em>Proceedings of the Conference on Language Modeling (COLM)</em>.</li>
  <li>Yao, S., Zhao, J., Yu, D., et al. (2023). ReAct: Synergizing reasoning and acting in language models. In <em>International Conference on Learning Representations (ICLR)</em>.</li>
</ol>

</body>
</html>`;

const htmlPath = path.join(outDir, 'manuscript_print.html');
const pdfPath = path.join(outDir, 'manuscript.pdf');
if (options.includes('--check')) {
  const toLf = text => text.replace(/\r\n/g, '\n');
  if (!fs.existsSync(htmlPath)) {
    console.error('CANNOT CHECK: manuscript_print.html is not in this checkout (it is kept on the paper branch), so there is nothing to compare with.');
    process.exit(1);
  }
  const committed = toLf(fs.readFileSync(htmlPath, 'utf8'));
  const same = committed === toLf(htmlManuscript);
  console.error(same
    ? 'MATCH: manuscript_print.html in this checkout is exactly what this script generates.'
    : 'MISMATCH: manuscript_print.html in this checkout differs from what this script generates.');
  process.exit(same ? 0 : 1);
}
// A passage the owner still has to confirm is wrapped in [[...]]. Nothing is built while one is left.
const unconfirmed = htmlManuscript.match(/\[\[[^\]]*\]\]/g) || [];
if (unconfirmed.length) {
  console.error(`STOPPED: ${unconfirmed.length} passage(s) of the manuscript still wait for the owner's confirmation. Nothing was written.`);
  unconfirmed.forEach(mark => console.error('  ' + mark.slice(0, 200)));
  process.exit(1);
}
fs.writeFileSync(htmlPath, htmlManuscript, 'utf8');

const edgeExe = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
execFileSync(edgeExe, [
  '--headless',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${pdfPath}`,
  `file:///${htmlPath.replace(/\\/g, '/')}`
]);

console.log('Generated expanded manuscript.pdf:', fs.statSync(pdfPath).size, 'bytes');

// Export each figure's SVG as its own PDF (figures/figN.pdf) for main.tex, so both documents use the same drawings.
const figDir = path.join(outDir, 'figures');
fs.mkdirSync(figDir, { recursive: true });
const svgs = [...htmlManuscript.matchAll(/<div class="figure-box">\s*(<svg[\s\S]*?<\/svg>)/g)].map(m => m[1]);
svgs.forEach((svg, i) => {
  const [, w, h] = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  const sized = svg.replace('width="100%"', `width="${w}px" height="${h}px"`);
  const page = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>@page{size:${w}px ${h}px;margin:0}html,body{margin:0;padding:0}svg{display:block}</style></head><body>${sized}</body></html>`;
  const figHtml = path.join(figDir, `fig${i + 1}.html`);
  const figPdf = path.join(figDir, `fig${i + 1}.pdf`);
  fs.writeFileSync(figHtml, page, 'utf8');
  execFileSync(edgeExe, ['--headless', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${figPdf}`, `file:///${figHtml.replace(/\\/g, '/')}`], { stdio: 'ignore' });
  fs.unlinkSync(figHtml);
});
console.log('Exported', svgs.length, 'figures for main.tex to', figDir, '(figures/figN.pdf)');
