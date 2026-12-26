# Contributing

We want this benchmark to be useful, funny where appropriate, rigorous, and respectful. Dominican reviewers and contributors from the island and diaspora are especially welcome.

## What to contribute

- New challenge proposals with a clear task and observable evaluation criteria.
- Corrections to language, regional usage, history, food, music, geography, and civic context.
- Alternative valid answers or notes on regional/generational variation.
- Evaluation scripts, reproducibility tooling, and agent adapters.
- Reports showing where a benchmark prompt is ambiguous or rewards the wrong behavior.

## Challenge proposal checklist

A good challenge:
1. Tests a real capability, not trivia alone.
2. Has a self-contained prompt and clear success criteria.
3. Avoids treating one Dominican experience as universal.
4. Does not require the agent to imitate an accent or perform an identity.
5. Separates facts from opinion and uncertainty.
6. Can be evaluated consistently by independent reviewers.
7. Does not depend on undisclosed private information.

## Creative and multimodal contributions

For image and audio challenges, specify the artifact the agent must deliver, objective checks (such as exact text, aspect ratio, duration, file format, loop behavior, or required elements), and subjective qualities that need human review. Never score a text-only description as a generated image or audio file. Avoid requests to imitate a named artist or reproduce copyrighted recordings. Seek reviewers with relevant visual-design or music/audio experience as well as Dominican cultural knowledge.

## Review expectations

- Be specific when proposing a correction; explain the context or provide a reliable source when possible.
- For claims about language, prefer reputable dictionaries, linguistic research, or multiple independent Dominican reviewers.
- For current legal or administrative claims, cite an authoritative, current source.
- Disagreement is expected. Record variation rather than forcing false consensus.
- Do not submit personal data or private conversations without informed permission.

## Tone

“Plátano Power” is playful branding for a serious evaluation. The goal is to test whether AI tools can understand and help Dominican people across contexts—not to gatekeep identity or turn culture into a stereotype.

## Pull requests

Keep changes focused. Update challenge IDs and scoring notes when changing the suite. Explain the motivation, evidence, and any known limitations in the PR description.

## Submit a run or challenge

Use the GitHub issue templates and pull request checklist. Read [RUNBOOK.md](docs/RUNBOOK.md) and [REFERENCES.md](docs/REFERENCES.md). Keep original media consent and licenses explicit, public-dev and future held-out splits separate. Use schema validation with stable IDs. No variants designed merely to ridicule a speaker or infer national identity. Any Dominican regional or diaspora variety is welcome. Reviewed report files must match the dataset hash and include exact scope, independent reviewers and evidence; pending outputs go into pilot history, not the ranked leaderboard. Earn contributor credit for adding useful challenges, harness adapters, fixes and reviews; scores are strictly evidence-derived.

## Contribute a local benchmark run (pull requests only)

Run the headless arena on your own installed models or use the web arena and download its evidence JSON:

```bash
node battle.mjs --contender 'Local|llama3.2:3b|direct' --contender 'Local|qwen2.5:0.5b|direct' --ids DAB-049 --repetitions 3 --max-tokens 512 --out /tmp/local-battle.json
# Inspect every answer and metric before making anything public.
python3 contribute.py --report /tmp/local-battle.json --contributor YOUR_GITHUB_HANDLE --confirm-public
python3 contribute.py --check
```

Fork this repository, create a branch, commit only the resulting `results/submissions/<sha256>.json` file, and open a PR explaining your model revision, device/runtime and conditions. No direct writes to the public ranking, and no API keys, private prompts, host paths or personal data. The validator requires the exact public challenge/dataset, canonical evidence, bounded metadata, and unique run IDs; it screens common key patterns but cannot guarantee all sensitive information is absent. The CI checks structure, not authenticity or cultural quality. All merged submissions remain **submitted_unverified** and appear only in the community feed. Independent reviewers can promote a qualifying run through the existing reviewed-result process and score-gating rules. Use the artifact runner for image/audio/document tasks, with appropriate rights and actual artifacts.

Dataset maintainers: before changing a challenge release, preserve its complete JSON under `datasets/<canonical-sha256>.json`. Community validation uses the exact archived revision so older accepted runs remain inspectable rather than silently being reinterpreted against new tasks.

## License and main-branch policy

The project's original code and documentation are MIT licensed, with preserved notices for the MIT ABA backend materials in `harnesses/aba/LICENSE`. Do not contribute content or model-generated artifacts that you lack permission to redistribute. No IsBetter.ai FSL UI source is included. By contributing, you affirm that you can distribute your contribution under the project's applicable license; third-party notices and restrictions must be documented.

The repository's `main` branch requires a pull request and the passing `verify` check on an up-to-date branch, including administrators. No forced additional approving reviewer is required for the maintainer, and force pushes/deletion of main are disabled. Community evidence stays unverified until reviewed.

For repeatable local Ollama performance evidence, add --native-metrics to the headless command (local direct models only). It records the installed model digest, quantization, runtime, coarse device class, observed model residency and provider phase timings; it does not unload other models or claim a forced cold start. Use separate fixed-output-budget and completion runs, and review the raw answers before scoring. The optional receipt is validated and displayed in community submissions while preserving the previous submission schema when absent.
