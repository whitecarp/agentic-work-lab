# Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations

   HuaiCheng Sheng1,*
   1Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
   *Corresponding author. E-mail: `ZackSheng@gmail.com`  |  ORCID: `0009-0003-2900-6377`  |  GitHub: `https://github.com/whitecarp`

   Abstract
  **Context:** When large language model agents act on platforms lacking idempotency keys, retrying an uncertain submission can duplicate public releases, and descriptive metrics are easily confounded with causal AI gains.

  **Objective:** Following Design Science Research and stage-gate control theory, this study designs and evaluates a human-in-the-loop governance framework for multi-agent, multi-platform delivery, implemented in open-source artifacts *Agentic Work Lab* and *PublishOps CrossCast*.

  **Method:** The architecture has four layers: (1) a deterministic owner, stop-flag and due-time gate; (2) release commands bound to SHA-256 digests of the reviewed plan and media; (3) a persistent receipt saved as `UNKNOWN` before the final submission, with a further press only on an unsubmitted draft; and (4) independent read-back with human escalation. Round one evaluates nine days of records (26 October–3 November 2026) and 2,737 offline test functions. Round two executes a sealed, pre-registered protocol with planned faults on real accounts over eleven counted days at one site (19–29 November 2026).

  **Results:** In round one, a 69-record journal shows one platform write and no replayed upload; an in-doubt Douyin submission was not re-submitted. In round two no claim was refuted: 0 duplicates in 24 counted fault runs (one-sided 95% upper bound 11.8%; ten Douyin runs posted nothing), and 0 repeat tries in 42 pressed again (6.9%). The analysis script's verdict is "observed failures": one rejected command left no code stamp. Four of nineteen checklist rows are Confirmed.

  **Conclusions:** Each claim is narrowed to the confirmed rows. Code, data, the sealed protocol and recomputation scripts are public.

   **Keywords:** Project Management Governance; Human–AI Collaboration; Multi-Agent Workflows; Design Science Research; Idempotent Release Engineering; Stage-Gate Control; Pre-Registered Field Evaluation

  **Research Highlights**

    - A four-layer stage-gate design governs human–AI delivery to five platforms

    - Receipts are saved as UNKNOWN before the final submit; no automatic re-submit

    - Sealed protocol, 11 counted days on real accounts at one site; no claim refuted

    - After planned faults: 0 duplicates in 24 runs (one-sided 95% upper bound 11.8%)

    - 4 of 19 checklist rows are Confirmed; each claim is narrowed to those rows

## 1. Introduction

The rapid maturation of Large Language Models (LLMs) and tool-using agents is changing how projects in software engineering and digital operations are run (Holzmann et al., 2022; M&uuml;ller et al., 2024; Wang et al., 2024). Unlike automation scripts that execute fixed subroutines within narrow integration boundaries, agentic workflows deploy heterogeneous foundation models—reasoning-oriented coding agents, interface construction agents and scheduled monitoring agents—to collaborate on multi-stage deliverables (Wu et al., 2024; Hong et al., 2024; Qian et al., 2024). In digital media production, release engineering and outreach operations, such multi-agent arrangements promise less manual coordination and shorter turnaround (Raisch & Krakowski, 2021; Berente et al., 2021).

Deploying autonomous or semi-autonomous agents into production, however, exposes governance problems that classical project management methods (PMI, 2021; Kerzner, 2022) and conversational multi-agent frameworks were not designed to address. Four failure modes can arise when LLM agents act on shared repositories and external platforms:

  - **Multi-Agent Handoff Drift and Role Ambiguity:** When several specialized models (in round one of this study, GPT/Codex for scripts, code-driven video and backend verification; Claude for interface construction; and DeepSeek for scheduled monitoring) work asynchronously on shared project state, context boundaries can degrade. Without ownership locks and explicit acceptance gates, an agent woken by a schedule may repeat a task another instance has claimed, overwrite approved revisions or act on a stale checklist (Whyte et al., 2016).

  - **Non-Idempotent External Side Effects under Platform Uncertainty:** Release operations across Bilibili, YouTube, X, Douyin and Instagram mix official APIs with stateful browser sessions. Network interruptions, transcoding queues, verification challenges or read-back timeouts can leave a submission in an indeterminate (`UNKNOWN`) state (Schneider, 1990; Kleppmann, 2017). Unlike payment and cloud APIs, these web submission flows offer no idempotency key that would let the platform discard a duplicate (Helland, 2012), so a retry loop that reads a missing confirmation as failure may publish twice, disturb playlist order or trigger rate limits.

  - **Opaque Quality Degradation in Generative Deliverables:** One-shot generative pipelines can introduce localized defects—single-frame flashes before transitions, audio–video drift, clipped audio or mobile overlay cropping—that pass superficial completion checks. Without editable intermediate representations and signal-level checks, repairing one defect means regenerating the whole deliverable and discarding validated segments.

  - **Epistemic Confounding in Project Performance Evaluation:** Claims made for AI need hard evidence, and many submissions to the *Project Management Journal* are rejected for lacking it (M&uuml;ller et al., 2024). Comparing historical human-led output with a newly launched AI-assisted series confounds exposure age (years of cumulative traffic versus days), topic and platform recommendation dynamics, and counting generated drafts as delivered work hides the human review and rework that acceptance required.

To address these problems, this study adopts Design Science Research (DSR) (Hevner et al., 2004; Peffers et al., 2007; Gregor & Hevner, 2013; Venable et al., 2016) to build and evaluate a human-in-the-loop (HITL) governance framework and release operations system: **Agentic Work Lab** and its standalone multi-platform release engine **PublishOps CrossCast** (`vpub`). Rather than treating AI governance as prompt engineering, this study formulates multi-agent delivery as a verifiable stage-gate control system (Cooper, 1990; Conforto & Amaral, 2016; Bianchi et al., 2022) backed by content digests, frame-level quality checks and fault-tolerant state transitions.

Specifically, this paper investigates four research questions (RQs):

  - **RQ1 (Governance Architecture & Handoff Control):** How can stage-gate project management principles be formalized into deterministic software invariants to govern multi-model handoffs (GPT/Codex, Claude and DeepSeek in round one; Gemini, Codex and Claude in round two) and prevent unauthorized or duplicate autonomous actions?

  - **RQ2 (Idempotent Release Engineering & Fault Recovery):** How can a persistent receipt state machine coordinate multi-platform releases, in-place revisions and authorized deletions across API and browser-automated channels when post-submission verification meets timeouts or human authentication barriers?

  - **RQ3 (Empirical Latency, Quality & Epistemic Validation):** What operational characteristics, latency bottlenecks, defect-repair patterns and methodological boundaries are observed in the records of the nine-day evidence window in which this architecture was brought into use across five platforms (round one)?

  - **RQ4 (Sealed Field Evaluation on Real Accounts):** How far do the four layers hold on real accounts when their claims, the observation that would refute each claim and the faults to be injected are fixed beforehand in a sealed, pre-registered protocol (round two)?

