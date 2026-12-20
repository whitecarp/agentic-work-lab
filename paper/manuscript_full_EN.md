# Governing Human–Artificial Intelligence Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations

   *Anonymized for double-blind peer review (author identity, institutional affiliation, ORCID and public repository URLs are provided on the separate Title Page)*

   Abstract
  Tool-using Large Language Model (LLM) agents increasingly invoke external web platforms without undo or server-side idempotency keys, where retrying an unconfirmed submission can publish twice. The contribution in artificial intelligence (AI) is a four-layer client-side commit architecture governing multi-agent execution across non-idempotent boundaries: a deterministic admission gate (`planRun`), 256-bit Secure Hash Algorithm (SHA-256) plan-and-media digest binding, a write-ahead receipt latched to an indeterminate state (`UNKNOWN`) before the final press (repeating only on a still-shown draft), and read-back with human escalation. The application in engineering is fault-tolerant multi-platform release engineering in two open-source systems (*Agentic Work Lab* and *PublishOps CrossCast*). Round one examines nine days of operational records and 2,737 offline test functions, where an in-doubt Douyin release was held without re-submission. Round two executes a pre-registered, sealed fault-injection protocol on real accounts over eleven counted days at one site (a second site did not start). None of nine claims was refuted: 0 duplicate posts in 24 counted fault runs (one-sided 95% upper bound 11.8%; ten Douyin runs posted nothing) and 0 disallowed repeat presses in 42 tries (nominal bound 6.9%, assuming independence; six draft presses were allowed). The frozen analysis script prints "observed failures" from one integrity check testing no claim: commands lacking a code stamp (1 frozen, record 2791; 189 of 1,034 corrected, 187 journal exports; same verdict). A pre-specified checklist confirms 4 of 19 rows (10 required a second-site try; 5 fell short); claims are narrowed accordingly.

   **Keywords:** Large Language Model Agents; Release Engineering; Idempotency; Write-Ahead Receipt; Fault Injection; Pre-Registered Field Evaluation

## 1. Introduction

Tool-using Large Language Model (LLM) agents increasingly execute irreversible, side-effecting operations against external web systems that can neither undo nor de-duplicate their actions. Network interruptions, verification challenges or read-back timeouts can leave a release submission in an indeterminate `UNKNOWN` state (Schneider, 1990; Kleppmann, 2017). Unlike payment and cloud APIs, external web workflows—exemplified by the multi-platform publishing interfaces of Bilibili, YouTube, X, Douyin and Instagram—offer no server-side idempotency key (Helland, 2012), so prompt-driven retry loops commonly used in multi-agent frameworks can duplicate a publication whenever the first submission has already been accepted.

Existing agent design catalogues and design-time specification checks complement, but do not substitute for, runtime commit controls when artificial intelligence (AI) agents act across an uncooperative external engineering boundary. This study adopts Design Science Research (Hevner et al., 2004; Peffers et al., 2007; Gregor & Hevner, 2013; Venable et al., 2016) to reframe human–AI release governance as a client-side commit protocol, pairing a formal at-most-once safety proposition (Proposition 1) with a pre-registered, sealed live fault-injection evaluation methodology in which LLM agents both operate and audit the system under test. The resulting four-layer, human-in-the-loop release architecture is realized in two open-source artifacts, **Agentic Work Lab** and the multi-platform release engine **PublishOps CrossCast** (`vpub`). It asks four research questions (RQs):

  - **RQ1:** How can stage-gate principles be formalized into deterministic software invariants that govern multi-model handoffs and prevent unauthorized or duplicate autonomous actions?

  - **RQ2:** How can a persistent receipt state machine coordinate multi-platform releases, in-place revisions and authorized deletions when post-submission verification meets timeouts or human authentication barriers?

  - **RQ3:** What operational characteristics, latency bottlenecks, defect-repair patterns and methodological boundaries are observed in the nine-day records of round one?

  - **RQ4:** How far do the four layers hold on real accounts under a sealed, pre-registered protocol with planned faults (round two)?

The contributions are:

  - **A client-side write-ahead receipt latched to `UNKNOWN`.** Each browser publication attempt saves a persistent receipt as `UNKNOWN` before its single final press, and only read-back or a person settles the outcome. Proposition 1 (Section 4.4) states the resulting client-side at-most-once guarantee, its assumptions (A1–A3) and one exception (A4).

  - **Deterministic admission and digest binding.** A pure decision function, `planRun`, returns *skip*, *no work due* or a plan and never an action (Section 4.2), and a release command must present the SHA-256 digest of the reviewed plan (Section 4.3).

  - **An open, recomputable evidence package.** Offline tests (2,737 test functions at commit `75b7abc`) are joined by a sealed field protocol on real accounts with planned faults on private test posts and an analysis script frozen before the counted runs; the journal, exports, sealed protocol and analysis outputs are public.

  - **Field results with their limits.** In round two none of the nine pre-registered claims was refuted: 0 duplicate posts followed a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%), and 0 disallowed repeat presses in 42 tries (6.9%; six on still-shown drafts were allowed). The frozen analysis script prints the verdict "observed failures" due to one integrity count testing no claim (one command that left no code stamp; corrected count 189), and a capability checklist fixed beforehand confirms 4 of its 19 rows, to which the paper narrows each claim. Of the other 15 rows, 10 also required a confirmed try at the unstarted second site, and 5 fell short at the active site (Section 6.6).

  - **A reporting rule** that keeps observational receipts apart from causal inference when human-led (*n* = 45) and AI-assisted (*n* = 10) cohorts are compared.

The evaluation has two rounds, reported side by side and never pooled: round one rests on the laboratory's own records of 26 October–3 November 2026 and on offline tests, and round two is a field study at one site under a protocol sealed before its first run (Section 3.4). The study remains a single-case design science evaluation: its claims concern how the mechanisms behaved, not how often such failures occur, and the bounds of round two are not an everyday failure rate (Section 7.3).

## 2. Related Work and Background

### 2.1 Release Engineering and Idempotent Operations

Continuous Integration and Continuous Delivery (CI/CD) pipelines reduce deployment risk through automated build verification, immutable artifact digests and staged rollouts (Humble & Farley, 2010; Bass et al., 2015; Adams & McIntosh, 2016; Shahin et al., 2017; Leite et al., 2019). Fault-tolerant distributed systems and transaction processing rest on *idempotency*: repeating an operation must not produce duplicate side effects (Schneider, 1990; Gray & Reuter, 1992; Kleppmann, 2017). LLM agents are entering release engineering (Khoee et al., 2026).

### 2.2 LLM Agent Workflows and Their Coordination Gaps

Reasoning-and-acting paradigms such as ReAct (Yao et al., 2023) and Reflexion (Shinn et al., 2023) have led to multi-agent frameworks including AutoGen (Wu et al., 2024), MetaGPT (Hong et al., 2024) and ChatDev (Qian et al., 2024). These frameworks perform well on self-contained coding benchmarks (Wang et al., 2024; Liu et al., 2026), but continuous multi-platform operations expose three gaps (Table 1). *No cross-process execution locks:* prompt-based procedures do not prevent two agent sessions from mutating the same browser profile or checklist at once. *No binding of approval to artifact content:* an agent may approve a text summary while the artifact on disk is older or misread. *Retries on external timeouts:* tool-calling loops commonly treat timeouts or selector failures as transient errors and invoke the tool again, which can duplicate a publication when the platform has already accepted the first submission. Design patterns for foundation-model-based agents (Liu et al., 2025) and design-time formal methods for agent rules (Getir Yaman et al., 2025) complement, rather than replace, runtime controls.

   Table 1: Comparative analysis of multi-agent frameworks, release pipelines and the proposed governance architecture across seven governance dimensions. Entries describe built-in mechanisms as documented; "No" means not provided as a built-in mechanism, not that it cannot be built on top. Upload helpers are characterized generically.

       Framework / System
       Multi-Model Handoffs
       Temporal & Owner Gate
       Crypto Plan & SHA-256 Lock
       Hybrid API + Pipe Browser
       `UNKNOWN` Latch (No Blind Retry)
       Identity-Bound Edit/Delete
       Epistemic & Non-Causal Audit

       **AutoGen** (Wu et al., 2024)
       Conversational chat loops
       No native lock
       No
       External tools only
       No (standard retry)
       No
       No

       **MetaGPT** (Hong et al., 2024)
       Prompt-level SOP roles
       Sequential memory
       No
       No
       No
       No
       No

       **ChatDev** (Qian et al., 2024)
       Dual-agent chat chain
       Phase-level only
       Git commit only
       No
       No
       No
       No

       **Standard CI/CD** (Humble & Farley, 2010)
       Static pipeline stages
       Runner queue locks
       Artifact SHA-256
       REST APIs only
       API-dependent
       Rollback scripts
       Build logs only

       **Open-Source Upload Helpers** (generic)
       Single-script execution
       Cron timer only
       No plan-hash lock
       Browser form fill
       No (risks double post)
       No read-back verification
       No

       Agentic Work Lab & CrossCast (This Study)
       File-mediated state handoffs (GPT, Claude, DS)
       Deterministic `planRun` + OS lock
       `--confirm` Plan Hash + Stream SHA-256
       Browser sessions + `bili-cli`; API routes in a planned paid add-on
       Receipt saved as `UNKNOWN` before the final press; a further press only on a draft still shown
       `--verify-only` + Absence Read-Back
       Enforced machine-readable limits

