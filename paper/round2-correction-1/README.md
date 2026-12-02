# Correction 1 to the round-two analysis

This copy implements the three corrections recorded under section 16 of the protocol. It checks the code stamp of each started tool command, excludes status calls from upload-command counts, and uses each platform outcome to judge a refusal after a fired fault. The frozen script and its outputs remain available for comparison.

Run these checks from the repository root. The last command prints the source differences and returns status 1 when the files differ.

```sh
node paper/reproduce_round2_tables.mjs --inputs data/round2/analysis/inputs.json --owner-only --summary data/round2/analysis/round2_owner_metrics_summary.json --check
node paper/round2-correction-1/reproduce.mjs --inputs data/round2/analysis/inputs.json --owner-only --summary data/round2-correction-1/round2_owner_metrics_summary.json --check
node paper/reproduce_round2_tables.mjs --inputs data/round2/analysis/inputs.json --summary data/round2/analysis/round2_metrics_summary.json --check
node paper/round2-correction-1/reproduce.mjs --inputs data/round2/analysis/inputs.json --summary data/round2-correction-1/round2_metrics_summary.json --check
node paper/round2-correction-1/compare.mjs --check
git diff --no-index paper/round2/metrics.mjs paper/round2-correction-1/metrics.mjs
```
