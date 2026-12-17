# Sea Trials

Free, open source practice exams for cloud native certifications. No account, no tracking, works offline.

Sea trials are the tests a ship goes through after it is built and before it enters service. This site does the same for what you know, before the exam.

**It tests and reviews what you know. It does not teach the subject:** study first, then test yourself here. For those still studying, it links to the official sources for each topic.

| Exam | Questions |
| --- | --- |
| KCNA, Kubernetes and Cloud Native Associate | 284 |
| KCSA, Kubernetes and Cloud Native Security Associate | Coming soon |

Each exam has its own questions, sources, progress and information page.

- Three timed mock exams (60 questions, 90 minutes) and a mixed one that starts with the questions you missed
- After each mock: the weakest topics to review, with links to the official pages, and the time spent on each question
- Tells first attempts from repeats, so a mock you already know does not count as a measure
- Mistakes come back until you get them right on two different days
- An official source and the review status in every question, and a note on the wrong answers that are easy to confuse
- Keyboard shortcuts for answering
- Practice by domain or by one of the 13 curriculum topics, with instant explanations
- Asks where you are. If you are still studying: official sources and a list of topics to tick. If you have studied: mocks and review, step by step
- A quick reference with search: the essentials by topic, what is easy to mix up, what to check when something fails, commands and default values
- A page with the exam rules and what you need on the day, linked to the official sources
- Interface and explanations in English and Portuguese. Questions and mock exams are always in English
- PDF with the questions and, at the end, the answers
- Light and dark themes
- Export and import of progress, to move between devices without an account

The KCNA question mix follows the domains in force since November 2025: Kubernetes Fundamentals 44%, Container Orchestration 28%, Cloud Native Application Delivery 16%, Cloud Native Architecture 12%.

> The 284 questions were drafted with AI assistance. Each one links to an official page, but people still have to confirm them: see [Review a question](CONTRIBUTING.md#review-a-question). The site shows which ones were reviewed.

## Run it locally

You need [Node.js](https://nodejs.org) 22 or later.

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run questions` | Checks the question files. Needs no install. |
| `npm run review` | Starts a page on your computer to review and correct the questions. Needs no install. |
| `npm run links` | Checks the official pages the questions link to. It also runs every Monday on GitHub and opens an issue if a link is broken. |
| `npm run check` | Checks the types |
| `npm test` | Runs the unit tests |
| `npm run e2e` | Builds the site and tests it in a browser. Run `npx playwright install chromium` once first. |
| `npm run build` | Writes the site to `dist/` |

## Deploy

**Cloudflare Pages (recommended):** connect the repository and set the build command to `npm run build` and the output directory to `dist`. Then add your domain, such as `seatrials.ruicoelho.dev`, under Custom domains. Security headers are in `public/_headers`.

**GitHub Pages:** choose "GitHub Actions" in Settings > Pages, then run the workflow "Publish to GitHub Pages". The security headers do not apply there.

Choose one address and keep it. Progress is saved in the browser for each address, so people who move to a new one have to export and import it.

If you publish your own copy, set your addresses in `src/config.ts`: `SITE` is the published site, which shared links need for their picture, and `REPO` is the repository, which gets the problem reports as issues.

## Share a page

Each page has its own address, title and picture, so you can share only what you want: `/` to choose an exam, `/kcna`, `/kcna-mocks`, `/kcna-topics`, `/kcna-reference` and `/kcna-exam`. The build writes one HTML file for each, and a `sitemap.xml`: see `scripts/pages.ts`.

## How it is made

[Svelte](https://svelte.dev) and TypeScript, built with [Vite](https://vite.dev) into static files. There is no server.

| Folder | Contents |
| --- | --- |
| `public/exams/` | The exams: questions, sources and information, as JSON |
| `src/pages/`, `src/components/` | What is on screen |
| `src/lib/` | The rules of mocks and practice, the saved progress, the PDF and the interface text |
| `tests/` | Unit and browser tests |

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md). The most useful help is checking questions, adding new ones and translating.

## Disclaimer

Independent community project. Not affiliated with, sponsored or endorsed by The Linux Foundation or the CNCF. Kubernetes and the names of the exams are trademarks of The Linux Foundation. The questions are original and are not real exam questions.

## License

[MIT](LICENSE). The Hanken Grotesk font uses the SIL Open Font License, in `public/font-license.txt`. The build writes the licenses of the libraries it includes to `dist/licenses.md`.
