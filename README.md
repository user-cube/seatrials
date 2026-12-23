# Sea Trials

[![Test](https://github.com/user-cube/seatrials/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/user-cube/seatrials/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/user-cube/seatrials)](https://github.com/user-cube/seatrials/releases)
[![License: MIT](https://img.shields.io/github/license/user-cube/seatrials)](LICENSE)

Free, open source practice for the KCNA, KCSA and CKA certifications: mock exams, hands-on tasks on a real cluster, notes and a quick reference. No account, no cookies, and it works offline.

**[Open the site: seatrials.ruicoelho.dev](https://seatrials.ruicoelho.dev)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img src="docs/images/home-light.png" alt="The KCNA page: a cargo ship that fills with containers as you answer questions right">
</picture>

Sea trials are the tests a ship goes through after it is built and before it enters service. This site does the same for what you know, before the exam. It is for testing and reviewing, not for learning a subject from zero: each topic links to the official pages for that.

I built it to test myself while I study for [Kubestronaut](https://www.cncf.io/training/kubestronaut/), the title that the CNCF gives to people who hold all its Kubernetes certifications. It helped me pass the KCNA, and I complete the other exams as I get to them.

## Exams

| Exam | How you practise | Status |
| --- | --- | --- |
| [KCNA](https://seatrials.ruicoelho.dev/kcna), Kubernetes and Cloud Native Associate | More than 400 questions, 5 mocks | Complete |
| [KCSA](https://seatrials.ruicoelho.dev/kcsa), Kubernetes and Cloud Native Security Associate | More than 160 questions, 2 mocks | Alpha, questions not reviewed yet |
| [CKA](https://seatrials.ruicoelho.dev/cka), Certified Kubernetes Administrator | Hands-on tasks in all 5 domains | Beta, still growing |
| [CKAD](https://seatrials.ruicoelho.dev/ckad), Certified Kubernetes Application Developer | The first hands-on tasks, shared with the CKA | Alpha, just started |
| [CKS](https://seatrials.ruicoelho.dev/cks), Certified Kubernetes Security Specialist | The topics and their official pages, no tasks yet | Alpha, just started |
| [CKNE](https://seatrials.ruicoelho.dev/ckne), Certified Kubernetes Network Engineer | The topics and their official pages, no tasks yet | Alpha, just started |

Each exam follows the domains and weights of its official curriculum, and has notes for every topic, a quick reference and the rules of the exam. The CKAD has no notes and no quick reference yet, and the CKS and CKNE have only their topics and rules for now.

> [!IMPORTANT]
> The questions were drafted with AI assistance. Each one links to an official page, but people still have to confirm them, and the site shows which ones were reviewed. You can help: [review a question](CONTRIBUTING.md#review-a-question).

## Practise for the CKA

The CKA is all on the command line, so it has tasks in place of questions. The site shows them, and the `seatrials` tool prepares each problem in virtual machines on your computer (macOS or Linux) and checks your result.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/cka-dark.png">
  <img src="docs/images/cka-light.png" alt="A CKA task: repair a node that is NotReady, with the command that starts it and the requirements">
</picture>

```sh
brew install user-cube/tap/seatrials
seatrials start node-not-ready
```

The tool has its own repository, with other ways to install it: [seatrials-lab](https://github.com/user-cube/seatrials-lab).

## Features

**Test**

- Timed mocks of 60 questions in 90 minutes, a mixed one that starts with the questions you missed, and a final boss with every question and no clock
- Practice by domain or by topic, with an explanation after each answer
- Notes on the wrong answers that are easy to confuse

**Review**

- Your weakest topics after each mock, with links to the official pages
- Mistakes that come back until you get them right on two different days
- First attempts kept apart from repeats, so a mock you already know does not count as a measure

**Look up**

- Notes for each topic: a short summary, the base concepts and what helps most in the exam
- A quick reference: what to check when something fails, commands and default values
- Search in the notes, the reference and the pages with <kbd>⌘K</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd>

**Use it your way**

- Interface and explanations in English and Portuguese. Questions and tasks are always in English, like the exam
- Keyboard shortcuts, light and dark themes, and a PDF of the questions with the answers at the end
- Progress stays in your browser. Export and import it to change device

## Privacy

There is no account, and your answers and progress stay in your browser. The site counts visits, load times and errors, anonymously and without cookies.

## Run it locally

You need [Node.js](https://nodejs.org) 26 or later. The site opens at `http://localhost:5173`, and reloads when you change a file in `content/` or `src/`.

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
| `npm run questions` | Checks the content of every exam |
| `npm run review` | Starts a page on your computer to review and correct the questions |
| `npm run links` | Checks the links to the official pages |

To publish your own copy, see [Deploy](docs/deploy.md).

## How it is made

[Svelte](https://svelte.dev) and TypeScript, built with [Vite](https://vite.dev) into static files. The CKA tasks come from [seatrials-lab](https://github.com/user-cube/seatrials-lab): each release there opens a pull request here.

| Folder | Contents |
| --- | --- |
| `content/` | The exams, in small YAML files: one for each question and each topic of the notes. The build turns them into JSON |
| `src/pages/`, `src/components/` | What is on screen |
| `src/lib/` | The rules of mocks and practice, the saved progress, the PDF and the interface text |
| `scripts/` | The build steps and the tools for the content |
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
