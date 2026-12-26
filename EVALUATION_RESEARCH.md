# Research notes for Plátano Power Evaluation Framework

This document records the methodological sources used to design PPEP v0.3. The project borrows evaluation patterns; it does not claim to reproduce or be endorsed by the cited organizations.

| Work | What we borrow | What it does not solve for us |
|---|---|---|
| [Inspect AI — UK AI Security Institute](https://inspect.aisi.org.uk/) | Composable tasks, datasets, solvers, scorers, model providers, agents, MCP tools, sandboxing, logs. Recommended as the execution backbone. | Dominican cultural validity and modality-specific expert rubrics still need to be built. |
| [HELM — Stanford CRFM](https://crfm.stanford.edu/helm/) | Broad scenario coverage, multiple metrics, standardized conditions and transparent reporting. | HELM entered maintenance mode in June 2026; use as methodology reference, not the main new runner. |
| [FACTS — Google DeepMind / Google Research (2025)](https://storage.googleapis.com/deepmind-media/FACTS/FACTS_benchmark_suite_paper.pdf) | Distinguishes parametric knowledge, search-grounded facts, document grounding and multimodal factuality; combines public/private splits. | Its factuality score is not a measure of cultural fluency or creative quality. |
| [DeepSeek-R1 (2025)](https://arxiv.org/abs/2501.12948) | Repeated non-zero-temperature sampling and pass@1 estimation to account for stochastic outputs. | Its math/reasoning protocol should not be copied blindly for subjective art or music. |
| [HEIM (NeurIPS 2023)](https://arxiv.org/abs/2311.04287) | Multi-aspect image generation evaluation: alignment, quality, aesthetics, originality, reasoning, knowledge, fairness, robustness, multilinguality and efficiency. | Dominican cultural review must be locally authored. |
| [T2I-CompBench++ (TPAMI 2025)](https://doi.org/10.1109/TPAMI.2025.3531907) | Object/attribute binding, spatial relations, numeracy and complex composition checks. | Does not judge whether an image feels culturally grounded or aesthetically strong. |
| [MusicEval (ICASSP 2025)](https://arxiv.org/abs/2501.10811) | Expert ratings to validate automatic text-to-music metrics; 2,748 clips, 13,740 ratings, 14 music experts. | Not a Dominican genre authenticity gold standard. |
| [AudioBench (NAACL 2025)](https://aclanthology.org/2025.naacl-long.218/) | Speech understanding, audio scene understanding and paralinguistic evaluation. | Audio understanding and music generation are separate tasks. |
| [Global-MMLU (ACL 2025)](https://research.ibm.com/publications/global-mmlu-understanding-and-addressing-cultural-and-linguistic-biases-in-multilingual-evaluation) | Community-informed annotation and separation of culturally sensitive and culturally agnostic items. | Spanish translation alone will not create a Dominican benchmark. |
| [MT-Bench / Chatbot Arena (NeurIPS 2023)](https://arxiv.org/abs/2306.05685) | Calibrated LLM-as-judge as a scalable aid, validated against human preferences. | Position, verbosity and self-enhancement bias mean LLM judges cannot be the sole authority. |
| [METR DeepSeek-R1 evaluation](https://evals.alignment.org/evaluations/deepseek-r1-report/) | Realistic agent tasks, human-baselined task duration and explicit caveats about elicitation. | Its autonomous-capability tasks do not substitute for Dominican local task design. |

## Important interpretation

The most important lesson across these works is that **there is no universal metric**. Factuality, instruction following, cultural fluency, image aesthetics, music quality and agent task success need different instruments. A composite score can hide a model that is excellent in one modality and incapable in another. Plátano Power therefore reports a capability profile first and a single number, if ever shown, only as a secondary summary.
