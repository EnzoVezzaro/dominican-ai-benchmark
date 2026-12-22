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

For a challenge where a dimension is not applicable, redistribute its weight proportionally across applicable dimensions and document the adjustment.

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
- Overall Plátano Power: arithmetic mean of all 40 challenge scores.
- Also publish separate text/language, culture/local-knowledge, image, audio and multimodal scores.
- Report unsupported modalities separately. Do not hide missing capability inside a single overall score.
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