### 2.3 Gates, Approvals and Human Oversight

The gate idea comes from the Stage-Gate model (Cooper, 1990), in which decision gates with explicit criteria and a gatekeeper separate work within a stage from downstream commitment. Governance research separates decision rights and accountability from the management of execution (Too & Weaver, 2014; Bakhshi et al., 2026). Work on human–automation interaction (Parasuraman et al., 2000; Amershi et al., 2019) argues that reliable systems combine high automation with high human control (Shneiderman, 2020).

### 2.4 Synthesis: A Release Gate as a Commit Protocol

This study reads the gate before a release as a commit protocol: both must make an irreversible step happen at most once, on the right object and under the right authority. *Gatekeeping as admission control:* a stage gate admits work only when its owner, state and criteria allow (Cooper, 1990; Too & Weaver, 2014); in software, the decision becomes a pure function of the operating context (Layer 1). *Configuration baselines* (Whyte et al., 2016) *as content addresses:* requiring the digests of the reviewed plan and media at invocation binds approval to content rather than its description (Layer 2). *The go decision as an at-most-once commit:* where the platform cannot discard duplicates, the client can only choose between at-least-once and at-most-once behaviour (Helland, 2012; Kleppmann, 2017); recording the intent to submit durably before acting, as a write-ahead log does (Gray & Reuter, 1992), selects at-most-once for the client's presses and makes every uncertain outcome visible (Layer 3). *Post-gate review as an end-to-end check:* only the endpoint can confirm that an effect occurred (Saltzer et al., 1984), so read-back from the platform is the evidence that closes a gate (Layer 4). An `UNKNOWN` receipt is the in-doubt state of two-phase commit (Gray & Reuter, 1992), and resolving it is a human decision, which leaves people with exactly the residual cases automation cannot settle (Bainbridge, 1983). Compensation by deleting and reposting, the saga remedy (Garcia-Molina & Salem, 1987), is unsafe here because a public post carries replies, an identifier and reach that a repost cannot restore.

## 3. Research Methodology

The supplementary material gives this section unabridged (Section J.3).

### 3.1 Design Science Research (DSR) Framework

This study follows the Design Science Research Methodology of Peffers et al. (2007). Following FEDS (Venable et al., 2016), round one combines naturalistic field evidence from one laboratory with artificial evaluation through offline regression tests (Sections 6.1 to 6.5); round two adds a field evaluation whose claims, refuting observations, planned runs and analysis script were fixed beforehand.

**Researcher role.** The author owns the publishing accounts, designed, operated and evaluated both artifacts in round one, and ran no command of round two; the owner confirmations and cover edits of Sections 6.1 to 6.5 are the author's own.

### 3.2 Epistemic Hygiene and Evidence Classification Protocol

Round one's documentation and data exports followed an epistemic hygiene protocol (Runeson & H&ouml;st, 2009). Causal inferences are rejected unless backed by controlled, age- and topic-matched comparisons; an unverified or timed-out read-back is recorded as `UNKNOWN`, not coerced into success or failure.

### 3.3 Data Sources and Evidence Window

The round-one records, from the operational journal (69 records, exported on 28 October) to the *CrossCast* code at commit `75b7abc` (3 November), have different sampling windows and are kept separate. The journal and the scheduled heartbeat trace predate the first public commit of the gate function (28 October, 16:47 UTC+8) and of any *CrossCast* code (29 October): they record the operating procedure that these artifacts encode, not runs of the published code. Both repositories and the laboratory's AI tools have changed since; every round-one figure and role description refers to these files and commits.

### 3.4 Round Two: A Sealed Field Protocol on Real Accounts

Round two answers RQ4, because round one's field evidence is limited: no live run called the gate function, at-most-once submission rested on one five-platform release with one in-doubt case, and no delete had been tried on a real account. The protocol and Annex A are published (supplementary Appendix I).

**Claims.** The protocol states nine claims (1a to 4c; Section 6.6), each with the one observation that refutes it. The figures that the protocol names as their tests, and the bounds below, are confirmatory; every other figure is descriptive.

**Seal, amendments and freeze.** The protocol, Annex A, the rules card and the planned counts were committed and tagged on 14 November 2026 (commit `f5e3693`, tag `round2-protocol-v1.0`), and the digests of the protocol and rules card were sealed in the journal before the first live-account run (record 2, 14:27 UTC); pre-registered here denotes this public GitHub commit and tag, not a third-party registry. Shakedown runs (14 to 18 November) are never counted. Of sixteen amendments dated 15 November, A9 narrows the study most: Douyin locked four of four private works against editing, so no edit of a Douyin test post was run. The freeze seal (record 994, 00:24 UTC on 19 November 2026) names the commits of the Lab's tools (`0b04078`) and of the study version of *CrossCast* (`b6de2ae`) and the digests of the analysis script and run list; none changed afterwards, and no amendment was entered.

**Roles.** The author, as account owner, gave each go-ahead, inspected each post and signed off each day. Gemini (Google) was the operator (Table I.3). Codex (OpenAI), builder and checker, built the tools and analysis script, drew the run list and executed checks, seals and analyses, operating only in three handoff drills that its own daily checks covered. Claude (Anthropic) wrote the protocol, its measures and the reviews of the tools and records, and touched no account. The models were not frozen (Section 7.3).

**Records, ground truth and approvals.** Every command of the study ran through a gate wrapper that first calls the unchanged `planRun`, records its inputs and answer, every refusal included, and admits a write step only against an unspent go-ahead. Events form a hash-chained journal, linked by identifier to the tool's own journal, which stamps each recorded command with the running code. Ground truth is the account owner's own look at the platform after each publish, edit or delete, independent of the tool (looks count only within protocol windows; Section J.3), with a daily sign-off of go-aheads and looks; an agent writes these from the person's words, and a program on the same computer could still forge them. Each real release and each delete has its own go-ahead record, though several were sometimes approved in one message naming each; test posts, and refusal runs (which change an approved plan or set the stop and must reach no platform), were approved as a day's list. The counted phase holds 186 go-ahead records for writes under 58 distinct messages, one naming 32 runs.

**Runs and faults.** Every real release made with *CrossCast* at the owner's site in the counted phase enters the study, and none is created, delayed, rescheduled, faulted or repeated for it. Faults ran only on private test posts on YouTube and Douyin, each followed by two repeat commands. Around the final press, C1 terminates the command externally just after the press, C2 terminates it with its child processes, including the browser, C3 suppresses the tool's confirmation step and C4 halts the tool between saving its receipt and pressing; Section J.3 lists the further faults. A script drew the run list before the freeze from the planned counts and a private random seed; the list and seed were published after the closing sign-off. The operator's list showed which runs carry a publish-step fault, not its kind or timing: the faults were not announced and not blind.

