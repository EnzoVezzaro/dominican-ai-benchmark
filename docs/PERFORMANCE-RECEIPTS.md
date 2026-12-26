# Native local performance receipts

The default direct arena retains its existing OpenAI-compatible transport and client first-visible-text / elapsed-time measures. Headless --native-metrics explicitly chooses the installed local Ollama native chat protocol (direct-only contenders, no cloud, no downloads, no credentials). Native durations are reported in nanoseconds; display conversion to ms is separate. Device class is only OS, architecture and rounded RAM GiB; we retain model digest, quantization, Ollama version and observed pre-call residency. No hostname, serial number, local path, prompt-cache claims, or raw environment variables are public. Provider fields missing from a response remain null. A resident model may still differ in prompt-cache reuse or scheduling. Observed residency is not a guaranteed cold/warm policy.

References: [Ollama native chat](https://docs.ollama.com/api/chat), [installed models](https://docs.ollama.com/api/tags), [running models](https://docs.ollama.com/api/ps). Native mode uses temperature 0, seed 42, and a fixed maximum prediction budget. It does not evict models, warm models artificially, download weights or call a paid API. Match transport, model digest, settings, concurrency, prompt, and residency conditions before comparing. The app can import the headless report and show native timing fields alongside client timing. The live default mode does not claim native telemetry.

## Measured on Mac M2, Ollama 0.40.25, 16 GiB, 2026-12-25

A completion check and fixed-budget timing check used the same DAB-049 prompt, Q4_K_M artifacts, sequential execution, with order rotated between repeated rounds.

| Model | 512 cap | Generated tokens | Pre-call resident | Native load | Native prefill | Native decode |
|---|---|---:|---|---:|---:|---:|
| Qwen2.5 0.5B | Complete | 192 | No | 1068.7 ms | 186.3 ms | 1366.9 ms |
| Llama 3.2 3B | Complete | 226 | No | 4578.0 ms | 312.6 ms | 5715.5 ms |

The expected total is RD$770 and change RD$230. Llama gave both values correctly but described “menudo” as an included item rather than the change. Qwen incorrectly added the cash tendered into the total. These are narrow observations on one completed response per model, not independent review or a ranking.

All six 128-token trials were **truncated**, with both models observed resident prior to each request. Native load was 0.5–1.5 ms, prompt evaluation 7.3–89.6 ms. Qwen decode was 73.6, 141.9 and 141.7 tokens/s; Llama 40.6, 40.3 and 40.3 tokens/s. These values reflect the observed device and runtime and must not be attributed to caching alone. They measure fixed-token performance, not answer completeness. No paid credits used.

The original submissions are unchanged. Two new unverified community contributions preserve the public receipts; raw reports and event logs are in docs/evidence/native-metrics/. The validator accepts optional receipt fields only by allowlist and does not change official score eligibility.
