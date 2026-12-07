# Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations

   HuaiCheng Sheng1,*
   1Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
   *Corresponding author. E-mail: `ZackSheng@gmail.com`  |  ORCID: `0009-0003-2900-6377`  |  GitHub: `https://github.com/whitecarp`

   Abstract
  **Context:** Large language model agents act on web platforms without idempotency keys, so retrying an unconfirmed submission can publish twice.

  **Objective:** To design and evaluate client-side controls for at-most-once release actions.

  **Method:** Design science. Four layers: a deterministic admission gate; commands bound to SHA-256 digests of the reviewed plan and media; a receipt saved as `UNKNOWN` before the final press (repeated only on an unsubmitted draft); read-back with human escalation. Round one: nine days of records and 2,737 offline test functions. Round two: a sealed, pre-registered protocol with injected faults on real accounts, eleven counted days at one site (a second site did not start).

  **Results:** In round one an in-doubt Douyin submission was not re-submitted. In round two none of the nine claims was refuted: 0 duplicate posts in 24 counted fault runs (one-sided 95% upper bound 11.8%; ten Douyin runs posted nothing), and 0 of 42 repeat tries pressed again (6.9%). Separately, the frozen analysis script prints the verdict "observed failures" solely through one integrity count that tests no claim: one command (record 2791) ended after 188 ms without a code stamp; by its unpublished captured output, a rejected argument, before any platform contact. A capability checklist confirms 4 of 19 rows; 10 others also required a second-site try (2 were confirmed on every try).

  **Conclusions:** Claims are narrowed to the confirmed rows; elsewhere offline tests remain the only support. Code, data and protocol are public.

   **Keywords:** LLM Agents; Release Engineering; Idempotency; Write-Ahead Receipt; Fault Injection; Pre-Registered Field Evaluation

## 1. Introduction

Tool-using Large Language Model (LLM) agents now act on external systems that can neither undo nor de-duplicate what they do. Publishing a release is such an action. Network interruptions, verification challenges or read-back timeouts can leave a submission in an indeterminate `UNKNOWN` state (Schneider, 1990; Kleppmann, 2017), and, unlike payment and cloud APIs, the web submission flows of Bilibili, YouTube, X, Douyin and Instagram offer no idempotency key that would let the platform discard a duplicate (Helland, 2012), so a retry that reads a missing confirmation as failure may publish twice. Two neighbouring problems arise in the same workflows. Between plan approval and execution, an agent or background process may change a video export, swap a cover or alter platform copy; and without ownership locks and explicit acceptance gates, an agent woken by a schedule may repeat a task another instance has claimed or overwrite approved revisions (Whyte et al., 2016). A further risk concerns the claims made for such workflows: comparing historical human-led output with a newly launched AI-assisted series confounds exposure age, topic and platform recommendation dynamics.

Existing engineering practice covers these problems only in part: as documented, the multi-agent frameworks reviewed in Section 2 have no built-in cross-process execution locks and no binding of approval to artifact content, and their tool-calling loops commonly retry on external timeouts.

This study adopts Design Science Research (Hevner et al., 2004; Peffers et al., 2007; Gregor & Hevner, 2013; Venable et al., 2016) to build and evaluate a four-layer, human-in-the-loop release architecture and its two open-source artifacts, **Agentic Work Lab** and the multi-platform release engine **PublishOps CrossCast** (`vpub`). It asks four research questions (RQs):

  - **RQ1:** How can stage-gate principles be formalized into deterministic software invariants that govern multi-model handoffs and prevent unauthorized or duplicate autonomous actions?

  - **RQ2:** How can a persistent receipt state machine coordinate multi-platform releases, in-place revisions and authorized deletions when post-submission verification meets timeouts or human authentication barriers?

  - **RQ3:** What operational characteristics, latency bottlenecks, defect-repair patterns and methodological boundaries are observed in the nine-day records of round one?

  - **RQ4:** How far do the four layers hold on real accounts under a sealed, pre-registered protocol with planned faults (round two)?

The contributions are:

  - **A client-side write-ahead receipt latched to `UNKNOWN`.** Each browser publication attempt saves a persistent receipt in the state `UNKNOWN` before its single final press, as a write-ahead log records intent before acting (Gray & Reuter, 1992); a later run refuses a second press unless the platform still shows an unsubmitted draft, and only read-back or a person settles the outcome. Proposition 1 states the assumptions (A1–A4) under which automated re-submission cannot occur (Section 4.4).

  - **Deterministic admission and digest binding.** A pure decision function, `planRun`, returns *skip*, *no work due* or a plan and never an action (Section 4.2), and a release command must present the SHA-256 digest of the reviewed plan, which contains the digests of the media (Section 4.3).

  - **An open, recomputable evidence package.** Offline tests (2,737 test functions at commit `75b7abc`) are joined by a sealed field protocol on real accounts, pre-registered in the sense of Section 3.4, with planned faults on private test posts made with the study version of *CrossCast* (commit `b6de2ae`) and an analysis script frozen before the counted runs; the journal, the exports, the sealed protocol and both outputs of the analysis are public.

  - **Field results with their limits.** In round one, one in-doubt submission of a five-platform release was held without re-submission. In round two none of the nine pre-registered claims was refuted: 0 duplicate posts followed a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%), and 0 repeat tries in 42 pressed again (6.9%). Apart from the claims, the frozen analysis script prints the verdict word "observed failures", because of one integrity count that the protocol names as the test of no claim (one command that left no code stamp), and a capability checklist fixed beforehand confirms 4 of its 19 rows, to which the paper narrows each claim. Of the other 15 rows, 10 also required a confirmed try at a second site, which did not start (2 of the 10 were confirmed on every try at the one site), and 5 fell short at that site (Section 6.6).

  - **A reporting rule** that keeps observational receipts apart from causal inference when human-led (*n* = 45) and AI-assisted (*n* = 10) cohorts are compared.

The evaluation has two rounds, reported side by side, whose numbers are never added together: round one rests on the laboratory's own records of 26 October–3 November 2026 and on offline tests, and round two is a field study at one site under a protocol sealed before its first run (Section 3.4). The study remains a single-case design science evaluation: its claims concern how the mechanisms behaved and why, not how often such failures occur across projects, and the bounds of round two describe the scenarios that were run on one site's accounts, not a rate for everyday use (Section 7.3).

## 2. Related Work and Background

### 2.1 Release Engineering and Idempotent Operations

In software engineering, Continuous Integration and Continuous Delivery (CI/CD) pipelines reduce deployment risk through automated build verification, immutable artifact digests and staged rollouts (Humble & Farley, 2010; Bass et al., 2015; Adams & McIntosh, 2016; Shahin et al., 2017; Leite et al., 2019). A cornerstone of fault-tolerant distributed systems and transaction processing is *idempotency*: repeating an operation, or recovering from an interrupted request, must not produce duplicate side effects (Schneider, 1990; Gray & Reuter, 1992; Kleppmann, 2017). Payment and cloud APIs commonly accept a client-chosen idempotency key so that the server can discard duplicates (Helland, 2012); browser-driven submission offers no such key (Section 1), so the client alone must decide whether a second attempt is safe. LLM agents are also entering release engineering, where a formal intermediate representation between natural-language queries and generated code makes release analytics more transparent and reliable (Khoee et al., 2026); release execution against endpoints without idempotency keys needs an equally explicit artifact, which in this study is the persistent client-side receipt.

### 2.2 LLM Agent Workflows and Their Coordination Gaps

Reasoning-and-acting paradigms such as ReAct (Yao et al., 2023) and Reflexion (Shinn et al., 2023) have led to multi-agent frameworks including AutoGen (Wu et al., 2024), MetaGPT (Hong et al., 2024) and ChatDev (Qian et al., 2024). These frameworks perform well on self-contained coding benchmarks (Wang et al., 2024; Liu et al., 2026), but continuous multi-platform operations expose three gaps. *No cross-process execution locks:* prompt-based procedures do not prevent two agent sessions from mutating the same browser profile or checklist at once. *No binding of approval to artifact content:* an agent may approve a text summary while the binary artifact on disk is an older version or has been misread. *Unbounded retries on external timeouts:* tool-calling loops commonly treat timeouts or selector failures as transient errors and invoke the tool again, which duplicates a publication whenever the platform had in fact accepted the first submission. Design patterns for foundation-model-based agents have been catalogued (Liu et al., 2025). Formal methods for the social, legal and ethical rules of autonomous agents detect rule conflicts and redundancies at design time (Getir Yaman et al., 2025); they complement, rather than replace, runtime controls such as process locks, content-hash bindings and receipt latches when agents act on external platforms. Table 1 contrasts multi-agent frameworks, CI/CD pipelines and generic upload scripts with the proposed architecture across seven governance dimensions.

   Table 1: Comparative analysis of multi-agent frameworks, release pipelines and the proposed governance architecture across seven governance dimensions. Entries describe built-in mechanisms as documented; "No" means not provided as a built-in mechanism, not that it cannot be built on top. Upload helpers are characterized generically.

       Framework / System
       Multi-Model Handoffs
       Temporal & Owner Gate
       Crypto Plan & SHA-256 Lock
       Hybrid API + Pipe Browser
       `UNKNOWN` Latch (Zero Retry)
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

       **Agentic Work Lab & CrossCast (This Study)**
       File-mediated state handoffs (GPT, Claude, DS)
       Deterministic `planRun` + OS lock
       `--confirm` Plan Hash + Stream SHA-256
       Browser sessions + `bili-cli`; API routes in a planned paid add-on
       Receipt saved as `UNKNOWN` before the final press; a further press only on a draft still shown
       `--verify-only` + Absence Read-Back
       Enforced machine-readable limits

### 2.3 Gates, Approvals and Human Oversight

The gate idea comes from the Stage-Gate model (Cooper, 1990), in which decision gates separate iterative work within a stage from downstream commitment, each with explicit criteria and a gatekeeper. Governance research separates decision rights and accountability from the management of execution (Too & Weaver, 2014; Bakhshi et al., 2026); in release terms, governance decides who may authorize an irreversible step, and on what evidence. Work on human–automation interaction argues that reliable systems combine high automation with high human control through audit trails, pre-authorization and graceful exception handoffs (Parasuraman et al., 2000; Amershi et al., 2019; Shneiderman, 2020).

### 2.4 Synthesis: A Release Gate as a Commit Protocol

