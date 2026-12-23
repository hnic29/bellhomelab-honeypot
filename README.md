# BellHomelab Honeypot

Learn to defend AI systems by breaking them first. A browser-only training app covering the AI people run today:
chat assistants, retrieval, agents with tools, and local models in a homelab.

Inside: 30 lessons, 6 threat write-ups with drills and quizzes, 2 guided labs, 6 role tracks, a final exam and a
printable practice certificate.

**Live demo:** https://hnic29.github.io/bellhomelab-honeypot/

## Run it

```bash
npm install
npm run dev      # http://localhost:5183
```

Other commands: `npm run build` (static site in `dist/`, deployable anywhere), `npm test`, `npm run lint`.

## What is in it

| Area | What you do |
|---|---|
| Home | Play "Break the bot": trick a chatbot into leaking a secret, then switch on defenses until nothing gets through |
| Learn | 6 modules, 5 lessons each: plain explanation, example, diagram, steps, an exercise, and what to remember |
| Threats | Prompt injection, agent hijacking, poisoning, supply chain, model theft and data leakage |
| Labs | Lock down a homelab chatbot, and trace a poisoned knowledge base |
| Tracks | Routes for newcomers, SOC analysts, AI builders, AI security engineers, ISSO and GRC leads, and homelabbers |
| Exam | 10 questions, 80% to pass, certificate on passing |
| Case studies | 4 teaching scenarios with made-up organizations |

Progress, XP and rank are saved in the browser's local storage. There is no backend and no account.

## What the course covers

1. How AI actually works: models, tokens, the context window, hosted versus local
2. Data, training and tuning: memorization, honest testing, prompting versus retrieval versus fine-tuning
3. How modern AI systems are built: retrieval, agents, tools, the Model Context Protocol, gateways
4. Security basics for AI: least privilege for agents, layered guardrails, logging and red teaming
5. Threats, frameworks and rules: MITRE ATLAS, OWASP Top 10 for LLM applications (2025), NIST AI RMF, EU AI Act
6. Attacks in depth: injection, hijacked agents, poisoning, supply chain, leaks and theft

## Layout

```
src/
  data.js         threats, tracks, exam, case studies, labs
  content/        the six modules of lesson text
  logic.js        XP, ranks, and the bot simulation (plain JS, covered by logic.test.js)
  ui.jsx          saved progress, quiz, terminal, icons
  App.jsx         shell, navigation, hash routing
  pages/          Home, Learn, Threats, Labs, Exam, More (Tracks and Case studies)
  styles.css      design tokens and components
```

## How it is built

Setup, testing, publishing and rollback steps are in [docs/SOP.md](docs/SOP.md).

## Notes

The bot game and the terminals are simulations with scripted behavior. Nothing runs on your machine and no real system
is touched. Get authorization before testing any system you do not own. Regulatory dates and framework editions
change, so confirm them at the source before relying on a lesson.

## Credit

The idea of a single-page AI security course with lessons, labs, tracks and an exam was sparked by
[AI·SEC·ACADEMY](https://github.com/joserodriguezthe1/AI-Security-Training-Platform). The code, design, course text,
labs and questions in this project were written new.
