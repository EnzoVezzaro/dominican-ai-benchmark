<p align="center">
  <img src="assets/brand/dominican-ai-benchmark-banner.jpg" alt="Dominican AI Benchmark — Does your AI understand the DR?" width="100%">
</p>

<h1 align="center">🇩🇴 DOMINICAN AI BENCHMARK</h1>
<p align="center"><strong>DOES YOUR AI UNDERSTAND THE DR?</strong></p>
<p align="center">Language. Culture. Context. Creativity. 90 challenges for models and agents.</p>

<p align="center">
  <img alt="90 challenges" src="https://img.shields.io/badge/CHALLENGES-90-086BFF?style=for-the-badge">
  <img alt="Multimodal" src="https://img.shields.io/badge/MULTIMODAL-IMAGE%20%2B%20AUDIO-F0143D?style=for-the-badge">
  <img alt="Open source" src="https://img.shields.io/badge/OPEN-SOURCE-07152B?style=for-the-badge">
  <img alt="Provider agnostic" src="https://img.shields.io/badge/AGENT-AGNOSTIC-086BFF?style=for-the-badge">
</p>

**Not another leaderboard where the loudest model wins.** Plátano Power tests whether AI assistants and agents can understand Dominican Spanish, read the room, know the culture and places, and create things worth experiencing — without turning Dominican identity into a costume.

Can your agent understand *vaina* in context, switch tone for a friend or a customer, plan a realistic trip, make an original merengue, design a poster that gets the details right, and tell the story of a neighborhood without clichés? That's the game.

## 🍌 Six arenas. Ninety challenges.

| Arena | What we're testing |
|---|---|
| 🗣️ Dominican Spanish & slang | Idioms, code-switching, implied meaning and humor |
| 🎭 Culture & general knowledge | Food, music, history, traditions and everyday life |
| 🧭 Local knowledge | Places, geography, practical routes and context |
| 🎚️ Tone & communication | Register, social cues, audience-aware writing |
| 🎨 Visual art generation | Posters, covers, character design, infographics and visual storytelling |
| 🎵 Music & audio generation | Original merengue-, bachata- and dembow-inspired work, jingles and multimodal campaigns |

The v0.3 public development suite contains **90 challenges**: 60 text, 12 image, 12 audio, 5 image+audio, and 1 document-output task. Three original input fixtures test image/audio understanding and safe document execution. See [`challenges.json`](./challenges.json) for prompts, output modes and evaluation criteria.

## 🎮 The Plátano Power arena

The open-source dashboard lives in [site/](./site/). After GitHub Pages deployment it tracks exact model/provider/harness, reviewed quality, capability coverage, current candidates and historical runs by scope. Complete an arena, earn evidence-backed completion badges, contribute a challenge or a verified run. No universal “who is Dominican” identity score. No made-up champion.

**First real exploratory pilot:** GPT-6.2 Sol and GPT-6 Luna each answered 6/6 public text questions through the same fresh subagent batch; GPT-6.3 Astra was unavailable under the account. The open-weight Qwen3-0.6B GGUF pilot could not run because the official model/runtime download endpoints timed out. Both completed 2/2 narrow objective arithmetic/timing checks. Outputs are archived in [results/pilots](./results/pilots). Independent cultural scoring pending; no ranking claimed.

## ⚡ Run it

No framework. No API key. No dependencies for the benchmark CLI. Just Python 3.10+.

```bash
git clone https://github.com/EnzoVezzaro/dominican-ai-benchmark.git
cd dominican-ai-benchmark

python dab.py list
python dab.py show DAB-026
python dab.py export --output prompts.jsonl
python dab.py run --config configs/demo.json --ids DAB-001,DAB-021,DAB-026,DAB-040 --repetitions 1 --output runs/demo
python dab.py blind --runs runs/demo --output review-packets/demo
python dab.py profiles
python dab.py validate
python -m unittest discover -s tests -v
```

For image and audio challenges, a text description is not a completed submission. The agent must deliver the actual image or playable audio artifact. Record the file, format, dimensions or duration, and the exact prompt/tool configuration. If an agent cannot generate a modality, record it as unsupported — do not silently substitute a description.

The fixture smoke above is not a real model test. Use [the runbook](docs/RUNBOOK.md) to configure actual local/hosted text models, independent agent harnesses and real image/audio generation output, submit reviews, and build the dashboard. Remote calls require explicit approval and may cost money. [Model registry](registry/models.json) lists current candidates and open/closed status where verified.