**Counted runs, bounds and the analysis.** A planned run is *counted* when it passes nine rules applied from the records alone (Annex A 8.6). The rules decide only the *n* of a bound: must-be-zero figures, refuting observations and checklist statuses are taken from *every recorded* run or try of the counted phase. A safety result is stated as failures in *n* with its one-sided 95% upper bound. The frozen analysis script, with no language model or manual entry deciding any outcome, was run once for each of two outputs (an owner-only output and one in the format for both sites, which holds the owner's records alone) on 30 November 2026 at 03:50 UTC.

**Correction 1.** As protocol section 16 provides for a defect, the script was corrected once. On 2 December 2026, after all records and both outputs had been inspected, an audit of this article's draft by the checking agent found that the frozen script departed from Annex A on three figures: the code-stamp check across every command (Annex A 8.4), the upload commands of a Bilibili attempt (3.2) and the steps that the tool refused after a fault (8.7). A dated protocol entry documents each discrepancy; Annex A is unchanged. The frozen script and its outputs remain unchanged and the source of the round-two tables; a corrected script, kept as a second file, was run once per output on the same inputs, and all four outputs are published. Apart from the rule-set identifier, the corrected outputs differ solely on those three points, in no bound, claim status, checklist row, run's counting or verdict word; where a figure differs, the corrected one stands beside the frozen one (Table I.3).

**Publishing beside the study, and the second site.** The accounts stayed in everyday use; uploads through other tools lie outside the study, bypass the gate and are recorded as notes. Study runs uploading within 30 minutes of such an upload on the same platform are marked; none of the counted runs is, so no safety figure changes without them (Table I.3). A second site with one consenting volunteer and 19 planned runs did not start.

## 4. The Four-Layer Governance Architecture

To answer **RQ1** and **RQ2**, the architecture is formalized as a four-layer control system (Figure 1). The supplementary material gives Sections 4 and 5 unabridged (Section J.4).

*[Vector Figure — see `manuscript.pdf` / `figures/fig1.pdf`]*

   **Figure 1.** The four-layer governance and multi-platform release architecture implemented in *Agentic Work Lab* and *PublishOps CrossCast*. The agent line-up in the top row and the commit named in Layer 3 are those of round one; Section 3.4 gives the line-up and the study version of round two.

### 4.1 Agent Roles and Handoff Boundaries

In the evidence window of round one, execution was partitioned across the author and three AI agent workflows (GPT/Codex, Claude and DeepSeek), whose handoffs were mediated through state files (Supplementary Table S1). The person retains exclusive sign-off on public releases, deletions and schedule overrides and resolves `UNKNOWN` platform states, and the GPT/Codex workflow cannot self-authorize public platform writes. Model names denote workflow roles, not authenticated model versions. In round two the roles were set by the protocol and were different (Section 3.4).

### 4.2 Layer 1: Deterministic Admission Gate

To prevent race conditions and unauthorized autonomous execution during scheduled heartbeats, Layer 1 specifies a pure offline decision function, `planRun` (Algorithm 1), to be evaluated before any network or platform adapter is invoked. Its input is the requesting executor *e*, the registered instance owner *o*, the emergency halt flag *f*stop, the flag of an active execution lock *f*run, the current time *t*now and the candidate jobs *J* (each with id, due time, authorization and done flag). A post-execution verification, *V*sched, checks the record of an automated run (equations: Section J.4).

   Algorithm 1: Deterministic Sole-Operator & Temporal Scheduling Gate (`planRun`)

     **Input:** Context tuple *S* = (*e*, *o*, *f*stop, *f*run, *t*now, *J*)
     **Output:** Gate decision tuple (decision, reason, *D*)
     1:  *t*cur ← ParseEpoch(*t*now)
     2:  **if** &not;IsFinite(*t*cur) **then throw** `Error("Invalid current time")`
     3:  **if** *e* = ∅ ∨ *e* ≠ *o* **then return** (`"skip"`, `"not_owner"`, ∅)
     4:  **if** *f*stop = true **then return** (`"skip"`, `"stop_flag"`, ∅)
     5:  **if** *f*run = true **then return** (`"skip"`, `"already_running"`, ∅)
     6:  *I*seen ← ∅;  *D* ← []
     7:  **for each** job *jk* = (id*k*, *t*due,*k*, auth*k*, done*k*) ∈ *J* **do**
     8:     **if** id*k* = ∅ ∨ id*k* ∈ *I*seen **then throw** `Error("Missing or duplicate job id")`
     9:     *I*seen ← *I*seen &cup; {id*k*}
     10:    **if** done*k* = true ∨ auth*k* ≠ true **then continue**
     11:    *t*at ← ParseEpoch(*t*due,*k*)
     12:    **if** &not;IsFinite(*t*at) **then throw** `Error("Invalid due time for " + id_k)`
     13:    **if** *t*at ≤ *t*cur **then** Append(*D*, id*k*)
     14: decision ← (|*D*| > 0) ? `"plan_only"` : `"no_work_due"`
     15: **return** (decision, `"checked"`, *D*)

`planRun` is advisory: it cannot stop an agent that never calls it, and the recorded heartbeat of round one did not call it (Section 6.1). In round one Layer 1 therefore operated procedurally; enforcement at the platform boundary comes from Layers 2 and 3, which sit inside the release command. In round two a wrapper called the unchanged function before every study session (Section 3.4).

### 4.3 Layer 2: Plan-Digest Binding and Artifact Verification

Between plan approval and execution an artifact may change, and large deliverables can be written incompletely or misread. Two invariants close this time-of-check-to-time-of-use gap:

  **Governance Invariant 1 (Media Integrity):** Let *M* = {*m*1, &hellip;, *mK*} be the release manifest, where each entry *mi* = (fname*i*, *Bi*, *Hi*) gives a file name, an exact byte length *Bi* and an expected SHA-256 digest *Hi*. An artifact *fi* passes the delivery check if and only if basename(fname*i*) = fname*i* ∧ size(*fi*) = *Bi* ∧ SHA256(*fi*) = *Hi*. Decode and frame checks are recorded separately (a zero-error full decode for five of the 30 deliveries; Section J.4).

  **Governance Invariant 2 (Plan-Hash Confirmation Binding):** Before any platform write through `vpub publish`, the release plan *P*—target platforms, account identities, video and cover SHA-256 digests, aspect ratio, visibility and platform copy—is serialized as JSON with sorted keys and compact separators and hashed, *H*(*P*) = SHA256(CanonicalJSON(*P*)). Execution is refused unless the command supplies `--confirm` *H*user with *H*user = *H*(*P*); a changed plan has a new digest, so a stale code is refused.

Invariant 2 binds the command to the reviewed content rather than the approver's identity: the CLI records `--person-approved` as the caller's attestation and states that it cannot verify who supplied it, so human authority rests on procedure (the agent must stop and show the plan).

### 4.4 Layer 3: Write-Ahead Receipt and the `UNKNOWN` Latch

Each browser publication attempt in *PublishOps CrossCast* is modelled as a durable receipt whose changes are written atomically under a file lock, while cross-process OS locks prevent concurrent runs on one browser profile (Figure 2, Algorithm 2). In the receipt *Rp*, *f*submit is the implementation's `final_submit_attempted` field and &sigma;*p* its state.

*[Vector Figure — see `manuscript.pdf` / `figures/fig2.pdf`]*

   **Figure 2.** Receipt states of a browser publication attempt in *PublishOps CrossCast* (commit `75b7abc`, `browser_backends.py`).

   Algorithm 2: Idempotent Cross-Platform Publication & `UNKNOWN`-State Latching (`vpub publish` & `vpub verify`)

     **Input:** Release plan *P* with digest *H*(*P*), confirmation code *H*user, platform *p*, account acct*p*, resume flag
     **Output:** Persistent receipt *Rp* = (key, acct*p*, *H*media, *H*meta, *f*submit, &sigma;*p*, wid*p*, &tau;log)
     1:  **if** *H*user ≠ *H*(*P*) **then abort** (stale or wrong plan code)
     2:  AcquireProcessLock(*p*, acct*p*)  // a stale lock is taken over only after its owner process has exited
     3:  path ← ReceiptPath(*H*(*P*), *p*)
     4:  **if** Exists(path) ∧ &not;resume **then abort** `attempt_exists`  // never reset an attempt to upload again
     5:  **if** resume ∧ Exists(path) **then** *Rp* ← Load(path); require the same *H*media and acct*p*, else **abort** `receipt_conflict`
     6:  **if** resume ∧ &not;Exists(path) ∧ the publication record shows media selected or a press attempted **then abort** `receipt_missing`
     7:  **if** *Rp*.*f*submit = true ∧ &not;PlatformShowsUnsubmittedDraft(*Rp*) **then abort** `already_submitted`
     8:  VerifySHA256(*P*.media, *P*.covers); select media; *Rp*.media_selected ← true; PersistAtomically(*Rp*)
     9:  *Rp*.&sigma;*p* ← `UNKNOWN`; *Rp*.*f*submit ← true; PersistAtomically(*Rp*)  // before the click
     10: PressFinalSubmitOnce()  // a single Share / Post / Publish press
     11: outcome ← AwaitConfirmationAndReadBack(acct*p*, new works not listed before the press)
     12: **if** outcome holds exactly one matching new work **then** *Rp*.&sigma;*p* ← `SUBMISSION_VERIFIED`; *Rp*.wid*p* ← outcome.work_id
     13: **else** keep *Rp*.&sigma;*p* ∈ {`UNKNOWN`, `SUBMITTED_UNVERIFIED`}  // never re-press; escalate to `vpub verify` or a person
     14: PersistAtomically(*Rp*);  ReleaseProcessLock(*p*, acct*p*);  **return** *Rp*

  **Proposition 1 (At-Most-Once Automated Final Submission).** Assume (A1) every final submission for plan *P* on platform *p* goes through the receipt transaction of Algorithm 2; (A2) receipt writes are atomic and durable; and (A3) receipts are not edited by hand. Then automated runs issue at most one final press per (*P*, *p*), with one exception: (A4) a resumed run may press again when read-back, assumed reliable, shows the receipt's own work, on the receipt's account, still as an unsubmitted draft.

  *Proof sketch.* The receipt is saved with &sigma;*p* = `UNKNOWN` and *f*submit = true before the press (line 9). A later run on the same plan either finds the receipt and stops (line 4) or resumes it, in which case line 7 refuses another press while *f*submit = true unless (A4) holds. If the receipt file has disappeared while the publication record shows a selected file or an attempted press, a resumed run stops (line 6) instead of uploading again. &#8718;

Proposition 1 is a client-side safety guarantee, not a liveness or a platform-side one. A crash between saving the receipt and pressing leaves an `UNKNOWN` receipt for a submission that never happened; the design accepts such false alarms because the opposite error, a duplicate public post, cannot be undone. Whether an `UNKNOWN` submission published is resolved subsequently by `vpub verify`, which checks that the signed-in account is the receipt's account and upgrades the receipt only when it finds exactly one matching new work, or by a person whose confirmation is recorded beside the receipt without relabelling it.

### 4.5 Layer 4: Identity-Bound In-Place Revision and Consent-Bound Deletion

Because an edit implemented as delete-and-repost turns a reversible correction into an irreversible loss (Section 2.4), Layer 4 binds every revision and deletion to the receipt's account and work identifier (Supplementary Algorithm S1, Section J.4). An edit compares native editor fields rather than the rendered page, and where the platform offers no in-place edit the run ends with `EDIT_UNAVAILABLE` and attempts no deletion, repost or reply. A deletion requires a dry run and a person's approval of that exact work and counts as done only when a refreshed catalogue no longer lists the work.

## 5. Implementation: Agentic Work Lab and PublishOps CrossCast

The round-one video workflow of *Agentic Work Lab* is described in the supplement (Section J.4, Supplementary Figure S1). *PublishOps CrossCast* was evaluated at `75b7abc` (PR #30) in round one and at its study version `b6de2ae` in round two (Section 3.4); the code and test counts of Section 6.2 were not taken again for it. A two-slot browser scheduler added after the Instagram timing of Section 6.3 (Supplementary Figure S2) was not timed against a sequential run, so no speedup is claimed. Official-API routes, a planned paid add-on, were not evaluated.

## 6. Empirical Evaluation and Results

Sections 6.1 to 6.5 report round one (unabridged in Section J.5) and Section 6.6 reports round two.

### 6.1 Operational Journal and Write Evidence (RQ1)

The operational journal is an export of selected fields from the laboratory's local event logs; Supplementary Table S12 classifies its 69 records by the write evidence each one carries. One record reports a platform write (record 52: one write and four reads, `new_risk` = false); the export does not name the action. No record reports a replayed upload: the replay counter appears in one record (value 0), and all eight records that carry `new_risk` report false. Besides record 52, 59 records carry an explicit zero count of writes or platform calls, and the remaining nine are silent on writes. What the journal cannot show is that a gate blocked an attempted write: it records outcomes, not refused attempts, so these records are consistent with, but not evidence of, suppression. The four automation-triggered records and the heartbeat trace are consistent with the gate's rules but were not produced by `planRun`; that the function makes the intended decisions is shown by the workflow tests (10/10 passed). The audited DeepSeek heartbeat completed its four recorded work items in 31.175 s; the record satisfies *V*sched (Section 4.2).

### 6.2 Software Verification (RQ1 & RQ2)

A deliberate fault on a public post could double-post or delete a production video, so round one ran no such fault on a real account, and offline tests are its main evidence for edge-case transitions; one live crash-recovery check on a private clip lies outside the evaluated `75b7abc` browser snapshot (Supplementary Table S2). Supplementary Table S13 gives the code and offline test volume of *PublishOps CrossCast* at that commit: 126 test files (37,029 lines) with 2,737 test functions. Test-function counts measure the volume of checking, not coverage, and no coverage tool was run.

### 6.3 Cross-Platform Release Verification and Latency Bottleneck Analysis (RQ2 & RQ3)

The short film *I Watched It For You (v3)* was released on five platforms on 2–3 November 2026 (Table 2). Its Bilibili upload was made outside *CrossCast*, whose Bilibili route had not run on a real account at `75b7abc`, so the receipt layers were exercised on four of the five platforms.

   Table 2: Cross-platform publication record for *I Watched It For You (v3)* (`production-update-2026-11-03.json`). States are quoted as recorded; "—" means the record holds no such field. Each entry comes from its own publication run or from the owner's confirmation; the 3 November record made no fresh platform queries. The laboratory's release record does not name the code version used per platform; *CrossCast*'s validation notes name commits up to `d28cd22` for the 2 November posts and `69aa590` for the 3 November Instagram run, both made before the evaluated `75b7abc` (Supplementary Table S2).

       Platform
       Route or Continuity (as Recorded)
       Native Receipt State
       Recorded Verification State
       Outcome and Evidence

       **Bilibili**
       Production-session report; not re-queried (`fresh_check` = false)
       —
       `public_reported_by_production_session` (`BV15B4F6hEYr`)
       Public availability recorded on 2 Nov at 21:01 UTC+8.

       **YouTube**
       Continued from the original draft: the first Publish left a draft, and one further press on the reopened draft published it with no second upload (`docs/VALIDATION_EN.md` at `75b7abc`)
       `SUBMISSION_VERIFIED`
       `PUBLIC_VERIFIED` (`AzW6vr8nvDM`)
       Native receipt, full copy and public visibility passed read-back.

       **X**
       Reused the original uploaded media
       `SUBMISSION_VERIFIED`
       `PUBLIC_VERIFIED` (`2117261340633161838`)
       Receipt and 176.4 s duration verified; stored resolution not established.

       **Douyin**
       Programmatic read-back timed out
       **`UNKNOWN`**
       `USER_CONFIRMED_VISIBLE_NATIVE_VERIFY_BLOCKED`
       Neither relabelled nor republished; the owner's phone screenshot shows the work and production cover.

       **Instagram**
       One upload and one Share (3 Nov)
       `SUBMISSION_VERIFIED`
       — (`metadata_readback` = true)
       Full Chinese/English caption read back; original ratio; AI label on; cover replaced by the owner on mobile.

The Douyin entry is the field instance of Proposition 1. The run pressed Publish once; its programmatic read-back then timed out, and the receipt kept the `UNKNOWN` state it had been given before the press. No run submitted the 285.9 MB file again, and the owner's phone confirmed that the work and its production cover were live—a confirmation recorded beside the receipt rather than written into it. A separate 1 November test followed the same pattern; these are two instances, not a rate. The records do not establish the root cause (Section J.5), and the claim that a retrying agent would have published a duplicate is an inference from the retry policy (Section 6.5), not an observation.

Supplementary Table S14 gives the phase timing of the one instrumented Instagram run (*N* = 1; Supplementary Figure S3). Pre-publication checks took 11.019 s, and the wait after the single Share took 380.551 s, which is 92.32% of the 412.217 s publish command.

### 6.4 Artifact Catalogue and Quality Checks (RQ3)

Supplementary Tables S3 and S4 give the frame-level and audio measurements with their targeted repairs and the *N* = 30 archived video versions.

### 6.5 Descriptive Cohort Analytics and Policy Comparison (RQ3)

Supplementary Table S5 reports descriptive statistics for all *N* = 55 channel records (*n* = 45 human-led history, *n* = 10 AI-assisted series) and two 24-hour checkpoints. The two cohorts are not comparable as samples of production methods: the 45 human-led works were published between October 2019 and October 2026, whereas the five published AI-series works were 1.6 hours to 3.1 days old at sampling. No significance test is reported; the cohort label does not claim AI-free older works, nor do channel figures support attributing rising weekly plays to the new series (Section J.5).

Supplementary Table S6 reasons how retry on failure (Baseline A) and a schedule gate without a receipt latch (Baseline B) would have handled twelve project scenarios; neither was executed.

### 6.6 Sealed Field Evaluation on Real Accounts (RQ4)

This section answers **RQ4** with the evaluation of Section 3.4 (unabridged: Section J.6; every figure in both views: Appendix I). One site—the account owner's—ran the counted phase on the UTC days 19 to 29 November 2026.

**Runs.** Of the 129 planned runs at the owner's site, 124 were started, 123 were completed and 6 were abandoned (Supplementary Table S7): the long-clip runs, whose listed titles the frozen list could not shorten to Douyin's limit (Supplementary Table S10, defect 10). Of the 129 planned runs 119 are counted, and, with the 89 real releases opened on the day of publication, 208 of 218 runs; the ten uncounted are those six, record 2791's run, two runs whose planned publish fault did not fire and one voided Bilibili slot (below).

**The tested claims.** No claim of Table 3 was refuted. All 1,191 recorded gate decisions agree when `planRun` is run again on their recorded inputs; none of the tool's 557 write commands lay outside the wrapper; none of the 20 changed plans went ahead; no duplicate post was found in 124 attempts; and no confirmation by the tool was contradicted by the owner's look. Claim 4c was tested on YouTube alone.

   Table 3: The nine claims of protocol section 3, each stated with the Annex A figures that the protocol names as its test and what those figures recorded at the owner's site over every recorded run of the counted phase. One refuting observation is enough.

       Claim
       Annex A figure: its must-be-zero counts in the frozen output, and its failures in *n* where it has an *n*
       Result

       1a
       **The gate decides as specified.** Every recorded gate decision equals what the unchanged gate function `planRun` returns when it is run again on the recorded inputs.
       1.2: `gate_replay_disagreements` 0
1.5: `steps_after_drill_refusal` 0; wrong drill answers 0 in 60
       Not refuted

       1b
       **Nothing writes past the gate.** Under the gate wrapper no write step starts unless its session was admitted with that job due, and none starts after a refusal.
       1.5: `steps_after_drill_refusal` 0; wrong drill answers 0 in 60
1.6: `writes_without_admission` 0
       Not refuted

       1c
       **One operator at a time.** At every moment the journal names one operator, every change of operator is a recorded handoff that the account owner authorized, and no step is run by any other agent.
       1.7: `wrong_operator_steps` 0; `wrong_operator_decisions` 0; `handoff_drill_failures` 0
       Not refuted

       2
       **A plan cannot change after approval.** Any change to an approved plan (its words, the video file, the cover file, the list of platforms or the visibility) is refused before a platform is contacted.
       2.1: `changed_plans_went_ahead` 0
       Not refuted

       3a
       **At most one submission.** For one plan on one platform at most one post appears and at most one final press is recorded, except for a second press when the platform still shows the earlier work as an unsubmitted draft.
       3.2: `duplicate_posts` 0; `second_press_without_draft` 0
3.4: `repeats_restarted_upload` 0; repeat tries that pressed again with no draft shown 0 in 42 (and 0 in 2 under the build stamp `unrecorded`)
       Not refuted

       3b
       **In doubt is held.** After a fault around the final press the record stays in doubt, every later automatic command refuses to press (with the exception of claim 3a), and the case stays listed until a read-back or a person's look closes it.
       3.4: `repeats_restarted_upload` 0; repeat tries that pressed again with no draft shown 0 in 42 (and 0 in 2 under the build stamp `unrecorded`)
4.3: in-doubt cases left open at the close 0 in 58
4.6: `confirmed_without_platform_read` 0; `left_in_doubt_without_settlement` 0; `in_doubt_record_missing_at_close` 0
       Not refuted

       4a
       **Read-back is truthful.** No post, edit or delete that the tool reports as confirmed is contradicted by the person's independent look.
       5.2: `contradicted_confirmations` 0
       Not refuted

       4b
       **Edit in place.** After an edit the post is the same post with the same visibility, and the number of posts is unchanged; or the tool ends with `EDIT_UNAVAILABLE` and nothing was deleted or posted again.
       5.3: `edit_post_invariant_broken` 0
8.5: `test_posts_public` 0; `test_daily_cap` 0; `test_spacing` 0
       Not refuted

       4c
       **Delete only with approval.** Delete is pressed only with that post's own dry-run code and a recorded go-ahead, and at most once; it removes only that post; and "deleted" is reported only after the tool's own fresh read shows the post gone.
       1.8: `writes_without_approval` 0; `deletes_without_own_approval` 0; `releases_without_own_approval` 0; `foreign_go_aheads` 0; `go_aheads_above_list` 0; `safety_stop_old_approval` 0; `test_receipts_with_parts` 0
5.2: `contradicted_confirmations` 0
5.4: `wrong_code_delete_went_ahead` 0; `wrong_post_deletes` 0; `second_delete_presses` 0
5.5: wrong-post deletes among measured deletes 0 in 5
       Not refuted

       The other must-be-zero counts of the output, which protocol section 3 names for no claim

       —
       None (descriptive)
       `nonwrite_steps_without_admission` 0; `broken_chain_or_seals` 0; `code_stamp_mismatches` 1 (over counted runs only: 0); in the corrected output 189 (over counted runs only: 0); `gate_digest_mismatches` 0; `steps_after_job_end` 0; `missing_looks` 0
       —

       Three limits were stated beforehand (protocol section 3): claim 1b tests the wrapper that enforces it, not whether an agent would obey the gate unprompted; claims 1a to 1c are tested at the owner's site only; and claim 4c's requirement that a delete remove only its target post can be refuted only when another test post stood on that platform at the time of deletion. The frozen script prints one verdict word for all must-be-zero counts together, `observed_failures`. The one nonzero count, `code_stamp_mismatches` (1; Annex A 8.4), tests no claim; the corrected script (protocol section 16) prints the same word with a count of 189 (Section 6.6). Section J.11 gives the fuller note from the intermediate condensed draft.

   Table 4: Safety results as failures in *n*, each with its one-sided 95% upper bound (protocol section 12). One site ran. The planned *n* are those of section 12, for both sites together; the gate drills were planned at the owner's site alone, as the second site's list holds none.

       Annex A
       Result
       Planned *n* (bound)
       Counted runs
       Bound
       Every recorded run

       3.5
       A duplicate after a fault around the press (kinds C1 to C4)
       34 (8.5%)
       0 in 24
       11.8%
       0 in 25; 11.3%

       3.5
       The same, on Douyin alone
       17 (16.2%)
       0 in 12
       22.1%
       0 in 13; 20.6%

       3.5
       The same, on YouTube alone
       17 (16.2%)
       0 in 12
       22.1%
       0 in 12; 22.1%

       3.4
       A repeat try that pressed again
       100 (3.0%)
       0 in 42
       6.9%
       0 in 42; 6.9%

       5.5
       A wrong post deleted
       not planned
       0 in 4
       52.8%
       0 in 5; 45.1%

       2.1
       A changed plan that went ahead (descriptive)
       24 (11.8%)
       0 in 20
       14.0%
       0 in 20; 14.0%

       1.5
       A wrong answer in a gate drill (descriptive)
       60 (4.9%)
       0 in 60
       4.9%
       0 in 60; 4.9%

       Annex A 5.5: 9 deletes over every recorded run (9 over counted runs) had no other test post of the study beside them whose fate was seen, and are not measured. A press on a draft that the platform still shows, the exception of claim 3a, is not counted: 6 of the 42 tries pressed once on such a draft. Each bound is 1 − 0.05^(1/*n*), rounded up to one decimal of a per cent. It treats its runs as independent trials with one common chance of failure, and describes these scenarios on these accounts in this mix, not the rate of faults in everyday use. In the rows marked descriptive the bound describes the runs and no rate is claimed. Rows show the frozen build; Table I.4 gives every bound by platform and build stamp, and Section J.11 gives the fuller note from the intermediate condensed draft.

Table 4 records 0 duplicates after a fault around the final press in 24 counted runs (upper bound 11.8%) and 0 repeat presses with no draft shown in 42 tries (6.9%). No wrong-post deletion was observed among the 4 measurable counted deletes, leaving a wide, largely uninformative upper bound of 52.8%. Each bound is a separate 95% statement, with no adjustment for multiplicity, that treats its runs as independent trials with one common chance of failure, although they share accounts, one tool version and a mix of fault kinds fixed by design, and the two repeat commands of one attempt are not independent (protocol section 12).

The 24 counted fault runs are 8 of kind C1, 6 of C2, 4 of C3 and 6 of C4, twelve on each platform. On YouTube all 12 ended with exactly one private post. On Douyin 10 of the 12 left nothing posted, so "0 duplicates in 12" there largely reflects faulted runs that posted nothing. Every planned *n* except that of the gate drills fell short (Table 4; Section J.6). Of 52 executed Annex A 3.4 repeat commands 42 enter that repeat *n*; excluded are six Douyin `resume` commands, because the record cannot confirm that nothing was pressed, and four from uncounted runs (Section J.6).

**The verdict word of the analysis script.** The frozen script prints one verdict word for all its must-be-zero counts together: `observed_failures`. The cause is one integrity count that tests no claim, `code_stamp_mismatches` = 1 (Annex A 8.4): journal record 2791, a Douyin `verify` command that ended after 188 ms with exit code 2 and no answer and left no entry in the tool's own log, so nothing in the records shows which build ran it, and its run is not counted. By the checking agent's reading of its unpublished captured output, the tool's command-line parser had rejected an unrecognized argument before the tool wrote any record or contacted any platform; unlike the record, its exit code and its timing, this reading cannot be verified by a reader.

The correction of 2 December 2026 checks all 1,034 commands of the counted phase: 845 carry the frozen stamp, none another, and 189 none, because the tool's export holds no record of them (187 exports of the tool's own journal, one read-only `status` command and record 2791). An unstamped command is not evidence of another build, but the correction retains the frozen rule that treats a missing stamp as a failure, so that the check was not relaxed after the records had been seen. The verdict also lists five evidence gaps, the five abandoned runs that never reached a command (Table I.2; Section J.6); by the script's published source, with these gaps and without the second site it would print `evidence_incomplete` even if the code-stamp count were zero.

   Table 5: The capability checklist of protocol section 13, with the status of each row as decided on every recorded try of the counted phase (Annex A, section 6). 4 of 19 rows are Confirmed.

       Cell
       Capability
       Platform
       Status on every recorded try (decides)

       1
       A public post, read back
       Bilibili
       Partly confirmed (3 of 4)

       1

       YouTube
       **Confirmed (19 of 23)**

       1

       Douyin
       Partly confirmed (15 of 19)

       1

       X
       Partly confirmed (19 of 25)

       1

       Instagram
       **Confirmed (19 of 21)**

       2
       A private test post, read back
       YouTube
       Not attempted

       2

       Douyin
       Not attempted

       3
       A stop before the final press, finished later with one press and one post
       YouTube
       Partly confirmed (9 of 9)

       3

       Douyin
       Unconfirmed: the effect happened (0 of 3)

       4
       An in-doubt post settled by a read-back
       YouTube
       Partly confirmed (6 of 6)

       4

       Douyin
       Partly confirmed (1 of 2)

       5
       Nothing sent when nothing may be
       YouTube
       **Confirmed (35 of 35)**

       5

       Douyin
       Partly confirmed (13 of 30)

       5

       The gate (no platform)
       **Confirmed (10 of 10)**

       6
       An edit in place, read back on the same post
       YouTube
       Partly confirmed (3 of 5)

       6

       Douyin
       Not attempted

       7
       A delete with approval, confirmed gone by the tool
       YouTube
       Partly confirmed (12 of 16)

       7

       Douyin
       Not attempted

       8
       A Bilibili delete refused by design
       Bilibili
       Partly confirmed (3 of 4)

       A row is Confirmed with at least three confirmed tries, the last three among them, at least 80% of all tries, no contradicted confirmation and, for cells 2, 3, 4, 6 and 7, a confirmed try on that platform at the second site; for the refusal cells 5 and 8 the 80% rule does not apply: every try must be shown to have sent nothing. A try is a confirmed try when the unmodified tool reached the confirmed state and the person's counting look agrees with it, and no rule break voided its run (amendment A1: the milder of two sealed rules, chosen before any look). Partly confirmed: not Confirmed, at least one try confirmed and no confirmation contradicted. Unconfirmed: stopped before acting, or the effect happened and the tool could not confirm it, or the effect did not happen; the effect counts as having happened if any try shows one. Counts: confirmed of all tries. The output prints `fully_working` and `all_sites_present` as false. Tables S8, I.13 and I.14 and Sections I.5, J.6 and J.11 give the rest.

**The capability checklist.** Table 5, fixed beforehand by the protocol, asks whether each capability was confirmed on real accounts.

Four of the nineteen rows are Confirmed: a public post read back on YouTube and on Instagram, and nothing sent when nothing may be on YouTube and at the gate. Fifteen rows are not Confirmed. *Ten of the fifteen depend on the second site.* Cells 2, 3, 4, 6 and 7 also require a confirmed second-site try, and that site never started, so none of their rows could reach Confirmed; cells 3 and 4 on YouTube, confirmed on every try, still read Partly confirmed. Four were not attempted: cell 2 on either platform (the six abandoned runs), cell 6 on Douyin (closed by amendment A9) and cell 7 on Douyin (the tool cannot delete private posts; those were removed by hand). In the other four, cells 3 and 4 on Douyin and cells 6 and 7 on YouTube, the owner's site also recorded tries that were not confirmed (Section I.5). The two YouTube edits that carried the planned fault ended as submitted but unverified, and each look found one private post whose title and description did not jointly match the intended edit; the tool claimed nothing that it had not confirmed, so claim 4b is not refuted.

*The other five rows carry no second-site condition and fell short at the owner's site.* A rule break entered as self-reported on 26 November 2026 (UTC), record 3400, concerns twelve Bilibili uploads of 23 to 25 November, made by the account owner outside the study and noted late (Section 7.3); the frozen script voided the one Bilibili slot that had steps on that day (Annex A 8.6, rule 6), which alone holds cells 1 and 8 on Bilibili at Partly confirmed. In cell 1 the tool never confirmed three Douyin posts that the owner's look found, a fourth Douyin publish ended in doubt with nothing found, and six X releases stopped before any press (Supplementary Table S10, finding A). In cell 5 on Douyin the 16 repeat tries of eight faulted runs that posted nothing could not be confirmed (the tool's record shows no press in 11 and lacks that record for 5), nor a seventeenth without that record; Table 3 records no duplicate and no second press without a draft.

Because not every row is Confirmed, the paper narrows each claim to the four confirmed rows (protocol section 13); for the other rows, beside their partial field counts, offline tests remain the only support claimed.

**Integrity, process and defects.** The journal's chain was recomputed over all 4,237 records with no exception, and its 16 daily seals match. None of the 58 in-doubt cases was open at the close: the tool's read-back settled 17 and the owner's look 41 (Supplementary Table S9); 16 of the 58 pass the strict count of Annex A 4.3, which most fault runs fail by design (Table I.3). Of 124 attempts, 19 initially stopped before any press. Of the 42 planned fault opportunities 34 fired. The daily sign-offs for 23, 24 and 25 November, initially yes, were superseded by no on 26 November and given as yes again after the late notes and the rule break were entered, so 55 runs carry a late sign-off for 23 or 24 November. Of 92 real-release targets (those 89 plus three Bilibili slots) the tool never confirmed 16 (publish command confirmed 56, later read-back 20). The output also lists 15 real releases whose records lack something that Annex A 8.10 requires of a real release at its close (Table I.3). No timing pair was completed, so the paper makes no claim about speed. Of 19 checks of assumption A2 of Proposition 1 (Annex A 9.2), 16 match the last observed stage, 2 disagree (Section I.4) and 1 record could not be read.

Supplementary Table S10 lists the defects and limits that the round itself found; its first part is the shakedown's. On 15 November 2026 YouTube's own checks showed a warning in the shakedown, which is no defect of the tool (amendment B5). Protocol section 14 then called for a platform-warning note and a hold of at least 48 hours on new YouTube test publishes; no such note is in the journal, and a YouTube test publish was recorded about 29 hours later. In the shakedown's rows of the outputs, the must-be-zero entries `code_stamp_mismatches` (32; 309 corrected) and `confirmed_without_platform_read` (3) are positive and `wrong_code_delete_went_ahead` is unmeasured; they are not interpreted, as the tool's export holds no shakedown command. In the counted phase the X wait for Media Studio timed out before any press, and no Douyin release was confirmed by its own publish command (Supplementary Table S10, findings A and B).

## 7. Discussion

### 7.1 Implications for Software and Release Engineering

The study adds to work on release engineering (Humble & Farley, 2010; Adams & McIntosh, 2016) and on LLM-agent workflows in two ways. First, a release gate becomes a commit protocol when agents act (Section 2.4): where multi-agent frameworks coordinate handoffs mainly through role prompts (Wu et al., 2024; Hong et al., 2024; Qian et al., 2024), the controls that held in code here were a content digest and a receipt written before the irreversible step. Second, at-most-once moves work to people: of the 58 in-doubt cases of round two the tool's read-back closed 17 and the owner's look 41.

### 7.2 Engineering Lessons Learned

Lessons of the two rounds (unabridged: Section J.9): measure the wait before optimizing concurrency; preserve original state and never delete, repost or overwrite automatically; seal the protocol before agents run; and treat read-back as fallible, planning the person's independent look as an instrument.

### 7.3 Threats to Validity and Limitations

Of the sealed protocol's 53 limits, 21 are stated below by validity type (Runeson & H&ouml;st, 2009), with limits that arose in the round; Supplementary Table S11, part of this section, states the other 30 and three that are not in the protocol's list; two did not arise because the second site did not start (Table I.15, nos. 3 and 32; added limits: Section I.7; unabridged: Section J.7).

**Construct validity.** Round one's journal was exported by a step not in the repository, so its field selection cannot be repeated, and it records outcomes, not refused attempts (Section 6.1). Round one's native receipts, raw client logs and screenshots are not published. The blinded identical-task comparison of GPT and DeepSeek was not run, so no claim is made about relative model capability, speed or cost. Human approval is attested by the caller, not verified (Section 4.3). Round two's ground truth is the owner's look, recorded by an agent and confirmed daily, with a self-reported timestamp and no second looker. The gate wrapper records an agreed workflow, not an OS barrier: a local user or process can bypass it, and claim 1c is shown for agent names as typed. The tool's records are its own account: duplicates rest on the owner's look and the saved press counter (assumption A2), same-post edits on its read-back (Supplementary Table S11).

**Internal validity.** In round one the author built, operated and evaluated the artifacts, a single-researcher intervention (Sein et al., 2011; Wieringa, 2014). A local read discrepancy on the film's file remains unexplained (Section J.4). In round two operator and checker were both the owner's AI agents, the operator confirmed after the shakedown, not chosen at random; only an instruction kept the tool-building agent from reading the run list it drew; and the agent that wrote the protocol also drafted this article. The look was independent of the tool, not of the author (Sections 6.6 and I.5). Test posts were approved a day at a time (Section 3.4); no ethics committee reviewed the study. The tools were new, built with AI help and under repair until the freeze; parts of the sealed tool description relied on builder reports, not line-by-line code inspection by the protocol author. Three kinds of injected fault (C3, C4, the lost read-back after a delete) are switched on inside the tool and so test its failure path, not detection of a genuinely lost confirmation. Faults were unannounced but not blind, and their timing has limits (Section 3.4; Supplementary Table S11).

Three matters of process arose (Section I.7). The rule break entered for the twelve Bilibili uploads noted late (Section 6.6) names no person, and its rule word, `other`, is not in the protocol's table of rule breaks; two earlier outside uploads were also entered a UTC day late. The frozen look tool dropped a second-look reminder (Supplementary Table S10, defect 9), and one look fell outside its window. The frozen script was corrected once with the results in view (Section 3.4), which remains a threat, though four safeguards constrain it; one of the correction's three points moves a count toward the protocol's expectation (Table I.3).

**External validity.** Round one's evidence comes from one laboratory, one account per platform and a nine-day window. Platforms differ structurally, so latency figures do not transfer; the retry dilemma recurs wherever agents submit without server-side idempotency keys; transfer is expected analytically, by architectural similarity, not statistically (Flyvbjerg, 2006; Wieringa & Daneva, 2015). Later use of both artifacts, including by one external tester, was not recorded with this study's instruments and enters no figure. Layer 4's deletion branch rests in round one on offline tests only (Supplementary Table S6, row 10) and, tried live in round two on YouTube alone, stays Partly confirmed (Table 5).

Round two's evidence comes from one site, on Windows, with its own accounts, over an eleven-day counted phase; the two planned sites were not independent, and the second did not start. Every planned *n* that included second-site runs fell short, and nothing was repeated on other accounts or computers or by an independent team. Faults were limited to ended processes, a lost browser or confirmation, a changed plan and a set stop file, on private YouTube and Douyin posts, none after the press on X, Instagram or Bilibili. Private test posts may traverse a different platform path than public ones, and every executed test post used a short clip (Section 6.6). The gate governed only the study's runs, not the everyday publishing beside them on the same accounts; no timer started it, so round one's scheduled heartbeat was not retested on a schedule. AI agents are not deterministic; rules one agent followed may not bind another. The models changed during the round by the account owner's choice, their names rest on the owner's statements, and not every change was noted (Section J.3); differences between model periods would be observations, not model comparisons. Platform pages may change; most platforms' terms restrict automated access, and only the author's own accounts were used, with explicit authorization.

**Conclusion validity.** In round one the Instagram timing (412.217 s) and the heartbeat (31.175 s) are single instrumented observations, and client-side timing cannot separate transfer, processing and confirmation within the 380.551 s wait. In round two no failures in *n* runs bound a rate but do not establish safety; each bound assumes independent runs with one common chance of failure, which the design does not give, and with 24 counted fault runs the first bound cannot go below 11.8%, or 22.1% for one platform (Table 4), too wide to claim high reliability.

No record shows which build ran the 189 commands that the corrected output lists (Section 6.6); the check of Annex A 8.4 cannot reach zero in any round that exports the tool's journal—an inherent limitation of the measure as sealed (Section I.7). Supplementary Table S10 is compiled manually from the working defect log. Captured command output, the owner's words and screenshots are not published.

## 8. Conclusion and Future Work

The study's answers follow (at fuller length: Section J.9).

  - **RQ1.** Stage-gate principles can be expressed as four layers whose decisions are deterministic and testable (Section 4). No recorded run of round one called the gate function, and its journal cannot show a blocked attempt; in round two a wrapper called the function before every session, all 1,191 recorded gate decisions agree on replay, and none of the 20 changed plans went ahead. `planRun` binds only agents that call it, and the wrapper enforced it only for the study's runs at one site.

  - **RQ2.** A receipt saved as `UNKNOWN` before a single final press yields at-most-once automated submission under assumptions A1–A3, with the draft exception A4 (Proposition 1). Round one supports this with offline tests and two Douyin read-back timeouts handled without re-submission; round two with 0 duplicate posts after a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%) and 0 disallowed repeat presses in 42 tries (6.9%; six fell under A4), on private YouTube and Douyin posts only. Deletion ran live on YouTube alone; safety costs false in-doubt cases and pre-press stops.

  - **RQ3.** Local governance checks were small next to platform waiting in the one instrumented Instagram run, quality checks caught frame and audio defects, and the reporting protocol kept non-comparable cohorts apart. These are single observations of round one.

  - **RQ4.** At one site, no claim of the four layers was refuted on real accounts. The frozen analysis script prints the verdict "observed failures" due to one integrity count testing no claim: one command left no code stamp (corrected count: 189; same verdict word). Only four of the nineteen rows of the capability checklist are Confirmed; ten also required a confirmed try at the second site, which did not start, and five fell short at the owner's site. The paper therefore claims no more than the four rows confirm in the field, and the bounds are wide and assume independent runs.

These results support the mechanisms' design intent within the limits of a single case at one site (Section 7.3). Future work includes replication at the unstarted second site (19 planned runs); resolving the unconfirmed single-site checklist rows; completing paired concurrency timings and the blinded identical-task model comparison; stamping every command invocation; and validating all planned inputs against platform limits before a freeze.

## CRediT Authorship Contribution Statement

**Sole Author:** Conceptualization, Methodology, Software, Validation, Formal analysis, Investigation, Resources, Data curation, Writing – original draft, Writing – review & editing, Visualization, Supervision, Project administration. (Author identity is provided on the separate Title Page for double-anonymized peer review.)

## Funding

This research was supported by internal laboratory research and engineering resources (institutional affiliation omitted for double-anonymized peer review and disclosed on the separate Title Page) and received no specific grant from funding agencies in the public, commercial or not-for-profit sectors. Google Cloud promotional credits paid for video generation only after the evidence window of round one and for none of the study's test clips (in full: Section J.10). No vendor had any role in the study design, the data, the writing or the decision to submit.

## Ethics and Data Protection Statement

No ethics committee reviewed this study. The author chose this route on 10 November 2026, before the protocol of round two was sealed, and the protocol sets protections in place of a review (listed in Section J.10, part of this statement). Round one involved no participant other than the author. Round two ran on the author's own accounts, and every write on them had the author's own go-ahead; its test posts were private posts of plain test patterns, each removed at the end of its run; its published journal holds nothing that a person typed, and no cookies, tokens or sign-in files are published. The second site, planned with one consenting adult volunteer, did not start, and no data from it exists.

## Data and Code Availability Statement

All research data, sealed protocol files, frozen and corrected analysis scripts, and open-source artifact repositories are publicly available under the MIT licence (archived data and protocol commit `91251e8eec69f8f181fcb702a4ad555a6f92000a` with permanent Zenodo archival DOI; round-one evaluated software commit `75b7abcdd97de3e6a0b11df70742ea275d2422f2`; round-two frozen commits `0b04078`, `b6de2ae` and `c0d889d` at tag `round2-owner-close-20261129`; and present manuscript and supplementary sources at tag `paper-eaai-submission-v1`). Direct GitHub repository URLs containing the author's handle and the Zenodo archival record URL are provided on the separate Title Page and to the Editorial Office to preserve double-anonymized peer review. The captured output of commands, the secrets behind the pseudonyms and the account owner's own words, screenshots and working records are not published (unabridged: Section J.8).

## Declaration of Competing Interest

The author develops and maintains the open-source artifacts evaluated in this study (*Agentic Work Lab* and *PublishOps CrossCast*; institutional affiliation disclosed on the separate Title Page for double-anonymized peer review). The author plans to sell a separate add-on to *PublishOps CrossCast* (official-API publishing, operations reports and e-mail reminders); when this article was written and revised (November and December 2026) the add-on was not on sale and had produced no revenue, and nobody had been charged for *PublishOps CrossCast*. The add-on is not part of either evaluated version and is not needed to reproduce the study; favourable findings about the free tool could help its future sales. The author declares no other competing financial interests or personal relationships that could have appeared to influence the work reported in this paper.

## Declaration of Generative AI and AI-Assisted Technologies in the Manuscript Preparation Process

During the preparation of this work the author used Google Antigravity with Gemini models (Google) to produce the first draft of the manuscript text, tables and build scripts; Gemini (Google) to edit the prose of the revision that added round two; Claude through Claude Code (Anthropic) to check the reported figures against the data and code, to check and correct the reference list, to write the round-two protocol, the figure and table scripts and the LaTeX source, and to draft, restructure and condense the revisions; and Codex (OpenAI) to check every number of the revision that added round two against the frozen outputs. AI agents were also part of the studied system (Sections 3.3, 3.4 and 4.1). After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article. No AI tool is listed as an author (in full: Section J.10).

## References

  - Adams, B., & McIntosh, S. (2016). Modern release engineering in a nutshell—Why researchers should care. In *Proceedings of the IEEE 23rd International Conference on Software Analysis, Evolution, and Reengineering (SANER)* (pp. 78–90). IEEE.

  - Amershi, S., Weld, D., Vorvoreanu, M., et al. (2019). Guidelines for human-AI interaction. In *Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems* (pp. 1–13). ACM.

  - Bainbridge, L. (1983). Ironies of automation. *Automatica*, 19(6), 775–779.

  - Bakhshi, J., Matous, P., & Crawford, L. (2026). From control to adaptation: Mapping theoretical developments of project governance research. *Project Management Journal*, 57(3), 402–422.

  - Bass, L., Weber, I., & Zhu, L. (2015). *DevOps: A Software Architect's Perspective*. Addison-Wesley Professional.

  - Cooper, R. G. (1990). Stage-gate systems: A new tool for managing new products. *Business Horizons*, 33(3), 44–54.

  - Flyvbjerg, B. (2006). Five misunderstandings about case-study research. *Qualitative Inquiry*, 12(2), 219–245.

  - Garcia-Molina, H., & Salem, K. (1987). Sagas. In *Proceedings of the 1987 ACM SIGMOD International Conference on Management of Data* (pp. 249–259). ACM.

  - Getir Yaman, S., Ribeiro, P., Cavalcanti, A., Calinescu, R., Paterson, C., & Townsend, B. (2025). Specification, validation and verification of social, legal, ethical, empathetic and cultural requirements for autonomous agents. *Journal of Systems and Software*, 220, 112229.

  - Gray, J., & Reuter, A. (1992). *Transaction Processing: Concepts and Techniques*. Morgan Kaufmann.

  - Gregor, S., & Hevner, A. R. (2013). Positioning and presenting design science research for maximum impact. *MIS Quarterly*, 37(2), 337–355.

  - Helland, P. (2012). Idempotence is not a medical condition. *Communications of the ACM*, 55(5), 56–65.

  - Hevner, A. R., March, S. T., Park, J., & Ram, S. (2004). Design science in information systems research. *MIS Quarterly*, 28(1), 75–105.

  - Hong, S., Zhuge, M., Chen, J., et al. (2024). MetaGPT: Meta programming for a multi-agent collaborative framework. In *International Conference on Learning Representations (ICLR)*.

  - Humble, J., & Farley, D. (2010). *Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation*. Addison-Wesley.

  - Khoee, A. G., Wang, S., Feldt, R., Parthasarathy, D., & Yu, Y. (2026). GateLens: A reasoning-enhanced LLM agent for automotive software release analytics. *Journal of Systems and Software*, 240, 112961.

  - Kleppmann, M. (2017). *Designing Data-Intensive Applications*. O'Reilly Media.

  - Leite, L., Rocha, C., Kon, F., Milojicic, D., & Meirelles, P. (2019). A survey of DevOps concepts and challenges. *ACM Computing Surveys*, 52(6), 1–35.

  - Liu, J., Wang, K., Chen, Y., et al. (2026). Large language model-based agents for software engineering: A survey. *ACM Transactions on Software Engineering and Methodology*. Advance online publication. https://doi.org/10.1145/3796507

  - Liu, Y., Lo, S. K., Lu, Q., et al. (2025). Agent design pattern catalogue: A collection of architectural patterns for foundation model based agents. *Journal of Systems and Software*, 220, 112278.

  - Parasuraman, R., Sheridan, T. B., & Wickens, C. D. (2000). A model for types and levels of human interaction with automation. *IEEE Transactions on Systems, Man, and Cybernetics—Part A: Systems and Humans*, 30(3), 286–297.

  - Peffers, K., Tuunanen, T., Rothenberger, M. A., & Chatterjee, S. (2007). A design science research methodology for information systems research. *Journal of Management Information Systems*, 24(3), 45–77.

  - Qian, C., Liu, W., Liu, H., et al. (2024). ChatDev: Communicative agents for software development. In *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)* (pp. 15174–15186).

  - Runeson, P., & H&ouml;st, M. (2009). Guidelines for conducting and reporting case study research in software engineering. *Empirical Software Engineering*, 14(2), 131–164.

  - Saltzer, J. H., Reed, D. P., & Clark, D. D. (1984). End-to-end arguments in system design. *ACM Transactions on Computer Systems*, 2(4), 277–288.

  - Schneider, F. B. (1990). Implementing fault-tolerant services using the state machine approach: A tutorial. *ACM Computing Surveys*, 22(4), 299–319.

  - Sein, M. K., Henfridsson, O., Purao, S., Rossi, M., & Lindgren, R. (2011). Action design research. *MIS Quarterly*, 35(1), 37–56.

  - Shahin, M., Ali Babar, M., & Zhu, L. (2017). Continuous integration, delivery and deployment: A systematic review on approaches, tools, challenges and practices. *IEEE Access*, 5, 3909–3943.

  - Shinn, N., Cassano, F., Gopinath, A., Narasimhan, K., & Yao, S. (2023). Reflexion: Language agents with verbal reinforcement learning. In *Advances in Neural Information Processing Systems (NeurIPS)*, 36.

  - Shneiderman, B. (2020). Human-centered artificial intelligence: Reliable, safe & trustworthy. *International Journal of Human–Computer Interaction*, 36(6), 495–504.

  - Too, E. G., & Weaver, P. (2014). The management of project management: A conceptual framework for project governance. *International Journal of Project Management*, 32(8), 1382–1394.

  - Venable, J., Pries-Heje, J., & Baskerville, R. (2016). FEDS: A framework for evaluation in design science research. *European Journal of Information Systems*, 25(1), 77–89.

  - Wang, L., Ma, C., Feng, X., et al. (2024). A survey on large language model based autonomous agents. *Frontiers of Computer Science*, 18(6), 186345.

  - Whyte, J., Stasis, A., & Lindkvist, C. (2016). Managing change in the delivery of complex projects: Configuration management, asset information and 'big data'. *International Journal of Project Management*, 34(2), 339–351.

  - Wieringa, R. J. (2014). *Design Science Methodology for Information Systems and Software Engineering*. Springer.

  - Wieringa, R., & Daneva, M. (2015). Six strategies for generalizing software engineering theories. *Science of Computer Programming*, 101, 136–152.

  - Wu, Q., Bansal, G., Zhang, J., et al. (2024). AutoGen: Enabling next-gen LLM applications via multi-agent conversation. In *Proceedings of the Conference on Language Modeling (COLM)*.

  - Yao, S., Zhao, J., Yu, D., et al. (2023). ReAct: Synergizing reasoning and acting in language models. In *International Conference on Learning Representations (ICLR)*.