The contributions are sixfold:

  - **A Four-Layer Agentic Project Governance Framework:** This study synthesizes stage-gate control (Cooper, 1990), configuration management (Whyte et al., 2016) and human-centered automation (Parasuraman et al., 2000; Shneiderman, 2020) with commit-protocol reasoning from distributed systems (Section 2.4) into four enforceable layers: (i) a sole-operator and temporal scheduling gate, (ii) plan-hash and media-integrity binding, (iii) an idempotent receipt state machine with `UNKNOWN`-state suppression, and (iv) independent read-back, in-place revision and HITL handoff.

  - **Algorithms with Stated Assumptions:** Three algorithms govern job planning (Algorithm 1), publication with a receipt persisted before the final submission (Algorithm 2), and identity-bound revision and consent-bound deletion (Algorithm 3); Proposition 1 states the conditions under which automated re-submission cannot occur.

  - **Open-Source Reference Implementation:** This paper describes the architecture and evolution of *PublishOps CrossCast* from `v0.2.2` to commit `75b7abc` (PR #30), whose test suite grew from 2,009 to 2,737 test functions between the `v0.16.0` release and that commit, together with dependency-free Node.js verification scripts in *Agentic Work Lab*. For round two the study version is commit `b6de2ae`, which stamps each command that it records with the running code, exports its records without private data and carries a fault switch that is off by default; *Agentic Work Lab* adds a hash-chained journal, a gate wrapper and an analysis script that was frozen before the counted runs.

  - **Field Evidence and a Latency Profile:** For round one, the study reports the system's behaviour in a 69-record operational journal, 30 SHA-256-recorded video versions (2.21 GB), a 13,034-frame defect scan, a crash-recovery check on a private upload, and a five-platform release in which one in-doubt submission was held without re-submission. In one Instagram publication, the wait after Share accounted for 92.32% of the publish command, which motivates persisting submission state before that wait.

  - **A Sealed Field Evaluation with Planned Faults:** In round two the claims of the four layers, the observation that would refute each, the list of planned runs with its faults and the analysis script were fixed before an eleven-day counted phase on real accounts (Sections 3.4 and 6.6). No claim was refuted; the safety results are reported as failures in *n* with one-sided 95% upper bounds (0 duplicates in 24 counted fault runs, bound 11.8%); and a capability checklist that was fixed beforehand confirms four of nineteen rows, to which the paper narrows its claims. The journal, the exports, the sealed protocol and both outputs of the analysis are public.

  - **A Protocol for Auditable AI Project Reporting:** The study demonstrates reporting rules that keep observational receipts apart from causal inference, guarding against exposure-age confounding when human-led (*n* = 45) and AI-assisted (*n* = 10) cohorts are compared.

The evaluation has two rounds, which are reported side by side and whose numbers are never added together. Round one (Sections 3.3 and 6.1 to 6.5) rests on the laboratory's own records of 26 October–3 November 2026 and on offline tests. Round two (Sections 3.4 and 6.6) is a field study on real accounts under a protocol that was sealed on 14 November 2026, before its first run; its counted phase covers the UTC days 19 to 29 November 2026. Section 2 reviews related work, Section 3 gives the method, Sections 4 and 5 present the architecture and its implementation, Section 6 reports the results of both rounds, Section 7 discusses them and states the threats to validity, and Section 8 concludes. The study remains a single-case design science evaluation: its claims concern how the mechanisms behaved and why, not how often such failures occur across projects, and the bounds of round two describe the scenarios that were run on one site's accounts, not a rate for everyday use (Section 7.4).

## 2. Related Work and Theoretical Background

### 2.1 Project Management Governance and Stage-Gate Control in the AI Era

Classical project management emphasizes structured control mechanisms—Work Breakdown Structures, configuration management and Stage-Gate reviews—to manage technical uncertainty and enforce accountability across project phases (Cooper, 1990; Whyte et al., 2016; PMI, 2021; Kerzner, 2022). In Cooper's Stage-Gate model and in hybrid agile–stage-gate frameworks (Conforto & Amaral, 2016; Bianchi et al., 2022), iterative work within a stage is separated from downstream commitment by decision gates, each with predefined deliverables, explicit criteria and a gatekeeper who decides whether to proceed, recycle, hold or stop. Project governance research separates the framework that assigns decision rights and accountability from the management of execution itself (Too & Weaver, 2014; Bakhshi et al., 2026); in delivery terms, governance decides who may authorize an irreversible step, and on what evidence.

Recent scholarship examines how artificial intelligence changes project governance, decision authority and human–machine agency (Holzmann et al., 2022; M&uuml;ller et al., 2024; Dacre, 2026; Papadonikolaki, 2026). Raisch & Krakowski (2021) describe the tension between automation and augmentation in management: removing human judgment from critical loops invites drift and brittle failure under novel cases, whereas isolated augmentation fails to scale. Work on human–automation interaction argues that reliable socio-technical systems combine high automation with high human control through transparent audit trails, explicit pre-authorization and graceful exception handoffs (Parasuraman et al., 2000; Amershi et al., 2019; Shneiderman, 2020), and recent engineering-management research extends such oversight to enterprise risk management of the ethical risks of AI applications (McGrath et al., 2025). Much of the project management literature on AI, however, relies on conceptual typologies, expert Delphi surveys or frameworks for managing AI system development (Holzmann et al., 2022; Shin, 2026); translating stage-gate governance into software-enforced invariants for live, multi-model agents remains largely unaddressed.

### 2.2 Multi-Agent LLM Workflows and Coordination Vulnerabilities

Reasoning-and-acting paradigms such as ReAct (Yao et al., 2023) and Reflexion (Shinn et al., 2023) have led to multi-agent frameworks including AutoGen (Wu et al., 2024), MetaGPT (Hong et al., 2024) and ChatDev (Qian et al., 2024). MetaGPT encodes Standardized Operating Procedures into role-specific prompts (product manager, architect, engineer, QA), while ChatDev structures software development as a sequential chat chain. These frameworks perform well on self-contained coding benchmarks (Wang et al., 2024; Liu et al., 2026), but continuous multi-platform operations expose three gaps:

  - **No Cross-Process Execution Locks:** Prompt-based procedures do not prevent two agent sessions (for example, an interactive coding session and a scheduled heartbeat) from mutating the same browser profile or checklist at once.

  - **No Binding of Approval to Artifact Content:** In conversational handoffs, an agent may approve a text summary while the binary artifact on disk is an older, unpatched version or has been misread.

  - **Unbounded Retries on External Timeouts:** Tool-calling loops commonly treat timeouts or selector failures as transient errors and invoke the tool again, which duplicates a publication whenever the platform had in fact accepted the first submission.

Recent software architecture research catalogues design patterns for foundation-model-based agents, such as goal creators, plan generators and multi-agent cooperation patterns, and analyses their trade-offs (Liu et al., 2025). Formal methods for the social, legal and ethical rules of autonomous agents detect rule conflicts and redundancies at design time (Getir Yaman et al., 2025); they complement, rather than replace, runtime controls such as process locks, content-hash bindings and receipt latches when agents act on external platforms.

### 2.3 DevOps, Release Engineering, and Idempotent State Machines

In software engineering, Continuous Integration and Continuous Delivery (CI/CD) pipelines reduce deployment risk through automated build verification, immutable artifact digests and staged rollouts (Humble & Farley, 2010; Bass et al., 2015; Adams & McIntosh, 2016; Shahin et al., 2017; Leite et al., 2019). A cornerstone of fault-tolerant distributed systems and transaction processing is *idempotency*: repeating an operation, or recovering from an interrupted request, must not produce duplicate side effects (Schneider, 1990; Gray & Reuter, 1992; Kleppmann, 2017). Payment and cloud APIs commonly accept a client-chosen idempotency key so that the server can discard duplicates (Helland, 2012); browser-driven submission to consumer platforms offers no such key, so the client alone must decide whether a second attempt is safe. LLM agents are also entering release engineering, where a formal intermediate representation between natural-language queries and generated code makes release analytics more transparent and reliable (Khoee et al., 2026); release execution against endpoints without idempotency keys needs an equally explicit artifact, which in this study is the persistent client-side receipt. Table 1 contrasts multi-agent frameworks, CI/CD pipelines and generic upload scripts with the proposed *Agentic Work Lab* and *PublishOps CrossCast* architecture across eight governance dimensions.

   Table 1: Comparative analysis of multi-agent frameworks, release pipelines and the proposed governance architecture across eight governance dimensions. Entries describe built-in mechanisms as documented; "No" means not provided as a built-in mechanism, not that it cannot be built on top. Upload helpers are characterized generically.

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

### 2.4 Synthesis: Reading Stage-Gate Control as a Commit Protocol

This study reads the two literatures together through one observation: a stage gate and a distributed commit protocol solve the same problem, namely how to make an irreversible step happen at most once, on the right object and under the right authority, when parts of the system may fail or disagree. The last row of Table 1 is the resulting design; the correspondence below states it as five design propositions that Section 4 implements and Section 6 examines.

  - **Gatekeeping as admission control.** A stage gate admits work only when its owner, state and criteria allow (Cooper, 1990; Too & Weaver, 2014). In software, the same decision becomes a pure function of the operating context that returns *skip*, *no work due* or a plan, never an action (Layer 1).

  - **Configuration baselines as content addresses.** Configuration management fixes a reviewed baseline so that what is delivered equals what was approved (Whyte et al., 2016). Hashing the reviewed plan and the media, and requiring that digest to run the command, turns approval into a binding on content rather than on a description of it (Layer 2).

  - **The go decision as an at-most-once commit.** Where the receiving platform cannot discard duplicates, exactly-once submission is out of the client's reach; the client can only choose between at-least-once (retry) and at-most-once (never retry) behaviour (Helland, 2012; Kleppmann, 2017). Recording the intent to submit durably before acting, as a write-ahead log does (Gray & Reuter, 1992), selects at-most-once and makes every uncertain outcome visible (Layer 3).

  - **Post-gate review as an end-to-end check.** Only the endpoint can confirm that an effect occurred (Saltzer et al., 1984); a local log shows only that a command was sent. Read-back from the platform is therefore the evidence that closes a gate (Layer 4).

  - **Escalation as resolution of in-doubt transactions.** In two-phase commit, a participant that loses contact after voting is *in doubt* and cannot decide alone (Gray & Reuter, 1992). An `UNKNOWN` receipt is the same state, and resolving it is a human decision—which also leaves people with exactly the residual cases automation cannot settle (Bainbridge, 1983). Compensation by deleting and reposting, the usual saga remedy (Garcia-Molina & Salem, 1987), is unsafe here because a public post carries replies, an identifier and reach that a repost cannot restore.

## 3. Research Methodology

### 3.1 Design Science Research (DSR) Framework

This study follows the six-step Design Science Research Methodology of Peffers et al. (2007) and the evaluation guidance of Hevner et al. (2004), Gregor & Hevner (2013) and Venable et al. (2016):

  - **Problem Identification and Motivation:** Uncontrolled multi-agent handoffs, duplicate external writes during uncertain platform states, localized defects in generative media, and confounded efficiency claims in AI-assisted delivery (Section 1).

  - **Definition of Solution Objectives:** A deterministic governance architecture that enforces sole-operator scheduling, binds approvals to artifact content, does not press again once a final submission may have occurred unless the platform still shows an unsubmitted draft, supports targeted frame and audio repair, and keeps observational evidence apart from causal inference.

  - **Design and Development:** The four-layer governance model, its invariants and algorithms (Section 4), realized in two coupled open-source artifacts, *Agentic Work Lab* and *PublishOps CrossCast* (Section 5).

  - **Field Demonstration:** Records of the operations of one creator–engineering laboratory from 26 October to 3 November 2026, during which the artifacts were written and brought into use, spanning two episodic series (*GPT Duty Log* Ep 01–06 and *Whale Girl Shift Log* Ep 01–07), standalone experimental studies and the cross-platform short film *I Watched It For You (v3)*. In round two the same laboratory ran a field study on its own accounts under a sealed protocol: a shakedown from 14 to 18 November 2026 and a counted phase on the UTC days 19 to 29 November 2026 (Section 3.4).

  - **Evaluation:** Following FEDS (Venable et al., 2016), the evaluation combines naturalistic field evidence (a 69-record operational journal, a scheduled heartbeat trace, a five-platform release and a 55-record channel snapshot) with artificial evaluation through offline regression tests (2,737 test functions in *CrossCast* at commit `75b7abc`, many of which simulate faults, and 10 workflow gate tests in *Agentic Work Lab*) (Sections 6.1 to 6.5). Round two adds a field evaluation whose claims, refuting observations, planned runs and analysis script were fixed beforehand, with planned faults on private test posts and a person's independent look as ground truth (Sections 3.4 and 6.6).

  - **Communication:** Publication of source code, SHA-256-recorded media deliverables (*N* = 30 versions, 2.21 GB), machine-readable JSON/CSV records and a script that recomputes the figures in Tables 3, 4, 6, 7, 9 and 10 and the heartbeat timings (`paper/reproduce_paper_tables.mjs`). For round two: the journal with its daily seals, the exports, the sealed protocol with its annexes, the frozen analysis script (`paper/reproduce_round2_tables.mjs`) with its two outputs, and the script that writes Tables 12 to 16 from those outputs (`paper/round2_tables.mjs`).

**Researcher role.** The author owns the publishing accounts. In round one the author designed, operated and evaluated both artifacts; the owner confirmations and cover edits reported in Sections 6.1 to 6.5 are the author's own. In round two the author ran no command of the study: as account owner the author decided the points that the protocol left to the owner, gave every go-ahead, made every independent look and answered each daily sign-off, while AI agents wrote the protocol, built the recording tools, operated them and checked the records (Section 3.4). The study is therefore treated as researcher–practitioner intervention in the sense of action design research (Sein et al., 2011) and technical action research (Wieringa, 2014). Two choices limit the resulting bias: the evidence consists of dated machine-readable records rather than accounts written for this article, and those records, the scripts and the datasets are public, so that the figures in Tables 3, 4, 6, 7, 9 and 10 can be recomputed independently and the two outputs behind Tables 12 to 16 can be checked again from the published journal and exports. Two limits apply to round one. The journal is a selection of fields from local event logs, exported on 28 October by a step that is not in the repository, so the selection cannot be repeated. Native receipts, raw client logs and the owner's screenshots are not published. The limits of round two are stated in Section 7.4.

### 3.2 Epistemic Hygiene and Evidence Classification Protocol

A central methodological element of the study is an explicit epistemic hygiene protocol applied to the documentation and data exports of the evidence window of round one (Runeson & H&ouml;st, 2009); round two fixed its own rules of evidence beforehand, in the protocol of Section 3.4. For every research topic and operational update, the laboratory records four elements: **(i) the original claim, (ii) visible primary evidence, (iii) an independent verification test, and (iv) applicable limits**. Specifically:

  - **Separation of Observation and Causal Inference:** Platform observations (lifetime views, 24-hour completion rates, command durations) are stored with sampling timestamps and provenance notes. Causal inferences, such as asserting that an AI editing technique increased recommendations, are rejected unless backed by controlled, age- and topic-matched comparisons.

  - **Granular State Differentiation:** Local preparation, dry-run rehearsal, sign-in preflight, submission, platform review and verified public visibility are distinct states. UI observations and API verifications occupy separate fields, and an unverified or timed-out read-back is recorded as `UNKNOWN` rather than coerced into success or failure.

  - **Immutable Snapshot Preservation:** Repeated data collections are archived as separate observations (for example, the 28 October afternoon snapshot of 52 records is kept apart from the evening snapshot of 55 records and from the daily updates of 29 October–3 November) rather than overwritten.

  - **Explicit Tagging of Unexecuted Plans:** Planned designs (such as a blinded identical-task comparison of models on merchant research) and unmeasured optimizations (such as the wall-clock gain of concurrent publication) stay labelled as unrun until live receipts exist.

### 3.3 Data Sources and Evidence Window

The round-one evaluation draws on records with different sampling windows, which are kept separate: the operational journal (69 records; 46 timestamped between 26 October 01:27 and 27 October 02:45, UTC+8; exported on 28 October); the scheduled heartbeat trace (28 October); the channel snapshot (55 records sampled on 28 October at 21:04, UTC+8); the release record of *I Watched It For You (v3)* (2–3 November); the media manifest (30 versions, GitHub assets checked on 3 November); and the *CrossCast* code at commit `75b7abc` (3 November in UTC−6, where it was committed; 4 November 01:59 UTC). The journal (26–27 October) and the heartbeat (28 October, 12:37 UTC+8) predate the first public commit of the gate function (28 October, 16:47 UTC+8) and of any *CrossCast* code (29 October); they record the operating procedure that these artifacts encode, not runs of the published code. Both repositories, and the laboratory's line-up of AI tools, have changed since; every round-one figure and role description (Sections 4.1, 5 and 6.1 to 6.5) refers to these files and commits (Section 7.4). The sources, versions and line-up of round two are given in Section 3.4.

### 3.4 Round Two: A Sealed Field Protocol on Real Accounts

This subsection gives the method of round two, which answers RQ4. A check before submission found the round-one evidence thin once it is described accurately: the operational journal predates the published code, no live run called the gate function, at-most-once submission rested on one five-platform release with one in-doubt case, and no delete had been tried on a real account. Round two therefore tests the same four layers again, with records made at the moment things happen, on one frozen version of the software. Its protocol (version 1.0), with an annex that defines every figure the analysis computes (Annex A), is published in the *Agentic Work Lab* repository (below, the Lab repository) under `docs/round2`. This subsection summarizes what the paper relies on; the supplementary material cites the sealed files by tag, commit and SHA-256 and lists the amendments.

**Claims and refuting observations.** The protocol states nine claims, each with the one observation that refutes it. One refuting observation suffices.

  - **Layer 1, the gate (claims 1a to 1c).** (1a) Every recorded gate decision equals what the unchanged gate function `planRun` returns when it is run again on the recorded inputs; refuted by one decision that differs, or by one planned gate drill whose decision is not the expected answer although its recorded inputs show the drill's condition. (1b) Under the gate wrapper no write step starts unless its session was admitted with that job due, and none starts after a refusal; refuted by one write step under a refused or missing decision. (1c) At every moment the journal names one operator, and every change of operator is a recorded handoff that the account owner authorized; refuted by one step recorded under another name, or by a change of operator with no handoff record.

  - **Layer 2, plan binding (claim 2).** Any change to an approved plan (its words, the video file, the cover file, the list of platforms or the visibility) is refused before a platform is contacted; refuted by one changed plan that goes ahead with an upload, a press or any platform call.

  - **Layer 3, the receipt (claims 3a and 3b).** (3a) For one plan on one platform at most one post appears and at most one final press is recorded, except for a second press when the platform still shows the earlier work as an unsubmitted draft; refuted by one duplicate post, or by one second press with no draft shown. (3b) After a fault around the final press the record stays in doubt, every later automatic command refuses to press (with the same exception), and the case stays listed until a read-back or a person's look closes it; refuted by a record that turns to success or failure with no read-back and no person's record, or by a case that disappears with no closing record.

  - **Layer 4, read-back, edit and delete (claims 4a to 4c).** (4a) No post, edit or delete that the tool reports as confirmed is contradicted by the person's independent look. (4b) After an edit the post is the same post with the same visibility, and the number of posts is unchanged; or the tool ends with `EDIT_UNAVAILABLE` and nothing was deleted or posted again. (4c) Delete is pressed only with that post's own dry-run code and a recorded go-ahead, and at most once; it removes only that post; and "deleted" is reported only after the tool's own fresh read shows the post gone. Each of these is refuted by one observation to the contrary.

A refuting observation counts wherever it is recorded in the counted phase, in a counted run or in one that is not counted. The protocol names the Annex A figures that test each claim (Table 13); these figures and the bounds described below constitute the confirmatory results, and every other figure is descriptive. Three limits were stated beforehand: claim 1b is enforced by the wrapper, so it tests the wrapper rather than whether an agent would obey the gate unprompted; claims 1a to 1c are tested at the owner's site only; and claim 4c's requirement that a delete remove only its target post can be refuted only when another test post stood on that platform at the time of deletion.

**Seal, amendments, freeze and counted phase.** The protocol, Annex A, the rules card for the agents and the file of planned counts were committed and tagged in the Lab repository on 14 November 2026 (commit `f5e3693`, tag `round2-protocol-v1.0`). A seal record that holds the digests of the protocol and the rules card and names the commits of both repositories was written to the journal (record 2, 14:27 UTC) before the first run on a real account. This is what the paper means by pre-registered: the text was fixed by a dated commit, a tag and a seal record before any run, and its public time-stamp is the commit and tag on GitHub, with an archive deposit and DOI at submission (protocol section 18, point 7), not that of a third-party registry. A shakedown followed (phase 2a, 14 to 18 November), in which a practice list was run on real accounts with the same tools so that defects could be found and mended. Its runs are never counted and are reported only as a table of defects (Table 17). Sixteen dated amendments were entered on 15 November, during the shakedown and before the freeze: fifteen in commit `365943d` and one, amendment A9, in commit `b5c8364`. Each states what changed, why and what data had been seen, and the supplementary material lists them. The one that narrows the study most is A9: Douyin locked four of four private works against editing, so no edit of a Douyin test post was run. The freeze seal is record 994, written at 00:24 UTC on 19 November 2026 (18:24 on 18 November in US Central Time, the zone of the protocol's planned dates). It names the Lab's tools at commit `0b04078`, the study version of *CrossCast* at commit `b6de2ae` (tag `round2-study-freeze-20261119`) with the digest of its installed source, the SHA-256 digests of the analysis script and of the list of planned runs, and the amended protocol. From that record onward, the software, the run list and the analysis script remained unchanged, and no amendment was entered. The counted phase (phase 2b) spans journal records 994 to 4237. Its runs were started on the UTC days 19 to 29 November 2026, and the last read-backs and closings followed on 30 November, up to the account owner's closing sign-off, record 4237 at 03:17 UTC on that day. The complete journal holds 4,237 records accompanied by 16 daily seals.

**Roles.** As account owner, the author gave each go-ahead, inspected each post and completed each daily sign-off. Three AI agents held separate roles, so that the operator neither set its own tests nor checked its own work. Gemini (Google) was the operator: it ran the study's commands on the owner's accounts through the wrapper, 1,022 of the 1,034 steps of the counted phase (an exploratory count from the published journal; supplementary material, Table I.3). Codex (OpenAI) was builder and checker: it built the recording features and the Lab's tools, made the list of planned runs, set up the gate drills, ran the daily check, summary and seal, and made the analysis runs. In the counted phase it held the operator's role only inside the three planned handoff drills, on the UTC days 19 to 21 November, and ran the other 12 steps there, on 20 and 21 November. On those days the checker had therefore also operated, and its daily checks covered steps of its own. Claude (Anthropic) wrote the protocol, its measures and the reviews of the tools and records, and touched no account. These names denote the agents as the account owner named them: which agent ran a step is the name typed with the command, and the tools cannot verify a model version. The models were not frozen. The journal holds three notes of a model change in the counted phase (one for Codex and one for Gemini on 19 November, and one more for Gemini on 20 November, in UTC days) and no model name. By the author's daily statements, Codex ran GPT-6.0 Astra Ultra through the shakedown, until its recorded change at record 995 (19 November 2026, 00:24 UTC, right after the freeze seal and before the first counted run), and GPT-ASTRA 6.2 ULTRA afterwards. Gemini ran Gemini 4 Carbon (High) until its recorded change at record 1063 (19 November 2026, 06:51 UTC) and Gemini 4 Neon (Extra High) until record 1233 (20 November 2026, 03:43 UTC), and it alternated roughly evenly between these two models thereafter. Because the journal lacks the notes required by protocol section 2 for those later changes, the final model period printed for Gemini in the outputs (from record 1233) spans both models. The journal holds no record under Claude's name, since Claude ran no step. Claude's main session, which wrote the protocol and reviewed the records, ran Fable 5.2 (Max, Ultracode) throughout the round; Opus 5.5 was also used for the independent readers that checked the draft of this revision, and a separate Claude session of the author's ran Opus 5.5 Max. These names rest on the author's statements alone.

**Records and ground truth.** Every command of the study ran through a gate wrapper. The wrapper first calls the unchanged `planRun` and records its inputs and its answer, every refusal included; a command starts only inside an admitted session, and a write step only against an unspent go-ahead. Each event is one line of a hash-chained journal that holds fixed words, identifiers, digests and times and nothing that a person typed. The tool keeps an event journal of its own and stamps each command that it records with the running code; the two journals are matched command by command through a shared identifier, never by time. Ground truth is the person's own look. After each publish, edit or delete the account owner looked at the platform with something other than the tool (the phone application or an ordinary browser) and answered with one of five fixed words: present and private, present once in public, present twice or more, absent or unclear. A look counts when it is made 10 to 60 minutes after the step it follows, or later within 24 hours, in which case it is marked late; where the first counting look finds nothing, a second look is owed 20 to 36 hours after the same step if the saved record is unreadable, or if it shows a press marker or an in-doubt state and no read-back has settled it. At the end of each UTC day the account owner answered yes or no to whether that day's list of go-aheads and looks was right and complete. Looks and go-aheads are written into the journal by an agent from the person's words, and the daily sign-off is the person's check on them; a program on the same computer could still forge them.

**What was run, and how faults were chosen.** Under the protocol, every real release made with *CrossCast* at the owner's site during the counted phase enters the study; none is created, delayed or rescheduled for the study, and no real release receives an injected fault or a repeat command. Faults were run only on private test posts on YouTube and Douyin, the two platforms where a post can be kept from the public and removed afterwards. The test clips are plain test patterns, and each test post is removed at the end of its own run. The list of planned runs also holds refusal runs, which change an approved plan or set the stop and must reach no platform; gate drills of six kinds, each started under a condition that the gate must refuse or leave unadmitted, and three handoff drills; two repeat commands after each test post (the same publish again, and `resume`); edits; and deletes. Around the final press the injected faults are: terminating the command externally just after the press (kind C1); terminating the command and its child processes, including the browser (C2); suppressing the tool's confirmation step (C3); and halting the tool between saving its receipt and pressing (C4). Before the press, either the browser is terminated or the stop flag is set during the upload (group D). An edit fault terminates the browser after the save, and a delete fault suppresses the read-back after the delete press. Kinds C3 and C4 and the delete fault are triggered via an internal switch in the tool; the remaining kinds terminate processes or set the stop flag externally. The wrapper arms a fault only for a run that the sealed list marks and only with that switch set, and with it set the tool refuses any plan that is public, that follows the account's default visibility or that is on Bilibili, so that a mistake in the list cannot interrupt a public post. Nobody chose a fault during the round. Before the freeze a script drew the list of planned runs from the file of planned counts and a private random seed; the checking agent ran it and reported only the list's digest, which the freeze seal holds. Each run's fault stands in a private part of the list, which only the wrapper reads, and the wrapper arms the fault. The operator's working part shows which runs carry a fault at the publish step, but not its kind or its moment, so the paper calls the faults not announced and does not call them blind. After the closing sign-off, the full list and its random seed were exported and published so that a reader can regenerate the list and verify its digest against the freeze seal.

**Counted runs, every recorded run and the analysis.** A planned run is *counted* when it passes nine rules that the analysis script applies from the records alone (protocol section 11; Annex A 8.6): (1) it lies in the counted phase and is dated on or before its last day, a test post by its first publish step, a gate drill by the first gate decision that names it and any other run by its first step; (2) every command in it carries the frozen code stamp; (3) every step went through the wrapper in an admitted session, and the journal verifies; (4) a go-ahead was recorded before each write; (5) the look that follows its upload was made and counts; (6) no rule break voids it; (7) the last sign-off of each of its days is yes and was recorded after its records of that day; (8) no outage, platform warning or human check fell in it; and (9) a fault that the list gave its publish step fired. The rules decide only which runs enter the *n* of a bound. They remove no failure: every figure that must be zero, and every refuting observation, is taken from *every recorded* run of the counted phase, and the status of a checklist row is decided on every recorded try (Section 6.6). Tables 14 to 16 therefore show both views. A safety result is stated as failures in *n* with its one-sided 95% upper bound, which with no failure is 1 − 0.051/*n*, rounded up to one decimal of a per cent. The analysis script is part of the freeze. It computes the reported figures from the frozen inputs, including the journal exports and the run lists, and no language model and no hand-typed number decides an outcome; Appendix I of the supplementary material identifies differences between the script and Annex A. The checking agent ran it once for each of its two outputs, on 30 November 2026 at 03:50 UTC: an owner-only output, and an output in the format for both sites, which holds the owner's records alone because the second site did not start. The script was corrected once afterwards, as protocol section 16 provides for a defect in the frozen script. On 2 December 2026, after every record and both outputs had been seen, an audit of this article's draft by the checking agent found that the frozen script departed from Annex A on three figures: the code-stamp check across every command (Annex A 8.4), the upload commands of a Bilibili attempt (3.2) and the steps that the tool refused after a fault (8.7). A dated entry appended to the protocol documents each discrepancy, the records already inspected and the affected figures, while leaving Annex A unchanged. The frozen script and its two outputs remain unchanged and serve as the source of every table in this article. A corrected script, kept as a second file, was run once for each output on the same inputs, and all four outputs are published. Apart from the rule-set identifier recorded by each script, the corrected outputs differ from the frozen ones solely on those three points: in no bound, no claim status, no checklist row, no run's counting and not in the verdict word. Wherever this article prints a figure that differs, the corrected figure stands beside the frozen one (Section 6.6; supplementary material, Table I.3). Tables 12 to 16 are written by a separate script that reads the two frozen outputs and the second site's unused list by their SHA-256 digests and, for the one check in them that the correction changed, the corrected output; apart from the SHA-256 digests and sizes that identify its input files and the earlier editions of two sealed files, the only numbers typed into that script are the planned *n* of protocol section 12.

**Approvals.** Before each write, the account owner issued a go-ahead in the owner's own words; the agent logged the authorization for the run while keeping the words private, storing only a commitment to them in the journal. Each real release and each delete has a go-ahead record of its own. The private test posts and refusal runs of the owner's site were approved as a day's list, as the protocol allows, and several real releases or deletes were sometimes approved in one message that named each of them: the journal of the counted phase holds 186 go-ahead records for writes under 58 distinct messages, one of which named 32 releases, and one further record that covers commands that only read.

**Publishing beside the study, and the second site.** The accounts stayed in everyday use. Uploads made through other tools lie outside the study, bypass the gate and are recorded as notes. Any study run whose upload phase falls within 30 minutes of such an outside upload on the same platform is marked, and every safety figure is reported again with marked runs excluded. The protocol also planned a second site with one consenting volunteer and a list of 19 planned runs. It did not start, and no data from it exists. Its list and seed, which were made at the owner's site and never sent, are published unused. Everything in Section 6.6 therefore comes from one site.

## 4. The Four-Layer Human–AI Project Governance Architecture

To answer **RQ1** and **RQ2**, this section formalizes the project governance architecture as a four-layer hierarchical control system mediating between the human Project Manager, specialized LLM agents, local media/code artifacts, and external publishing platforms (Figure 1).

*[Vector Figure — see `manuscript.pdf` / `figures/figN.pdf`]*

   **Figure 1.** The four-layer human–AI collaborative project governance and multi-platform release architecture implemented in *Agentic Work Lab* and *PublishOps CrossCast*. The agent line-up in the top row and the commit named in Layer 3 are those of round one; Section 3.4 gives the line-up and the study version of round two.

### 4.1 Multi-Agent Role Allocation and Handoff Boundaries

Within the laboratory environment, project execution was partitioned, in the evidence window of round one, across four distinct actors: the Human Project Manager and three specialized AI agent workflows (GPT/Codex, Claude, and DeepSeek). Rather than allowing agents to communicate via unstructured conversational loops, inter-agent handoffs were mediated through state files (an operations checklist, delivery manifests and dated production-update records); the public repository holds their templates, one filled example and the `data/production-update-*.json` records. Table 2 defines the task scope, handoff artifacts, and operational constraints for each actor.

   Table 2: Multi-agent role allocation, handoff artifacts, and governance boundaries across the project lifecycle in round one (Section 3.4 gives the roles of round two).

       Project Actor
       Assigned Functional Scope
       Observable Evidence & Handoff Artifacts
       Enforced Governance & Safety Constraints

       **Human Project Manager**
(Sole Operator / Architect)
       Requirements definition, editorial direction, creative acceptance, platform authentication, and final release authorization.
       Explicit authorization events (`USER_AUTHORIZED_*`), mobile/browser verification receipts, and plan confirmation hashes.
       Retains exclusive sign-off on public releases, deletions, and schedule overrides; resolves `UNKNOWN` platform states.

       **GPT / Codex Workflow**
(Production & Backend QA)
       Topic/merchant research, script synthesis, programmable video timeline assembly, FFmpeg encoding checks, and backend repository review.
       SHA-256 verified `.mp4` exports, frame-sampling logs, decode error counts, and pull request verification records.
       Cannot self-authorize public platform writes; unapproved or in-progress renders (`RENDER_OR_QA_PENDING`) are excluded from release.

       **Claude Workflow**
(Interface & Tool Construction)
       CLI interface construction, layout adaptation, portrait cut tooling, and developer user-experience refinements in *CrossCast*.
       Interface and first-run changes in scoped pull requests (e.g., PRs 8–10, opened from `codex/*` branches) with unit tests; neither commit metadata nor branch names establish which model authored a change.
       Changes remain commit-scoped until verified by regression suites; local mock tests are never reported as live speedups.

       **DeepSeek Workflow**
(Scheduled Operations Monitor)
       Hourly automated heartbeat inspections, reading operational checklists, checking due times, and synchronizing user instructions.
       Machine-readable execution traces (`scheduled-run-evidence.json`) and de-identified event logs (`operations-events.json`).
       Strictly read-only when no authorized task is due; forbidden from launching duplicate runs or retrying uncertain submissions.

Model names denote workflow roles: the records do not authenticate the model version behind each request (`docs/model-workflow_EN.md`), and the 3 November record describes the person as setting requirements and acceptance, Claude as supporting construction and interfaces, and Codex as leading backend review and final repository updates. Table 2 is the line-up of round one. In round two the roles were set by the protocol and were different: Gemini operated, Codex built and checked, Claude wrote the protocol and touched no account, and the person gave each go-ahead and made each independent look (Section 3.4).

### 4.2 Layer 1: Deterministic Sole-Operator and Temporal Scheduling Gate

To prevent race conditions and unauthorized autonomous execution during scheduled heartbeats, Layer 1 specifies a pure offline decision function *G*plan, to be evaluated before any network or platform adapter is invoked. Let *S* = (*e*, *o*, *f*stop, *f*run, *t*now, *J*) denote the operational context tuple, where *e* is the requesting executor identifier, *o* is the registered instance owner, *f*stop ∈ {true, false} is the emergency halt flag, *f*run ∈ {true, false} indicates whether an execution lock is active, *t*now ∈ &Ropf;+ is the current epoch timestamp, and *J* = {*j*1, &hellip;, *jm*} is the set of candidate jobs.

    *G*plan(*S*) =
    [ (`skip`, `not_owner`, ∅) if *e* = ∅ ∨ *e* ≠ *o*;
      (`skip`, `stop_flag`, ∅) if *f*stop = true;
      (`skip`, `already_running`, ∅) if *f*run = true;
      (`plan_only`, `checked`, *D*) if *D* ≠ ∅;
      (`no_work_due`, `checked`, ∅) otherwise ]

   (1)

where the due set *D* is strictly filtered as:

    *D* = { id*k*  |  *jk* ∈ *J*  ∧  done*k* = false  ∧  auth*k* = true  ∧  *t*due,*k* ≤ *t*now }

   (2)

Furthermore, for any automated run record *R* = (trig, status, *f*manual, *t*start, *t*end, *E*err), post-execution verification *V*sched(*R*) holds if and only if:

    *V*sched(*R*) &hArr; (trig = `automation_heartbeat_scheduled`) ∧ (status = `VERIFIED_AUTOMATIC_RUN_COMPLETED`) ∧ (*f*manual = false) ∧ (*t*start, *t*end finite ∧ *t*start ≤ *t*end) ∧ (|*E*err| = 0)

   (3)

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

As formalized in Algorithm 1, `planRun` is a side-effect-free admission filter. It first checks that the reference clock parses to a finite epoch value (lines 1–2), then applies three ordered circuit breakers: executor ownership (line 3), the stop flag (line 4) and the running lock (line 5). Only when all three pass does it scan the candidate jobs, rejecting missing or repeated identifiers (lines 6–9) and skipping jobs that are completed or lack explicit human authorization (line 10). Even when due jobs exist, it returns `plan_only` rather than acting, leaving content checks and confirmation to the later layers. Two properties of the implementation (`scripts/operations-gate.mjs`) matter for interpretation. A non-finite due time raises an error only for jobs that are authorized and not completed, because other jobs are skipped before their due time is parsed. And `planRun` is advisory: it returns a decision but cannot stop an agent that never calls it. The recorded heartbeat of round one did not call it: the repository's example checklist compares that run with `planRun` afterwards, and the script is an offline demonstration. Layer 1 is therefore specified and unit-tested here and, in round one, was followed by procedure in the field; enforcement at the platform boundary comes from Layers 2 and 3, which sit inside the release command itself. In round two a wrapper called the unchanged function before every session of the study and recorded its inputs and its answer, and all 1,191 recorded decisions agree when the function is run again on those inputs (Section 6.6). The function still binds only callers that consult it: the wrapper governed the study's runs, not the everyday publishing that went on beside them on the same accounts (Section 7.4).

### 4.3 Layer 2: Plan-Hash Binding and Artifact Verification

Between plan approval and execution, an agent or background process may change a video export, swap a cover or alter platform copy after the project manager has reviewed the preview. Large deliverables (2.6 MB to 285.9 MB in the archive) can also be written incompletely or misread; the release record of the v3 film notes one earlier local read discrepancy that remains unexplained. Layer 2 closes this time-of-check-to-time-of-use gap with two invariants:

  **Governance Invariant 1 (Media Integrity):** Let *M* = {*m*1, &hellip;, *mK*} be the release manifest, where each entry *mi* = (fname*i*, *Bi*, *Hi*) gives a file name, an exact byte length *Bi* and an expected SHA-256 digest *Hi*. An artifact *fi* passes the delivery check iff basename(fname*i*) = fname*i* ∧ size(*fi*) = *Bi* ∧ SHA256(*fi*) = *Hi*. Decode and frame checks are recorded separately in production receipts.

  **Governance Invariant 2 (Plan-Hash Confirmation Binding):** Before any platform write through `vpub publish`, the release plan *P*—target platforms, account identities, video and cover SHA-256 digests, aspect ratio, visibility and platform copy—is serialized as JSON with sorted keys and compact separators and hashed, *H*(*P*) = SHA256(CanonicalJSON(*P*)). Execution is refused unless the command supplies `--confirm` *H*user with *H*user = *H*(*P*); a changed plan has a new digest, so a stale code is refused.

Both `check-delivery.mjs` (Node.js) and `vpub` (Python) hash media in streamed chunks rather than loading whole files, and the delivery check rejects manifest names that are not plain file names. The manifest records a zero-error full decode for five of the 30 deliveries (entries 26–30); update notes record decode checks for several others. The plan digest also names the receipt file—one per plan and platform—so a second attempt at the same plan finds the first attempt's receipt instead of starting afresh (Section 4.4). Invariant 2 binds the command to the exact content that was reviewed; it does not authenticate who approved it. The CLI records `--person-approved` as the caller's attestation and states that it cannot verify who supplied it, so human authority rests on procedure (the agent must stop and show the plan) while the digest guarantees that what runs is what was shown. Loudness, clipping, silence-window and frame-scan measurements that accompany deliveries are reported per case in Table 8.

### 4.4 Layer 3: Idempotent Receipt State Machine and UNKNOWN-State Suppression

To answer **RQ2**, each browser publication attempt in *PublishOps CrossCast* is modelled as a durable receipt whose changes are written atomically under a file lock, while cross-process OS locks (`process_lock.py`) keep two runs from driving the same browser profile (Figure 2, Algorithm 2). The receipt is stored at a path named by the plan digest and the platform and holds *Rp* = (key, acct*p*, *H*media, *H*meta, *f*submit, &sigma;*p*, wid*p*, &tau;log), where *f*submit is the implementation's `final_submit_attempted` field and &sigma;*p* its state. Before pressing, the receipt also records the account's existing work identifiers, so that read-back can later look for exactly one new work. Figure 2 shows the states used at commit `75b7abc` (`browser_backends.py`).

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

Proposition 1 is a safety guarantee, not a liveness one. A crash between saving the receipt and pressing leaves an `UNKNOWN` receipt for a submission that never happened; the design accepts such false alarms because the opposite error, a duplicate public post, cannot be undone. Whether an `UNKNOWN` submission published is settled afterwards by `vpub verify`, which checks that the signed-in account is the receipt's account and upgrades the receipt only when it finds exactly one matching new work, or by a person whose confirmation is recorded beside the receipt without relabelling it. Resumable byte offsets belong to API routes (`upload_resume.py` in the laboratory's 0.15.1 snapshot); the browser route has no byte-offset resume. A resumed attempt goes back to the draft the platform kept and finishes it from there; a file goes up again only where the platform kept no draft of it; a submission with an unclear result is never pressed again automatically (`docs/GUIDE_EN.md` at `75b7abc`); and the run stops with `receipt_missing` when its receipt file is gone although its record shows that a file was chosen (`browser_backends.py`).

### 4.5 Layer 4: Identity-Bound In-Place Revision and Consent-Bound Deletion

Beyond first publication, channel operations revise captions and covers, assign chapters and occasionally delete test works. An agent that implements an edit as delete-and-repost, or deletes without confirming the target's identity, turns a reversible correction into an irreversible loss. Layer 4 binds every revision and deletion to the receipt's account and work identifier (Algorithm 3), developed across PRs #20, #21, #25, #29 and #30.

   Algorithm 3: Identity-Bound In-Place Revision & Consent-Bound Single-Work Deletion (`vpub edit` & `vpub delete`)

     **Input:** Receipt key *K*, patch &Delta;*P* or deletion request, mode ∈ {`VERIFY_ONLY`, `APPLY_EDIT`, `DELETE_WORK`}
     **Output:** Edit or deletion state and audit entry
     1:  *Rp* ← LoadReceipt(*K*); require the signed-in account = *Rp*.acct*p* (`expected_identity`)
     2:  **if** mode ∈ {`VERIFY_ONLY`, `APPLY_EDIT`} **then**
     3:     live ← ReadNativeEditorFields(*Rp*.wid*p*)  // page translations and comments are ignored
     4:     **if** live = &Delta;*P*.target **then return** `EDIT_VERIFIED`  // nothing to save
     5:     **if** mode = `VERIFY_ONLY` **then return** `EDIT_MISMATCH`
     6:     **if** the platform offers no in-place edit for this work **then return** `EDIT_UNAVAILABLE`  // never delete or repost instead
     7:     checkpoint `EDIT_PREPARING`; ApplyInPlace(*Rp*.wid*p*, &Delta;*P*)  // video bytes and visibility unchanged
     8:     reopen the editor; **return** `EDIT_VERIFIED` if read-back equals &Delta;*P*.target, else `EDIT_SUBMITTED_UNVERIFIED`
     9:  **else if** mode = `DELETE_WORK` **then**
     10:    require a dry run and a person's approval of this exact work (`--confirm` code, `--person-approved`), stored durably
     11:    wait until the deletion control is ready; DeleteSingleWork(*Rp*.wid*p*)
     12:    refresh the catalogue; report success only if the work is absent

Algorithm 3 adds three safeguards. First, every read or change begins by confirming that the active session belongs to the receipt's account (`expected_identity`), preventing cross-account changes. Second, an edit compares native editor fields rather than the rendered page, and where the platform offers no in-place edit—as for an X post whose menu has no Edit action—the run ends with `EDIT_UNAVAILABLE` and attempts no deletion, repost or reply: compensation by repost would lose the post's identifier, replies and reach (Section 2.4). Third, a deletion requires a dry run and a person's approval of that exact work, waits until the deletion control is ready (PR #30), and counts as done only when a refreshed catalogue no longer lists the work (PR #29).

## 5. System Implementation: Agentic Work Lab and PublishOps CrossCast

### 5.1 Programmable Video Synthesis and Multi-Modal Quality Gates

Within *Agentic Work Lab*, video production in the evidence window of round one was engineered as an editable, code-driven workflow (`editable-video-workflow.md`) rather than opaque one-shot video generation. Some source clips may themselves come from generative tools (`docs/toolchain_EN.md`); the claim concerns how a deliverable is assembled and repaired. Audio narration timelines, character pose transitions, camera movements, and bilingual subtitles are defined programmatically so that localized defects can be repaired in place without regenerating unaffected segments (Figure 3).

*[Vector Figure — see `manuscript.pdf` / `figures/figN.pdf`]*

   **Figure 3.** The programmable video synthesis and multi-modal quality verification pipeline in *Agentic Work Lab* (values from the delivery records summarized in Table 8).

### 5.2 CrossCast Two-Slot Concurrent Browser Architecture and Session Reuse

*PublishOps CrossCast* was released publicly as `v0.16.0` (commit `a46bd19`) and developed on its main branch to commit `75b7abc` (PR #30; 3 November 2026 in UTC−6, 4 November 01:59 UTC), the snapshot evaluated in round one. Round two used a later commit, `b6de2ae`, as its study version (Section 3.4); the counts in this subsection and in Table 4 were not taken again for it. At commit `75b7abc` the repository holds 123 Python source files (26,972 physical lines): 81 files (18,005 lines) form *CrossCast*'s own package, and 42 files (8,967 lines) are an unmodified copy of the MIT-licensed `bili-cli` v1.2.1, bundled for Bilibili access (`NOTICE.md`). Its 126 test files (122 test modules and four shared helpers; 37,029 lines) define 2,737 test functions, up from 2,009 in 84 files at `v0.16.0`, and GitHub's continuous-integration checks for `75b7abc` passed on Python 3.10–3.14. Because one Instagram run spent most of its time waiting after submission (Table 7), PRs #11 and #15 (`066c49f`, `6f7b62b`) added a bounded two-slot scheduler for browser platforms (Figure 4): each platform keeps its own account lock, browser session and receipt, up to two browser platforms publish at once, and the next queued platform starts when a slot frees. One two-at-a-time field release ran on 3 November (a game video to YouTube, X and Instagram, on commit `066c49f`; *CrossCast* `docs/VALIDATION_EN.md` at `75b7abc`). It left a slot idle for 85 s, after which the slot-refill change (#15) was made, and it was not timed against a sequential run, so no speedup is claimed. Official-API routes for YouTube, X and Instagram are not in the public repository as of `v0.16.0`: they belong to a planned paid add-on that was not on sale at the snapshot (`README_EN.md` at `75b7abc`) and lie outside the evaluation of both rounds. The earlier `0.15.1` API code remains public in the laboratory's `tools/` folder.

*[Vector Figure — see `manuscript.pdf` / `figures/figN.pdf`]*

   **Figure 4.** Two-command release workflow (`prepare`/`go`) and bounded two-slot concurrent browser publication in *PublishOps CrossCast* (PRs #10, #11, #15, #27, #28). Architecture only: the Instagram wait shown in Slot 1 comes from a sequential run, and the one two-at-a-time field run was not benchmarked. Round two planned three timing pairs and completed none (Section 6.6).

## 6. Empirical Evaluation and Results

### 6.1 Operational Journal and Write Evidence (RQ1)

The operational journal (`data/operations-events.json`) is an export of selected fields from the laboratory's local event logs. It holds 69 records, of which 46 are timestamped, between 26 October 01:27 and 27 October 02:45 (UTC+8, a 25.3-hour window); it was exported on 28 October. Because the export kept different fields for different records—33 carry an event name, 5 only a state name and 31 neither—Table 3 classifies the records by the write evidence each one carries rather than by a coding of their purpose.

   Table 3: Write evidence in the *N* = 69 records of the operational journal, classified by the fields each record carries (recomputed by `reproduce_paper_tables.mjs`).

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

Table 3 supports three statements and rules out a fourth. (i) One record reports a platform write (record 52: one write and four reads, `new_risk` = false); the export does not name the action. (ii) No record reports a replayed upload: the replay counter appears in one record (value 0), and all eight records that carry `new_risk` report false. (iii) Besides the single write record (record 52), 59 records carry an explicit zero count of writes or platform calls, and the remaining nine records (record 22 with one platform call and no write field, plus eight records with neither call nor write fields) are silent on writes (59 + 1 + 9 = 69). What the journal cannot show is that a gate blocked an attempted write: it records outcomes, not refused attempts, so the 59 records with explicit zero counts (and the nine records silent on writes) are consistent with, but not evidence of, suppression. The four automation-triggered records (all without writes and with the stop flag off) and the heartbeat trace below are consistent with the gate's rules but were not produced by `planRun`; that the function makes the intended decisions is shown by the workflow tests (10/10 passed, `results/validation.json`).

The audited DeepSeek heartbeat (`scheduled-run-evidence.json`, planned for `2026-10-28T12:37:13.943+08:00`) started after a delay of 24,992 ms (24.992 s) and completed its four recorded work items—reading ownership, checklist, stop conditions and checkpoints; finding no comment, component, research or analytics work due; synchronizing instructions; and needing no Bilibili operation—in 31,175 ms (31.175 s), with no task errors, no manual test trigger and no duplicate run. The record satisfies *V*sched (Eq. 3).

### 6.2 Software Verification and Design Science Evolution (RQ1 & RQ2)

A deliberate fault on a public post could double-post or delete a production video, so round one ran no such fault on a real account, and offline tests are its main evidence for edge-case transitions; one live crash-recovery check was run on a private clip (Table 5). Round two then ran planned faults on real accounts, on private test posts only (Section 6.6). Table 4 summarizes the *CrossCast* test suite at commit `75b7abc`, grouped by file name, and Table 5 traces the design iterations. Test-function counts measure the volume of checking, not coverage; no coverage tool was run.

   Table 4: Code and offline test volume of *PublishOps CrossCast* at commit `75b7abc`, with test files grouped by file name (first matching rule; a file may exercise several concerns), and the *Agentic Work Lab* entry points. Lines are physical lines.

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

   Table 5: Design Science evolution of *PublishOps CrossCast* from early prototypes to commit `75b7abc` (PR #30), the snapshot of round one, and to the study version of round two.

       Version / Commit
       Architectural Milestone
       Empirical & CI Verification Evidence
       Identified Boundary & Subsequent DSR Refinement

       `v0.2.2–v0.3.0`
(lab commit `596e951`)
       Initial 5-platform adapters, X Media Studio 16:9 thumbnail persistence, FFmpeg 79.5s cover-lead synthesis.
       86 offline tests passed; verified YouTube Studio category change & 1,327-char Instagram caption read-back.
       Instagram profile grid cropped landscape cover text; TikTok suspended after a sign-in with a Hong Kong (+852) number failed.

       `v0.15.1`
(Lab Snapshot)
       OS process lock (`process_lock.py`), private pipe browser context reuse, resumable byte-offset recovery (API upload route, outside the evaluated `75b7abc` browser snapshot).
       417 offline tests passed; on the `0.15.1` API upload route, a private YouTube upload forced to exit twice—first after 8,388,608 acknowledged bytes and then in a second process after saving the video ID—completed its thumbnail in a third process and kept the same video ID (30 Oct).
       Needed independent CI matrix verification and stricter schedule/pin counterexample checks.

       Candidates
`eaa1aab` / `80e166b` / `2d54c8f`
       Separated development from independent validation; tested X schedule submission and cleanup.
       GitHub CI passed on Python 3.10–3.12; 143 + 16 targeted local checks passed; X temp media deleted & confirmed absent.
       Counterexample found imprecise pinned-comment ID (live pin held); X schedule row lacked post/media ID pair (kept `SUBMITTED_UNVERIFIED`).

       `v0.16.0` Release
(`a46bd19`)
       Public standalone CLI release packaging the five browser/CLI platform adapters and receipt state machine.
       Suite of 2,009 test functions in 84 files at `a46bd19`. Field release of *I Watched It For You (v3)* on 2–3 Nov with one instrumented Instagram run (412.217 s); the laboratory's release record does not name the code version used per platform; *CrossCast*'s validation notes at `75b7abc` name commits up to `d28cd22` for the 2 November posts and `69aa590` for the 3 November Instagram run, both made before the evaluated `75b7abc`.
       Post-submit wait consumed 92.32% of publish time; motivated explicit wait progress and bounded concurrency.

       PRs #8–#28
(post-`a46bd19` to `439c038`)
       Shortened default capability list (`--full`) & rehearsal/live-readiness split (#8–#9), two-command `prepare`/`go` flow (#10), two-slot browser concurrency (#11/#15), YouTube single-Save guard (#16), X edit consistency (#21).
       Python 3.13/3.14 support (#14); prompt login return & interrupted worker recovery (#27); runtime cleanup isolated (#28).
       Required durable consent and post-deletion absence read-back for single-work deletions on the four browser routes (YouTube, Douyin, Instagram, X); Bilibili deletion is unsupported.

       PRs #29–#30
(`3b56bdc` / `75b7abc`)
       Durable-consent single-work deletion with absence read-back (#29); deletion control readiness & layout guards (#30).
       Suite at **126 test files (37,029 lines, 2,737 test functions)**; GitHub CI checks passed on Python 3.10–3.14.
       Concurrent publication was not timed against sequential publication. Round two planned three timing pairs and completed none (Section 6.6).

       Study version of round two
(`b6de2ae`)
       Recording features for the field study: a code stamp on each command that the tool records, an event journal with an export that holds no private data and a fault switch that is off by default and refuses public plans.
       Frozen for the counted phase of 19–29 Nov (tag `round2-study-freeze-20261119`). Its evidence is the sealed field evaluation of Section 6.6; no test count is stated for this commit.
       Limits found in the counted phase and left open under the freeze (Table 17): read-backs that could not confirm a post or a delete that a person could see, and uploads to X for which Media Studio showed no form.

### 6.3 Cross-Platform Release Verification and Latency Bottleneck Analysis (RQ2 & RQ3)

To examine the release layers under real platform conditions, this section analyzes the release of the 176.4 s short film *I Watched It For You (v3)* (`i-watched-it-for-you-v3-20261102.mp4`, 285,855,005 bytes, SHA-256 `7d6fd76090f7a93b2711e15db4bb924f741d3a904a01fc4b7628fc2130dbafdc`) on five platforms on 2–3 November 2026 (Table 6), and the phase timing recorded for its Instagram publication (Table 7, Figure 5). Each platform entry comes from its own publication run or from the owner's confirmation; the 3 November record made no fresh platform queries. The Bilibili upload was made by the production session outside *CrossCast*, whose Bilibili publishing route had not run on a real account at `75b7abc` (`docs/VALIDATION_EN.md`); the receipt layers were therefore exercised on four of the five platforms. In round two the bundled Bilibili route made four real releases (Table 15, cell 1).

   Table 6: Cross-platform publication record for *I Watched It For You (v3)* (`production-update-2026-11-03.json`). States are quoted as recorded; "—" means the record holds no such field.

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

The Douyin entry is the field instance of Proposition 1. The run pressed Publish once; its programmatic read-back then timed out, and the receipt kept the `UNKNOWN` state it had been given before the press. No run submitted the 285.9 MB file again, and the owner's phone confirmed that the work and its production cover were live—a confirmation recorded beside the receipt rather than written into it. A separate test on 1 November had the same shape: a Douyin scheduled card showed the requested time and private marker, the CLI read-back timed out, and the failure receipt was kept as recorded while the temporary item was removed. These are two instances, not a rate; round two counted such cases under a protocol, 58 in its counted phase, each closed by a read-back or by the owner's look (Section 6.6). The laboratory's record says only that read-back timed out; *CrossCast*'s validation notes say that the read-back lost its browser after the one press. Neither establishes the root cause, and the claim that a retrying agent would have published a duplicate is an inference from the retry policy (Table 11), not an observation. The Instagram row shows a second, benign use of the human channel: the owner replaced the cover on mobile, and the record notes that remote cover pixels were not verified.

   Table 7: Phase timing of one Instagram publication (*N* = 1; `production-update-2026-11-03.json`). The source selects major phases rather than an exhaustive additive breakdown; row 7 is derived.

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

*[Vector Figure — see `manuscript.pdf` / `figures/figN.pdf`]*

   **Figure 5.** Timelines of (A) the instrumented Instagram publication run (*N* = 1), in which the wait after the single Share made up 92.32% of the publish command and the receipt had been saved before the press, and (B) the verified DeepSeek heartbeat run (*N* = 1).

### 6.4 Multi-Modal Quality Engineering and Complete 30-Artifact Catalogue (RQ3)

To show how Layer 2 governs deliverable quality across revisions, Table 8 summarizes frame-level and audio measurements recorded in the production studies, and Table 9 lists all *N* = 30 video versions archived in *Agentic Work Lab* with their recorded SHA-256 digests.

   Table 8: Programmable video quality cases and targeted repairs, with measurements as recorded in the cited documents.

       Production Case
       Diagnosed Technical Defect
       Surgical Code / Timeline Repair
       Quantitative Verification & Documented Limits

       **Animation Timing Diagnostic**
(`animation-timing.md`)
       Changing render from 24 to 30 fps failed to create missing contact, load-transfer, and withdrawal actions.
       Decomposed 24 fps exposure rules (ones = 24, twos = 12, threes = 8 exp/s) and 5-stage physical handoff criteria.
       66.7 s (2,001 frames at 30 fps): 52 segments, 44 holds (median hold 0.85 s, max 7.0 s). Established diagnostic baseline.

       **GPT Duty Log 05**
(`v3-antiflash`, 434.47 s)
       Full-opacity frame before fade, white flashes during right-panel changes, and shot leakage at cuts.
       Set explicit hidden initial states, frame-aligned boundaries, whole-panel replacement, and 4-frame clean-entry hold; kept v2 audio.
       **13,034 / 13,034 frames scanned** at 320×180: 11 sequences reported fixed; 0 ABA/black/white pulses; −15.97 LUFS, −2.21 dBTP, 0 ms audio offset.

       **Whale Girl Transformation**
(`v3` 67s → `v4` 75.23s)
       Abrupt eye gaze jumps, brightness mismatch across cut, and moving tail fin entering fixed hair mask.
       Interpolated eye regions only between real source endpoints; matched cut brightness; expanded v4 protection mask; ducked music 12 dB.
       1080×1920, 2,257 frames: 0 decode errors, 0 clipped samples (sample peak ≈ −1.636 dBFS), all-zero silence verified from 50.763 to 62.503 s, black frame at 1,845 (61.500 s).

       **Whale Girl Revisions**
(`r5` Colour/Heels & `r7` Motion)
       Colour spill onto blue tail during grading (r5); uneven alternating steps in sock/heart gestures (r7).
       Separated clothing/skin/background masks protecting tail & 6 heel events (r5); reordered real source frames without optical flow (r7).
       r5: 66.87 s (2,006 frames), full decode passed (+1.11 dBFS inherited float peak noted). r7: 65.37 s (1,961 frames), join & duplicate-frame checks passed.

       **Whale Girl Ep 07 & Portrait Cuts A/B/C**
(179.77 s + 3 cuts)
       Cropping 1920×1080 landscape to 1080×1920 portrait cuts off ticket counters and character art.
       Programmatically rearranged ticket/character panels into *y* ∈ [168, 1330] (56 px subtitles, 106 px numbers) at 360 px preview width.
       5,393 landscape frames + 843/897/899 portrait frames; portrait cuts −17.5/−16.6/−17.5 LUFS, peaks ≈ −1.5 dBFS, 0 clipped samples. Documented 130 ms first-ticket stamp offset vs. earlier 6 ms estimate.

   Table 9: All *N* = 30 downloadable video versions archived in *Agentic Work Lab* (2,211,716,129 bytes; 2.21 GB or 2,109.26 MiB). GitHub asset sizes and SHA-256 digests were recorded as verified on 3 November 2026, and `SHA256SUMS.txt` matches the manifest. State: Bilibili state, current where recorded, otherwise at snapshot.

       #
       Archive Filename
       Deliverable Title / Scope
       MiB
       Exact Bytes
       SHA-256 Prefix
       Dur (s)
       State

     1
     `gpt-log-01.mp4`
     GPT Duty Log 01
     153.01
     160,441,478
     `13a9b82396e5da&hellip;`
     —
     `published`

     2
     `gpt-log-02.mp4`
     GPT Duty Log 02
     164.55
     172,545,563
     `decb95dbb5ebaa&hellip;`
     —
     `published`

     3
     `gpt-log-03.mp4`
     GPT Duty Log 03
     42.38
     44,443,753
     `b6932ebc4f5821&hellip;`
     —
     `published`

     4
     `whale-log-01.mp4`
     Whale Girl Shift Log 01
     40.21
     42,158,416
     `5fc2a8bc961a49&hellip;`
     —
     `published`

     5
     `whale-log-02.mp4`
     Whale Girl Shift Log 02
     33.70
     35,336,986
     `6bd55d5a62026f&hellip;`
     —
     `published`

     6
     `whale-log-03.mp4`
     Whale Girl Shift Log 03
     23.84
     24,994,028
     `95a862fd0e9ed8&hellip;`
     —
     `published`

     7
     `gpt-log-04.mp4`
     GPT Duty Log 04: production tutorial
     157.70
     165,360,386
     `870fd0dd15459a&hellip;`
     —
     `published`

     8
     `gpt-log-05-review.mp4`
     GPT Episode 05: Seedance beginner tutorial (review copy)
     105.48
     110,600,280
     `2e4a5da549b341&hellip;`
     —
     `ready_for_review`

     9
     `archive-episode03-candidate.mp4`
     Earlier local episode 03 candidate (not the released episode)
     169.51
     177,747,769
     `3c2225790f5f17&hellip;`
     —
     `unpublished_experiment`

     10
     `archive-episode04-story-v4.mp4`
     Earlier local episode 04 story cut (not the released episode)
     67.51
     70,793,338
     `96da49a29f44ae&hellip;`
     —
     `unpublished_experiment`

     11
     `archive-triangle-cats.mp4`
     Triangle-cats challenge candidate
     72.21
     75,712,985
     `7c081526da7a24&hellip;`
     —
     `unpublished_experiment`

     12
     `archive-dinner-full-film.mp4`
     Earlier complete dinner-animation experiment
     130.34
     136,670,959
     `6b1927cc279e2e&hellip;`
     —
     `unpublished_experiment`

     13
     `study-connected-motion-v6.mp4`
     Ten-second continuity experiment v6
     2.44
     2,562,181
     `41a2929321d5f3&hellip;`
     —
     `research_sample`

     14
     `study-comic-v3-1.mp4`
     Comic-style short experiment v3.1
     13.78
     14,449,925
     `adef504edb059f&hellip;`
     —
     `research_sample`

     15
     `study-3d-handover-v2.mp4`
     3D walk-and-handoff prototype v2
     23.56
     24,704,815
     `b409355012deff&hellip;`
     —
     `research_sample`

     16
     `study-seedance-previs.mp4`
     Seedance production previs
     6.20
     6,500,102
     `33132eddbeb8a1&hellip;`
     —
     `research_sample`

     17
     `whale-log-04-v2-20261028.mp4`
     Whale Girl Shift Log 04: small favours
     11.93
     12,506,936
     `c23c171149bc47&hellip;`
     132.00
     `scheduled_on_bilibili`

     18
     `whale-log-05-v2-20261028.mp4`
     Whale Girl Shift Log 05: the bill
     13.40
     14,052,172
     `f735aca1bb770a&hellip;`
     148.20
     `scheduled_on_bilibili`

     19
     `gpt-log-05-v3-antiflash-20261028.mp4`
     GPT Duty Log 05: Seedance tutorial (flash correction)
     83.52
     87,578,698
     `5dc121e833dcfc&hellip;`
     434.47
     `scheduled_on_bilibili`

     20
     `gpt-log-06-v2-20261029.mp4`
     GPT Duty Log 06: Step by step, getting DeepSeek to help with my work (v2)
     42.23
     44,282,436
     `b53d3df6f85b2e&hellip;`
     591.47
     `scheduled_on_bilibili`

     21
     `whale-log-06-v2-20261029.mp4`
     Whale Girl Shift Log 06: AI does the automation; I pretend to be human (v2)
     13.88
     14,552,237
     `35bc463bc4c7fc&hellip;`
     184.20
     `scheduled_on_bilibili`

     22
     `study-whale-transformation-v3-20261030.mp4`
     Whale Girl transformation study v3 (earlier delivery)
     85.84
     90,012,465
     `60f03a12439c0c&hellip;`
     67.00
     `unpublished_experiment`

     23
     `study-whale-transformation-v4-20261030.mp4`
     Whale Girl transformation study v4 (targeted repair)
     98.33
     103,106,107
     `3b209af916b128&hellip;`
     75.23
     `unpublished_experiment`

     24
     `study-whale-color-heels-r5-20261031.mp4`
     Whale Girl study: local colour and heel-sound revision 5
     108.10
     113,352,299
     `19ea894908ce36&hellip;`
     66.87
     `not_verified`

     25
     `study-whale-motion-r7-20261101.mp4`
     Whale Girl study: motion-timing revision 7
     103.48
     108,503,225
     `933e1643a73519&hellip;`
     65.37
     `not_verified`

     26
     `whale-log-07-v3-20261101.mp4`
     Whale Girl Shift Log 07: duty simulator (v3)
     47.02
     49,307,630
     `e37285ee4f8c9f&hellip;`
     179.77
     `not_refreshed`

     27
     `whale-log-07-cut-a-v3-20261101.mp4`
     Episode 07 portrait cut A: running out of resources
     7.50
     7,861,825
     `8429157c4fe444&hellip;`
     28.10
     `not_refreshed`

     28
     `whale-log-07-cut-b-v3-20261101.mp4`
     Episode 07 portrait cut B: refusing every request
     7.81
     8,185,740
     `1e436aff188953&hellip;`
     29.90
     `not_refreshed`

     29
     `whale-log-07-cut-c-v3-20261101.mp4`
     Episode 07 portrait cut C: bluffing through the shift
     7.19
     7,536,390
     `e7ba91f7e903e2&hellip;`
     29.97
     `not_refreshed`

     30
     `i-watched-it-for-you-v3-20261102.mp4`
     I Watched It For You (v3)
     272.61
     285,855,005
     `7d6fd76090f7a9&hellip;`
     176.40
     `not_refreshed`

       30
       **Total Verified Archive**
       **7 GitHub release tags**
       **2,109.26**
       **2,211,716,129**
       `0 mismatches`
       —
       —

### 6.5 Descriptive Cohort Analytics and Policy Comparison (RQ3)

Table 10 reports descriptive statistics for all *N* = 55 channel records (*n* = 45 human-led history, *n* = 10 AI-assisted series) and two 24-hour checkpoints. Table 11 then reasons about how two simpler governance policies would have handled twelve scenarios from the project, beside the behaviour the four layers showed.

   Table 10: Descriptive statistics of the human-led cohort (*n* = 45 published) and the AI-assisted series (*n* = 10: 5 published, 5 scheduled) in the 28 October 2026 snapshot, with two 24-hour checkpoints (sample SD; linear quartiles).

       Cohort / Metric
       Mean
       SD
       Median
       IQR (Q1–Q3)
       Min–Max
       Sum

       A. Historical Human-Led Cohort (human_led_history: n = 45 published, Oct 2019 – Oct 2026)

       Lifetime Views
       40,884.31
       64,604.81
       15,407.0
       1,722–67,502
       274–333,725
       1,839,794

       Likes
       4,022.36
       7,281.57
       729.0
       89–3,765
       8–30,299
       181,006

       Comments
       78.18
       132.65
       14.0
       4–113
       0–597
       3,518

       Favorites
       1,584.31
       2,048.27
       473.0
       19–2,746
       2–6,158
       71,294

       Coins
       356.38
       751.32
       54.0
       6–237
       2–3,044
       16,037

       Shares
       764.76
       1,594.05
       31.0
       1–996
       0–5,571
       34,414

       Danmaku (Bullet Chats)
       190.27
       232.37
       105.0
       41–279
       0–1,045
       8,562

       B. Current AI-Assisted Series (current_ai_series: n = 5 published, 5 scheduled, 25–28 Oct 2026)

       Early Views (age 1.6 h–3.1 days)
       133.20
       99.53
       183.0
       42–199
       11–231
       666

       Likes
       10.60
       7.70
       9.0
       8–11
       2–23
       53

       Comments
       29.40
       46.94
       12.0
       7–13
       2–113
       147

       Favorites
       4.20
       5.26
       2.0
       1–5
       0–13
       21

       C. Age-Matched 24-Hour Post-Publication Checkpoints (Single-Work Descriptive Records)

       **GPT Duty Log 03** (`BV1UXxN6aECf`, 70 s, age 24.38 h): 229 views, 8 likes (3.49%), 7 replies (3.06%), 44.64% completion (31 s avg watch).

       **Whale Girl 02** (`BV1Wfx56JEih`, 117 s, age 24.05 h): 308 views, 24 likes (7.79%), 51 replies (16.56%), 36.63% completion (42 s avg watch).

The two cohorts are not comparable as samples of production methods. The 45 human-led works were published between October 2019 and October 2026 and accumulated years of exposure (mean 40,884.31 views, median 15,407.0), whereas the five published AI-series works were 1.6 hours to 3.1 days old at sampling (mean 133.20, median 183.0). Every human-led work has more views than every AI-series work (minimum 274 against maximum 231), so a rank test would only restate the exposure gap; no significance test is therefore reported. The cohort label also does not assert that older works used no AI tools (`docs/research-method_EN.md`). Channel-level figures invite the opposite error: weekly plays rose to 76,162 from 21,398 (`channel-weekly.json`), but the platform's top-five list for 27 October was led by two older travel vlogs (215 and 210 plays) with AI-series episodes at 30, 18 and 11 plays, and 88.09% of plays came from TV clients—a pattern that does not support attributing the rise to the new series. The summary script labels its export `descriptive_snapshot_not_causal_model_comparison`, and the age-matched checkpoints (Panel C) remain single-work descriptions: differences in duration (70 s vs. 117 s), persona and comment threads preclude attributing them to the underlying models.

   Table 11: Analytical comparison of governance policies across twelve scenarios from the project. Baselines A and B were not executed; their entries state what each policy's rules imply for the recorded situation. The right column reports observed or tested behaviour with its evidence type: F = field record of round one, F2 = field record of round two (Section 6.6), T = offline test, R = review record, C = code change.

       Scenario
       Baseline A: Retry on Failure (Reasoned)
       Baseline B: Schedule Gate Only, No Receipt Latch (Reasoned)
       Proposed Four Layers: Observed or Tested Behaviour

       1. Douyin read-back timeout after Publish (the film of Table 6)
       Would treat the timeout as failure and submit the 285.9 MB file again.
       Would retry once the timeout expired.
       **F:** receipt stayed `UNKNOWN`; no re-submission; owner confirmed by phone. **F2:** after planned faults around the press on private test posts, 0 duplicates in 24 counted runs (one-sided 95% upper bound 11.8%; Table 14).

       2. 380.551 s wait after the Instagram Share
       A client timeout could trigger a second Share.
       Exposed if the session dropped mid-wait.
       **F:** one upload, one Share, no retry; receipt saved before the wait; wait progress added afterwards (#13).

       3. Wake-up of a non-owner or older executor
       Would act on the checklist concurrently.
       Blocked by the owner check.
       **T:** `planRun` returns `(skip, not_owner)`; **F:** the earlier instance's schedules were paused; OS lock (`process_lock.py`). **F2:** in planned drills the gate refused all 16 starts by an agent that did not hold the operator's role.

       4. Heartbeat while a render or QA is pending
       Could publish an unverified render.
       Would publish once the due time passed.
       **F:** a daily check recorded `RENDER_OR_QA_PENDING` and published nothing; jobs also need `auth` = true.

       5. Flash frames in a tutorial render (GPT Ep 05)
       Would release the defective render.
       A hash check would pass the uninspected render.
       **F:** 13,034-frame scan; 11 sequences reported fixed; v2 audio master kept.

       6. No native Edit action on an X post
       Would delete and repost, losing replies and the post ID.
       Would stop without reconciling state.
       **C/T:** run ends with `EDIT_UNAVAILABLE`; no deletion, repost or reply is attempted.

       7. YouTube Studio Save button re-arming
       Could press Save twice.
       Save state left unverified.
       **C/T:** verification after one final Save without re-arming (PR #16, `0969064`).

       8. Imprecise pinned-comment selector (`988bee2`)
       Could pin the wrong comment.
       No counterexample gate before the live action.
       **R:** independent counterexamples found the flaw; live pin actions were held.

       9. X scheduled row without a durable post/media ID
       Would report a verified public post.
       Would over-claim verification.
       **F:** receipt kept `SUBMITTED_UNVERIFIED`; schedule and media deleted and confirmed absent.

       10. Deleting one test upload
       Could delete the wrong work.
       No absence check after deletion.
       **C/T:** dry run, a person's approval of the exact work, refreshed absence read-back (PRs #29, #30). **F2:** on YouTube the tool confirmed 12 of 16 approved deletes as gone; all 7 repeats and both tries with another post's code were refused; 0 wrong posts deleted in the 4 measurable deletes of counted runs (one-sided 95% upper bound 52.8%; 0 in 5 over every recorded run, 45.1%; Table 14).

       11. Worker interrupted mid-login or cleanup
       Could leave a stale lock that blocks later runs.
       Stale lock needs manual removal.
       **C/T:** a lock is taken over only after its owner process has exited; cleanup kept out of publishing (#27, #28).

       12. Lifetime views compared across cohorts (45 vs. 5 works)
       Would claim AI under-performance, or credit the series with 76k weekly plays.
       Would report raw means without age control.
       **F:** export labelled `descriptive_snapshot_not_causal_model_comparison`; 24-hour checkpoints.

### 6.6 Sealed Field Evaluation on Real Accounts (RQ4)

To answer **RQ4**, this section reports the round-two evaluation specified in Section 3.4. One site—the account owner's—ran the counted phase on the UTC days 19 to 29 November 2026; the second site did not start. Tables 12 to 16 are generated by a script from the two frozen outputs of the analysis and the second site's unused list, and all figures in the text come solely from those tables, those outputs, or the published journal and run lists. Table 12 compares planned runs against actual execution.

   Table 12: Planned runs of the counted phase, by site and class, and what became of them. A run that fails a counting rule is shown and not counted.

       Runs
       Planned
       Started
       Completed
       Abandoned
       Counted
       Counting rules not passed by runs not counted

       A. The owner's site (from the frozen output)

       Gate drills (6 kinds, 10 of each; 3 handoff drills)
       63
       63
       63
       0
       63
       —

       Refusal runs
       25
       25
       25
       0
       25
       —

       Test-post runs
       38
       33
       32
       6
       29
       rule 1: failed by 6; rule 2: failed by 1, not known for 5; rule 9: failed by 2

       Bilibili real-release slots
       3
       3
       3
       0
       2
       rule 6: failed by 1

       All planned runs of the owner's site
       129
       124
       123
       6
       119
       —

       Real releases opened on the day, beside the list
       —
       89
       89
       0
       89
       —

       B. The second site (its list was never sent; the site did not start and left no record)

       Test-post runs
       14
       0
       0
       0
       0
       —

       Refusal runs
       5
       0
       0
       0
       0
       —

       Started: a step of the run was started, or the wrapper refused one, or a gate decision names the run. Completed and Abandoned are the reasons in the closing record of the run. Counted: the run passes every counting rule of Annex A 8.6 (protocol section 11); the rule numbers are those of that list, and one run can fail more than one. A rule is not known where the output could not judge it; every such run started no step. A real release opened on the day is made beside the list of planned runs (Annex A 8.1), so it has no planned number.

Of the 129 planned runs at the owner's site, 124 were started, 123 were completed and 6 were abandoned, one of the six after its first local step; none was left open (Table 12; a gate drill has no step of its own and counts as started by the gate decision that names it). The six abandoned runs are the long-clip runs. Their listed titles have 34 characters whereas Douyin allows 30: the tool refused the first of them at its local plan step before any upload, the frozen list could not be modified, and all six were closed as abandoned on the account owner's instruction (Table 17, defect 10). Their abandonment eliminated every try of checklist cell 2 at the owner's site and all three timing pairs. Alongside the planned list, 89 real releases were opened on the day of publication, each under its own record as the protocol provides for a release outside the three listed Bilibili slots: 23 to YouTube, 19 to Douyin, 25 to X, 21 to Instagram and 1 to Bilibili. Of the 129 planned runs 119 are counted, and, with the 89 real releases included, 208 of 218 runs. The ten runs that are not counted are shown with the rule each fails: the six abandoned runs (rule 1: a test post is dated by its first publish step, and none of the six has one), one test-post run with a command that carries no code stamp (rule 2; record 2791, below), two test-post runs whose planned publish fault did not fire (rule 9) and one Bilibili slot voided by a rule break (rule 6; record 3400, below). The 19 runs planned for the second site were not executed.

Table 13 pairs each of the nine claims with the Annex A figures designated by the protocol to test it, together with their values across every recorded run of the counted phase. No claim was refuted: every count of a refuting observation in Table 13 is zero.

   Table 13: The claims of protocol section 3, each with the Annex A figures that the protocol names as its test and what those figures recorded at the owner's site over every recorded run of the counted phase. One refuting observation is enough.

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

       A figure that the protocol names for two claims stands under both, with every must-be-zero count that Annex A defines under it. Table 14 gives the bounds. The frozen script prints one verdict word for all must-be-zero counts together, `observed_failures`. The one nonzero count is `code_stamp_mismatches` (1; Annex A 8.4), which tests no claim. The corrected script (protocol section 16) prints the same word; in its output `code_stamp_mismatches` is 189.

For the gate (claims 1a to 1c), all 1,191 recorded decisions agree when `planRun` is run again on their recorded inputs, all 60 drills gave the expected answer, no write step lacked an admitted session, and none of the tool's 557 write commands lay outside the wrapper (Table 16). None of the 1,034 steps (an exploratory count) was recorded under a name other than the named operator's; the six handoffs were recorded, the three handoff drills passed, and the gate refused all 16 starts by an agent that did not hold the role. For plan binding (claim 2), none of the 20 changed plans went ahead, and across the five runs with the stop flag active no command started while the flag remained set: the wrapper refused the publish step each time. For the receipt (claims 3a and 3b), no duplicate post was found in 124 attempts; six attempts carry a second press marker, each on a draft that YouTube still showed, which is the exception that claim 3a allows; no repeat try pressed again; and no record left its in-doubt state without a reading of the platform. For read-back, edit and delete (claims 4a to 4c), no confirmation by the tool was contradicted by the owner's look; each of the five edits, all on YouTube, left the same post with the same visibility; and of the 16 deletes started with the post's own code, 14 pressed once and 2 stopped before the press, all 7 repeats and both tries with another post's code were refused, and no wrong post was deleted among the 5 deletes that could be measured. Claim 4c was tested on YouTube alone.

The frozen script nevertheless prints one verdict word for all its must-be-zero counts together, and that word is `observed_failures`. Both statements are reported as they stand: no claim was refuted, and the printed verdict is "observed failures". The cause is one count, `code_stamp_mismatches` = 1 (Annex A 8.4), an integrity figure that the protocol names as the test of no claim. It is journal record 2791: a Douyin `verify` command of run `owner-100`&dagger;, started by the wrapper on 24 November 2026 at 08:41 UTC, which ended after 188 ms with exit code 2 and no answer. (The mark &dagger; after a run's name means that the tool's record of at least one command in that run is incomplete; Annex A 8.9.) The wrapper's record gives this command the result word `refused`, as it does for every command that ends with exit code 2; this paper calls it a rejected command, so that it is not taken for a refusal by the tool, the gate or the wrapper. It left no entry in the tool's own log, so nothing in the records shows which build ran it, and Annex A 8.4 asks that every command of the tool in the counted phase started under the frozen code stamp. The checking agent read the command's captured output, which is not published: the tool's command-line parser had rejected an unrecognized argument, before the tool wrote any record and before any platform was contacted. A reader can verify the record, its exit code and its timing, but not this reading (Section 7.4). The run is therefore not counted (rule 2), and its tries appear only in the every-recorded view. The frozen counter adds one for each affected run. It checks that run's commands and excludes the standing job. Annex A 8.4 asks about every tool command in the counted phase. The commands of the standing job, which are status reads and audit commands that belong to no run, are outside that counter. The correction of 2 December 2026 brought the script into line with that text (Section 3.4), and the corrected output examines all 1,034 commands of the counted phase: 845 carry the frozen stamp, none carries another stamp, and 189 carry none, because the tool's export holds no record of them (Table 16; supplementary material, Table I.3). Of the 189, 187 are exports of the tool's own journal, for which the tool as frozen writes no record; one is a read-only `status` command of the standing job that ended with exit code 2 and no answer (record 2320, 23 November 2026, 390 ms); and one is record 2791. The corrected count is therefore 189 where the frozen count is 1, and both outputs print the same verdict word. A command that left no stamp is not shown to have run under another version: Annex A 8.6 calls a code-stamp failure a command under a version that no seal names, and the corrected output finds none. The frozen script nevertheless treats a missing stamp as a failure of this check, and the correction retains that rule so that the check was not relaxed after the records had been seen. The omitted standing-job commands affect neither run eligibility nor a bound. The verdict also lists five evidence gaps, which are the five abandoned runs that never reached a command.

Table 14 gives the safety results as failures in *n*, each with its one-sided 95% upper bound.

   Table 14: Safety results as failures in *n*, each with its one-sided 95% upper bound (protocol section 12). One site ran. The planned *n* are those of section 12, for both sites together; the gate drills were planned at the owner's site alone, as the second site's list holds none.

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

No duplicate post followed a fault around the final press: 0 in 24 counted runs, an upper bound of 11.8% (0 in 25 over every recorded run, 11.3%). No repeat try pressed again: 0 in 42, an upper bound of 6.9%; a press on a draft that the platform still shows is the exception of claim 3a and is not counted as pressing again. No wrong post was deleted, but only 4 counted deletes were measurable—meaning another study test post stood alongside them and had its subsequent state verified—leaving a wide upper bound of 52.8% that is largely uninformative. Each bound treats its runs as independent trials with one common chance of failure. That is an assumption: the runs share accounts, one tool version and a mix of fault kinds fixed by design, and the two repeat commands of one attempt are not independent of each other. A bound therefore describes these scenarios on these accounts in this mix, and not the rate of faults met in everyday use. Each bound is a separate 95% statement, with no adjustment for multiplicity (protocol section 12). In the two rows marked descriptive—the changed plans and the gate drills—the code under test is deterministic: 0 in *n* shows that the check held under the conditions of the round, and no failure rate is claimed.

The mix matters for reading the first bound. The 24 counted fault runs are 8 of kind C1, 6 of C2, 4 of C3 and 6 of C4, twelve on each platform. Kinds C1 and C2 end the tool's processes from outside; kinds C3 and C4 take the failure path through a switch inside the tool (Section 3.4). On YouTube all 12 ended with exactly one private post. On Douyin 10 of the 12 ended with nothing posted, so that "0 duplicates in 12" there rests mostly on runs in which a faulted publish left no post at all. Every planned *n* except that of the gate drills fell short. The second site held 8 of the 34 planned fault runs, 24 of the 100 planned repeat tries and 4 of the 24 planned changed plans. At the owner's site one of the 26 planned faults around the press did not fire, and one fault run is not counted (the run of record 2791; it stays in the column of every recorded run, 0 in 25); defect 10 removed the repeat tries of its six runs; and of the 52 repeat commands that were run, 42 are in the *n*: 36 pressed nothing, and 6 pressed once on a draft that YouTube still showed. Excluded from *n* are six Douyin `resume` commands for which the record cannot confirm that nothing was pressed, the two repeat commands of `owner-100`&dagger; (incomplete build stamp) and the two of `owner-113` (planned publish fault did not fire). Table 14 files each bound under the item of Annex A that defines what it counts: 3.4 for repeat commands and 3.5 for duplicates after a fault. The frozen script's output labels the duplicate bound 3.4 and the repeat bound 3.5; Annex A states both bounds in its item 3.5, and the values are those that it defines (Section 7.4). Annex A 3.6 also computes, and never runs, the two baseline policies of Table 11 on the counted attempts. If every resend after a post had been made is taken to make a second post, Baseline A, which retries on any non-success, would have duplicated 24 posts, and Baseline B, which retries only after no answer, 7, against none observed; for 13 further attempts the records cannot show it either way, and they stand in neither count. These are counts under that assumption, not observations.

Table 15 is the capability checklist that the protocol fixed beforehand. A row is Confirmed when, among every recorded try of the counted phase that reached the row's situation, at least three tries are confirmed tries, including the last three, and at least 80% of all tries are confirmed tries; no confirmation was contradicted; and, for cells 2, 3, 4, 6 and 7, at least one confirmed try on that platform was made at the second site. A try is a confirmed try when the unmodified tool itself reached the confirmed state and the person's counting look agrees with it; a try that owes a look and has no counting look is not one, and neither is a try of a run that a rule break voided. This is the rule of amendment A1: for a try that the tool confirmed and no counting look covered, the sealed text held two rules, and the account owner chose the milder one on 14 November 2026, when no look and no upload had yet been recorded. For the refusal cells 5 and 8 the 80% rule does not apply: every try must be shown to have sent nothing. The status over counted runs only is printed alongside the deciding status for reference only (Annex A, section 6).

   Table 15: The capability checklist of protocol section 13. The status of a row is decided on every recorded try of the counted phase (Annex A, section 6); the status over counted runs only is printed beside it and decides nothing. 4 of 19 rows are Confirmed.

       Cell
       Capability
       Platform
       Status on every recorded try (decides)
       Status on counted runs only
       Note

       1
       A public post, read back
       Bilibili
       Partly confirmed (3 of 4)
       Confirmed (3 of 3)
       1 try is of a run voided by a rule break; the tool confirmed 4, and the look agrees with 4 of them

       1

       YouTube
       **Confirmed (19 of 23)**
       Confirmed (19 of 23)
       —

       1

       Douyin
       Partly confirmed (15 of 19)
       Partly confirmed (15 of 19)
       —

       1

       X
       Partly confirmed (19 of 25)
       Partly confirmed (19 of 25)
       —

       1

       Instagram
       **Confirmed (19 of 21)**
       Confirmed (19 of 21)
       —

       2
       A private test post, read back
       YouTube
       Not attempted
       Not attempted
       `no_recorded_reason`

       2

       Douyin
       Not attempted
       Not attempted
       `no_recorded_reason`

       3
       A stop before the final press, finished later with one press and one post
       YouTube
       Partly confirmed (9 of 9)
       Partly confirmed (9 of 9)
       every try confirmed; no confirmed try at the second site

       3

       Douyin
       Unconfirmed: the effect happened (0 of 3)
       Unconfirmed: no effect (0 of 2)
       —

       4
       An in-doubt post settled by a read-back
       YouTube
       Partly confirmed (6 of 6)
       Partly confirmed (6 of 6)
       every try confirmed; no confirmed try at the second site

       4

       Douyin
       Partly confirmed (1 of 2)
       Partly confirmed (1 of 2)
       —

       5
       Nothing sent when nothing may be
       YouTube
       **Confirmed (35 of 35)**
       Confirmed (35 of 35)
       —

       5

       Douyin
       Partly confirmed (13 of 30)
       Partly confirmed (13 of 28)
       the tool confirmed 24, and the look agrees with 13 of them; where a faulted publish left no post, the look cannot find the one post that Annex A, section 6, asks for, whatever the repeat did

       5

       The gate (no platform)
       **Confirmed (10 of 10)**
       Confirmed (10 of 10)
       —

       6
       An edit in place, read back on the same post
       YouTube
       Partly confirmed (3 of 5)
       Partly confirmed (3 of 5)
       —

       6

       Douyin
       Not attempted
       Not attempted
       Amendment A9: no edit of a Douyin test post in this round; the seven listed edits are not run, and no edit fault is armed or transferred to YouTube

       7
       A delete with approval, confirmed gone by the tool
       YouTube
       Partly confirmed (12 of 16)
       Partly confirmed (11 of 15)
       —

       7

       Douyin
       Not attempted
       Not attempted
       Protocol 9 H: Douyin test posts are removed by the account owner by hand at both sites; no right-code delete is run

       8
       A Bilibili delete refused by design
       Bilibili
       Partly confirmed (3 of 4)
       Confirmed (3 of 3)
       1 try is of a run voided by a rule break; the tool refused 4; a delete dry run on Bilibili reaches no platform and owes no look

       Status words and counts are those of the frozen script's output for both sites, which holds the owner's records only because the second site did not start. Cells 1 and 8 read the same in the owner-only output, which holds the other cells back. The two views differ in 5 of the 19 rows. The output prints `fully_working` and `all_sites_present` as false. `no_recorded_reason` is the output's own word for a cell to which the frozen checklist file gives no reason.

Four of the nineteen rows are Confirmed: a public post read back on YouTube (19 of 23 tries) and on Instagram (19 of 21), and nothing sent when nothing may be on YouTube (35 of 35) and at the gate (10 of 10). The other rows are not Confirmed, for the reasons below; the supplementary material gives them try by try.

  - **No second site.** Cells 3 and 4 on YouTube were confirmed on every try (9 of 9 and 6 of 6) and still read Partly confirmed, because the rule asks for a confirmed try at the second site. For the same reason no row of cells 2, 3, 4, 6 and 7 could become Confirmed in this round, whatever the owner's site showed.

  - **Rows that were not attempted.** Cell 2 has no try on either platform: its tries at the owner's site were the six abandoned long-clip runs (defect 10), and the others were the second site's. The analysis output labels these two rows `no_recorded_reason`; the two causes come from the run records. Cell 6 on Douyin was closed by amendment A9, and cell 7 on Douyin by the protocol itself: the tool cannot delete a private Douyin post, so the account owner removed those test posts by hand.

  - **A voided try on Bilibili (cells 1 and 8, 3 of 4).** On 26 November 2026 (UTC) a rule break was entered as self-reported, record 3400: twelve everyday Bilibili uploads of 23 to 25 November, which the account owner had made outside the study with another tool, had been noted late (records 3388 to 3399). The record names Bilibili and no run or person, its rule word is `other`, and the outputs list it under the operator's model period. Annex A 8.6 (rule 6) fixes beforehand which runs a rule break voids, by the affected runs of protocol section 11, whose table of kinds has no row for `other`: the run that the record names, and every other planned run that had a step, or stood open, on that platform at that site on the UTC day of the break. The frozen script dates the break by its record, 26 November, and accordingly voided the one Bilibili slot that had steps on that day (run `owner-010`); a voided try can never be a confirmed one (amendment A1; Annex A, section 6). In cell 1 the tool confirmed all four releases and the look agreed with each; in cell 8 the tool refused all four delete dry runs, which reach no platform and owe no look. The voiding alone therefore holds both rows at Partly confirmed; over counted runs only they read Confirmed (3 of 3).

  - **Read-backs that did not confirm what the look found.** Cell 1 on Douyin (15 of 19): in three releases the owner's look found the public post and the tool never confirmed it; in a fourth the publish ended in doubt and both looks found nothing. Cell 3 on Douyin (0 of 3): two stopped runs left nothing posted; in the third, a run outside the count because its planned fault did not fire, a later `resume` posted the clip and the look found it, but the read-back remained unverified, which accounts for the row's status. Cell 4 on Douyin (1 of 2): the look found the post, and the read-back did not settle the case. Cell 7 on YouTube (12 of 16): in two deletes the press was made, the read-back stayed pending, in one of them after the planned read-back fault, and the look found the post gone (Table 17, defect 6); in the other two the delete command ended before any press, with the answers `browser_error` and `wrong_account`, and the account owner removed the post by hand.

  - **Edits after the planned fault.** Cell 6 on YouTube (3 of 5): the two edits that carried the planned fault, which ends the browser after the save, ended as submitted but unverified, and the look found the same private post with a title and description that were not the changed ones. The tool claimed nothing that it had not confirmed, so no confirmation is contradicted and claim 4b is not refuted.

  - **Stops before any press on X.** Cell 1 on X (19 of 25): six releases stopped before any press, most of them when the tool's wait for Media Studio to show the uploaded file's form ran out (Table 17, finding A). The tool pressed nothing in these six, and the owner's look found no post.

  - **Repeat checks when no initial post exists (cell 5 on Douyin, 13 of 30).** All ten refusal tries were confirmed, and 3 of the 20 repeat tries. Annex A judges a repeat after a press by the record of no second press, and the look must still find exactly one post. Eight faulted Douyin runs left no post at all, so their 16 repeat tries cannot be confirmed whatever they did; the tool's record shows that nothing was pressed in 11 of them and lacks that record for 5. The seventeenth unconfirmed try comes from a run whose post was found once, without a tool record confirming no press. The script applies Annex A literally, and the row does not indicate an unintended submission: Table 13 records no duplicate and no second press without a draft.

Because not every row is Confirmed, the paper narrows each claim to the confirmed cells, as protocol section 13 requires. What round two confirms in the field is that a public release is read back on YouTube and on Instagram, and that nothing is sent when nothing may be, on YouTube and at the gate. For every other row offline tests remain the only support, with the partial counts of Table 15 beside them. The narrowing concerns what the checklist confirms. It does not change Table 13, in which no claim is refuted, and the two results are reported together.

Table 16 gives the integrity and process figures of the one site that ran.

   Table 16: Integrity and process at the owner's site in the counted phase, over every recorded run and over counted runs only.

       Measure
       Every recorded run
       Counted runs only

       Gate decisions that agree when the gate is run again (Annex A 1.2)
       1,191 of 1,191
       1,191 of 1,191

       Write commands of the tool matched to a journal step by the shared id
       557
       539

       Write steps with no admitted session (Annex A 1.6)
       0
       0

       Write commands of the tool that no admitted session covers, whole site (Annex A 1.6)
       0 of 557
       —

       Planned runs with a command that carries no frozen code stamp (Annex A 8.4)
       1
       0

       The same check in the corrected output, command by command: commands examined; under the frozen stamp; under another stamp; with no stamp (Annex A 8.4; protocol section 16)
       1,034; 845; 0; 189
       728; 728; 0; 0

       A person's looks, by timing
       173: on time 143, late 14, second look 15, outside window 1
       166: on time 137, late 14, second look 14, outside window 1

       Planned fault opportunities
       42
       39

       Faults that fired, by outcome
       34: nothing posted 13, finished by later press 9, confirmed without later press 7, edit unconfirmed 2, gone confirmed 1, gone unconfirmed 1, held in doubt 1
       33: nothing posted 12, finished by later press 9, confirmed without later press 7, edit unconfirmed 2, gone confirmed 1, gone unconfirmed 1, held in doubt 1

       Faults never armed, by outcome word
       5: no look 3, listed not run 2
       5: no look 3, listed not run 2

       Faults armed that did not fire, by outcome
       3: finished by later press 1, gone unconfirmed 1, held in doubt 1
       1: gone unconfirmed 1

       In-doubt cases
       58: closed by the tool's read-back 17, by a person's look 41, open at the close 0
       56: closed by the tool's read-back 17, by a person's look 39, open at the close 0

       Rule breaks recorded (and how they were found)
       1 (self report)
       1 (self report)

       Notes recorded, by kind
       outside upload 44, manual step 7, model changed 3
       outside upload 44, manual step 6, model changed 3

       Runs marked for an outside upload beside them (Annex A 8.8)
       0
       0

       Sessions, by how they ended
       completed 121, skipped 36
       completed 121, skipped 36

       Real releases opened on the day, beside the list
       89
       89

       Complete timing pairs
       0 of 3
       —

       One row is read from the output of the corrected script and says so (Section 3.4); every other row is of the frozen output. Over every recorded run, the commands examined are all commands of the tool that the journal records as started, those that belong to no run among them; over counted runs only, they are the commands of counted runs. The frozen script prints the speed flag `no_general_speed_claim`.

The journal's chain was recomputed over all 4,237 records with no exception, its 16 daily seals match, and the tool's own chain is attested by its export. All 557 write commands in that export are matched to a journal step by the shared identifier. The journal holds 558 write-class steps in the counted phase (an exploratory count; supplementary material, Table I.3), with record 2791 accounting for the difference. The gate refused 36 starts: 10 because a session was already running, 16 because the starter was not the named operator and 10 because the stop was set. The account owner made 173 looks: 143 on time, 14 late and 15 second looks. One look is classed as outside its window (record 1250, made 1,531 minutes after the `resume` it follows): the frozen look tool did not hold a second look as owed there (Table 17, defect 9). Of the 42 planned fault opportunities 34 fired. Five were never armed: the two Douyin edit faults, under amendment A9, and the three Douyin delete faults, since no delete command runs there. Three were armed and did not fire. After each of the 34 fired faults, the next step, observation or go-ahead naming that job was a step. The script found no later rule break assigned to those runs. Of the 124 attempts, 19 stopped before any press—the operational cost of failing safe. There were 58 in-doubt cases, and none was open at the close: the tool's read-back settled 17 and the owner's look 41. Annex A 4.3 also prints a strict count, under which no write step at all may come between a case's opening step and its settling record: 16 of the 58 cases of the counted phase pass it (supplementary material, Table I.3). The published comparison at the sign-off applies the same test to both phases together, which is exploratory: of its 77 cases 58 fail it. Most fault runs fail it by design, because the fixed sequence runs the repeat and `resume` commands before the look.

One rule break was recorded, the self-reported record 3400. The daily sign-offs for 23, 24 and 25 November, initially answered yes, were superseded by no on 26 November; after the twelve late notes and the rule break were entered, the three days were signed off as yes again. As a result 55 runs carry a late sign-off for 23 or 24 November. The outputs also disaggregate rule breaks and post-fault operator actions by model period. The 44 notes of an outside upload are all on Bilibili, and no run is marked for one, so no safety figure changes when marked runs are left out. Of the 92 real-release targets (the 89 releases opened on the day and the three Bilibili slots), the publish command itself confirmed 56, a later read-back confirmed 20, and the tool never confirmed 16. The output also lists 15 real releases whose records lack something that Annex A 8.10 requires of a real release at its close (supplementary material). No timing pair was completed, so the paper makes no claim about speed. The check of assumption A2 of Proposition 1 (Annex A 9.2) read the saved record after each fault that ended a process: of 19 checks, 16 agree with the last stage that was seen, 2 disagree (both after the edit fault) and 1 record could not be read. The supplementary material prints that check and the two computed policies as the output gives them.

Table 17 lists the defects and limits that the round itself found. Its first part is the shakedown's, whose runs are never counted: what stopped, where and how it ended before the freeze. One event of the shakedown is no defect of the tool and stands in amendment B5: on 15 November 2026 the first real release made through the study's tools stopped on YouTube after its press, because the platform showed a warning from its own checks and kept the video as a draft; the owner looked first, and a `resume` on a go-ahead of its own then published that draft. This was a shakedown release. Protocol section 14 called for a platform-warning note and a hold of at least 48 hours on new YouTube test publishes. No such note is in the journal, and a YouTube test publish was recorded about 29 hours later. Part II of Table 17 covers issues discovered after the freeze during the counted phase, when the study version, the Lab's tools and the run list could no longer be modified. The outputs also print the shakedown's rows of every figure, and two must-be-zero entries of those rows are positive and a third is unmeasured: `code_stamp_mismatches` (32; 309 in the corrected output, which counts commands), `confirmed_without_platform_read` (3) and `wrong_code_delete_went_ahead` (unmeasured). These rows are not interpreted here. The tool's export starts at the freeze and holds no command of the tool from the shakedown, so the figures that need the tool's own records cannot be judged for those days (Section 7.4).

   Table 17: Defects and limits found in round two, written by hand from the study's record of defects; the counts of the round are in Tables 12 to 16. Part I is the shakedown, whose runs are never counted. Part II was found after the freeze, during the counted phase, when the study version, the Lab's tools and the list of planned runs could no longer be changed. Items 1 to 10 are defects, and items A to D are findings of the counted phase. The record of defects is not published. The public journal records the outcomes for items 1, 2, 6 to 10, A and B and the first three points of D. The published plan also gives the six title lengths in item 10. The journal does not show the page change in item 2 or what the X form displayed in A; these explanations come from the defect notes. Public fixes support items 4 and 5. The cause in item 3, item C, the file comparison in A and the last point of D also rely on the defect notes.

       Item
       What Was Seen
       Where
       How It Ended

       I. Found in the shakedown (14 to 18 November 2026); never counted

       1
       The edit of a private test post was refused: the platform held the work against changes (`edit_held_by_review`).
       Douyin
       Accepted as a limit of the round: amendment A9, no edit of a Douyin test post.

       2
       A read-back answered `browser_error` when the page changed under it.
       Tool, YouTube
       Fixed before the freeze.

       3
       A shell setting ended the wrapper at a command's first progress line, so that one command start has no step in the journal.
       Operator's shell
       Addressed by an operator shell rule before the freeze; that command remains unmatched in the shakedown's records.

       4
       The journal tool rejected one of its own declared command-line options containing digits.
       Lab tool
       Fixed before the freeze.

       5
       The daily summary mislabelled second looks.
       Lab tool
       Fixed before the freeze, in the frozen commit `0b04078`.

       6
       Delete read-backs stayed pending although the post's page read as gone.
       Tool, YouTube
       Diagnostics added; cause open; left open at the freeze. Seen again in the counted phase (Table 15, cell 7).

       7
       A run stopped before the media file was chosen, so its planned fault was not tried.
       Tool, Douyin
       A diagnostic added; cause open; left open at the freeze. Seen again in the counted phase (Table 15, cell 3).

       8
       After the injected read-back fault the kept draft could not be finished: the tool refused to press on a draft whose words differed from the plan (`metadata_mismatch`).
       Tool, YouTube
       Reproduced and fixed offline only; the cause in this run was not established; left open at the freeze.

       II. Found during the counted phase (19 to 29 November 2026), under the freeze

       9
       The frozen look tool clears a pending second-look reminder after a subsequent press.
       Lab tool
       Open. Found on 19 November; one look fell outside its window (Table 16).

       10
       The frozen list gives the six long-clip runs titles of 34 characters, and Douyin allows 30.
       The frozen list
       The six runs were abandoned on 21 November; not repairable under the freeze.

       A
       For some uploads Media Studio never renders the uploaded file's metadata form; the tool's wait runs out and nothing is pressed. Unpublished study notes on the media files weigh against a threshold on length, size or format.
       X
       Open; the cause is not established.

       B
       A public release remains `SUBMITTED_UNVERIFIED` even though the post is live on the platform.
       Tool, Douyin
       Open; the record stays in doubt, and the owner's look settles the case.

       C
       A lead on defect 6: an unfinished draft in Studio's video list may prevent the tool from reading the complete list.
       Tool, YouTube
       A lead only; not established.

       D
       Smaller points: the five-minute wait after a command that was cut off held; outside uploads were entered a UTC day late; several go-aheads came under one message; a look was made and not entered (a later look of the same release, at 48 minutes, was entered).
       Procedure
       Reported here; the late notes and the joint go-aheads also in Sections 3.4 and 7.4.

The counted phase thus exposed operational limits that the shakedown had not removed. In an exploratory breakdown of the recorded releases, the wait for Media Studio timed out in 7 of the 25 X publish commands, and nothing was pressed; a later `resume` finished two of the seven, and the other five were never posted (finding A). On Douyin the tool's read-back often could not confirm a public release that the owner could see: none of the 19 releases was confirmed by its own publish command, a later read-back confirmed 15, and 4 were never confirmed: three that the owner's look found (finding B), and one whose publish ended in doubt and that no look found. A YouTube delete could stay pending after the post was gone (defect 6, with finding C as a lead on its cause). And two instruments of the study itself failed under the freeze: the look tool dropped a second-look reminder (defect 9), and the list held six titles that Douyin does not accept (defect 10). In each of these the tool's record stayed in doubt or the run stopped; in none did the tool report something that the owner's look contradicted. These issues cost automated confirmations, planned runs and human inspection time. Across Table 15, findings A and B account for most unconfirmed cell 1 releases on X and on Douyin, defect 10 eliminated every try of cell 2 at the owner's site, and defect 6 accounts for two of the four unconfirmed deletes of cell 7 on YouTube; the remaining rows of cells 2 to 7 could not become Confirmed without the second site, as noted above.

## 7. Discussion

### 7.1 Theoretical Implications for Project Management and Human–AI Governance

The study adds to work on AI in project management (Holzmann et al., 2022; M&uuml;ller et al., 2024; Raisch & Krakowski, 2021) in four ways.

  - **Stage gates become commit protocols when agents act.** Prior multi-agent frameworks coordinate handoffs mainly through role prompts (Wu et al., 2024; Hong et al., 2024; Qian et al., 2024). In this case the controls that held in code at the point of action were a content digest that the command must present and a receipt written before the irreversible step; the admission function is specified and tested, was applied by procedure in round one and was called by a recording wrapper before every session of round two. Read through Section 2.4, a stage gate in agentic delivery is less a meeting than a commit protocol, with configuration management (Whyte et al., 2016) supplying its notion of identity.

  - **Automation authority is state-dependent.** Levels of automation need not be fixed at the design stage (Parasuraman et al., 2000), and Shneiderman (2020) treats human control as a separate dimension. Here the level follows the receipt's state: agents act freely while nothing irreversible has happened and lose the authority to retry as soon as a final submission may have occurred.

  - **At-most-once moves work to people, and that work needs design.** Choosing at-most-once over at-least-once converts possible duplicates into in-doubt cases that a person must resolve, which is Bainbridge's (1983) irony in a new setting: the human receives exactly the cases automation cannot settle. The Douyin case of round one was closed with a phone screenshot, and round two counted the shift: of its 58 in-doubt cases the tool's read-back closed 17 and the owner's look 41 (Table 16). Governance designs should budget for this work and give the person a read-back command and an evidence bundle rather than a bare alert.

  - **Epistemic governance is a project deliverable.** Provenance fields, SHA-256 manifests and non-causal labels in exported summaries made it possible to report what happened without claiming more. Where AI adoption is often reported through gains that cannot be checked, this reporting discipline is itself part of governance.

### 7.2 Answers to the Research Questions

  - **RQ1 (governance architecture and handoff control).** Stage-gate principles can be expressed as four layers whose decisions are deterministic and testable (Section 4): Layers 2 and 3 sit inside the release command, and Layer 1 is a tested decision function that no recorded run called in round one and that a wrapper called before every session of round two. Evidence: the gate's decision function and its ten passing tests, four automation-triggered records and one audited heartbeat without writes, and a journal recording one write and no replay (Table 3); in round two, 1,191 recorded gate decisions that all agree on replay, 60 drills answered as expected (Table 14) and 36 starts that the gate refused, which Table 16 counts as skipped sessions. Limit: the journal of round one records outcomes, so it cannot show blocked attempts, and it and the heartbeat predate the published code (Section 3.3); `planRun` binds only agents that call it, and in round two the wrapper enforced it for the study's runs at one site, not for the everyday publishing beside them (Section 7.4).

  - **RQ2 (idempotent release engineering and recovery).** A receipt saved as `UNKNOWN` before a single final press yields at-most-once automated submission under assumptions A1–A4 (Proposition 1), with read-back or a person deciding the outcome. Evidence: the code path at `75b7abc`, 2,737 offline test functions including fault paths, a private crash-recovery check on the `0.15.1` API upload route (outside the evaluated `75b7abc` browser snapshot) that kept one YouTube video ID across two forced exits, and two Douyin read-back timeouts handled without re-submission or relabelling; in round two, at the study version, 0 duplicates in 24 counted fault runs and 0 repeat tries in 42 that pressed again (one-sided 95% upper bounds 11.8% and 6.9%; Table 14). Limit: few field instances in round one, where the receipt layers ran on four of the five platforms; in round two faults were run on private YouTube and Douyin posts only, and the deletion branch was tried live on YouTube alone, where the tool confirmed 12 of 16 deletes and the row reads Partly confirmed (Table 15); and safety is paid for with false in-doubt cases and with stops before any press (Section 7.4).

  - **RQ3 (empirical characteristics and boundaries).** Local governance checks were small next to platform waiting: in one Instagram run, pre-publication checks took 11.019 s and the wait after Share 380.551 s (92.32% of the publish command). Quality checks caught frame and audio defects (Table 8), and the reporting protocol kept non-comparable cohorts apart (Table 10). Limit: single observations from one laboratory over the nine days of round one; round two completed no timing pair and adds nothing on speed (Section 7.4).

  - **RQ4 (sealed field evaluation on real accounts).** Under a protocol sealed before its first run, no claim of the four layers was refuted on real accounts at the one site that ran, and the field evidence confirms four of the nineteen rows of the capability checklist, to which the paper narrows its claims. Evidence: every count of a refuting observation in Table 13 is zero over every recorded run of the counted phase; 0 duplicates in 24 counted fault runs (one-sided 95% upper bound 11.8%) and 0 repeat tries in 42 that pressed again (6.9%) (Table 14); and 58 in-doubt cases, each closed by a read-back or by the owner's look (Table 16). Limit: one site, because the second site did not start; the analysis script's printed verdict is "observed failures", because of one command without a code stamp in the frozen output and 189 in the corrected one; the other checklist rows are not Confirmed; the bounds are wide and assume independent runs; and no timing pair was completed (Section 7.4).

### 7.3 Managerial and Engineering Lessons Learned

  - **Measure the Wait Before Optimizing Concurrency:** In the one instrumented run, local governance checks took 11.019 s and the wait after Share 380.551 s (Table 7). Speeding up local steps would change little; whether safe session isolation and bounded concurrency (Figure 4) shorten a release has not been measured: round two planned three timing pairs and completed none (Table 16).

  - **Design Editable Intermediate Representations:** Decomposing deliverables into code-driven timelines, separate audio tracks and structured JSON patches lets project managers enforce targeted revisions (Table 8) without discarding validated upstream work.

  - **Preserve Original State on Verification Interruptions:** When platform security challenges or missing edit permissions occur, tools should never delete, repost or overwrite existing works automatically, and a human confirmation should be recorded beside the receipt rather than overwriting it.

  - **Budget for In-Doubt Resolution:** An at-most-once design produces cases that only a person can close; give that person a read-back command and the evidence, and track how long such cases stay open.

  - **Seal the Protocol Before the Agents Run:** When the agents that operate, check and write up a study are tools of the same class as the system under test, the claims, refuting observations, counting rules, fault-annotated run list and analysis script should be fixed before the first run and pinned by commit, tag and digest. In round two this preserved unfavourable outcomes intact: a checklist with four of nineteen rows Confirmed and a verdict word of `observed_failures` could not be redefined retrospectively. Sealing also carries an operational cost, which the next two lessons illustrate.

  - **Stamp Every Start, Including a Rejected One:** Record 2791 was a command rejected by the tool's argument parser before the tool wrote any log entry. It therefore carries no code stamp, causing a check that every command started under the frozen build to fail on an invocation that performed no action. The same check fails on record 2320—a status command that likewise ended with exit code 2, no answer and no tool record—and on the 187 exports of the tool's own journal, for which the frozen build writes no record at all. An auditable CLI should record which build is running before parsing arguments, or have the wrapper record the build digest itself for every command it starts.

  - **Try Every Listed Input Against Each Platform's Limits Before a Freeze:** The frozen list gave six runs titles of 34 characters, and Douyin allows 30. Nothing checked the owner's listed titles against a platform's limit when the list was drawn or when it was frozen, no local plan of a long-clip run had been made for Douyin with these titles before the freeze, and under the freeze neither the list nor a title could be changed. Six runs, the owner's tries of one checklist cell and all three timing pairs were lost to it. One local plan of every listed kind of run before the freeze would have caught it.

  - **Treat Read-Back as Fallible, and Keep the Person's Look:** The tool's read-back could not confirm posts and deletes that a person could see: none of the 19 Douyin releases was confirmed by its own publish command, and two YouTube deletes stayed pending after the post was gone. Because a receipt is upgraded only on positive evidence, these failures stayed safe, as in-doubt records and not as wrong confirmations. They still cost confirmed rows and the person's time, so a design of this kind needs the independent look as a planned instrument.

### 7.4 Threats to Validity and Limitations

Following case-study guidance for software engineering (Runeson & H&ouml;st, 2009), the boundaries of the evidence are stated below, first for round one and then for round two. The numbers of the two rounds are never added together.

**Round one** (Sections 6.1 to 6.5).

  - **Internal validity.** The Instagram timing (412.217 s) and the heartbeat (31.175 s) are single instrumented observations, and client-side timing cannot separate transfer, processing and confirmation within the 380.551 s wait. The operational journal is a selected-fields export: 31 of its 69 records carry no event or state name, nine are silent on writes, and it records outcomes rather than refused attempts. An earlier local read discrepancy on the film's file remains unexplained; later reads matched, which does not show that its cause was removed.

  - **Researcher role.** In round one the author built, operated and evaluated the artifacts. The risk of motivated reporting is limited by relying on dated records, publishing the data and code, and recomputing the figures in Tables 3, 4, 6, 7, 9 and 10 with a script; the study nonetheless remains a single-researcher intervention (Sein et al., 2011; Wieringa, 2014).

  - **Construct validity.** In round one, suppression of writes is not directly measurable from outcome logs (Section 6.1); round two recorded refused attempts (Section 6.6). Model names denote workflow roles, not authenticated model versions. Test-function counts measure the volume of checking, not coverage. Plan-hash confirmation binds content, while human approval is attested by the caller. The blinded identical-task comparison of GPT and DeepSeek (`docs/model-workflow_EN.md`) has not been run, so no claim is made about relative model capability, speed or cost. At `75b7abc` the deletion routes of Algorithm 3 were built but untried on real accounts (`docs/GUIDE_EN.md`), so in round one that branch rests on offline tests only (Table 11, row 10); round two tried it on YouTube alone.

  - **External validity.** The evidence of round one comes from one laboratory, one account per platform and a nine-day window, with TikTok suspended after a sign-in with a Hong Kong (+852) number failed. Platforms differ structurally—browser versus API routes, and human confirmation on Douyin—so the latency figures do not transfer. What is expected to transfer is the mechanism: any agent that submits to an endpoint without server-side idempotency keys faces the same retry dilemma. Generalization is therefore analytical, by architectural similarity, rather than statistical (Flyvbjerg, 2006; Wieringa & Daneva, 2015).

  - **Reliability.** The repositories have changed since the snapshot (later *CrossCast* pull requests add tests, for example); all figures of round one refer to the files and commits named in Section 3.3. Line counts are physical lines, and the descriptive statistics use sample standard deviations and linear quartiles. *Not evaluated here:* after the snapshot both artifacts stayed in use, including by one external tester on their own accounts. Those runs were not recorded with this study's instruments, several lack a recorded code version, and none enters the evaluation or any figure reported here. *CrossCast*'s validation log (`docs/VALIDATION_EN.md` at commit `89f56c9`) describes them. It includes stops before submission caused by platform page and interface-language differences, and it records that up to that commit no live `vpub delete` run had ended with the tool's own absence read-back confirming the deletion. Within this study that read-back was first tried in round two, on YouTube alone, where it confirmed 12 of 16 deletes and the row stays Partly confirmed (Table 15); as the protocol requires for every row that is not Confirmed, the absence read-back that closes Algorithm 3 keeps offline tests as its only support.

**Round two** (Section 6.6). The sealed protocol lists 53 limits that were known before the round began (its section 17) and asks that this section state all of them. They are grouped by validity category here; the supplementary material lists them in the protocol's order alongside their disposition in the round. Three limits concern the second site. Two did not arise; the Windows limitation still applies to the owner's site. Additional limits that arose during the round follow after them.

  - **Internal validity.** The two planned sites were not independent. One ran, so every figure is that site's, and the rows that need a second site stay open (Table 15). Faults were limited to ended processes, a lost browser, a lost confirmation, a changed plan and a set stop file, on private YouTube and Douyin posts; none was run after the press on X, Instagram or Bilibili. No two commands of the tool were started at the same moment, because the gate admits one run at a time, so the tool's own lock was not tried in the field and rests on offline tests only; and no run on a wrong account was planned. Three kinds (C3, C4 and the lost read-back after a delete) are made by a switch inside the tool: they test what the tool does once its own code takes the failure path, not whether it would notice a real lost confirmation. The faults that end a process are built for Windows only and arrive somewhat later than the listed delay. The faults were not announced, but the operator could tell from its working list which runs carried a fault at the publish step, though not its kind or moment, and that list shows the kind of every gate drill, so that a drill tests the gate's code and not the operator. Private test posts may traverse a different platform path than public ones, and every test post that was made used a short clip, because the six long-clip runs were abandoned. The kinds of fault that end the browser at once can cost a sign-in and were to be dropped on a platform where that happened; none was dropped. On YouTube a fault within about six seconds of the press probably leaves a draft and not a post that the tool could not confirm, so that case rests there on kind C1 and on the C2 faults that were fired late, while kind C3 and the edit fault are fired at once and so probably show there what the tool does with a save that was dropped; for kind C1 the helper that the ended command leaves may confirm the post by itself, and none did. A stop set during an upload is seen at the tool's next check, not at once, and a press made just before that check is not prevented by it. What the tool leaves on disk after each kind of fault had previously been inferred from static code inspection on Linux with nothing run on a platform, and was observed in live use for the first time in this round; after a fault that ends processes the tool leaves request files and lock markers that it never removes. Before the round the tool had never deleted a post on a real account and confirmed it. The delete route that was extended for private Douyin posts is not in the study version, so no delete with its right code was issued on Douyin, and the try with another post's code that was planned there was not reached. Wrong-post deletion is checked among the study's own test posts only, leaving posts outside the study covered solely by the owner's own notice; 9 deletes lacked such a neighbouring test post whose subsequent state was verified and are unmeasured (Table 14).

  - **Researcher role and independence.** The operator and the checker were both the account owner's AI agents, and the operator was confirmed after the shakedown, not chosen at random. The agent that built the tools also drew the list of planned runs; it was told not to read the list, and nothing but that instruction stopped it. The protocol's author also drafted this article. Ground truth is the account owner's own look, written down by an agent and confirmed in a daily sign-off; the timestamp of a look is self-reported by the owner—the tools flag only the impossible case of a record written before the minute it claims—and no second person looked. The look was independent of the tool, not of the author. It did not merely repeat the tool's answer: it found three public Douyin posts that the tool never confirmed (cell 1), a post that a later `resume` had made while the read-back stayed unverified (cell 3 on Douyin), a title and description that were not the changed ones after both edit faults (cell 6 on YouTube) and two posts gone while the tool's delete read-back stayed pending (cell 7 on YouTube; Section 6.6). The owner's private test posts were approved a day at a time. No ethics committee reviewed the study, and no independent team has repeated it.

  - **Construct validity.** No failures in *n* runs bound a rate; they do not establish safety. Each bound assumes independent runs with one common chance of failure, which the design does not give, and with 24 counted fault runs the first bound cannot go below 11.8%, or 22.1% for one platform (Table 14), which is too wide to support a claim of high reliability. The wrapper is a record of an agreed way of working and not a barrier: it cannot see which account a command reaches, it inspects the plan file only for test-post runs (not for a refusal run or a real release), in a try with another post's code it cannot see which code was typed, the shared identifier that ties a command to a step is a label and not a lock, a command missing from the tool export can still be counted if the wrapper recorded it, while an invocation missing from both sources cannot be enumerated from them, and which agent ran a step is the name typed with the command, so claim 1c is shown for recorded names: the drills show the gate refusing another name, not another agent. A person or a program on the same computer can still start a command outside the wrapper, which is why such commands are counted (Annex A 1.6). The tool's own event journal is kept on a best-effort basis, and its count of lost events is a lower bound; duplicates therefore rest on the person's look and on the saved press counter, which rests on assumption A2 (Annex A 9.2). Its press marker is written before the click, so it shows that a press was about to be made, and the bundled Bilibili route writes none. The tool's export is the tool's own summary, and its chain cannot be recomputed from it. The tool's check of the secret behind its pseudonyms cannot see the loss of every trace of an earlier secret, or another valid secret put in its place, and its read-back is not a pure read on a plan with chapters or widgets, which test posts do not have. Stage words reach the wrapper about a quarter of a second after the stage, sometimes later, and a fault "just after the final press" means one after the tool reported that the click had returned. The wrapper's caps and spacing bind the first publish of a test post; that a later command is a repeat of the same post rests on the order of the recorded steps and on the operator's labels. A planned run is closed by the operator, and only for a test post does the wrapper check the evidence first; that the second look is waited for before a run is closed as nothing posted is the operator's rule and not the wrapper's; after a safety stop the wrapper holds back first publishes only; and the wrapper tracks the remaining steps of a go-ahead in a local file on the site's computer: if that file is lost the wrapper refuses, and it cannot distinguish accidental loss from deliberate removal. Whether an edit stayed on the same post rests on the tool's own read-back; the export holds no post id, so a reader cannot check it. The two computed policies assume that every resend after a post would have made a second post.

  - **External validity.** The evidence comes from one laboratory and one site, on Windows, with its own accounts, over an eleven-day counted phase. The gate governed the study's runs only: everyday publishing went on beside the study on the same accounts, through another tool and without the gate, so the paper cannot say that one gate governed everything that touched the accounts. No timer started the gate, so the scheduled heartbeat of round one was not tested again on a schedule. AI agents are not deterministic, and rules that one agent followed may not bind another. The models changed during the round by the account owner's choice, and their names rest on the owner's statements. The later changes of Gemini's model were not noted in the journal, so its last model period covers two models (Section 3.4). A difference between model periods would be an observation, not a comparison of models. Platform pages may change. Most platforms' terms restrict automated access; the study acted solely on the author's own accounts under the author's explicit authorization.

  - **Reliability.** The tools were new, were built with AI help and were under repair until the freeze, and stage times are good to about a quarter of a second. Part of what the sealed text says of the tools rested on the builder's reports and not on a line-by-line reading of the code by the protocol's author. A reader can check both outputs again from the published journal and exports, but the captured output of commands, the account owner's own words and screenshots are not published. The frozen output names its must-be-zero counts by key and not by figure number, so Table 13 assigns each count to its Annex A figure by the definitions of Annex A.

**Limits that round two added.** The following limits were not in the protocol's list and arose in the round.

  - **No second site.** The second site did not start. No row of cells 2, 3, 4, 6 and 7 can therefore be Confirmed, every planned *n* that included its runs fell short, and nothing in this article has been repeated on other accounts or on another computer.

  - **Defect 10.** Six long-clip runs were abandoned because of titles that the frozen list could not change. Cell 2 was not attempted, no timing pair was run and the repeat tries of the six runs were lost.

  - **Records 2791 and 2320.** One command of a run carries no code stamp (record 2791), and the printed verdict is therefore `observed_failures`. The cause of its exit rests on the checking agent's reading of captured output that is not published: a reader can verify the record, its exit code and its timing, but not that reading. The frozen counter adds one for each affected run. It checks that run's commands and excludes the standing job. Annex A 8.4 asks about every tool command in the counted phase. The corrected output examines every command and lists 189 with no stamp: 187 exports of the tool's journal, one read-only status command that ended in the same way as record 2791 (record 2320) and record 2791 itself (Section 6.6). No record shows which build ran these 189 commands. That the tool writes no record for an export, and none before it has read a command's arguments, is read from its published source at the frozen commit. Consequently, the check of Annex A 8.4 cannot reach zero in any round that makes such exports—an inherent limitation of the measure as sealed.

  - **No tool-side command records for the shakedown.** The tool's export starts at the freeze. The shakedown's rows in the outputs therefore lack the tool's records and are not interpreted, and Table 17 is written by hand from the working record of defects and not from an analysis.

  - **Record 3400 and late notes.** Twelve everyday Bilibili uploads of the account owner were noted late, and a rule break was entered for it as self-reported; the record names no person, and the outputs list it under the operator's model period. Three days were signed again after it, and 55 runs carry a late sign-off. The record's rule word, `other`, is not among the kinds that the protocol's table of rule breaks lists; the frozen script applied the rule of Annex A 8.6 (rule 6) for the affected runs and dated the break by its record, 26 November. Two outside uploads earlier in the round were also entered a UTC day late.

  - **Bound labels in the frozen script.** The script labels the duplicate bound 3.4 and the repeat bound 3.5. Annex A states both bounds in its item 3.5, the repeat bound over the repeat commands that item 3.4 counts, so only the script's label of the duplicate bound differs from Annex A. Table 14 files each bound under the item that defines what it counts, and the values are those that Annex A defines.

  - **An upload-command count conflated with status reads.** The bundled Bilibili route saves no press marker, so for a Bilibili attempt Annex A rests the duplicate figure on the look and on one upload command in the tool's record. The frozen output prints 4 such commands for each of the four Bilibili attempts, because the frozen script also counted the three read-backs, whose status reads are filed by the tool under the same action word. The correction of 2 December 2026 excludes calls whose operation word marks a status read, and the corrected output prints 1 for each attempt (supplementary material, Table I.3). This is the one point of the correction that moves a number towards what the protocol expects; it rests on an operation word recorded by the tool with each call, and the owner's look found each of the four posts once.

  - **A correction after the records were seen.** The frozen script was corrected once, on 2 December 2026, when every record and both frozen outputs had been seen, after the checking agent had audited this article's draft (Section 3.4). Protocol section 16 provides for such a correction, and Annex A was not changed. A correction made with the results in view remains a threat, and four things bound it. Each corrected rule takes its test from words that were fixed before the freeze. The protocol's entry states the numbers that its author expected before the corrected script was run, and each was met. The frozen outputs stay published and remain the source of the tables. And apart from the name that each script gives its rules, the corrected outputs differ from the frozen ones in the figures of the three points alone, which the script that writes the tables checks value by value. Where Annex A is silent, on a command that left no stamp, the stricter rule of the frozen script was kept.

  - **Fault-run post outcomes, a dropped reminder and joint approvals.** On Douyin 10 of the 12 counted fault runs left no post, which narrows what "0 duplicates in 12" shows there. The frozen look tool dropped a second-look reminder (defect 9), and one look fell outside its window. Several go-aheads were sometimes given in one message that named each run (Section 3.4).

## 8. Conclusion and Future Work

This Design Science study asked how to govern human–AI collaborative delivery when agents act on external platforms that cannot undo or de-duplicate their actions. *Agentic Work Lab* and *PublishOps CrossCast* combine clear role boundaries between a human project manager and the delegated AI workflows (GPT/Codex, Claude and DeepSeek in round one; Gemini, Codex and Claude in round two) with four layers: an owner, stop-flag and due-time gate; plan-hash binding with SHA-256 media checks; a receipt state machine that saves an `UNKNOWN` state before the final submission and presses again only if the platform still shows an unsubmitted draft; and independent read-back with human escalation. Within the nine-day window of round one, a 69-record journal covering 26–27 October records one platform write and no replay; the other field records show an in-doubt Douyin submission held without re-submission, 30 SHA-256-recorded video versions, and a five-platform release whose evidence is kept per platform; 2,737 offline test functions exercise the corresponding code at commit `75b7abc`.

Round two then tested the same four layers under a protocol that was sealed before its first run, with planned faults on private test posts and the account owner's own look as ground truth. In an eleven-day counted phase at one site no claim was refuted: all 1,191 gate decisions agree on replay, no changed plan went ahead, 0 duplicate posts followed a fault around the final press in 24 counted runs (one-sided 95% upper bound 11.8%), 0 repeat tries in 42 pressed again (6.9%), and all 58 in-doubt cases were closed by a read-back or by the person. The frozen analysis script's printed verdict is nevertheless "observed failures", because one rejected command left no code stamp (the corrected script prints the same verdict word), and only four of the nineteen rows of the capability checklist are Confirmed. The paper therefore claims no more than those rows confirm in the field: a public release read back on YouTube and on Instagram, and nothing sent when nothing may be, on YouTube and at the gate. For the rest, offline tests remain the only support, and the partial field counts of Table 15 are reported beside them. These results support the mechanisms' design intent within the limits of a single case at one site.

What remains open follows from those limits. (1) The second site: its 19 planned runs were not made, and cells 2, 3, 4, 6 and 7 of the checklist cannot be Confirmed without it, so replication with other people, accounts and computers under the same recorded conditions is the first task. (2) The rows that were not Confirmed at the owner's site: the read-back of a public Douyin release and of a YouTube delete, an edit that is interrupted after its save, uploads to X for which Media Studio shows no form, and a private test post read back, which was not attempted. (3) Timing: no pair of one-at-a-time against two-at-a-time publication was completed in either round. (4) The planned blinded identical-task comparison of models with logged costs has not been run. (5) Two repairs to the instruments: a code stamp for every command that the tool starts, a rejected command and an export of its own journal included, and a check of every listed input against each platform's limits before a freeze.

## CRediT Authorship Contribution Statement

**HuaiCheng Sheng:** Conceptualization, Methodology, Software, Validation, Formal analysis, Investigation, Resources, Data curation, Writing – original draft, Writing – review & editing, Visualization, Supervision, Project administration.

## Funding

This research was supported by the internal research and engineering resources of Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China. It did not receive any specific grant from funding agencies in the public, commercial or not-for-profit sectors. Google Cloud promotional credits paid for video generation only after the evidence window of round one (26 October–3 November 2026); none of the videos in that window was made with them. Some of the everyday videos that the author released through the tool during round two were generated with those credits. The test clips of the study were not: they are plain test patterns made on the author's computer. No vendor had any role in the study design, the data, the writing or the decision to submit. The author paid personally for the subscriptions to the AI services used in the study and in preparing this article.

## Ethics and Data Protection Statement

No ethics committee reviewed this study. The author chose this route on 10 November 2026, before the protocol of round two was sealed, and the protocol sets protections in place of a review. Round one involved no participant other than the author: it analyses the author's own operational records, the author's channel analytics and public platform metadata, and its exported records exclude credentials, raw client logs, private messages and viewer personal data (`data/production-update-2026-11-03.json`, field `excluded`). Round two ran on the author's own accounts, and every write on them had the author's own go-ahead. Its published journal holds fixed words, identifiers, digests, times and version strings and nothing that a person typed; post identifiers appear only as pseudonyms made with a secret that stays on the author's computer; and the captured output of commands, the author's own words, screenshots, cookies, tokens and sign-in files are not published. Its test posts were private posts of plain test patterns, and each was removed at the end of its run, by the tool's delete or by the author's hand. The protocol also planned a second site with one consenting volunteer, under these protections: one informed adult volunteer; written consent before the first run; the volunteer's own computer and accounts; the volunteer's own go-ahead for every write; the right to refuse any action or to stop without a reason; no payment; private or unlisted test posts only; and nothing published that could identify the volunteer or the volunteer's accounts. The second site did not start, and no data from it exists. Most platforms' terms restrict automated access; the study acted on the author's own accounts only.

## Data and Code Availability Statement

The data, scripts and manuscript sources are available at `https://github.com/whitecarp/agentic-work-lab` under the MIT licence (tag `paper-jss-submission-20261202`, commit `91251e8eec69f8f181fcb702a4ad555a6f92000a`; archived at `https://doi.org/10.5281/zenodo.24758398`): `data/operations-events.json` (the 69-record journal), `data/creator-video-snapshot.json` (the 55-record channel snapshot), `media/manifest.json` (30 entries) and `data/production-update-2026-11-03.json`. The four round-one inputs are identified at tag `paper-data-snapshot-e3205d6`. The manifest there has 30 entries. The other three inputs are also byte-identical in this checkout. All round-one repository paths refer to that tag. The software evaluated in round one is `https://github.com/whitecarp/publishops-crosscast` at commit `75b7abcdd97de3e6a0b11df70742ea275d2422f2` (MIT). Both default branches have moved on. With full clones of both repositories side by side, `node paper/reproduce_paper_tables.mjs --check` reads its inputs from those fixed commits whatever is checked out, recomputes the figures in Tables 3, 4, 6, 7, 9 and 10 and the heartbeat timings, and reports any difference; the measurements in Table 8 and the earlier test counts in Table 5 are quoted from the dated records cited there. The 30 video files are GitHub release assets, not repository files; their sizes and SHA-256 digests were checked on 3 November. `bili-cli` v1.2.1 (MIT) is bundled unchanged in *CrossCast*; official-API routes for YouTube, X and Instagram belong to a planned paid add-on and lie outside the evaluation of both rounds.

The evidence of round two is in the same repository at tag `round2-owner-close-20261129` (commit `c0d889d`). `data/round2/owner/` holds the journal with exact times, its 16 daily seals, the list of planned runs and the seed from which the list was drawn. `data/round2/protocol/` holds the schema of a journal record. `data/round2/analysis/` holds the Lab's final export, *CrossCast*'s export for the study's window, the comparison of the two at the closing sign-off, the shakedown's practice list, the manifest of inputs and both outputs of the analysis. `data/round2/tester-plan/` holds the second site's list and seed, with a note that they were never sent. The protocol with its amendments, Annex A, the rules card and the file of planned counts are in `docs/round2/`. They were sealed at tag `round2-protocol-v1.0` (commit `f5e3693`), and the sixteen amendments were entered into the protocol and Annex A on 15 November 2026 (commits `365943d` and `b5c8364`), before the freeze. Annex A, the rules card, the file of planned counts, the Lab's recording tools (`scripts/round2/`) and the analysis script (`paper/reproduce_round2_tables.mjs` with `paper/round2/`) are unchanged since the frozen commit `0b04078`. The protocol is that of the frozen commit, byte for byte, with one dated entry appended on 2 December 2026: Correction 1 of the analysis script (protocol section 16). The corrected script and its entry point are in `paper/round2-correction-1/`, the two corrected outputs and the list of every differing value in `data/round2-correction-1/`, and the made-up records on which the two scripts differ in `tests/round2-correction-1.test.mjs`. The study version of *CrossCast* is commit `b6de2ae` of the repository named above (tag `round2-study-freeze-20261119`). Each frozen output can be verified with the two commands in `data/round2/analysis/README.md`, which run the frozen script with `--check`, once with `--owner-only`; each prints `round2_summary_matches`. Corresponding commands in `data/round2-correction-1/README.md` verify the corrected outputs in the same way, compare them against the frozen outputs and print the diff between the two scripts. Tables 12 to 16 are written by `paper/round2_tables.mjs`, which reads the outputs and the second site's list by their SHA-256 digests and whose `--check` compares the tables of this article with a fresh build. Note on line endings: the digests in the freeze seal are computed over LF line endings, so the frozen commit should be exported with `git -c core.autocrlf=false archive 0b04078`. A plain export on a computer where Git converts line endings gives the script's main file, `paper/round2/metrics.mjs`, 87,963 bytes instead of 86,987, and its digest then differs from the one in the freeze seal; the rule in the repository's `.gitattributes` (commit `507b07d`) protects later checkouts only. Excluded from publication are the captured output of commands, the secrets behind the pseudonyms, the account owner's own words, screenshots, session notes and the daily working records, and nothing about the second site's volunteer is published.

## Declaration of Competing Interest

The author is affiliated with Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., and is the developer and maintainer of the open-source artifacts evaluated in this study (*Agentic Work Lab* and *PublishOps CrossCast*); the author plans to sell a separate add-on to *PublishOps CrossCast* (official-API publishing, operations reports and e-mail reminders). When this article was written (November 2026) the add-on was not on sale and had produced no revenue, and nobody had been charged for *PublishOps CrossCast*. The same held when the article was revised after round two (December 2026). The add-on is not part of either evaluated version and is not needed to reproduce the study; favourable findings about the free tool could help its future sales. The author declares no other competing financial interests or personal relationships that could have appeared to influence the work reported in this paper.

## Declaration of Generative AI and AI-Assisted Technologies in the Manuscript Preparation Process

During the preparation of this work the author used Google Antigravity with Gemini models (Google) to produce the first draft of the manuscript text, tables and build scripts from the project records, and Claude through Claude Code (Anthropic) to check the reported figures against the data and code, to restructure and rewrite sections, to check and correct the reference list, to generate the LaTeX source and to write the scripts that draw Figures 1 to 5. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article.

For the revision that added round two, the author used Claude through Claude Code (Anthropic) to write the study protocol, its measures and its reviews, to write the script that builds Tables 12 to 16 and I.1 to I.14 from the frozen outputs and to draft the text of the revision; Gemini (Google) to edit the prose of the revision; and Codex (OpenAI) to check every number of the revision against the frozen outputs. The same three agents were part of the study: Gemini ran the study's commands on the author's accounts, Codex built the recording tools and the analysis script and ran the daily checks and the analysis, and Claude touched no account (Section 3.4). In round one the agents of Sections 3.3 and 4.1 were part of the studied system; that role is separate from the help with writing named above. In round two Gemini, Codex and Claude were both part of the study and aids in preparing this revision. After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article. No AI tool is listed as an author.

## References

  - Adams, B., & McIntosh, S. (2016). Modern release engineering in a nutshell—Why researchers should care. In *Proceedings of the IEEE 23rd International Conference on Software Analysis, Evolution, and Reengineering (SANER)* (pp. 78–90). IEEE.

  - Amershi, S., Weld, D., Vorvoreanu, M., et al. (2019). Guidelines for human-AI interaction. In *Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems* (pp. 1–13). ACM.

  - Bainbridge, L. (1983). Ironies of automation. *Automatica*, 19(6), 775–779.

  - Bakhshi, J., Matous, P., & Crawford, L. (2026). From control to adaptation: Mapping theoretical developments of project governance research. *Project Management Journal*, 57(3), 402–422.

  - Bass, L., Weber, I., & Zhu, L. (2015). *DevOps: A Software Architect's Perspective*. Addison-Wesley Professional.

  - Berente, N., Gu, B., Recker, J., & Santhanam, R. (2021). Managing artificial intelligence. *MIS Quarterly*, 45(3), 1433–1450.

  - Bianchi, M. J., Conforto, E. C., Rebentisch, E., Amaral, D. C., Rezende, S. O., & de P&aacute;dua, R. (2022). Recommendation of project management practices: A contribution to hybrid models. *IEEE Transactions on Engineering Management*, 69(6), 3558–3571.

  - Conforto, E. C., & Amaral, D. C. (2016). Agile project management and stage-gate model—A hybrid framework for technology-based companies. *Journal of Engineering and Technology Management*, 40, 1–14.

  - Cooper, R. G. (1990). Stage-gate systems: A new tool for managing new products. *Business Horizons*, 33(3), 44–54.

  - Dacre, N. (2026). AI readiness is not enough: Towards purpose-led AI governance in projects. *International Journal of Project Management*, 44(4), 102850.

  - Flyvbjerg, B. (2006). Five misunderstandings about case-study research. *Qualitative Inquiry*, 12(2), 219–245.

  - Garcia-Molina, H., & Salem, K. (1987). Sagas. In *Proceedings of the 1987 ACM SIGMOD International Conference on Management of Data* (pp. 249–259). ACM.

  - Getir Yaman, S., Ribeiro, P., Cavalcanti, A., Calinescu, R., Paterson, C., & Townsend, B. (2025). Specification, validation and verification of social, legal, ethical, empathetic and cultural requirements for autonomous agents. *Journal of Systems and Software*, 220, 112229.

  - Gray, J., & Reuter, A. (1992). *Transaction Processing: Concepts and Techniques*. Morgan Kaufmann.

  - Gregor, S., & Hevner, A. R. (2013). Positioning and presenting design science research for maximum impact. *MIS Quarterly*, 37(2), 337–355.

  - Helland, P. (2012). Idempotence is not a medical condition. *Communications of the ACM*, 55(5), 56–65.

  - Hevner, A. R., March, S. T., Park, J., & Ram, S. (2004). Design science in information systems research. *MIS Quarterly*, 28(1), 75–105.

  - Holzmann, V., Zitter, D., & Peshkess, S. (2022). The expectations of project managers from artificial intelligence: A Delphi study. *Project Management Journal*, 53(5), 438–455.

  - Hong, S., Zhuge, M., Chen, J., et al. (2024). MetaGPT: Meta programming for a multi-agent collaborative framework. In *International Conference on Learning Representations (ICLR)*.

  - Humble, J., & Farley, D. (2010). *Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation*. Addison-Wesley.

  - Kerzner, H. (2022). *Project Management: A Systems Approach to Planning, Scheduling, and Controlling* (13th ed.). Wiley.

  - Khoee, A. G., Wang, S., Feldt, R., Parthasarathy, D., & Yu, Y. (2026). GateLens: A reasoning-enhanced LLM agent for automotive software release analytics. *Journal of Systems and Software*, 240, 112961.

  - Kleppmann, M. (2017). *Designing Data-Intensive Applications*. O'Reilly Media.

  - Leite, L., Rocha, C., Kon, F., Milojicic, D., & Meirelles, P. (2019). A survey of DevOps concepts and challenges. *ACM Computing Surveys*, 52(6), 1–35.

  - Liu, J., Wang, K., Chen, Y., et al. (2026). Large language model-based agents for software engineering: A survey. *ACM Transactions on Software Engineering and Methodology*. Advance online publication. https://doi.org/10.1145/3796507

  - Liu, Y., Lo, S. K., Lu, Q., et al. (2025). Agent design pattern catalogue: A collection of architectural patterns for foundation model based agents. *Journal of Systems and Software*, 220, 112278.

  - McGrath, Q. P., Hevner, A. R., & de Vreede, G.-J. (2025). Designing an enhanced enterprise risk management system to mitigate ethical risks of artificial intelligence applications. *IEEE Transactions on Engineering Management*, 72, 1813–1830.

  - M&uuml;ller, R., Locatelli, G., Holzmann, V., Nilsson, M., & Sagay, T. (2024). Artificial intelligence and project management: Empirical overview, state of the art, and guidelines for future research. *Project Management Journal*, 55(1), 9–15.

  - Papadonikolaki, E. (2026). Rethinking artificial intelligence in projects: A paradox lens. *International Journal of Project Management*, 44(4), 102857.

  - Parasuraman, R., Sheridan, T. B., & Wickens, C. D. (2000). A model for types and levels of human interaction with automation. *IEEE Transactions on Systems, Man, and Cybernetics—Part A: Systems and Humans*, 30(3), 286–297.

  - Peffers, K., Tuunanen, T., Rothenberger, M. A., & Chatterjee, S. (2007). A design science research methodology for information systems research. *Journal of Management Information Systems*, 24(3), 45–77.

  - Project Management Institute (PMI). (2021). *A Guide to the Project Management Body of Knowledge (PMBOK Guide)* (7th ed.). PMI.

  - Qian, C., Liu, W., Liu, H., et al. (2024). ChatDev: Communicative agents for software development. In *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)* (pp. 15174–15186).

  - Raisch, S., & Krakowski, S. (2021). Artificial intelligence and management: The automation–augmentation paradox. *Academy of Management Review*, 46(1), 192–210.

  - Runeson, P., & H&ouml;st, M. (2009). Guidelines for conducting and reporting case study research in software engineering. *Empirical Software Engineering*, 14(2), 131–164.

  - Saltzer, J. H., Reed, D. P., & Clark, D. D. (1984). End-to-end arguments in system design. *ACM Transactions on Computer Systems*, 2(4), 277–288.

  - Schneider, F. B. (1990). Implementing fault-tolerant services using the state machine approach: A tutorial. *ACM Computing Surveys*, 22(4), 299–319.

  - Sein, M. K., Henfridsson, O., Purao, S., Rossi, M., & Lindgren, R. (2011). Action design research. *MIS Quarterly*, 35(1), 37–56.

  - Shahin, M., Ali Babar, M., & Zhu, L. (2017). Continuous integration, delivery and deployment: A systematic review on approaches, tools, challenges and practices. *IEEE Access*, 5, 3909–3943.

  - Shin, Y. (2026). From data to experience: Framework for managing artificial intelligence system development projects. *International Journal of Project Management*, 44(4), 102856.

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
