# Sea Trials agent guide

## Commands and verification

- Use Node.js 26 (`.node-version`) and npm; install with `npm ci`.
- CI checks, in order: `npm run questions`, `npm run check`, `npm test`, `npm run e2e`. `check` fails on Svelte warnings as well as type errors; there is no lint or formatter script.
- Focused unit test: `npm test -- tests/unit/engine.test.ts` (add `-t "test name"` to narrow further). Prefer this over calling Vitest directly: `pretest` generates the exam JSON read by `tests/unit/data.ts`.
- Focused browser test: `npm run e2e -- tests/e2e/site.spec.ts --project=desktop -g "test name"`. Install Chromium once with `npx playwright install chromium`; the full suite covers desktop Chrome and Pixel 7 emulation.
- Playwright builds and starts a preview on port 4173, but reuses an existing server outside CI. Stop an old preview before testing changed code or content to avoid checking a stale build.
- `npm run questions` validates **all** exams, not just questions; its `prequestions` hook regenerates content. `npm run links` also regenerates content, then checks external sites; it is a separate network-dependent check, not part of the PR test job.

## Wiring and compatibility

- This is a static Svelte 5/Vite app, not SvelteKit. `src/main.ts` mounts `App.svelte` and starts the singleton in `src/lib/app.svelte.ts`; components read its state and call its methods. Keep quiz rules in plain functions in `src/lib/engine.ts`.
- Navigation is custom: `src/lib/address.ts` parses/names addresses, `app.svelte.ts` handles history, and `scripts/pages.ts` generates per-page HTML/SEO. Page changes can require updates in all three plus the page map in `src/App.svelte`.
- Builds run the content plugin, generate static pages, then generate the offline worker. Edit `scripts/sw.template.js`, not `dist/sw.js`. Preserve relative URLs (`base: './'`) and hash-routing support (`npm run build -- --mode hash`).
- Saved fields in `src/lib/types.ts`, localStorage keys in `src/lib/storage.ts`, and the import/export format in `src/lib/transfer.ts` are compatibility contracts. Renames need migration, not just a type change. Internally, `Question.options[0]` is always correct; `Run.order` controls display shuffling.
- New pages and dialogs need coverage in `tests/e2e/accessibility.spec.ts`; it checks both light and dark themes.

## Content ownership and review

- Edit `content/`, never generated `public/exams/` or `dist/`. `scripts/content.mjs` rebuilds the entire generated exam directory; dev watches content, and builds regenerate it automatically. Use `npm run content` when invoking consumers directly.
- Question paths are `content/<exam>/questions/<domain>/<set>/<id>.yaml`; the filename supplies `id` and its prefix supplies `set`. Preserve existing IDs because progress refers to them. Add new questions to `practice`, not fixed-size mocks; see `CONTRIBUTING.md`.
- `content/<exam>/lab.json` is an upstream export from **seatrials-lab**, not a hand-maintained question bank. Change tasks in that repository; its releases open update PRs here. The build derives topic-to-task `practice` mappings from the export.
- Questions and options stay English; explanations and notes use `en` and European Portuguese `pt`. `whyNot` keys must exactly match wrong-answer text. Shared validation lives in `scripts/rules.mjs` (`LANGS`) and `scripts/validate.mjs`.
- Never add an AI identity to `reviewedBy` (human GitHub usernames only). New questions use `reviewedBy: []` and omit `aiReviewedBy`; content corrections invalidate prior reviews—see `CONTRIBUTING.md` for the rules.
- For source-checking questions, follow `.agents/skills/review-questions/SKILL.md`; for evaluating somebody else's review and applying approved fixes, follow `.agents/skills/settle-review/SKILL.md`. Do not substitute a bulk YAML edit for their review/approval workflow. Use public official sources, never real exam questions or paid question banks.
- `npm run review` starts a separate editor at `http://localhost:4180` and writes directly to `content/`. `CONTENT_DIR` and `PORT` override its target and port; browser tests use a temporary content copy on 4190.

## Publishing conventions

- PR titles must be Conventional Commits; semantic-release derives versions from commits on `main`, so do not add a manual package version. User-facing news is maintained separately in `src/lib/news.ts`, in every language.
- Deployment addresses live in `src/config.ts`; see `docs/deploy.md`. GitHub Pages publishing is manually dispatched (`.github/workflows/pages.yml`), not automatic on push.