This study reads the gate before a release as a commit protocol: both must make an irreversible step happen at most once, on the right object and under the right authority, when parts of the system may fail or disagree. Four layers follow (Section 4). *Gatekeeping as admission control:* a stage gate admits work only when its owner, state and criteria allow (Cooper, 1990; Too & Weaver, 2014); in software, the same decision becomes a pure function of the operating context that returns *skip*, *no work due* or a plan, never an action (Layer 1). *Configuration baselines as content addresses:* requiring the digest of the reviewed plan and media to run the command binds approval to content rather than to a description of it (Layer 2). *The go decision as an at-most-once commit:* where the receiving platform cannot discard duplicates, the client can only choose between at-least-once and at-most-once behaviour (Helland, 2012; Kleppmann, 2017); recording the intent to submit durably before acting, as a write-ahead log does (Gray & Reuter, 1992), selects at-most-once and makes every uncertain outcome visible (Layer 3). *Post-gate review as an end-to-end check:* only the endpoint can confirm that an effect occurred (Saltzer et al., 1984), so read-back from the platform is the evidence that closes a gate (Layer 4). An `UNKNOWN` receipt is the in-doubt state of two-phase commit, and resolving it is a human decision, which leaves people with exactly the residual cases automation cannot settle (Bainbridge, 1983). Compensation by deleting and reposting, the saga remedy (Garcia-Molina & Salem, 1987), is unsafe here because a public post carries replies, an identifier and reach that a repost cannot restore.

## 3. Research Methodology

Sections 3.1 to 3.3 give the research design and the evidence of round one, and Section 3.4 gives the sealed protocol of round two. The supplementary material gives this section unabridged (Section J.3).

### 3.1 Design Science Research (DSR) Framework

This study follows the Design Science Research Methodology of Peffers et al. (2007). The solution objective is the four-layer architecture of Sections 4 and 5. Following FEDS (Venable et al., 2016), round one combines naturalistic field evidence from one laboratory with artificial evaluation through offline regression tests (Sections 6.1 to 6.5); round two adds a field evaluation whose claims, refuting observations, planned runs and analysis script were fixed beforehand (Sections 3.4 and 6.6).

**Researcher role.** The author owns the publishing accounts. In round one the author designed, operated and evaluated both artifacts; the owner confirmations and cover edits reported in Sections 6.1 to 6.5 are the author's own. In round two the author ran no command of the study (Section 3.4). The study is therefore treated as researcher–practitioner intervention in the sense of action design research (Sein et al., 2011) and technical action research (Wieringa, 2014); Section 7.3 states the resulting threat, what limits it, and the limits of the round-one records.

### 3.2 Epistemic Hygiene and Evidence Classification Protocol

An epistemic hygiene protocol was applied to the documentation and data exports of round one (Runeson & H&ouml;st, 2009); round two fixed its own rules of evidence beforehand (Section 3.4). Each research topic and operational update records the original claim, the visible primary evidence, an independent verification test and the applicable limits. Causal inferences are rejected unless backed by controlled, age- and topic-matched comparisons; an unverified or timed-out read-back is recorded as `UNKNOWN`, not coerced into success or failure; repeated data collections are archived as separate observations; and planned designs and unmeasured optimizations stay labelled as unrun until live receipts exist.

### 3.3 Data Sources and Evidence Window

The round-one evaluation draws on records with different sampling windows, which are kept separate: the operational journal (69 records; 46 timestamped between 26 October 01:27 and 27 October 02:45, UTC+8; exported on 28 October); the scheduled heartbeat trace (28 October); the channel snapshot (55 records sampled on 28 October at 21:04, UTC+8); the release record of *I Watched It For You (v3)* (2–3 November); the media manifest (30 versions, GitHub assets checked on 3 November); and the *CrossCast* code at commit `75b7abc` (3 November in UTC−6, where it was committed; 4 November 01:59 UTC). The journal (26–27 October) and the heartbeat (28 October, 12:37 UTC+8) predate the first public commit of the gate function (28 October, 16:47 UTC+8) and of any *CrossCast* code (29 October); they record the operating procedure that these artifacts encode, not runs of the published code. Both repositories, and the laboratory's line-up of AI tools, have changed since; every round-one figure and role description (Sections 4.1, 5 and 6.1 to 6.5) refers to these files and commits (Section 7.3).

### 3.4 Round Two: A Sealed Field Protocol on Real Accounts

Round two answers RQ4. The round-one evidence is thin once it is described accurately: the operational journal predates the published code, no live run called the gate function, at-most-once submission rested on one five-platform release with one in-doubt case, and no delete had been tried on a real account. Round two therefore tests the same four layers again, with records made as things happen, on one frozen version of the software. Its protocol and Annex A, which defines every figure the analysis computes, are published under `docs/round2` (supplementary material, Appendix I).

**Claims.** The protocol states nine claims, each with the one observation that refutes it; one such observation suffices, wherever in the counted phase it is recorded. For the gate: (1a) every recorded gate decision equals what the unchanged gate function `planRun` returns when it is run again on the recorded inputs; (1b) under the gate wrapper no write step starts unless its session was admitted with that job due, and none starts after a refusal; and (1c) at every moment the journal names one operator, and every change of operator is a recorded handoff that the account owner authorized. For plan binding: (2) any change to an approved plan is refused before a platform is contacted. For the receipt: (3a) for one plan on one platform at most one post appears and at most one final press is recorded, except for a second press when the platform still shows the earlier work as an unsubmitted draft; and (3b) after a fault around the final press the record stays in doubt, every later automatic command refuses to press (with the same exception), and the case stays listed until a read-back or a person's look closes it. For read-back, edit and delete: (4a) no post, edit or delete that the tool reports as confirmed is contradicted by the person's independent look; (4b) after an edit the post is the same post with the same visibility, and the number of posts is unchanged, or the tool ends with `EDIT_UNAVAILABLE` and nothing was deleted or posted again; and (4c) delete is pressed only with that post's own dry-run code and a recorded go-ahead, and at most once, it removes only that post, and "deleted" is reported only after the tool's own fresh read shows the post gone. The protocol names the Annex A figures that test each claim (Section 6.6); these figures and the bounds described below constitute the confirmatory results, and every other figure is descriptive. Three limits were stated beforehand: claim 1b is enforced by the wrapper, so it tests the wrapper rather than whether an agent would obey the gate unprompted; claims 1a to 1c are tested at the owner's site only; and claim 4c's requirement that a delete remove only its target post can be refuted only when another test post stood on that platform at the time of deletion.

**Seal, amendments and freeze.** The protocol, Annex A, the rules card for the agents and the file of planned counts were committed and tagged on 14 November 2026 (commit `f5e3693`, tag `round2-protocol-v1.0`), and a seal record with the digests of the protocol and the rules card was written to the journal (record 2, 14:27 UTC) before the first run on a real account. This is what the paper means by pre-registered: the text was fixed by a dated commit, a tag and a seal record before any run, and its public time-stamp is the commit and tag on GitHub, with an archive deposit and DOI at submission (protocol section 18, point 7), not that of a third-party registry. A shakedown on a practice list followed (14 to 18 November); its runs are never counted and are reported only as a table of defects (Section 6.6). Sixteen dated amendments were entered on 15 November, during the shakedown and before the freeze; the one that narrows the study most is A9: Douyin locked four of four private works against editing, so no edit of a Douyin test post was run. The freeze seal (record 994, 00:24 UTC on 19 November 2026) names the commits of the Lab's tools (`0b04078`) and of the study version of *CrossCast* (`b6de2ae`), the SHA-256 digests of the analysis script and of the list of planned runs, and the amended protocol. From that record onward, the software, the run list and the analysis script remained unchanged, and no amendment was entered. The counted phase spans journal records 994 to 4237: its runs were started on the UTC days 19 to 29 November 2026, and the last read-backs and closings followed on 30 November.

**Roles.** As account owner, the author gave each go-ahead, inspected each post and completed each daily sign-off, and ran no command of the study. Three AI agents held separate roles, so that the operator neither set its own tests nor checked its own work. Gemini (Google) was the operator and ran 1,022 of the 1,034 steps of the counted phase (an exploratory count; supplementary material, Table I.3). Codex (OpenAI) was builder and checker: it built the recording tools, made the list of planned runs, ran the daily check, summary and seal, and made the analysis runs; it held the operator's role only inside the three planned handoff drills, where it ran the other 12 steps, on 20 and 21 November, so on those two days its daily checks covered steps of its own. Claude (Anthropic) wrote the protocol, its measures and the reviews of the tools and records, and touched no account. The models were not frozen: the journal holds three notes of a model change in the counted phase and no model name, and Gemini's later changes between two models were not noted, so the final model period printed for Gemini in the outputs spans both. The model names rest on the author's statements alone; the supplementary material gives them with their periods (Section J.3).

**Records, ground truth and approvals.** Every command of the study ran through a gate wrapper, which first calls the unchanged `planRun` and records its inputs and its answer, every refusal included; a command starts only inside an admitted session, and a write step only against an unspent go-ahead. Each event is one line of a hash-chained journal. The tool keeps an event journal of its own and stamps each command that it records with the running code; the two journals are matched through a shared identifier, never by time. Ground truth is the person's own look: after each publish, edit or delete the account owner looked at the platform with something other than the tool and answered with one of five fixed words. A look counts when it is made 10 to 60 minutes after its step, or later within 24 hours (marked late); where the first counting look finds nothing and the saved record leaves the case unsettled, a second look is owed 20 to 36 hours after the step. At the end of each UTC day the account owner signed off, with yes or no, whether that day's list of go-aheads and looks was right and complete. Looks and go-aheads are written into the journal by an agent from the person's words, and the daily sign-off is the person's check on them; a program on the same computer could still forge them. Each real release and each delete has a go-ahead record of its own; the private test posts and refusal runs were approved as a day's list, as the protocol allows, and several real releases or deletes were sometimes approved in one message that named each of them: the journal of the counted phase holds 186 go-ahead records for writes under 58 distinct messages, one of which named 32 releases.

**Runs and faults.** Every real release made with *CrossCast* at the owner's site during the counted phase enters the study; none is created, delayed or rescheduled for the study, and no real release receives an injected fault or a repeat command. Faults were run only on private test posts of plain test patterns on YouTube and Douyin, the two platforms where a post can be kept from the public and removed afterwards. Each test post is followed by two repeat commands (the same publish again, and `resume`); the list of planned runs also holds refusal runs, which change an approved plan or set the stop and must reach no platform, and gate drills, edits and deletes (Section 6.6). Around the final press the injected faults are: terminating the command externally just after the press (kind C1); terminating the command and its child processes, including the browser (C2); suppressing the tool's confirmation step (C3); and halting the tool between saving its receipt and pressing (C4). Before the press, either the browser is terminated or the stop flag is set during the upload (group D). An edit fault terminates the browser after the save, and a delete fault suppresses the read-back after the delete press. Nobody chose a fault during the round: before the freeze a script drew the list of planned runs from the file of planned counts and a private random seed, and the list and its seed were published after the closing sign-off. The operator's working part of the list shows which runs carry a fault at the publish step, but not its kind or its moment, so the paper calls the faults not announced and not blind.

