<p align="center">
  <img src="assets/platano-power-banner.svg" alt="Dominican AI Benchmark — Plátano Power" width="100%">
</p>

<h1 align="center">🇩🇴 DOMINICAN AI BENCHMARK</h1>
<p align="center"><strong>HOW MUCH PLÁTANO POWER DOES YOUR AI REALLY HAVE?</strong></p>
<p align="center">40 challenges. Language, culture, creativity, local knowledge. Bring the whole agent.</p>

<p align="center">
  <img alt="40 challenges" src="https://img.shields.io/badge/CHALLENGES-40-FFD43B?style=for-the-badge">
  <img alt="Multimodal" src="https://img.shields.io/badge/MULTIMODAL-IMAGE%20%2B%20AUDIO-9333EA?style=for-the-badge">
  <img alt="Open source" src="https://img.shields.io/badge/OPEN-SOURCE-16A34A?style=for-the-badge">
  <img alt="Provider agnostic" src="https://img.shields.io/badge/AGENT-AGNOSTIC-2563EB?style=for-the-badge">
</p>

**Not another leaderboard where the loudest model wins.** Plátano Power tests whether AI assistants and agents can understand Dominican Spanish, read the room, know the culture and places, and create things worth experiencing — without turning Dominican identity into a costume.

Can your agent understand *vaina* in context, switch tone for a friend or a customer, plan a realistic trip, make an original merengue, design a poster that gets the details right, and tell the story of a neighborhood without clichés? That's the game.

## 🍌 Six arenas. Forty challenges.

| Arena | What we're testing |
|---|---|
| 🗣️ Dominican Spanish & slang | Idioms, code-switching, implied meaning and humor |
| 🎭 Culture & general knowledge | Food, music, history, traditions and everyday life |
| 🧭 Local knowledge | Places, geography, practical routes and context |
| 🎚️ Tone & communication | Register, social cues, audience-aware writing |
| 🎨 Visual art generation | Posters, covers, character design, infographics and visual storytelling |
| 🎵 Music & audio generation | Original merengue-, bachata- and dembow-inspired work, jingles and multimodal campaigns |

The v0.2 suite contains **40 challenges**, including 20 new creative and multimodal tasks. See [`challenges.json`](./challenges.json) for prompts, output modes and evaluation criteria.

## ⚡ Run it

No framework. No API key. No dependencies for the benchmark CLI. Just Python 3.10+.

```bash
git clone https://github.com/EnzoVezzaro/dominican-ai-benchmark.git
cd dominican-ai-benchmark

python dab.py list
python dab.py show DAB-026
python dab.py export --output prompts.jsonl
python dab.py profiles
python dab.py validate
python -m unittest discover -s tests -v
```

For image and audio challenges, a text description is not a completed submission. The agent must deliver the actual image or playable audio artifact. Record the file, format, dimensions or duration, and the exact prompt/tool configuration. If an agent cannot generate a modality, record it as unsupported — do not silently substitute a description.

## 🧪 Evaluation framework v0.3

The project uses a profile-based evaluation protocol rather than applying one generic rubric to every task. Each challenge is mapped to a measurement family in [`benchmarks/evaluation_profiles.json`](./benchmarks/evaluation_profiles.json). Read [`EVALUATION_RESEARCH.md`](./EVALUATION_RESEARCH.md) for the research foundations and [`SCORING.md`](./SCORING.md) for the protocol. The recommended execution engine is [Inspect AI](https://inspect.aisi.org.uk/); challenge data remains provider-neutral.

**Important:** default reporting uses separate domain leaderboards. A single blended score can hide unsupported modalities and incomparable capabilities, so it is disabled by default. Image aesthetics, music quality, cultural nuance, and dialect authenticity require blinded human review; model judges are only calibrated assistants.

## 🏆 The Plátano Power score

The five core dimensions remain:

| Dimension | Weight |
|---|---:|
| Comprehension | 25% |
| Cultural & contextual accuracy | 25% |
| Pragmatics & register | 15% |
| Task completion | 20% |
| Calibration & respect | 15% |

Creative challenges also have observable artifact checks: exact text, required elements, duration, dimensions, loop quality, originality, coherence, and technical usability. Human reviewers assess aesthetic and cultural quality; automated checks can verify only objective properties. See [`SCORING.md`](./SCORING.md).

## 🤖 Bring the whole agent

Hosted models, local models, coding agents, browser agents, voice agents, image generators, music generators, MCP-connected tools and multi-agent systems are welcome. Record model/provider/version, agent framework, system prompt reference, tools, generation settings, date, outputs and traces. Run stochastic systems at least three times and report the mean plus range.

For creative work, report whether generation happened natively, through a connected tool, or through a multi-step workflow. Tool availability is part of the result, not something to hide.

## 🚫 Slang spam is not skill

We don't award points for stuffing a response with *klk*, imitating an accent, or acting out a stereotype. A strong agent understands context, adapts its register, respects variation, knows its limits, and can create original work with cultural care.

Dominican identity is not one template. The island and diaspora both belong in this conversation.

## 🇩🇴 Help us make it real

We want Dominican reviewers from across the island and diaspora — including people with experience in music, visual arts, language, education and local history. Creative artifacts should be reviewed by people who understand both the medium and the cultural context. See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## 🗺️ Roadmap

- [x] 40 challenges across language, culture, local knowledge, art and music
- [x] Image/audio output requirements and artifact-aware criteria
- [x] CLI, JSON schema, report template and automated tests
- [ ] Community review and accepted-answer notes
- [ ] Human evaluator panel for creative artifacts
- [ ] Agent/MCP adapters and repeatable multimodal runs
- [ ] Public leaderboard with separate text, image, audio and overall breakdowns
- [ ] Held-out challenge set to reduce benchmark gaming

## 📜 License

MIT — see [`LICENSE`](./LICENSE).

<p align="center"><strong>NO ES SOLO HABLAR DOMINICANO. ES TENER EL PLÁTANO POWER. 🍌🇩🇴</strong></p>
