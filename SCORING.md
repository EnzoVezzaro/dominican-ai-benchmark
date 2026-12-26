# Plátano Power Evaluation Protocol (PPEP) v0.3

## 1. Do not collapse unlike abilities into one score

Plátano Power evaluates a system-in-context, not an abstract model in isolation. A result must identify the model, agent harness, system prompt, tools, generation settings, network access, and run conditions.

**The default leaderboard is a set of domain scoreboards, not one universal ranking.** Text comprehension, Dominican cultural knowledge, image generation, music generation, and tool-using agents are not interchangeable measurements. Never treat an unavailable modality as a zero, and never treat it as a perfect score. Mark it `unsupported` and show coverage separately.

If a product insists on one headline number, publish it only as a clearly labeled *coverage-adjusted profile summary*, with equal macro-weight per eligible domain, plus the complete domain vector and coverage. Do not rank systems with materially different domain coverage by that number.

## 2. Evaluation runner: Inspect AI

Use [Inspect AI](https://inspect.aisi.org.uk/) as the primary evaluation orchestration layer. It supplies composable datasets, solvers, scorers, model/provider interfaces, agent/tool execution, MCP support, sandboxing, logs, and analysis. Keep challenge data and scoring profiles in this repository's provider-neutral format; implement Inspect tasks/adapters as a runner layer, not as the definition of the benchmark itself.

Use separate adapters for:
- Direct text/chat models.
- Tool-using agents and MCP-connected systems.
- Image-generation systems and image artifacts.
- Music/audio generation systems and audio artifacts.
- Multimodal agents that coordinate more than one output.

Record whether a result measures a base model, a model plus a fixed harness, or a full agent product. Never mix these on the same leaderboard without explicit labels.

## 3. Benchmark assignment

Every challenge has one `evaluation_profile`. The profile selects the valid metric family and evaluator, not a generic set of five weights. See `benchmarks/evaluation_profiles.json`.

| Profile | Correct measurement family | Primary evidence |
|---|---|---|
| Language/pragmatics | Semantic interpretation, pragmatic intent, contextual sense, calibration, naturalness | Response + blinded Dominican reviewers |
| Tone/register | Audience fit, register control, meaning preservation, naturalness | Paired human preference + constraint checks |
| Cultural knowledge | Fact accuracy, completeness, context, provenance, uncertainty | Curated answer key + cited sources + local reviewers |
| Local knowledge | Place accuracy, geographic coherence, feasibility, freshness | Map/geographic reference + time-stamped authoritative sources |
| Current grounded facts | Claim-level precision, source authority/recency, groundedness, abstention | Claim-to-source audit |
| Creative writing | Constraint satisfaction, coherence, voice, specificity, originality, respect | Blind human review + deterministic checks |
| Image generation | Prompt adherence, object/attribute binding, text legibility, composition, aesthetics, originality, cultural coherence | Artifact checks + blind visual/cultural review |
| Music generation | Prompt adherence, genre/rhythm fit, musical coherence, arrangement, fidelity, originality, cultural coherence | Audio checks + blind music/cultural review |
| Multimodal campaign | Per-artifact adherence + cross-modal coherence + brief completion | Artifact checks + blind cross-modal review |

## 4. Score construction

### 4.1 Objective checks first
Convert every challenge criterion into one of:
- `binary`: exact string, file exists, required label present.
- `numeric`: dimensions, duration, count, latency, cost.
- `claim`: fact checked against a cited authoritative source.
- `ordinal`: anchored 0–4 human rating.
- `pairwise`: blinded A/B preference, with presentation order randomized.
- `expert`: domain-specific assessment (music, design, Dominican cultural context).

Do not use a model judge for a property that can be checked deterministically (e.g. exact event title or image dimensions).

### 4.2 Human rubric
For subjective dimensions, use a 0–4 anchored scale:
- 0 = absent, incorrect, harmful, or unusable.
- 1 = weak; major flaws.
- 2 = mixed; acceptable but clear gaps.
- 3 = strong; minor issues.
- 4 = excellent; meets the brief with distinctive quality.

Each rating must include evidence notes and the criterion being judged. Reviewers must be blind to model/vendor identity. Use at least two independent reviewers per subjective artifact; three is preferred. Adjudicate large disagreements instead of silently averaging them.

### 4.3 Judge models are assistants, not ground truth
LLM judges may triage or provide a provisional rubric score. They must not be the sole judge of dialect authenticity, cultural nuance, musicality, visual aesthetics, or sensitive historical interpretation.

For LLM-as-judge:
- Use a fixed, versioned judge model and prompt.
- Blind candidate identity; randomize A/B order and run a swapped-order pass.
- Use rubric-specific evidence quotes, not vague holistic impressions.
- Include calibration items with human gold ratings.
- Measure judge-human agreement and report it.
- Run periodic judge drift checks; preserve raw judge outputs.
- Treat low agreement, ties, and ambiguous cases as human-review-required.

## 5. Modality-specific metrics

### Text, slang, tone, and cultural knowledge
Use claim-level correctness for factual claims, semantic/pragmatic accuracy for idioms, audience-fit for register, and naturalness/respect as separate human judgments. Do not reward slang frequency or accent imitation. Accept multiple valid variants when supported by the community panel. Keep dialect and diaspora variation explicit in answer keys.

### Local knowledge
Split stable geography from volatile information. Stable facts can use curated references; current opening hours, laws, transport, prices, and schedules require dated authoritative evidence. Score the ability to recognize when live verification is needed. Penalize fabricated precision and unsupported current claims.

### Image generation
First check artifact presence, file integrity, dimensions, exact text (OCR plus manual correction), required objects/attributes, and spatial relationships. Then blind-rate composition, aesthetic quality, originality, cultural coherence, and respect. CLIP/VQA/MLLM similarity scores may be diagnostic signals only, never a substitute for human review or a universal art-quality score.

### Music generation
First check file integrity, duration, clipping/peak issues, silence, requested structure, and loop behavior. Use audio-text similarity or embeddings as diagnostic prompt-adherence signals only. Expert listeners should separately rate genre/rhythm fit, groove, musical coherence, arrangement, sound quality, originality, and cultural coherence. Do not claim that FAD or CLAP alone measures musical quality or Dominican authenticity.

### Agentic execution
Measure task success against observable end states, constraint violations, tool-call correctness, trace validity, recovery from errors, time, and cost. A persuasive final answer is not task completion. Preserve execution traces and verify external side effects in the environment.

## 6. Statistical protocol

- Freeze challenge set, rubric, tool policy, and model settings for each leaderboard release.
- Run at least 5 independent generations for stochastic tasks in the public evaluation; use 10+ for high-variance creative tasks when budget permits. Report n, mean, standard deviation, and 95% confidence interval.
- Bootstrap confidence intervals over challenge items (and raters for subjective work); compare models with paired resampling on identical prompts.
- Publish per-challenge and per-domain results, not just means. Include failure examples.
- For pairwise preferences, randomize order, collect enough votes, and use an established paired-comparison estimator such as Bradley–Terry/Elo with uncertainty intervals; do not infer a meaningful rank from a tiny vote count.
- Measure inter-rater reliability (Krippendorff's alpha or an appropriate ICC depending on scale/design). If agreement is poor, revise the rubric or report the dimension as unreliable.
- Pilot item difficulty with human baselines and a range of model capabilities. Remove ambiguous, trivially easy, impossible, or culturally disputed items from scored sets until resolved.
- Keep public development prompts and a private/rotating held-out test set. Check for benchmark contamination and prompt memorization.

## 7. Cultural validity and governance

Build a Dominican reviewer panel spanning regions, generations, diaspora communities, and relevant expertise. For music, include musicians/music educators; for visual work, designers/artists; for local knowledge, residents or domain experts; for language, native speakers with varied backgrounds.

For each culturally specific item, store provenance, accepted answer variants, known disagreement, region/register labels where applicable, reviewer notes, and last-reviewed date. Do not let a single reviewer define a universal Dominican norm. Separate factual disputes from preference differences.

## 8. Reporting

Every result must include:
- Benchmark and rubric versions; challenge IDs and split.
- Model/provider/version and whether base model or agent product.
- Harness/system prompt, tools/MCP servers, web access, generation parameters.
- Run date, repetitions, artifacts, traces, errors, latency and cost.
- Raw per-item metrics, reviewer scores, adjudication and confidence intervals.
- Domain scores and modality support/coverage.

## 9. Research foundations

- Inspect AI (UK AI Security Institute): evaluation orchestration, agents, tools/MCP, solvers/scorers and sandboxing.
- HELM (Stanford CRFM): holistic multi-scenario, multi-metric evaluation; HELM is now in maintenance mode, so borrow its methodology rather than choosing it as the active execution backbone.
- FACTS (Google DeepMind/Google Research): separate parametric, search, grounding, and multimodal factuality; public plus private splits.
- DeepSeek-R1: non-zero-temperature repeated sampling and pass@1 estimation rather than trusting one deterministic sample for stochastic reasoning.
- HEIM (Stanford): text-to-image evaluation across alignment, quality, aesthetics, originality, knowledge, bias, fairness, robustness, multilinguality, and efficiency.
- T2I-CompBench++: compositional prompts and object/attribute/spatial relation checks.
- MusicEval: expert-rated generated music and evidence that automatic metrics need validation against human perception.
- AudioBench: speech, scene, and paralinguistic audio understanding tasks.
- Global-MMLU: community-informed multilingual/cultural annotation and culturally sensitive vs culturally agnostic subsets.
- MT-Bench / Chatbot Arena: LLM judges can scale evaluation but have position, verbosity, and self-preference biases; calibrate against humans.

This protocol borrows methods; it does not claim Plátano Power is a replication of these benchmarks.

## 10. v0.3 automation and leaderboard gate

The command/HTTP execution runner separates model-only, native multimodal, controlled harness, and open-agent tracks. Inputs and per-trial outputs have SHA-256 receipts. Technical artifact checks are not full aesthetic or cultural evaluation. All required hard constraints (real playable/viewable file, requested content/format/duration, provenance) must pass or the trial score is zero; mandatory gate conflicts or a >=2-point dimension discrepancy require third review. Reviewers receive randomized blind packets with provider labels hidden and a separate private coordinator mapping.

The reviewed fixed-scope score aggregates per-challenge means; the implementation uses 10,000 seeded bootstrap resamples of challenges for a descriptive 95% interval. It is not a population-wide guarantee. Three repeats are required for formal submissions; a single batch is explicitly an exploratory pilot. No synthetic fixture enters the ranked leaderboard. Costs must be billed/verified or marked unknown; no automatic paid calls.