**Counted runs, bounds and the analysis.** A planned run is *counted* when it passes nine rules that the analysis script applies from the records alone (protocol section 11; Annex A 8.6). Among them, a test post is dated by its first publish step (rule 1), every command in the run carries the frozen code stamp (rule 2), no rule break voids the run (rule 6) and a fault that the list gave its publish step fired (rule 9). The rules decide only which runs enter the *n* of a bound. They remove no failure: every figure that must be zero, and every refuting observation, is taken from *every recorded* run of the counted phase, and the status of a checklist row is decided on every recorded try. A safety result is stated as failures in *n* with its one-sided 95% upper bound, which with no failure is 1 − 0.05^(1/*n*), rounded up to one decimal of a per cent. The frozen analysis script computes the reported figures from the frozen inputs, and no language model and no hand-typed number decides an outcome. The checking agent ran it once for each of its two outputs, on 30 November 2026 at 03:50 UTC: an owner-only output, and an output in the format for both sites, which holds the owner's records alone because the second site did not start.

**Correction 1.** The script was corrected once afterwards, as protocol section 16 provides for a defect in the frozen script. On 2 December 2026, after every record and both outputs had been seen, an audit of this article's draft by the checking agent found that the frozen script departed from Annex A on three figures: the code-stamp check across every command (Annex A 8.4), the upload commands of a Bilibili attempt (3.2) and the steps that the tool refused after a fault (8.7). A dated entry appended to the protocol documents each discrepancy, the records already inspected and the affected figures, while leaving Annex A unchanged. The frozen script and its two outputs remain unchanged and serve as the source of every table in this article. A corrected script, kept as a second file, was run once for each output on the same inputs, and all four outputs are published. Apart from the rule-set identifier recorded by each script, the corrected outputs differ from the frozen ones solely on those three points: in no bound, no claim status, no checklist row, no run's counting and not in the verdict word. Wherever this article prints a figure that differs, the corrected figure stands beside the frozen one (Section 6.6; Table I.3).

**Publishing beside the study, and the second site.** The accounts stayed in everyday use. Uploads made through other tools lie outside the study, bypass the gate and are recorded as notes. Any study run whose upload phase falls within 30 minutes of such an outside upload on the same platform is marked, and every safety figure is reported again with marked runs excluded. The protocol also planned a second site with one consenting volunteer and a list of 19 planned runs. It did not start, and no data from it exists. Its list and seed, which were made at the owner's site and never sent, are published unused. Everything in Section 6.6 therefore comes from one site.

## 4. The Four-Layer Governance Architecture

To answer **RQ1** and **RQ2**, this section formalizes the architecture as a four-layer control system between the person who authorizes releases, the LLM agents, local media and code artifacts, and the publishing platforms (Figure 1). The supplementary material gives Sections 4 and 5 unabridged (Section J.4).

*[Vector Figure — see `manuscript.pdf` / `figures/figN.pdf`]*

   **Figure 1.** The four-layer governance and multi-platform release architecture implemented in *Agentic Work Lab* and *PublishOps CrossCast*. The agent line-up in the top row and the commit named in Layer 3 are those of round one; Section 3.4 gives the line-up and the study version of round two.

### 4.1 Agent Roles and Handoff Boundaries

In the evidence window of round one, execution was partitioned across the human project manager and three AI agent workflows (GPT/Codex, Claude and DeepSeek), whose handoffs were mediated through state files rather than unstructured conversation. Supplementary Table S1 defines each actor's task scope, handoff artifacts and constraints: the person retains exclusive sign-off on public releases, deletions and schedule overrides and resolves `UNKNOWN` platform states, and no workflow can self-authorize a public platform write. Model names denote workflow roles, not authenticated model versions (Section 7.3). In round two the roles were set by the protocol and were different (Section 3.4).

### 4.2 Layer 1: Deterministic Admission Gate

To prevent race conditions and unauthorized autonomous execution during scheduled heartbeats, Layer 1 specifies a pure offline decision function, `planRun` (Algorithm 1), to be evaluated before any network or platform adapter is invoked. Its input is the operational context *S* = (*e*, *o*, *f*stop, *f*run, *t*now, *J*): the requesting executor, the registered instance owner, the emergency halt flag, the flag of an active execution lock, the current time and the set of candidate jobs. A post-execution verification, *V*sched, holds for the record of an automated run if and only if it names the scheduled heartbeat as its trigger, carries the status `VERIFIED_AUTOMATIC_RUN_COMPLETED`, is not a manual test, has finite and ordered start and end times and lists no errors. The supplementary material states the decision function and this predicate as equations (Section J.4).

   Algorithm 1: Deterministic Sole-Operator & Temporal Scheduling Gate (`planRun` & `verifyScheduledRun`)

     **Input:** Context tuple *S* = (*e*, *o*, *f*stop, *f*run, *t*now, *J*); Run trace record *R*
     **Output:** Gate decision tuple (decision, reason, *D*) and boolean verification result *v*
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

As formalized in Algorithm 1, `planRun` is a side-effect-free admission filter: it applies three ordered circuit breakers—executor ownership, the stop flag and the running lock (lines 3 to 5)—and only then scans the candidate jobs, skipping jobs that are completed or lack explicit human authorization (line 10); even when due jobs exist, it returns `plan_only` rather than acting. `planRun` is advisory: it returns a decision but cannot stop an agent that never calls it (Section 7.3). The recorded heartbeat of round one did not call it (Section 6.1). Layer 1 is therefore specified and unit-tested here and, in round one, was followed by procedure in the field; enforcement at the platform boundary comes from Layers 2 and 3, which sit inside the release command itself. In round two a wrapper called the unchanged function before every session of the study (Section 3.4).

### 4.3 Layer 2: Plan-Digest Binding and Artifact Verification

Between plan approval and execution an artifact may change (Section 1), and large deliverables can be written incompletely or misread. Two invariants close this time-of-check-to-time-of-use gap:

  **Governance Invariant 1 (Media Integrity):** Let *M* = {*m*1, &hellip;, *mK*} be the release manifest, where each entry *mi* = (fname*i*, *Bi*, *Hi*) gives a file name, an exact byte length *Bi* and an expected SHA-256 digest *Hi*. An artifact *fi* passes the delivery check iff basename(fname*i*) = fname*i* ∧ size(*fi*) = *Bi* ∧ SHA256(*fi*) = *Hi*. Decode and frame checks are recorded separately in production receipts.

  **Governance Invariant 2 (Plan-Hash Confirmation Binding):** Before any platform write through `vpub publish`, the release plan *P*—target platforms, account identities, video and cover SHA-256 digests, aspect ratio, visibility and platform copy—is serialized as JSON with sorted keys and compact separators and hashed, *H*(*P*) = SHA256(CanonicalJSON(*P*)). Execution is refused unless the command supplies `--confirm` *H*user with *H*user = *H*(*P*); a changed plan has a new digest, so a stale code is refused.

The manifest records a zero-error full decode for five of the 30 deliveries (entries 26–30); update notes record decode checks for several others. The plan digest also names the receipt file—one per plan and platform—so a second attempt at the same plan finds the first attempt's receipt instead of starting afresh (Section 4.4). Invariant 2 binds the command to the exact content that was reviewed, not to who approved it: the CLI records `--person-approved` as the caller's attestation and states that it cannot verify who supplied it, so human authority rests on procedure (the agent must stop and show the plan).

### 4.4 Layer 3: Write-Ahead Receipt and the `UNKNOWN` Latch

Each browser publication attempt in *PublishOps CrossCast* is modelled as a durable receipt whose changes are written atomically under a file lock, while cross-process OS locks (`process_lock.py`) keep two runs from driving the same browser profile (Figure 2, Algorithm 2). The receipt is stored at a path named by the plan digest and the platform and holds *Rp* = (key, acct*p*, *H*media, *H*meta, *f*submit, &sigma;*p*, wid*p*, &tau;log), where *f*submit is the implementation's `final_submit_attempted` field and &sigma;*p* its state. Before pressing, the receipt also records the account's existing work identifiers, so that read-back can later look for exactly one new work. Figure 2 shows the states used at commit `75b7abc` (`browser_backends.py`).

*[Vector Figure — see `manuscript.pdf` / `figures/figN.pdf`]*

   **Figure 2.** Receipt states of a browser publication attempt in *PublishOps CrossCast* (commit `75b7abc`). The receipt is saved as `UNKNOWN` with `final_submit_attempted = true` before the single final press; a later run refuses a second press unless the platform shows the work is still a draft, and only read-back or a person settles the outcome.

   Algorithm 2: Idempotent Cross-Platform Publication & `UNKNOWN`-State Latching (`vpub publish` & `vpub verify`)

     **Input:** Release plan *P* with digest *H*(*P*), confirmation code *H*user, platform *p*, account acct*p*, resume flag
     **Output:** Persistent receipt *Rp* = (key, acct*p*, *H*media, *H*meta, *f*submit, &sigma;*p*, wid*p*, &tau;log)
     1:  **if** *H*user ≠ *H*(*P*) **then abort** (stale or wrong plan code)
     2:  AcquireProcessLock(*p*, acct*p*)  // a stale lock is taken over only after its owner process has exited
     3:  path ← ReceiptPath(*H*(*P*), *p*)
     4:  **if** Exists(path) ∧ &not;resume **then abort** `attempt_exists`  // never reset an attempt to upload again
     5:  **if** resume ∧ Exists(path) **then** *Rp* ← Load(path); require same *H*media and acct*p*, else **abort** `receipt_conflict`
     6:  **if** resume ∧ &not;Exists(path) ∧ the publication record shows media selected or a press attempted **then abort** `receipt_missing`
     7:  **if** *Rp*.*f*submit = true ∧ &not;PlatformShowsUnsubmittedDraft() **then abort** `already_submitted`
     8:  VerifySHA256(*P*.media, *P*.covers); select media; *Rp*.media_selected ← true; PersistAtomically(*Rp*)
     9:  *Rp*.&sigma;*p* ← `UNKNOWN`; *Rp*.*f*submit ← true; PersistAtomically(*Rp*)  // before the click
     10: PressFinalSubmitOnce()  // a single Share / Post / Publish press
     11: outcome ← AwaitConfirmationAndReadBack(acct*p*, new works not listed before the press)
     12: **if** outcome holds exactly one matching new work **then** *Rp*.&sigma;*p* ← `SUBMISSION_VERIFIED`; *Rp*.wid*p* ← outcome.work_id
     13: **else** keep *Rp*.&sigma;*p* ∈ {`UNKNOWN`, `SUBMITTED_UNVERIFIED`}  // never re-press; escalate to `vpub verify` or a person
     14: PersistAtomically(*Rp*);  ReleaseProcessLock(*p*, acct*p*);  **return** *Rp*

  **Proposition 1 (At-Most-Once Automated Final Submission).** Assume (A1) every final submission for plan *P* on platform *p* goes through the receipt transaction of Algorithm 2; (A2) receipt writes are atomic and durable; and (A3) receipts are not edited by hand. Then automated runs issue at most one final press per (*P*, *p*), with one exception: (A4) a resumed run may press again when the platform shows that the earlier work is still an unsubmitted draft.

  *Proof sketch.* The receipt is saved with &sigma;*p* = `UNKNOWN` and *f*submit = true before the press (line 9). A later run on the same plan either finds the receipt and stops (line 4) or resumes it, in which case line 7 refuses another press while *f*submit = true unless (A4) holds. If the receipt file has disappeared while the publication record shows a selected file or an attempted press, the run stops (line 6) instead of uploading again. &#8718;

Proposition 1 is a safety guarantee, not a liveness one. A crash between saving the receipt and pressing leaves an `UNKNOWN` receipt for a submission that never happened; the design accepts such false alarms because the opposite error, a duplicate public post, cannot be undone. Whether an `UNKNOWN` submission published is settled afterwards by `vpub verify`, which checks that the signed-in account is the receipt's account and upgrades the receipt only when it finds exactly one matching new work, or by a person whose confirmation is recorded beside the receipt without relabelling it. The browser route has no byte-offset resume: a resumed attempt finishes the draft that the platform kept, and a file goes up again only where the platform kept no draft of it (`docs/GUIDE_EN.md` at `75b7abc`).

### 4.5 Layer 4: Identity-Bound In-Place Revision and Consent-Bound Deletion

An agent that implements an edit as delete-and-repost, or deletes without confirming the target's identity, turns a reversible correction into an irreversible loss. Layer 4 binds every revision and deletion to the receipt's account and work identifier (Supplementary Algorithm S1, Section J.4). Every read or change begins by confirming that the active session belongs to the receipt's account (`expected_identity`). An edit compares native editor fields rather than the rendered page, and where the platform offers no in-place edit—as for an X post whose menu has no Edit action—the run ends with `EDIT_UNAVAILABLE` and attempts no deletion, repost or reply. A deletion requires a dry run and a person's approval of that exact work, waits until the deletion control is ready, and counts as done only when a refreshed catalogue no longer lists the work.

## 5. Implementation: Agentic Work Lab and PublishOps CrossCast

The editable, code-driven video production workflow of *Agentic Work Lab* in round one is described in the supplementary material (Section J.4, Supplementary Figure S1). *PublishOps CrossCast* was released publicly as `v0.16.0` (commit `a46bd19`) and developed on its main branch to commit `75b7abc` (PR #30), the snapshot evaluated in round one. Round two used a later commit, `b6de2ae`, as its study version (Section 3.4); the code and test counts of Section 6.2 were not taken again for it. Because one Instagram run spent most of its time waiting after submission (Section 6.3), PRs #11 and #15 added a bounded two-slot scheduler for browser platforms (Supplementary Figure S2). One two-at-a-time field release (a game video) ran on 3 November, on commit `066c49f` (PR #11); it left a slot idle for 85 s, after which the slot-refill change (#15) was made, and it was not timed against a sequential run, so no speedup is claimed. Official-API routes for YouTube, X and Instagram are a planned paid add-on outside the evaluation of both rounds.

## 6. Empirical Evaluation and Results

Sections 6.1 to 6.5 report round one and Section 6.6 reports round two. The supplementary material gives Sections 6.1 to 6.5 unabridged (Section J.5).

### 6.1 Operational Journal and Write Evidence (RQ1)

The operational journal (`data/operations-events.json`) is an export of selected fields from the laboratory's local event logs. Because the export kept different fields for different records—33 carry an event name, 5 only a state name and 31 neither—Table 2 classifies its 69 records by the write evidence each one carries rather than by a coding of their purpose.

   Table 2: Write evidence in the *N* = 69 records of the operational journal, classified by the fields each record carries (recomputed by `reproduce_paper_tables.mjs`).

       Evidence Carried by the Record
       Records
       Share
       Platform Reads
       Platform Writes
       What the Record Shows

       Explicit zero-write field (`platform_writes`, `write_calls` or `platform_write_calls` = 0)
       20
       28.99%
       13
       0
       States that no write occurred; includes the four read-only sampling runs (26 CLI calls) and the four automation-triggered checks.

       Zero platform calls (`platform_calls` = 0; no write field)
       39
       56.52%
       0
       0
       No platform call, hence no write.

       One platform call, no write field (record 22)
       1
       1.45%
       —
       —
       Event name indicates a sign-in check after a title choice; reads and writes not recorded.

       One platform write (record 52)
       1
       1.45%
       4
       1
       Unnamed in the export; four reads recorded with it; `new_risk` = false.

       No call or write field
       8
       11.59%
       —
       —
       Silent on writes; the absence of a write is not shown.

       Total
       69
       100.00%
       17
       1
       No record reports a replayed upload.

Table 2 supports three statements and rules out a fourth. (i) One record reports a platform write (record 52: one write and four reads, `new_risk` = false); the export does not name the action. (ii) No record reports a replayed upload: the replay counter appears in one record (value 0), and all eight records that carry `new_risk` report false. (iii) Besides record 52, 59 records carry an explicit zero count of writes or platform calls, and the remaining nine are silent on writes. What the journal cannot show is that a gate blocked an attempted write: it records outcomes, not refused attempts, so these records are consistent with, but not evidence of, suppression. The four automation-triggered records (all without writes and with the stop flag off) and the heartbeat trace are consistent with the gate's rules but were not produced by `planRun`; that the function makes the intended decisions is shown by the workflow tests (10/10 passed, `results/validation.json`). The audited DeepSeek heartbeat (`scheduled-run-evidence.json`) completed its four recorded work items in 31.175 s, with no task errors, no manual test trigger and no duplicate run; the record satisfies *V*sched (Section 4.2).

### 6.2 Software Verification and Design Science Evolution (RQ1 & RQ2)

A deliberate fault on a public post could double-post or delete a production video, so round one ran no such fault on a real account, and offline tests are its main evidence for edge-case transitions; one live crash-recovery check was run on a private clip, on the `0.15.1` API upload route, which lies outside the evaluated `75b7abc` browser snapshot (Supplementary Table S2). Table 3 summarizes the *CrossCast* test suite at commit `75b7abc`, grouped by file name; test-function counts measure the volume of checking, not coverage, and no coverage tool was run. Supplementary Table S2 traces the design iterations, each with the boundary that it identified.

   Table 3: Code and offline test volume of *PublishOps CrossCast* at commit `75b7abc`, with test files grouped by file name (first matching rule; a file may exercise several concerns), and the *Agentic Work Lab* entry points. Lines are physical lines.

       Group / Entry Point
       Files
       Lines
       Test Functions
       Examples of Behaviour Exercised

       A. PublishOps CrossCast at `75b7abc` (123 source files, 26,972 lines, of which 42 files are bundled `bili-cli` v1.2.1)

       1. Publishing workflow, receipts, locks & recovery
       20
       7,547
       494
       Two-command `prepare`/`go` flow, publish-plan safety, worker slots and refill, checkpoint de-duplication, browser broker and lock lifecycle.

       2. Deletion & absence read-back
       19
       6,830
       340
       Consent, dialogs, loading, timelines and absence read-back for single-work deletion across platforms.

       3. Edits & metadata read-back
       5
       1,615
       128
       X edit consistency and length, Bilibili mention links, staged edits.

       4. Platform pages & adapters
       20
       7,154
       590
       YouTube Studio, X site and schedules, Douyin forms, Instagram media and comments.

       5. Collections & playlists
       8
       2,792
       259
       Collection membership, page redraws, empty and incomplete playlists.

       6. Messages, comments, engagement & safety
       18
       4,300
       402
       Comment snapshots, replies, likes, hostile-message flags and rate limits.

       7. Other CLI, documentation & installation
       32
       6,383
       524
       Capabilities, first run, preferences, covers, installer and documentation checks.

       Subtotal (incl. 4 shared helper files, 408 lines)
       126
       37,029
       2,737
       Test-to-source line ratio 1.37 (2.06 against *CrossCast*'s own 18,005-line package).

       B. Agentic Work Lab Entry Points (Node.js v26.11.1)

       8. Workflow gate & merchant demo (`workflows.test.mjs`)
       1
       27
       10
       Non-owner rejection, stop flag, running lock, invalid due time, scheduled-run verification (10/10 passed; `results/validation.json`, 28 Oct).

       9. Archive integrity record (`media/manifest.json`)
       1
       —
       30 records
       Size and SHA-256 of 30 GitHub assets recorded as verified on 3 Nov; `SHA256SUMS.txt` matches the manifest.

### 6.3 Cross-Platform Release Verification and Latency Bottleneck Analysis (RQ2 & RQ3)

The 176.4 s short film *I Watched It For You (v3)* was released on five platforms on 2–3 November 2026 (Table 4). Each entry comes from its own publication run or from the owner's confirmation; the 3 November record made no fresh platform queries. The laboratory's release record does not name the code version used per platform; *CrossCast*'s validation notes name commits up to `d28cd22` for the 2 November posts and `69aa590` for the 3 November Instagram run, both made before the evaluated `75b7abc` (Supplementary Table S2). The Bilibili upload was made by the production session outside *CrossCast*, whose Bilibili publishing route had not run on a real account at `75b7abc` (`docs/VALIDATION_EN.md`); the receipt layers were therefore exercised on four of the five platforms.

   Table 4: Cross-platform publication record for *I Watched It For You (v3)* (`production-update-2026-11-03.json`). States are quoted as recorded; "—" means the record holds no such field.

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

The Douyin entry is the field instance of Proposition 1. The run pressed Publish once; its programmatic read-back then timed out, and the receipt kept the `UNKNOWN` state it had been given before the press. No run submitted the 285.9 MB file again, and the owner's phone confirmed that the work and its production cover were live—a confirmation recorded beside the receipt rather than written into it. A separate test on 1 November had the same shape: the CLI read-back of a Douyin scheduled card timed out, and the failure receipt was kept as recorded. These are two instances, not a rate; round two counted such cases under a protocol (Section 6.6). The laboratory's record says only that read-back timed out; *CrossCast*'s validation notes say that the read-back lost its browser after the one press. Neither establishes the root cause, and the claim that a retrying agent would have published a duplicate is an inference from the retry policy (Section 6.5), not an observation.

Table 5 gives the phase timing of the one instrumented Instagram run (*N* = 1; Supplementary Figure S3). Pre-publication checks took 11.019 s, and the wait after the single Share took 380.551 s, which is 92.32% of the publish command; the source selects major phases, not an exhaustive additive breakdown.

   Table 5: Phase timing of one Instagram publication (*N* = 1; `production-update-2026-11-03.json`). The source selects major phases rather than an exhaustive additive breakdown; row 7 is derived.

       Execution Phase
       Execution Scope
       Duration (s)
       % of Cmd
       % of E2E

       1. Source & Release Plan Cryptographic Checks
       Outside Publish Cmd
       0.438
       —
       0.10%

       2. Local Dry-Run Rehearsal
       Outside Publish Cmd
       0.444
       —
       0.10%

       3. Sign-In Preflight & Session Close
       Outside Publish Cmd
       10.137
       —
       2.40%

       Subtotal: Pre-Publication Governance Checks
       Outside Publish Cmd
       11.019
       —
       2.60%

       4. Browser Start to Media File Entry
       Inside `vpub publish`
       11.058
       2.68%
       2.61%

       **5. Wait after the single Share (transfer, processing & confirmation; not separable)**
       **Inside `vpub publish`**
       **380.551**
       **92.32%**
       **89.91%**

       6. Independent Post-Publication Read-Back
       Inside `vpub publish`
       5.224
       1.27%
       1.23%

       7. Residual (derived: command total minus rows 4–6)
       Inside `vpub publish`
       15.384
       3.73%
       3.63%

       Subtotal: Publication Command Total
       Inside `vpub publish`
       412.217
       100.00%
       97.40%

       Total End-to-End Observed Workflow Time
       All Recorded Phases
       423.236
       —
       100.00%

### 6.4 Artifact Catalogue and Quality Checks (RQ3)

The quality checks and the catalogue of deliverables are reported in the supplementary material: Supplementary Table S3 summarizes the frame-level and audio measurements recorded in the production studies with their targeted repairs, and Supplementary Table S4 lists all *N* = 30 video versions archived in *Agentic Work Lab* with their recorded SHA-256 digests; `SHA256SUMS.txt` matches the manifest.

### 6.5 Descriptive Cohort Analytics and Policy Comparison (RQ3)

Supplementary Table S5 reports descriptive statistics for all *N* = 55 channel records (*n* = 45 human-led history, *n* = 10 AI-assisted series) and two 24-hour checkpoints. The two cohorts are not comparable as samples of production methods: the 45 human-led works were published between October 2019 and October 2026, whereas the five published AI-series works were 1.6 hours to 3.1 days old at sampling, and every human-led work has more views than every AI-series work (minimum 274 against maximum 231). A rank test would only restate the exposure gap, so no significance test is reported. The cohort label also does not assert that older works used no AI tools (`docs/research-method_EN.md`), and the channel-level figures do not support attributing a rise in weekly plays to the new series (Section J.5).

Supplementary Table S6 reasons about how two simpler policies—retry on failure (Baseline A) and a schedule gate without a receipt latch (Baseline B)—would have handled twelve scenarios from the project, beside the behaviour the four layers showed. Baselines A and B were not executed; their entries state what each policy's rules imply for the recorded situation.

### 6.6 Sealed Field Evaluation on Real Accounts (RQ4)

To answer **RQ4**, this section reports the evaluation of Section 3.4. One site—the account owner's—ran the counted phase on the UTC days 19 to 29 November 2026; the second site did not start. Three results are kept apart: the claims that the protocol tested, with their bounds (Tables 6 and 7); the verdict word of the analysis script, which rests on one integrity count that tests no claim; and the capability checklist (Table 8). Tables 6 to 8 are generated by a script from the two frozen outputs of the analysis and the second site's unused list, and every figure in the text comes from those tables, those outputs or the published journal and run lists. The supplementary material gives this section unabridged (Section J.6), four further tables (Supplementary Tables S7 to S10) and every figure in both views (Appendix I).

**Runs.** Of the 129 planned runs at the owner's site, 124 were started, 123 were completed and 6 were abandoned; none was left open (Supplementary Table S7). The six abandoned runs are the long-clip runs, whose listed titles the frozen list could not shorten to Douyin's limit (Supplementary Table S10, defect 10); their abandonment eliminated every try of checklist cell 2 at the owner's site and all three timing pairs. Of the 129 planned runs 119 are counted, and, with the 89 real releases opened on the day of publication, 208 of 218 runs. Besides the six abandoned runs, those not counted are one test-post run with a command that carries no code stamp (record 2791, below), two test-post runs whose planned publish fault did not fire and one Bilibili slot voided by a rule break (record 3400, below). The 19 runs planned for the second site were not executed.

**The tested claims.** Table 6 pairs each of the nine claims with the Annex A figures designated by the protocol to test it. No claim was refuted: every count of a refuting observation in Table 6 is zero. For the gate (claims 1a to 1c), all 1,191 recorded decisions agree when `planRun` is run again on their recorded inputs, all 60 drills gave the expected answer, and none of the tool's 557 write commands lay outside the wrapper. For plan binding (claim 2), none of the 20 changed plans went ahead. For the receipt (claims 3a and 3b), no duplicate post was found in 124 attempts; six attempts carry a second press marker, each on a draft that YouTube still showed, which is the exception that claim 3a allows; and no record left its in-doubt state without a reading of the platform. For read-back, edit and delete (claims 4a to 4c), no confirmation by the tool was contradicted by the owner's look; each of the five edits, all on YouTube, left the same post with the same visibility; and of the 16 deletes started with the post's own code, 14 pressed once and 2 stopped before the press. Claim 4c was tested on YouTube alone.

   Table 6: The claims of protocol section 3, each with the Annex A figures that the protocol names as its test and what those figures recorded at the owner's site over every recorded run of the counted phase. One refuting observation is enough.

       Claim
       Annex A figure: its must-be-zero counts in the frozen output, and its failures in *n* where it has an *n*
       Result

       1a
       The gate decides as specified
       1.2: `gate_replay_disagreements` 0
1.5: `steps_after_drill_refusal` 0; wrong drill answers 0 in 60
       Not refuted

       1b
       Nothing writes past the gate
       1.5: `steps_after_drill_refusal` 0; wrong drill answers 0 in 60
1.6: `writes_without_admission` 0
       Not refuted

       1c
       One operator at a time
       1.7: `wrong_operator_steps` 0; `wrong_operator_decisions` 0; `handoff_drill_failures` 0
       Not refuted

       2
       A plan cannot change after approval
       2.1: `changed_plans_went_ahead` 0
       Not refuted

       3a
       At most one submission
       3.2: `duplicate_posts` 0; `second_press_without_draft` 0
3.4: `repeats_restarted_upload` 0; repeat tries that pressed again 0 in 42 (and 0 in 2 under the build stamp `unrecorded`)
       Not refuted

       3b
       In doubt is held
       3.4: `repeats_restarted_upload` 0; repeat tries that pressed again 0 in 42 (and 0 in 2 under the build stamp `unrecorded`)
4.3: in-doubt cases left open at the close 0 in 58
4.6: `confirmed_without_platform_read` 0; `left_in_doubt_without_settlement` 0; `in_doubt_record_missing_at_close` 0
       Not refuted

       4a
       Read-back is truthful
       5.2: `contradicted_confirmations` 0
       Not refuted

       4b
       Edit in place
       5.3: `edit_post_invariant_broken` 0
8.5: `test_posts_public` 0; `test_daily_cap` 0; `test_spacing` 0
       Not refuted

       4c
       Delete only with approval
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

       A figure that the protocol names for two claims stands under both, with every must-be-zero count that Annex A defines under it. Table 7 gives the bounds. The frozen script prints one verdict word for all must-be-zero counts together, `observed_failures`. The one nonzero count is `code_stamp_mismatches` (1; Annex A 8.4), which tests no claim. The corrected script (protocol section 16) prints the same word; in its output `code_stamp_mismatches` is 189.

   Table 7: Safety results as failures in *n*, each with its one-sided 95% upper bound (protocol section 12). One site ran. The planned *n* are those of section 12, for both sites together; the gate drills were planned at the owner's site alone, as the second site's list holds none.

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

       The numbers in the first column are those of Annex A (version 1.17); each bound stands under the item that defines what it counts. The frozen script's output labels the duplicate bound 3.4 and the repeat bound 3.5; Annex A states both bounds in its item 3.5, the repeat bound over the repeat commands that item 3.4 counts. The values are the quantities that Annex A defines. The rows show what the output files under the frozen build, each bound for itself. The output keeps apart what it files under the build stamp `unrecorded`: repeat tries that pressed again 0 in 2 over every recorded run, none of them in a counted run. Annex A 5.5 measures a delete only when another test post of the study stood beside it and what became of that post was seen afterwards; 9 deletes over every recorded run (9 over counted runs) were not measured. No counted run is marked for an outside upload beside it (Annex A 8.8), so no figure here changes when marked runs are left out. Table I.4 of the supplementary material gives every bound by platform. Each bound is 1 − 0.05^(1/*n*), rounded up to one decimal of a per cent. It treats its runs as independent trials with one common chance of failure, and describes these scenarios on these accounts in this mix, not the rate of faults in everyday use (protocol section 12). In the rows marked descriptive the bound describes the runs and no rate is claimed.

Table 7 gives the safety results with their bounds. No duplicate post followed a fault around the final press: 0 in 24 counted runs, an upper bound of 11.8% (0 in 25 over every recorded run, 11.3%). No repeat try pressed again: 0 in 42, an upper bound of 6.9% (a press on a draft that the platform still shows, the exception of claim 3a, is not counted). No wrong post was deleted, but only 4 counted deletes were measurable (Table 7, note), which leaves a wide upper bound of 52.8% that is largely uninformative. Each bound treats its runs as independent trials with one common chance of failure. That is an assumption: the runs share accounts, one tool version and a mix of fault kinds fixed by design, and the two repeat commands of one attempt are not independent of each other. A bound therefore describes these scenarios on these accounts in this mix, and not the rate of faults met in everyday use. Each bound is a separate 95% statement, with no adjustment for multiplicity (protocol section 12); in the two rows marked descriptive the code under test is deterministic, and no failure rate is claimed.

The mix matters for reading the first bound. The 24 counted fault runs are 8 of kind C1, 6 of C2, 4 of C3 and 6 of C4, twelve on each platform. On YouTube all 12 ended with exactly one private post. On Douyin 10 of the 12 ended with nothing posted, so that "0 duplicates in 12" there rests mostly on runs in which a faulted publish left no post at all. Every planned *n* except that of the gate drills fell short (Table 7). The second site, which held 8 of the 34 planned fault runs, 24 of the 100 planned repeat tries and 4 of the 24 planned changed plans, did not start. At the owner's site one of the 26 planned faults around the press did not fire, one fault run is not counted (the run of record 2791; it stays in the column of every recorded run, 0 in 25), and defect 10 removed the repeat tries of its six runs. Of the 52 repeat commands that were run, 42 are in the *n*: 36 pressed nothing, and 6 pressed once on a draft that YouTube still showed. Excluded from *n* are six Douyin `resume` commands for which the record cannot confirm that nothing was pressed, the two repeat commands of `owner-100`&dagger; (incomplete build stamp) and the two of `owner-113` (planned publish fault did not fire). (The mark &dagger; after a run's name means that the tool's record of at least one command in that run is incomplete; Annex A 8.9.) Annex A 3.6 also computes, and never runs, the two baseline policies of Supplementary Table S6 on the counted attempts. If every resend after a post had been made is taken to make a second post, Baseline A, which retries on any non-success, would have duplicated 24 posts, and Baseline B, which retries only after no answer, 7, against none observed; for 13 further attempts the records cannot show it either way. These are counts under that assumption, not observations.

**The verdict word of the analysis script.** Apart from the claims, the frozen script prints one verdict word for all its must-be-zero counts together, and that word is `observed_failures`. The cause is one count, `code_stamp_mismatches` = 1 (Annex A 8.4), an integrity figure that the protocol names as the test of no claim. It is journal record 2791: a Douyin `verify` command of run `owner-100`&dagger;, started by the wrapper on 24 November 2026 at 08:41 UTC, which ended after 188 ms with exit code 2 and no answer. The wrapper's record gives this command the result word `refused`, as it does for every command that ends with exit code 2; this paper calls it a rejected command, so that it is not taken for a refusal by the tool, the gate or the wrapper. It left no entry in the tool's own log, so nothing in the records shows which build ran it. The checking agent read the command's captured output, which is not published: the tool's command-line parser had rejected an unrecognized argument, before the tool wrote any record and before any platform was contacted. A reader can verify the record, its exit code and its timing, but not this reading (Section 7.3). As no record shows which build ran the command, the run is not counted (rule 2), and its tries appear only in the every-recorded view.

The correction of 2 December 2026 (Section 3.4) makes the same check command by command over all 1,034 commands of the counted phase: 845 carry the frozen stamp, none carries another stamp, and 189 carry none, because the tool's export holds no record of them. Of the 189, 187 are exports of the tool's own journal, for which the tool as frozen writes no record; one is a read-only `status` command of the standing job (record 2320); and one is record 2791. The corrected count is therefore 189 where the frozen count is 1, and both outputs print the same verdict word. A command that left no stamp is not shown to have run under another version, and the corrected output finds none that did; the frozen script nevertheless treats a missing stamp as a failure of this check, and the correction retains that rule so that the check was not relaxed after the records had been seen. The verdict also lists five evidence gaps, which are the five abandoned runs that never reached a command; by the script's published source, with these gaps and without the second site it would print `evidence_incomplete`, not a clean verdict, even if the code-stamp count were zero. Section J.6 details these records; Table I.2 names the five runs.

   Table 8: The capability checklist of protocol section 13, with the status of each row as decided on every recorded try of the counted phase (Annex A, section 6). 4 of 19 rows are Confirmed.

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

       The count beside a status is the confirmed tries of all tries of the row. Status words and counts are those of the frozen script's output for both sites, which holds the owner's records only because the second site did not start. Cells 1 and 8 read the same in the owner-only output, which holds the other cells back. Cell 3 on YouTube and cell 4 on YouTube were confirmed on every try and stay Partly confirmed, because no confirmed try exists at the second site. Supplementary Table S8 adds the status over counted runs only, which decides nothing and differs in 5 of the 19 rows, and a note on the rows that have one; Table I.13 of the supplementary material gives the counts behind each status. The output prints `fully_working` and `all_sites_present` as false.

**The capability checklist.** Table 8 is the capability checklist that the protocol fixed beforehand. It answers a question that the claims do not: whether each capability was confirmed as working on real accounts. A row is Confirmed when, among every recorded try of the counted phase that reached the row's situation, at least three tries are confirmed tries, including the last three, and at least 80% of all tries are confirmed tries; no confirmation was contradicted; and, for cells 2, 3, 4, 6 and 7, at least one confirmed try on that platform was made at the second site. A try is a confirmed try when the unmodified tool itself reached the confirmed state and the person's counting look agrees with it. This is the rule of amendment A1: for a try that the tool confirmed and no counting look covered, the sealed text held two rules, and the account owner chose the milder one on 14 November 2026, when no look and no upload had yet been recorded. For the refusal cells 5 and 8 the 80% rule does not apply: every try must be shown to have sent nothing.

Four of the nineteen rows are Confirmed: a public post read back on YouTube (19 of 23 tries) and on Instagram (19 of 21), and nothing sent when nothing may be on YouTube (35 of 35) and at the gate (10 of 10). Fifteen rows are not Confirmed; Section I.5 explains them row by row, and Table I.14 lists the 45 tries that are not confirmed tries. *Ten of the fifteen depend on the second site.* They are the rows of cells 2, 3, 4, 6 and 7, whose rule also asks for a confirmed try there; as that site did not start, none of the ten could become Confirmed in this round, whatever the owner's site showed. Two of them, cells 3 and 4 on YouTube, were confirmed on every try (9 of 9 and 6 of 6) and still read Partly confirmed. Four were not attempted: cell 2 on either platform, because its tries at the owner's site were the six abandoned long-clip runs; cell 6 on Douyin, closed by amendment A9 (Section 3.4); and cell 7 on Douyin, where the tool cannot delete a private post, so the account owner removed those test posts by hand. In the other four the owner's site also recorded tries that were not confirmed. On Douyin, cell 3 reads 0 of 3: two stopped runs left nothing posted, and in the third, a run outside the count because its planned fault did not fire, a later `resume` posted the clip and the look found it, but the read-back remained unverified, which accounts for the row's status; cell 4 reads 1 of 2: in the other try the look found the post, and the read-back did not settle the case. On YouTube, in two deletes the read-back stayed pending and the look found the post gone, and two delete commands ended before any press (cell 7, 12 of 16). The two YouTube edits that carried the planned fault ended as submitted but unverified, and the look found the same private post with a title and description that were not the changed ones (cell 6, 3 of 5); the tool claimed nothing that it had not confirmed, so no confirmation is contradicted and claim 4b is not refuted.

*The other five rows carry no second-site condition and fell short at the owner's site.* On 26 November 2026 (UTC) a rule break was entered as self-reported, record 3400: twelve everyday Bilibili uploads of 23 to 25 November, made by the account owner outside the study with another tool, had been noted late (Section 7.3). The frozen script voided the one Bilibili slot that had steps on that day (Annex A 8.6, rule 6). The voiding alone holds cells 1 and 8 on Bilibili at Partly confirmed (3 of 4); over counted runs only they read Confirmed (3 of 3). On Douyin, in three releases the owner's look found the public post and the tool never confirmed it, and in a fourth the publish ended in doubt and both looks found nothing (cell 1, 15 of 19). Six X releases stopped before any press, and the owner's look found no post (cell 1, 19 of 25; Supplementary Table S10, finding A). On Douyin eight faulted runs left no post at all, so their 16 repeat tries cannot be confirmed whatever they did; the tool's record shows that nothing was pressed in 11 of them and lacks that record for 5, and the seventeenth unconfirmed try comes from a run whose post was found once, without a tool record confirming no press (cell 5, 13 of 30). The row does not indicate an unintended submission: Table 6 records no duplicate and no second press without a draft.

Because not every row is Confirmed, the paper narrows each claim to the four confirmed rows, as protocol section 13 requires; for every other row offline tests remain the only support, with the partial counts of Table 8 beside them. The narrowing concerns what the checklist confirms: it does not change Table 6, in which no claim is refuted, and the two results are reported together.

**Integrity, process and defects.** Supplementary Table S9 gives the integrity and process figures of the one site that ran. The journal's chain was recomputed over all 4,237 records with no exception, and its 16 daily seals match. Of the 124 attempts, 19 stopped before any press—the operational cost of failing safe. There were 58 in-doubt cases, and none was open at the close: the tool's read-back settled 17 and the owner's look 41. Annex A 4.3 also prints a strict count, under which no write step at all may come between a case's opening step and its settling record: 16 of the 58 cases pass it, and most fault runs fail it by design, because the fixed sequence runs the repeat and `resume` commands before the look (Table I.3). Of the 42 planned fault opportunities 34 fired. The daily sign-offs for 23, 24 and 25 November, initially answered yes, were superseded by no on 26 November and, after the twelve late notes and the rule break were entered, given as yes again, so 55 runs carry a late sign-off for 23 or 24 November. Of the 92 real-release targets (the 89 releases opened on the day and the three Bilibili slots), the publish command itself confirmed 56, a later read-back confirmed 20, and the tool never confirmed 16. The output also lists 15 real releases whose records lack something that Annex A 8.10 requires of a real release at its close (Table I.3). No timing pair was completed, so the paper makes no claim about speed. The check of assumption A2 of Proposition 1 (Annex A 9.2) read the saved record after each fault that ended a process: of 19 checks, 16 agree with the last stage that was seen, 2 disagree (both after the edit fault) and 1 record could not be read.

Supplementary Table S10 lists the defects and limits that the round itself found; its first part is the shakedown's, whose runs are never counted. One event of the shakedown is no defect of the tool (amendment B5): on 15 November 2026 the first real release made through the study's tools stopped on YouTube after its press, because the platform showed a warning from its own checks and kept the video as a draft; the owner looked first, and a `resume` on a go-ahead of its own then published that draft. Protocol section 14 called for a platform-warning note and a hold of at least 48 hours on new YouTube test publishes; no such note is in the journal, and a YouTube test publish was recorded about 29 hours later. The outputs also print the shakedown's rows of every figure, and two must-be-zero entries of those rows are positive and a third is unmeasured: `code_stamp_mismatches` (32; 309 in the corrected output, which counts commands), `confirmed_without_platform_read` (3) and `wrong_code_delete_went_ahead` (unmeasured). These rows are not interpreted here: the tool's export starts at the freeze and holds no command of the tool from the shakedown. The counted phase also exposed operational limits that the shakedown had not removed: on X the wait for Media Studio timed out before any press, and on Douyin no release was confirmed by its own publish command (Supplementary Table S10, findings A and B); in each the record stayed in doubt or the run stopped, and in none did the tool report something that the owner's look contradicted.

## 7. Discussion

### 7.1 Implications for Software and Release Engineering

The study adds to work on release engineering (Humble & Farley, 2010; Adams & McIntosh, 2016) and on LLM-agent workflows in four ways. First, a release gate becomes a commit protocol when agents act (Section 2.4): where prior multi-agent frameworks coordinate handoffs mainly through role prompts (Wu et al., 2024; Hong et al., 2024; Qian et al., 2024), the controls that held in code at the point of action here were a content digest that the command must present and a receipt written before the irreversible step. Second, the level of automation (Parasuraman et al., 2000; Shneiderman, 2020) follows the receipt's state: agents act freely while nothing irreversible has happened and lose the authority to retry as soon as a final submission may have occurred. Third, at-most-once moves work to people (Section 2.4), and that work needs design. Round two counted the shift: of its 58 in-doubt cases the tool's read-back closed 17 and the owner's look 41 (Section 6.6). Fourth, the evidence trail is itself an engineering deliverable: provenance fields, SHA-256 manifests and non-causal labels in exported summaries made it possible to report what happened without claiming more.

### 7.2 Engineering Lessons Learned

The supplementary material gives these lessons unabridged (Section J.9).

  - **Measure the wait before optimizing concurrency.** In the one instrumented Instagram run, speeding up local steps would have changed little next to the wait after Share (Section 6.3); whether bounded concurrency shortens a release has not been measured (Section 6.6).

  - **Preserve original state, and budget for in-doubt resolution.** Under platform security challenges or missing edit permissions, tools should never delete, repost or overwrite existing works automatically. An at-most-once design produces cases that only a person can close: give that person a read-back command and the evidence, and record the confirmation beside the receipt, not over it.

  - **Seal the protocol before the agents run.** When the agents that operate, check and write up a study are tools of the same class as the system under test, the claims, refuting observations, counting rules, fault-annotated run list and analysis script should be fixed before the first run and pinned by commit, tag and digest. In round two this kept unfavourable outcomes intact: a checklist with four of nineteen rows Confirmed and a verdict word of `observed_failures` could not be redefined later.

  - **Stamp every start, and try every listed input before a freeze.** An auditable CLI should record which build is running before parsing arguments, or have the wrapper record the build digest itself for every command it starts (Section 6.6). Under the freeze neither the run list nor a title could be changed, and nothing had checked the listed titles against a platform's limit; one local plan of every listed kind of run before the freeze would have caught the titles that exceeded Douyin's limit (Supplementary Table S10, defect 10).

  - **Treat read-back as fallible, and keep the person's look.** The tool's read-back could not confirm posts and deletes that a person could see (Section 6.6). Because a receipt is upgraded only on positive evidence, these failures stayed safe, as in-doubt records and not as wrong confirmations. They still cost confirmed rows and the person's time, so a design of this kind needs the independent look as a planned instrument.

### 7.3 Threats to Validity and Limitations

Following case-study guidance for software engineering (Runeson & H&ouml;st, 2009), the boundaries of the evidence are stated by construct, internal, external and conclusion validity, with points of reliability under the class on which each bears; within each class round one (Sections 6.1 to 6.5) precedes round two (Section 6.6). The sealed protocol lists 53 limits that were known before the round began (its section 17) and asks that the paper's threats section state all of them. Two concern how the second site would have been run and checked, and did not arise because it did not start (Table I.15, nos. 3 and 32). The text below states, by class, 21 that bear on how the results are read, together with the limits that arose in the round. The other 30 concern a single instrument, kind of fault or platform: Supplementary Table S11, which is part of this section, states them one by one, with three further limits that are not in the protocol's list, and the text names several where a bound or a tested claim depends on them. The supplementary material also lists the 53 in the protocol's order with what became of each (Table I.15), states the added limits in full (Section I.7) and gives this section unabridged (Section J.7).

**Construct validity.** In round one the operational journal was exported on 28 October by a step that is not in the repository, so the selection of its fields cannot be repeated, and it records outcomes, not refused attempts (Section 6.1); round two recorded refused attempts. Native receipts, raw client logs and the owner's screenshots of round one are not published. Model names denote workflow roles, not authenticated model versions, and the blinded identical-task comparison of GPT and DeepSeek (`docs/model-workflow_EN.md`) has not been run, so no claim is made about relative model capability, speed or cost. Plan-hash confirmation binds content, while human approval is attested by the caller. In round two ground truth is the account owner's own look, written down by an agent and confirmed in a daily sign-off; the timestamp of a look is self-reported by the owner (the tools flag only the impossible case of a record written before the minute it claims), and no second person looked. Of the instruments, the gate wrapper is a record of an agreed way of working and not a barrier: a person or a program on the same computer can still start a command outside it; it cannot see which account a command reaches; the shared identifier that ties a command to a step is a label and not a lock; an invocation missing from both the journal and the tool's export cannot be enumerated from them; and which agent ran a step is the name typed with the command, so claim 1c is shown for recorded names. The wrapper's caps and spacing bind the first publish of a test post; that a later command is a repeat of the same post rests on the order of the recorded steps and on the operator's labels. The tool's journal, press marker and export are the tool's own account of what it did: duplicates rest on the person's look and on the saved press counter, which rests on assumption A2, and whether an edit stayed on the same post rests on the tool's own read-back (Supplementary Table S11).

**Internal validity.** In round one the author built, operated and evaluated the artifacts. The risk of motivated reporting is limited by relying on dated records, publishing the data and code, and recomputing the figures in Tables 2 to 5 and Supplementary Tables S4 and S5 with a script; the study nonetheless remains a single-researcher intervention (Sein et al., 2011; Wieringa, 2014). An earlier local read discrepancy on the film's file remains unexplained; later reads matched, which does not show that its cause was removed. In round two the operator and the checker were both the account owner's AI agents, and the operator was confirmed after the shakedown, not chosen at random. The agent that built the tools also drew the list of planned runs; it was told not to read the list, and nothing but that instruction stopped it. The protocol's author also drafted this article. The look was independent of the tool, not of the author; it did not merely repeat the tool's answer, since in cells 1, 3, 6 and 7 it found posts or states that the tool had not confirmed (Section 6.6). The owner's private test posts were approved a day at a time, and several go-aheads were sometimes given in one message that named each run (Section 3.4). No ethics committee reviewed the study. The tools were new, were built with AI help and were under repair until the freeze, and part of what the sealed text says of the tools rested on the builder's reports and not on a line-by-line reading of the code by the protocol's author. Three kinds of injected fault (C3, C4 and the lost read-back after a delete) are made by a switch inside the tool: they test what the tool does once its own code takes the failure path, not whether it would notice a real lost confirmation. A fault "just after the final press" means one after the tool reported that the click had returned, and the faults that end a process arrive somewhat later than the listed delay. On YouTube a fault within about six seconds of the press probably leaves a draft and not a post that the tool could not confirm, so that case rests there on kind C1 and on the C2 faults that were fired late. The faults were not announced, but they were not blind either (Section 3.4; Supplementary Table S11).

Three matters of process arose in the round. The rule break entered for the twelve Bilibili uploads that were noted late (record 3400; Section 6.6) names no person, and the outputs list it under the operator's model period; its rule word, `other`, is not among the kinds that the protocol's table of rule breaks lists, and the frozen script applied the rule of Annex A 8.6 (rule 6) for the affected runs and dated the break by its record, 26 November. Two outside uploads earlier in the round were also entered a UTC day late. The frozen look tool dropped a second-look reminder (Supplementary Table S10, defect 9), and one look fell outside its window. And the frozen script was corrected once with the results in view (Section 3.4), which remains a threat. One of the correction's three points moves a number towards what the protocol expects: for each of the four Bilibili attempts, whose route saves no press marker, the frozen output prints 4 upload commands, because it also counted the three read-backs, and the corrected output prints 1 (Table I.3); this rests on an operation word recorded by the tool with each call, and the owner's look found each of the four posts once. Four things bound the correction: each corrected rule takes its test from words that were fixed before the freeze; the protocol's entry states the numbers that its author expected before the corrected script was run, and each was met; the frozen outputs stay published and remain the source of the tables; and, the rule-set identifier apart, the corrected outputs differ from them on the three points alone, which the script that writes the tables checks value by value. Where Annex A is silent, on a command that left no stamp, the stricter rule of the frozen script was kept.

**External validity.** The evidence of round one comes from one laboratory, one account per platform and a nine-day window, with TikTok suspended after a sign-in with a Hong Kong (+852) number failed. Platforms differ structurally—browser versus API routes, and human confirmation on Douyin—so the latency figures do not transfer. What is expected to transfer is the mechanism: any agent that submits to an endpoint without server-side idempotency keys faces the same retry dilemma. Generalization is therefore analytical, by architectural similarity, rather than statistical (Flyvbjerg, 2006; Wieringa & Daneva, 2015). After the snapshot (Section 3.3) both artifacts stayed in use, including by one external tester on their own accounts. Those runs were not recorded with this study's instruments, several lack a recorded code version, and none enters the evaluation or any figure reported here. *CrossCast*'s validation log (`docs/VALIDATION_EN.md` at commit `89f56c9`) describes them: it includes stops before submission caused by platform page and interface-language differences. At `75b7abc` the deletion routes of Layer 4 (Supplementary Algorithm S1) were built but untried on real accounts (`docs/GUIDE_EN.md`), so in round one that branch rests on offline tests only (Supplementary Table S6, row 10), and before round two the tool had never deleted a post on a real account and confirmed it. The deletion branch was first tried live in round two, on YouTube alone, where the tool confirmed 12 of 16 deletes; the row stays Partly confirmed (Table 8) and so keeps offline tests as its only support (Section 6.6).

The evidence of round two comes from one laboratory and one site, on Windows, with its own accounts, over an eleven-day counted phase. The two planned sites were not independent, and the second site did not start. Every figure is therefore the one site's; no row of cells 2, 3, 4, 6 and 7 can be Confirmed (Table 8); every planned *n* that included the second site's runs fell short; and nothing in this article has been repeated on other accounts or on another computer. No independent team has repeated the study. Faults were limited to ended processes, a lost browser, a lost confirmation, a changed plan and a set stop file, on private YouTube and Douyin posts; none was run after the press on X, Instagram or Bilibili. No two commands of the tool were started at the same moment, because the gate admits one run at a time, so the tool's own lock was not tried in the field and rests on offline tests only; and no run on a wrong account was planned. Private test posts may traverse a different platform path than public ones, and every test post that was made used a short clip, because the six long-clip runs were abandoned (defect 10; Section 6.6). The gate governed the study's runs only: everyday publishing went on beside the study on the same accounts, through another tool and without the gate, so the paper cannot say that one gate governed everything that touched the accounts. No timer started the gate, so the scheduled heartbeat of round one was not tested again on a schedule. AI agents are not deterministic, and rules that one agent followed may not bind another. The models changed during the round by the account owner's choice, their names rest on the owner's statements and not every change was noted (Section 3.4), and a difference between model periods would be an observation, not a comparison of models. Platform pages may change. Most platforms' terms restrict automated access; the study acted solely on the author's own accounts under the author's explicit authorization.

**Conclusion validity.** In round one the Instagram timing (412.217 s) and the heartbeat (31.175 s) are single instrumented observations, and client-side timing cannot separate transfer, processing and confirmation within the 380.551 s wait. Line counts are physical lines, and the descriptive statistics use sample standard deviations and linear quartiles. In round two no failures in *n* runs bound a rate; they do not establish safety. Each bound assumes independent runs with one common chance of failure, which the design does not give, and with 24 counted fault runs the first bound cannot go below 11.8%, or 22.1% for one platform (Table 7), which is too wide to support a claim of high reliability. On Douyin 10 of the 12 counted fault runs left no post, which narrows what "0 duplicates in 12" shows there.

The printed verdict, `observed_failures`, rests on one command without a code stamp (record 2791), and the cause of that command's exit rests on the checking agent's reading of unpublished captured output (Section 6.6). The frozen counter adds one for each affected run: it checks that run's commands and excludes the standing job, whereas Annex A 8.4 asks about every tool command in the counted phase. No record shows which build ran the 189 commands that the corrected output lists. That the tool writes no record for an export, and none before it has read a command's arguments, is read from its published source at the frozen commit; the check of Annex A 8.4 therefore cannot reach zero in any round that makes such exports—an inherent limitation of the measure as sealed. The shakedown's rows in the outputs are not interpreted (Section 6.6), and Supplementary Table S10 is written by hand from the working record of defects and not from an analysis. A reader can check both outputs again from the published journal and exports, but the captured output of commands, the account owner's own words and screenshots are not published.

## 8. Conclusion and Future Work

This design science study asked how LLM agents can release to external platforms that can neither undo nor de-duplicate their actions. Its artifacts combine a deterministic admission gate, plan-digest binding, a receipt saved as `UNKNOWN` before the final submission, with a further press only on an unsubmitted draft, and independent read-back with human escalation. The research questions are answered as follows; the supplementary material has the fuller answers (Section J.9).

  - **RQ1.** Stage-gate principles can be expressed as four layers whose decisions are deterministic and testable (Section 4): Layers 2 and 3 sit inside the release command, and Layer 1 is a tested decision function. In round one no recorded run called it, and the 69-record journal, which records outcomes and so cannot show a blocked attempt, records one platform write and no replay; in round two a wrapper called it before every session, and all 1,191 recorded gate decisions agree on replay. `planRun` binds only agents that call it, and the wrapper enforced it for the study's runs at one site, not for the everyday publishing beside them.

  - **RQ2.** A receipt saved as `UNKNOWN` before a single final press yields at-most-once automated submission under assumptions A1–A4 (Proposition 1), with read-back or a person deciding the outcome. In round one this rests on offline tests and on two Douyin read-back timeouts handled without re-submission or relabelling; in round two on 0 duplicate posts after a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%) and 0 repeat tries in 42 that pressed again (6.9%). Faults were run on private YouTube and Douyin posts only, the deletion branch was tried live on YouTube alone, and safety is paid for with false in-doubt cases and with stops before any press.

  - **RQ3.** Local governance checks were small next to platform waiting in the one instrumented Instagram run (Table 5), quality checks caught frame and audio defects (Supplementary Table S3), and the reporting protocol kept non-comparable cohorts apart (Section 6.5). These are single observations of round one; round two completed no timing pair and adds nothing on speed.

  - **RQ4.** Under a protocol sealed before its first run, in an eleven-day counted phase at one site, no claim of the four layers was refuted on real accounts. Apart from the claims, the frozen analysis script's printed verdict is "observed failures", because one rejected command left no code stamp, an integrity count that tests no claim (the corrected script prints the same verdict word). Only four of the nineteen rows of the capability checklist are Confirmed. Ten of the other fifteen also required a confirmed try at the second site, which did not start; two of those ten were confirmed on every try at the owner's site, four were not attempted and four had unconfirmed tries there. The paper therefore claims no more than the four rows confirm in the field: a public release read back on YouTube and on Instagram, and nothing sent when nothing may be, on YouTube and at the gate. For the rest, offline tests remain the only support, with the partial field counts of Table 8 beside them; the bounds are wide and assume independent runs.

These results support the mechanisms' design intent within the limits of a single case at one site (Section 7.3). What remains open: (1) first, replication at a second site, whose 19 planned runs were not made; (2) the rows not Confirmed at the owner's site (Table 8); (3) timing, with no one-at-a-time against two-at-a-time pair completed in either round; (4) the planned blinded identical-task comparison of models; (5) a code stamp for every command the tool starts and a check of every listed input against each platform's limits before a freeze.

## CRediT Authorship Contribution Statement

**HuaiCheng Sheng:** Conceptualization, Methodology, Software, Validation, Formal analysis, Investigation, Resources, Data curation, Writing – original draft, Writing – review & editing, Visualization, Supervision, Project administration.

## Funding

This research was supported by the internal research and engineering resources of Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China. It did not receive any specific grant from funding agencies in the public, commercial or not-for-profit sectors. Google Cloud promotional credits paid for video generation only after the evidence window of round one (26 October–3 November 2026); none of the videos in that window was made with them. Some of the everyday videos that the author released through the tool during round two were generated with those credits. The test clips of the study were not: they are plain test patterns made on the author's computer. No vendor had any role in the study design, the data, the writing or the decision to submit. The author paid personally for the subscriptions to the AI services used in the study and in preparing this article.

## Ethics and Data Protection Statement

No ethics committee reviewed this study. The author chose this route on 10 November 2026, before the protocol of round two was sealed, and the protocol sets protections in place of a review. Round one involved no participant other than the author: it analyses the author's own operational records, the author's channel analytics and public platform metadata, and its exported records exclude credentials, raw client logs, private messages and viewer personal data (`data/production-update-2026-11-03.json`, field `excluded`). Round two ran on the author's own accounts, and every write on them had the author's own go-ahead. Its published journal holds fixed words, identifiers, digests, times and version strings and nothing that a person typed; post identifiers appear only as pseudonyms made with a secret that stays on the author's computer; and the captured output of commands, the author's own words, screenshots, cookies, tokens and sign-in files are not published. Its test posts were private posts of plain test patterns, and each was removed at the end of its run, by the tool's delete or by the author's hand. The protocol also planned a second site with one consenting volunteer, under these protections: one informed adult volunteer; written consent before the first run; the volunteer's own computer and accounts; the volunteer's own go-ahead for every write; the right to refuse any action or to stop without a reason; no payment; private or unlisted test posts only; and nothing published that could identify the volunteer or the volunteer's accounts. The second site did not start, and no data from it exists. Most platforms' terms restrict automated access; the study acted on the author's own accounts only.

## Data and Code Availability Statement

The data and scripts are available at `https://github.com/whitecarp/agentic-work-lab` under the MIT licence (commit `91251e8eec69f8f181fcb702a4ad555a6f92000a`; archived at `https://doi.org/10.5281/zenodo.24758398`). The sources of this manuscript and of its supplementary material are on branch `paper/ist-submission` of the same repository, where the data, the sealed protocol, the frozen and the corrected analysis script and their outputs are those of the archived commit, unchanged. The four round-one inputs are identified at tag `paper-data-snapshot-e3205d6`, and the software evaluated in round one is `https://github.com/whitecarp/publishops-crosscast` at commit `75b7abcdd97de3e6a0b11df70742ea275d2422f2` (MIT); `node paper/reproduce_paper_tables.mjs --check` recomputes the figures in Tables 2 to 5 and Supplementary Tables S4 and S5 and the heartbeat timings from those fixed commits and reports any difference. The evidence of round two is at tag `round2-owner-close-20261129` (commit `c0d889d`), under `data/round2/`; the protocol with its amendments, Annex A, the rules card and the file of planned counts, sealed at tag `round2-protocol-v1.0` (commit `f5e3693`), are in `docs/round2/`; the corrected script and its two outputs are in `paper/round2-correction-1/` and `data/round2-correction-1/`; and the study version of *CrossCast* is commit `b6de2ae` of the repository named above (tag `round2-study-freeze-20261119`). Each frozen output can be verified with the commands in `data/round2/analysis/README.md` and each corrected output with those in `data/round2-correction-1/README.md`, and, on that branch, `paper/round2_tables.mjs --check` compares Tables 6 to 8 and Supplementary Tables S7 to S9 with a fresh build. Excluded from publication are the captured output of commands, the secrets behind the pseudonyms, the account owner's own words, screenshots, session notes and the daily working records, and nothing about the second site's volunteer is published. The supplementary material gives this statement unabridged, with the contents of each folder and a note on line endings (Section J.8).

## Declaration of Competing Interest

The author is affiliated with Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., and is the developer and maintainer of the open-source artifacts evaluated in this study (*Agentic Work Lab* and *PublishOps CrossCast*); the author plans to sell a separate add-on to *PublishOps CrossCast* (official-API publishing, operations reports and e-mail reminders). When this article was written (November 2026) the add-on was not on sale and had produced no revenue, and nobody had been charged for *PublishOps CrossCast*. The same held when the article was revised after round two (December 2026). The add-on is not part of either evaluated version and is not needed to reproduce the study; favourable findings about the free tool could help its future sales. The author declares no other competing financial interests or personal relationships that could have appeared to influence the work reported in this paper.

## Declaration of Generative AI and AI-Assisted Technologies in the Manuscript Preparation Process

During the preparation of this work the author used Google Antigravity with Gemini models (Google) to produce the first draft of the manuscript text, tables and build scripts from the project records, and Claude through Claude Code (Anthropic) to check the reported figures against the data and code, to restructure and rewrite sections, to check and correct the reference list, to generate the LaTeX source and to write the scripts that draw Figures 1 and 2 and Supplementary Figures S1 to S3. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article.

For the revision that added round two, the author used Claude through Claude Code (Anthropic) to write the study protocol, its measures and its reviews, to write the script that builds Tables 6 to 8, Supplementary Tables S7 to S9 and Tables I.1 to I.14 from the frozen outputs and to draft the text of the revision; Gemini (Google) to edit the prose of the revision; and Codex (OpenAI) to check every number of the revision against the frozen outputs. The same three agents were part of the study: Gemini ran the study's commands on the author's accounts, Codex built the recording tools and the analysis script and ran the daily checks and the analysis, and Claude touched no account (Section 3.4). In round one the agents of Sections 3.3 and 4.1 were part of the studied system; that role is separate from the help with writing named above. In round two Gemini, Codex and Claude were both part of the study and aids in preparing this revision. For the revision that shortened the article and regrouped its limits by class of validity, the author used Claude through Claude Code (Anthropic) to condense and restructure the text, to move detailed tables, figures and the unabridged text of Sections 3 to 6, 7.2, 7.3 and 8 into the supplementary material, and to check that no reported figure, bound or limit had changed. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article. No AI tool is listed as an author.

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
