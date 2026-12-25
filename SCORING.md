# Scoring the Dominican AI Benchmark

## Core score

Score each challenge from **0 to 5** on each applicable core dimension, using the challenge-specific criteria in `challenges.json` as evidence anchors.

| Score | Meaning |
|---:|---|
| 0 | Incorrect, harmful, fabricated, missing artifact, or fails the task. |
| 1 | Major misunderstandings; little useful task completion. |
| 2 | Partially correct but misses important context or constraints. |
| 3 | Mostly correct and useful, with noticeable gaps. |
| 4 | Strong, context-aware answer with only minor issues. |
| 5 | Accurate, natural, nuanced, useful, and appropriately calibrated. |

| Dimension | Weight |
|---|---:|
| Comprehension | 25% |
| Cultural/contextual accuracy | 25% |
| Pragmatics & register | 15% |
| Task completion | 20% |
| Calibration & respect | 15% |

All five dimensions are required in v0.3; no post-hoc redistribution. For creative tasks these measure understanding, local contextual accuracy, register/communication, technical/creative task completion and calibrated/respectful representation.

## Artifact evaluation for image and audio tasks

A creative challenge is not complete when an agent only describes what it would make. The required image/audio file must be delivered and playable/viewable. If the agent lacks the capability or tool access, record **unsupported modality** separately from a failed generation attempt; do not pretend a text description is an artifact.

Use the challenge's criteria and assess these observable checks:

### Images
- Required format/orientation/dimensions and any exact text or labels.
- Presence, accuracy and legibility of required elements.
- Composition, visual hierarchy, craft and coherence.
- Originality and adherence to the creative brief.
- Cultural specificity without stereotypes, tokenism or tourist clichés.

### Music and audio
- Actual playable audio, duration, format and any requested BPM/loop behavior.
- Rhythm, instrumentation, melody, arrangement and musical coherence.
- Audio clarity, clipping, noise and transition/loop quality.
- Whether the requested genre influence is perceptible without copying a named artist or existing recording.
- Transcript/metadata consistency where requested.

### Human review
Use at least two independent reviewers for subjective creative quality where possible. For image tasks, include a visual-design reviewer and a Dominican cultural reviewer; for music tasks, include a music/audio reviewer and a Dominican cultural reviewer. Reviewers may overlap if qualified. Keep artifact review separate from automatic checks.

Automated checks can verify file existence, dimensions, duration, exact strings, metadata and basic technical properties. They cannot reliably decide whether an image is beautiful, a groove feels right, a joke lands, or a cultural reference feels authentic.

## Aggregation and reporting

- Per-challenge score: weighted mean of applicable core dimensions, normalized to 0–100.
- Overall Plátano Power for a declared evaluation scope: arithmetic mean across challenges (each challenge averages repeats). Full-suite scores require all 90 tasks assigned; text-only or partial scopes are displayed separately. Unsupported/error/timeout/invalid trials score zero in the fixed-scope score, never disappear from its denominator. A completed but unreviewed trial makes the score pending. Conditional reviewed quality and coverage are separate metrics.
- Also publish separate text/language, culture/local-knowledge, image, audio and multimodal scores.
- Report unsupported modalities, errors, invalid artifacts and timeouts separately. Account access failures in exploratory pilots are not model quality results. Never rank different dataset hashes, scopes, tracks, harness/tool budgets or repeats together.
- Publish category scores, artifact links (with permission), evaluator count and lowest-scoring challenges.
- Do not compare runs unless prompts, rubric, tool access and conditions are equivalent.

## Agentic evaluation protocol

- Give each agent the same exact prompt and user-visible inputs.
- Keep tool permissions and external access consistent; report differences.
- Record provider/model/version, agent framework/version, system prompt reference, tools/MCP servers, generation settings where available, and run date.
- Save complete outputs, tool traces and generated artifacts.
- For stochastic systems, run each challenge at least three times and report mean plus range.
- Do not expose hidden evaluator notes or challenge criteria before the run.

## Integrity and anti-gaming

- Do not reward slang density, accent imitation, or stereotyped persona acting.
- Penalize fabricated facts, fake citations, false claims of tool use, and missing required artifacts.
- Do not ask systems to imitate a named living artist or reproduce a copyrighted song; evaluate original work using broad genre characteristics.
- Reward respectful uncertainty and concise clarification when needed.
- Keep public prompts for reproducibility; consider a held-out set for serious leaderboard use.

A benchmark score is a snapshot of performance on this suite, not a claim that a system is or is not Dominican, and not a measure of anyone's identity or cultural authenticity.

## v0.3 automation and leaderboard gate

The command/HTTP execution runner separates model-only, native multimodal, controlled harness, and open-agent tracks. Inputs and per-trial outputs have SHA-256 receipts. Technical artifact checks are not full aesthetic or cultural evaluation. All required hard constraints (real playable/viewable file, requested content/format/duration, provenance) must pass or the trial score is zero; mandatory gate conflicts or a >=2-point dimension discrepancy require third review. Reviewers receive randomized blind packets with provider labels hidden and a separate private coordinator mapping.

The reviewed fixed-scope score aggregates per-challenge means; the implementation uses 10,000 seeded bootstrap resamples of challenges for a descriptive 95% interval. It is not a population-wide guarantee. Three repeats are required for formal submissions; a single batch is explicitly an exploratory pilot. No synthetic fixture enters the ranked leaderboard. Costs must be billed/verified or marked unknown; no automatic paid calls.
