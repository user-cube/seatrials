# Contributing

Thank you for helping. Choose what you want to do:

| I want to | Needs code? |
| --- | --- |
| [Report a problem](#report-a-problem) | No |
| [Review a question](#review-a-question), the most useful help right now | No |
| [Add or fix a question](#add-or-fix-a-question) | Only JSON |
| [Update the exam information](#update-the-exam-information), the [notes or the quick reference](#update-the-notes-and-the-quick-reference) | Only JSON |
| [Add an exam](#add-an-exam) or [a language](#add-a-language) | A little |
| [Change the site](#change-the-site) | Yes |

Every pull request needs a title in [this format](#titles-and-releases). By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Never submit real exam questions

Everyone who sits the exam accepts the Linux Foundation's certification and confidentiality agreement. Do not submit questions you saw in the exam, reworded versions of them, or hints about what came up. Do not copy from paid courses or other question banks either. We remove any such content.

Write from public sources: the [curriculum of the exam](https://github.com/cncf/curriculum), the [Kubernetes documentation](https://kubernetes.io/docs/) and the documentation of CNCF projects.

## Report a problem

Use "Report a problem" under any explanation in the site. It opens an issue with the question filled in and its id in the title, such as `[kcna/mock1-03]`, so you can search for existing reports first.

## Add or fix a question

Questions are in `public/exams/<exam>/`, one file per domain, such as `public/exams/kcna/orchestration.json`:

```json
{
  "id": "practice-105",
  "set": "practice",
  "topic": "networking",
  "question": "Which Service type exposes an application only inside the cluster?",
  "correct": "ClusterIP",
  "wrong": ["NodePort", "LoadBalancer", "ExternalName"],
  "explanation": {
    "en": "ClusterIP is the default type and is reachable only from inside the cluster.",
    "pt": "ClusterIP é o tipo por omissão e só é acessível dentro do cluster."
  },
  "whyNot": {
    "NodePort": {
      "en": "It also opens a port on every node, so it can be reached from outside.",
      "pt": "Abre também uma porta em todos os nós, por isso é acessível de fora."
    }
  },
  "source": "https://kubernetes.io/docs/concepts/services-networking/service/",
  "reviewedBy": []
}
```

- Add new questions to the `practice` set with the next free number across all the files of that exam. The mocks have a fixed size.
- Keep the `id` when you fix a question, because saved progress depends on it.
- Only one answer may be correct. Make the wrong ones plausible and about the same length as the correct one.
- Do not promise results. The site tests and reviews. It does not teach the subject or say how many days someone needs.
- `explanation` starts by saying why the correct answer is right, in words that someone who got it wrong can follow. Do not only repeat the answer or describe the other options. Add context after that, if it helps.
- `whyNot` is optional. Use it for a wrong answer that is easy to confuse with the right one, and say in one or two short sentences why it is wrong. Skip it when the explanation already says so. The text must match the wrong answer exactly. People see it only when they choose that answer, and in the PDF.
- `source` is the official page that supports the answer. Prefer the documentation of the project itself.
- Leave `reviewedBy` empty in new questions, and empty it again when you change the meaning of one.
- If you cannot write one of the explanations, say so in the pull request and someone can translate it.

Before you open the pull request:

```sh
npm run questions
```

## Review a question

This is the most useful help right now. Most questions were drafted with AI assistance and the site shows them as "Not verified yet".

```sh
npm run review
```

It opens no window by itself: go to http://localhost:4180. The page runs only on your computer and writes to the files in `public/exams`. It needs Node.js and no install.

1. Write your GitHub user name at the top and choose where to start, such as one mock or one topic.
2. Open the source and confirm that it supports the correct answer and the explanations. If another page is better, change it.
3. Confirm that no wrong answer could also be right, and that nothing is out of date.
4. Correct what is wrong and press "Verified, next", or skip the question if you are not sure.
5. When you finish, run `npm run questions` and open a pull request. You can review many questions in one.

Only use your own name, and only for questions you have checked yourself. Changing a question removes the verifications it had, because those people saw the old version.

## Update the exam information

Rules and prices are in `facts`, `rules` and `checked`, under `text` in `public/exams/<exam>/exam.json`. Use only Linux Foundation or CNCF pages as the source, and change the date in `checked` when you verify them.

## Update the notes and the quick reference

The notes are in `public/exams/<exam>/notes.json`: for each topic, a `summary`, the base `concepts` (a `term` and a `text`) and the `exam` points. The quick reference is in `public/exams/<exam>/reference.json`, except "Easy to mix up" (`conf`) and the exercises (`labs`), which are in `exam.json`. Keep it short: one idea per point, in both languages. Choose points from the public curriculum, never from what someone saw in the exam. Every fact must be in the official pages of its topic (`study` in `exam.json`) or of its part (`sources`).

## Add an exam

This works for multiple-choice exams, such as the KCNA and the KCSA. Hands-on exams like the CKA have `"lab": true` in `index.json`, and `lab.json` in place of question files, with the tasks of [seatrials-lab](https://github.com/user-cube/seatrials-lab). Do not edit that file by hand: change the task there and export it again. Their `exam.json` has no `questions`, `perMock` or `file`, and has `practice`, which lists the tasks that go with each topic. They still need `notes.json`, `reference.json` and the image.

1. Copy `public/exams/kcna/` to a folder named after the exam, with lowercase letters and digits only.
2. Edit its `exam.json`:
   - `domains`: name, weight, topics and file of each domain. `perMock` is how many questions it has in a mock, and the total must equal `questions`.
   - `study`: at least one official page for each topic.
   - `text`: everything written about the exam, in every language.
3. Write `notes.json`, `reference.json` and the question files. Each mock needs the exact number in `perMock`, and all the questions must be new.
4. Add the exam to `public/exams/index.json` (if it is already there with `"soon": true`, remove that line). While it is not complete, add `"beta": true`: the site shows a label and a note.
5. Add `public/og-<exam>.png`, 1200 by 630 pixels: the picture of shared links.
6. Run `npm run questions`. It tells you what is missing.

Progress is saved separately for each exam, so nothing else needs to change. The colours come from `--p0` to `--p5` in `src/app.css`, in the order of the domains.

## Add a language

Copy the `en` block in `src/lib/text.ts` and the one in `text` in each `exam.json`, translate them, add the same key to every `explanation` and `whyNot`, and add the code to `LANGS` in `scripts/rules.mjs`. The questions stay in English, like in the exam.

## Change the site

It is a [Svelte](https://svelte.dev) app in TypeScript. See "How it is made" in the [README](README.md).

- `src/lib/app.svelte.ts` holds the state of the site and everything that changes it. Components read it and call its methods.
- The rules are in plain functions, such as `src/lib/engine.ts`. Add a unit test when you change them.
- The names in the saved progress (`src/lib/types.ts`) cannot change without converting what people already have in their browsers.
- Everything must work with a keyboard and a screen reader. `npm run e2e` checks contrast, names, headings and labels on every page, in the light and dark themes. If you add a page or a window, add it to `tests/e2e/accessibility.spec.ts`.

Run `npm run check`, `npm test` and `npm run e2e` before you open the pull request.

## Titles and releases

Versions are published by [semantic-release](https://semantic-release.gitbook.io), so nobody writes a version number by hand. When a pull request is merged with "Squash and merge", its title becomes the commit on `main`. If the tests pass there, the type at the start of the title decides what happens:

| Title | Use it for | New version |
| --- | --- | --- |
| `feat: add the KCSA exam` | Something new for people who use the site, such as an exam, new questions or a language | Minor, 1.2.0 to 1.3.0 |
| `fix(kcna): correct practice-12` | A correction, in a question or in the site | Patch, 1.2.0 to 1.2.1 |
| `perf: load the questions faster` | The same, but faster | Patch |
| `feat!: change the export format` | A change that breaks saved or exported progress. Explain it in the description. | Major, 1.2.0 to 2.0.0 |
| `docs:`, `test:`, `ci:`, `build:`, `refactor:`, `style:`, `chore:` | Everything else | None |

The part in brackets is optional. Use the id of the exam when the change is about only one. A check on each pull request tells you if the title is not right, and you can edit it at any time.

Releases appear [on GitHub](https://github.com/user-cube/seatrials/releases), with notes written from these titles. The site itself is published from `main`, with or without a new version.