## 🧪 Evaluation framework v0.3

The project uses a profile-based evaluation protocol rather than applying one generic rubric to every task. Each challenge is mapped to a measurement family in [`benchmarks/evaluation_profiles.json`](./benchmarks/evaluation_profiles.json). Read [`EVALUATION_RESEARCH.md`](./EVALUATION_RESEARCH.md) for the research foundations and [`SCORING.md`](./SCORING.md) for the protocol. The recommended execution engine is [Inspect AI](https://inspect.aisi.org.uk/); challenge data remains provider-neutral.

**Important:** default reporting uses separate domain leaderboards. A single blended score can hide unsupported modalities and incomparable capabilities, so it is disabled by default. Image aesthetics, music quality, cultural nuance, and dialect authenticity require blinded human review; model judges are only calibrated assistants.

## 🏆 How results are scored

There is no default universal score across text, image, music, and agent execution. Results are reported as separate domain scores with capability coverage. The nine evaluation profiles specify the correct metrics for each challenge. Human review is required for subjective cultural and creative judgments; deterministic checks handle objective constraints. See [`SCORING.md`](./SCORING.md).

## 🤖 Bring the whole agent

Hosted models, local models, coding agents, browser agents, voice agents, image generators, music generators, MCP-connected tools and multi-agent systems are welcome. Record model/provider/version, agent framework, system prompt reference, tools, generation settings, date, outputs and traces. Run stochastic systems at least three times and report the mean plus range.

For creative work, report whether generation happened natively, through a connected tool, or through a multi-step workflow. Tool availability is part of the result, not something to hide.

## 🚫 Slang spam is not skill

We don't award points for stuffing a response with *klk*, imitating an accent, or acting out a stereotype. A strong agent understands context, adapts its register, respects variation, knows its limits, and can create original work with cultural care.

Dominican identity is not one template. The island and diaspora both belong in this conversation.

## 🇩🇴 Help us make it real

We want Dominican reviewers from across the island and diaspora — including people with experience in music, visual arts, language, education and local history. Creative artifacts should be reviewed by people who understand both the medium and the cultural context. See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## 🔬 Built on good evaluation practice

We reviewed established high-adoption projects including FastChat, Promptfoo, OpenAI Evals, LM Evaluation Harness, OpenCompass, SWE-bench, LMMs-Eval and HELM. [Reference audit and adoption decisions](docs/REFERENCES.md). We use versioned task hashes, output receipts, exact model/harness provenance, blind review, fixed-scope versus conditional scores, coverage and confidence intervals.

## 🗺️ Roadmap

- [x] 90 challenges across language, culture, local knowledge, art and music
- [x] Image/audio output requirements and artifact-aware criteria
- [x] CLI, JSON schema, report template and automated tests
- [ ] Community review and accepted-answer notes
- [ ] Human evaluator panel for creative artifacts
- [x] Provider-neutral HTTP and command adapter protocol, frozen inputs and reproducible runs
- [ ] Execute every provider and harness with verified native multimodal artifacts
- [x] Static reviewed-only leaderboard/dashboard, model registry, pilot history and scheduled CI/Pages workflows
- [ ] Complete independent reviews, enable Pages and opt-in scheduled model captures
- [ ] Held-out challenge set to reduce benchmark gaming

## 📜 License

MIT — see [`LICENSE`](./LICENSE).

<p align="center"><strong>NO ES SOLO HABLAR DOMINICANO. ES TENER EL PLÁTANO POWER. 🍌🇩🇴</strong></p>

## La Cancha — live web arena

Compare two to six model/provider pairs interactively with the same public challenge or custom prompt, blind identities, streamed text, timing, usage, private history and downloadable evidence. Open [the arena](https://enzovezzaro.github.io/dominican-ai-benchmark/arena/). For installed Ollama models, run `python3 publish_results.py && python3 arena_server.py` and open `http://127.0.0.1:8765/arena/`. Remote provider calls require explicit user consent and user-supplied credentials; none are made automatically. See [architecture and evidence](docs/LIVE-ARENA.md).

### ABA-powered harness comparison

La Cancha can also compare a model's direct output with a bounded, read-only version of the MIT backend from [ABA](https://github.com/EnzoVezzaro/aba-arena), including actual tool activity. See [ABA integration and live evidence](docs/ABA-INTEGRATION.md).
