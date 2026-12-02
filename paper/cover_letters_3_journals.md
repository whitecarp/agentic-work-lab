# Cover Letters for Three Target Journals

## Option A: Journal of Systems and Software (Elsevier)

**Date:** December 2026
**To:** The Editors-in-Chief, Journal of Systems and Software
**Subject:** Submission of an original research article — "Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations"

Dear Editor,

Please consider the enclosed manuscript, "Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations", for publication in *Journal of Systems and Software*.

LLM agents increasingly act on production systems that cannot undo or de-duplicate their actions. Consumer publishing platforms offer no idempotency key for web submission, so an agent that retries an uncertain upload can publish twice. Following Design Science Research, this study designs and evaluates a four-layer governance architecture implemented in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast: a deterministic admission gate, binding of each release command to the digest of the reviewed plan, a receipt state machine that is saved as UNKNOWN before the final submission and presses again only if the platform still shows an unsubmitted draft, and independent read-back with escalation to a person.

The evaluation has two rounds, which the manuscript reports side by side. Round one rests on the records of nine days (26 October–3 November 2026) in one creator–engineering laboratory and on offline tests. A 69-record operational journal records one platform write and no replayed upload; when Douyin's programmatic read-back timed out after the single final submission, the receipt stayed UNKNOWN, nothing was re-submitted, and the owner confirmed the work by phone. In one instrumented Instagram publication, 92.32% of the 412.217 s publish command was the wait after Share. The release software evaluated in round one (PublishOps CrossCast, commit 75b7abc) carries 2,737 offline test functions, and 30 video versions (2.21 GB) are archived with recorded SHA-256 digests.

Round two is a field study on real accounts under a protocol that was sealed before its first run, with planned faults on private test posts and the account owner's own look at the platform as ground truth; its counted phase covers eleven days at one site (19–29 November 2026). No claim was refuted: 0 duplicates in 24 counted fault runs (one-sided 95% upper bound 11.8%), where on Douyin 10 of the 12 runs ended with nothing posted. The frozen analysis script's printed verdict is nevertheless “observed failures”, because one rejected command left no code stamp. One post-close correction of the script, provided for by the protocol, changed no claim, no bound and not that verdict word. Four of the nineteen rows of the capability checklist are Confirmed; the manuscript therefore narrows each claim to the confirmed rows. A second site was planned; it did not start, and no data from it exists.

For JSS readers, the contribution is a reusable engineering pattern for agentic release operations: at-most-once submission with an explicit proposition and its assumptions, mapped to concrete code and an offline test suite, together with a reproducible evidence package.

The study remains a single-case design science evaluation. The manuscript states the assumptions under which automated re-submission cannot occur; reports the figures of round one descriptively; gives each safety result of round two as the number of failures in n runs, with a one-sided 95% upper bound scoped to the executed scenarios rather than everyday operational rates; keeps human-led and AI-assisted cohorts apart rather than comparing them causally; and publishes the code, the data, the sealed protocol and the recomputation scripts.

The manuscript (17 tables, 5 figures, 3 algorithms, 50 references) is accompanied by online supplementary material. It is original, has not been published previously, and is not under consideration elsewhere.

Sincerely,
HuaiCheng Sheng
Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377

---

## Option B: IEEE Transactions on Engineering Management (IEEE)

**Date:** November 2026
**To:** The Editor-in-Chief, IEEE Transactions on Engineering Management
**Subject:** Submission of an original research article — "Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations"

Dear Editor,

Please consider the enclosed manuscript, "Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations", for publication in *IEEE Transactions on Engineering Management*.

Engineering managers who delegate delivery work to AI agents must decide who may authorize an irreversible step and on what evidence. Following Design Science Research and stage-gate control theory, this study formalizes four software-enforced governance layers for human–AI collaborative delivery and implements them in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast. The study reads stage gates as commit protocols: admission control at the gate, content binding of approvals, at-most-once commitment, end-to-end verification, and human resolution of in-doubt outcomes.

This study evaluates the framework in a nine-day field deployment (26 October–3 November 2026) in one creator–engineering laboratory. A 69-record operational journal records one platform write and no replayed upload; when Douyin's programmatic read-back timed out after the single final submission, the receipt stayed UNKNOWN, nothing was re-submitted, and the owner confirmed the work by phone. In one instrumented Instagram publication, 92.32% of the 412.217 s publish command was the wait after Share. The evaluated release software (PublishOps CrossCast, commit 75b7abc) carries 2,737 offline test functions, and 30 video versions (2.21 GB) are archived with recorded SHA-256 digests.

For IEEE TEM readers, the contribution links technology-management theory on stage gates, configuration management and human–automation authority to an operational design whose behaviour can be checked, and it shows where human work moves when automation is made safe.

The study is a single-case design science evaluation. The manuscript states the assumptions under which automated re-submission cannot occur, reports every figure descriptively, keeps human-led and AI-assisted cohorts apart rather than comparing them causally, and publishes the data, code and a script that recomputes every reported figure.

The manuscript (11 tables, 5 figures, 3 algorithms, 50 references; 24 pages as a single-column PDF, 32 pages in the single-column LaTeX build) is accompanied by online supplementary material. It is original, has not been published previously, and is not under consideration elsewhere.

Sincerely,
HuaiCheng Sheng
Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377

---

## Option C: International Journal of Project Management (Elsevier)

**Date:** November 2026
**To:** The Editors, International Journal of Project Management
**Subject:** Submission of an original research article — "Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations"

Dear Editor,

Please consider the enclosed manuscript, "Governing Human–AI Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations", for publication in *International Journal of Project Management*.

Project governance research separates the framework that assigns decision rights from the management of execution. When AI agents execute project work, that separation must hold at the moment of action. Following Design Science Research, this study designs and evaluates a human-in-the-loop governance framework for multi-agent, multi-platform delivery, implemented in two open-source artifacts, Agentic Work Lab and PublishOps CrossCast, and proposes reading stage gates as commit protocols in which approvals bind to content and irreversible steps happen at most once.

This study evaluates the framework in a nine-day field deployment (26 October–3 November 2026) in one creator–engineering laboratory. A 69-record operational journal records one platform write and no replayed upload; when Douyin's programmatic read-back timed out after the single final submission, the receipt stayed UNKNOWN, nothing was re-submitted, and the owner confirmed the work by phone. In one instrumented Instagram publication, 92.32% of the 412.217 s publish command was the wait after Share. The evaluated release software (PublishOps CrossCast, commit 75b7abc) carries 2,737 offline test functions, and 30 video versions (2.21 GB) are archived with recorded SHA-256 digests.

For IJPM readers, the contribution extends project governance and stage-gate theory to AI-executed project work and demonstrates a reporting protocol that keeps descriptive project evidence apart from causal claims about AI.

The study is a single-case design science evaluation. The manuscript states the assumptions under which automated re-submission cannot occur, reports every figure descriptively, keeps human-led and AI-assisted cohorts apart rather than comparing them causally, and publishes the data, code and a script that recomputes every reported figure.

The manuscript (11 tables, 5 figures, 3 algorithms, 50 references; 24 pages as a single-column PDF, 32 pages in the single-column LaTeX build) is accompanied by online supplementary material. It is original, has not been published previously, and is not under consideration elsewhere.

Sincerely,
HuaiCheng Sheng
Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
E-mail: ZackSheng@gmail.com | ORCID: 0009-0003-2900-6377
