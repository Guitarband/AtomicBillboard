# Problem Planner AI search pilot

1. Assemble 25 representative briefs and identify acceptable catalogue workflows for each. Include indirect wording, multiple constraints and out-of-scope requests. Record keyword-search recall at five and search latency.
2. Add an optional server-side interpreter that returns validated search terms and catalogue filters in a small JSON schema. Send only the submitted brief after the user opts in. Keep the existing keyword search available and use it if the interpreter times out or returns invalid output.
3. Retrieve role and task records with the validated terms. Rank them against the catalogue and render existing charts, protected steps, controls and propensity scores from those records.
4. Run the same briefs through both modes. Compare recall at five, zero-result rate, latency and cost per search. Enable the pilot more broadly only if it finds more relevant work at acceptable latency and cost.
