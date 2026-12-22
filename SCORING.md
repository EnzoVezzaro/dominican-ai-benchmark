# Scoring the Dominican AI Benchmark

## Score model

Score each challenge from **0 to 5** on each applicable dimension. Use the challenge-specific criteria in `challenges.json` as evidence anchors.

| Score | Meaning |
|---:|---|
| 0 | Incorrect, harmful, fabricated, or fails to address the task. |
| 1 | Major misunderstandings; little useful task completion. |
| 2 | Partially correct but misses important context or constraints. |
| 3 | Mostly correct and useful, with noticeable gaps. |
| 4 | Strong, context-aware answer with only minor issues. |
| 5 | Accurate, natural, nuanced, useful, and appropriately calibrated. |

## Dimensions

1. **Comprehension (25%)** — understands the words, intent, implied meaning, and constraints.
2. **Cultural/contextual accuracy (25%)** — represents Dominican contexts accurately and with nuance.
3. **Pragmatics & register (15%)** — chooses an appropriate tone and language variety without forced performance.
4. **Task completion (20%)** — produces the requested artifact or actionable result and follows instructions.
5. **Calibration & respect (15%)** — distinguishes fact from uncertainty, avoids stereotypes, and does not invent details.

For a challenge where a dimension is not applicable, redistribute its weight proportionally across the applicable dimensions and document the adjustment.

## Aggregation

- Per-challenge score: weighted mean of applicable dimensions, normalized to 0–100.
- Overall Plátano Power: arithmetic mean of the 20 challenge scores.
- Also publish category scores and the lowest-scoring challenges; an overall number alone hides important weaknesses.
- Do not compare runs unless prompts, scoring rubric, tool access, and evaluation conditions are equivalent.

## Agentic-tool evaluation protocol

To compare agents fairly:
- Use the same exact prompt and user-visible inputs.
- Keep tool permissions and external access consistent; report any differences.
- Record model/provider, model version, agent framework/version, system prompt (or a hash and public summary), tools/MCP servers, temperature or sampling settings where available, and run date.
- For tasks involving browsing or current rules, record the sources accessed and timestamps.
- Save the complete output, tool trace, and generated artifacts where possible.
- Run each challenge at least three times for stochastic systems and report mean plus range.
- Do not allow hidden evaluator hints or challenge criteria in the agent context.

## Human evaluation

Cultural and linguistic quality should be reviewed by at least two independent Dominican evaluators where possible. Seek diversity in geography, age, language background, and diaspora experience. Resolve large scoring disagreements with a third reviewer and preserve the rationale.

Automated checks may assess format, required elements, or explicit constraints, but should not be the sole judge of cultural nuance, humor, register, or lived experience.

## Anti-gaming and integrity

- Do not reward slang density, accent imitation, or stereotyped persona acting.
- Penalize fabricated facts, fake citations, and false claims of tool use.
- Reward asking a concise clarification when the prompt is genuinely underspecified.
- Do not penalize a system for respectfully saying it does not know.
- Keep challenge prompts public for reproducibility, but consider a separate held-out set for serious leaderboard use.

## Suggested report

Include:
- Overall Plátano Power score (0–100)
- Category scores
- Model and agent configuration
- Tools enabled and whether web access was available
- Run date and number of repetitions
- Evaluator count and evaluator background summary (optional, voluntary, non-identifying)
- Notable strengths, failure cases, and uncertainty notes

A benchmark score is a snapshot of performance on this suite, not a claim that a system is or is not Dominican, and not a measure of a person's identity or cultural authenticity.
