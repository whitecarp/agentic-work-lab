# Round two analysis

The final owner export contains the journal and its seals. The dated audit export contains CrossCast's command and event evidence. The reconciliation file compares them at closing sign-off. The practice list supplies the Phase 2a plan. The inputs manifest binds these sources to the tracked counted plan, seed, counts and checklist.

The owner-only summary and the both-sites summary are the two frozen C14 outputs. Both use the single available owner site. C14 ran the script once per output on 30 November 2026 at 03:50 UTC.

Export the frozen commit with `-c core.autocrlf=false` to preserve blob bytes. From the repository root, the reader can check each result with the corresponding command.

```sh
node paper/reproduce_round2_tables.mjs --inputs data/round2/analysis/inputs.json --owner-only --summary data/round2/analysis/round2_owner_metrics_summary.json --check
node paper/reproduce_round2_tables.mjs --inputs data/round2/analysis/inputs.json --summary data/round2/analysis/round2_metrics_summary.json --check
```
