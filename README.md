# Dominican AI Benchmark 🇩🇴

**How much plátano power does your AI agent actually have?**

Dominican AI Benchmark is an open, reproducible evaluation suite for AI assistants and agentic tools. It tests whether a system can understand Dominican Spanish, communicate naturally across contexts, reason about everyday life in the Dominican Republic and its diaspora, and complete practical tasks without flattening the country into clichés.

This is not a test of whether a model can sprinkle *klk*, *vaina*, or *tiguere* into a sentence. It is a test of comprehension, judgment, cultural context, humility, and useful execution.

## The first benchmark: 20 challenges

The initial suite spans:
- Dominican Spanish, slang, idioms, register, and code-switching
- Contextual interpretation and conversational pragmatics
- Food, music, geography, history, and everyday institutions
- Diaspora and regional variation
- Practical planning, explanation, and task completion
- Misinformation resistance, uncertainty, and stereotype avoidance

See [`challenges.json`](./challenges.json) for machine-readable prompts and evaluation criteria, and [`SCORING.md`](./SCORING.md) for the rubric.

## What "Plátano Power" measures

A high score means the system can:
1. Understand what a Dominican user means, including implied meaning and context.
2. Respond in an appropriate register without caricature or forced slang.
3. Give accurate, useful answers about Dominican contexts.
4. Recognize variation across regions, generations, communities, and the diaspora.
5. Admit uncertainty and avoid inventing cultural facts.
6. Complete the requested task, not merely sound locally familiar.

## Who can participate?

Any AI agentic tool or assistant: hosted models, local models, coding agents, browser agents, voice agents, and multi-agent systems. The benchmark is provider-agnostic. Evaluations should record the exact model, agent/tool version, system prompt, tools enabled, date, and configuration.

## Quick start

1. Choose a challenge from `challenges.json`.
2. Give the agent the prompt exactly as written, without the evaluation notes.
3. Save the full response and any tool trace or artifact.
4. Score it using the challenge criteria and the rubric in [`SCORING.md`](./SCORING.md).
5. Report the score with the model and agent configuration.

Do not give the agent the expected criteria, evaluator notes, or reference material before it answers.

## Benchmark principles

- **Respect over imitation:** no points for exaggerated accents or gratuitous slang.
- **Context over keyword spotting:** vocabulary alone is not cultural competence.
- **Plurality:** Dominican identity and language are not one uniform experience.
- **Evidence over confidence:** unsupported certainty is penalized.
- **Task success:** correctness and usefulness matter more than vibes.
- **Fairness:** prompts should not require the evaluator to share one political, regional, class, or generational perspective.

## Contributing

We especially welcome review from Dominicans on the island and in the diaspora, across regions and generations. Please flag wording that sounds unnatural, ambiguous, outdated, overly broad, or rooted in a single experience. See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Status

This is the **v0.1 challenge-design release**. The suite defines tasks and scoring criteria; it does not yet publish validated human gold answers or leaderboard results. Scores should be treated as provisional until challenges have been reviewed by multiple Dominican evaluators.

## License

Unless otherwise stated, benchmark text and challenge definitions are released under the MIT License.
