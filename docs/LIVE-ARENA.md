# La Cancha: interactive comparison lab

This is an independent implementation inspired by publicly observable workflows on [IsBetter.ai](https://isbetter.ai/) and its [repository and license](https://github.com/midudev/isbetter.ai). The reference offers parallel responses, blind comparison, token timing, cost estimates and local history. Its FSL-1.1-MIT license has a competing-product restriction. We did not copy its source, CSS, assets, database, or implementation; our MIT code uses native browser APIs and our own dataset, results format and theme.

## Run

- Hosted page: `/arena/` under the repository's GitHub Pages deployment.
- Local: from the repository, execute `python3 publish_results.py && python3 arena_server.py`, then open `http://127.0.0.1:8765/arena/`. Ollama must already be running, and models must be installed. No model is downloaded automatically.
- Up to six distinct provider/model pairs, one unmodified official text prompt or a free prompt, shuffled blind labels, streamed answers, elapsed time to first visible text, full elapsed time, provider-reported token counts, estimated throughput and optional user-entered unit prices. A vote can reveal the identities; saved history and JSON exports are voluntary and local.
- Real provider calls are explicitly authorized in the UI for each remote battle, and keys live only in the current page's input/memory. No keys in history or exports; no external SDK, analytics or proxy. Pricing estimates are not billing guarantees (reasoning/caching/special fees can differ). The hosted site can run supported CORS-enabled providers directly; local cross-origin access depends on browser and Ollama CORS configuration. On the owner's Mac, Ollama's public-origin preflight returned 403, so use the loopback server for actual local inference rather than weakening Ollama's origin policy.
- The local server only relays to the fixed Ollama endpoint, requires loopback Host, same-origin POST and custom header, checks installed models and token/prompt limits; no shell execution or remote credential relay. Never expose it to the network.
- Provider protocol references: [OpenAI Responses](https://platform.openai.com/docs/api-reference/responses-streaming), [Anthropic streaming](https://platform.claude.com/docs/en/build-with-claude/streaming), [Gemini API](https://ai.google.dev/api/generate-content), [Ollama](https://docs.ollama.com/api/openai-compatibility).

## Evidence and limitations

Browser tests on M2 Mac / Chrome ran Qwen2.5 0.5B and Llama 3.2 3B through the actual Ollama relay with the same two public prompts. First run DAB-001: both reached the 128-token cap. Second DAB-049: Llama completed (138 output tokens); Qwen reached the 512-token cap. Both were actual locally generated outputs, $0 API spend. Neither got DAB-049 correct: the expected total is RD$770 and change RD$230; this is a narrow objective check, not a full score. See `docs/evidence/arena/` for full responses, timing, desktop/mobile screenshots and browser receipts. The vote in the smoke test is an automated interaction check, not a quality judgment. Public replay removes that vote and is labeled historical. The two runs are exploratory; not scored or eligible for leaderboards. Timing includes queuing, provider processing, and browser rendering; compare only under matched conditions.

Transport fixtures cover Responses, Anthropic, Gemini and Chat Completions events; real remote API calls, different browser CORS policies, and other providers still need independent verification. Multimodal artifact generation, agent/harness execution, live executable code previews and public cross-user voting/sharing are future integrations. Existing CLI runner handles multimodal and harness evidence without promoting browser votes to official scores. Do not execute arbitrary model-output code or upload customer prompts by default.

## Next phases

1. Bind artifact-specific generation adapters to the existing benchmark runner, consent and safe image/audio previews. Original genre-only music tasks; no protected music assembly.
2. Add a local authenticated harness gateway with per-tool allowlists, sandboxed execution and exact manifests; do not expose arbitrary shell access.
3. Opt-in public evidence submission and reviewed aggregate leaderboard, deduplicate and retain datasets/versions. Separate private battles, demos, exploratory runs and independent reviewed results.
4. Expand provider model discovery on demand (without inference), pricing provenance, parallel traces and browser-compatible benchmark batch runs.
