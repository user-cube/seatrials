# Contributing

Thank you for helping. Choose what you want to do:

| I want to | Needs code? |
| --- | --- |
| [Report a problem](#report-a-problem) | No |
| [Review a question](#review-a-question), the most useful help right now | No |
| [Add or fix a question](#add-or-fix-a-question) | Only YAML |
| [Update the exam information](#update-the-exam-information), the [notes or the quick reference](#update-the-notes-and-the-quick-reference) | Only YAML |
| [Add an exam](#add-an-exam) or [a language](#add-a-language) | A little |
| [Change the site](#change-the-site) | Yes |

Every pull request needs a title in [this format](#titles-and-releases). By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Never submit real exam questions

Everyone who sits the exam accepts the Linux Foundation's certification and confidentiality agreement. Do not submit questions you saw in the exam, reworded versions of them, or hints about what came up. Do not copy from paid courses or other question banks either. We remove any such content.

Write from public sources: the [curriculum of the exam](https://github.com/cncf/curriculum), the [Kubernetes documentation](https://kubernetes.io/docs/) and the documentation of CNCF projects.

## Report a problem

Use "Report a problem" under any explanation in the site. It opens an issue with the question filled in and its id in the title, such as `[kcna/mock1-03]`, so you can search for existing reports first.

## Add or fix a question

The exams are written in `content/`, in YAML. The build turns them into the JSON files that the site reads, in `public/exams/`: never edit those. `npm run dev` does it again each time you save.

Each question is one file, `content/<exam>/questions/<domain>/<set>/<id>.yaml`, such as `content/kcna/questions/orchestration/practice/practice-105.yaml`:

```yaml
topic: networking
question: Which Service type exposes an application only inside the cluster?
correct: ClusterIP
wrong:
  - NodePort
  - LoadBalancer
  - ExternalName
explanation:
  en: ClusterIP is the default type and is reachable only from inside the cluster.
  pt: ClusterIP é o tipo por omissão e só é acessível dentro do cluster.
whyNot:
  NodePort:
    en: It also opens a port on every node, so it can be reached from outside.
    pt: Abre também uma porta em todos os nós, por isso é acessível de fora.
source: https://kubernetes.io/docs/concepts/services-networking/service/
reviewedBy: []
```

The name of the file is the id of the question. The folders are its domain and its set: `mock1`, `mock2`, …, or `practice`, which is also the part of the id before the number. A report from the site has the id in its title, such as `[kcna/mock1-03]`, so you find the file by its name.

- Add a new question as a new file in the `practice` folder of its domain, with the next free number in that exam. The mocks have a fixed size.
- Keep the name of the file when you fix a question, because saved progress depends on its id.
- Only one answer may be correct. Make the wrong ones plausible and about the same length as the correct one.
- Do not promise results. The site tests and reviews. It does not teach the subject or say how many days someone needs.
- `explanation` starts by saying why the correct answer is right, in words that someone who got it wrong can follow. Do not only repeat the answer or describe the other options. Add context after that, if it helps.
- `whyNot` is optional. Use it for a wrong answer that is easy to confuse with the right one, and say in one or two short sentences why it is wrong. Skip it when the explanation already says so. The text must match the wrong answer exactly. People see it only when they choose that answer, and in the PDF.
- `source` is the official page that supports the answer. Prefer the documentation of the project itself.
- Leave `reviewedBy` empty in new questions, and empty it again when you change the meaning of one.
- `aiReviewedBy` is optional: the AI models that checked the whole question, as it is now, against its source, such as `Claude Opus 5.6`. It is shown apart, and never counts as verified. Leave it out in new questions, and take it out when you change one.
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

It opens no window by itself: go to http://localhost:4180. The page runs only on your computer and writes to the files in `content/`. It needs Node.js and `npm install`.

1. Write your GitHub user name at the top and choose where to start, such as one mock or one topic.
2. Open the source and confirm that it supports the correct answer and the explanations. If another page is better, change it.
3. Confirm that no wrong answer could also be right, and that nothing is out of date.
4. Correct what is wrong and press "Verified, next", or skip the question if you are not sure.
5. When you finish, run `npm run questions` and open a pull request. You can review many questions in one.

Only use your own name, and only for questions you have checked yourself. Changing a question removes the verifications and the AI reviews it had, because they were of the old version.

### With an AI model

An AI review finds mistakes before a person looks, but it never counts as verified. Two skills in `.agents/skills/` say how to do it, and they work in Claude Code (through `.claude/skills/`) and in Codex:

- `review-questions` checks questions against their sources, reports the problems and records the model in the ones without any.
- `settle-review` checks what a review says and goes through it with you, one question at a time.

## Update the exam information

Rules and prices are in `facts`, `rules` and `checked`, in `content/<exam>/text/<language>.yaml`. Use only Linux Foundation or CNCF pages as the source, and change the date in `checked` when you verify them.

## Update the notes and the quick reference

The notes are in `content/<exam>/notes/<topic>.yaml`: a `summary`, the base `concepts` (a `term` and a `text`) and the `exam` points. The quick reference is in `content/<exam>/reference/`: `failures.yaml`, `commands.yaml` and `numbers.yaml`, each with its `sources` and its `items`, except "Easy to mix up" (`conf`), which is in the text files, and the exercises (`labs` in `exam.yaml` and in the text files). Keep it short: one idea per point, in both languages. Choose points from the public curriculum, never from what someone saw in the exam. Every fact must be in the official pages of its topic (`study` in `exam.yaml`) or of its part (`sources`).

If the author of the site has complete notes on another site, put their address in `fullNotes`, in `exam.yaml`. The notes page of that exam then links to them.

## Add a video of a solution

A program in [seatrials-lab](https://github.com/user-cube/seatrials-lab/tree/main/videos) records the videos. They are in a bucket, at the address `VIDEOS` of `src/config.ts`, because Git would keep every version of them. A task that is in more than one exam has one video, in the folder of the exam that it comes from. Here, `src/videos/<exam>/` has three files for each one, with the name of the task: `.jpg`, `.en.vtt` and `.pt.vtt`. `src/videos/versions.json` has the version of each video, which is part of its name in the bucket. With all of them, the video appears in the solution of that task. Upload the video before you merge. Do not edit the captions here: change them in the tape and record again.

## Add an exam

This works for multiple-choice exams, such as the KCNA and the KCSA. Hands-on exams like the CKA have `lab: true` in `index.yaml`, and `lab.json` in place of question files, with the tasks of [seatrials-lab](https://github.com/user-cube/seatrials-lab). Do not edit that file by hand: change the task there, and its release opens a pull request here with the new file. A task can belong to more than one exam. Each one lists its `topics` in its `task.yaml`, and the build links the tasks and the topics of the notes from them. Their `exam.yaml` has no `questions`, `perMock`, `file` or `practice`, but it has `docs`: the sites that the browser of the exam can open. They still need notes, a quick reference and the image. With `maturity: alpha`, a hands-on exam can start with only its topics, as the CKS does: leave out `lab.json`, `notes/` and `reference/`, use `[]` for `labs` and `conf`, and the pages say what is still to come.

1. Copy `content/kcna/` to a folder named after the exam, with lowercase letters and digits only.
2. Edit its `exam.yaml`:
   - `domains`: name, weight, topics and file of each domain. `perMock` is how many questions it has in a mock, and the total must equal `questions`.
   - `study`: at least one official page for each topic.
   - `text/<language>.yaml`: everything written about the exam, one file for each language.
3. Write the notes, the quick reference and the questions. Each mock needs the exact number in `perMock`, and all the questions must be new.
4. Add the exam to `content/index.yaml` (if it is already there with `soon: true`, remove that line). While it is not complete, add `maturity: alpha` (at an early stage: it can contain several mistakes) or `maturity: beta` (good to use, but still growing): the site shows a label and a note. Add `review: true` for a second label, "In review", while somebody checks the content.
5. Add `public/og-<exam>.png`, 1200 by 630 pixels: the picture of shared links.
6. Run `npm run questions`. It tells you what is missing.

Progress is saved separately for each exam, so nothing else needs to change. The colours come from `--p0` to `--p5` in `src/app.css`, in the order of the domains.

## Add a language

Copy the `en` block in `src/lib/text.ts` and the file `text/en.yaml` of each exam, translate them, add the same key to every `explanation` and `whyNot`, and add the code to `LANGS` in `scripts/rules.mjs`. The questions stay in English, like in the exam.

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

The News page of the site is written by hand, in every language. When a change matters to people who study here, such as a new exam or new tasks, add one short entry at the top of `src/lib/news.ts`.
