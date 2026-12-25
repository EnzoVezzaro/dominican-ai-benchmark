# Run, evaluate and submit

## Local, dependency-free test

```sh
python3 -m unittest discover -s tests -v
python3 dab.py list
python3 dab.py run --config configs/demo.json --ids DAB-001,DAB-021,DAB-026,DAB-040 --repetitions 1 --output runs/demo
python3 dab.py blind --runs runs/demo --output review-packets/demo
```

This artificial transport fixture is **not a model result**. It proves one supported text response and three explicit unsupported artifact modes. Never rank it.

## Direct models

```sh
python3 configure.py --provider Ollama --model YOUR_INSTALLED_MODEL --output /tmp/dab-local.json
python3 dab.py run --config /tmp/dab-local.json --ids DAB-001,DAB-005,DAB-014,DAB-041,DAB-049,DAB-086 --repetitions 3 --output runs/local-pilot
```

Use the documented API endpoint and actual immutable model revision when supported; `--provider` selects the adapter in [configs/providers.json](../configs/providers.json). The OpenAI Responses adapter is preferred for current OpenAI models; compatible providers use Chat Completions. Anthropic Messages and Gemini generateContent direct text adapters are also available. Their request/response contracts have mock unit tests, not live credentials verification. See [OpenAI models](https://developers.openai.com/api/docs/models), [Anthropic Messages](https://platform.claude.com/docs/en/api/messages), [Gemini API](https://ai.google.dev/gemini-api/docs/models), and each catalog URL in the provider config.

Remote runs require `--allow-network`, a provider credential in an environment variable, and owner approval for spending. Do not assume any hosted or open-weight endpoint is free. For paid providers use a provider-side budget/limit first. No secret values are recorded. Do not commit keys, .env, private prompts, prompt histories or logs.

## Harness contract

Use `configs/agent.example.json` to attach Codex, Claude Code, Gemini CLI, OpenCode, Cline, Kimi Code, Agentix, your local runner or a specialized visual/audio model. Adapter must take one JSON request on stdin and return one JSON object on stdout; the runner sets a unique working directory and DAB_ARTIFACT_DIR. Dependencies and tools are the adapter author's responsibility. No implicit shell; declared argv is executed only by the operator. The runner does not sandbox a hostile command or enforce its network policy; use a restricted VM/container, no credentials beyond strictly required ones, no external publishing, and a fixed tool policy. Do not allow model output to trigger arbitrary commands.

Input:
```json
{"protocol":"dab-agent/v1","challenge_id":"DAB-021","prompt":"...","output_mode":"image","repetition":1,"seed":42,"inputs":[]}
```
Output:
```json
{"status":"completed","text":"Original description or transcript","artifacts":[{"kind":"image","path":"poster.png"}],"usage":{"input_tokens":123,"output_tokens":456}}
```
Image output must be PNG/JPEG with valid format/dimensions; audio must be WAV (or a validated audio stream via ffprobe); documents must be small UTF-8 text/JSON/CSV. Each actual artifact path is relative to the working directory, no symlinks or traversal. Return all requested artifacts, include transcripts/manifests as text or additional document files; explicit mandatory-gate human review checks count, exact dimensions, durations, content, originality/provenance. A valid file header alone is not evidence of quality.

Use explicit `input_capabilities`, `capabilities`, track and tools. The runner's seed is a reproducibility label, not a guarantee that a provider accepted a sampling seed (the current direct adapters do not pass seed parameters). For fixed-scope comparisons, submit exact same IDs, repetitions, model/version, prompts, tools/network/budget and host details. Model-only defaults to all eligible text-only prompts; explicit subsets are labeled. Input understanding is distinct from creative generation.

## Blind judging and reporting

```sh
python3 dab.py blind --runs runs/system-a runs/system-b --output review-packets/session
python3 dab.py score --run runs/system-a --ratings ratings.json --mapping review-packets/session/PRIVATE-coordinator-map.json --output report-a.json
```

Share the review packet and its inputs/artifacts **without** the coordinator map or raw provider runs. Reviewers may see model self-identification embedded in output; report blinding failures. Use at least two independent reviewers, one with relevant Dominican context and one medium-specific specialist for creative tasks. Each rating row:
```json
{
  "blind_id":"actual-packet-id",
  "reviewer_id":"pseudonym-a",
  "dimensions":{"comprehension":4,"cultural_context":4,"pragmatics_register":4,"task_completion":4,"calibration_respect":5},
  "mandatory_gate_passed":true,
  "notes":"Concrete cited evidence; verify every hard requirement.",
  "reviewer_method":"human"
}
```
No post-hoc N/A weights. Disagreement of two or more points or a hard-gate conflict requires a third adjudicating rating. Preserve raw ratings. Report confidence interval across challenges, not token samples. Fixed-scope quality stays null until every completed trial is reviewed. Noncompletion remains in denominator. Each error/unsupported status is reported; do not convert account access issues into cultural judgments.

Reviewed reports can be contributed under results/reviewed/ after human/provenance verification. Keep evidence artifacts under appropriate permission/license; do not publish model outputs containing personal or copyrighted material. Current pilot batches in results/pilots/ are actual six-question outputs and awaiting independent review, not a leaderboard. Report actual billed input/output/tool costs only when verifiable; missing usage is unknown, not zero.

## Automation and dashboard

- `validate.yml`: every PR, main push and daily public schedule guard; unit + smoke + build JSON.
- `pages.yml`: main, daily and manual dashboard refresh via GitHub Pages (configure Pages Source: GitHub Actions in repo settings after approval).
- `benchmark.yml`: manual bounded provider run only when approve_usage is selected, uploads raw/pending-review artifacts. Scheduled inventory GETs only when repository variable DAB_DISCOVERY_ENABLED=true and selected credentials exist. No inference charges from default scheduled CI. Weekly scheduled inference is disabled unless the owner sets DAB_APPROVED_SCHEDULE=true together with the exact DAB_SCHEDULE_PROVIDER, DAB_SCHEDULE_MODEL, DAB_SCHEDULE_IDS, adds its credential, and approves the cost externally. Provider-side spend limits are essential. To stop, turn off the variable.
- `discover_models.py`: captures one catalog page per configured provider, explicitly flags pagination and absent credentials. It does not mean a model is runnable or free and never mutates the curated registry. New models are queued for review, not assigned scores. Catalog snapshots and raw runs are GitHub Actions artifacts; durable reviewed results are contributed as PR files and retained in the landing history.
- `publish_results.py`: builds site/data/results.json from explicit archived reports/pilots and catalog registry; synthetic fixtures excluded. No invented ranking and no mixing benchmark versions/tracks/scopes.
