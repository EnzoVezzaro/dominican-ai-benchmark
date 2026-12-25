# What we learned from established benchmarks

GitHub star counts below are rounded values displayed on the official project repositories when checked on December 25, 2026. Popularity is a signal of adoption, not proof that an evaluation is valid. We reviewed the projects' public descriptions and documentation and adopted their principles, not their datasets or code.

| Reference | GitHub stars | Design lesson for Plátano Power |
|---|---:|---|
| [FastChat / original Chatbot Arena](https://github.com/lm-sys/FastChat) | ~39.6k | Separate head-to-head human preferences from fixed task scores; show evidence and preserve uncertain rankings. Blind labels, randomized order, a future paired arena with ties, never treat one vote as cultural truth. |
| [Promptfoo](https://github.com/promptfoo/promptfoo) | ~28.9k | Declarative model configs, provider adapters, adversarial tests, CLI/CI automation, explicit pass/fail evidence. Implemented bounded config-driven runner, CI and provider/agent separation. |
| [OpenAI Evals](https://github.com/openai/evals) | ~20.0k | Open registry of repeatable evaluation tasks and clearly owned evaluation data. Implemented JSON/schema checks, public contributions and provenance rules. |
| [EleutherAI LM Evaluation Harness](https://github.com/EleutherAI/lm-evaluation-harness) | ~14.7k | Keep model adapters, task definitions, prompts and aggregation independent; fix version, seed, scope. Implemented direct/command adapter protocol, dataset hash, per-trial receipts and fixed scopes. |
| [OpenCompass](https://github.com/open-compass/opencompass) | ~7.7k | Broad model/dataset matrix, track exact coverage rather than cherry-pick best runs. Implemented catalog, provider config, per-modality coverage and inventory snapshots. |
| [SWE-bench](https://github.com/SWE-bench/SWE-bench) | ~6.4k | Real deliverables and reproducible environment tests, not just prose. Implemented image/audio/document artifact gate, input hash and output receipts, actual sandbox document exercise. Model vs harness remains separate. |
| [OpenAI simple-evals](https://github.com/openai/simple-evals) | ~4.7k | Keep a lean baseline approachable to contributors before adding a large dependency stack. DAB core stays Python stdlib. |
| [LMMs-Eval](https://github.com/EvolvingLMMs-Lab/lmms-eval) | ~4.5k | Evaluate multimodal understanding separately from generation. Implemented frozen original image/audio inputs, declared input/output capability checks, and actual generation artifact requirements. |
| [MTEB](https://github.com/embeddings-benchmark/mteb) | ~3.6k | Separate language/modality axes and dataset contributions; a future Dominican retrieval/embedding track must be separately versioned and ranked. |
| [BIG-bench](https://github.com/google/BIG-bench) | ~3.2k (archived) | Community-authored tasks with documented intent, provenance, evaluation logic and variety; our issue templates collect these fields. |
| [Stanford HELM](https://github.com/stanford-crfm/helm) | ~3.0k | Evaluate transparently across axes, not merely accuracy; display coverage, conditional and fixed-scope quality, latency and uncertainty. |
| [Arena-Hard-Auto](https://github.com/Arena-OSS/arena-hard-auto) | ~1.1k | Carefully constructed challenging subsets; future privately maintained, versioned challenge sets and pairwise human review alongside public development set. |

## What exists now vs next

**Implemented:** reproducible public development set, direct adapters (OpenAI-compatible, Responses, Anthropic, Gemini), general command harness, original multimodal inputs, validated artifacts, separate blind review packet/mapping, scores/coverage/cluster bootstrap, pilot evidence, catalog, static dashboard and scheduled validation. A synthetic transport fixture is explicitly excluded from ranked reports.

**Next:** consented real Dominican recordings across regions/diaspora; broader corpus with independent authors; blind held-out variants under versioned hashes; verified native image/music/audio providers and their exact model versions; paired human preference arena with ties and agreement; robust sandbox isolation for open agents; independently verified community runs and measured provider costs. Do not add a frontier model to the leaderboard just because it was listed in a catalog. No protected songs, artist imitation, private data or unlicensed media.
