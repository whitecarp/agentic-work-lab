# Corrected round-two summaries

The two summaries use the frozen input manifest. The comparison lists the frozen and corrected values by JSON path. A newly added key counts as one difference and carries its entire value. An absent value is shown as `{"absent":true}`. Each file size is in bytes and each digest covers the exact file bytes.

Run these checks from the repository root. The final command prints the script changes.

```sh
node paper/reproduce_round2_tables.mjs --inputs data/round2/analysis/inputs.json --owner-only --summary data/round2/analysis/round2_owner_metrics_summary.json --check
node paper/round2-correction-1/reproduce.mjs --inputs data/round2/analysis/inputs.json --owner-only --summary data/round2-correction-1/round2_owner_metrics_summary.json --check
node paper/reproduce_round2_tables.mjs --inputs data/round2/analysis/inputs.json --summary data/round2/analysis/round2_metrics_summary.json --check
node paper/round2-correction-1/reproduce.mjs --inputs data/round2/analysis/inputs.json --summary data/round2-correction-1/round2_metrics_summary.json --check
node paper/round2-correction-1/compare.mjs --check
git diff --no-index paper/round2/metrics.mjs paper/round2-correction-1/metrics.mjs
```
