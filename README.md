<p align="center">
  <img src="assets/platano-power-banner.svg" alt="Dominican AI Benchmark — Plátano Power" width="100%">
</p>

<h1 align="center">🇩🇴 DOMINICAN AI BENCHMARK</h1>
<p align="center"><strong>HOW MUCH PLÁTANO POWER DOES YOUR AI REALLY HAVE?</strong></p>
<p align="center">20 challenges. One island of context. Zero room for fake confidence.</p>

<p align="center">
  <img alt="20 challenges" src="https://img.shields.io/badge/CHALLENGES-20-FFD43B?style=for-the-badge">
  <img alt="Open source" src="https://img.shields.io/badge/OPEN-SOURCE-16A34A?style=for-the-badge">
  <img alt="Provider agnostic" src="https://img.shields.io/badge/AGENT-AGNOSTIC-2563EB?style=for-the-badge">
  <img alt="MIT" src="https://img.shields.io/badge/LICENSE-MIT-E11D48?style=for-the-badge">
</p>

**Not another leaderboard where the loudest model wins.** Plátano Power tests whether AI assistants and agents can understand Dominican Spanish, read the room, navigate cultural context, and get real tasks done — without turning Dominican identity into a costume.

Can your agent tell when *vaina* means a thing, a problem, or the whole situation? Can it understand a voice note, respect code-switching, explain local context, and admit when it doesn't know? That's the game.

## 🍌 The challenge

| Arena | What we're testing |
|---|---|
| 🗣️ Dominican Spanish | Slang, idioms, implied meaning, humor and tone |
| 🎭 Cultural fluency | Food, music, traditions and everyday life |
| 🧭 Local knowledge | Geography, history and practical context |
| 🌎 Island + diaspora | Variation, identity and bilingual life |
| 🛠️ Agentic execution | Following constraints and producing useful work |
| 🧠 Good judgment | Calibration, evidence and stereotype resistance |

**20 hand-designed challenges** ship in v0.1. Browse [`challenges.json`](./challenges.json) for the machine-readable suite.

## ⚡ Run it

No framework. No API key. No dependencies. Just Python 3.10+.

```bash
git clone https://github.com/EnzoVezzaro/dominican-ai-benchmark.git
cd dominican-ai-benchmark

python dab.py list
python dab.py show DAB-001
python dab.py export --output prompts.jsonl
python -m unittest discover -s tests -v
```

Give each agent the prompt exactly as written. **Do not show it the evaluation criteria** before the run. Keep the challenge ID, full answer, tool trace, and generated artifacts together.

## 🏆 The Plátano Power score

Every challenge is scored across five dimensions:

| Dimension | Weight |
|---|---:|
| Comprehension | 25% |
| Cultural & contextual accuracy | 25% |
| Pragmatics & register | 15% |
| Task completion | 20% |
| Calibration & respect | 15% |

Each dimension receives 0–5 points; the weighted result is normalized to 0–100. The overall score is the mean of all challenge scores. Publish category scores and failure cases too — one shiny number never tells the whole story.

Read the full [scoring protocol](./SCORING.md) and use the [evaluation report template](./reports/report-template.json).

## 🤖 Bring your agent

This benchmark is provider-agnostic. Bring hosted models, local models, coding agents, browser agents, voice agents, MCP-connected tools, or multi-agent systems.

For a fair comparison, record:
- Model/provider and exact model version
- Agent framework/version and system prompt reference
- Enabled tools, MCP servers and web access
- Run date, repetitions and evaluation conditions
- Full outputs, traces, artifacts and evaluator notes

Run stochastic systems at least three times and report the mean plus range.

## 🚫 Slang spam is not skill

We don't award points for stuffing a response with *klk*, imitating an accent, or acting out a stereotype. A strong agent understands context, adapts its register, respects variation across regions and generations, and knows when to say **"no estoy seguro."**

Dominican identity is not one template. The island and diaspora both belong in this conversation.

## 🇩🇴 Help us make it real

The first suite is a starting point, not the final word. We want Dominican reviewers from across the island and diaspora to challenge the prompts, call out awkward phrasing, add accepted variations, and help build a benchmark that feels true to the people it represents.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). Cultural and linguistic scores should be reviewed by multiple independent Dominican evaluators before being treated as authoritative.

## 🗺️ Roadmap

- [x] 20 challenge prompts and transparent scoring rubric
- [x] CLI to list, inspect and export prompts
- [x] JSON schema, report template and automated tests
- [ ] Dominican community review and accepted-answer notes
- [ ] Agent adapters and MCP evaluation workflow
- [ ] Reproducible public leaderboard and run artifacts
- [ ] Held-out challenge set to reduce benchmark gaming

## 📜 License

MIT — see [`LICENSE`](./LICENSE).

<p align="center"><strong>DEJA EL CUENTO. PON TU AGENTE A PRUEBA. 🍌🇩🇴</strong></p>
