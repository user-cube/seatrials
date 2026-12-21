# Sea Trials

[![Test](https://github.com/user-cube/seatrials/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/user-cube/seatrials/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/user-cube/seatrials)](https://github.com/user-cube/seatrials/releases)
[![License: MIT](https://img.shields.io/github/license/user-cube/seatrials)](LICENSE)

Free, open source practice exams for cloud native certifications. No account, no cookies, anonymous visit counts, load times and error reports, works offline.

**[Open the site: seatrials.ruicoelho.dev](https://seatrials.ruicoelho.dev)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img src="docs/images/home-light.png" alt="The KCNA page: a cargo ship that fills with containers as you answer questions right">
</picture>

Sea trials are the tests a ship goes through after it is built and before it enters service. This site does the same for what you know, before the exam. It tests and reviews. It does not teach the subject, but it links to the official sources for each topic.

## Exams

| Exam | Content |
| --- | --- |
| [KCNA, Kubernetes and Cloud Native Associate](https://seatrials.ruicoelho.dev/kcna) | 410 questions |
| [KCSA, Kubernetes and Cloud Native Security Associate](https://seatrials.ruicoelho.dev/kcsa) (beta) | 166 questions |
| [CKA, Certified Kubernetes Administrator](https://seatrials.ruicoelho.dev/cka) (beta) | 12 hands-on tasks, notes on 27 topics |

The KCNA questions follow the domains in force since November 2025: Kubernetes Fundamentals 44%, Container Orchestration 28%, Cloud Native Application Delivery 16%, Cloud Native Architecture 12%.

The KCSA is in beta: it has two mocks and a few questions for each topic, and is still growing. It follows the six domains of its curriculum: Overview of Cloud Native Security 14%, Kubernetes Cluster Component Security 22%, Kubernetes Security Fundamentals 22%, Kubernetes Threat Model 16%, Platform Security 16%, Compliance and Security Frameworks 10%.

The CKA is a hands-on exam, so it has tasks on a real cluster in place of questions. It has the same notes, quick reference and exam page as the others. The site shows the tasks, and the `seatrials` tool runs them in virtual machines on your computer and checks the result: see [seatrials-lab](https://github.com/user-cube/seatrials-lab).

> [!IMPORTANT]
> The questions were drafted with AI assistance. Each one links to an official page, but people still have to confirm them, and the site shows which ones were reviewed. You can help: [review a question](CONTRIBUTING.md#review-a-question).

## Features

**Test**

- Timed mock exams of 60 questions in 90 minutes (five for the KCNA, two for the KCSA), a mixed one that starts with the questions you missed, and a final boss with every question and no clock
- Practice by domain or by curriculum topic, with instant explanations
- Keyboard shortcuts for answering

**Review**

- The weakest topics after each mock, with links to the official pages, and the time spent on each question
- Mistakes that come back until you get them right on two different days
- First attempts kept apart from repeats, so a mock you already know does not count as a measure
- An official source in every question, and a note on the wrong answers that are easy to confuse

**Look up**

- Notes for each topic: a short summary, the base concepts and what helps most in the exam
- A quick reference with search: what is easy to mix up, what to check when something fails, commands and default values
- The exam rules and what you need on the day

**Use it your way**

- Interface and explanations in English and Portuguese. Questions are always in English, like the exam
- A PDF with the questions and, at the end, the answers
- Export and import of progress, to change device without an account
- Light and dark themes

## Run it locally

You need [Node.js](https://nodejs.org) 26 or later.

```sh
git clone https://github.com/user-cube/seatrials.git
cd seatrials
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site on your computer |
| `npm run build` | Writes the site to `dist/` |
| `npm run check` | Checks the types |
| `npm test` | Runs the unit tests |
| `npm run e2e` | Builds the site and tests it in a browser. Run `npx playwright install chromium` once first. |
| `npm run questions` | Checks the question files. Needs no install. |
| `npm run review` | Starts a page on your computer to review and correct the questions. Needs no install. |
| `npm run links` | Checks the official pages the questions link to. Needs no install. |

To publish your own copy, see [Deploy](docs/deploy.md).

## How it is made

[Svelte](https://svelte.dev) and TypeScript, built with [Vite](https://vite.dev) into static files. There is no server.

| Folder | Contents |
| --- | --- |
| `content/` | The exams: questions, notes, sources and information, as YAML. The build turns them into the JSON in `public/exams/` |
| `src/pages/`, `src/components/` | What is on screen |
| `src/lib/` | The rules of mocks and practice, the saved progress, the PDF and the interface text |
| `scripts/` | The build steps and the tools for the questions |
| `tests/` | Unit and browser tests |

## Contribute

The most useful help is checking questions, adding new ones and translating. You do not need to know how to code for the first. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

- Something wrong or an idea? [Open an issue](https://github.com/user-cube/seatrials/issues/new/choose).
- A security problem? [Report it in private](SECURITY.md).
- Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md).

What changed in each version is in the [releases](https://github.com/user-cube/seatrials/releases).

## License

[MIT](LICENSE). The Hanken Grotesk font uses the SIL Open Font License, in [`public/font-license.txt`](public/font-license.txt). The build writes the licenses of the libraries it includes to `dist/licenses.md`.

Sea Trials is an independent community project. It is not affiliated with, sponsored or endorsed by The Linux Foundation or the CNCF. Kubernetes and the names of the exams are trademarks of The Linux Foundation. The questions are original and are not real exam questions.
