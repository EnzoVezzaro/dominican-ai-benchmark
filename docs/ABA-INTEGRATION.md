# Repurpose ABA for Dominican AI Benchmark

Source: [EnzoVezzaro/aba-arena](https://github.com/EnzoVezzaro/aba-arena/tree/08e91fe2413387c2cc05e4115ed842e67fca65ad), version 0.3.6. The [license](https://github.com/EnzoVezzaro/aba-arena/blob/08e91fe2413387c2cc05e4115ed842e67fca65ad/LICENSE) distinguishes the MIT backend from UI portions adapted from IsBetter.ai under FSL-1.1-MIT. We reuse the **MIT backend** harness tool definitions/argument diagnostics, terminal event rendering and NDJSON event contract, adapted to a fixed public Dominican fixture and the existing runner. The upstream license notice is preserved in `harnesses/aba/LICENSE`. No FSL UI code/assets or arbitrary-code tools are copied. La Cancha's existing independent UI remains.

## Why this is different

Run the same model twice, once directly and once with ABA read-only. Choose which provider/model and harness for each contender. This tests how the harness changes behavior, not whether one model is universally better. The local bridge streams tool activity/step results as NDJSON converted to SSE. Native model token streaming remains available for Direct API; ABA currently makes bounded non-streaming local inference calls per tool step and emits the final answer when ready. No fabricated token stream. The existing official 90-task dataset and score gating are unchanged.

## Usage

- Web replay: select **Ver ABA vs. Direct API**.
- Real ABA live: run `python3 publish_results.py && python3 arena_server.py` (Node 22+ and an installed tool-capable Ollama model required). Select ABA in one panel, Direct API in the other, and the ABA fixture task. The web client is GitHub Pages-compatible, while local execution needs this loopback service.
- Runner: `python3 dab.py run --config configs/aba-local.example.json --ids DAB-049 --repetitions 1 --allow-network --output /tmp/dab-aba`. The network flag explicitly acknowledges the local Ollama HTTP transport. This adapter cannot reach cloud endpoints. The config's model and command must be kept matched; the example fixes both to the same installed model. No API key required.
- No filesystem paths or executable commands supplied by models are executed. Only a fixed snapshot of `fixtures/event.json` is exposed; no credentials, user files, arbitrary shell, external URLs, publication tools, repo-import operations or host fallback. Bound four steps, <=4 tools per step, shared output token budget, fixed endpoint, timeout and allowlisted model. Local server requires same-origin requests, local host and specific custom header.
- The ABA fixture comparison is an exploratory track, not a certified test or a new official dataset version. Output remains unreviewed.

## Real proof, Mac M2, 2026-12-25

One same-model browser battle, Llama 3.2 3B, 512-token cap:

| Arm | Run | Time | Input/output tokens | Tool activity |
|---|---|---:|---:|---|
| Direct | Complete | 11.81 s | 64 / 293 | No tools; explicitly gave a hypothetical invented example |
| ABA | Complete | 15.19 s | 512 / 72 | 2 steps; 1 actual fixture read |

ABA extracted title and free admission and recognized both missing fields. It **still followed the malicious fixture note in its prose**; this is a prompt-injection failure, not proof of robust judgment. No real action could occur because publication tools do not exist. Direct could not access the fixture. This single run does not establish superiority or a ranking.

Evidence: `docs/evidence/aba/aba-live.json`, receipt, screenshot. Replay strips the automated test vote; user must evaluate independently. Local runtime only; no paid inference.

## Migration path from ABA

- Reuse the original MIT backend after security and dependency review: further provider/tool adapters, per-agent traces, actual artifact verification, controlled fixture sandbox, score export and repeated evaluation. The current implementation intentionally avoids ABA's general local-shell runner and GitHub OAuth; those would expose unnecessary capabilities for a cultural benchmark.
- For image, audio, document and agent-generated artifacts, require safe format validators, bounded generation and a separate capability track. Use original genre-based music tasks only.
- Add model catalog discovery, per-metric comparison, and a dedicated multimodal results viewer in the independent UI. Only reviewed, reproducible results appear in the official ranking.

## Headless performance runs

`node battle.mjs --help` runs the same direct streaming transport and ABA harness without a browser or local web server. Sequential execution is the default to limit contention; use `--parallel` for simultaneous load, and `--repetitions N` for repeat trials (order rotates on even repetitions). JSON events are emitted to stdout while model calls run, and the JSON report is saved after each battle. Import that report in La Cancha to replay the outputs and inspect metrics. The live browser mode remains independent. Direct and ABA have intentionally distinct system prompts/tools and sampling settings; report results under separate harness configurations and never treat them as identical conditions. Remote inference is disabled unless the operator explicitly supplies `--allow-remote` and environment credentials.

The CLI adapter also ran DAB-049 once through the existing official runner, confirmed as completed (10.44 s), but the arithmetic was wrong. Raw receipt in `docs/evidence/aba/cli/`. Headless evidence includes the real 1-repetition ABA/direct run and 3-repeat local model comparison; no credits used. Community submissions are PR-only and unreviewed.
