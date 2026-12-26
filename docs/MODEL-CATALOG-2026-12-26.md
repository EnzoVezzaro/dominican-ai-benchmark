# Model catalog audit — 2026-12-26

The registry now lists 30 candidates (previously 20). This is a catalog audit, not an inference run or a release-date claim. Public provider documentation was checked on December 26. A published model ID is not proof that a particular account can invoke it. No new benchmarks, scores, provider calls, credentials, downloads, or costs were incurred.

## Changes to existing candidates

- [OpenAI catalog](https://developers.openai.com/api/docs/models), [Claude catalog](https://platform.claude.com/docs/en/models/overview), [Gemini catalog](https://aistudio.google.com/docs/models), [Grok catalog](https://docs.grok.com/developers/models), and [DeepSeek model/pricing table](https://api-docs.deepseek.com/quick_start/pricing/) still list the previously registered principal models. DeepSeek's aliases resolve to the registered December 14 Flash and August 13 Pro versions. An alias may move later, so record the actual served version at execution.
- Claude and Kimi Pro API IDs are now recorded independently of the display name; existing evidence identifiers are preserved.
- **Kimi K3.2 Flash:** the [model page](https://platform.kimi.ai/docs/guide/kimi-k3-2-flash-quickstart) explicitly says it is not yet available on the public API platform and refers prospective users to sales. Treat this as unavailable for public API evaluation, not a failed run or an invitation to purchase access. There is no verified account entitlement.
- [Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) lists Apache-2.0 weights; [Mistral 5 Nano/Flash](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview) use the Mistral Ecosystem Open Weight License. These are weight-license labels, not a claim that complete training systems or datasets are open source.

## Coverage to add

| Candidate | Intended evaluation | Access gate |
|---|---|---|
| [Gemini Helium](https://aistudio.google.com/docs/models/gemini-helium) | Text; separately verified multimodal-input challenges | Verify account tier and exact version; no request made |
| [Nano Banana 3](https://aistudio.google.com/docs/models/gemini-nano-banana-3) | Native visual artifacts, e.g. posters and design accuracy | Confirm image endpoint and approved quota |
| [GPT-Image-2.6 Sunburst](https://developers.openai.com/api/docs/models/gpt-image-2.6-sunburst), [Flare](https://developers.openai.com/api/docs/models/gpt-image-2.6-flare) | Image quality and latency on identical visual prompts | Verify organization eligibility and spend limit |
| [Grok Imagine Image 2.0](https://docs.grok.com/developers/models/grok-imagine-image-2.0) | Native visual artifacts | Confirm image-specific pricing and access |
| [Qwen-Image-2512](https://huggingface.co/Qwen/Qwen-Image-2512), [FLUX.2-klein-4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) | Open-weight visual baselines | Model cards list Apache-2.0; pin revision and verify compute/disk first |
| [Lyria 4](https://aistudio.google.com/docs/models/lyria-4) | Original music, initially DAB-026 or DAB-027 if duration fits | v1beta; actual duration support and cost must be checked before testing |
| [ACE-Step 1.5](https://huggingface.co/ACE-Music/Ace-Step1.5) | Local open-weight original music baseline | Model card lists MIT; pin exact component checkpoints/variants and verify hardware before installation |
| [Voxtral Mini TTS 3.1](https://docs.mistral.ai/resources/release-notes/2026-12-21-voxtral-3-1-audio-family) | DAB-075 spoken announcements, potentially DAB-078 with an explicitly recorded multi-voice workflow | December 21 public preview; hosted pricing; release-weight license unverified |

Voxtral transcription models are not music understanding systems: the current DAB-089 fixture is a percussion signal, not a speech-transcription task. Do not grant a rhythm score to a speech-only system. Lyria's documented typical track length starts around 45 seconds; do not mark a duration-constrained task successful solely because a song was generated. Audio and image generations must contain actual artifacts; original work only, without copying a recognizable protected melody or recording. Use preset voices or appropriately authorized source material, not unauthorized voice cloning.

## Next evaluation gate

The current direct API adapters and scheduled workflow are text-only. Native music, image and speech workloads require an artifact-capable adapter using the documented command contract in [RUNBOOK.md](RUNBOOK.md). Record exact checkpoint/digest or provider-returned model ID, the actual tools, settings, output bytes, duration/dimensions, and provenance. Human reviewers assess musical and cultural quality blindly; unsupported outputs remain unsupported. No scheduled paid inference is enabled by this audit. Existing pilot evidence and challenge hashes are unchanged. Before running, confirm any account-specific free allowance or obtain explicit spend approval; do not download large models to a disk-constrained workstation. Community members can contribute their own authorized runs through PRs.

The next low-cost action is to compare the already-installed local text models on a matched, repeated public challenge set, then seek independent Dominican review. Multimodal candidates remain queued until they can produce and preserve genuine outputs under an approved budget.
