# Author Declarations, CRediT Statement and Code Metadata

## 1. Manuscript and author
- **Title:** Governing Human–Artificial Intelligence Collaborative Project Workflows in Multi-Platform Digital Delivery: A Design Science Study of Auditable Handoffs and Idempotent Release Operations
- **Author:** HuaiCheng Sheng
- **Affiliation:** Agentic Work Lab, Hangzhou Chengxin Holding Group Co., Ltd., Hangzhou, Zhejiang, China
- **Corresponding author e-mail:** `ZackSheng@gmail.com`
- **ORCID:** `0009-0003-2900-6377` (https://orcid.org/0009-0003-2900-6377)

The statements of sections 2 to 7 are those of the manuscript, word for word. The section numbers in them refer to the manuscript; Sections J.8 and J.10 are in its supplementary material.

## 2. CRediT author statement

**Sole Author:** Conceptualization, Methodology, Software, Validation, Formal analysis, Investigation, Resources, Data curation, Writing – original draft, Writing – review & editing, Visualization, Supervision, Project administration. (Author identity is provided on the separate Title Page for double-anonymized peer review.)

## 3. Declaration of competing interest

The author develops and maintains the open-source artifacts evaluated in this study (*Agentic Work Lab* and *PublishOps CrossCast*; institutional affiliation disclosed on the separate Title Page for double-anonymized peer review). The author plans to sell a separate add-on to *PublishOps CrossCast* (official-API publishing, operations reports and e-mail reminders); when this article was written and revised (November and December 2026) the add-on was not on sale and had produced no revenue, and nobody had been charged for *PublishOps CrossCast*. The add-on is not part of either evaluated version and is not needed to reproduce the study; favourable findings about the free tool could help its future sales. The author declares no other competing financial interests or personal relationships that could have appeared to influence the work reported in this paper.

## 4. Funding

This research was supported by internal laboratory research and engineering resources (institutional affiliation omitted for double-anonymized peer review and disclosed on the separate Title Page) and received no specific grant from funding agencies in the public, commercial or not-for-profit sectors. Google Cloud promotional credits paid for video generation only after the evidence window of round one and for none of the study's test clips (in full: Section J.10). No vendor had any role in the study design, the data, the writing or the decision to submit.

## 5. Ethics and data protection

No ethics committee reviewed this study. The author chose this route on 10 November 2026, before the protocol of round two was sealed, and the protocol sets protections in place of a review (listed in Section J.10, part of this statement). Round one involved no participant other than the author. Round two ran on the author's own accounts, and every write on them had the author's own go-ahead; its test posts were private posts of plain test patterns, each removed at the end of its run; its published journal holds nothing that a person typed, and no cookies, tokens or sign-in files are published. The second site, planned with one consenting adult volunteer, did not start, and no data from it exists.

## 6. Data and code availability

All research data, sealed protocol files, frozen and corrected analysis scripts, and open-source artifact repositories are publicly available under the MIT licence (archived data and protocol commit `91251e8eec69f8f181fcb702a4ad555a6f92000a` with permanent Zenodo archival DOI; round-one evaluated software commit `75b7abcdd97de3e6a0b11df70742ea275d2422f2`; round-two frozen commits `0b04078`, `b6de2ae` and `c0d889d` at tag `round2-owner-close-20261129`; and present manuscript and supplementary sources at tag `paper-eaai-submission-v1`). Direct GitHub repository URLs containing the author's handle and the Zenodo archival record URL are provided on the separate Title Page and to the Editorial Office to preserve double-anonymized peer review. The captured output of commands, the secrets behind the pseudonyms and the account owner's own words, screenshots and working records are not published (unabridged: Section J.8).

## 7. Declaration of generative AI and AI-assisted technologies in the manuscript preparation process

During the preparation of this work the author used Google Antigravity with Gemini models (Google) to produce the first draft of the manuscript text, tables and build scripts; Gemini (Google) to edit the prose of the revision that added round two; Claude through Claude Code (Anthropic) to check the reported figures against the data and code, to check and correct the reference list, to write the round-two protocol, the figure and table scripts and the LaTeX source, and to draft, restructure and condense the revisions; and Codex (OpenAI) to check every number of the revision that added round two against the frozen outputs. AI agents were also part of the studied system (Sections 3.3, 3.4 and 4.1). After using these tools, the author reviewed and edited the content as needed and takes full responsibility for the content of the published article. No AI tool is listed as an author (in full: Section J.10).

## 8. Code metadata
| Nr. | Code metadata description | Value |
| :--- | :--- | :--- |
| C1 | Current code version | publishops-crosscast v0.16.0 (evaluated main-branch commit `75b7abc`, round one); round two evaluated the study version, commit `b6de2ae` (tag `round2-study-freeze-20261119`); agentic-work-lab package 0.1.0 (round-two tools and analysis script as frozen at commit `0b04078`) |
| C2 | Permanent link to code/repository | https://github.com/whitecarp/publishops-crosscast and https://github.com/whitecarp/agentic-work-lab |
| C3 | Paper sources and reproduction scripts | `paper/` folder of agentic-work-lab (`reproduce_paper_tables.mjs`, `build_publication_pdf.mjs`, `sync_main_tex.mjs`; for round two `reproduce_round2_tables.mjs`, the frozen analysis script, and `round2_tables.mjs`, which writes Tables 3 to 5 of the manuscript and Supplementary Tables S7 to S9) |
| C4 | Legal code licence | publishops-crosscast: MIT (bundled bili-cli v1.2.1: MIT). agentic-work-lab: MIT (`LICENSE` in the repository root; no licence file at data snapshot commit `e3205d6`) |
| C5 | Code versioning system | Git (GitHub) |
| C6 | Languages, tools and services | Python (CrossCast at `75b7abc`: 123 source files, 26,972 lines, of which 42 files are the bundled bili-cli; 126 test files with 2,737 test functions); Node.js (laboratory scripts, no package dependencies). Main Python dependencies: Typer, httpx, Patchright, Pillow, curl_cffi, twitter-text-parser; bili-cli also needs bilibili-api-python (GPL-3.0-or-later), installed separately |
| C7 | Requirements and operating environments | Python 3.10–3.14 (GitHub CI checks for `75b7abc` passed on all five); Node.js 20 or later. Package metadata lists Windows, Linux and macOS; installation acceptance on a fresh computer and across operating systems is recorded as not yet completed |
| C8 | Documentation | README_EN.md and docs/ in both repositories (for example `docs/research-method_EN.md`, `docs/model-workflow_EN.md`, CrossCast `docs/VALIDATION_EN.md`); online supplementary material |
| C9 | Support e-mail | ZackSheng@gmail.com |
